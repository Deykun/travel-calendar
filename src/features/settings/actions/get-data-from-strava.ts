import { setDateFilter, setHomeCountriesCodes } from '@/features/filters/stores/useFilterStore';
import type { DateYYYYMMDD } from '@/types';

import { getActivitiesFromIndexedDB } from '../database/getActivitiesFromIndexedDB';
import { getActivitiesMetaFromIndexedDB } from '../database/getActivitiesMetaFromIndexedDB';
import { APP_VERSION, setIntegration } from '../stores/useDateStore';
import { getDataFromStravaActivities } from './strava/get-data-from-strava-activities';
import { parseStravaFiles } from './strava/parse-strava-files';
import { stravaEndLoading, stravaSetProgress } from './strava/stores/useStravaIntegrationStore';
import type { IntegrationStravaActivity, IntegrationStravaActivityMeta } from './strava/types';
import { flattenActivities } from './strava/utils/flatten-activities';
import { getHomeCountriesForStrava } from './strava/utils/get-home-countries-for-strava';

type Params = {
  files: File[];
};

type FetchResponse = { isSuccess: true } | { isSuccess: false; reason: string };

const setStoreWithActivities = (
  activities: IntegrationStravaActivity[],
  { totalDataPoints = 0 }: { totalDataPoints: number },
) => {
  const {
    dataByDay,
    placesByKey,
    tripsByKey,
    totalDaysByCountry,
    totalKmByActivityType,
    totalKmByCountryByActivityType,
    maxKmInOneDayByCountryByActivityType,
    daysByCountry,
    daysByCountryByMonthByYear,
    unlockingDateByCountry,
  } = getDataFromStravaActivities(activities);

  const sortedDates = Object.keys(dataByDay) as DateYYYYMMDD[];

  setIntegration({
    version: APP_VERSION,
    status: 'ready',
    integration: {
      type: 'activities',
      integrationCode: '',
      lastUpdate: Date.now(),
      totalDataPoints,
    },
    date: {
      from: sortedDates.at(0),
      to: sortedDates.at(-1),
    },
    totalDaysByCountry,
    totalKmByActivityType,
    totalKmByCountryByActivityType,
    maxKmInOneDayByCountryByActivityType,
    daysByCountry,
    dataByDay,
    daysByCountryByMonthByYear,
    unlockingDateByCountry,
    placesByKey,
    tripsByKey,
  });

  setHomeCountriesCodes(getHomeCountriesForStrava(daysByCountry));
  setDateFilter(undefined, undefined);
};

export const getDataFromStrava = async ({ files }: Params): Promise<FetchResponse> => {
  if (!files.length) {
    return { isSuccess: false, reason: 'integration.errors.unableToFetch' };
  }

  try {
    let activities: IntegrationStravaActivity[] = [];

    try {
      await parseStravaFiles(files, 'preflight');

      stravaSetProgress({ state: 'formatting', value: 0, total: 1 });
      activities = await getActivitiesFromIndexedDB();
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }

    if (activities.length === 0) {
      return { isSuccess: false, reason: 'integration.errors.unableToFetch' };
    }

    let activitiesMeta: IntegrationStravaActivityMeta[] = [];

    try {
      activitiesMeta = await getActivitiesMetaFromIndexedDB();
    } catch (error) {
      console.warn('Failed to get activities meta:', error);
    }

    const activitiesToUse = flattenActivities({ activities, activitiesMeta });

    setStoreWithActivities(activitiesToUse, { totalDataPoints: activities.length });

    return { isSuccess: true };
  } finally {
    stravaSetProgress({ state: 'idle', name: '', value: 0, total: 1 });
    stravaEndLoading();
  }
};
