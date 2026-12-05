import { fireEvent, render, screen } from '@testing-library/react-native';

import { QuantityStepper } from './QuantityStepper';

describe('QuantityStepper', () => {
  it('increments and decrements through accessible buttons', () => {
    const onChange = jest.fn();
    render(<QuantityStepper value={2} max={5} onChange={onChange} itemName="Yaba Runner" />);

    fireEvent.press(screen.getByLabelText('Increase quantity of Yaba Runner'));
    expect(onChange).toHaveBeenLastCalledWith(3);

    fireEvent.press(screen.getByLabelText('Decrease quantity of Yaba Runner'));
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it('turns the minus button into "remove" at a quantity of one', () => {
    const onChange = jest.fn();
    render(<QuantityStepper value={1} max={5} onChange={onChange} itemName="Yaba Runner" />);
    fireEvent.press(screen.getByLabelText('Remove Yaba Runner'));
    expect(onChange).toHaveBeenCalledWith(0);
  });

  it('disables increment at the stock limit', () => {
    const onChange = jest.fn();
    render(<QuantityStepper value={5} max={5} onChange={onChange} itemName="Yaba Runner" />);
    const plus = screen.getByLabelText('Increase quantity of Yaba Runner');
    expect(plus).toBeDisabled();
    fireEvent.press(plus);
    expect(onChange).not.toHaveBeenCalled();
  });
});
