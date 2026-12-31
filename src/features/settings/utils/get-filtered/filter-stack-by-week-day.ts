import type { FiltersStoreState } from '@/features/filters/stores/useFilterStore';
import type { DateYYYYMMDD, DistanceByActivity } from '@/types';
import { mergeUnique } from '@/utils/array';
import { addDistanceByActivity, setMaxDistanceByActivity } from '@/utils/distance';

import { getIsFuture, getWeekday, getYearFromDate } from '../../../../utils/date';
import type { DataStoreState } from '../../stores/useDateStore';
import type { StackByWeekday } from './types';

type FilterStackByWeekDayParams = {
  dataByDay: DataStoreState['dataByDay'];
  activeFilters: FiltersStoreState['activeFilters'];
};

export const filterStackByWeekDay = (
  stack: StackByWeekday,
  dateYYYYMMDD: DateYYYYMMDD,
  { dataByDay, activeFilters }: FilterStackByWeekDayParams,
): StackByWeekday => {
  const { homeCountriesCodes, from, to, shouldIncludeFuture } = activeFilters;
  const dataDay = dataByDay[dateYYYYMMDD];

  if (!dataDay) {
    return stack;
  }

  const isOutOfRange = (from && dataDay.date < from) || (to && dataDay.date > to);
  if (isOutOfRange) {
    return stack;
  }

  if (getIsFuture(dataDay.date) && !shouldIncludeFuture) {
    return stack;
  }

  const year = getYearFromDate(dataDay.date);
  if (!year) {
    return stack;
  }

  const weekday = getWeekday(dataDay.date);
  const summaryWeekday = (stack.summaryByWeekday[weekday] ??= {
    weekday,
    totalDays: 0,
    totalDaysAbroad: 0,
    maxDistanceInOneDayByActivityType: { all: 0 },
    maxDistanceInOneCountryInOneDayByActivityType: { all: 0 },
    maxDistanceInOneDayByCountry: {},
    byYear: {
      meta: {
        byActivity: { all: 0 },
        byCountry: {},
        countriesUnlockedThisDay: [],
      },
    },
  });

  summaryWeekday.totalDays += 1;

  const filteredCountriesForDay = dataDay.countriesCodes.filter(
    (country) => homeCountriesCodes.includes(country) === false,
  );

  if (filteredCountriesForDay.length === 0) {
    return stack;
  }

  const { byYear } = summaryWeekday;
  const summaryYear = (byYear[`${year}`] ??= { meta: { totalDaysAbroad: 0, byActivity: { all: 0 } }, byCountry: {} });

  summaryWeekday.totalDaysAbroad += 1;
  summaryYear.meta.totalDaysAbroad += 1;

  const dayByActivity: DistanceByActivity = { all: 0 };

  filteredCountriesForDay.forEach((countryCode) => {
    const byActivity: DistanceByActivity = { all: 0, ...dataDay.distanceByCountryByActivity?.[countryCode] };
    const yearForCountry = (summaryYear.byCountry[countryCode] ??= { countryCode, byActivity: { all: 0 } });
    const totalForCountry = (byYear.meta.byCountry[countryCode] ??= { countryCode, byActivity: { all: 0 } });
    const maxForCountry = (summaryWeekday.maxDistanceInOneDayByCountry[countryCode] ??= {
      countryCode,
      byActivity: { all: 0 },
    });

    addDistanceByActivity(yearForCountry.byActivity, byActivity);
    addDistanceByActivity(totalForCountry.byActivity, byActivity);
    addDistanceByActivity(summaryYear.meta.byActivity, byActivity);
    addDistanceByActivity(byYear.meta.byActivity, byActivity);
    addDistanceByActivity(dayByActivity, byActivity);
    setMaxDistanceByActivity(summaryWeekday.maxDistanceInOneCountryInOneDayByActivityType, byActivity);
    setMaxDistanceByActivity(maxForCountry.byActivity, byActivity);
  });

  setMaxDistanceByActivity(summaryWeekday.maxDistanceInOneDayByActivityType, dayByActivity);

  const filteredUnlockedForDay = (dataDay.countriesUnlockedThisDay ?? []).filter(
    (country) => homeCountriesCodes.includes(country) === false,
  );

  byYear.meta.countriesUnlockedThisDay = mergeUnique(byYear.meta.countriesUnlockedThisDay, filteredUnlockedForDay);

  return stack;
};
