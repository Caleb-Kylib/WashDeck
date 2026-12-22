/**
 * Display formatting. Money comes from core so the same rules apply in tests,
 * exports and the UI. Localised date names use Intl with the Nairobi timezone
 * because date-fns ships no Kiswahili locale; date-fns is used for date
 * arithmetic in feature code.
 */
import { NAIROBI_TZ } from '@/core/dates';
import type { BusinessDate, Language } from '@/core/models';

export { formatMoney, parseKes } from '@/core/money';
export { formatPlate } from '@/core/plate';
export { formatKenyanPhone, maskKenyanPhone } from '@/core/phone';

const localeFor = (lang: Language) => (lang === 'sw' ? 'sw-KE' : 'en-KE');

const cache = new Map<string, Intl.DateTimeFormat>();
function dtf(lang: Language, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${lang}|${JSON.stringify(options)}`;
  let f = cache.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat(localeFor(lang), { timeZone: NAIROBI_TZ, ...options });
    cache.set(key, f);
  }
  return f;
}

/** A business date ("2026-12-18") as noon Nairobi time, so it never shifts a day. */
const businessDateToDate = (d: BusinessDate) => new Date(`${d}T12:00:00+03:00`);

/** "Fri, 18 Dec 2026" / "Ijumaa, 18 Des 2026" */
export function formatBusinessDate(date: BusinessDate, lang: Language, style: 'short' | 'long' = 'short'): string {
  return dtf(
    lang,
    style === 'long'
      ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
      : { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' },
  ).format(businessDateToDate(date));
}

/** "09:30" */
export function formatTime(iso: string, lang: Language): string {
  return dtf(lang, { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso));
}

/** "18 Dec, 09:30" */
export function formatDateTime(iso: string, lang: Language): string {
  return dtf(lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).format(
    new Date(iso),
  );
}

export function formatNumber(n: number, lang: Language): string {
  return new Intl.NumberFormat(localeFor(lang)).format(n);
}

export function formatPercent(n: number, lang: Language, signed = false): string {
  return new Intl.NumberFormat(localeFor(lang), {
    style: 'percent',
    maximumFractionDigits: 1,
    signDisplay: signed ? 'exceptZero' : 'auto',
  }).format(n / 100);
}
