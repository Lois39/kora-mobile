import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from './storage';

interface WishlistState {
  /** Product ids, most recently saved first. */
  ids: string[];
  toggle: (productId: string) => void;
  remove: (productId: string) => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (productId) =>
        set((s) => ({
          ids: s.ids.includes(productId) ? s.ids.filter((id) => id !== productId) : [productId, ...s.ids],
        })),
      remove: (productId) => set((s) => ({ ids: s.ids.filter((id) => id !== productId) })),
    }),
    { name: 'kora.wishlist.v2', storage: persistStorage, version: 1 },
  ),
);

export const useIsWishlisted = (productId: string) => useWishlistStore((s) => s.ids.includes(productId));
