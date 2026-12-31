import { afterEach, describe, expect, it } from 'vitest';

import useFiltersStore, { resetFilterStore } from '@/features/filters/stores/useFilterStore';
import { getYearsAbroad } from '@/features/filters/utils/get-years-abroad';
import type { DateYYYYMMDD, MetadataDay } from '@/types';

import type { DataStoreState } from '../../stores/useDateStore';
import { getFiltered } from './index';

const getDataByDay = (
  distanceByCountryByActivityByDate: Record<DateYYYYMMDD, MetadataDay['distanceByCountryByActivity']>,
): DataStoreState['dataByDay'] =>
  Object.fromEntries(
    Object.entries(distanceByCountryByActivityByDate).map(([date, distanceByCountryByActivity]) => [
      date,
      {
        date: date as DateYYYYMMDD,
        countriesCodes: Object.keys(distanceByCountryByActivity),
        countriesUnlockedThisDay: [],
        placeKeys: [],
        tripsKeys: [],
        distanceByCountryByActivity,
      },
    ]),
  );

const dataByDay = getDataByDay({
  '2023-05-01': { pl: { bike: 30, all: 30 } },
  '2023-05-02': { pl: { bike: 10, all: 10 }, de: { walk: 5, all: 5 } },
  '2023-05-03': { pl: { bike: 20, all: 20 } },
  '2024-05-01': { pl: { bike: 50, all: 50 } },
  '2024-06-01': { pl: { bike: 70, all: 70 } },
});

