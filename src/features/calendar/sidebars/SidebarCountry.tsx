import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import IconTravel from '@/components/icons/IconTravel';
import { ImageFlag } from '@/components/image-flag/ImageFlag';
import { TextCounter } from '@/components/text-counter/TextCounter';
import { TextDateRange } from '@/components/text-date/TextDateRange';
import { PlaceName } from '@/features/calendar/components/calendar/PlaceName';
import useFiltersStore from '@/features/filters/stores/useFilterStore';
import { ToggleHomeCountry } from '@/features/preferences/components/ToggleHomeCountry';
import useDataStore from '@/features/settings/stores/useDateStore';
import { getDayKey } from '@/features/settings/utils/get-day-key';
import { openSidebar } from '@/features/sidebar/stores/useSidebarStore';
import { useCountryDays } from '@/hooks/useCountryDays';
import type { MetadataTrip } from '@/types';
import { EMPTY_ARRAY } from '@/utils/empty';
import { cn } from '@/utils/tailwind';

import { DAYS_GROUPED_BY_MONTHS_BY_DAYS_IN_YEAR } from '../utils/get-days';
import { DayTripDetails } from './day/DayTripDetails';

type Props = {
  className?: string;
  countryCode: string;
};

type PlaceSummary = {
  placeKey: string;
  days: number;
  visits: number;
};

const sidebarStyles = cn('rounded-lg', 'p-4', 'bg-black border border-[#2b2b27]');

