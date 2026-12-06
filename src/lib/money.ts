/**
 * Money is stored everywhere as an integer number of cents (1 USD = 100 cents).
 * Integers avoid floating-point drift when summing cart lines; formatting
 * happens only at the UI edge via `formatPrice`.
 */
export type Cents = number;

export const CENTS_PER_DOLLAR = 100;

/** Convert a dollar amount (as written in the catalogue) to cents. */
export function usd(amount: number): Cents {
  return Math.round(amount * CENTS_PER_DOLLAR);
}

const wholeDollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const exactDollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format cents as dollars. Whole-dollar amounts drop the decimals ($685);
 * anything with cents shows them ($1,234.50).
 */
export function formatPrice(cents: Cents): string {
  if (!Number.isInteger(cents)) {
    throw new TypeError(`formatPrice expects integer cents, received ${cents}`);
  }
  const value = cents / CENTS_PER_DOLLAR;
  return cents % CENTS_PER_DOLLAR === 0 ? wholeDollars.format(value) : exactDollars.format(value);
}
