import type { CategoryKey, Complaint, Evidence, StatusKey } from '@/types/domain';
import { CATEGORIES } from '@/lib/pins';
import { lookupWardFromCoordinates } from '@/lib/wardLookup';
import { formatCaptureMeta, haversineMeters } from '@/lib/geo';

const STORAGE_COMPLAINTS_KEY = 'pinoor.localComplaints.v1';
const STORAGE_UPVOTES_KEY = 'pinoor.localUpvotes.v1';
const STORAGE_REPORTER_KEY = 'pinoor.reporterProfile.v1';
const STORAGE_DEVICE_ID_KEY = 'pinoor.deviceId.v1';

const VALID_STATUSES: ReadonlySet<StatusKey> = new Set([
  'open',
  'in_progress',
  'awaiting_confirmation',
  'confirmed',
  'under_appeal',
  'reopened',
  'rejected'
]);

const VALID_CATEGORIES: ReadonlySet<CategoryKey> = new Set([
  'pothole',
  'drainage',
  'streetlight',
  'garbage',
  'water',
  'power',
  'hazard',
  'footpath'
]);

export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'device-ssr';
  try {
    const existing = localStorage.getItem(STORAGE_DEVICE_ID_KEY);
    if (existing && existing.length >= 6) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(STORAGE_DEVICE_ID_KEY, generated);
    return generated;
  } catch {
    return 'device-ephemeral';
  }
}

export function isOwnComplaint(complaint: Complaint, deviceId?: string): boolean {
  if (complaint.reportedByMe === true) return true;
  const activeDevice = deviceId ?? getOrCreateDeviceId();
  return Boolean(complaint.reporterDeviceId && complaint.reporterDeviceId === activeDevice);
}

export interface ReporterProfile {
  name: string;
  street: string;
}

export interface CreateComplaintInput {
  title: string;
  category: CategoryKey;
  description: string;
  lat: number;
  lng: number;
  accuracyMeters?: number;
  capturedAt?: string;
  locationUnverified: boolean;
  safetyHazard?: boolean;
  photoDataUrl?: string;
  isSamplePhoto?: boolean;
}

/**
 * Typed Complaint service adapter.
 * Starts clean (no hardcoded sample complaints) and persists user-created pins & upvotes
 * locally in localStorage until the Express/MongoDB backend is wired.
 */
function sanitizeComplaint(raw: unknown, deviceId: string): Complaint | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Partial<Complaint>;
  if (typeof item.id !== 'string' || !item.id.trim()) return null;
  if (typeof item.title !== 'string') return null;
  if (typeof item.lat !== 'number' || !Number.isFinite(item.lat)) return null;
  if (typeof item.lng !== 'number' || !Number.isFinite(item.lng)) return null;

  const category: CategoryKey =
    item.category && VALID_CATEGORIES.has(item.category) ? item.category : 'pothole';
  const status: StatusKey =
    item.status && VALID_STATUSES.has(item.status) ? item.status : 'open';
  const reportedByMe =
    item.reportedByMe === true ||
    (item.reportedByMe === undefined &&
      (item.isLocalSubmission === true ||
        (typeof item.reporterDeviceId === 'string' && item.reporterDeviceId === deviceId)));
  const rawVotes = typeof item.votes === 'number' && Number.isFinite(item.votes) ? item.votes : 0;
  const votes = Math.max(reportedByMe ? 1 : 0, Math.round(rawVotes));

  return {
    ...item,
    id: item.id,
    title: item.title,
    category,
    department: typeof item.department === 'string' ? item.department : CATEGORIES[category].department,
    status,
    lat: item.lat,
    lng: item.lng,
    zone: typeof item.zone === 'string' ? item.zone : '',
    ward: typeof item.ward === 'string' ? item.ward : '',
    area: typeof item.area === 'string' ? item.area : '',
    date: typeof item.date === 'string' ? item.date : new Date().toISOString().slice(0, 10),
    ageDays: typeof item.ageDays === 'number' && Number.isFinite(item.ageDays) ? Math.max(0, item.ageDays) : 0,
    votes,
    overdue: Boolean(item.overdue),
    safetyHazard: Boolean(item.safetyHazard),
    locationUnverified: Boolean(item.locationUnverified),
    isLocalSubmission: item.isLocalSubmission ?? reportedByMe,
    reportedByMe,
    reporterDeviceId:
      typeof item.reporterDeviceId === 'string'
        ? item.reporterDeviceId
        : reportedByMe
          ? deviceId
          : undefined,
    officialRef:
      typeof item.officialRef === 'string' && item.officialRef.trim()
        ? item.officialRef.trim().slice(0, 64)
        : undefined,
    photoMode:
      item.photoMode === 'before' || item.photoMode === 'before_after' || item.photoMode === 'none'
        ? item.photoMode
        : 'none',
    captureMeta: typeof item.captureMeta === 'string' ? item.captureMeta : '',
    description: typeof item.description === 'string' ? item.description : '',
    events: Array.isArray(item.events) ? item.events : []
  };
}

