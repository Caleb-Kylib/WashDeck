import { describe, expect, it } from 'vitest';
import { calculateDaySummary } from './daySummary';
import { DAY, entry, expense, washer } from './testFixtures';

const washers = [
  washer('w_juma', { type: 'per_car', amountPerCar: 150 }),
  washer('w_otieno', { type: 'percentage', percent: 30 }),
  washer('w_wanjiru', { type: 'flat', amount: 15500, period: 'month' }),
  washer('w_kamau', { type: 'flat', amount: 1000, period: 'day' }),
];

describe('calculateDaySummary', () => {
  it('totals revenue, cash vs M-Pesa, commissions and net profit', () => {
    const entries = [
      entry({ washerId: 'w_juma', serviceId: 'svc_basic', amount: 500, paymentMethod: 'cash' }),
      entry({ washerId: 'w_juma', serviceId: 'svc_full', amount: 800, paymentMethod: 'mpesa' }),
      entry({ washerId: 'w_otieno', serviceId: 'svc_interior', amount: 1500, paymentMethod: 'mpesa' }),
      entry({ washerId: 'w_otieno', serviceId: 'svc_engine', amount: 700, paymentMethod: 'cash' }),
      entry({ washerId: 'w_kamau', serviceId: 'svc_basic', amount: 500, paymentMethod: 'cash' }),
    ];
    const expenses = [
      expense({ amount: 300, paidFrom: 'cash', category: 'detergent' }),
      expense({ amount: 1200, paidFrom: 'mpesa', category: 'water' }),
    ];

    const s = calculateDaySummary(entries, expenses, washers, { date: DAY });

    expect(s.carCount).toBe(5);
    expect(s.revenue).toBe(4000);
    expect(s.cashRevenue).toBe(1700);
    expect(s.mpesaRevenue).toBe(2300);
    expect(s.expensesTotal).toBe(1500);
    expect(s.cashExpenses).toBe(300);
    expect(s.expectedCash).toBe(1400);

    // Juma 2 x 150 = 300; Otieno 30% of 2,200 = 660; Kamau 1 day = 1,000;
    // Wanjiru (monthly 15,500, no cars) accrues 500 for the day.
    const byId = Object.fromEntries(s.byWasher.map((w) => [w.washerId, w.commission]));
    expect(byId).toEqual({ w_juma: 300, w_otieno: 660, w_kamau: 1000, w_wanjiru: 500 });
    expect(s.commissionsOwed).toBe(2460);
    expect(s.netProfit).toBe(4000 - 2460 - 1500);

    expect(s.byService.map((x) => x.serviceId)).toEqual(['svc_interior', 'svc_basic', 'svc_full', 'svc_engine']);
    expect(s.byService.find((x) => x.serviceId === 'svc_basic')).toEqual({ serviceId: 'svc_basic', cars: 2, revenue: 1000 });
  });

  it('handles a zero-car day: salaried washers still accrue, profit can be negative', () => {
    const s = calculateDaySummary([], [expense({ amount: 300 })], washers, { date: DAY });
    expect(s.carCount).toBe(0);
    expect(s.revenue).toBe(0);
    expect(s.byService).toEqual([]);
    // Only the monthly washer accrues; the per-car, percentage and daily washers did not work.
    expect(s.byWasher.map((w) => w.washerId)).toEqual(['w_wanjiru']);
    expect(s.commissionsOwed).toBe(500);
    expect(s.expectedCash).toBe(-300);
    expect(s.netProfit).toBe(-800);
  });

  it('handles a completely empty day with no washers', () => {
    const s = calculateDaySummary([], [], []);
    expect(s).toMatchObject({ date: null, carCount: 0, revenue: 0, commissionsOwed: 0, netProfit: 0, expectedCash: 0 });
  });

  it('excludes voided entries but counts them', () => {
    const entries = [entry({ amount: 500 }), entry({ amount: 800, status: 'voided' })];
    const s = calculateDaySummary(entries, [], washers, { date: DAY });
    expect(s.carCount).toBe(1);
    expect(s.voidedCount).toBe(1);
    expect(s.revenue).toBe(500);
  });

  it('ignores entries and expenses from other days when a date is given', () => {
    const entries = [entry({ amount: 500 }), entry({ amount: 800, date: '2026-12-17' })];
    const expenses = [expense({ amount: 300, date: '2026-12-17' })];
    const s = calculateDaySummary(entries, expenses, washers, { date: DAY });
    expect(s.revenue).toBe(500);
    expect(s.expensesTotal).toBe(0);
  });

  it('infers the date from the data when not given', () => {
    expect(calculateDaySummary([entry({ date: '2026-12-17' })], [], washers).date).toBe('2026-12-17');
  });

  it('reports entries whose washer is unknown instead of dropping revenue', () => {
    const s = calculateDaySummary([entry({ washerId: 'w_ghost', amount: 500 })], [], washers, { date: DAY });
    expect(s.revenue).toBe(500);
    expect(s.unknownWasherIds).toEqual(['w_ghost']);
  });

  it('excludes inactive salaried washers who did not work', () => {
    const list = [washer('w_old', { type: 'flat', amount: 15500, period: 'month' }, { active: false })];
    expect(calculateDaySummary([], [], list, { date: DAY }).commissionsOwed).toBe(0);
  });
});
