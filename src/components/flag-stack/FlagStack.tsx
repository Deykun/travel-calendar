import { type PropsWithChildren, useMemo } from 'react';

import type { FlagData } from '@/features/filters/hooks/useFlagsForDate';
import { useFlagsSorting } from '@/features/filters/hooks/useFlagsSorting';
import useFiltersStore from '@/features/filters/stores/useFilterStore';
import usePreferencesStore, { type CounterShowOption } from '@/features/preferences/stores/usePreferencesStore';
import useDataStore from '@/features/settings/stores/useDateStore';
import { EMPTY_ARRAY } from '@/utils/empty';
import { cn } from '@/utils/tailwind';

import IconHome from '../icons/IconHome';
import IconPlaneAlt from '../icons/IconPlaneAlt';
import { ImageFlagSimple } from '../image-flag/ImageFlagSimple';
import { FlagStackBlend } from './FlagStackBlend';
import { getUniqueFlags } from './utils/getUniqueFlags';

type Props = {
  className?: string;
  flags?: FlagData[];
  counterShouldShow?: CounterShowOption;
  isActive?: boolean;
};

const MAXIMUM_FLAGS_TO_SHOW = 10;

export const FlagStack = ({
  flags = [],
  className = '',
  counterShouldShow,
  isActive = false,
}: PropsWithChildren<Props>) => {
  const totalDaysByCountry = useDataStore((store) => store.totalDaysByCountry);
  const homeCountriesCodes = useFiltersStore((store) => store.activeFilters.homeCountriesCodes || EMPTY_ARRAY);
  const displayMode = usePreferencesStore((store) => store.flags.displayMode);
  const { sortBy } = useFlagsSorting();

  const { sortedFlags, shouldBeMuted } = useMemo(() => {
    const flagsSorted =
      sortBy === 'rarest'
        ? [...flags]
            .toReversed()
            .sort((a, b) => (totalDaysByCountry[b.countryCode] || 0) - (totalDaysByCountry[a.countryCode] || 0))
        : flags.toReversed();

    const flagsUnique = getUniqueFlags(flagsSorted);

    if (counterShouldShow === 'totalFirstVisitCountriesAbroad') {
      // A later visit of the same country comes first and isn't marked as unlocked
      const lastUnlockedCountries = getUniqueFlags(flagsSorted.filter((flag) => flag.wasUnlocked));
      return {
        sortedFlags: lastUnlockedCountries.length > 0 ? lastUnlockedCountries : flagsUnique,
        shouldBeMuted: lastUnlockedCountries.length === 0 && !isActive,
      };
    }

    if (counterShouldShow === 'totalDistanceInOneDayInOneCountry') {
      const [flagWithMostKm] = flagsSorted
        .filter((flag) => (flag.distance || 0) > 0)
        .toSorted((a, b) => (b.distance || 0) - (a.distance || 0));

      return {
        sortedFlags: flagWithMostKm ? [flagWithMostKm] : flagsUnique,
        shouldBeMuted: !!flagWithMostKm && homeCountriesCodes.includes(flagWithMostKm.countryCode),
      };
    }

    return {
      sortedFlags: flagsUnique,
      shouldBeMuted: false,
    };
  }, [counterShouldShow, flags, homeCountriesCodes, isActive, sortBy, totalDaysByCountry]);

  if (0 in sortedFlags === false) {
    return null;
  }

  const shouldShowOneFlag = displayMode === 'single' || sortedFlags.length < 2 || shouldBeMuted;
  const IconMuted = counterShouldShow === 'totalDistanceInOneDayInOneCountry' ? IconHome : IconPlaneAlt;

  return (
    <div
      className={cn(
        'inline-grid place-items-center',
        'h-6',
        'p-px rounded-md',
        'bg-[#272620] text-[#54544b]',
        className,
      )}
    >
      {shouldShowOneFlag && (
        <>
          {shouldBeMuted && <IconMuted className={cn('col-start-1 row-start-1', 'size-4 text-[#d8da51]')} />}
          <ImageFlagSimple
            key={sortedFlags[0].countryCode}
            countryCode={sortedFlags[0].countryCode}
            className={cn('col-start-1 row-start-1', 'w-8 scale-70  duration-300 origin-center', {
              'opacity-0 group-hover:opacity-100 duration-300': shouldBeMuted,
            })}
          />
        </>
      )}
      {!shouldShowOneFlag && <FlagStackBlend flags={sortedFlags.slice(0, MAXIMUM_FLAGS_TO_SHOW)} mode={displayMode} />}
    </div>
  );
};
