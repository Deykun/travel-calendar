import { describe, expect, it } from 'vitest';

import type { DataStoreState } from '@/features/settings/stores/useDateStore';
import type { DateYYYYMMDD } from '@/types';

import type { IntegrationStravaActivity } from '../../types';
import { getStackWithDistance } from './get-stack-with-distance';

type Stack = Pick<
  DataStoreState,
  'dataByDay' | 'totalKmByActivityType' | 'totalKmByCountryByActivityType' | 'maxKmInOneDayByCountryByActivityType'
>;

const getStack = (dates: DateYYYYMMDD[]): Stack => ({
  totalKmByActivityType: { all: 0 },
  totalKmByCountryByActivityType: {},
  maxKmInOneDayByCountryByActivityType: {},
  dataByDay: Object.fromEntries(
    dates.map((date) => [
      date,
      {
        date,
        countriesCodes: [],
        countriesUnlockedThisDay: [],
        placeKeys: [],
        tripsKeys: [],
        distanceByCountryByActivity: {},
      },
    ]),
  ),
});

type ActivityParams = {
  from: DateYYYYMMDD;
  to?: DateYYYYMMDD;
  countries?: string[];
  totalKm?: number;
  activityType?: string;
  fractions?: IntegrationStravaActivity['meta']['fractionByDateByCountry'];
};

const getActivity = ({
  from,
  to = from,
  countries = ['pl'],
  totalKm,
  activityType,
  fractions = { [from]: { pl: 1 } },
}: ActivityParams): IntegrationStravaActivity => ({
  id: 'a',
  date_start: from,
  date_end: to,
  place: '',
  country_codes: countries,
  coordinatesByCountry: {},
  meta: { totalKm, activityType, fractionByDateByCountry: fractions },
});

