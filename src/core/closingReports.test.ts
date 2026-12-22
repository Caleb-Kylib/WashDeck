import { describe, expect, it } from 'vitest';
import { calculateClosing } from './closing';
import { summarizePayouts } from './payouts';
import { aggregateByPeriod, bucketStart, dayOfWeek, previousRange, totals } from './reports';
import { at, DAY, entry, expense, tx, washer } from './testFixtures';

const washers = [washer('w_juma', { type: 'per_car', amountPerCar: 150 })];

describe('calculateClosing', () => {
  it('uses the statement to compute expected cash and variance', () => {
    const entries = [
      entry({ washerId: 'w_juma', amount: 500, paymentMethod: 'cash' }),
      entry({ washerId: 'w_juma', amount: 800, paymentMethod: 'mpesa', time: '10:00' }),
      // Written as M-Pesa but the customer paid cash: no payment arrives.
      entry({ washerId: 'w_juma', amount: 700, paymentMethod: 'mpesa', time: '11:00' }),
    ];
    const txs = [tx({ amount: 800, receivedAt: at('10:02') })];
    const c = calculateClosing(entries, [expense({ amount: 200, paidFrom: 'cash' })], washers, txs, { date: DAY, countedCash: 1000 });
    expect(c).toMatchObject({
      basis: 'statement',
      revenue: 2000,
      mpesaBook: 1500,
      mpesaReceived: 800,
      mpesaDifference: -700,
      expectedCash: 2000 - 800 - 200,
      cashVariance: 1000 - 1000,
      issueCount: 1,
      commissionsOwed: 450,
    });
  });

  it('falls back to the book when no statement exists', () => {
    const entries = [entry({ amount: 500, paymentMethod: 'cash' }), entry({ amount: 800, paymentMethod: 'mpesa' })];
    const c = calculateClosing(entries, [], washers, [], { date: DAY, countedCash: 400 });
    expect(c).toMatchObject({ basis: 'book', expectedCash: 500, cashVariance: -100, issueCount: 0, mpesaDifference: 0 });
  });

  it('handles a zero-car day', () => {
    const c = calculateClosing([], [], washers, [], { date: DAY });
    expect(c).toMatchObject({ carCount: 0, revenue: 0, expectedCash: 0, cashVariance: null });
  });

  it('ignores payments and entries from other days', () => {
    const c = calculateClosing(
      [entry({ amount: 500, date: '2026-12-17' })],
      [],
      washers,
      [tx({ amount: 500, receivedAt: '2026-12-17T10:00:00.000+03:00' })],
      { date: DAY },
    );
    expect(c).toMatchObject({ basis: 'book', revenue: 0, mpesaReceived: 0 });
  });
});

describe('summarizePayouts', () => {
  const range = { from: '2026-12-14', to: '2026-12-20' };
  const p = (from: string, to: string, amount: number) => ({ washerId: 'w', from, to, amount });

  it('classifies paid, partial, unpaid and nothing due', () => {
    expect(summarizePayouts(1000, [p('2026-12-14', '2026-12-20', 1000)], 'w', range)).toEqual({ paid: 1000, outstanding: 0, status: 'paid' });
    expect(summarizePayouts(1000, [p('2026-12-18', '2026-12-18', 400)], 'w', range)).toEqual({ paid: 400, outstanding: 600, status: 'partial' });
    expect(summarizePayouts(1000, [], 'w', range).status).toBe('unpaid');
    expect(summarizePayouts(0, [], 'w', range).status).toBe('nothing_due');
  });

  it('ignores payouts for other washers or outside the range', () => {
    const payouts = [{ ...p('2026-12-14', '2026-12-20', 500), washerId: 'x' }, p('2026-12-07', '2026-12-13', 500)];
    expect(summarizePayouts(1000, payouts, 'w', range).paid).toBe(0);
  });
});

describe('reports', () => {
  it('computes Monday-based weeks', () => {
    expect(dayOfWeek('2026-12-14')).toBe(0); // Monday
    expect(dayOfWeek('2026-12-20')).toBe(6); // Sunday
    expect(bucketStart('2026-12-18', 'week')).toBe('2026-12-14');
    expect(bucketStart('2026-12-18', 'month')).toBe('2026-12-01');
  });

  it('aggregates including empty buckets and skips voided entries', () => {
    const entries = [
      entry({ date: '2026-12-16', amount: 500, paymentMethod: 'cash' }),
      entry({ date: '2026-12-18', amount: 800, paymentMethod: 'mpesa' }),
      entry({ date: '2026-12-18', amount: 700, status: 'voided' }),
    ];
    const days = aggregateByPeriod(entries, 'day', { from: '2026-12-16', to: '2026-12-18' });
    expect(days.map((d) => [d.key, d.cars, d.revenue])).toEqual([
      ['2026-12-16', 1, 500],
      ['2026-12-17', 0, 0],
      ['2026-12-18', 1, 800],
    ]);
    const months = aggregateByPeriod(entries, 'month', { from: '2026-11-20', to: '2026-12-31' });
    expect(months.map((m) => [m.key, m.end, m.revenue])).toEqual([
      ['2026-11-01', '2026-11-30', 0],
      ['2026-12-01', '2026-12-31', 1300],
    ]);
    expect(totals(entries)).toEqual({ cars: 2, revenue: 1300, cash: 500, mpesa: 800 });
  });

  it('computes the previous range of equal length', () => {
    expect(previousRange({ from: '2026-12-14', to: '2026-12-20' })).toEqual({ from: '2026-12-07', to: '2026-12-13' });
  });
});
