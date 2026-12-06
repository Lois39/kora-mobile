import { fireEvent, render, screen } from '@testing-library/react-native';

import { QuantityStepper } from './QuantityStepper';

describe('QuantityStepper', () => {
  it('increments and decrements through accessible buttons', () => {
    const onChange = jest.fn();
    render(<QuantityStepper value={2} max={5} onChange={onChange} itemName="Cage Runner" />);

    fireEvent.press(screen.getByLabelText('Increase quantity of Cage Runner'));
    expect(onChange).toHaveBeenLastCalledWith(3);

    fireEvent.press(screen.getByLabelText('Decrease quantity of Cage Runner'));
    expect(onChange).toHaveBeenLastCalledWith(1);
  });

  it('turns the minus button into "remove" at a quantity of one', () => {
    const onChange = jest.fn();
    render(<QuantityStepper value={1} max={5} onChange={onChange} itemName="Cage Runner" />);
    fireEvent.press(screen.getByLabelText('Remove Cage Runner'));
    expect(onChange).toHaveBeenCalledWith(0);
  });

  it('disables increment at the stock limit', () => {
    const onChange = jest.fn();
    render(<QuantityStepper value={5} max={5} onChange={onChange} itemName="Cage Runner" />);
    const plus = screen.getByLabelText('Increase quantity of Cage Runner');
    expect(plus).toBeDisabled();
    fireEvent.press(plus);
    expect(onChange).not.toHaveBeenCalled();
  });
});
