import { getDaysInMonth } from '@/features/calendar/utils/get-days';
import type { FiltersStoreState, SummaryDay } from '@/features/filters/stores/useFilterStore';
import { mergeUnique, mergeUniqueAndSort } from '@/utils/array';
import { addDistanceByActivity, setMaxDistanceByActivity } from '@/utils/distance';

import { getMonthWithoutDay } from '../../../../utils/date';
import type { StackByMonth } from './types';

type FilterStackByMonthParams = {
  activeFilters: FiltersStoreState['activeFilters'];
};

export const filterStackByMonth = (
  stack: StackByMonth,
  summaryDay: SummaryDay,
  { activeFilters }: FilterStackByMonthParams,
): StackByMonth => {
  const { homeCountriesCodes } = activeFilters;

  stack.summary.totalDays += summaryDay.totalDays;
  stack.summary.totalDaysAbroad += summaryDay.totalDaysAbroad;
  addDistanceByActivity(stack.summary.totalDistanceByActivityType, summaryDay.totalDistanceByActivityType);

  const monthNumber = getMonthWithoutDay(summaryDay.dayKey);

  if (!stack.summaryByMonth[monthNumber]) {
    stack.summaryByMonth[monthNumber] = {
      monthNumber,
      countriesCodes: [],
      countriesCodesByYear: {},
      activeDays: [],
      total: getDaysInMonth(monthNumber),
      totalDistanceByActivityType: { all: 0 },
      totalDistanceByActivityTypeByYearByCountry: { all: {} },
      maxDistanceInOneYearByActivityType: { all: 0 },
      maxDistanceInOneDayByActivityType: { all: 0 },
    };
  }

  addDistanceByActivity(
    stack.summaryByMonth[monthNumber].totalDistanceByActivityType,
    summaryDay.totalDistanceByActivityType,
  );
  setMaxDistanceByActivity(
    stack.summaryByMonth[monthNumber].maxDistanceInOneDayByActivityType,
    summaryDay.maxDistanceInOneDayByActivityType,
  );

  const { totalDistanceByActivityTypeByYearByCountry, maxDistanceInOneYearByActivityType } =
    stack.summaryByMonth[monthNumber];

  Object.entries(summaryDay.totalDistanceByActivityTypeByYearByCountry).forEach(
    ([countryCode, distanceByActivityTypeByYear]) => {
      const totalDistanceByActivityTypeByYear = (totalDistanceByActivityTypeByYearByCountry[countryCode] ??= {});

      Object.entries(distanceByActivityTypeByYear).forEach(([year, distanceByActivity]) => {
        addDistanceByActivity((totalDistanceByActivityTypeByYear[year] ??= { all: 0 }), distanceByActivity);

        if (countryCode !== 'all') {
          setMaxDistanceByActivity(stack.summary.maxDistanceInOneCountryInOneDayByActivityType, distanceByActivity);
        }
      });
    },
  );

  // Year totals only grow, so their running max ends as the max of the full month
  Object.values(totalDistanceByActivityTypeByYearByCountry.all).forEach((distanceByActivity) => {
    setMaxDistanceByActivity(maxDistanceInOneYearByActivityType, distanceByActivity);
  });

  if (
    summaryDay.countriesCodes.filter((country) => homeCountriesCodes.includes(country) === false).length >
    stack.summary.maxCountriesInDay
  ) {
    stack.summary.maxCountriesInDay = summaryDay.countriesCodes.filter(
      (country) => homeCountriesCodes.includes(country) === false,
    ).length;
  }

  if (summaryDay.yearsAbroad.length > stack.summary.maxYearsAbroadInDay) {
    stack.summary.maxYearsAbroadInDay = summaryDay.yearsAbroad.length;
  }

  setMaxDistanceByActivity(stack.summary.maxTotalDistanceInDayByActivityType, summaryDay.totalDistanceByActivityType);
  setMaxDistanceByActivity(
    stack.summary.maxDistanceInOneDayByActivityType,
    summaryDay.maxDistanceInOneDayByActivityType,
  );

  stack.summaryByMonth[monthNumber].countriesCodes = mergeUnique(
    stack.summaryByMonth[monthNumber].countriesCodes,
    summaryDay.countriesCodes,
  );

  Object.entries(summaryDay.countriesCodesByYear).forEach(([rawYear, countryCodes]) => {
    const year = Number(rawYear);

    if (stack.summaryByMonth[monthNumber]) {
      stack.summaryByMonth[monthNumber].countriesCodesByYear[year] = mergeUniqueAndSort(
        stack.summaryByMonth[monthNumber].countriesCodesByYear[year],
        countryCodes,
      );
    }
  });

  const activeCountriesCodes = summaryDay.countriesCodes.filter(
    (country) => homeCountriesCodes.includes(country) === false,
  );
  const isAbroad = activeCountriesCodes.length > 0;

  if (isAbroad) {
    stack.summaryByMonth[monthNumber].activeDays = mergeUniqueAndSort(stack.summaryByMonth[monthNumber].activeDays, [
      summaryDay.dayKey,
    ]);
    stack.summary.activeDays = mergeUniqueAndSort(stack.summary.activeDays, [summaryDay.dayKey]);
    stack.summary.countriesCodes = mergeUnique(stack.summary.countriesCodes, activeCountriesCodes);
    stack.summary.countriesUnlocked = mergeUnique(stack.summary.countriesUnlocked, summaryDay.countriesUnlockedThisDay);

    if (summaryDay.countriesUnlockedThisDay.length > stack.summary.maxCountriesUnlockedInDay) {
      stack.summary.maxCountriesUnlockedInDay = summaryDay.countriesUnlockedThisDay.length;
    }

    Object.entries(summaryDay.countriesCodesByYear).forEach(([year, countriesCodes]) => {
      if (!stack.summary.countriesCodesByYear[year]) {
        stack.summary.countriesCodesByYear[year] = [];
      }

      stack.summary.countriesCodesByYear[year] = mergeUnique(stack.summary.countriesCodesByYear[year], countriesCodes);
    });
  }

  return stack;
};
