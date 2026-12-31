import { useMemo } from 'react';

import { useCounterShouldShowFilter } from '@/features/filters/hooks/useCounterShouldShowFilter';
import { useTimeRange } from '@/features/filters/hooks/useRange';
import { useShouldShowNumber } from '@/features/preferences/hooks/useShouldShowNumber';
import usePreferencesStore, { type CounterShowOption } from '@/features/preferences/stores/usePreferencesStore';

const titleByCountryShouldShow: Record<CounterShowOption, string> = {
  totalCountriesAbroad: 'summary.totalCountries',
  totalYearsAbroad: 'summary.totalYearsAbroad',
  totalFirstVisitCountriesAbroad: 'summary.totalFirstVisitCountriesAbroad',
  yearOfUnlocking: 'summary.yearOfUnlocking',
  lastYearAbroad: 'summary.lastYearAbroad',
  totalDistance: 'summary.totalDistance',
  totalDistanceInOneDay: 'summary.totalDistanceInOneDay',
  totalDistanceInOneDayInOneCountry: 'summary.totalDistanceInOneDayInOneCountry',
};

export const useCalendarTitle = () => {
  const { fromYear, toYear } = useTimeRange();
  const counterShouldShow = usePreferencesStore((store) => store.calendar.counterShouldShow);
  const { shouldShowNumber } = useShouldShowNumber();
  const counterShouldShowFilter = useCounterShouldShowFilter();

  return useMemo((): { title: string; subtitle?: string } => {
    if (!shouldShowNumber) {
      return { title: 'summary.abroad' };
    }

    if (counterShouldShow === 'totalYearsAbroad' && fromYear === toYear) {
      return { title: 'summary.abroad' };
    }

    const isDistance =
      counterShouldShow === 'totalDistance' ||
      counterShouldShow === 'totalDistanceInOneDay' ||
      counterShouldShow === 'totalDistanceInOneDayInOneCountry';
    if (isDistance && counterShouldShowFilter !== 'all') {
      return { title: titleByCountryShouldShow[counterShouldShow], subtitle: counterShouldShowFilter };
    }

    return { title: titleByCountryShouldShow[counterShouldShow] };
  }, [counterShouldShow, counterShouldShowFilter, fromYear, shouldShowNumber, toYear]);
};
