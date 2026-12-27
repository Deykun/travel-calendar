import type { IntegrationStravaActivity } from '../actions/strava/types';
import { STRAVA_INDEXED_DB } from '../actions/strava/utils/constants';
import { openStravaDB } from './openStravaDB';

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
