import { usd } from '@/lib/money';

import type { DeliveryMethod, DeliveryMethodId } from './types';

/** Standard delivery is free once the bag subtotal reaches this amount. */
export const FREE_DELIVERY_THRESHOLD_CENTS = usd(500);

export const deliveryMethods: DeliveryMethod[] = [
  {
    id: 'standard',
    label: 'Standard shipping',
    eta: '3–5 business days, anywhere in the US',
    feeCents: usd(8),
    freeAboveThreshold: true,
  },
  {
    id: 'express',
    label: 'Express shipping',
    eta: 'Next business day, New York only',
    feeCents: usd(25),
    freeAboveThreshold: false,
    states: ['New York'],
  },
  {
    id: 'pickup',
    label: 'Pick up at Kora Studio',
    eta: 'Ready in 24 hours · 120 Mercer Street, SoHo',
    feeCents: 0,
    freeAboveThreshold: false,
    states: ['New York'],
  },
];

export function getDeliveryMethod(id: DeliveryMethodId): DeliveryMethod {
  const method = deliveryMethods.find((m) => m.id === id);
  if (!method) throw new Error(`Unknown delivery method: ${id}`);
  return method;
}

export function isMethodAvailable(method: DeliveryMethod, state: string | undefined): boolean {
  return !method.states || (!!state && method.states.includes(state));
}

/** The 50 states plus Washington, D.C. */
export const US_STATES = [
  'Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware',
  'District of Columbia', 'Florida', 'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas',
  'Kentucky', 'Louisiana', 'Maine', 'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi',
  'Missouri', 'Montana', 'Nebraska', 'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York',
  'North Carolina', 'North Dakota', 'Ohio', 'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island',
  'South Carolina', 'South Dakota', 'Tennessee', 'Texas', 'Utah', 'Vermont', 'Virginia', 'Washington',
  'West Virginia', 'Wisconsin', 'Wyoming',
] as const;
