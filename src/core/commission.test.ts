import { describe, expect, it } from 'vitest';
import { calculateCommission } from './commission';
import { entry, washer } from './testFixtures';

const juma = washer('w_juma', { type: 'per_car', amountPerCar: 150 });
const otieno = washer('w_otieno', { type: 'percentage', percent: 30 });

describe('calculateCommission: per_car', () => {
  it('pays a fixed amount per car', () => {
    const entries = [
      entry({ washerId: 'w_juma', amount: 500 }),
      entry({ washerId: 'w_juma', amount: 800 }),
      entry({ washerId: 'w_juma', amount: 1500 }),
      entry({ washerId: 'w_otieno', amount: 700 }),
    ];
    const r = calculateCommission(entries, juma);
    expect(r).toMatchObject({ washerId: 'w_juma', cars: 3, revenue: 2800, commission: 450, daysWorked: 1 });
  });

  it('ignores voided entries', () => {
    const entries = [entry({ washerId: 'w_juma' }), entry({ washerId: 'w_juma', status: 'voided' })];
    expect(calculateCommission(entries, juma).commission).toBe(150);
  });

  it('returns zero on a zero-car day', () => {
    expect(calculateCommission([], juma)).toMatchObject({ cars: 0, revenue: 0, commission: 0, daysWorked: 0 });
  });
});

describe('calculateCommission: percentage', () => {
  it('pays a percent of the price charged', () => {
    const entries = [entry({ washerId: 'w_otieno', amount: 800 }), entry({ washerId: 'w_otieno', amount: 1500 })];
    expect(calculateCommission(entries, otieno).commission).toBe(690); // 30% of 2,300
  });

  it('rounds once on the total, not per car', () => {
    const w = washer('w', { type: 'percentage', percent: 33.33 });
    const entries = [entry({ washerId: 'w', amount: 500 }), entry({ washerId: 'w', amount: 500 })];
    // per-car rounding would give 167 + 167 = 334; total rounding gives 333.
    expect(calculateCommission(entries, w).commission).toBe(333);
  });

  it('uses the actual amount charged, including discounts', () => {
    const entries = [entry({ washerId: 'w_otieno', amount: 600, serviceId: 'svc_full' })];
    expect(calculateCommission(entries, otieno).commission).toBe(180);
  });
});

describe('calculateCommission: flat', () => {
  it('daily wage pays per day worked', () => {
    const w = washer('w_kamau', { type: 'flat', amount: 1000, period: 'day' });
    const entries = [
      entry({ washerId: 'w_kamau', date: '2026-12-16' }),
      entry({ washerId: 'w_kamau', date: '2026-12-16' }),
      entry({ washerId: 'w_kamau', date: '2026-12-18' }),
    ];
    expect(calculateCommission(entries, w, { from: '2026-12-15', to: '2026-12-18' })).toMatchObject({
      cars: 3,
      daysWorked: 2,
      commission: 2000,
    });
  });

  it('monthly salary is exactly the salary for a full month', () => {
    const w = washer('w_wanjiru', { type: 'flat', amount: 15000, period: 'month' });
    expect(calculateCommission([], w, { from: '2026-12-01', to: '2026-12-31' }).commission).toBe(15000);
  });

  it('monthly salary accrues on a zero-car day', () => {
    const w = washer('w_wanjiru', { type: 'flat', amount: 15500, period: 'month' });
    // 15,500 / 31 days = 500 per day in December.
    expect(calculateCommission([], w, { from: '2026-12-18', to: '2026-12-18' }).commission).toBe(500);
  });

  it('prorates monthly salary per calendar month across a month boundary', () => {
    const w = washer('w', { type: 'flat', amount: 28000, period: 'month' });
    // Feb 2026 has 28 days (1,000/day); Mar has 31 days (903.2/day).
    // 27-28 Feb = 2,000; 1-2 Mar = round(28,000 * 2 / 31) = 1,806.
    expect(calculateCommission([], w, { from: '2026-02-27', to: '2026-03-02' }).commission).toBe(3806);
  });

  it('weekly salary prorates by days in range', () => {
    const w = washer('w', { type: 'flat', amount: 7000, period: 'week' });
    expect(calculateCommission([], w, { from: '2026-12-14', to: '2026-12-20' }).commission).toBe(7000);
    expect(calculateCommission([], w, { from: '2026-12-18', to: '2026-12-18' }).commission).toBe(1000);
  });

  it('infers the range from entries when none is given, and is zero without entries', () => {
    const w = washer('w', { type: 'flat', amount: 7000, period: 'week' });
    const entries = [entry({ washerId: 'w', date: '2026-12-17' }), entry({ washerId: 'w', date: '2026-12-18' })];
    expect(calculateCommission(entries, w).commission).toBe(2000);
    expect(calculateCommission([], w).commission).toBe(0);
  });

  it('excludes entries outside the range', () => {
    const entries = [
      entry({ washerId: 'w_juma', date: '2026-12-10' }),
      entry({ washerId: 'w_juma', date: '2026-12-18' }),
    ];
    expect(calculateCommission(entries, juma, { from: '2026-12-15', to: '2026-12-21' }).cars).toBe(1);
  });
});

describe('calculateCommission: guards', () => {
  it('throws if an amount is not an integer', () => {
    expect(() => calculateCommission([entry({ washerId: 'w_juma', amount: 500.5 })], juma)).toThrow(/integer KES/);
  });
});
