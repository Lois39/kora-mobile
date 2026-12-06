import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Price, Skeleton, Text } from '@/components/ui';
import { imageSource } from '@/data/images';
import { isSoldOut } from '@/data/query';
import type { Product } from '@/data/types';
import { WishlistButton } from '@/features/wishlist/WishlistButton';
import { colors, radius, spacing } from '@/theme';

interface ProductCardProps {
  product: Product;
  width: number;
}

function badgeFor(product: Product): string | undefined {
  if (isSoldOut(product)) return 'Sold out';
  if (product.compareAtCents) return 'Sale';
  if (product.collections.includes('neo-2099')) return '2099';
  return undefined;
}

export function ProductCard({ product, width }: ProductCardProps) {
  const badge = badgeFor(product);
  return (
    <View style={{ width }}>
      <Link href={{ pathname: '/product/[id]', params: { id: product.id } }} asChild>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`${product.name}${badge ? `, ${badge}` : ''}`}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <Image
            source={imageSource(product.images[0])}
            style={[styles.image, { width, height: width * 1.25 }]}
            contentFit="cover"
            transition={200}
            recyclingKey={product.id}
            accessibilityIgnoresInvertColors
          />
          <View style={styles.meta}>
            <Text variant="smallMedium" numberOfLines={1}>
              {product.name}
            </Text>
            <Price cents={product.priceCents} compareAtCents={product.compareAtCents} variant="small" />
          </View>
        </Pressable>
      </Link>
      {badge && (
        <View style={[styles.badge, badge === 'Sold out' && styles.badgeMuted]} pointerEvents="none">
          <Text variant="caption" color={badge === 'Sold out' ? 'textMuted' : 'onAccent'} style={styles.badgeText}>
            {badge}
          </Text>
        </View>
      )}
      <View style={styles.heart}>
        <WishlistButton productId={product.id} productName={product.name} />
      </View>
    </View>
  );
}

export function ProductCardSkeleton({ width }: { width: number }) {
  return (
    <View style={{ width, gap: spacing.sm }}>
      <Skeleton width={width} height={width * 1.25} radius={radius.md} />
      <Skeleton width="80%" height={12} />
      <Skeleton width="40%" height={12} />
    </View>
  );
}

const styles = StyleSheet.create({
  image: { borderRadius: radius.md, backgroundColor: colors.surfaceMuted },
  meta: { paddingTop: spacing.sm, gap: 2 },
  heart: { position: 'absolute', top: spacing.sm, right: spacing.sm },
  badge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.sm,
    backgroundColor: colors.accent,
  },
  badgeMuted: { backgroundColor: 'rgba(7,8,11,0.8)' },
  badgeText: { fontSize: 9, letterSpacing: 1 },
});
