import type { IntegrationStravaActivityMeta } from '../actions/strava/types';
import { STRAVA_INDEXED_DB } from '../actions/strava/utils/constants';
import { openStravaDB } from './openStravaDB';

// Returns saved rows of activities.csv, empty if the file was never imported.
export const getActivitiesMetaFromIndexedDB = async (): Promise<IntegrationStravaActivityMeta[]> => {
  const db = await openStravaDB();

  return new Promise<IntegrationStravaActivityMeta[]>((resolve, reject) => {
    const transaction = db.transaction(STRAVA_INDEXED_DB.STORE_META, 'readonly');
    const request = transaction.objectStore(STRAVA_INDEXED_DB.STORE_META).getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    transaction.onabort = () => reject(transaction.error);
  });
};
