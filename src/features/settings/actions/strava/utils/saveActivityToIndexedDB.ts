import type { IntegrationStravaActivity } from '../types';
import { STRAVA_INDEXED_DB } from './constants';

let dbPromise: Promise<IDBDatabase> | undefined;

// One shared connection, reopened after a failure / close.
const openStravaDB = (): Promise<IDBDatabase> => {
  if (dbPromise) {
    return dbPromise;
  }

  const promise = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(STRAVA_INDEXED_DB.NAME, STRAVA_INDEXED_DB.VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STRAVA_INDEXED_DB.STORE_ACTIVITIES)) {
        db.createObjectStore(STRAVA_INDEXED_DB.STORE_ACTIVITIES, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => {
      const db = request.result;

      db.onclose = () => {
        dbPromise = undefined;
      };
      // Another tab wants to upgrade - let it
      db.onversionchange = () => {
        db.close();
        dbPromise = undefined;
      };

      resolve(db);
    };

    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('IndexedDB open blocked by another tab.'));
  });

  dbPromise = promise;
  promise.catch(() => {
    dbPromise = undefined;
  });

  return promise;
};

// Saves by activity id (file name), so re-importing the same file overwrites it.
export const saveActivityToIndexedDB = async (activity: IntegrationStravaActivity): Promise<void> => {
  const db = await openStravaDB();

  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STRAVA_INDEXED_DB.STORE_ACTIVITIES, 'readwrite');

    transaction.objectStore(STRAVA_INDEXED_DB.STORE_ACTIVITIES).put(activity);

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
};
