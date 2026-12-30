import type { CategoryKey, Complaint } from '@/types/domain';
import {
  ApiError,
  createServerComplaint,
  fetchServerComplaints,
  uploadReportPhoto
} from '@/lib/apiClient';
import { lookupWardFromCoordinates } from '@/lib/wardLookup';

const DB_NAME = 'pinoor-sync';
const DB_VERSION = 1;
const STORE_SERVER_PINS = 'server_pins';
const STORE_OUTBOX = 'outbox';
const LEGACY_STORAGE_KEY = 'pinoor.localComplaints.v1';

export type OutboxStatus = 'waiting_to_send' | 'sending' | 'failed' | 'confirmed';

export interface OutboxReport {
  clientRequestId: string;
  title: string;
  category: CategoryKey;
  description: string;
  lat: number;
  lng: number;
  accuracyMeters?: number;
  capturedAt: string;
  locationUnverified: boolean;
  safetyHazard?: boolean;
  deviceId: string;
  photoBlob?: Blob;
  photoMimeType?: string;
  captureMeta?: string;
  officialRef?: string;
  isLegacyMigration?: boolean;
  legacyLocalId?: string;
  status: OutboxStatus;
  attempts: number;
  lastError?: string;
  lastErrorCode?: string;
  confirmedServerId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LegacyMigrationCandidate {
  complaint: Complaint;
  hasPhoto: boolean;
  inWard190Or191: boolean;
  warning?: string;
}

function openSyncDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SERVER_PINS)) {
        db.createObjectStore(STORE_SERVER_PINS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_OUTBOX)) {
        db.createObjectStore(STORE_OUTBOX, { keyPath: 'clientRequestId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open sync database'));
  });
}

export async function cacheServerPins(items: Complaint[]): Promise<void> {
  try {
    const db = await openSyncDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SERVER_PINS, 'readwrite');
      const store = tx.objectStore(STORE_SERVER_PINS);
      store.clear();
      for (const item of items) {
        store.put(item);
      }
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error || new Error('Failed to cache server pins'));
      };
    });
  } catch {
    // Non-fatal offline cache failure
  }
}

export async function getCachedServerPins(): Promise<Complaint[]> {
  try {
    const db = await openSyncDb();
    return await new Promise<Complaint[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SERVER_PINS, 'readonly');
      const req = tx.objectStore(STORE_SERVER_PINS).getAll();
      req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
      req.onerror = () => reject(req.error || new Error('Failed to read cached pins'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
}

export async function listOutboxReports(): Promise<OutboxReport[]> {
  try {
    const db = await openSyncDb();
    return await new Promise<OutboxReport[]>((resolve, reject) => {
      const tx = db.transaction(STORE_OUTBOX, 'readonly');
      const req = tx.objectStore(STORE_OUTBOX).getAll();
      req.onsuccess = () => {
        const list = Array.isArray(req.result) ? (req.result as OutboxReport[]) : [];
        list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        resolve(list);
      };
      req.onerror = () => reject(req.error || new Error('Failed to read outbox'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
}

export async function putOutboxReport(entry: OutboxReport): Promise<void> {
  const db = await openSyncDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_OUTBOX, 'readwrite');
    tx.objectStore(STORE_OUTBOX).put(entry);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to save outbox entry'));
    };
  });
}

/**
 * Deletes an outbox entry ONLY after the server has confirmed it with a server ID.
 */
async function deleteConfirmedOutboxReport(clientRequestId: string, confirmedServerId: string): Promise<void> {
  if (!confirmedServerId) return;
  const db = await openSyncDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_OUTBOX, 'readwrite');
    tx.objectStore(STORE_OUTBOX).delete(clientRequestId);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to delete confirmed outbox item'));
    };
  });
}