describe('getStackWithDistance', () => {
  it('starts every country with all: 0 when there is no distance', () => {
    const stack = getStackWithDistance(
      getStack(['2026-05-01', '2026-05-02']),
      getActivity({ from: '2026-05-01', to: '2026-05-02' }),
    );

    expect(stack.dataByDay['2026-05-01']?.distanceByCountryByActivity).toEqual({ pl: { all: 0 } });
    expect(stack.dataByDay['2026-05-02']?.distanceByCountryByActivity).toEqual({ pl: { all: 0 } });
    expect(stack.totalKmByActivityType).toEqual({ all: 0 });
    expect(stack.totalKmByCountryByActivityType).toEqual({ pl: { all: 0 } });
    expect(stack.maxKmInOneDayByCountryByActivityType).toEqual({ pl: { all: 0 } });
  });

  it('adds km to all and to the activity type', () => {
    const stack = getStackWithDistance(
      getStack(['2026-05-01']),
      getActivity({ from: '2026-05-01', totalKm: 12, activityType: 'bike' }),
    );

    expect(stack.dataByDay['2026-05-01']?.distanceByCountryByActivity).toEqual({ pl: { bike: 12, all: 12 } });
    expect(stack.totalKmByActivityType).toEqual({ bike: 12, all: 12 });
    expect(stack.totalKmByCountryByActivityType).toEqual({ pl: { bike: 12, all: 12 } });
  });

  it('adds km only to all when the type is unknown', () => {
    const stack = getStackWithDistance(getStack(['2026-05-01']), getActivity({ from: '2026-05-01', totalKm: 12 }));

    expect(stack.dataByDay['2026-05-01']?.distanceByCountryByActivity).toEqual({ pl: { all: 12 } });
    expect(stack.totalKmByActivityType).toEqual({ all: 12 });
    expect(stack.totalKmByCountryByActivityType).toEqual({ pl: { all: 12 } });
  });

  it('sums items of the same day by type', () => {
    let stack = getStack(['2026-05-01']);

    stack = getStackWithDistance(stack, getActivity({ from: '2026-05-01', totalKm: 12, activityType: 'bike' }));
    stack = getStackWithDistance(stack, getActivity({ from: '2026-05-01', totalKm: 0.1, activityType: 'bike' }));
    stack = getStackWithDistance(stack, getActivity({ from: '2026-05-01', totalKm: 0.2, activityType: 'walk' }));
    stack = getStackWithDistance(stack, getActivity({ from: '2026-05-01' }));

    expect(stack.dataByDay['2026-05-01']?.distanceByCountryByActivity).toEqual({
      pl: { bike: 12.1, walk: 0.2, all: 12.3 },
    });
    expect(stack.totalKmByActivityType).toEqual({ bike: 12.1, walk: 0.2, all: 12.3 });
    expect(stack.totalKmByCountryByActivityType).toEqual({ pl: { bike: 12.1, walk: 0.2, all: 12.3 } });
    expect(stack.maxKmInOneDayByCountryByActivityType).toEqual({ pl: { bike: 12.1, walk: 0.2, all: 12.3 } });
  });

  it('divides km by fractions between days and countries', () => {
    const stack = getStackWithDistance(
      getStack(['2026-05-01', '2026-05-02']),
      getActivity({
        from: '2026-05-01',
        to: '2026-05-02',
        countries: ['pl', 'de'],
        totalKm: 100,
        activityType: 'bike',
        fractions: {
          '2026-05-01': { pl: 0.5 },
          '2026-05-02': { pl: 0.2, de: 0.3 },
        },
      }),
    );

    expect(stack.dataByDay['2026-05-01']?.distanceByCountryByActivity).toEqual({
      pl: { bike: 50, all: 50 },
      de: { all: 0 },
    });
    expect(stack.dataByDay['2026-05-02']?.distanceByCountryByActivity).toEqual({
      pl: { bike: 20, all: 20 },
      de: { bike: 30, all: 30 },
    });
    expect(stack.totalKmByActivityType).toEqual({ bike: 100, all: 100 });
    expect(stack.totalKmByCountryByActivityType).toEqual({
      pl: { bike: 70, all: 70 },
      de: { bike: 30, all: 30 },
    });
    expect(stack.maxKmInOneDayByCountryByActivityType).toEqual({
      pl: { bike: 50, all: 50 },
      de: { bike: 30, all: 30 },
    });
  });

  it('uses only the countries of the item (activity separated by country)', () => {
    const stack = getStackWithDistance(
      getStack(['2026-05-01']),
      getActivity({
        from: '2026-05-01',
        countries: ['de'],
        totalKm: 100,
        activityType: 'bike',
        fractions: { '2026-05-01': { pl: 0.7, de: 0.3 } },
      }),
    );

    expect(stack.dataByDay['2026-05-01']?.distanceByCountryByActivity).toEqual({ de: { bike: 30, all: 30 } });
    expect(stack.totalKmByActivityType).toEqual({ bike: 30, all: 30 });
    expect(stack.totalKmByCountryByActivityType).toEqual({ de: { bike: 30, all: 30 } });
  });

  it('keeps the best day of the country per type', () => {
    let stack = getStack(['2026-05-01', '2026-05-02', '2026-05-03']);

    stack = getStackWithDistance(stack, getActivity({ from: '2026-05-01', totalKm: 30, activityType: 'bike' }));
    stack = getStackWithDistance(stack, getActivity({ from: '2026-05-02', totalKm: 20, activityType: 'bike' }));
    stack = getStackWithDistance(stack, getActivity({ from: '2026-05-02', totalKm: 15, activityType: 'walk' }));
    stack = getStackWithDistance(stack, getActivity({ from: '2026-05-03', totalKm: 5, activityType: 'walk' }));

    expect(stack.totalKmByCountryByActivityType).toEqual({ pl: { bike: 50, walk: 20, all: 70 } });
    expect(stack.maxKmInOneDayByCountryByActivityType).toEqual({ pl: { bike: 30, walk: 15, all: 35 } });
  });

  it('skips days missing in the stack', () => {
    const stack = getStackWithDistance(
      getStack(['2026-05-01']),
      getActivity({ from: '2026-05-01', to: '2026-05-02', totalKm: 10, fractions: { '2026-05-02': { pl: 1 } } }),
    );

    expect(Object.keys(stack.dataByDay)).toEqual(['2026-05-01']);
    expect(stack.dataByDay['2026-05-01']?.distanceByCountryByActivity).toEqual({ pl: { all: 0 } });
    expect(stack.totalKmByActivityType).toEqual({ all: 0 });
    expect(stack.totalKmByCountryByActivityType).toEqual({ pl: { all: 0 } });
  });
});
