import type { IntegrationStravaActivityMeta } from '../types';

// Headers are translated to the account language, so columns are matched by position
const ACTIVITIES_CSV_COLUMN = {
  ACTIVITY_TYPE: 3,
  FILE_NAME: 12,
  // Second "Distance" column - always meters with a dot, the first one is localized ("2,51") and km / m by sport
  DISTANCE_METERS: 17,
} as const;

// RFC 4180: quoted fields can contain commas, line breaks and "" as an escaped quote
export const parseCsv = (content: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let isQuoted = false;

  // Skips BOM
  for (let index = content.startsWith('\uFEFF') ? 1 : 0; index < content.length; index++) {
    const char = content.charAt(index);

    if (isQuoted) {
      if (char !== '"') {
        field += char;
      } else if (content.charAt(index + 1) === '"') {
        field += '"';
        index++;
      } else {
        isQuoted = false;
      }

      continue;
    }

    if (char === '"') {
      isQuoted = true;
    } else if (char === ',') {
      row.push(field);
      field = '';
    } else if (char === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (char !== '\r') {
      field += char;
    }
  }

  // Last line without a trailing line break
  if (field !== '' || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
};

const toKm = (meters: string | undefined) => {
  const value = meters ? Number(meters) : NaN;

  return Number.isFinite(value) ? value / 1000 : undefined;
};

// Rows without a file (manual activities) are skipped - there is no activity to attach them to
export const parseActivitiesCsvContent = (content: string): IntegrationStravaActivityMeta[] => {
  const [, ...rows] = parseCsv(content);

  return rows.flatMap((row) => {
    // 'activities/123.fit.gz' -> '123.fit.gz', same as the activity id
    const id = row[ACTIVITIES_CSV_COLUMN.FILE_NAME]?.split('/').at(-1);

    if (!id) {
      return [];
    }

    return [
      {
        id,
        totalKm: toKm(row[ACTIVITIES_CSV_COLUMN.DISTANCE_METERS]),
        activityType: row[ACTIVITIES_CSV_COLUMN.ACTIVITY_TYPE] || undefined,
      },
    ];
  });
};
