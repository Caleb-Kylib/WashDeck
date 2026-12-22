/**
 * Kenyan number plates. Stored in display form ("KDA 123X") and compared in
 * normalised form ("KDA123X").
 *
 * Common formats:
 *   private/commercial  KDA 123X  (3 letters, 3 digits, 1 letter)
 *   older               KAA 123   (no suffix letter)
 *   motorcycles         KMDA 123X (4 letters)
 *   government          GK 123A   (2 letters)
 */

const PLATE = /^([A-Z]{2,4})(\d{1,4})([A-Z]?)$/;

/** Uppercase, letters and digits only. "kda-123 x" -> "KDA123X". */
export function normalizePlate(input: string | null | undefined): string {
  return (input ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** "kda123x" -> "KDA 123X". Returns the normalised value if the shape is unfamiliar. */
export function formatPlate(input: string | null | undefined): string {
  const n = normalizePlate(input);
  const m = PLATE.exec(n);
  if (!m) return n;
  return `${m[1]} ${m[2]}${m[3]}`;
}

/** Recognised Kenyan plate shape. Unrecognised plates are still allowed (warning, not block). */
export function isLikelyKenyanPlate(input: string | null | undefined): boolean {
  return PLATE.test(normalizePlate(input));
}

export function platesEqual(a: string | null | undefined, b: string | null | undefined): boolean {
  const na = normalizePlate(a);
  return na.length > 0 && na === normalizePlate(b);
}

/**
 * True when free text (e.g. a Paybill account reference "kda 123x wash")
 * contains the plate.
 */
export function referenceContainsPlate(reference: string | null | undefined, plate: string | null | undefined): boolean {
  const p = normalizePlate(plate);
  if (p.length < 4) return false;
  return normalizePlate(reference).includes(p);
}
