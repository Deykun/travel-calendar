// Matched after stripping a trailing .gz, so .gpx / .gpx.gz / .fit / .fit.gz are all accepted
export const STRAVA_ALLOWED_FORMATS = ['gpx', 'fit'];

// How many GPX points (spread evenly, incl. first & last) are checked in 'preflight' mode
export const STRAVA_PREFLIGHT_POINTS_TO_CHECK = 5;

// More days or countries found - points checked to divide the activity between them
export const STRAVA_FRACTION_POINTS_TO_CHECK = 75;

// Summary of all activities from the Strava export, handled separately from the activity files
export const STRAVA_ACTIVITIES_CSV_NAME = 'activities.csv';

export const STRAVA_INDEXED_DB = {
  NAME: 'travel-calendar-strava',
  VERSION: 2,
  STORE_ACTIVITIES: 'activities',
  // Rows of activities.csv, same key as activities
  STORE_META: 'meta',
} as const;