describe('getFiltered', () => {
  afterEach(() => {
    resetFilterStore();
  });

  it('sums month distance and keeps its best year and best day', () => {
    const { summaryByMonth } = getFiltered(dataByDay).filtered;

    expect(summaryByMonth[5]?.totalDistanceByActivityType).toEqual({ bike: 110, walk: 5, all: 115 });
    expect(summaryByMonth[5]?.maxDistanceInOneYearByActivityType).toEqual({ bike: 60, walk: 5, all: 65 });
    expect(summaryByMonth[5]?.maxDistanceInOneDayByActivityType).toEqual({ bike: 50, walk: 5, all: 50 });

    expect(summaryByMonth[6]?.totalDistanceByActivityType).toEqual({ bike: 70, all: 70 });
    expect(summaryByMonth[6]?.maxDistanceInOneYearByActivityType).toEqual({ bike: 70, all: 70 });
    expect(summaryByMonth[6]?.maxDistanceInOneDayByActivityType).toEqual({ bike: 70, all: 70 });
  });

  it('skips month distance of home countries and of days out of range', () => {
    useFiltersStore.setState((state) => ({
      activeFilters: { ...state.activeFilters, homeCountriesCodes: ['de'], from: '2023-05-02' },
    }));

    const { summaryByMonth } = getFiltered(dataByDay).filtered;

    expect(summaryByMonth[5]?.totalDistanceByActivityType).toEqual({ bike: 80, all: 80 });
    expect(summaryByMonth[5]?.maxDistanceInOneYearByActivityType).toEqual({ bike: 50, all: 50 });
    expect(summaryByMonth[5]?.maxDistanceInOneDayByActivityType).toEqual({ bike: 50, all: 50 });
  });

  it('groups day distance by year and by country', () => {
    const { summaryByDay } = getFiltered(dataByDay).filtered;

    expect(summaryByDay['05-01']?.byYear).toEqual({
      meta: {
        byActivity: { bike: 80, all: 80 },
        byCountry: { pl: { countryCode: 'pl', byActivity: { bike: 80, all: 80 } } },
        countriesUnlockedThisDay: [],
        indexInSortingByUnlocking: 1,
      },
      2023: {
        meta: { byActivity: { bike: 30, all: 30 } },
        byCountry: { pl: { countryCode: 'pl', byActivity: { bike: 30, all: 30 } } },
      },
      2024: {
        meta: { byActivity: { bike: 50, all: 50 } },
        byCountry: { pl: { countryCode: 'pl', byActivity: { bike: 50, all: 50 } } },
      },
    });
  });

  it('keeps only years abroad in day summary', () => {
    useFiltersStore.setState((state) => ({
      activeFilters: { ...state.activeFilters, homeCountriesCodes: ['pl'] },
    }));

    const { summaryByDay } = getFiltered(dataByDay).filtered;

    expect(getYearsAbroad(summaryByDay['05-01']?.byYear)).toEqual([]);
    expect(getYearsAbroad(summaryByDay['05-02']?.byYear)).toEqual(['2023']);
    expect(summaryByDay['05-02']?.byYear.meta.byCountry).toEqual({
      de: { countryCode: 'de', byActivity: { walk: 5, all: 5 } },
    });
  });

  it('groups weekday days and distance by year and by country', () => {
    const { summaryByWeekday } = getFiltered(dataByDay).filtered;

    // 2023-05-03 and 2024-05-01 are Wednesdays
    expect(summaryByWeekday[3]).toEqual({
      weekday: 3,
      totalDays: 2,
      totalDaysAbroad: 2,
      maxDistanceInOneDayByActivityType: { bike: 50, all: 50 },
      maxDistanceInOneCountryInOneDayByActivityType: { bike: 50, all: 50 },
      maxDistanceInOneDayByCountry: { pl: { countryCode: 'pl', byActivity: { bike: 50, all: 50 } } },
      byYear: {
        meta: {
          byActivity: { bike: 70, all: 70 },
          byCountry: { pl: { countryCode: 'pl', byActivity: { bike: 70, all: 70 } } },
          countriesUnlockedThisDay: [],
        },
        2023: {
          meta: { totalDaysAbroad: 1, byActivity: { bike: 20, all: 20 } },
          byCountry: { pl: { countryCode: 'pl', byActivity: { bike: 20, all: 20 } } },
        },
        2024: {
          meta: { totalDaysAbroad: 1, byActivity: { bike: 50, all: 50 } },
          byCountry: { pl: { countryCode: 'pl', byActivity: { bike: 50, all: 50 } } },
        },
      },
    });
    expect(Object.keys(summaryByWeekday)).toEqual(['1', '2', '3', '6']);
    // 2023-05-02: pl 10 + de 5
    expect(summaryByWeekday[2]?.maxDistanceInOneDayByActivityType).toEqual({ bike: 10, walk: 5, all: 15 });
    expect(summaryByWeekday[2]?.maxDistanceInOneCountryInOneDayByActivityType).toEqual({ bike: 10, walk: 5, all: 10 });
    expect(summaryByWeekday[2]?.maxDistanceInOneDayByCountry).toEqual({
      pl: { countryCode: 'pl', byActivity: { bike: 10, all: 10 } },
      de: { countryCode: 'de', byActivity: { walk: 5, all: 5 } },
    });
  });

  it('skips weekday home countries and days out of range', () => {
    useFiltersStore.setState((state) => ({
      activeFilters: { ...state.activeFilters, homeCountriesCodes: ['pl'], to: '2024-05-01' },
    }));

    const { summaryByWeekday } = getFiltered(dataByDay).filtered;

    expect(summaryByWeekday[2]?.totalDaysAbroad).toBe(1);
    expect(summaryByWeekday[2]?.byYear.meta.byActivity).toEqual({ walk: 5, all: 5 });
    expect(summaryByWeekday[3]).toEqual({
      weekday: 3,
      totalDays: 2,
      totalDaysAbroad: 0,
      maxDistanceInOneDayByActivityType: { all: 0 },
      maxDistanceInOneCountryInOneDayByActivityType: { all: 0 },
      maxDistanceInOneDayByCountry: {},
      byYear: { meta: { byActivity: { all: 0 }, byCountry: {}, countriesUnlockedThisDay: [] } },
    });
    expect(summaryByWeekday[6]).toBeUndefined();
  });

  it('tracks countries unlocked on weekday without home countries', () => {
    const dataByDayWithUnlocked: DataStoreState['dataByDay'] = {
      ...dataByDay,
      '2023-05-02': { ...dataByDay['2023-05-02']!, countriesUnlockedThisDay: ['pl', 'de'] },
      '2024-05-07': { ...dataByDay['2023-05-02']!, date: '2024-05-07', countriesUnlockedThisDay: ['de'] },
    };

    // 2023-05-02 and 2024-05-07 are Tuesdays
    expect(
      getFiltered(dataByDayWithUnlocked).filtered.summaryByWeekday[2]?.byYear.meta.countriesUnlockedThisDay,
    ).toEqual(['pl', 'de']);

    useFiltersStore.setState((state) => ({
      activeFilters: { ...state.activeFilters, homeCountriesCodes: ['pl'] },
    }));

    expect(
      getFiltered(dataByDayWithUnlocked).filtered.summaryByWeekday[2]?.byYear.meta.countriesUnlockedThisDay,
    ).toEqual(['de']);
  });
});
