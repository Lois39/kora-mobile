import { formatNaira, naira } from './money';

describe('money', () => {
  it('converts naira to integer kobo', () => {
    expect(naira(68500)).toBe(6_850_000);
    expect(naira(0.1 + 0.2)).toBe(30);
  });

  it('formats whole naira without decimals', () => {
    expect(formatNaira(6_850_000)).toBe('₦68,500');
  });

  it('shows kobo when present', () => {
    expect(formatNaira(123_450)).toBe('₦1,234.50');
  });

  it('rejects non-integer kobo to catch float leaks early', () => {
    expect(() => formatNaira(10.5)).toThrow(TypeError);
  });
});
