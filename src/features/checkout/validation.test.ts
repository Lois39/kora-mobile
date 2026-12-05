import {
  formatCardNumber,
  formatExpiry,
  isExpiryValid,
  isPayOnDeliveryAvailable,
  isValidNigerianPhone,
  passesLuhn,
  validateAddress,
  validateCard,
  cardBrand,
} from './validation';

describe('address validation', () => {
  const valid = {
    fullName: 'Adaeze Okafor',
    phone: '0803 123 4567',
    street: '12 Bourdillon Road',
    city: 'Ikoyi',
    state: 'Lagos',
  };

  it('accepts a complete address', () => {
    expect(validateAddress(valid)).toEqual({});
  });

  it('flags every missing field', () => {
    const errors = validateAddress({ fullName: 'Ada', phone: '123', street: '', city: '', state: '' });
    expect(Object.keys(errors).sort()).toEqual(['city', 'fullName', 'phone', 'state', 'street']);
  });

  it.each(['08031234567', '+2348031234567', '234 703 123 4567', '0905-123-4567'])('accepts phone %s', (phone) => {
    expect(isValidNigerianPhone(phone)).toBe(true);
  });

  it.each(['0603123456', '12345', '0803123456', '+44 7700 900123'])('rejects phone %s', (phone) => {
    expect(isValidNigerianPhone(phone)).toBe(false);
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

  it('detects common Nigerian card brands', () => {
    expect(cardBrand('4242')).toBe('Visa');
    expect(cardBrand('5399')).toBe('Mastercard');
    expect(cardBrand('5061')).toBe('Verve');
  });

  it('returns field errors for an invalid card', () => {
    const errors = validateCard({ name: '', number: '1234', expiry: '01/20', cvc: '1' }, now);
    expect(Object.keys(errors).sort()).toEqual(['cvc', 'expiry', 'name', 'number']);
  });

  it('accepts the demo test card', () => {
    expect(validateCard({ name: 'Ada Obi', number: '4242 4242 4242 4242', expiry: '12/28', cvc: '123' }, now)).toEqual({});
  });
});

describe('pay on delivery', () => {
  it('is capped at ₦250,000', () => {
    expect(isPayOnDeliveryAvailable(25_000_000)).toBe(true);
    expect(isPayOnDeliveryAvailable(25_000_001)).toBe(false);
  });
});
