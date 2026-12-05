/**
 * Money is stored everywhere as an integer number of kobo (1 NGN = 100 kobo).
 * Integers avoid floating-point drift when summing cart lines; formatting
 * happens only at the UI edge via `formatNaira`.
 */
export type Kobo = number;

export const KOBO_PER_NAIRA = 100;

/** Convert a whole-naira amount (as written in the catalogue) to kobo. */
export function naira(amount: number): Kobo {
  return Math.round(amount * KOBO_PER_NAIRA);
}

const wholeNaira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const exactNaira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format kobo as naira. Whole-naira amounts drop the decimals (₦68,500);
 * anything with kobo shows them (₦1,234.50).
 */
export function formatNaira(kobo: Kobo): string {
  if (!Number.isInteger(kobo)) {
    throw new TypeError(`formatNaira expects integer kobo, received ${kobo}`);
  }
  const value = kobo / KOBO_PER_NAIRA;
  return kobo % KOBO_PER_NAIRA === 0 ? wholeNaira.format(value) : exactNaira.format(value);
}
