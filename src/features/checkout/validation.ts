/**
 * Form validation for checkout. Pure functions returning a map of field
 * errors, so the same rules can be unit-tested and reused by any form UI.
 */
import { US_STATES } from '@/data/delivery';
import type { Address } from '@/data/types';

export type FieldErrors<T> = Partial<Record<keyof T, string>>;

export type AddressInput = Omit<Address, 'id'>;

/** US phone numbers: (212) 555-0142, 212-555-0142 or +1 212 555 0142. */
export function isValidUSPhone(raw: string): boolean {
  const digits = raw.replace(/[\s().-]/g, '');
  // Area codes and exchanges never start with 0 or 1.
  return /^(?:\+?1)?[2-9]\d{2}[2-9]\d{6}$/.test(digits);
}

/** Five-digit ZIP or ZIP+4. */
export function isValidZip(raw: string): boolean {
  return /^\d{5}(?:-\d{4})?$/.test(raw.trim());
}

export function validateAddress(input: AddressInput): FieldErrors<AddressInput> {
  const errors: FieldErrors<AddressInput> = {};
  if (input.fullName.trim().split(/\s+/).filter(Boolean).length < 2) {
    errors.fullName = 'Enter your first and last name.';
  }
  if (!isValidUSPhone(input.phone)) {
    errors.phone = 'Enter a US phone number, e.g. (212) 555-0142.';
  }
  if (input.street.trim().length < 5) errors.street = 'Enter your street address.';
  if (input.city.trim().length < 2) errors.city = 'Enter your city or town.';
  if (!(US_STATES as readonly string[]).includes(input.state)) errors.state = 'Choose a state.';
  if (!isValidZip(input.zip)) errors.zip = 'Enter a 5-digit ZIP code.';
  return errors;
}

export interface CardInput {
  name: string;
  number: string;
  expiry: string;
  cvc: string;
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

/** Luhn checksum used by every major card scheme. */
export function passesLuhn(cardNumber: string): boolean {
  const digits = digitsOnly(cardNumber);
  if (digits.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

export function cardBrand(cardNumber: string): string {
  const d = digitsOnly(cardNumber);
  if (/^4/.test(d)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(d)) return 'Mastercard';
  if (/^3[47]/.test(d)) return 'Amex';
  return 'Card';
}

/** Formats as the user types: "4242424242424242" -> "4242 4242 4242 4242". */
export function formatCardNumber(value: string): string {
  return digitsOnly(value).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ');
}

/** Formats as the user types: "1228" -> "12/28". */
export function formatExpiry(value: string): string {
  const d = digitsOnly(value).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function isExpiryValid(expiry: string, now: Date = new Date()): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry);
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  // Cards are valid until the last day of the expiry month.
  const endOfMonth = new Date(year, month, 1);
  return endOfMonth > now;
}

export function validateCard(input: CardInput, now: Date = new Date()): FieldErrors<CardInput> {
  const errors: FieldErrors<CardInput> = {};
  if (input.name.trim().length < 3) errors.name = 'Enter the name on the card.';
  if (!passesLuhn(input.number)) errors.number = 'Enter a valid card number.';
  if (!isExpiryValid(input.expiry, now)) errors.expiry = 'Enter a future date as MM/YY.';
  if (!/^\d{3,4}$/.test(input.cvc)) errors.cvc = '3 or 4 digits.';
  return errors;
}

export function hasErrors<T>(errors: FieldErrors<T>): boolean {
  return Object.values(errors).some(Boolean);
}

/** Interest-free instalments are offered on orders up to this amount. */
export const PAY_LATER_LIMIT_CENTS = 2_500 * 100;

export function isPayLaterAvailable(totalCents: number): boolean {
  return totalCents <= PAY_LATER_LIMIT_CENTS;
}
