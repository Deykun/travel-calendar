import type { DistanceByActivity } from '@/types';

import { roundWithPrecision } from './math';

const KM_PRECISION = 3;

export const addKm = (current: number | undefined, km: number) => roundWithPrecision((current ?? 0) + km, KM_PRECISION);

export const getDayValueFromKm = (km: number) => (km > 0 ? Math.max(1, Math.round(km)) : 0);

export const getShortKmLabel = (km: number) => {
  const roundedKm = Math.round(km);

  if (roundedKm < 1) {
    return '<1';
  }

  if (roundedKm >= 1000) {
    const thousands = roundedKm / 1000;

    return `${roundWithPrecision(thousands, thousands < 100 ? 1 : 0)}k`;
  }

  return String(roundedKm);
};

export const addDistanceByActivity = (total: DistanceByActivity, distanceByActivity: DistanceByActivity) => {
  Object.entries(distanceByActivity).forEach(([activityType, km]) => {
    total[activityType] = addKm(total[activityType], km);
  });
};

export const setMaxDistanceByActivity = (max: DistanceByActivity, distanceByActivity: DistanceByActivity) => {
  Object.entries(distanceByActivity).forEach(([activityType, km]) => {
    if (km > (max[activityType] ?? 0)) {
      max[activityType] = km;
    }
  });
};
