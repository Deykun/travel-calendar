import { describe, expect, it } from 'vitest';

import { parseActivitiesCsvContent, parseCsv } from './read-file-csv';

describe('parseCsv', () => {
  it('splits rows and fields', () => {
    expect(parseCsv('a,b\n1,2\n')).toEqual([
      ['a', 'b'],
      ['1', '2'],
    ]);
  });

  it('keeps commas, line breaks and escaped quotes of quoted fields', () => {
    expect(parseCsv('"2,51","line\nbreak","say ""hi"""\r\n,,')).toEqual([
      ['2,51', 'line\nbreak', 'say "hi"'],
      ['', '', ''],
    ]);
  });

  it('skips BOM', () => {
    expect(parseCsv('\uFEFFa,b')).toEqual([['a', 'b']]);
  });
});

// Columns: 3 - type, 12 - file name, 17 - distance in meters
const getRow = ({ type = '', fileName = '', meters = '' }) => {
  const row = Array.from({ length: 20 }, () => '');

  row[3] = type;
  row[6] = '"2,51"';
  row[12] = fileName;
  row[17] = meters;

  return row.join(',');
};

const getCsv = (rows: string[]) => [getRow({ type: 'Rodzaj aktywności', fileName: 'Nazwa pliku' }), ...rows].join('\n');

describe('parseActivitiesCsvContent', () => {
  it('reads meta by column position, with file name as id', () => {
    const content = getCsv([
      getRow({ type: 'Spacer', fileName: 'activities/20549527046.gpx', meters: '2510.4' }),
      getRow({ type: 'Jazda', fileName: 'activities/4651448156.fit.gz', meters: '40000.0' }),
    ]);

    expect(parseActivitiesCsvContent(content)).toEqual([
      { id: '20549527046.gpx', totalKm: 2.5104, activityType: 'Spacer' },
      { id: '4651448156.fit.gz', totalKm: 40, activityType: 'Jazda' },
    ]);
  });

  it('skips rows without a file', () => {
    expect(parseActivitiesCsvContent(getCsv([getRow({ type: 'Spacer', meters: '100.0' })]))).toEqual([]);
  });

  it('leaves missing distance and type undefined', () => {
    expect(parseActivitiesCsvContent(getCsv([getRow({ fileName: 'activities/1.gpx' })]))).toEqual([
      { id: '1.gpx', totalKm: undefined, activityType: undefined },
    ]);
  });

  it('returns nothing for a file that is not the export', () => {
    expect(parseActivitiesCsvContent('a,b\n1,2')).toEqual([]);
  });
});
