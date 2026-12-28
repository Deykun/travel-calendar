import { BlobWriter, TextReader, ZipWriter } from '@zip.js/zip.js';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { saveActivitiesMetaToIndexedDB } from '../../database/saveActivitiesMetaToIndexedDB';
import { parseStravaFiles } from './parse-strava-files';
import useStravaIntegrationsStore, { resetStravaIntegrationsStore } from './stores/useStravaIntegrationStore';

vi.mock('@/utils/location-finder', () => ({
  getLocationFinder: async () => ({ getCountries: () => ['pl'] }),
}));

vi.mock('../../database/saveActivityToIndexedDB', () => ({ saveActivityToIndexedDB: vi.fn() }));
vi.mock('../../database/saveActivitiesMetaToIndexedDB', () => ({ saveActivitiesMetaToIndexedDB: vi.fn() }));

const GPX = '<gpx><trk><trkseg><trkpt lat="52" lon="16"><time>2026-05-01T10:00:00Z</time></trkpt></trkseg></trk></gpx>';

const getCsv = (fileName: string) => {
  const row = Array.from({ length: 20 }, () => '');

  row[12] = fileName;

  return ['', row.join(',')].join('\n');
};

const getZip = async (contentByPath: { [path: string]: string }) => {
  const writer = new ZipWriter(new BlobWriter());

  for (const [path, content] of Object.entries(contentByPath)) {
    await writer.add(path, new TextReader(content));
  }

  return new File([await writer.close()], 'export.zip');
};

describe('parseStravaFiles', () => {
  beforeEach(() => {
    resetStravaIntegrationsStore();
    vi.clearAllMocks();
  });

  it('takes root activities.csv and activities/ files from a zip, skips the rest', async () => {
    const zip = await getZip({
      'activities.csv': getCsv('activities/1.gpx'),
      'activities/1.gpx': GPX,
      'media/2.gpx': GPX,
      'media/activities.csv': getCsv('activities/2.gpx'),
    });

    const activities = await parseStravaFiles([zip], 'preflight');

    expect(activities.map(({ id }) => id)).toEqual(['1.gpx']);
    expect(saveActivitiesMetaToIndexedDB).toHaveBeenCalledExactlyOnceWith([expect.objectContaining({ id: '1.gpx' })]);
  });

  it('reports progress of each phase', async () => {
    const states: string[] = [];

    const unsubscribe = useStravaIntegrationsStore.subscribe(({ progress }) => {
      if (states.at(-1) !== progress.state) {
        states.push(progress.state);
      }
    });

    await parseStravaFiles([await getZip({ 'activities/1.gpx': GPX }), new File([GPX], '2.gpx')], 'preflight');
    unsubscribe();

    expect(states).toEqual(expect.arrayContaining(['unzipping', 'loading-countries-border', 'parsing']));
    expect(useStravaIntegrationsStore.getState()).toMatchObject({
      status: 'loading',
      progress: { state: 'parsing', processed: 2, rejected: 0 },
    });
  });
});
