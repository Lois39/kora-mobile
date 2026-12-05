import { router } from 'expo-router';

import { Screen, ScreenTitle } from '@/components/Screen';
import { EmptyState } from '@/components/ui';
import { useProductsByIds } from '@/data/queries';
import { ProductGrid } from '@/features/catalogue/ProductGrid';
import { useWishlistStore } from '@/stores/wishlist-store';

export default function WishlistScreen() {
  const ids = useWishlistStore((s) => s.ids);
  const { data, isLoading, error, refetch, isRefetching } = useProductsByIds(ids);

  // Keep the order the user saved things in, and drop anything just un-saved
  // without waiting for the refetch.
  const products = data && ids.flatMap((id) => data.filter((p) => p.id === id));

  return (
    <Screen>
      <ScreenTitle
        title="Wishlist"
        subtitle={ids.length ? `${ids.length} saved ${ids.length === 1 ? 'piece' : 'pieces'}` : undefined}
      />
      {ids.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="Nothing saved yet"
          body="Tap the heart on any piece to keep it here for later."
          actionLabel="Explore new in"
          onAction={() => router.push({ pathname: '/shop', params: { sort: 'newest' } })}
        />
      ) : (
        <ProductGrid
          products={products}
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
          isRefetching={isRefetching}
          empty={<EmptyState icon="heart-outline" title="Nothing saved yet" />}
        />
      )}
    </Screen>
  );
}
