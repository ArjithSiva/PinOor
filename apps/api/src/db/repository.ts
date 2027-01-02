import crypto from 'node:crypto';
import { getComplaintsCollection } from './mongo.js';
import {
  DUPLICATE_ACTIVE_STATUSES,
  RESOLVED_ARCHIVE_DAYS,
  RESOLVED_STATUSES,
  type AbuseFlag,
  type CategoryKey,
  type ComplaintDoc,
  type ComplaintEvent,
  type OfficialRefRecord,
  type PublicComplaint,
  type StatusKey
} from '../types.js';
import {
  ANY_CATEGORY_DUPLICATE_RADIUS_METERS,
  DUPLICATE_RADIUS_METERS,
  haversineMeters
} from '../lib/wardBoundary.js';

export interface ListFilter {
  wardId?: string;
  status?: StatusKey;
  category?: CategoryKey;
  includeArchive?: boolean;
  archiveOnly?: boolean;
  since?: string;
  limit: number;
}

export interface ComplaintRepository {
  list(filter: ListFilter): Promise<ComplaintDoc[]>;
  getById(id: string): Promise<ComplaintDoc | null>;
  findByClientRequestId(clientRequestId: string): Promise<ComplaintDoc | null>;
  findNearbyDuplicate(
    lat: number,
    lng: number,
    category: CategoryKey
  ): Promise<{ doc: ComplaintDoc; distanceMeters: number; reason: 'same_category' | 'very_close' } | null>;
  create(doc: ComplaintDoc): Promise<ComplaintDoc>;
  toggleUpvote(id: string, deviceId: string): Promise<{ doc: ComplaintDoc; added: boolean } | 'self' | null>;
  confirmFixed(id: string, deviceId: string): Promise<ComplaintDoc | 'invalid_status' | null>;
  submitAppeal(id: string, deviceId: string, reason: string): Promise<ComplaintDoc | null>;
  addFlag(id: string, flag: AbuseFlag): Promise<ComplaintDoc | null>;
  listModerationQueue(): Promise<ComplaintDoc[]>;
  moderate(
    id: string,
    patch: { status?: StatusKey; hidden?: boolean; note?: string; officialRef?: string }
  ): Promise<ComplaintDoc | null>;
  updateOfficialRef(id: string, ref: OfficialRefRecord): Promise<ComplaintDoc | null>;
  deleteById(id: string): Promise<ComplaintDoc | null>;
}

export function isResolvedArchived(doc: ComplaintDoc, nowMs = Date.now()): boolean {
  if (!RESOLVED_STATUSES.has(doc.status) || !doc.resolvedAt) return false;
  const resolvedMs = Date.parse(doc.resolvedAt);
  if (Number.isNaN(resolvedMs)) return false;
  const ageDays = (nowMs - resolvedMs) / (1000 * 60 * 60 * 24);
  return ageDays > RESOLVED_ARCHIVE_DAYS;
}

export function toPublicComplaint(doc: ComplaintDoc, viewerDeviceId?: string, nowMs = Date.now()): PublicComplaint {
  const {
    upvoterDeviceIds,
    reporterDeviceId,
    flags,
    location: _loc,
    deleteTokenHash: _delHash,
    photoPublicId: _photoPubId,
    ...rest
  } = doc;
  const createdMs = Date.parse(doc.createdAt);
  const ageDays = Number.isNaN(createdMs)
    ? 0
    : Math.max(0, Math.floor((nowMs - createdMs) / (1000 * 60 * 60 * 24)));
  return {
    ...rest,
    flaggedCount: Array.isArray(flags) ? flags.length : 0,
    ageDays,
    archived: isResolvedArchived(doc, nowMs),
    hasUpvoted: viewerDeviceId && Array.isArray(upvoterDeviceIds) ? upvoterDeviceIds.includes(viewerDeviceId) : false,
    reportedByMe: viewerDeviceId ? reporterDeviceId === viewerDeviceId : false
  };
}

export function generateComplaintId(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `PIN-${stamp}${rand}`;
}

