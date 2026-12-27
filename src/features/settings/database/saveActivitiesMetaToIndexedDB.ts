import type { IntegrationStravaActivityMeta } from '../actions/strava/types';
import { STRAVA_INDEXED_DB } from '../actions/strava/utils/constants';
import { openStravaDB } from './openStravaDB';

// Saves by activity id (file name), so meta matches the activity saved from that file. One transaction for all rows.
export const saveActivitiesMetaToIndexedDB = async (metas: IntegrationStravaActivityMeta[]): Promise<void> => {
  const db = await openStravaDB();

  return new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STRAVA_INDEXED_DB.STORE_META, 'readwrite');
    const store = transaction.objectStore(STRAVA_INDEXED_DB.STORE_META);

    metas.forEach((meta) => store.put(meta));

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
};
