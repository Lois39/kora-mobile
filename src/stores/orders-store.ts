import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Address, DeliveryMethodId, PaymentDetails } from '@/data/types';
import type { CartLine, CartTotals } from '@/features/cart/cart';

import { persistStorage } from './storage';

export interface Order {
  id: string;
  placedAt: string;
  lines: CartLine[];
  totals: CartTotals;
  address: Address;
  deliveryMethodId: DeliveryMethodId;
  payment: PaymentDetails;
}

interface OrdersState {
  orders: Order[];
  addOrder: (order: Order) => void;
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [],
      addOrder: (order) => set((s) => ({ orders: [order, ...s.orders] })),
    }),
    { name: 'kora.orders.v2', storage: persistStorage, version: 1 },
  ),
);

export const useOrder = (id: string) => useOrdersStore((s) => s.orders.find((o) => o.id === id));