export function createMongoRepository(): ComplaintRepository {
  return {
    async list(filter) {
      const col = await getComplaintsCollection();
      const query: Record<string, unknown> = { hidden: { $ne: true } };
      if (filter.wardId) query.wardId = filter.wardId;
      if (filter.status) query.status = filter.status;
      if (filter.category) query.category = filter.category;
      if (filter.since) query.updatedAt = { $gt: filter.since };

      const cutoffIso = new Date(Date.now() - RESOLVED_ARCHIVE_DAYS * 86400 * 1000).toISOString();
      if (filter.archiveOnly) {
        query.status = 'confirmed';
        query.resolvedAt = { $lt: cutoffIso };
      } else if (!filter.includeArchive) {
        query.$or = [
          { status: { $ne: 'confirmed' } },
          { resolvedAt: { $gte: cutoffIso } },
          { resolvedAt: null },
          { resolvedAt: { $exists: false } }
        ];
      }

      return col
        .find(query)
        .project<ComplaintDoc>({ deleteTokenHash: 0, photoPublicId: 0 })
        .sort({ createdAt: -1 })
        .limit(Math.min(filter.limit, 100))
        .toArray();
    },

    async getById(id) {
      const col = await getComplaintsCollection();
      return col.findOne({ id });
    },

    async findByClientRequestId(clientRequestId) {
      const col = await getComplaintsCollection();
      return col.findOne({ clientRequestId });
    },

    async findNearbyDuplicate(lat, lng, category) {
      const col = await getComplaintsCollection();
      const nearby = await col
        .find({
          hidden: { $ne: true },
          status: { $in: Array.from(DUPLICATE_ACTIVE_STATUSES) },
          location: {
            $near: {
              $geometry: { type: 'Point', coordinates: [lng, lat] },
              $maxDistance: DUPLICATE_RADIUS_METERS
            }
          }
        })
        .limit(10)
        .toArray();

      for (const doc of nearby) {
        const dist = haversineMeters(lat, lng, doc.lat, doc.lng);
        if (doc.category === category && dist <= DUPLICATE_RADIUS_METERS) {
          return { doc, distanceMeters: Math.round(dist), reason: 'same_category' };
        }
        if (dist <= ANY_CATEGORY_DUPLICATE_RADIUS_METERS) {
          return { doc, distanceMeters: Math.round(dist), reason: 'very_close' };
        }
      }
      return null;
    },

    async create(doc) {
      const col = await getComplaintsCollection();
      await col.insertOne(doc);
      return doc;
    },

    async toggleUpvote(id, deviceId) {
      const col = await getComplaintsCollection();
      const existing = await col.findOne({ id });
      if (!existing) return null;
      if (existing.reporterDeviceId === deviceId) return 'self';

      const already = existing.upvoterDeviceIds.includes(deviceId);
      const now = new Date().toISOString();
      const nextUpvoters = already
        ? existing.upvoterDeviceIds.filter((d) => d !== deviceId)
        : [...existing.upvoterDeviceIds, deviceId];
      const nextVotes = Math.max(0, already ? existing.votes - 1 : existing.votes + 1);

      const updated = await col.findOneAndUpdate(
        { id },
        { $set: { upvoterDeviceIds: nextUpvoters, votes: nextVotes, updatedAt: now } },
        { returnDocument: 'after' }
      );
      if (!updated) return null;
      return { doc: updated, added: !already };
    },

    async confirmFixed(id, _deviceId) {
      const col = await getComplaintsCollection();
      const existing = await col.findOne({ id });
      if (!existing) return null;
      if (existing.status !== 'awaiting_confirmation') return 'invalid_status';

      const now = new Date().toISOString();
      const ev: ComplaintEvent = {
        date: now.slice(0, 10),
        status: 'confirmed',
        note: 'Confirmed fixed by resident.'
      };
      const updated = await col.findOneAndUpdate(
        { id },
        {
          $set: { status: 'confirmed', overdue: false, resolvedAt: now, updatedAt: now },
          $push: { events: ev }
        },
        { returnDocument: 'after' }
      );
      return updated;
    },

    async submitAppeal(id, _deviceId, reason) {
      const col = await getComplaintsCollection();
      const now = new Date().toISOString();
      const ev: ComplaintEvent = {
        date: now.slice(0, 10),
        status: 'under_appeal',
        note: `Appeal submitted: ${reason}`
      };
      return col.findOneAndUpdate(
        { id },
        {
          $set: { status: 'under_appeal', resolvedAt: null, updatedAt: now },
          $push: { events: ev }
        },
        { returnDocument: 'after' }
      );
    },

    async addFlag(id, flag) {
      const col = await getComplaintsCollection();
      const now = new Date().toISOString();
      return col.findOneAndUpdate(
        { id },
        { $push: { flags: flag }, $set: { updatedAt: now } },
        { returnDocument: 'after' }
      );
    },

    async listModerationQueue() {
      const col = await getComplaintsCollection();
      return col
        .find({
          $or: [
            { 'flags.0': { $exists: true } },
            { status: 'under_appeal' },
            { hidden: true }
          ]
        })
        .sort({ updatedAt: -1 })
        .limit(100)
        .toArray();
    },

    async moderate(id, patch) {
      const col = await getComplaintsCollection();
      const now = new Date().toISOString();
      const setObj: Record<string, unknown> = { updatedAt: now };
      if (patch.status !== undefined) {
        setObj.status = patch.status;
        if (RESOLVED_STATUSES.has(patch.status)) setObj.resolvedAt = now;
        else setObj.resolvedAt = null;
      }
      if (patch.hidden !== undefined) setObj.hidden = patch.hidden;
      if (patch.note !== undefined) setObj.moderationNote = patch.note;
      if (patch.officialRef !== undefined) setObj.officialRef = patch.officialRef || undefined;

      const update: Record<string, unknown> = { $set: setObj };
      if (patch.note || patch.status) {
        const existing = await col.findOne({ id });
        if (!existing) return null;
        const ev: ComplaintEvent = {
          date: now.slice(0, 10),
          status: patch.status ?? existing.status,
          note: patch.note ? `Moderator: ${patch.note}` : `Moderator updated status to ${patch.status}.`
        };
        update.$push = { events: ev };
      }

      return col.findOneAndUpdate({ id }, update, { returnDocument: 'after' });
    },

    async updateOfficialRef(id, ref) {
      const col = await getComplaintsCollection();
      const now = new Date().toISOString();
      return col.findOneAndUpdate(
        { id },
        { $set: { officialRef: ref, updatedAt: now } },
        { returnDocument: 'after' }
      );
    },

    async deleteById(id) {
      const col = await getComplaintsCollection();
      return col.findOneAndDelete({ id });
    }
  };
}

