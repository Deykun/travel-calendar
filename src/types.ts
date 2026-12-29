export type DateLike = Date | number | string;

export type DateYYYYMMDD = `${number}-${number}-${number}`;
export type DateMMDD = `${number}-${number}`;
export type DateMM = `${number}`;

export type MetadataPlace = {
  key: string;
  name: string;
  country: string;
  latitude: number | undefined;
  longitude: number | undefined;
  tripsKeys: string[];
};

export type DistanceByActivity = { all: number } & { [activityType: string]: number };

export type DistanceByActivityByCountry = { all: DistanceByActivity } & { [countryCode: string]: DistanceByActivity };

type DistanceByActivityByYear = { [year: number | string]: DistanceByActivity };

export type DistanceByActivityByYearByCountry = { all: DistanceByActivityByYear } & {
  [countryCode: string]: DistanceByActivityByYear;
};

export type MetadataDay = {
  date: DateYYYYMMDD;
  countriesCodes: string[];
  countriesUnlockedThisDay: string[];
  placeKeys: string[];
  tripsKeys: string[];
  distanceByCountryByActivity: {
    [countryCode: string]: DistanceByActivity | undefined;
  };
};

export type MetadataTrip = {
  key: string;
  placeKey: string;
  countryCode: string;
  from: DateYYYYMMDD;
  to: DateYYYYMMDD;
  days: number;
  sourceIds?: string[];
};

export type Flag = {
  countryCode: string;
  year?: string;
};
