import { memo, useCallback, useMemo } from 'react';

import { DatetimeWeekday } from '@/components/datetime/datetime-weekday';
import { FlagHover } from '@/components/flag-hover/FlagHover';
import type { PanelFrom } from '@/components/flag-hover/FlagHoverPanel';
import { FlagStack } from '@/components/flag-stack/FlagStack';
import IconPlus from '@/components/icons/IconPlus';
import IconTravel from '@/components/icons/IconTravel';
import IconTravelWrapper from '@/components/icons/IconTravelWrapper';
import { ModeVisibility } from '@/features/calendar-mode/components/ModeVisibility';
import { useCounterShouldShowFilter } from '@/features/filters/hooks/useCounterShouldShowFilter';
import { useFlagsWithDistance } from '@/features/filters/hooks/useFlagsWithDistance';
import { useTimeRange } from '@/features/filters/hooks/useRange';
import useFiltersStore from '@/features/filters/stores/useFilterStore';
import { getYearsAbroad } from '@/features/filters/utils/get-years-abroad';
import { useShouldShowFlags } from '@/features/preferences/hooks/useShouldShowFlags';
import { useShouldShowNumber } from '@/features/preferences/hooks/useShouldShowNumber';
import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';
import { closeSidebar, openSidebar, useSidebarStore } from '@/features/sidebar/stores/useSidebarStore';
import { getDayValueFromKm, getShortKmLabel } from '@/utils/distance';
import { EMPTY_ARRAY } from '@/utils/empty';
import { cn } from '@/utils/tailwind';

import type { WeekdayNumber } from '../../types';

type Props = {
  className?: string;
  weekday: WeekdayNumber;
};

const HAS_ZERO_BUT_PRESENT = 0.001;
const MAX_FLAGS_IN_HOVER = 24;

const panelFromByWeekday: Partial<Record<WeekdayNumber, PanelFrom>> = {
  1: 'top-left',
  7: 'top-right',
};

type Counter = {
  total: number;
  shouldShowAllNumbers: boolean;
  visualTotal: string | undefined;
};

