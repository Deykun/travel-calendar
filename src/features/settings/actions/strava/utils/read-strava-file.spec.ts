import { describe, expect, it, vi } from 'vitest';

import { flattenActivities } from './flatten-activities';
import { parseActivitiesCsvContent } from './read-file-csv';
import { readStravaFile } from './read-strava-file';

vi.mock('@/utils/location-finder', () => ({
  getLocationFinder: async () => ({ getCountries: () => ['pl'] }),
}));

const GPX = '<gpx><trk><trkseg><trkpt lat="52" lon="16"><time>2026-05-01T10:00:00Z</time></trkpt></trkseg></trk></gpx>';

const getCsv = (fileName: string, meters: string) => {
  const row = Array.from({ length: 20 }, () => '');

  row[12] = fileName;
  row[17] = meters;

  return ['', row.join(',')].join('\n');
};

describe('readStravaFile', () => {
  it('gets distance from the csv row of the packed file when dropped unpacked', async () => {
    const activity = await readStravaFile(new File([GPX], '20549527046.GPX'), 'preflight');
    const activitiesMeta = parseActivitiesCsvContent(getCsv('activities/20549527046.gpx.gz', '2510.4'));

    expect(activity).toBeDefined();

    const [flattened] = flattenActivities({ activities: activity ? [activity] : [], activitiesMeta });

    expect(flattened?.meta.totalKm).toBe(2.5104);
  });
});