/**
 * Deterministic in-memory repository for automated smoke tests.
 */
export function createMemoryRepository(seed: ComplaintDoc[] = []): ComplaintRepository {
  const store = new Map<string, ComplaintDoc>();
  for (const doc of seed) store.set(doc.id, structuredClone(doc));

  return {
    async list(filter) {
      const nowMs = Date.now();
      let items = Array.from(store.values()).filter((d) => !d.hidden);
      if (filter.wardId) items = items.filter((d) => d.wardId === filter.wardId);
      if (filter.status) items = items.filter((d) => d.status === filter.status);
      if (filter.category) items = items.filter((d) => d.category === filter.category);
      if (filter.since) items = items.filter((d) => d.updatedAt > filter.since!);
      if (filter.archiveOnly) {
        items = items.filter((d) => isResolvedArchived(d, nowMs));
      } else if (!filter.includeArchive) {
        items = items.filter((d) => !isResolvedArchived(d, nowMs));
      }
      items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return items.slice(0, filter.limit).map((d) => structuredClone(d));
    },

    async getById(id) {
      const doc = store.get(id);
      return doc ? structuredClone(doc) : null;
    },

    async findByClientRequestId(clientRequestId) {
      for (const doc of store.values()) {
        if (doc.clientRequestId === clientRequestId) return structuredClone(doc);
      }
      return null;
    },

    async findNearbyDuplicate(lat, lng, category) {
      let best: { doc: ComplaintDoc; distanceMeters: number; reason: 'same_category' | 'very_close' } | null = null;
      for (const doc of store.values()) {
        if (doc.hidden || !DUPLICATE_ACTIVE_STATUSES.has(doc.status)) continue;
        const dist = haversineMeters(lat, lng, doc.lat, doc.lng);
        const matchReason =
          doc.category === category && dist <= DUPLICATE_RADIUS_METERS
            ? 'same_category'
            : dist <= ANY_CATEGORY_DUPLICATE_RADIUS_METERS
              ? 'very_close'
              : null;
        if (matchReason && (!best || dist < best.distanceMeters)) {
          best = { doc: structuredClone(doc), distanceMeters: Math.round(dist), reason: matchReason };
        }
      }
      return best;
    },

    async create(doc) {
      store.set(doc.id, structuredClone(doc));
      return structuredClone(doc);
    },

    async toggleUpvote(id, deviceId) {
      const existing = store.get(id);
      if (!existing) return null;
      if (existing.reporterDeviceId === deviceId) return 'self';
      const already = existing.upvoterDeviceIds.includes(deviceId);
      existing.upvoterDeviceIds = already
        ? existing.upvoterDeviceIds.filter((d) => d !== deviceId)
        : [...existing.upvoterDeviceIds, deviceId];
      existing.votes = Math.max(0, already ? existing.votes - 1 : existing.votes + 1);
      existing.updatedAt = new Date().toISOString();
      return { doc: structuredClone(existing), added: !already };
    },

    async confirmFixed(id) {
      const existing = store.get(id);
      if (!existing) return null;
      if (existing.status !== 'awaiting_confirmation') return 'invalid_status';
      const now = new Date().toISOString();
      existing.status = 'confirmed';
      existing.overdue = false;
      existing.resolvedAt = now;
      existing.updatedAt = now;
      existing.events.push({ date: now.slice(0, 10), status: 'confirmed', note: 'Confirmed fixed by resident.' });
      return structuredClone(existing);
    },

    async submitAppeal(id, _deviceId, reason) {
      const existing = store.get(id);
      if (!existing) return null;
      const now = new Date().toISOString();
      existing.status = 'under_appeal';
      existing.resolvedAt = null;
      existing.updatedAt = now;
      existing.events.push({ date: now.slice(0, 10), status: 'under_appeal', note: `Appeal submitted: ${reason}` });
      return structuredClone(existing);
    },

    async addFlag(id, flag) {
      const existing = store.get(id);
      if (!existing) return null;
      existing.flags.push(flag);
      existing.updatedAt = new Date().toISOString();
      return structuredClone(existing);
    },

    async listModerationQueue() {
      return Array.from(store.values())
        .filter((d) => d.flags.length > 0 || d.status === 'under_appeal' || d.hidden)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
        .map((d) => structuredClone(d));
    },

    async moderate(id, patch) {
      const existing = store.get(id);
      if (!existing) return null;
      const now = new Date().toISOString();
      if (patch.status !== undefined) {
        existing.status = patch.status;
        existing.resolvedAt = RESOLVED_STATUSES.has(patch.status) ? now : null;
      }
      if (patch.hidden !== undefined) existing.hidden = patch.hidden;
      if (patch.note !== undefined) existing.moderationNote = patch.note;
      if (patch.officialRef !== undefined) existing.officialRef = patch.officialRef || undefined;
      existing.updatedAt = now;
      if (patch.note || patch.status) {
        existing.events.push({
          date: now.slice(0, 10),
          status: patch.status ?? existing.status,
          note: patch.note ? `Moderator: ${patch.note}` : `Moderator updated status to ${patch.status}.`
        });
      }
      return structuredClone(existing);
    },

    async updateOfficialRef(id, ref) {
      const existing = store.get(id);
      if (!existing) return null;
      existing.officialRef = structuredClone(ref);
      existing.updatedAt = new Date().toISOString();
      return structuredClone(existing);
    },

    async deleteById(id) {
      const existing = store.get(id);
      if (!existing) return null;
      store.delete(id);
      return structuredClone(existing);
    }
  };
}
