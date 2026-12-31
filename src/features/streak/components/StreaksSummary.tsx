import { useMemo } from 'react';

import useFiltersStore from '@/features/filters/stores/useFilterStore';
import usePreferencesStore from '@/features/preferences/stores/usePreferencesStore';
import { BestStreak } from '@/features/streak/components/best-streak/BestStreak';
import { cn } from '@/utils/tailwind';

import { StreakList } from './streak-list/StreakList';

export function StreaksSummary() {
  const shouldShowStreaks = usePreferencesStore((store) => store.streaks?.shouldShowStreaks ?? true);
  const streakMaxDays = useFiltersStore((store) => store.filtered.streaks.regular.maxDays?.[0]);
  const streakMaxCountries = useFiltersStore((store) => store.filtered.streaks.regular.maxCountries?.[0]);

  const { isSameStreak } = useMemo(() => {
    const isSameStreak = streakMaxDays?.from === streakMaxCountries?.from;

    return {
      isSameStreak,
    };
  }, [streakMaxDays, streakMaxCountries]);

  if (!shouldShowStreaks) {
    return null;
  }

  return (
    <div className={cn('col-span-4 py-3', 'grid grid-cols-6 gap-4 @min-[1200px]:gap-8 empty:hidden')}>
      {isSameStreak && (
        <>
          <StreakList className="col-span-6" />
          <BestStreak type="maxDays" index={0} className="col-span-6 @min-[850px]:col-span-3" />
          <BestStreak type="maxDays" index={1} className="col-span-6 @min-[850px]:col-span-3" />
        </>
      )}
      {!isSameStreak && (
        <>
          <StreakList className="col-span-6" />
          <BestStreak type="maxDays" className="col-span-6 @min-[850px]:col-span-3" />
          <BestStreak type="maxCountries" className="col-span-6 @min-[850px]:col-span-3" />
        </>
      )}
    </div>
  );
}