export async function queueReportForSync(input: {
  title: string;
  category: CategoryKey;
  description: string;
  lat: number;
  lng: number;
  accuracyMeters?: number;
  capturedAt?: string;
  locationUnverified: boolean;
  safetyHazard?: boolean;
  deviceId: string;
  photoBlob?: Blob;
  captureMeta?: string;
  officialRef?: string;
  isLegacyMigration?: boolean;
  legacyLocalId?: string;
}): Promise<OutboxReport> {
  const now = new Date().toISOString();
  const clientRequestId =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `req-${crypto.randomUUID()}`
      : `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

  const entry: OutboxReport = {
    clientRequestId,
    title: input.title.trim(),
    category: input.category,
    description: input.description.trim(),
    lat: input.lat,
    lng: input.lng,
    accuracyMeters: input.accuracyMeters,
    capturedAt: input.capturedAt ?? now,
    locationUnverified: input.locationUnverified,
    safetyHazard: input.safetyHazard,
    deviceId: input.deviceId,
    photoBlob: input.photoBlob,
    photoMimeType: input.photoBlob?.type,
    captureMeta: input.captureMeta,
    officialRef: input.officialRef,
    isLegacyMigration: input.isLegacyMigration,
    legacyLocalId: input.legacyLocalId,
    status: 'waiting_to_send',
    attempts: 0,
    createdAt: now,
    updatedAt: now
  };
  await putOutboxReport(entry);
  return entry;
}

export async function flushOutboxQueue(): Promise<{
  confirmed: Complaint[];
  remaining: OutboxReport[];
}> {
  const pending = await listOutboxReports();
  const confirmed: Complaint[] = [];

  for (const item of pending) {
    if (item.status === 'confirmed' && item.confirmedServerId) {
      await deleteConfirmedOutboxReport(item.clientRequestId, item.confirmedServerId);
      continue;
    }

    const sendingEntry: OutboxReport = {
      ...item,
      status: 'sending',
      attempts: item.attempts + 1,
      updatedAt: new Date().toISOString()
    };
    await putOutboxReport(sendingEntry);

    try {
      let photoUrl: string | undefined;
      if (item.photoBlob) {
        const uploaded = await uploadReportPhoto(item.photoBlob);
        photoUrl = uploaded.url;
      }

      const res = await createServerComplaint({
        clientRequestId: item.clientRequestId,
        title: item.title,
        category: item.category,
        description: item.description,
        lat: item.lat,
        lng: item.lng,
        accuracyMeters: item.accuracyMeters,
        capturedAt: item.capturedAt,
        locationUnverified: item.locationUnverified,
        safetyHazard: item.safetyHazard,
        deviceId: item.deviceId,
        photoUrl,
        captureMeta: item.captureMeta,
        officialRef: item.officialRef,
        isLegacyMigration: item.isLegacyMigration
      });

      if (res.ok && res.item?.id) {
        confirmed.push(res.item);
        // Safe to remove ONLY after server returned confirmed ID
        await deleteConfirmedOutboxReport(item.clientRequestId, res.item.id);
      } else {
        throw new Error('Server did not confirm report ID');
      }
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : null;
      await putOutboxReport({
        ...sendingEntry,
        status: 'failed',
        lastError: err instanceof Error ? err.message : 'Unable to send report',
        lastErrorCode: apiErr?.code,
        updatedAt: new Date().toISOString()
      });
    }
  }

  const remaining = await listOutboxReports();
  return { confirmed, remaining };
}

export async function refreshComplaintsFromServer(deviceId: string): Promise<{
  items: Complaint[];
  source: 'server' | 'cache';
}> {
  try {
    const res = await fetchServerComplaints({ deviceId });
    if (res.ok && Array.isArray(res.items)) {
      await cacheServerPins(res.items);
      return { items: res.items, source: 'server' };
    }
  } catch {
    // Offline or API not deployed yet — fall back to IndexedDB cache
  }
  const cached = await getCachedServerPins();
  return { items: cached, source: 'cache' };
}

/**
 * Converts a legacy base64 photo data URL from localStorage into a binary Blob
 * for safe storage in the IndexedDB outbox.
 */
export async function dataUrlToBlob(dataUrl: string): Promise<Blob | undefined> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return undefined;
  try {
    const res = await fetch(dataUrl);
    return await res.blob();
  } catch {
    return undefined;
  }
}

/**
 * Detects legacy localStorage pins (`pinoor.localComplaints.v1`) for the
 * user-reviewed "Upload my saved pins" migration flow without dropping items silently.
 */
export function detectLegacyLocalComplaints(): LegacyMigrationCandidate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is Complaint =>
          Boolean(entry) &&
          typeof entry === 'object' &&
          typeof entry.id === 'string' &&
          typeof entry.title === 'string' &&
          typeof entry.lat === 'number' &&
          typeof entry.lng === 'number'
      )
      .map((complaint) => {
        const hasPhoto = Boolean(complaint.evidence?.[0]?.url);
        const wardInfo = lookupWardFromCoordinates(complaint.lat, complaint.lng);
        const inWard190Or191 = wardInfo.id === 'ward-190' || wardInfo.id === 'ward-191';
        let warning: string | undefined;
        if (!inWard190Or191) {
          warning = `Outside approximate Ward 190/191 boundary (${wardInfo.ward || 'nearby'}). Adjust pin before upload.`;
        } else if (!hasPhoto) {
          warning = 'No photo attached (allowed to migrate).';
        }
        return {
          complaint,
          hasPhoto,
          inWard190Or191,
          warning
        };
      });
  } catch {
    return [];
  }
}

/**
 * Queues a single legacy complaint into the IndexedDB outbox as a binary-Blob entry.
 * Does NOT delete the legacy localStorage record until confirmed by the server.
 */
export async function queueLegacyComplaintForMigration(
  complaint: Complaint,
  deviceId: string
): Promise<OutboxReport> {
  const rawPhoto = complaint.evidence?.[0]?.url;
  const photoBlob = rawPhoto ? await dataUrlToBlob(rawPhoto) : undefined;
  return queueReportForSync({
    title: complaint.title,
    category: complaint.category,
    description: complaint.description || '',
    lat: complaint.lat,
    lng: complaint.lng,
    locationUnverified: complaint.locationUnverified,
    safetyHazard: complaint.safetyHazard,
    deviceId,
    photoBlob,
    captureMeta: complaint.captureMeta,
    officialRef: complaint.officialRef,
    isLegacyMigration: true,
    legacyLocalId: complaint.id
  });
}
