import { describe, expect, it } from 'vitest';

import type { DateYYYYMMDD } from '@/types';

import type { IntegrationStravaActivity, IntegrationStravaActivityMeta } from '../types';
import { flattenActivities } from './flatten-activities';

type ActivityParams = {
  id: string;
  from: DateYYYYMMDD;
  to?: DateYYYYMMDD;
  countries?: string[];
  fractions?: IntegrationStravaActivity['meta']['fractionByDateByCountry'];
};

const getActivity = ({
  id,
  from,
  to = from,
  countries = ['pl'],
  fractions = { [from]: { pl: 1 } },
}: ActivityParams): IntegrationStravaActivity => ({
  id,
  date_start: from,
  date_end: to,
  place: '',
  country_codes: countries,
  coordinatesByCountry: {},
  meta: { totalKm: undefined, fractionByDateByCountry: fractions },
});

const getMeta = (id: string, totalKm: number | undefined, activityType = 'Walk'): IntegrationStravaActivityMeta => ({
  id,
  totalKm,
  activityType,
});

describe('flattenActivities - without meta', () => {
  it('merges overlapping and consecutive days, keeps the gap', () => {
    const flattened = flattenActivities({
      activities: [
        getActivity({ id: 'c', from: '2026-05-03' }),
        getActivity({ id: 'a', from: '2026-05-01', to: '2026-05-02' }),
        getActivity({ id: 'b', from: '2026-05-02' }),
        getActivity({ id: 'd', from: '2026-05-05' }),
      ],
    });

    expect(flattened.map(({ id, date_start, date_end }) => [id, date_start, date_end])).toEqual([
      ['a', '2026-05-01', '2026-05-03'],
      ['d', '2026-05-05', '2026-05-05'],
    ]);
    // Only merged activities have sources
    expect(flattened.map(({ sourceIds }) => sourceIds)).toEqual([['a', 'b', 'c'], undefined]);
    // No distance to weight by
    expect(flattened[0]?.meta).toEqual({ totalKm: undefined, fractionByDateByCountry: { '2026-05-01': { pl: 1 } } });
  });

  it('keeps different countries apart', () => {
    const flattened = flattenActivities({
      activities: [
        getActivity({ id: 'a', from: '2026-05-01' }),
        getActivity({ id: 'b', from: '2026-05-01', countries: ['de'] }),
      ],
    });

    expect(flattened.map(({ id }) => id)).toEqual(['a', 'b']);
  });
});

describe('flattenActivities - with meta', () => {
  it('attaches meta to each activity by id', () => {
    const flattened = flattenActivities({
      activities: [getActivity({ id: 'a.gpx', from: '2026-05-01' }), getActivity({ id: 'b.gpx', from: '2026-05-05' })],
      activitiesMeta: [getMeta('a.gpx', 2.5, 'Walk'), getMeta('other.gpx', 10, 'Ride')],
    });

    expect(flattened[0]?.meta).toMatchObject({ totalKm: 2.5, activityType: 'Walk' });
    expect(flattened[1]?.meta).toMatchObject({ totalKm: undefined });
    expect(flattened[1]?.meta.activityType).toBeUndefined();
  });

  it('sums km and weights fractions by km', () => {
    const [activity, ...rest] = flattenActivities({
      activities: [
        getActivity({ id: 'a', from: '2026-05-01' }),
        getActivity({
          id: 'b',
          from: '2026-05-01',
          to: '2026-05-02',
          fractions: { '2026-05-01': { pl: 0.5 }, '2026-05-02': { pl: 0.5 } },
        }),
        getActivity({ id: 'c', from: '2026-05-03' }),
      ],
      activitiesMeta: [getMeta('a', 10), getMeta('b', 20), getMeta('c', 10)],
    });

    expect(rest).toEqual([]);
    expect(activity).toMatchObject({ id: 'a', date_start: '2026-05-01', date_end: '2026-05-03' });
    expect(activity?.meta.totalKm).toBe(40);
    expect(activity?.meta.activityType).toBe('Walk');

    const fractions = activity?.meta.fractionByDateByCountry;

    // 10 km of a + 10 km of b, 10 km of b, 10 km of c
    expect(fractions?.['2026-05-01']?.pl).toBeCloseTo(0.5);
    expect(fractions?.['2026-05-02']?.pl).toBeCloseTo(0.25);
    expect(fractions?.['2026-05-03']?.pl).toBeCloseTo(0.25);
  });

  it('weights fractions of each country', () => {
    const countries = ['de', 'pl'];
    const [activity] = flattenActivities({
      activities: [
        getActivity({ id: 'a', from: '2026-05-01', countries, fractions: { '2026-05-01': { de: 0.2, pl: 0.8 } } }),
        getActivity({ id: 'b', from: '2026-05-02', countries, fractions: { '2026-05-02': { de: 1 } } }),
      ],
      activitiesMeta: [getMeta('a', 30), getMeta('b', 10)],
    });

    const fractions = activity?.meta.fractionByDateByCountry;

    expect(fractions?.['2026-05-01']?.de).toBeCloseTo(0.15);
    expect(fractions?.['2026-05-01']?.pl).toBeCloseTo(0.6);
    expect(fractions?.['2026-05-02']?.de).toBeCloseTo(0.25);
  });

  it('counts both the same when there is no distance', () => {
    const [activity] = flattenActivities({
      activities: [getActivity({ id: 'a', from: '2026-05-01' }), getActivity({ id: 'b', from: '2026-05-02' })],
      activitiesMeta: [getMeta('a', 0), getMeta('b', 0)],
    });

    expect(activity?.meta.totalKm).toBe(0);
    expect(activity?.meta.fractionByDateByCountry).toEqual({ '2026-05-01': { pl: 0.5 }, '2026-05-02': { pl: 0.5 } });
  });

  it('keeps different activity types apart, even when another type is in between', () => {
    const flattened = flattenActivities({
      activities: [
        getActivity({ id: 'walk-1', from: '2026-05-01' }),
        getActivity({ id: 'ride', from: '2026-05-01' }),
        getActivity({ id: 'walk-2', from: '2026-05-02' }),
      ],
      activitiesMeta: [getMeta('walk-1', 5), getMeta('ride', 40, 'Ride'), getMeta('walk-2', 3)],
    });

    expect(flattened.map(({ id, date_end, meta }) => [id, date_end, meta.totalKm])).toEqual([
      ['walk-1', '2026-05-02', 8],
      ['ride', '2026-05-01', 40],
    ]);
    expect(flattened.map(({ sourceIds }) => sourceIds)).toEqual([['walk-1', 'walk-2'], undefined]);
  });

  it('keeps activities with and without meta apart', () => {
    const flattened = flattenActivities({
      activities: [getActivity({ id: 'a', from: '2026-05-01' }), getActivity({ id: 'b', from: '2026-05-02' })],
      activitiesMeta: [getMeta('a', 5)],
    });

    expect(flattened.map(({ id, meta }) => [id, meta.totalKm])).toEqual([
      ['a', 5],
      ['b', undefined],
    ]);
  });
});
