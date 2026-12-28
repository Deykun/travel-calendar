import type { DataStoreState } from '@/features/settings/stores/useDateStore';
import { getDateRange } from '@/utils/date';
import { addKm, setMaxDistanceByActivity } from '@/utils/distance';

import type { IntegrationStravaActivity } from '../../types';

type Stack = Pick<
  DataStoreState,
  'dataByDay' | 'totalKmByActivityType' | 'totalKmByCountryByActivityType' | 'maxKmInOneDayByCountryByActivityType'
>;

export const getStackWithDistance = <T extends Stack>(stack: T, item: IntegrationStravaActivity): T => {
  const { totalKm, activityType, fractionByDateByCountry } = item.meta;

  getDateRange(item.date_start, item.date_end).forEach((date) => {
    const day = stack.dataByDay[date];

    if (!day) {
      return;
    }

    item.country_codes.forEach((countryCode) => {
      const distanceByActivity = (day.distanceByCountryByActivity[countryCode] ??= { all: 0 });
      const totalKmByActivityType = (stack.totalKmByCountryByActivityType[countryCode] ??= { all: 0 });
      const maxKmInOneDayByActivityType = (stack.maxKmInOneDayByCountryByActivityType[countryCode] ??= { all: 0 });
      const km = (totalKm ?? 0) * (fractionByDateByCountry[date]?.[countryCode] ?? 0);

      if (km <= 0) {
        return;
      }

      [distanceByActivity, totalKmByActivityType, stack.totalKmByActivityType].forEach((kmByActivity) => {
        kmByActivity.all = addKm(kmByActivity.all, km);

        if (activityType) {
          kmByActivity[activityType] = addKm(kmByActivity[activityType], km);
        }
      });

      setMaxDistanceByActivity(maxKmInOneDayByActivityType, distanceByActivity);
    });
  });

  return stack;
};