export function loadInitialComplaints(): Complaint[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_COMPLAINTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const deviceId = getOrCreateDeviceId();
    const cleaned = parsed
      .map((entry) => sanitizeComplaint(entry, deviceId))
      .filter((entry): entry is Complaint => entry !== null);
    return cleaned;
  } catch {
    return [];
  }
}

export function saveLocalComplaints(list: Complaint[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_COMPLAINTS_KEY, JSON.stringify(list));
  } catch {
    // Storage quota full (e.g. large photo data URL) — keep working in-memory
  }
}

export function loadLocalUpvotedIds(complaints?: Complaint[]): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(STORAGE_UPVOTES_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();
    const deviceId = getOrCreateDeviceId();
    const ownIds = new Set(
      (complaints ?? [])
        .filter((c) => isOwnComplaint(c, deviceId))
        .map((c) => c.id)
    );
    return new Set(
      parsed.filter((id): id is string => typeof id === 'string' && !ownIds.has(id))
    );
  } catch {
    return new Set();
  }
}

export function saveLocalUpvotedIds(ids: Set<string>): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_UPVOTES_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // ignore storage errors
  }
}

export function loadReporterProfile(): ReporterProfile {
  if (typeof window === 'undefined') return { name: '', street: '' };
  try {
    const raw = localStorage.getItem(STORAGE_REPORTER_KEY);
    if (!raw) return { name: '', street: '' };
    const parsed = JSON.parse(raw) as Partial<ReporterProfile>;
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      street: typeof parsed.street === 'string' ? parsed.street : ''
    };
  } catch {
    return { name: '', street: '' };
  }
}

export function saveReporterProfile(profile: ReporterProfile): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      STORAGE_REPORTER_KEY,
      JSON.stringify({ name: profile.name.trim(), street: profile.street.trim() })
    );
  } catch {
    // ignore storage errors
  }
}

function nextLocalComplaintId(complaints: Complaint[]): string {
  let maxNum = 3000;
  for (const item of complaints) {
    const match = /^PIN-(\d+)$/.exec(item.id);
    if (match) {
      const n = Number(match[1]);
      if (n > maxNum) maxNum = n;
    }
  }
  return `PIN-${maxNum + 1}`;
}

export function isExactDuplicateSubmission(
  complaints: Complaint[],
  title: string,
  lat: number,
  lng: number
): Complaint | null {
  const norm = title.trim().toLowerCase();
  if (!norm) return null;
  for (const item of complaints) {
    if (item.status === 'rejected') continue;
    const sameTitle = item.title.trim().toLowerCase() === norm;
    const dist = haversineMeters(lat, lng, item.lat, item.lng);
    if (sameTitle && dist <= 25) return item;
  }
  return null;
}

export function applyCreateComplaint(
  complaints: Complaint[],
  input: CreateComplaintInput
): { complaints: Complaint[]; created: Complaint; duplicateOf?: Complaint } {
  const exactDup = isExactDuplicateSubmission(complaints, input.title, input.lat, input.lng);
  if (exactDup) {
    return { complaints, created: exactDup, duplicateOf: exactDup };
  }

  const id = nextLocalComplaintId(complaints);
  const wardInfo = lookupWardFromCoordinates(input.lat, input.lng);
  const cat = CATEGORIES[input.category];
  const capturedAt = input.capturedAt ?? new Date().toISOString();
  const todayIso = capturedAt.slice(0, 10);
  const hasPhoto = Boolean(input.photoDataUrl);
  const captureMeta = formatCaptureMeta({
    accuracyMeters: input.accuracyMeters,
    capturedAt,
    locationUnverified: input.locationUnverified,
    photoAttached: hasPhoto
  });
  const photoMetaSuffix = input.isSamplePhoto ? ' · sample photo (demo)' : '';

  const evidence: Evidence[] | undefined = hasPhoto
    ? [
        {
          kind: 'before',
          captureMeta: `${captureMeta}${photoMetaSuffix}`,
          url: input.photoDataUrl,
          accuracyMeters: input.accuracyMeters,
          capturedAt
        }
      ]
    : undefined;

  const created: Complaint = {
    id,
    title: input.title.trim(),
    category: input.category,
    department: cat.department,
    status: 'open',
    lat: input.lat,
    lng: input.lng,
    localBody: wardInfo.localBody,
    zone: wardInfo.zone,
    ward: wardInfo.ward,
    area: wardInfo.area,
    date: todayIso,
    ageDays: 0,
    votes: 1,
    overdue: false,
    safetyHazard: Boolean(input.safetyHazard || input.category === 'hazard'),
    locationUnverified: input.locationUnverified,
    isLocalSubmission: true,
    reportedByMe: true,
    reporterDeviceId: getOrCreateDeviceId(),
    photoMode: hasPhoto ? 'before' : 'none',
    captureMeta: hasPhoto
      ? `${captureMeta}${photoMetaSuffix}`
      : input.locationUnverified
        ? captureMeta
        : `${captureMeta} · photo optional`,
    evidence,
    description: input.description.trim(),
    events: [
      {
        date: todayIso,
        status: 'open',
        note: `Submitted (${input.locationUnverified ? 'location unverified, ' : ''}saved on this device).`
      }
    ]
  };

  const next = [created, ...complaints];
  saveLocalComplaints(next);
  return { complaints: next, created };
}

