import { render, screen } from '@testing-library/react-native';

import { Price } from './Price';

describe('Price', () => {
  it('formats kobo as naira', () => {
    render(<Price kobo={6_850_000} />);
    expect(screen.getByText('₦68,500')).toBeOnTheScreen();
  });

  it('shows the original price and a spoken summary when reduced', () => {
    render(<Price kobo={4_950_000} compareAtKobo={6_200_000} />);
    expect(screen.getByText('₦62,000')).toBeOnTheScreen();
    expect(screen.getByLabelText('₦49,500, reduced from ₦62,000')).toBeOnTheScreen();
  });
});
