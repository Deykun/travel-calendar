import { useTranslation } from 'react-i18next';

import { Button } from '@/components/button/Button';
import IconGear from '@/components/icons/IconGear';
import IconPlus from '@/components/icons/IconPlus';
import IconTravel from '@/components/icons/IconTravel';
import IconTravelWrapper from '@/components/icons/IconTravelWrapper';
import { AppIntro } from '@/features/app-intro/components/AppIntro';
import { ModeVisibility } from '@/features/calendar-mode/components/ModeVisibility';
import { useModeVisibility } from '@/features/calendar-mode/hooks/useModeVisibility';
import { DistanceCountries } from '@/features/calendar/components/common/DistanceCountries';
import { VisitedCountries } from '@/features/calendar/components/common/VisitedCountries';
import { VisitedDays } from '@/features/calendar/components/common/VisitedDays';
import { useTotalDays } from '@/features/filters/hooks/use-total-days/useTotalDays';
import { useTimeRange } from '@/features/filters/hooks/useRange';
import useFiltersStore from '@/features/filters/stores/useFilterStore';
import useDataStore from '@/features/settings/stores/useDateStore';
import { SCROLL_TARGET, openSidebarFilters } from '@/features/sidebar/stores/useSidebarStore';
import { StreaksSummary } from '@/features/streak/components/StreaksSummary';
import { classNamesLayoutGap, classNamesLayoutGrid, classNamesLayoutPx } from '@/layouts/layout-app';
import { getArrayOfYears } from '@/utils/date';
import { getDayValueFromKm, getShortKmLabel } from '@/utils/distance';
import { roundWithPrecision } from '@/utils/math';
import { cn } from '@/utils/tailwind';

import { Week } from '../calendar/Week';

