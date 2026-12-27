import { STRAVA_INDEXED_DB } from '../actions/strava/utils/constants';
import { closeStravaDB } from './openStravaDB';

// Drops the whole database.
export const removeStravaIndexedDB = async (): Promise<void> => {
  await closeStravaDB();

  return new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(STRAVA_INDEXED_DB.NAME);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
    // Still open in another tab - don't hang, the delete finishes once that tab closes it
    request.onblocked = () => reject(new Error('IndexedDB delete blocked by another tab.'));
  });
};
