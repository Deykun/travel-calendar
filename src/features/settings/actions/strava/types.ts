import type { DateYYYYMMDD } from '@/types';

export type IntegrationStravaActivity = {
  id: string;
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
