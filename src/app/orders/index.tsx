import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import { EmptyState, Text } from '@/components/ui';
import { imageSource } from '@/data/images';
import { ORDER_STEPS, orderStatusAt, stepIndex } from '@/features/orders/status';
import { useNow } from '@/hooks/use-now';
import { formatPrice } from '@/lib/money';
import { useOrdersStore } from '@/stores/orders-store';
import { colors, radius, spacing } from '@/theme';

const dateFormat = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric' });

export default function OrdersScreen() {
  const orders = useOrdersStore((s) => s.orders);
  const now = useNow();

  if (orders.length === 0) {
    return (
      <EmptyState
        icon="receipt-outline"
        title="No orders yet"
        body="When you place an order, you can follow it here from our studio to your door."
        actionLabel="Start shopping"
        onAction={() => router.dismissTo('/')}
      />
    );
  }

  return (
    <FlatList
      data={orders}
      keyExtractor={(o) => o.id}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => {
        const status = ORDER_STEPS[stepIndex(orderStatusAt(item.placedAt, now))];
        const count = item.totals.itemCount;
        return (
          <Link href={{ pathname: '/orders/[id]', params: { id: item.id } }} asChild>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`Order ${item.id}, ${status.label}, ${formatPrice(item.totals.totalCents)}`}
              style={styles.card}
            >
              <View style={styles.thumbs}>
                {item.lines.slice(0, 3).map((l) => (
                  <Image key={l.key} source={imageSource(l.image)} style={styles.thumb} contentFit="cover" />
                ))}
              </View>
              <View style={styles.flex}>
                <Text variant="bodyMedium">{item.id}</Text>
                <Text variant="small" color="textMuted">
                  {dateFormat.format(new Date(item.placedAt))} · {count} {count === 1 ? 'item' : 'items'} ·{' '}
                  {formatPrice(item.totals.totalCents)}
                </Text>
                <Text variant="smallMedium" color={status.status === 'delivered' ? 'success' : 'accent'}>
                  {status.label}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />
            </Pressable>
          </Link>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.xl, gap: spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  thumbs: { flexDirection: 'row' },
  thumb: {
    width: 44,
    height: 55,
    borderRadius: radius.sm,
    marginRight: -16,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.surfaceMuted,
  },
  flex: { flex: 1, gap: 2, marginLeft: 16 },
});
