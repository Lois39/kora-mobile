import type { OrderStatus } from '@/data/types';

export const ORDER_STEPS: { status: OrderStatus; label: string; description: string }[] = [
  { status: 'placed', label: 'Order placed', description: 'We have received your order.' },
  { status: 'confirmed', label: 'Confirmed', description: 'Our studio team is packing your pieces.' },
  { status: 'dispatched', label: 'On its way', description: 'Handed to our delivery partner.' },
  { status: 'delivered', label: 'Delivered', description: 'Enjoy, and tag us @kora.' },
];

/**
 * There is no fulfilment backend, so status is simulated from the time
 * elapsed since the order was placed. Minutes stand in for days so the
 * timeline visibly moves during a demo session.
 */
const MINUTES_TO_REACH: Record<OrderStatus, number> = {
  placed: 0,
  confirmed: 1,
  dispatched: 10,
  delivered: 60 * 24,
};

export function orderStatusAt(placedAt: string, now: Date = new Date()): OrderStatus {
  const elapsedMin = (now.getTime() - new Date(placedAt).getTime()) / 60000;
  let current: OrderStatus = 'placed';
  for (const step of ORDER_STEPS) {
    if (elapsedMin >= MINUTES_TO_REACH[step.status]) current = step.status;
  }
  return current;
}

export function stepIndex(status: OrderStatus): number {
  return ORDER_STEPS.findIndex((s) => s.status === status);
}
