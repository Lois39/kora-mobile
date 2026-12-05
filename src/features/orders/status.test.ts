import { orderStatusAt } from './status';

const placedAt = '2026-12-05T10:00:00.000Z';
const at = (minutes: number) => new Date(new Date(placedAt).getTime() + minutes * 60_000);

describe('orderStatusAt', () => {
  it.each([
    [0, 'placed'],
    [1, 'confirmed'],
    [9, 'confirmed'],
    [10, 'dispatched'],
    [60 * 24, 'delivered'],
  ])('after %i minutes is %s', (minutes, status) => {
    expect(orderStatusAt(placedAt, at(minutes))).toBe(status);
  });
});
