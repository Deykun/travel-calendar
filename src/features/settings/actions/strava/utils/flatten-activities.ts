import type { DateYYYYMMDD } from '@/types';
import { getNextDay } from '@/utils/date';

import type { IntegrationStravaActivity, IntegrationStravaActivityMeta } from '../types';

type ActivityMeta = IntegrationStravaActivity['meta'];

// Order-insensitive set key, so ['PL', 'DE'] and ['DE', 'PL'] merge
const getCountriesKey = (countryCodes: string[]) => [...new Set(countryCodes)].sort().join(',');

// Distance comes only from activities.csv
const getHasMeta = (activity: IntegrationStravaActivity) => activity.meta.totalKm !== undefined;

// Only activities with the same countries, type and both with / without meta can merge
const getGroupKey = (activity: IntegrationStravaActivity) =>
  [getCountriesKey(activity.country_codes), getHasMeta(activity), activity.meta.activityType ?? ''].join('|');

// Same date range or overlapping, or next starts the day after current ends
const getCanMerge = (current: IntegrationStravaActivity, next: IntegrationStravaActivity) =>
  next.date_start <= current.date_end || next.date_start === getNextDay(current.date_end);

// Distance & type from activities.csv, matched by file name
const attachMeta = (activities: IntegrationStravaActivity[], activitiesMeta: IntegrationStravaActivityMeta[]) => {
  if (activitiesMeta.length === 0) {
    return activities;
  }

  const metaById = new Map(activitiesMeta.map((meta) => [meta.id, meta]));

  return activities.map((activity) => {
    const meta = metaById.get(activity.id);

    return meta
      ? { ...activity, meta: { ...activity.meta, totalKm: meta.totalKm, activityType: meta.activityType } }
      : activity;
  });
};

// Km are summed and fractions weighted by km, so they still sum to 1
const mergeMeta = (current: ActivityMeta, next: ActivityMeta): ActivityMeta => {
  const currentKm = current.totalKm ?? 0;
  const nextKm = next.totalKm ?? 0;
  const totalKm = currentKm + nextKm;
  const fractionByDateByCountry: ActivityMeta['fractionByDateByCountry'] = {};

  const addFractions = (meta: ActivityMeta, weight: number) => {
    Object.entries(meta.fractionByDateByCountry).forEach(([date, fractionByCountry]) => {
      const mergedByCountry = (fractionByDateByCountry[date as DateYYYYMMDD] ??= {});

      Object.entries(fractionByCountry).forEach(([country, fraction]) => {
        mergedByCountry[country] = (mergedByCountry[country] ?? 0) + fraction * weight;
      });
    });
  };

  // No distance at all - both count the same
  addFractions(current, totalKm > 0 ? currentKm / totalKm : 0.5);
  addFractions(next, totalKm > 0 ? nextKm / totalKm : 0.5);

  return {
    ...current,
    totalKm,
    // Rough estimation, known only for some activities
    totalKmRaw:
      current.totalKmRaw !== undefined && next.totalKmRaw !== undefined
        ? current.totalKmRaw + next.totalKmRaw
        : undefined,
    fractionByDateByCountry,
  };
};

type Params = {
  activities: IntegrationStravaActivity[];
  // Rows of activities.csv, optional
  activitiesMeta?: IntegrationStravaActivityMeta[];
};

// Merges activities with the same countries set & type that overlap or are on consecutive days into one
export const flattenActivities = ({ activities, activitiesMeta = [] }: Params): IntegrationStravaActivity[] => {
  const groups = new Map<string, IntegrationStravaActivity[]>();

  for (const activity of attachMeta(activities, activitiesMeta)) {
    const key = getGroupKey(activity);
    const group = groups.get(key);

    if (group) {
      group.push(activity);
    } else {
      groups.set(key, [activity]);
    }
  }

  const merged: IntegrationStravaActivity[] = [];

  for (const group of groups.values()) {
    // YYYY-MM-DD compares correctly as plain strings
    const sorted = [...group].sort((a, b) => a.date_start.localeCompare(b.date_start));

    let current: IntegrationStravaActivity | undefined;

    for (const activity of sorted) {
      if (current && getCanMerge(current, activity)) {
        current = {
          ...current,
          sourceIds: [...(current.sourceIds ?? [current.id]), activity.id],
          date_end: activity.date_end > current.date_end ? activity.date_end : current.date_end,
          // Without meta there is no distance to weight by, first activity's meta stays
          meta: getHasMeta(current) ? mergeMeta(current.meta, activity.meta) : current.meta,
        };

        continue;
      }

      if (current) {
        merged.push(current);
      }

      current = { ...activity, sourceIds: [...(activity.sourceIds || []), activity.id] };
    }

    if (current) {
      merged.push(current);
    }
  }

  return merged.sort((a, b) => a.date_start.localeCompare(b.date_start));
};
