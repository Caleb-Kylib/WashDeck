import { describe, expect, it } from 'vitest';
import { assertKes, formatMoney, parseKes, percentChange, percentOf, sumKes } from './money';

describe('formatMoney', () => {
  it.each([
    [0, 'KES 0'],
    [500, 'KES 500'],
    [1500, 'KES 1,500'],
    [12500, 'KES 12,500'],
    [1234567, 'KES 1,234,567'],
    [-1200, '-KES 1,200'],
  ])('formats %d as %s', (amount, expected) => {
    expect(formatMoney(amount)).toBe(expected);
  });

  it('can show an explicit plus sign for variances', () => {
    expect(formatMoney(300, { signDisplay: 'always' })).toBe('+KES 300');
    expect(formatMoney(0, { signDisplay: 'always' })).toBe('KES 0');
    expect(formatMoney(-300, { signDisplay: 'always' })).toBe('-KES 300');
  });

  it('can omit the currency prefix', () => {
    expect(formatMoney(12500, { currency: false })).toBe('12,500');
  });
});

describe('parseKes', () => {
  it.each([
    ['1500', 1500],
    ['1,500', 1500],
    ['KES 1,500', 1500],
    ['Ksh1,500.00', 1500],
    ['  800 ', 800],
    ['-200', -200],
    ['99.5', 100],
    ['-99.5', -100],
  ])('parses %s', (input, expected) => {
    expect(parseKes(input)).toBe(expected);
  });

  it.each(['', 'abc', '1.2.3', 'KES', '12a'])('rejects %s', (input) => {
    expect(parseKes(input)).toBeNull();
  });

  it('handles numbers and nullish input', () => {
    expect(parseKes(700)).toBe(700);
    expect(parseKes(Number.NaN)).toBeNull();
    expect(parseKes(null)).toBeNull();
    expect(parseKes(undefined)).toBeNull();
  });
});

describe('integer guards', () => {
  it('sumKes adds integers and rejects floats', () => {
    expect(sumKes([500, 800, 1500])).toBe(2800);
    expect(sumKes([])).toBe(0);
    expect(() => sumKes([500, 0.1])).toThrow(/integer KES/);
  });

  it('assertKes rejects non-integers', () => {
    expect(() => assertKes(10.5)).toThrow();
    expect(() => assertKes('10')).toThrow();
    expect(() => assertKes(10)).not.toThrow();
  });
});

describe('percentOf', () => {
  it('rounds to whole shillings', () => {
    expect(percentOf(800, 30)).toBe(240);
    expect(percentOf(500, 33.33)).toBe(167); // 166.65 -> 167
    expect(percentOf(0, 40)).toBe(0);
  });

  it('avoids float error from decimal percents', () => {
    // 0.1 + 0.2 style errors would give 1004.9999...
    expect(percentOf(3350, 30)).toBe(1005);
  });
});

describe('percentChange', () => {
  it('returns one-decimal change vs a baseline', () => {
    expect(percentChange(11250, 10000)).toBe(12.5);
    expect(percentChange(9000, 10000)).toBe(-10);
  });

  it('returns null with no baseline', () => {
    expect(percentChange(5000, 0)).toBeNull();
  });
});
