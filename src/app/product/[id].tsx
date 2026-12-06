import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, EmptyState, ErrorState, IconButton, Price, Skeleton, Snackbar, Text } from '@/components/ui';
import { ApiError } from '@/data/api';
import { useProduct, useProductsByIds } from '@/data/queries';
import { isSoldOut } from '@/data/query';
import type { Product } from '@/data/types';
import { lineFromProduct } from '@/features/cart/cart';
import { ProductRail } from '@/features/catalogue/ProductRail';
import { ImageCarousel } from '@/features/product/ImageCarousel';
import { ColourPicker, SizePicker } from '@/features/product/VariantPicker';
import { defaultColour, defaultSize, stockFor } from '@/features/product/variants';
import { WishlistButton } from '@/features/wishlist/WishlistButton';
import { useCartStore } from '@/stores/cart-store';
import { colors, spacing } from '@/theme';

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: product, isLoading, error, refetch, isRefetching } = useProduct(id);
  const insets = useSafeAreaInsets();

  const backButton = (
    <IconButton
      icon="chevron-back"
      variant="filled"
      accessibilityLabel="Go back"
      onPress={goBack}
      style={[styles.back, { top: insets.top + spacing.sm }]}
    />
  );

  if (isLoading) return <ProductSkeleton />;

  if (!product) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <View style={[styles.flex, { paddingTop: insets.top + 56 }]}>
        {notFound ? (
          <EmptyState
            icon="shirt-outline"
            title="This piece is no longer available"
            body="It may have sold out for good. Have a look at what’s new instead."
            actionLabel="Shop new in"
            onAction={() => router.replace({ pathname: '/shop', params: { sort: 'newest' } })}
          />
        ) : (
          <ErrorState error={error} onRetry={() => refetch()} retrying={isRefetching} />
        )}
        {backButton}
      </View>
    );
  }

  // Keyed so variant selection resets when navigating between products.
  return <ProductDetail key={product.id} product={product} backButton={backButton} />;
}

function ProductDetail({ product, backButton }: { product: Product; backButton: ReactNode }) {
  const insets = useSafeAreaInsets();
  const addToCart = useCartStore((s) => s.add);
  const [colourId, setColourId] = useState(() => defaultColour(product));
  const [size, setSize] = useState<string | null>(() => defaultSize(product, defaultColour(product)));
  const [sizeError, setSizeError] = useState<string>();
  const [toast, setToast] = useState<string | null>(null);
  const pairs = useProductsByIds(product.pairsWith);
  const soldOut = isSoldOut(product);
  const dismissToast = useCallback(() => setToast(null), []);

  const onColourChange = (next: string) => {
    setColourId(next);
    // Keep the chosen size only if it is still in stock in the new colour.
    if (size && stockFor(product, next, size) === 0) setSize(defaultSize(product, next));
  };

  const onAdd = () => {
    if (!size) {
      setSizeError('Please choose a size.');
      return;
    }
    addToCart(lineFromProduct(product, colourId, size));
    setToast(`${product.name} added to your bag`);
  };

  return (
    <View style={styles.flex}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}>
        <ImageCarousel images={product.images} productName={product.name} />
        <View style={styles.body}>
          <View style={styles.titleBlock}>
            <Text variant="caption" color="textMuted">
              {product.categoryId}
            </Text>
            <Text variant="title" accessibilityRole="header">
              {product.name}
            </Text>
            <Price cents={product.priceCents} compareAtCents={product.compareAtCents} variant="subheading" />
            <Text variant="italic" color="textMuted">
              {product.origin}
            </Text>
          </View>

          <ColourPicker product={product} value={colourId} onChange={onColourChange} />
          <SizePicker
            product={product}
            colourId={colourId}
            value={size}
            error={sizeError}
            onChange={(s) => {
              setSize(s);
              setSizeError(undefined);
            }}
          />

          <View style={styles.section}>
            <Text>{product.description}</Text>
            <View style={styles.details}>
              {product.details.map((d) => (
                <Text key={d} variant="small" color="textMuted">
                  ·  {d}
                </Text>
              ))}
            </View>
          </View>
        </View>

        {product.pairsWith.length > 0 && (
          <ProductRail
            title="Complete the look"
            products={pairs.data}
            isLoading={pairs.isLoading}
            error={pairs.error}
            onRetry={() => pairs.refetch()}
          />
        )}
      </ScrollView>

      {backButton}
      <View style={[styles.wish, { top: insets.top + spacing.sm }]}>
        <WishlistButton productId={product.id} productName={product.name} size="md" />
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>
        <Button
          label={soldOut ? 'Sold out' : 'Add to bag'}
          icon={soldOut ? undefined : 'bag-add-outline'}
          variant="primary"
          disabled={soldOut}
          onPress={onAdd}
          testID="add-to-bag"
        />
      </View>
      <Snackbar
        message={toast}
        actionLabel="View bag"
        onAction={() => {
          setToast(null);
          router.push('/cart');
        }}
        onDismiss={dismissToast}
        bottomOffset={insets.bottom + 88}
      />
    </View>
  );
}

function ProductSkeleton() {
  const { width } = useWindowDimensions();
  return (
    <View style={styles.flex} accessibilityLabel="Loading product">
      <Skeleton width={width} height={width * 1.25} radius={0} />
      <View style={[styles.body, { gap: spacing.md }]}>
        <Skeleton width="30%" height={12} />
        <Skeleton width="75%" height={28} />
        <Skeleton width="25%" height={18} />
        <Skeleton width="100%" height={44} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  back: { position: 'absolute', left: spacing.lg },
  wish: { position: 'absolute', right: spacing.lg },
  body: { padding: spacing.xl, gap: spacing.xl },
  titleBlock: { gap: spacing.xs },
  section: { gap: spacing.md },
  details: { gap: spacing.xs },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    backgroundColor: colors.background,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
