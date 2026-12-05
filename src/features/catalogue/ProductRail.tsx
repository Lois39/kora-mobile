import type { Href } from 'expo-router';
import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { ErrorState, Text } from '@/components/ui';
import type { Product } from '@/data/types';
import { colors, spacing } from '@/theme';

import { ProductCard, ProductCardSkeleton } from './ProductCard';

const CARD_WIDTH = 156;

interface ProductRailProps {
  title: string;
  subtitle?: string;
  seeAllHref?: Href;
  products?: Product[];
  isLoading: boolean;
  error?: unknown;
  onRetry: () => void;
}

/** Horizontal, titled list of product cards with its own loading and error states. */
export function ProductRail({ title, subtitle, seeAllHref, products, isLoading, error, onRetry }: ProductRailProps) {
  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text variant="heading" accessibilityRole="header">
            {title}
          </Text>
          {subtitle && (
            <Text variant="small" color="textMuted">
              {subtitle}
            </Text>
          )}
        </View>
        {seeAllHref && (
          <Link href={seeAllHref} asChild>
            <Pressable accessibilityRole="link" accessibilityLabel={`See all ${title}`} hitSlop={12}>
              <Text variant="smallMedium" style={styles.seeAll}>
                See all
              </Text>
            </Pressable>
          </Link>
        )}
      </View>
      {error && !products ? (
        <View style={styles.error}>
          <ErrorState error={error} onRetry={onRetry} />
        </View>
      ) : (
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={isLoading ? undefined : products}
          keyExtractor={(p) => p.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => <ProductCard product={item} width={CARD_WIDTH} />}
          ListEmptyComponent={
            isLoading ? (
              <View style={styles.skeletons}>
                {[0, 1, 2].map((i) => (
                  <ProductCardSkeleton key={i} width={CARD_WIDTH} />
                ))}
              </View>
            ) : null
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  header: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: spacing.xl },
  seeAll: { textDecorationLine: 'underline', color: colors.text },
  list: { paddingHorizontal: spacing.xl, gap: spacing.md },
  skeletons: { flexDirection: 'row', gap: spacing.md },
  error: { height: 280 },
});
