/**
 * Kenyan mobile numbers. Canonical form is the MSISDN without "+":
 * "254712345678". Safaricom/Airtel/Telkom mobiles start with 7 or 1.
 */

const MSISDN = /^254[17]\d{8}$/;

/**
 * Accepts "0712 345 678", "712345678", "+254 712-345-678", "254712345678".
 * Returns "254712345678" or null when the input is not a Kenyan mobile.
 */
export function normalizeKenyanPhone(input: string | null | undefined): string | null {
  if (!input) return null;
  let digits = input.replace(/[^\d]/g, '');
  if (digits.startsWith('254')) {
    // already international
  } else if (digits.startsWith('0') && digits.length === 10) {
    digits = `254${digits.slice(1)}`;
  } else if (digits.length === 9) {
    digits = `254${digits}`;
  }
  return MSISDN.test(digits) ? digits : null;
}

export function isKenyanPhone(input: string | null | undefined): boolean {
  return normalizeKenyanPhone(input) !== null;
}

/** "254712345678" -> "+254 712 345 678". Leaves unrecognised input unchanged. */
export function formatKenyanPhone(input: string | null | undefined): string {
  const n = normalizeKenyanPhone(input);
  if (!n) return input ?? '';
  return `+254 ${n.slice(3, 6)} ${n.slice(6, 9)} ${n.slice(9)}`;
}

/** "254712345678" -> "+254 7** *** 678" for privacy in lists. */
export function maskKenyanPhone(input: string | null | undefined): string {
  const n = normalizeKenyanPhone(input);
  if (!n) return input ?? '';
  return `+254 ${n[3]}** *** ${n.slice(9)}`;
}

/**
 * Compares a phone from an M-Pesa statement, which is often masked
 * ("2547****5678", "0712***678"), with a full number. Every visible digit
 * must match position by position.
 */
export function phonesMatch(statementPhone: string | null | undefined, fullPhone: string | null | undefined): boolean {
  const full = normalizeKenyanPhone(fullPhone);
  if (!statementPhone || !full) return false;

  let masked = statementPhone.replace(/[^\d*]/g, '');
  if (masked.startsWith('0')) masked = `254${masked.slice(1)}`;
  else if (masked.length === 9) masked = `254${masked}`;

  if (!masked.includes('*')) return normalizeKenyanPhone(masked) === full;
  if (masked.length !== full.length) return false;

  let visible = 0;
  for (let i = 0; i < masked.length; i++) {
    const c = masked[i];
    if (c === '*') continue;
    if (c !== full[i]) return false;
    visible++;
  }
  // Require enough visible digits (beyond the 254 prefix) to be meaningful.
  return visible - 3 >= 4;
}
