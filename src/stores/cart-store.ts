import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  addItem,
  removeItem,
  restoreItem,
  totals,
  updateQty,
  type CartLine,
  type NewCartLine,
} from '@/features/cart/cart';

import { persistStorage } from './storage';

interface CartState {
  lines: CartLine[];
  add: (item: NewCartLine, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  /** Removes a line and returns what is needed to undo it. */
  remove: (key: string) => { line: CartLine; index: number } | undefined;
  restore: (line: CartLine, index: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      add: (item, qty = 1) => set((s) => ({ lines: addItem(s.lines, item, qty) })),
      setQty: (key, qty) => set((s) => ({ lines: updateQty(s.lines, key, qty) })),
      remove: (key) => {
        const index = get().lines.findIndex((l) => l.key === key);
        if (index === -1) return undefined;
        const line = get().lines[index];
        set((s) => ({ lines: removeItem(s.lines, key) }));
        return { line, index };
      },
      restore: (line, index) => set((s) => ({ lines: restoreItem(s.lines, line, index) })),
      clear: () => set({ lines: [] }),
    }),
    { name: 'kora.cart.v2', storage: persistStorage, version: 1 },
  ),
);

export const useCartCount = () => useCartStore((s) => s.lines.reduce((n, l) => n + l.qty, 0));

export const useCartTotals = (deliveryMethodId?: Parameters<typeof totals>[1]) => {
  const lines = useCartStore((s) => s.lines);
  return totals(lines, deliveryMethodId);
};
