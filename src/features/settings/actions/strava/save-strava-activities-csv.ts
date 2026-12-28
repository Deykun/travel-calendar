import { saveActivitiesMetaToIndexedDB } from '../../database/saveActivitiesMetaToIndexedDB';
import { STRAVA_ACTIVITIES_CSV_NAME } from './utils/constants';
import { readFileText } from './utils/read-file-content';
import { parseActivitiesCsvContent } from './utils/read-file-csv';

export const isStravaActivitiesCsv = (file: Pick<File, 'name'>) =>
  (file?.name ?? '').toLowerCase().includes(STRAVA_ACTIVITIES_CSV_NAME);

export const saveStravaActivitiesCsv = async (file: File): Promise<number> => {
  const metas = parseActivitiesCsvContent(await readFileText(file));

  if (metas.length === 0) {
    console.warn(`No activities found in: ${file.name}`);

    return 0;
  }

  await saveActivitiesMetaToIndexedDB(metas);

  return metas.length;
};
