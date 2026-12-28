import type { DataStoreState } from '@/features/settings/stores/useDateStore';
import { getDateRange } from '@/utils/date';
import { addKm } from '@/utils/distance';

import type { IntegrationStravaActivity } from '../../types';

type Stack = Pick<DataStoreState, 'dataByDay' | 'totalKmByActivityType' | 'totalKmByCountryByActivityType'>;

// Every country of the item gets { all: 0 } on item's days, km are added only when the item has distance (activities.csv).
// The same km go to the totals of the stack (all & by country), so they always match the sum of days.
// Days have to be already in the stack, it is mutated like the rest of the reducer.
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
    });
  });

  return stack;
};
