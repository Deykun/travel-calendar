import { saveActivitiesMetaToIndexedDB } from '../../database/saveActivitiesMetaToIndexedDB';
import { STRAVA_ACTIVITIES_CSV_NAME } from './utils/constants';
import { readFileText } from './utils/read-file-content';
import { parseActivitiesCsvContent } from './utils/read-file-csv';

export const isStravaActivitiesCsv = (file: File) => (file?.name ?? '').toLowerCase() === STRAVA_ACTIVITIES_CSV_NAME;

// activities.csv from the Strava export - distance & type of every activity, saved next to activities as meta
export const saveStravaActivitiesCsv = async (file: File): Promise<number> => {
  const metas = parseActivitiesCsvContent(await readFileText(file));

  if (metas.length === 0) {
    console.warn(`No activities found in: ${file.name}`);

    return 0;
  }

  await saveActivitiesMetaToIndexedDB(metas);

  return metas.length;
};
