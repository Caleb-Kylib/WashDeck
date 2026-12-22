/**
 * Washer commission.
 *
 * per_car     amountPerCar x number of cars the washer washed.
 * percentage  percent of the total price charged for the washer's cars,
 *             rounded once on the total (not per car) to avoid drift.
 * flat        salary, independent of car count:
 *               period "day"   amount x days the washer worked (>= 1 car).
 *               period "week"  amount x days in range / 7.
 *               period "month" amount x days in range / days in that month,
 *                              computed per calendar month so a full month
 *                              is exactly `amount`.
 *             Week/month need a date range; without one, it is inferred from
 *             the washer's entries. No range and no entries means 0.
 *
 * Voided entries never count. All results are integer KES.
 */
import { daysInMonth, eachDay, maxDate, minDate, monthKey } from './dates';
import type { BusinessDate, WashEntry, Washer } from './models';
import { assertKes, percentOf } from './money';

export type CommissionEntry = Pick<WashEntry, 'washerId' | 'amount' | 'date' | 'status'>;
export type CommissionWasher = Pick<Washer, 'id' | 'pay'>;

export interface DateRange {
  from: BusinessDate;
  to: BusinessDate;
}

export interface CommissionResult {
  washerId: string;
  payType: Washer['pay']['type'];
  cars: number;
  /** Sum of prices charged for this washer's cars. */
  revenue: number;
  commission: number;
  /** Distinct business dates with at least one car. */
  daysWorked: number;
}

export function isCountable(entry: Pick<WashEntry, 'status'>): boolean {
  return entry.status !== 'voided';
}

function inRange(date: BusinessDate, range: DateRange | undefined): boolean {
  return !range || (date >= range.from && date <= range.to);
}

function flatAccrual(amount: number, period: 'week' | 'month', range: DateRange): number {
  if (range.to < range.from) return 0;
  const days = eachDay(range.from, range.to);
  if (period === 'week') return Math.round((amount * days.length) / 7);

  // Group days by calendar month and prorate each month separately.
  const perMonth = new Map<string, { count: number; monthLength: number }>();
  for (const d of days) {
    const key = monthKey(d);
    const bucket = perMonth.get(key);
    if (bucket) bucket.count++;
    else perMonth.set(key, { count: 1, monthLength: daysInMonth(d) });
  }
  let total = 0;
  for (const { count, monthLength } of perMonth.values()) {
    total += Math.round((amount * count) / monthLength);
  }
  return total;
}

export function calculateCommission(
  entries: readonly CommissionEntry[],
  washer: CommissionWasher,
  range?: DateRange,
): CommissionResult {
  const mine = entries.filter((e) => e.washerId === washer.id && isCountable(e) && inRange(e.date, range));

  let revenue = 0;
  const days = new Set<BusinessDate>();
  for (const e of mine) {
    assertKes(e.amount, `entry amount for washer ${washer.id}`);
    revenue += e.amount;
    days.add(e.date);
  }

  const cars = mine.length;
  const pay = washer.pay;
  let commission: number;

  switch (pay.type) {
    case 'per_car':
      commission = pay.amountPerCar * cars;
      break;
    case 'percentage':
      commission = percentOf(revenue, pay.percent);
      break;
    case 'flat': {
      if (pay.period === 'day') {
        commission = pay.amount * days.size;
        break;
      }
      const effective: DateRange | null =
        range ??
        (days.size > 0 ? { from: minDate([...days])!, to: maxDate([...days])! } : null);
      commission = effective ? flatAccrual(pay.amount, pay.period, effective) : 0;
      break;
    }
  }

  return {
    washerId: washer.id,
    payType: pay.type,
    cars,
    revenue,
    commission,
    daysWorked: days.size,
  };
}
