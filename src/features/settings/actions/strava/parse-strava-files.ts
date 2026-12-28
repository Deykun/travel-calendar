import pLimit from 'p-limit';

import { getLocationFinder } from '@/utils/location-finder';

import { saveActivityToIndexedDB } from '../../database/saveActivityToIndexedDB';
import { isStravaActivitiesCsv, saveStravaActivitiesCsv } from './save-strava-activities-csv';
import {
  stravaAddFile,
  stravaEndLoading,
  stravaSetProgress,
  stravaStartLoading,
} from './stores/useStravaIntegrationStore';
import type { IntegrationStravaActivity } from './types';
import type { ParseFileMode } from './utils/build-activity';
import { STRAVA_ALLOWED_FORMATS } from './utils/constants';
import { getFileFormat, isZipFile } from './utils/read-file-content';
import type { ZipEntry } from './utils/read-file-zip';
import { readStravaFile } from './utils/read-strava-file';

type StravaSource = File | ZipEntry;

const getFile = (source: StravaSource) => ('getFile' in source ? source.getFile() : source);

const getSources = async (file: File): Promise<StravaSource[]> => {
  if (!isZipFile(file)) {
    return [file];
  }

  try {
    // Zip library is loaded only when a zip is dropped
    const { readZipEntries } = await import('./utils/read-file-zip');

    return await readZipEntries(file);
  } catch (error) {
    console.warn(`Zip read error: ${file.name}`, error);

    return [];
  }
};

export const parseStravaFiles = async (files: File[], mode: ParseFileMode): Promise<IntegrationStravaActivity[]> => {
  stravaStartLoading({ total: files.length });

  const sources = (await Promise.all(files.map(getSources))).flat();
  const activitiesCsv = sources.find(isStravaActivitiesCsv);

  if (activitiesCsv) {
    try {
      await saveStravaActivitiesCsv(await getFile(activitiesCsv));
    } catch (error) {
      console.warn(`Meta save error: ${activitiesCsv.name}`, error);
    }
  }

  const filesToParse = sources.filter((source) => STRAVA_ALLOWED_FORMATS.includes(getFileFormat(source?.name ?? '')));

  if (filesToParse.length === 0) {
    stravaEndLoading();
    return [];
  }

  stravaStartLoading({ total: filesToParse.length });

  stravaSetProgress({ state: 'loading-countries-border', value: 0, total: 1 });
  // Failed load is reported per file while parsing
  await getLocationFinder().catch(() => undefined);

  stravaSetProgress({ state: 'parsing', value: 0, total: filesToParse.length });

  const activities: IntegrationStravaActivity[] = [];

  const limit = pLimit(mode === 'preflight' ? 200 : 10);

  const promises = filesToParse.map((source) => {
    return limit(
      () =>
        new Promise<boolean>((resolve) => {
          const processFile = async (source: StravaSource) => {
            let activity: IntegrationStravaActivity | undefined;

            try {
              activity = await readStravaFile(await getFile(source), mode);
            } catch (error) {
              console.warn(`File read error: ${source.name}`, error);
            }

            if (activity) {
              try {
                await saveActivityToIndexedDB(activity);
              } catch (error) {
                console.warn(`IndexedDB save error: ${source.name}`, error);
              }
              activities.push(activity);
            }
            stravaAddFile(activity ? 'processed' : 'rejected');
            resolve(!!activity);
          };
          processFile(source);
        }),
    );
  });

  await Promise.all(promises);

  return activities;
};
