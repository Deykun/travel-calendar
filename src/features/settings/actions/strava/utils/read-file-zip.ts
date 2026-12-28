import { BlobReader, BlobWriter, ZipReader } from '@zip.js/zip.js';

import { stravaSetProgress } from '../stores/useStravaIntegrationStore';
import { STRAVA_ACTIVITIES_DIR } from './constants';

export type ZipEntry = {
  // Path inside the archive: 'activities/4651448156.fit.gz'
  name: string;
  getFile: () => Promise<File>;
};

// The rest of the export (media, routes, ...) is skipped
const isStravaEntry = (filename: string) => {
  const path = filename.toLowerCase();

  // macOS adds '__MACOSX/activities/._1.gpx' metadata twins when a folder is zipped in Finder
  if (path.includes('__macosx/')) {
    return false;
  }

  return path.includes(STRAVA_ACTIVITIES_DIR) || path.endsWith('.csv');
};

// Reads only the archive's index, entries are decompressed on getFile(). Throws when it's not a zip.
export const readZipEntries = async (zip: Blob): Promise<ZipEntry[]> => {
  stravaSetProgress({ state: 'unzipping', value: 0, total: 1 });

  const entries = await new ZipReader(new BlobReader(zip)).getEntries({
    onprogress: (value, total, { filename }) => {
      if (isStravaEntry(filename)) {
        stravaSetProgress({ state: 'unzipping', name: filename, value, total });
      }
    },
  });

  return entries
    .filter((entry) => !entry.directory)
    .filter((entry) => isStravaEntry(entry.filename))
    .map((entry) => ({
      name: entry.filename,
      getFile: async () => new File([await entry.getData(new BlobWriter())], entry.filename.split('/').at(-1) ?? ''),
    }));
};
