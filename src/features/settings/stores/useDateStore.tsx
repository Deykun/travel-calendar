import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import type {
  DateLike,
  DateMMDD,
  DateYYYYMMDD,
  DistanceByActivity,
  MetadataDay,
  MetadataPlace,
  MetadataTrip,
} from '../../../types';

type DataStatus = 'missing' | 'ready';

export type IntegrationType = 'nomads.com' | 'activities';

export type DataStoreState = {
  version: string;
  status: DataStatus;
  integration: {
    type: IntegrationType | undefined;
    integrationCode: string | undefined;
    lastUpdate: DateLike | undefined;
    totalDataPoints: number | undefined;
  };
  date: {
    from: DateYYYYMMDD | undefined;
    to: DateYYYYMMDD | undefined;
  };
  totalDaysByCountry: {
    [countryCode: string]: number;
  };
  totalKmByActivityType: DistanceByActivity;
  totalKmByCountryByActivityType: {
    [countryCode: string]: DistanceByActivity | undefined;
  };
  maxKmInOneDayByCountryByActivityType: {
    [countryCode: string]: DistanceByActivity | undefined;
  };
  daysByCountry: {
    [countryCode: string]: DateMMDD[] | undefined;
  };
  daysByCountryByMonthByYear: {
    [year: string | number]: {
      [month: string | number]:
        | undefined
        | {
            [countryCode: string]: DateMMDD[] | undefined;
          };
    };
  };
  unlockingDateByCountry: {
    [countryCode: string]: DateYYYYMMDD | undefined;
  };
  placesByKey: {
    [placeKey: string]: MetadataPlace | undefined;
  };
  dataByDay: {
    [dayKey: DateYYYYMMDD]: MetadataDay | undefined;
  };
  tripsByKey: {
    [tripKey: string]: MetadataTrip | undefined;
  };
};

export const APP_VERSION = '1.5.2';

const emptyStore: DataStoreState = {
  version: APP_VERSION,
  status: 'missing',
  integration: {
    type: undefined,
    integrationCode: undefined,
    lastUpdate: undefined,
    totalDataPoints: undefined,
  },
  date: {
    from: undefined,
    to: undefined,
  },
  totalDaysByCountry: {},
  totalKmByActivityType: { all: 0 },
  totalKmByCountryByActivityType: {},
  maxKmInOneDayByCountryByActivityType: {},
  daysByCountry: {},
  daysByCountryByMonthByYear: {},
  unlockingDateByCountry: {},
  placesByKey: {},
  dataByDay: {},
  tripsByKey: {},
};

export const useDataStore = create<DataStoreState>()(
  devtools(
    persist(
      () => ({
        ...emptyStore,
      }),
      { name: 'dataStore' },
    ),
    { name: 'dataStore' },
  ),
);

export const resetDataStore = () => {
  useDataStore.setState({
    ...emptyStore,
  });
};

export const setIntegration = (newStore: DataStoreState) => {
  useDataStore.setState({
    ...newStore,
    // Sorted by number of days
    totalDaysByCountry: Object.fromEntries(Object.entries(newStore.totalDaysByCountry).sort((a, b) => b[1] - a[1])),
  });
};

export default useDataStore;