export const SidebarCountry = ({ className, countryCode }: Props) => {
  const unlockingDate = useDataStore((store) => store.unlockingDateByCountry[countryCode]);
  const totalKm = useDataStore((store) => Math.round(store.totalKmByCountryByActivityType[countryCode]?.all || 0));
  const maxKmInOneDay = useDataStore((store) =>
    Math.round(store.maxKmInOneDayByCountryByActivityType[countryCode]?.all || 0),
  );
  const tripsByKey = useDataStore((store) => store.tripsByKey);
  const placesByKey = useDataStore((store) => store.placesByKey);
  const maxDaysStreaks = useFiltersStore((store) => store.filtered.streaks.regular.maxDays);
  const homeCountriesCodes = useFiltersStore((store) => store.activeFilters.homeCountriesCodes || EMPTY_ARRAY);

  const { t } = useTranslation();

  const { activeDays, daysInYear } = useCountryDays(countryCode);

  const totalTrips = useMemo(() => {
    return maxDaysStreaks.filter(({ countriesCodes }) => countriesCodes.includes(countryCode)).length;
  }, [countryCode, maxDaysStreaks]);

  const { trips, places, totalVisitedPlaces, totalYearsAbroad } = useMemo(() => {
    const trips: MetadataTrip[] = Object.values(tripsByKey)
      .filter((trip): trip is MetadataTrip => trip?.countryCode === countryCode)
      .sort((a, b) => a.from.localeCompare(b.from));

    const daysByPlaceKey: Record<string, PlaceSummary> = {};
    trips.forEach(({ placeKey, days }) => {
      daysByPlaceKey[placeKey] ??= { placeKey, days: 0, visits: 0 };
      daysByPlaceKey[placeKey].days += days;
      daysByPlaceKey[placeKey].visits += 1;
    });

    const places: PlaceSummary[] = Object.values(daysByPlaceKey)
      .filter(({ placeKey }) => placesByKey[placeKey]?.name)
      .sort((a, b) => b.days - a.days || b.visits - a.visits || a.placeKey.localeCompare(b.placeKey));

    const totalVisitedPlaces = places.length;

    const yearsAbroad = new Set<number>();
    trips.forEach(({ from, to }) => {
      const fromYear = Number(from.slice(0, 4));
      const toYear = Number(to.slice(0, 4));
      for (let year = fromYear; year <= toYear; year++) {
        yearsAbroad.add(year);
      }
    });
    const totalYearsAbroad = yearsAbroad.size;

    return { trips, places, totalVisitedPlaces, totalYearsAbroad };
  }, [tripsByKey, placesByKey, countryCode]);

  if (!countryCode) {
    return null;
  }

  const hasVisitsButNoKnownPlaces = activeDays.length > 0 && totalVisitedPlaces === 0;

  return (
    <>
      <div className={cn('text-center relative', sidebarStyles, className)} data-sidebar="country">
        <div className="flex justify-center mb-3">
          <ImageFlag countryCode={countryCode} shouldShowHomeMarker={homeCountriesCodes.includes(countryCode)} />
        </div>
        <TextCounter className="absolute top-6 left-5" value={activeDays.length} max={daysInYear} variant="percent" />
        <TextCounter className="absolute top-6 right-5" value={activeDays.length} max={daysInYear} variant="slash" />
        <h2 className="text-2xl text-white font-semibold mb-6">{t(`country.name.${countryCode.toLowerCase()}`)}</h2>
        <div className="grid grid-cols-3 gap-2">
          <div className="inline-flex flex-col gap-2 items-center">
            <IconTravel total={totalTrips} shouldShowAllNumbers />
            <span className="text-[#b3b3a8] text-sm tracking-wider">
              {t('summary.trips_no_number', { count: totalTrips })}
            </span>
          </div>
          <div className="inline-flex flex-col gap-2 items-center">
            <IconTravel
              total={hasVisitsButNoKnownPlaces ? 1 : totalVisitedPlaces}
              visualTotal={hasVisitsButNoKnownPlaces ? '?' : totalVisitedPlaces}
              shouldShowAllNumbers
            />
            <span className="text-[#b3b3a8] text-sm tracking-wider">
              {t('summary.place', { count: totalVisitedPlaces })}
            </span>
          </div>
          <div className="inline-flex flex-col gap-2 items-center">
            <IconTravel total={totalYearsAbroad} shouldShowAllNumbers />
            <span className="text-[#b3b3a8] text-sm tracking-wider">
              {t('summary.totalYears', { count: totalYearsAbroad })}
            </span>
          </div>
        </div>
      </div>
      <div className={cn('flex flex-col gap-1.5 mt-6 empty:hidden', 'text-center text-[10px]')}>
        {unlockingDate && (
          <p>
            {t('summary.firstTimeInCountry')}{' '}
            <TextDateRange className={cn('text-white text-[10px]')} from={unlockingDate} to={undefined} />
          </p>
        )}
        {totalKm > 0 && (
          <p>
            {t('summary.totalDistanceInCountry')}{' '}
            <span className="text-white tracking-wider">{t('summary.km', { value: totalKm })}</span>
          </p>
        )}
        {maxKmInOneDay > 0 && (
          <p>
            {t('summary.totalDistanceInOneDayInCountry')}{' '}
            <span className="text-white tracking-wider">{t('summary.km', { value: maxKmInOneDay })}</span>
          </p>
        )}
      </div>
      <div className={cn('grid grid-cols-4 gap-2 mt-4', 'text-center')}>
        {DAYS_GROUPED_BY_MONTHS_BY_DAYS_IN_YEAR[daysInYear].map((month) => (
          <div key={month.monthNumber} className={cn('p-1.5 rounded-sm')}>
            <strong className="block mb-2 text-white text-[8px] tracking-widest font-normal">{t(month.name)}</strong>
            <div className={cn('grid grid-cols-7 gap-x-1 gap-y-1')}>
              {month.days.map((day) => {
                const dayKey = getDayKey({ day, month: month.monthNumber });
                const isActive = activeDays.includes(dayKey);

                if (!isActive) {
                  return <span key={day} className={cn('inline-flex size-1.5 rounded-xs', 'bg-[#272620]')} />;
                }

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => openSidebar({ type: 'day', dayKey })}
                    className={cn('inline-flex size-1.5 rounded-xs', 'bg-[#d8da51]')}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className={cn('flex justify-center')}>
        <ToggleHomeCountry className="mt-4" countryCode={countryCode} />
      </div>
      {places.length > 0 && (
        <div className={cn(sidebarStyles, 'mt-8', 'flex flex-col gap-3')}>
          <strong className="text-[#b3b3a8] text-sm tracking-wider font-normal">{t('summary.placesTitle')}</strong>
          {places.map(({ placeKey, days, visits: placeVisits }) => (
            <div key={placeKey} className={cn('flex gap-1 justify-between items-baseline', 'text-[#b3b3a8]')}>
              <strong className="text-white tracking-wider font-semibold">
                <PlaceName placeKey={placeKey} />
              </strong>
              <span className="flex flex-col items-end">
                <span className={cn('text-white text-[10px] text-nowrap tracking-widest font-medium')}>
                  {t('summary.days', { postProcess: 'interval', count: days })}
                </span>
                <span className="mt-1 text-[10px] text-nowrap tracking-wider">
                  {t('summary.visits', { postProcess: 'interval', count: placeVisits })}
                </span>
              </span>
            </div>
          ))}
        </div>
      )}
      {trips.length > 0 && (
        <div className={cn(sidebarStyles, 'mt-8', 'flex flex-col gap-3')}>
          <strong className="text-[#b3b3a8] text-sm tracking-wider font-normal">{t('summary.tripsTitle')}</strong>
          <div className="flex flex-col gap-8">
            {trips.toReversed().map(({ key: tripKey }) => (
              <DayTripDetails key={tripKey} tripKey={tripKey} showOnlyForCountryCode={countryCode} />
            ))}
          </div>
        </div>
      )}
    </>
  );
};
