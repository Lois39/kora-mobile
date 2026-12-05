import { router } from 'expo-router';
import type { ReactNode } from 'react';

import { EmptyState } from '@/components/ui';
import { useCartStore } from '@/stores/cart-store';

/** Checkout steps only make sense with something in the bag. */
export function CheckoutGuard({ children }: { children: ReactNode }) {
  const isEmpty = useCartStore((s) => s.lines.length === 0);
  if (isEmpty) {
    return (
      <EmptyState
        icon="bag-outline"
        title="Your bag is empty"
        body="Add something to your bag before checking out."
        actionLabel="Back to shopping"
        onAction={() => router.replace('/')}
      />
    );
  }
  return <>{children}</>;
}
