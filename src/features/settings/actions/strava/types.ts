import type { DateYYYYMMDD } from '@/types';

// Row of activities.csv, id is the activity file name
export type IntegrationStravaActivityMeta = {
  id: string;
  totalKm: number | undefined;
  // Translated to the account language, e.g. "Spacer"
  activityType: string | undefined;
};

export type IntegrationStravaActivity = {
  id: string;
  // Only for merged activities - ids of all activities it was merged from (own id included)
  sourceIds?: string[];
  date_start: DateYYYYMMDD;
  date_end: DateYYYYMMDD;
  place: string;
  country_codes: string[];
  latitude?: number | undefined;
  longitude?: number | undefined;
  coordinatesByCountry: {
    [countryCode: string]:
      | {
          latitude?: number;
          longitude?: number;
        }
      | undefined;
  };
  meta: {
    totalKm: number | undefined;
    // only calculated together with fractions
    totalKmRaw?: number;
    activityType?: string;
    fractionByDateByCountry: {
      [date: DateYYYYMMDD]: {
        [country: string]: number;
      };
    };
  };
};
