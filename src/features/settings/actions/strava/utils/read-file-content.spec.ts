import { describe, expect, it } from 'vitest';

import { getActivityId, getFileFormat } from './read-file-content';

describe('getActivityId', () => {
  it('gives packed, unpacked and differently cased names one id', () => {
    expect(getActivityId('activities/4651448156.fit.gz')).toBe('4651448156.fit');
    expect(getActivityId('4651448156.fit')).toBe('4651448156.fit');
    expect(getActivityId('4651448156.FIT.GZ')).toBe('4651448156.fit');
  });

  it('keeps the format, so the same name as gpx and fit stays separate', () => {
    expect(getActivityId('1.gpx')).not.toBe(getActivityId('1.fit'));
  });
});

describe('getFileFormat', () => {
  it('ignores gz and case', () => {
    expect(getFileFormat('ride.fit.gz')).toBe('fit');
    expect(getFileFormat('walk.GPX')).toBe('gpx');
  });
});