export const WeekDay = memo(({ className = '', weekday }: Props) => {
  const { fromYear } = useTimeRange({ shouldUseDataFrom: true });
  const counterShouldShow = usePreferencesStore((store) => store.calendar.counterShouldShow);
  const { shouldShowFlags } = useShouldShowFlags();
  const { shouldShowNumber } = useShouldShowNumber();
  const counterShouldShowFilter = useCounterShouldShowFilter();
  const isSidebarOpen = useSidebarStore(
    (state) => state?.sidebar?.type === 'weekday' && state.sidebar.weekday === weekday && state.isCollapsed === false,
  );
  // Optional chain covers stores persisted before summaryByWeekday existed
  const summaryWeekday = useFiltersStore((store) => store.filtered.summaryByWeekday?.[weekday]);

  const { total, shouldShowAllNumbers, visualTotal } = useMemo((): Counter => {
    const totalCountries = Object.keys(summaryWeekday?.byYear.meta.byCountry ?? {}).length;
    const totalDaysAbroad = summaryWeekday?.totalDaysAbroad || 0;

    if (!shouldShowNumber) {
      return { total: totalCountries > 0 ? 1 : 0, shouldShowAllNumbers: false, visualTotal: undefined };
    }

    if (counterShouldShow === 'totalYearsAbroad') {
      return { total: totalDaysAbroad, shouldShowAllNumbers: totalDaysAbroad > 0, visualTotal: undefined };
    }

    if (counterShouldShow === 'totalFirstVisitCountriesAbroad') {
      const countriesUnlockedThisDay = summaryWeekday?.byYear.meta.countriesUnlockedThisDay || EMPTY_ARRAY;

      return {
        total: countriesUnlockedThisDay.length || (totalCountries > 0 ? HAS_ZERO_BUT_PRESENT : 0),
        shouldShowAllNumbers: false,
        visualTotal: undefined,
      };
    }

    if (counterShouldShow === 'yearOfUnlocking' || counterShouldShow === 'lastYearAbroad') {
      // Year keys are integer-like, so they come sorted ascending
      const yearsAbroad = getYearsAbroad(summaryWeekday?.byYear);
      const year = Number(counterShouldShow === 'yearOfUnlocking' ? yearsAbroad.at(0) : yearsAbroad.at(-1));

      if (!year) {
        return { total: 0, shouldShowAllNumbers: false, visualTotal: undefined };
      }

      return {
        total: fromYear ? year - fromYear + 1 : 1,
        shouldShowAllNumbers: true,
        visualTotal: `'${String(year).slice(2)}`,
      };
    }

    if (
      counterShouldShow === 'totalDistance' ||
      counterShouldShow === 'totalDistanceInOneDay' ||
      counterShouldShow === 'totalDistanceInOneDayInOneCountry'
    ) {
      const distanceByActivity = {
        totalDistance: summaryWeekday?.byYear.meta.byActivity,
        totalDistanceInOneDay: summaryWeekday?.maxDistanceInOneDayByActivityType,
        totalDistanceInOneDayInOneCountry: summaryWeekday?.maxDistanceInOneCountryInOneDayByActivityType,
      }[counterShouldShow];
      const distance = distanceByActivity?.[counterShouldShowFilter] || 0;

      if (distance === 0) {
        return { total: 0, shouldShowAllNumbers: false, visualTotal: undefined };
      }

      return { total: getDayValueFromKm(distance), shouldShowAllNumbers: true, visualTotal: getShortKmLabel(distance) };
    }

    return { total: totalCountries, shouldShowAllNumbers: false, visualTotal: undefined };
  }, [counterShouldShow, counterShouldShowFilter, fromYear, shouldShowNumber, summaryWeekday]);

  const isDistanceInOneDay =
    counterShouldShow === 'totalDistanceInOneDay' || counterShouldShow === 'totalDistanceInOneDayInOneCountry';

  const { flags, isNewCountryActive } = useFlagsWithDistance(summaryWeekday?.byYear, {
    // byCountry sums every date of the weekday, so it can't tell the km of one day
    shouldShowDistance: !isDistanceInOneDay,
    shouldGroupConsecutiveYears: true,
  });

  const flagsToShow = useMemo(() => {
    const flagsForCounter =
      counterShouldShow === 'totalFirstVisitCountriesAbroad' ? flags.filter((flag) => flag.wasUnlocked) : flags;

    // FlagStack keeps only the flag with the most km
    const maxInOneDayByCountry =
      counterShouldShow === 'totalDistanceInOneDayInOneCountry'
        ? summaryWeekday?.maxDistanceInOneDayByCountry
        : undefined;

    return flagsForCounter.map((flag) => ({
      ...flag,
      // Doesn't make sense for weekday
      hasAbroadTravel: false,
      ...(maxInOneDayByCountry && {
        distance: maxInOneDayByCountry[flag.countryCode]?.byActivity[counterShouldShowFilter] || 0,
      }),
    }));
  }, [counterShouldShow, counterShouldShowFilter, flags, summaryWeekday?.maxDistanceInOneDayByCountry]);

  const hasNoDistanceInOneCountry =
    counterShouldShow === 'totalDistanceInOneDayInOneCountry' &&
    !summaryWeekday?.maxDistanceInOneCountryInOneDayByActivityType[counterShouldShowFilter];
  const hasVisibleFlags = shouldShowFlags && flagsToShow.length > 0 && !hasNoDistanceInOneCountry;

  // Next to a flag the lone checkmark (total 1) adds nothing
  const isOnlyCheckmark = total === 1 && !shouldShowAllNumbers;
  const shouldShowIcon = !hasVisibleFlags || (shouldShowNumber && !isOnlyCheckmark);

  const handleClick = useCallback(() => {
    if (isSidebarOpen) {
      closeSidebar();

      return;
    }

    openSidebar({ type: 'weekday', weekday });
  }, [isSidebarOpen, weekday]);

  return (
    <button
      onClick={handleClick}
      className={cn(
        'inline-flex items-center flex-col gap-1',
        'p-1 pt-2',
        'rounded-sm',
        'duration-500',
        'group',
        {
          'text-[#b3b3a8] hover:bg-[#fffb000d] hover:text-white': !isSidebarOpen && total > 0,
          'text-[#3d3d3d] hover:bg-[#4545341c] hover:text-[#656565]': !isSidebarOpen && total === 0,
          'text-white bg-[#fff3]': isSidebarOpen,
        },
        className,
      )}
    >
      <FlagHover
        flags={flagsToShow.length <= MAX_FLAGS_IN_HOVER ? flagsToShow : undefined}
        className="inline-flex items-center flex-col gap-1"
        from={panelFromByWeekday[weekday]}
        shouldSkipGroup
      >
        <span className="relative h-6">
          {hasVisibleFlags && (
            <FlagStack flags={flagsToShow} counterShouldShow={counterShouldShow} isActive={isSidebarOpen} />
          )}
          {shouldShowIcon && (
            <IconTravel
              className={cn({ 'absolute -bottom-1 -left-1.5 scale-50': hasVisibleFlags }, 'origin-bottom-left')}
              total={total}
              visualTotal={visualTotal}
              shouldShowAllNumbers={shouldShowAllNumbers}
            />
          )}
          <ModeVisibility mode="travel">
            {isNewCountryActive && (
              <IconTravelWrapper
                className={cn(
                  'absolute z-1',
                  hasVisibleFlags ? '-bottom-1 -right-1.5 size-3 p-0.5' : '-bottom-2 -right-2 size-3.75',
                  'bg-[#178001] text-white',
                  'starting:scale-0 scale-100',
                  'starting:opacity-0 opacity-100',
                  'duration-150 ease-in-out',
                )}
              >
                <IconPlus />
              </IconTravelWrapper>
            )}
          </ModeVisibility>
        </span>
        <DatetimeWeekday weekday={weekday} shouldShowFullName />
      </FlagHover>
    </button>
  );
});
