/**
 * Period aggregation for charts and reports. Weeks start on Monday.
 */
import type { DateRange } from './commission';
import { addDays, daysInMonth, diffInDays, monthKey } from './dates';
import type { BusinessDate, WashEntry } from './models';

export type Granularity = 'day' | 'week' | 'month';

export interface PeriodTotals {
  cars: number;
  revenue: number;
  cash: number;
  mpesa: number;
}

export interface PeriodBucket extends PeriodTotals {
  key: string;
  start: BusinessDate;
  end: BusinessDate;
}

type ReportEntry = Pick<WashEntry, 'date' | 'amount' | 'paymentMethod' | 'status'>;

/** 0 = Monday ... 6 = Sunday */
export function dayOfWeek(date: BusinessDate): number {
  return (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
}

export function bucketStart(date: BusinessDate, g: Granularity): BusinessDate {
  if (g === 'day') return date;
  if (g === 'week') return addDays(date, -dayOfWeek(date));
  return `${monthKey(date)}-01`;
}

export function bucketEnd(start: BusinessDate, g: Granularity): BusinessDate {
  if (g === 'day') return start;
  if (g === 'week') return addDays(start, 6);
  return `${monthKey(start)}-${String(daysInMonth(start)).padStart(2, '0')}`;
}

export function inRange(date: BusinessDate, range: DateRange): boolean {
  return date >= range.from && date <= range.to;
}

export function totals(entries: readonly ReportEntry[]): PeriodTotals {
  const t: PeriodTotals = { cars: 0, revenue: 0, cash: 0, mpesa: 0 };
  for (const e of entries) {
    if (e.status === 'voided') continue;
    t.cars++;
    t.revenue += e.amount;
    if (e.paymentMethod === 'cash') t.cash += e.amount;
    else t.mpesa += e.amount;
  }
  return t;
}

/** Buckets covering `range`, including empty ones, in date order. */
export function aggregateByPeriod(entries: readonly ReportEntry[], g: Granularity, range: DateRange): PeriodBucket[] {
  const buckets = new Map<string, PeriodBucket>();
  let cursor = bucketStart(range.from, g);
  while (cursor <= range.to) {
    buckets.set(cursor, { key: cursor, start: cursor, end: bucketEnd(cursor, g), cars: 0, revenue: 0, cash: 0, mpesa: 0 });
    cursor = addDays(bucketEnd(cursor, g), 1);
  }
  for (const e of entries) {
    if (e.status === 'voided' || !inRange(e.date, range)) continue;
    const b = buckets.get(bucketStart(e.date, g));
    if (!b) continue;
    b.cars++;
    b.revenue += e.amount;
    if (e.paymentMethod === 'cash') b.cash += e.amount;
    else b.mpesa += e.amount;
  }
  return [...buckets.values()];
}

/** The same-length range immediately before `range` (for "vs previous period"). */
export function previousRange(range: DateRange): DateRange {
  const len = diffInDays(range.from, range.to) + 1;
  return { from: addDays(range.from, -len), to: addDays(range.from, -1) };
}
