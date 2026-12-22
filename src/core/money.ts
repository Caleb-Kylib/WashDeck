/**
 * Money helpers. All amounts are integer Kenyan shillings (KES). There are
 * no cents in this app: M-Pesa and car wash prices are whole shillings.
 */

export class MoneyError extends Error {
  override name = 'MoneyError';
}

export function isKes(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value);
}

/** Throws if `value` is not a safe integer. Use at module boundaries. */
export function assertKes(value: unknown, label = 'amount'): asserts value is number {
  if (!isKes(value)) {
    throw new MoneyError(`${label} must be an integer KES amount, got ${String(value)}`);
  }
}

/** Sums integer amounts. Throws on non-integers so float bugs surface early. */
export function sumKes(values: readonly number[]): number {
  let total = 0;
  for (const v of values) {
    assertKes(v);
    total += v;
  }
  return total;
}

function groupThousands(n: number): string {
  // Manual grouping keeps output identical across browsers and locales.
  const digits = String(Math.abs(n));
  let out = '';
  for (let i = 0; i < digits.length; i++) {
    const fromEnd = digits.length - i;
    out += digits[i];
    if (fromEnd > 1 && fromEnd % 3 === 1) out += ',';
  }
  return out;
}

export interface FormatMoneyOptions {
  /** Prefix with "KES " (default true). */
  currency?: boolean;
  /** "always" shows "+" for positive values, useful for variances. */
  signDisplay?: 'auto' | 'always';
}

/**
 * formatMoney(12500) -> "KES 12,500"
 * formatMoney(-1200) -> "-KES 1,200"
 * formatMoney(300, { signDisplay: 'always' }) -> "+KES 300"
 */
export function formatMoney(amount: number, options: FormatMoneyOptions = {}): string {
  const { currency = true, signDisplay = 'auto' } = options;
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : signDisplay === 'always' && rounded > 0 ? '+' : '';
  const body = groupThousands(rounded);
  return `${sign}${currency ? 'KES ' : ''}${body}`;
}

/**
 * Parses user or CSV input into integer KES.
 * Accepts "1500", "1,500", "KES 1,500", "Ksh1,500.00", "-200".
 * Fractions are rounded half away from zero. Returns null when unparseable.
 */
export function parseKes(input: string | number | null | undefined): number | null {
  if (input === null || input === undefined) return null;
  if (typeof input === 'number') return Number.isFinite(input) ? roundHalfAwayFromZero(input) : null;
  const cleaned = input
    .trim()
    .replace(/^(kes|ksh|kshs|sh)\.?\s*/i, '')
    .replace(/[,\s]/g, '');
  if (cleaned === '' || !/^[-+]?\d+(\.\d+)?$/.test(cleaned)) return null;
  return roundHalfAwayFromZero(Number(cleaned));
}

function roundHalfAwayFromZero(n: number): number {
  const r = Math.sign(n) * Math.round(Math.abs(n));
  return r === 0 ? 0 : r; // avoid -0
}

/**
 * percent of an integer amount, rounded to the nearest shilling.
 * Percent may have up to 2 decimals; it is converted to basis points first so
 * the multiplication stays in integers.
 */
export function percentOf(amount: number, percent: number): number {
  assertKes(amount);
  const bps = Math.round(percent * 100);
  return roundHalfAwayFromZero((amount * bps) / 10_000);
}

/**
 * Relative change for KPI cards ("+12.5% vs yesterday").
 * Returns null when there is no baseline to compare against.
 */
export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return Math.round(((current - previous) / Math.abs(previous)) * 1000) / 10;
}
