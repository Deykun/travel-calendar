import type { IntegrationStravaActivity } from '../actions/strava/types';
import { STRAVA_INDEXED_DB } from '../actions/strava/utils/constants';
import { openStravaDB } from './openStravaDB';

export const getActivitiesFromIndexedDB = async (): Promise<IntegrationStravaActivity[]> => {
  const db = await openStravaDB();

  return new Promise<IntegrationStravaActivity[]>((resolve, reject) => {
    const transaction = db.transaction(STRAVA_INDEXED_DB.STORE_ACTIVITIES, 'readonly');
    const request = transaction.objectStore(STRAVA_INDEXED_DB.STORE_ACTIVITIES).getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    transaction.onabort = () => reject(transaction.error);
  });
};
