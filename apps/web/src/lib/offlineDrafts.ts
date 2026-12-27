import type { OfflineDraft } from '@/types/domain';

const DB_NAME = 'pinoor-offline';
const STORE_NAME = 'drafts';
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open IndexedDB'));
  });
}

export async function listOfflineDrafts(): Promise<OfflineDraft[]> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const raw = Array.isArray(req.result) ? req.result : [];
        const list = raw.filter(
          (item): item is OfflineDraft =>
            Boolean(item) &&
            typeof item === 'object' &&
            typeof (item as OfflineDraft).id === 'string' &&
            typeof (item as OfflineDraft).createdAt === 'string' &&
            typeof (item as OfflineDraft).category === 'string'
        );
        list.sort((a, b) => (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt));
        resolve(list);
      };
      req.onerror = () => reject(req.error || new Error('Failed to read drafts'));
      tx.oncomplete = () => db.close();
    });
  } catch {
    return [];
  }
}

export async function saveOfflineDraft(draft: OfflineDraft): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(draft);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to save draft'));
    };
  });
}

export async function deleteOfflineDraft(id: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to delete draft'));
    };
  });
}

export async function countOfflineDrafts(): Promise<number> {
  const drafts = await listOfflineDrafts();
  return drafts.length;
}
