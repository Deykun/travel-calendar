import type { DateYYYYMMDD } from '@/types';
import { getDistanceInKm } from '@/utils/location';

import type { IntegrationStravaActivity } from '../types';

type FractionByDateByCountry = IntegrationStravaActivity['meta']['fractionByDateByCountry'];

export type LocatedPoint = {
  latitude: number;
  longitude: number;
  date: DateYYYYMMDD | undefined;
  countries: string[];
};

// Divides the activity by distance, all fractions sum to 1 (split evenly when there is no distance)
export const getFractionByDateByCountry = (
  points: LocatedPoint[],
): { totalKmRaw: number; fractionByDateByCountry: FractionByDateByCountry } => {
  let totalKmRaw = 0;
  // same shape as fractions, but km
  const kmByDateByCountry: FractionByDateByCountry = {};

  // km shared evenly by point's countries (borders can overlap)
  const addKm = ({ date, countries }: LocatedPoint, km: number) => {
    // no country, e.g. at sea - that part isn't divided
    if (!date || countries.length === 0) {
      return;
    }

    const kmByCountry = (kmByDateByCountry[date] ??= {});

    countries.forEach((country) => {
      kmByCountry[country] = (kmByCountry[country] ?? 0) + km / countries.length;
    });
  };

  points.forEach((point, index) => {
    const previousPoint = points[index - 1];
    const km = previousPoint ? getDistanceInKm(previousPoint, point) : 0;

    totalKmRaw += km;
    // each end of the segment gets half of it (first point is added with 0 km, so its country is never lost)
    addKm(point, km / 2);

    if (previousPoint) {
      addKm(previousPoint, km / 2);
    }
  });

  const allKm = Object.values(kmByDateByCountry).flatMap((kmByCountry) => Object.values(kmByCountry));
  const dividedKm = allKm.reduce((sum, km) => sum + km, 0);

  const fractionByDateByCountry = Object.fromEntries(
    Object.entries(kmByDateByCountry).map(([date, kmByCountry]) => [
      date,
      Object.fromEntries(
        Object.entries(kmByCountry).map(([country, km]) => [
          country,
          dividedKm > 0 ? km / dividedKm : 1 / allKm.length,
        ]),
      ),
    ]),
  );

  return { totalKmRaw, fractionByDateByCountry };
};
