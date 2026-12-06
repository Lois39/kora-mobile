import { formatPrice, usd } from './money';

describe('money', () => {
  it('converts dollars to integer cents', () => {
    expect(usd(685)).toBe(68_500);
    expect(usd(0.1 + 0.2)).toBe(30);
  });

  it('formats whole dollars without decimals', () => {
    expect(formatPrice(68_500)).toBe('$685');
    expect(formatPrice(145_000)).toBe('$1,450');
  });

  it('shows cents when present', () => {
    expect(formatPrice(123_450)).toBe('$1,234.50');
  });

  it('rejects non-integer cents to catch float leaks early', () => {
    expect(() => formatPrice(10.5)).toThrow(TypeError);
  });
});
