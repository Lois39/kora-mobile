import { useEffect, useState } from 'react';

import { useAppStore } from './app-store';
import { useCartStore } from './cart-store';
import { useOrdersStore } from './orders-store';
import { useProfileStore } from './profile-store';
import { useWishlistStore } from './wishlist-store';

const persistedStores = [useAppStore, useCartStore, useWishlistStore, useOrdersStore, useProfileStore];

const allHydrated = () => persistedStores.every((store) => store.persist.hasHydrated());

/** True once every persisted store has rehydrated from storage. */
export function useStoresHydrated(): boolean {
  const [hydrated, setHydrated] = useState(allHydrated);

  useEffect(() => {
    if (hydrated) return;
    const unsubscribers = persistedStores.map((store) =>
      store.persist.onFinishHydration(() => {
        if (allHydrated()) setHydrated(true);
      }),
    );
    // A store may have finished between the initial render and this effect.
    if (allHydrated()) setHydrated(true);
    return () => unsubscribers.forEach((unsub) => unsub());
  }, [hydrated]);

  return hydrated;
}
