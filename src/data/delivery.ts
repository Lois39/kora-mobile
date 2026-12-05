import { naira } from '@/lib/money';

import type { DeliveryMethod, DeliveryMethodId } from './types';

/** Standard delivery is free once the bag subtotal reaches this amount. */
export const FREE_DELIVERY_THRESHOLD_KOBO = naira(150000);

export const deliveryMethods: DeliveryMethod[] = [
  {
    id: 'standard',
    label: 'Standard delivery',
    eta: '3–5 working days, nationwide',
    feeKobo: naira(3500),
    freeAboveThreshold: true,
  },
  {
    id: 'express',
    label: 'Express delivery',
    eta: 'Next working day, Lagos only',
    feeKobo: naira(7500),
    freeAboveThreshold: false,
    states: ['Lagos'],
  },
  {
    id: 'pickup',
    label: 'Pick up at Kora Studio',
    eta: 'Ready in 24 hours · 14 Admiralty Way, Lekki',
    feeKobo: 0,
    freeAboveThreshold: false,
    states: ['Lagos'],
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

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River',
  'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT (Abuja)', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano',
  'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo',
  'Plateau', 'Rivers', 'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
] as const;
