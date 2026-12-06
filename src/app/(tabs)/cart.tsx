import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { Screen, ScreenTitle } from '@/components/Screen';
import { Button, EmptyState, Snackbar, Text } from '@/components/ui';
import { totals, type CartLine } from '@/features/cart/cart';
import { CartLineItem } from '@/features/cart/CartLineItem';
import { FreeDeliveryProgress } from '@/features/cart/FreeDeliveryProgress';
import { OrderSummary } from '@/features/cart/OrderSummary';
import { useCartStore } from '@/stores/cart-store';
import { colors, spacing } from '@/theme';

interface Removed {
  line: CartLine;
  index: number;
}

export default function CartScreen() {
  const lines = useCartStore((s) => s.lines);
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const restore = useCartStore((s) => s.restore);
  const [removed, setRemoved] = useState<Removed | null>(null);
  const dismiss = useCallback(() => setRemoved(null), []);

  const cartTotals = totals(lines);

  const removeLine = (key: string) => {
    const result = remove(key);
    if (result) setRemoved(result);
  };

  const undo = () => {
    if (removed) restore(removed.line, removed.index);
    setRemoved(null);
  };

  return (
    <Screen>
      <ScreenTitle
        title="Your bag"
        subtitle={lines.length ? `${cartTotals.itemCount} ${cartTotals.itemCount === 1 ? 'item' : 'items'}` : undefined}
      />
      {lines.length === 0 ? (
        <EmptyState
          icon="bag-outline"
          title="Your bag is empty"
          body="Pieces you add will wait here, even if you close the app."
          actionLabel="Start shopping"
          onAction={() => router.push('/shop')}
        />
      ) : (
        <>
          <FlatList
            data={lines}
            keyExtractor={(l) => l.key}
            contentContainerStyle={styles.list}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListHeaderComponent={
              <FreeDeliveryProgress
                progress={cartTotals.freeDeliveryProgress}
                remainingCents={cartTotals.freeDeliveryRemainingCents}
              />
            }
            ListHeaderComponentStyle={styles.header}
            renderItem={({ item }) => (
              <CartLineItem
                line={item}
                onChangeQty={(qty) => (qty <= 0 ? removeLine(item.key) : setQty(item.key, qty))}
                onRemove={() => removeLine(item.key)}
              />
            )}
            ListFooterComponent={
              <View style={styles.summary}>
                <OrderSummary totals={cartTotals} deliveryLabel="Standard delivery" />
                <Text variant="small" color="textSubtle">
                  Express shipping and studio pick-up are available at checkout for New York addresses.
                </Text>
              </View>
            }
          />
          <View style={styles.footer}>
            <Button
              label="Checkout"
              icon="lock-closed-outline"
              onPress={() => router.push('/checkout')}
              testID="checkout"
            />
          </View>
        </>
      )}
      <Snackbar
        message={removed ? `Removed ${removed.line.name}` : null}
        actionLabel="Undo"
        onAction={undo}
        onDismiss={dismiss}
        bottomOffset={lines.length ? 96 : spacing.lg}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xl },
  header: { marginBottom: spacing.xl },
  separator: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: spacing.lg },
  summary: {
    marginTop: spacing.xl,
    paddingTop: spacing.xl,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    gap: spacing.md,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
