import { useTranslation } from 'react-i18next';

import { Radiobox } from '@/components/radiobox/Radiobox';
import usePreferencesStore, {
  setCounterShouldShow,
  setCounterShouldShowFilter,
} from '@/features/preferences/stores/usePreferencesStore';
import useDataStore from '@/features/settings/stores/useDateStore';
import { Pane } from '@/features/sidebar/components/pane/Pane';
import { cn } from '@/utils/tailwind';

import { useCounterShouldShowFilter } from '../../hooks/useCounterShouldShowFilter';
import useFiltersStore from '../../stores/useFilterStore';

type Props = {
  subtitleClassName?: string;
};

export function SubPaneDayNumber({ subtitleClassName }: Props) {
  const counterShouldShow = usePreferencesStore((store) => store.calendar.counterShouldShow);
  const counterShouldShowFilter = useCounterShouldShowFilter();
  // Data persisted before tracking distances doesn't have it
  const totalKmByActivityType = useDataStore((store) => store.totalKmByActivityType);
  const hasDistance = (totalKmByActivityType?.all || 0) > 0;
  // "all" & activity types from the data, only "all" is translated
  const activityTypes = Object.keys(totalKmByActivityType ?? {});
  const isActivityTypesActive = counterShouldShow === 'totalDistance' || counterShouldShow === 'totalDistanceInOneDay';
  // Activity types without distance in the active filters (home countries, dates) are disabled
  const maxTotalDistanceInDayByActivityType = useFiltersStore(
    (store) => store.filtered.summary.maxTotalDistanceInDayByActivityType,
  );
  // Filtered data persisted before tracking distances doesn't have it
  const totalDistanceByActivityType = useFiltersStore((store) => store.filtered.summary.totalDistanceByActivityType);

  const { t } = useTranslation();

  return (
    <>
      <Pane.Subtitle className={subtitleClassName}>{t('preferences.theDayNumber.title')}</Pane.Subtitle>
      <Pane.List>
        <Radiobox
          isActive={counterShouldShow === 'numberOfCountries'}
          onChange={() => setCounterShouldShow('numberOfCountries')}
        >
          <div className={cn('flex flex-col gap-1', 'text-wrap')}>{t('summary.totalCountries')}</div>
        </Radiobox>
        <Radiobox isActive={counterShouldShow === 'yearsAbroad'} onChange={() => setCounterShouldShow('yearsAbroad')}>
          <div className={cn('flex flex-col gap-1', 'text-wrap')}>{t('summary.totalYearsAbroad')}</div>
        </Radiobox>
        <Radiobox
          isActive={counterShouldShow === 'yearOfUnlocking'}
          onChange={() => setCounterShouldShow('yearOfUnlocking')}
        >
          <div className={cn('flex flex-col gap-1', 'text-wrap')}>{t('summary.yearOfUnlocking')}</div>
        </Radiobox>
        <Radiobox
          isActive={counterShouldShow === 'lastYearAbroad'}
          onChange={() => setCounterShouldShow('lastYearAbroad')}
        >
          <div className={cn('flex flex-col gap-1', 'text-wrap')}>{t('summary.lastYearAbroad')}</div>
        </Radiobox>
        <Radiobox
          isActive={counterShouldShow === 'numberOfUnlockedCountries'}
          onChange={() => setCounterShouldShow('numberOfUnlockedCountries')}
        >
          <div className={cn('flex flex-col gap-1', 'text-wrap')}>{t('summary.numberOfUnlockedCountries')}</div>
        </Radiobox>
        <Radiobox
          isActive={counterShouldShow === 'totalDistance'}
          onChange={() => setCounterShouldShow('totalDistance')}
          isDisabled={!hasDistance}
        >
          <div className={cn('flex flex-col gap-1', 'text-wrap')}>
            {t('summary.totalDistance')}
            <small className="opacity-75">{t('summary.totalDistance.tip')}</small>
          </div>
        </Radiobox>
        <Radiobox
          isActive={counterShouldShow === 'totalDistanceInOneDay'}
          onChange={() => setCounterShouldShow('totalDistanceInOneDay')}
          isDisabled={!hasDistance}
        >
          <div className={cn('flex flex-col gap-1', 'text-wrap')}>
            {t('summary.totalDistanceInOneDay')}
            <small className="opacity-75">{t('summary.totalDistance.tip')}</small>
          </div>
        </Radiobox>
      </Pane.List>
      {/* 2 because - all and activity type are one */}
      {activityTypes.length > 2 && (
        <>
          <Pane.Subtitle className="mt-3">{t('summary.totalDistance.activityTypes')}</Pane.Subtitle>
          <Pane.List>
            {activityTypes.map((activityType) => (
              <Radiobox
                key={activityType}
                classNameChildren="overflow-hidden"
                isActive={counterShouldShowFilter === activityType}
                onChange={() => setCounterShouldShowFilter(activityType)}
                isDisabled={!isActivityTypesActive || !maxTotalDistanceInDayByActivityType?.[activityType]}
              >
                <span className="whitespace-nowrap text-ellipsis overflow-hidden">
                  {activityType === 'all' ? t('common.all') : activityType}
                </span>
                <strong className="shrink-0 font-semibold text-white text-xs">
                  {t('summary.km', { value: Math.round(totalDistanceByActivityType?.[activityType] || 0) })}
                </strong>
              </Radiobox>
            ))}
          </Pane.List>
        </>
      )}
    </>
  );
}
