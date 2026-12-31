// Matched after stripping a trailing .gz, so .gpx / .gpx.gz / .fit / .fit.gz are all accepted
export const STRAVA_ALLOWED_FORMATS = ['gpx', 'fit'];

// How many GPX points (spread evenly, incl. first & last) are checked in 'preflight' mode
export const STRAVA_PREFLIGHT_POINTS_TO_CHECK = 10;

export const STRAVA_FRACTION_POINTS_TO_CHECK = 150;

export const STRAVA_ACTIVITIES_CSV_NAME = 'activities.csv';

export const STRAVA_ACTIVITIES_DIR = 'activities/';

export const STRAVA_INDEXED_DB = {
  NAME: 'travel-calendar-strava',
  VERSION: 2,
  STORE_ACTIVITIES: 'activities',
  STORE_META: 'meta',
} as const;
