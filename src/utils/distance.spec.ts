import { describe, expect, it } from 'vitest';

import { getDayValueFromKm, getShortKmLabel } from './distance';

describe('getDayValueFromKm', () => {
  it('returns 0 without distance', () => {
    expect(getDayValueFromKm(0)).toBe(0);
  });

  it('counts any distance as at least 1', () => {
    expect(getDayValueFromKm(0.2)).toBe(1);
    expect(getDayValueFromKm(1.4)).toBe(1);
  });

  it('rounds to whole km', () => {
    expect(getDayValueFromKm(12.5)).toBe(13);
    expect(getDayValueFromKm(340.123)).toBe(340);
  });
});

describe('getShortKmLabel', () => {
  it('marks distance below 1 km', () => {
    expect(getShortKmLabel(0.2)).toBe('<1');
  });

  it('rounds to whole km', () => {
    expect(getShortKmLabel(0.5)).toBe('1');
    expect(getShortKmLabel(12.345)).toBe('12');
    expect(getShortKmLabel(999.4)).toBe('999');
  });

  it('shortens thousands', () => {
    expect(getShortKmLabel(999.6)).toBe('1k');
    expect(getShortKmLabel(2400)).toBe('2k');
  });
});
