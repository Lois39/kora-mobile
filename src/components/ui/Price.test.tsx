import { render, screen } from '@testing-library/react-native';

import { Price } from './Price';

describe('Price', () => {
  it('formats cents as dollars', () => {
    render(<Price cents={68_500} />);
    expect(screen.getByText('$685')).toBeOnTheScreen();
  });

  it('shows the original price and a spoken summary when reduced', () => {
    render(<Price cents={49_500} compareAtCents={62_000} />);
    expect(screen.getByText('$620')).toBeOnTheScreen();
    expect(screen.getByLabelText('$495, reduced from $620')).toBeOnTheScreen();
  });
});
