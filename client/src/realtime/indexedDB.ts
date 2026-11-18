import { CanvasElement, DeltaMessage } from '../types/protocol';

const DB_NAME = 'AetherBoardLocalStore';
const DB_VERSION = 1;
const STORE_ELEMENTS = 'elements';
const STORE_OFFLINE_QUEUE = 'offlineQueue';

let dbPromise: Promise<IDBDatabase> | null = null;

export function getDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_ELEMENTS)) {
        db.createObjectStore(STORE_ELEMENTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_OFFLINE_QUEUE)) {
        db.createObjectStore(STORE_OFFLINE_QUEUE, { autoIncrement: true, keyPath: 'queueId' });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      console.error('[IndexedDB] Failed to open local database:', request.error);
      reject(request.error);
    };
  });

  return dbPromise;
}

/**
 * Persists all elements of a room into local IndexedDB
 */
export async function saveLocalSnapshot(roomId: string, elements: CanvasElement[]): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction([STORE_ELEMENTS], 'readwrite');
    const store = tx.objectStore(STORE_ELEMENTS);

    // Save each element with roomId composite or attribute
    for (const el of elements) {
      store.put({ ...el, _roomId: roomId });
    }

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('[IndexedDB] Error persisting local snapshot:', err);
  }
}

/**
 * Loads cached elements from IndexedDB when starting offline
 */
export async function loadLocalSnapshot(roomId: string): Promise<CanvasElement[]> {
  try {
    const db = await getDB();
    const tx = db.transaction([STORE_ELEMENTS], 'readonly');
    const store = tx.objectStore(STORE_ELEMENTS);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        const all = request.result as (CanvasElement & { _roomId: string })[];
        const roomElements = all.filter(el => el._roomId === roomId && !el.isDeleted);
        resolve(roomElements);
      };
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn('[IndexedDB] Error loading local snapshot:', err);
    return [];
  }
}

/**
 * Enqueues a delta operation when the client is disconnected / offline
 */
export async function enqueueOfflineDelta(delta: DeltaMessage): Promise<void> {
  try {
    const db = await getDB();
    const tx = db.transaction([STORE_OFFLINE_QUEUE], 'readwrite');
    const store = tx.objectStore(STORE_OFFLINE_QUEUE);
    store.add(delta);

    return new Promise((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn('[IndexedDB] Error enqueuing offline mutation:', err);
  }
}

/**
 * Retrieves and clears all queued offline mutations once reconnected
 */
export async function flushOfflineQueue(): Promise<DeltaMessage[]> {
  try {
    const db = await getDB();
    const tx = db.transaction([STORE_OFFLINE_QUEUE], 'readwrite');
    const store = tx.objectStore(STORE_OFFLINE_QUEUE);
    const request = store.getAll();

    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        const queued = request.result as DeltaMessage[];
        store.clear();
        resolve(queued);
      };
      request.onerror = () => reject(request.error);
    });
  } catch (err) {
    console.warn('[IndexedDB] Error flushing offline queue:', err);
    return [];
  }
}
