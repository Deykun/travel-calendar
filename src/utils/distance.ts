import type { DistanceByActivity } from '@/types';

import { roundWithPrecision } from './math';

// Meters are enough, keeps float noise out of the persisted store
const KM_PRECISION = 3;

export const addKm = (current: number | undefined, km: number) => roundWithPrecision((current ?? 0) + km, KM_PRECISION);

// Whole km as the day value, any distance counts as at least 1, so the day isn't shown as an empty one
export const getDayValueFromKm = (km: number) => (km > 0 ? Math.max(1, Math.round(km)) : 0);

// Has to fit in the day icon, e.g. "<1", "12", "340", "2k"
export const getShortKmLabel = (km: number) => {
  const roundedKm = Math.round(km);

  if (roundedKm < 1) {
    return '<1';
  }

  if (roundedKm >= 1000) {
    return `${Math.round(roundedKm / 1000)}k`;
  }

  return String(roundedKm);
};

// Mutates the total, like the reducers using it
export const addDistanceByActivity = (total: DistanceByActivity, distanceByActivity: DistanceByActivity) => {
  Object.entries(distanceByActivity).forEach(([activityType, km]) => {
    total[activityType] = addKm(total[activityType], km);
  });
};

// Mutates the max, like the reducers using it
export const setMaxDistanceByActivity = (max: DistanceByActivity, distanceByActivity: DistanceByActivity) => {
  Object.entries(distanceByActivity).forEach(([activityType, km]) => {
    if (km > (max[activityType] ?? 0)) {
      max[activityType] = km;
    }
  });
};
