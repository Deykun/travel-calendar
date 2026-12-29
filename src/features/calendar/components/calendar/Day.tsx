import { memo, useCallback, useMemo } from 'react';

import { FlagHover } from '@/components/flag-hover/FlagHover';
import type { PanelFrom } from '@/components/flag-hover/FlagHoverPanel';
import { FlagStack } from '@/components/flag-stack/FlagStack';
import IconPlus from '@/components/icons/IconPlus';
import IconTravelWrapper from '@/components/icons/IconTravelWrapper';
import { ModeVisibility } from '@/features/calendar-mode/components/ModeVisibility';
import { useCounterShouldShowFilter } from '@/features/filters/hooks/useCounterShouldShowFilter';
import { useFlagsWithDistance } from '@/features/filters/hooks/useFlagsWithDistance';
import { useIsDifferenceDay } from '@/features/filters/hooks/useIsDifferenceDay';
import { useTimeRange } from '@/features/filters/hooks/useRange';
import useFiltersStore from '@/features/filters/stores/useFilterStore';
import { getYearsAbroad } from '@/features/filters/utils/get-years-abroad';
import { useShouldShowFlags } from '@/features/preferences/hooks/useShouldShowFlags';
import { useShouldShowNumber } from '@/features/preferences/hooks/useShouldShowNumber';
import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';
import { closeSidebar, openSidebar, useSidebarStore } from '@/features/sidebar/stores/useSidebarStore';
import type { DateMMDD } from '@/types';
import { getDayValueFromKm, getShortKmLabel } from '@/utils/distance';
import { EMPTY_ARRAY } from '@/utils/empty';
import { cn } from '@/utils/tailwind';

import { IconTravelForDay } from './IconTravelForDay';

type Props = {
  className?: string;
  dayNumber: number;
  dayKey: DateMMDD;
};

const HAS_ZERO_BUT_PRESENT = 0.001;

