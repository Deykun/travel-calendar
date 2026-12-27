import type { DateLike, DateYYYYMMDD } from '@/types';
import { filterEmpty, getSpreadIndexes } from '@/utils/array';
import { getAppDateIfPossible, getDaysBetweenDates } from '@/utils/date';
import { getCountryCodeFromStringIfPossible } from '@/utils/location';
import { getLocationFinder } from '@/utils/location-finder';

import type { IntegrationStravaActivity } from '../types';
import { STRAVA_FRACTION_POINTS_TO_CHECK, STRAVA_PREFLIGHT_POINTS_TO_CHECK } from './constants';
import { type LocatedPoint, getFractionByDateByCountry } from './get-fraction-by-date-by-country';

export type ParseFileMode = 'preflight' | 'allPoints';

export type TrackPoint = {
  latitude?: number | undefined;
  longitude?: number | undefined;
  time?: DateLike | null | undefined;
};

// Shared by GPX / FIT parsers. toPoint runs only for sampled points in 'preflight' mode,
// so expensive per-point work (DOM queries) stays lazy.
export const buildActivity = async <T extends object>(
  id: string,
  rawPoints: T[],
  toPoint: (rawPoint: T) => TrackPoint,
  mode: ParseFileMode,
): Promise<IntegrationStravaActivity | undefined> => {
  const locationFinder = await getLocationFinder();

  const getSpreadPoints = (count: number) =>
    getSpreadIndexes(rawPoints.length, count)
      .map((index) => rawPoints[index])
      .filter((rawPoint): rawPoint is T => rawPoint !== undefined);

  const checkPoints = (pointsToCheck: T[]) => {
    let date_start: DateYYYYMMDD | undefined;
    let date_end: DateYYYYMMDD | undefined;
    let activityLatitude: number | undefined;
    let activityLongitude: number | undefined;
    const visitedCountries = new Set<string>();
    const coordinatesByCountry: IntegrationStravaActivity['coordinatesByCountry'] = {};
    const locatedPoints: LocatedPoint[] = [];

    pointsToCheck.forEach((rawPoint) => {
      const { latitude, longitude, time } = toPoint(rawPoint);

      const date = getAppDateIfPossible(time ?? undefined);

      if (date) {
        date_start = date_start ?? date;
        date_end = date; // last checked point wins
      }

      if (latitude !== undefined && longitude !== undefined) {
        // first point with coords is the activity location
        activityLatitude = activityLatitude ?? latitude;
        activityLongitude = activityLongitude ?? longitude;

        const countries = [
          ...new Set(
            locationFinder
              .getCountries(latitude, longitude)
              .map((countryCode) => getCountryCodeFromStringIfPossible(countryCode))
              .filter(filterEmpty),
          ),
        ];

        countries.forEach((country) => {
          if (!visitedCountries.has(country)) {
            visitedCountries.add(country);
            // first point in a new country is that country's location
            coordinatesByCountry[country] = { latitude, longitude };
          }
        });

        // point without time inherits the last seen date
        locatedPoints.push({ latitude, longitude, date: date_end, countries });
      }
    });

    return {
      date_start,
      date_end,
      activityLatitude,
      activityLongitude,
      visitedCountries,
      coordinatesByCountry,
      locatedPoints,
    };
  };

  let checked = checkPoints(mode === 'preflight' ? getSpreadPoints(STRAVA_PREFLIGHT_POINTS_TO_CHECK) : rawPoints);

  // More days or countries - the activity has to be divided between them
  const isFractionNeeded = checked.date_start !== checked.date_end || checked.visitedCountries.size > 1;

  if (isFractionNeeded && mode === 'preflight') {
    // preflight points are too few for that
    checked = checkPoints(getSpreadPoints(STRAVA_FRACTION_POINTS_TO_CHECK));
  }

  const { date_start, date_end, visitedCountries } = checked;

  if (date_start && date_end) {
    const daysBetween = getDaysBetweenDates(date_start, date_end);
    if (daysBetween > 10) {
      console.error('Rejected the activity because it was ridiculously long.', {
        id,
        date_start,
        date_end,
      });

      return;
    }

    const isStartOf2000 = date_start === '2000-01-01';
    if (isStartOf2000) {
      console.error('Rejected the activity because it is 2000-01-01 (Endomondo broken time).', {
        id,
        date_start,
        date_end,
      });

      return;
    }

    const [onlyCountry] = visitedCountries;
    const { totalKmRaw, fractionByDateByCountry } = isFractionNeeded
      ? getFractionByDateByCountry(checked.locatedPoints)
      : {
          totalKmRaw: undefined,
          fractionByDateByCountry: onlyCountry ? { [date_start]: { [onlyCountry]: 1 } } : {},
        };

    return {
      id,
      date_start,
      date_end,
      place: '',
      country_codes: [...visitedCountries],
      latitude: checked.activityLatitude,
      longitude: checked.activityLongitude,
      coordinatesByCountry: checked.coordinatesByCountry,
      meta: {
        // Can be extracted from activities.csv from strava export
        totalKm: undefined,
        activityType: undefined,
        // Rough estimation
        totalKmRaw,
        fractionByDateByCountry,
      },
    };
  }

  return;
};