export function CalendarHeader() {
  const lastUpdate = useDataStore((store) => store.integration.lastUpdate);
  const totalDaysAbroad = useFiltersStore((store) => store.filtered.summary.totalDaysAbroad);
  const maxCountriesInDay = useFiltersStore((store) => store.filtered.summary.maxCountriesInDay);
  const maxYearsAbroadInDay = useFiltersStore((store) => store.filtered.summary.maxYearsAbroadInDay);
  const unlockedCountriesTotal = useFiltersStore((store) => store.filtered.summary.countriesUnlocked.length);
  const totalKm = useFiltersStore((store) => store.filtered.summary.totalDistanceByActivityType?.all || 0);
  const maxKmInOneDay = useFiltersStore((store) => store.filtered.summary.maxDistanceInOneDayByActivityType?.all || 0);
  const { from, to } = useTimeRange();
  const isTravelActive = useModeVisibility('travel');

  const totalDays = useTotalDays();

  const { t } = useTranslation();

  const years = getArrayOfYears(from, to);
  const totalYears = years.length;

  if (!lastUpdate) {
    return <AppIntro />;
  }

  const percentageAbroad = totalDays ? roundWithPrecision((100 * totalDaysAbroad || 0) / totalDays, 1) : 0;
  const hasDistance = totalKm > 0;

  return (
    <header className={cn(classNamesLayoutGap, classNamesLayoutPx, classNamesLayoutGrid, 'mb-8')}>
      <div
        className={cn(
          'col-span-4 @min-[1600px]:col-span-4 relative',
          'p-5 pt-10 sm:pt-5',
          'bg-[#111110]',
          'text-center',
          'rounded-lg',
          'group',
        )}
      >
        <ModeVisibility mode="travel">
          <VisitedCountries className="absolute top-5 left-5" place="year" />
        </ModeVisibility>
        <ModeVisibility mode="sport">
          <DistanceCountries className="absolute top-5 left-5" place="year" />
        </ModeVisibility>
        <div
          className={cn(
            'grid pointer-events-none',
            'text-center text-[100px] lg:text-[150px] leading-none font-semibold',
          )}
        >
          {years.map((year) => (
            <span
              key={year}
              className={cn('col-start-1 row-start-1 text-white', 'transition-bounce', 'tabular-nums')}
              style={{
                opacity: totalYears === 1 ? 1 : Math.min(0.7, 2.25 / totalYears).toFixed(2),
              }}
            >
              {year}
            </span>
          ))}
        </div>
        <VisitedDays className="absolute top-5 right-5" place="year" max={366} />
        <Button
          className={cn(
            'absolute bottom-4 right-4',
            'opacity-0 group-hover:opacity-100 focus-visible:opacity-100',
            'duration-150',
          )}
          size="sm"
          variant="secondary"
          onClick={() => openSidebarFilters(SCROLL_TARGET.DATES)}
        >
          <IconGear />
        </Button>
      </div>
      <ModeVisibility mode="travel">
        <StreaksSummary />
      </ModeVisibility>
      <div
        className={cn('col-span-4 my-6', 'text-center text-white', 'grid grid-cols-2 gap-4 gap-y-12', {
          '@min-[920px]:grid-cols-3': isTravelActive && hasDistance,
          '@min-[920px]:grid-cols-4': isTravelActive && !hasDistance,
        })}
      >
        <ModeVisibility mode="travel">
          <div className="flex flex-col gap-3 items-center">
            <IconTravel
              total={percentageAbroad > 0 && percentageAbroad < 1 ? 1 : percentageAbroad}
              visualTotal={`${percentageAbroad}%`}
              classNameSize="size-12 text-2xl"
              shouldShowAllNumbers
            />
            <h3
              className={cn('text-xs md:text-sm', 'text-white font-semibold whitespace-nowrap')}
              title={`${totalDaysAbroad} / ${totalDays}`}
            >
              {t('summary.percentageAbroad')}
            </h3>
          </div>
        </ModeVisibility>
        <ModeVisibility mode="travel">
          <div className="flex flex-col gap-3 items-center">
            <IconTravel total={maxCountriesInDay} classNameSize="size-12 text-2xl" shouldShowAllNumbers />
            <h3 className={cn('text-xs md:text-sm', 'text-white font-semibold whitespace-nowrap')}>
              {t('summary.maxCountriesInDay')}
            </h3>
          </div>
        </ModeVisibility>
        <ModeVisibility mode="travel">
          <div className="flex flex-col gap-3 items-center">
            <IconTravel total={maxYearsAbroadInDay} classNameSize="size-12 text-2xl" shouldShowAllNumbers />
            <h3 className={cn('text-xs md:text-sm', 'text-white font-semibold whitespace-nowrap')}>
              {t('summary.maxYearsAbroadInDay')}
            </h3>
          </div>
        </ModeVisibility>
        <ModeVisibility mode="travel">
          <div className="flex flex-col gap-3 items-center">
            <span className="relative">
              <IconTravel total={unlockedCountriesTotal} classNameSize="size-12 text-2xl" shouldShowAllNumbers />
              <IconTravelWrapper className={cn('absolute -bottom-2 -right-2 z-1 size-5', 'bg-[#178001] text-white')}>
                <IconPlus />
              </IconTravelWrapper>
            </span>
            <h3 className={cn('text-xs md:text-sm', 'text-white font-semibold whitespace-nowrap')}>
              {t('summary.newCountries')}
            </h3>
          </div>
        </ModeVisibility>
        {hasDistance && (
          <>
            <div className="flex flex-col gap-3 items-center">
              <IconTravel
                total={getDayValueFromKm(totalKm)}
                visualTotal={getShortKmLabel(totalKm)}
                classNameSize="size-12 text-2xl"
                shouldShowAllNumbers
              />
              <h3
                className={cn('text-xs md:text-sm', 'text-white font-semibold whitespace-nowrap')}
                title={t('summary.km', { value: Math.round(totalKm) })}
              >
                {t('summary.totalDistance')}
              </h3>
            </div>
            <div className="flex flex-col gap-3 items-center">
              <IconTravel
                total={getDayValueFromKm(maxKmInOneDay)}
                visualTotal={getShortKmLabel(maxKmInOneDay)}
                classNameSize="size-12 text-2xl"
                shouldShowAllNumbers
              />
              <h3
                className={cn('text-xs md:text-sm', 'text-white font-semibold whitespace-nowrap')}
                title={t('summary.km', { value: Math.round(maxKmInOneDay) })}
              >
                {t('summary.totalDistanceInOneDay')}
              </h3>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