export const Day = memo(({ className = '', dayNumber, dayKey }: Props) => {
  const { fromYear, toYear } = useTimeRange({ shouldUseDataFrom: true });
  const counterShouldShow = usePreferencesStore((store) => store.calendar.counterShouldShow);
  const { shouldShowFlags } = useShouldShowFlags();
  const { shouldShowNumber } = useShouldShowNumber();
  const isSidebarOpen = useSidebarStore(
    (state) => state?.sidebar?.type === 'day' && state.sidebar.dayKey === dayKey && state.isCollapsed === false,
  );
  const byYear = useFiltersStore((store) => store.filtered.summaryByDay[dayKey]?.byYear);
  const counterShouldShowFilter = useCounterShouldShowFilter();
  const yearOfUnlocking = useFiltersStore((store) => store.general.yearOfUnlockingByDateMMDD[dayKey]);

  const { totalCountries, totalYearsAbroad, distance } = useMemo(() => {
    const yearsAbroad = getYearsAbroad(byYear);
    let distance = byYear?.meta.byActivity[counterShouldShowFilter] || 0;

    if (counterShouldShow === 'totalDistanceInOneDay') {
      distance = Math.max(
        0,
        ...yearsAbroad.map((year) => byYear?.[year]?.meta.byActivity[counterShouldShowFilter] || 0),
      );
    }

    if (counterShouldShow === 'totalDistanceInOneDayInOneCountry') {
      distance = Math.max(
        0,
        ...yearsAbroad.flatMap((year) =>
          Object.values(byYear?.[year]?.byCountry ?? {}).map(
            ({ byActivity }) => byActivity[counterShouldShowFilter] || 0,
          ),
        ),
      );
    }

    return {
      totalCountries: Object.keys(byYear?.meta.byCountry ?? {}).length,
      totalYearsAbroad: yearsAbroad.length,
      distance,
    };
  }, [byYear, counterShouldShow, counterShouldShowFilter]);
  const indexInSortingByUnlocking = byYear?.meta.indexInSortingByUnlocking || 0;
  const countriesUnlockedThisDay = byYear?.meta.countriesUnlockedThisDay || EMPTY_ARRAY;

  const { flags, isNewCountryActive } = useFlagsWithDistance(byYear, {
    distanceMode:
      counterShouldShow === 'totalDistanceInOneDay' || counterShouldShow === 'totalDistanceInOneDayInOneCountry'
        ? 'totalDay'
        : 'total',
  });

  const isDifferenceDay = useIsDifferenceDay(dayKey);

  const hasNoDistanceInOneCountry = counterShouldShow === 'totalDistanceInOneDayInOneCountry' && distance === 0;
  const hasVisibleFlags = shouldShowFlags && flags.length > 0 && !hasNoDistanceInOneCountry;

  const { total, shouldShowAllNumbers, visualTotal } = useMemo((): {
    total: number;
    shouldShowAllNumbers: boolean;
    visualTotal: string | undefined;
  } => {
    if (!shouldShowNumber) {
      // Without the number the icon only marks whether the day has any country
      return {
        total: totalCountries > 0 ? 1 : 0,
        shouldShowAllNumbers: false,
        visualTotal: undefined,
      };
    }

    if (counterShouldShow === 'totalYearsAbroad') {
      return {
        total: totalYearsAbroad,
        shouldShowAllNumbers: false,
        visualTotal: undefined,
      };
    }

    if (counterShouldShow === 'totalFirstVisitCountriesAbroad') {
      return {
        total: countriesUnlockedThisDay.length || (totalCountries > 0 ? HAS_ZERO_BUT_PRESENT : 0),
        shouldShowAllNumbers: false,
        visualTotal: total === HAS_ZERO_BUT_PRESENT ? ' ' : undefined,
      };
    }

    if (counterShouldShow === 'yearOfUnlocking') {
      // yearOfUnlocking is always available and not filter so we hide it for date by detecting if there is data
      if (totalYearsAbroad === 0) {
        return {
          total: 0,
          shouldShowAllNumbers: false,
          visualTotal: undefined,
        };
      }

      if (toYear) {
        if (yearOfUnlocking) {
          return {
            total: toYear - yearOfUnlocking + 1,
            shouldShowAllNumbers: true,
            // visualTotal: undefined,
            visualTotal: `'${String(yearOfUnlocking).slice(2)}`,
          };
        }
      }

      return {
        total: indexInSortingByUnlocking || 0,
        shouldShowAllNumbers: false,
        visualTotal: undefined,
      };
    }

    if (counterShouldShow === 'lastYearAbroad') {
      if (fromYear && toYear) {
        const lastYearInRange = flags?.at(-1)?.to;
        if (lastYearInRange) {
          return {
            total: lastYearInRange - fromYear + 1,
            shouldShowAllNumbers: true,
            // visualTotal: undefined,
            visualTotal: `'${String(lastYearInRange).slice(2)}`,
          };
        }
      }

      return {
        total: indexInSortingByUnlocking || 0,
        shouldShowAllNumbers: false,
        visualTotal: undefined,
      };
    }

    if (
      counterShouldShow === 'totalDistance' ||
      counterShouldShow === 'totalDistanceInOneDay' ||
      counterShouldShow === 'totalDistanceInOneDayInOneCountry'
    ) {
      if (distance > 0) {
        return {
          total: getDayValueFromKm(distance),
          shouldShowAllNumbers: true,
          visualTotal: getShortKmLabel(distance),
        };
      }

      return {
        total: 0,
        shouldShowAllNumbers: false,
        visualTotal: undefined,
      };
    }

    return {
      total: totalCountries,
      shouldShowAllNumbers: false,
      visualTotal: undefined,
    };
  }, [
    counterShouldShow,
    countriesUnlockedThisDay.length,
    distance,
    flags,
    fromYear,
    indexInSortingByUnlocking,
    shouldShowNumber,
    toYear,
    totalCountries,
    totalYearsAbroad,
    yearOfUnlocking,
  ]);

  // Next to a flag the lone checkmark (total 1) adds nothing
  const isOnlyCheckmark = total === 1 && !shouldShowAllNumbers;
  const shouldShowIcon = !hasVisibleFlags || (shouldShowNumber && !isOnlyCheckmark);

  const handleClick = useCallback(() => {
    if (isSidebarOpen) {
      closeSidebar();

      return;
    }

    openSidebar({ type: 'day', dayKey });
  }, [dayKey, isSidebarOpen]);

  const from: PanelFrom = useMemo(() => {
    if (dayNumber % 7 === 1) {
      return 'top-left';
    }

    if (dayNumber % 7 === 0) {
      return 'top-right';
    }

    return 'top-center';
  }, [dayNumber]);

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
          'bg-[#261615]': isDifferenceDay,
          'text-[#b3b3a8] hover:bg-[#fffb000d] hover:text-white': !isSidebarOpen && total > 0,
          'text-[#3d3d3d] hover:bg-[#4545341c] hover:text-[#656565]': !isSidebarOpen && total === 0,
          'text-white bg-[#fff3]': isSidebarOpen,
        },
        className,
      )}
    >
      <FlagHover flags={flags} className="inline-flex flex-col gap-1" from={from} shouldSkipGroup>
        <span className="relative h-6">
          {hasVisibleFlags && (
            <FlagStack flags={flags} counterShouldShow={counterShouldShow} isActive={isSidebarOpen} />
          )}
          {shouldShowIcon && (
            <IconTravelForDay
              className={cn({ 'absolute -bottom-1 -left-1.5 scale-50': hasVisibleFlags }, 'origin-bottom-left')}
              total={total}
              hasScale={shouldShowNumber}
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
        <p className={cn('text-sm tracking-wider duration-500')}>{dayNumber}</p>
      </FlagHover>
    </button>
  );
});
