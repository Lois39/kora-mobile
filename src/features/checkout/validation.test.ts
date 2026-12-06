import {
  formatCardNumber,
  formatExpiry,
  isExpiryValid,
  isPayLaterAvailable,
  isValidUSPhone,
  isValidZip,
  passesLuhn,
  validateAddress,
  validateCard,
  cardBrand,
} from './validation';

describe('address validation', () => {
  const valid = {
    fullName: 'Maya Chen',
    phone: '(212) 555-0142',
    street: '120 Mercer Street',
    city: 'New York',
    state: 'New York',
    zip: '10012',
  };

  it('accepts a complete address', () => {
    expect(validateAddress(valid)).toEqual({});
  });

  it('flags every missing field', () => {
    const errors = validateAddress({ fullName: 'Maya', phone: '123', street: '', city: '', state: 'Ontario', zip: '1001' });
    expect(Object.keys(errors).sort()).toEqual(['city', 'fullName', 'phone', 'state', 'street', 'zip']);
  });

  it.each(['(212) 555-0142', '212-555-0142', '+1 212 555 0142', '2125550142'])('accepts phone %s', (phone) => {
    expect(isValidUSPhone(phone)).toBe(true);
  });

  it.each(['(012) 555-0142', '12345', '212 555 014', '+44 7700 900123'])('rejects phone %s', (phone) => {
    expect(isValidUSPhone(phone)).toBe(false);
  });

  it.each([['10012', true], ['10012-3456', true], ['1001', false], ['ABCDE', false]])('ZIP %s is valid: %s', (zip, ok) => {
    expect(isValidZip(zip as string)).toBe(ok);
  });
});

describe('card validation', () => {
  const now = new Date('2026-12-05T12:00:00Z');

  it('runs the Luhn check', () => {
    expect(passesLuhn('4242 4242 4242 4242')).toBe(true);
    expect(passesLuhn('4242 4242 4242 4241')).toBe(false);
  });

  it('formats card numbers and expiry dates as the user types', () => {
    expect(formatCardNumber('4242424242424242')).toBe('4242 4242 4242 4242');
    expect(formatExpiry('1228')).toBe('12/28');
    expect(formatExpiry('1')).toBe('1');
  });

  it('treats a card as valid until the end of its expiry month', () => {
    expect(isExpiryValid('12/26', now)).toBe(true);
    expect(isExpiryValid('11/26', now)).toBe(false);
    expect(isExpiryValid('13/30', now)).toBe(false);
  });

  it('detects common card brands', () => {
    expect(cardBrand('4242')).toBe('Visa');
    expect(cardBrand('5399')).toBe('Mastercard');
    expect(cardBrand('3782')).toBe('Amex');
  });

  it('returns field errors for an invalid card', () => {
    const errors = validateCard({ name: '', number: '1234', expiry: '01/20', cvc: '1' }, now);
    expect(Object.keys(errors).sort()).toEqual(['cvc', 'expiry', 'name', 'number']);
  });

  it('accepts the demo test card', () => {
    expect(validateCard({ name: 'Maya Chen', number: '4242 4242 4242 4242', expiry: '12/28', cvc: '123' }, now)).toEqual({});
  });
});

describe('pay in 4', () => {
  it('is capped at $2,500', () => {
    expect(isPayLaterAvailable(250_000)).toBe(true);
    expect(isPayLaterAvailable(250_001)).toBe(false);
  });
});
