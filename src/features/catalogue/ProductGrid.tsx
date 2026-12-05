import type { ReactElement } from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View } from 'react-native';

import { ErrorState } from '@/components/ui';
import type { Product } from '@/data/types';
import { spacing } from '@/theme';

import { ProductCard, ProductCardSkeleton } from './ProductCard';

const COLUMNS = 2;
const GAP = spacing.md;

interface ProductGridProps {
  products?: Product[];
  isLoading: boolean;
  error?: unknown;
  onRetry: () => void;
  isRefetching?: boolean;
  header?: ReactElement;
  empty: ReactElement;
}

export function useGridCardWidth() {
  const { width } = useWindowDimensions();
  return Math.floor((width - spacing.xl * 2 - GAP * (COLUMNS - 1)) / COLUMNS);
}

/** Two-column product grid with skeleton, error and empty states built in. */
export function ProductGrid({ products, isLoading, error, onRetry, isRefetching, header, empty }: ProductGridProps) {
  const cardWidth = useGridCardWidth();

  if (error && !products) {
    return (
      <View style={styles.flex}>
        {header}
        <ErrorState error={error} onRetry={onRetry} retrying={isRefetching} />
      </View>
    );
  }

  return (
    <FlatList
      data={isLoading ? undefined : products}
      keyExtractor={(p) => p.id}
      numColumns={COLUMNS}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      keyboardDismissMode="on-drag"
      renderItem={({ item }) => <ProductCard product={item} width={cardWidth} />}
      ListEmptyComponent={
        isLoading ? (
          <View style={[styles.row, styles.skeletons]}>
            {[0, 1, 2, 3].map((i) => (
              <ProductCardSkeleton key={i} width={cardWidth} />
            ))}
          </View>
        ) : (
          empty
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingBottom: spacing.xxxl, gap: spacing.xl, flexGrow: 1 },
  row: { gap: GAP, paddingHorizontal: spacing.xl },
  skeletons: { flexWrap: 'wrap', rowGap: spacing.xl },
});
