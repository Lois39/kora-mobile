import { create } from 'zustand';

import type { Address, DeliveryMethodId } from '@/data/types';

/**
 * In-progress checkout. Deliberately not persisted: an abandoned checkout
 * should start fresh, while the bag itself survives restarts.
 */
interface CheckoutState {
  address?: Address;
  deliveryMethodId: DeliveryMethodId;
  setAddress: (address: Address) => void;
  setDeliveryMethod: (id: DeliveryMethodId) => void;
  reset: () => void;
}

export const useCheckoutStore = create<CheckoutState>()((set) => ({
  address: undefined,
  deliveryMethodId: 'standard',
  setAddress: (address) => set({ address }),
  setDeliveryMethod: (deliveryMethodId) => set({ deliveryMethodId }),
  reset: () => set({ address: undefined, deliveryMethodId: 'standard' }),
}));
