import { describe, expect, it } from 'vitest';
import {
  addDays,
  combineDateTime,
  daysInMonth,
  diffInDays,
  eachDay,
  isBusinessDate,
  minutesBetween,
  toBusinessDate,
  toNairobiIso,
  toNairobiTime,
} from './dates';

describe('Nairobi dates', () => {
  it('formats an instant with the +03:00 offset', () => {
    expect(toNairobiIso('2026-12-18T06:30:00Z')).toBe('2026-12-18T09:30:00.000+03:00');
  });

  it('rolls the business date over at Nairobi midnight, not UTC midnight', () => {
    // 21:30 UTC on the 17th is 00:30 on the 18th in Nairobi.
    expect(toBusinessDate('2026-12-17T21:30:00Z')).toBe('2026-12-18');
    expect(toBusinessDate('2026-12-17T20:59:59Z')).toBe('2026-12-17');
  });

  it('reads the Nairobi time of day', () => {
    expect(toNairobiTime('2026-12-18T06:05:00Z')).toBe('09:05');
  });

  it('combines a book date and time into an instant', () => {
    const iso = combineDateTime('2026-12-18', '14:20');
    expect(iso).toBe('2026-12-18T14:20:00.000+03:00');
    expect(new Date(iso).toISOString()).toBe('2026-12-18T11:20:00.000Z');
  });

  it('throws on invalid input', () => {
    expect(() => toNairobiIso('not a date')).toThrow(RangeError);
  });
});

describe('business date arithmetic', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29');
  });

  it('lists days inclusively', () => {
    expect(eachDay('2026-12-30', '2027-01-02')).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
    expect(eachDay('2026-12-18', '2026-12-18')).toEqual(['2026-12-18']);
    expect(eachDay('2026-12-18', '2026-12-17')).toEqual([]);
  });

  it('counts days and month lengths', () => {
    expect(diffInDays('2026-12-01', '2026-12-18')).toBe(17);
    expect(daysInMonth('2026-02-10')).toBe(28);
    expect(daysInMonth('2028-02-10')).toBe(29);
    expect(daysInMonth('2026-12-10')).toBe(31);
  });

  it('validates business dates', () => {
    expect(isBusinessDate('2026-12-18')).toBe(true);
    expect(isBusinessDate('2026-02-30')).toBe(false);
    expect(isBusinessDate('18/12/2026')).toBe(false);
  });

  it('measures signed minutes between instants', () => {
    expect(minutesBetween('2026-12-18T10:00:00+03:00', '2026-12-18T10:45:00+03:00')).toBe(45);
    expect(minutesBetween('2026-12-18T10:00:00+03:00', '2026-12-18T07:00:00Z')).toBe(0);
  });
});
