import { STRAVA_INDEXED_DB } from '../actions/strava/utils/constants';

let dbPromise: Promise<IDBDatabase> | undefined;

// One shared connection, reopened after a failure / close.
export const openStravaDB = (): Promise<IDBDatabase> => {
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

      if (!db.objectStoreNames.contains(STRAVA_INDEXED_DB.STORE_META)) {
        db.createObjectStore(STRAVA_INDEXED_DB.STORE_META, { keyPath: 'id' });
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

// Needed before deleting the database, an open connection blocks the delete.
export const closeStravaDB = async (): Promise<void> => {
  const openedDb = dbPromise;
  dbPromise = undefined;

  if (!openedDb) {
    return;
  }

  try {
    (await openedDb).close();
  } catch {
    // Never opened - nothing to close
  }
};
