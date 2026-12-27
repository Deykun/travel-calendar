import { describe, expect, it, vi } from 'vitest';

import { type TrackPoint, buildActivity } from './build-activity';
import { STRAVA_FRACTION_POINTS_TO_CHECK, STRAVA_PREFLIGHT_POINTS_TO_CHECK } from './constants';

// West of 15°E is Germany, the rest is Poland
vi.mock('@/utils/location-finder', () => ({
  getLocationFinder: async () => ({
    getCountries: (_latitude: number, longitude: number) => (longitude < 15 ? ['de'] : ['pl']),
  }),
}));

const getPoint = (longitude: number, time: string): TrackPoint => ({ latitude: 52, longitude, time });

const build = (points: TrackPoint[], toPoint = (point: TrackPoint) => point) =>
  buildActivity('activity.gpx', points, toPoint, 'preflight');

// 101 points, 1° of longitude (~68.46 km at 52°N), from index 0 at 14.905°E
const getLongTrack = (startLongitude: number) =>
  Array.from({ length: 101 }, (_, index) => getPoint(startLongitude + index * 0.01, '2026-05-01T10:00:00'));

describe('buildActivity - meta', () => {
  it('gives the whole activity to the only country of a single day, without checking more points', async () => {
    const toPoint = vi.fn((point: TrackPoint) => point);
    const activity = await build(getLongTrack(16), toPoint);

    expect(activity?.meta).toEqual({ totalKm: undefined, fractionByDateByCountry: { '2026-05-01': { pl: 1 } } });
    expect(toPoint).toHaveBeenCalledTimes(STRAVA_PREFLIGHT_POINTS_TO_CHECK);
  });

  it('checks more points to divide the activity between countries', async () => {
    const toPoint = vi.fn((point: TrackPoint) => point);
    // first 10 points are in Germany, but only 1 of 5 preflight points
    const activity = await build(getLongTrack(14.905), toPoint);

    const fractions = activity?.meta.fractionByDateByCountry['2026-05-01'];

    expect(toPoint).toHaveBeenCalledTimes(STRAVA_PREFLIGHT_POINTS_TO_CHECK + STRAVA_FRACTION_POINTS_TO_CHECK);
    expect(activity?.country_codes).toEqual(['de', 'pl']);
    expect(fractions?.de).toBeCloseTo(0.09, 3);
    expect(fractions?.pl).toBeCloseTo(0.91, 3);
    expect(activity?.meta.totalKmRaw).toBeCloseTo(68.46, 1);
  });

  it('divides by distance between days', async () => {
    const activity = await build([
      getPoint(16, '2026-05-01T22:00:00'),
      getPoint(17, '2026-05-01T23:00:00'),
      getPoint(18, '2026-05-02T01:00:00'),
    ]);

    const fractions = activity?.meta.fractionByDateByCountry;

    expect(fractions?.['2026-05-01']?.pl).toBeCloseTo(0.75);
    expect(fractions?.['2026-05-02']?.pl).toBeCloseTo(0.25);
  });

  it('divides evenly when there is no distance', async () => {
    const activity = await build([getPoint(16, '2026-05-01T23:00:00'), getPoint(16, '2026-05-02T01:00:00')]);

    expect(activity?.meta.fractionByDateByCountry).toEqual({ '2026-05-01': { pl: 0.5 }, '2026-05-02': { pl: 0.5 } });
    expect(activity?.meta.totalKmRaw).toBe(0);
  });
});
