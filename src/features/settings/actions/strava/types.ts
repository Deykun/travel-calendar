import type { DateYYYYMMDD } from '@/types';

export type IntegrationStravaActivityMeta = {
  id: string;
  totalKm: number | undefined;
  activityType: string | undefined;
};

export type IntegrationStravaActivity = {
  id: string;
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
    totalKmRaw?: number;
    activityType?: string;
    fractionByDateByCountry: {
      [date: DateYYYYMMDD]: {
        [country: string]: number;
      };
    };
  };
};
