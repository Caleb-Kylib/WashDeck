/**
 * Date helpers for the Africa/Nairobi business day.
 *
 * Kenya (EAT) is UTC+03:00 all year with no daylight saving, so we can store
 * timestamps with a fixed "+03:00" offset and derive business dates without a
 * timezone database. Business dates are plain "yyyy-MM-dd" strings and all
 * calendar arithmetic on them is done in UTC to avoid host-timezone bugs.
 */
import type { BusinessDate, IsoDateTime } from './models';

export const NAIROBI_TZ = 'Africa/Nairobi';
export const NAIROBI_OFFSET = '+03:00';
const OFFSET_MS = 3 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const pad = (n: number, len = 2) => String(n).padStart(len, '0');

function toDate(value: Date | string | number): Date {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) throw new RangeError(`Invalid date: ${String(value)}`);
  return d;
}

/** "2026-12-18T09:30:00.000+03:00" for the given instant. */
export function toNairobiIso(value: Date | string | number = new Date()): IsoDateTime {
  const shifted = new Date(toDate(value).getTime() + OFFSET_MS);
  return shifted.toISOString().replace('Z', NAIROBI_OFFSET);
}

/** Current instant as a Nairobi ISO timestamp. */
export function nowIso(): IsoDateTime {
  return toNairobiIso(new Date());
}

/** The Nairobi calendar date of an instant, e.g. 23:30 UTC on 17 Dec -> "2026-12-18". */
export function toBusinessDate(value: Date | string | number = new Date()): BusinessDate {
  return toNairobiIso(value).slice(0, 10);
}

/** "HH:mm" in Nairobi time. */
export function toNairobiTime(value: Date | string | number): string {
  return toNairobiIso(value).slice(11, 16);
}

/** Combines a business date and "HH:mm" into a Nairobi ISO timestamp. */
export function combineDateTime(date: BusinessDate, time: string): IsoDateTime {
  return `${date}T${time}:00.000${NAIROBI_OFFSET}`;
}

export function isBusinessDate(value: string): value is BusinessDate {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

function businessDateToUtcMs(date: BusinessDate): number {
  if (!isBusinessDate(date)) throw new RangeError(`Invalid business date: ${date}`);
  return Date.parse(`${date}T00:00:00Z`);
}

function utcMsToBusinessDate(ms: number): BusinessDate {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function addDays(date: BusinessDate, days: number): BusinessDate {
  return utcMsToBusinessDate(businessDateToUtcMs(date) + days * DAY_MS);
}

/** Whole days from `from` to `to` (to - from). */
export function diffInDays(from: BusinessDate, to: BusinessDate): number {
  return Math.round((businessDateToUtcMs(to) - businessDateToUtcMs(from)) / DAY_MS);
}

/** Every business date from `from` to `to`, inclusive. Empty if to < from. */
export function eachDay(from: BusinessDate, to: BusinessDate): BusinessDate[] {
  const days: BusinessDate[] = [];
  const n = diffInDays(from, to);
  for (let i = 0; i <= n; i++) days.push(addDays(from, i));
  return days;
}

export function daysInMonth(date: BusinessDate): number {
  const [y, m] = date.split('-').map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** "2026-12" */
export function monthKey(date: BusinessDate): string {
  return date.slice(0, 7);
}

export function startOfMonth(date: BusinessDate): BusinessDate {
  return `${monthKey(date)}-01`;
}

/** Signed minutes from a to b. */
export function minutesBetween(a: IsoDateTime, b: IsoDateTime): number {
  return (Date.parse(b) - Date.parse(a)) / 60_000;
}

export function minDate(dates: readonly BusinessDate[]): BusinessDate | null {
  return dates.length === 0 ? null : dates.reduce((m, d) => (d < m ? d : m));
}

export function maxDate(dates: readonly BusinessDate[]): BusinessDate | null {
  return dates.length === 0 ? null : dates.reduce((m, d) => (d > m ? d : m));
}