export function applyToggleUpvote(
  complaints: Complaint[],
  upvotedIds: Set<string>,
  id: string
): { complaints: Complaint[]; upvotedIds: Set<string> } {
  const target = complaints.find((item) => item.id === id);
  if (!target) return { complaints, upvotedIds };

  const deviceId = getOrCreateDeviceId();
  if (isOwnComplaint(target, deviceId)) {
    return { complaints, upvotedIds };
  }

  const nextUpvoted = new Set(upvotedIds);
  const removing = nextUpvoted.has(id);
  if (removing) nextUpvoted.delete(id);
  else nextUpvoted.add(id);

  const nextComplaints = complaints.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      votes: removing ? Math.max(0, item.votes - 1) : item.votes + 1
    };
  });

  saveLocalComplaints(nextComplaints);
  saveLocalUpvotedIds(nextUpvoted);
  return { complaints: nextComplaints, upvotedIds: nextUpvoted };
}

export function applyConfirmFixed(complaints: Complaint[], id: string): Complaint[] {
  const todayIso = new Date().toISOString().slice(0, 10);
  const next = complaints.map((item) => {
    if (item.id !== id || item.status !== 'awaiting_confirmation') return item;
    return {
      ...item,
      status: 'confirmed' as const,
      overdue: false,
      events: [
        ...item.events,
        {
          date: todayIso,
          status: 'confirmed' as const,
          note: 'Confirmed fixed by citizen (saved on this device).'
        }
      ]
    };
  });
  saveLocalComplaints(next);
  return next;
}

export function applyUpdateOfficialRef(
  complaints: Complaint[],
  id: string,
  officialRef: string
): Complaint[] {
  const cleaned = officialRef.trim().slice(0, 64);
  const next = complaints.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      officialRef: cleaned || undefined
    };
  });
  saveLocalComplaints(next);
  return next;
}

export function applySaveSharedComplaint(
  complaints: Complaint[],
  shared: Complaint
): { complaints: Complaint[]; saved: Complaint } {
  const existing = isExactDuplicateSubmission(complaints, shared.title, shared.lat, shared.lng);
  if (existing) return { complaints, saved: existing };

  const id = nextLocalComplaintId(complaints);
  const todayIso = new Date().toISOString().slice(0, 10);
  const saved: Complaint = {
    ...shared,
    id,
    date: todayIso,
    ageDays: 0,
    isLocalSubmission: true,
    reportedByMe: false,
    events: [
      {
        date: todayIso,
        status: 'open',
        note: 'Saved on this device from a neighbour share link.'
      }
    ]
  };
  const next = [saved, ...complaints];
  saveLocalComplaints(next);
  return { complaints: next, saved };
}

export function applySubmitAppeal(
  complaints: Complaint[],
  id: string,
  reason: string
): Complaint[] {
  const trimmed = reason.trim();
  if (!trimmed) return complaints;
  const todayIso = new Date().toISOString().slice(0, 10);

  const next = complaints.map((item) => {
    if (item.id !== id) return item;
    return {
      ...item,
      status: 'under_appeal' as const,
      events: [
        ...item.events,
        {
          date: todayIso,
          status: 'under_appeal' as const,
          note: `Not fixed (appeal saved on this device): ${trimmed}`
        }
      ]
    };
  });
  saveLocalComplaints(next);
  return next;
}
