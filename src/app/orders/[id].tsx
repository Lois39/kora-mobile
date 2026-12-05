import { router, useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState, Text } from '@/components/ui';
import { getDeliveryMethod } from '@/data/delivery';
import { CartLineItem } from '@/features/cart/CartLineItem';
import { OrderSummary } from '@/features/cart/OrderSummary';
import { StatusTimeline } from '@/features/orders/StatusTimeline';
import { orderStatusAt } from '@/features/orders/status';
import { useNow } from '@/hooks/use-now';
import { useOrder } from '@/stores/orders-store';
import { colors, radius, spacing } from '@/theme';

const dateTimeFormat = new Intl.DateTimeFormat('en-NG', {
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
});

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const now = useNow();

  if (!order) {
    return (
      <EmptyState
        icon="receipt-outline"
        title="Order not found"
        body="We couldn’t find that order on this device."
        actionLabel="See all orders"
        onAction={() => router.replace('/orders')}
      />
    );
  }

  const { address, payment } = order;
  const method = getDeliveryMethod(order.deliveryMethodId);

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text variant="title" accessibilityRole="header">
          {order.id}
        </Text>
        <Text variant="small" color="textMuted">
          Placed {dateTimeFormat.format(new Date(order.placedAt))}
        </Text>
      </View>

      <Section title="Status">
        <StatusTimeline status={orderStatusAt(order.placedAt, now)} />
      </Section>

      <Section title="Items">
        <View style={styles.lines}>
          {order.lines.map((line) => (
            <CartLineItem key={line.key} line={line} />
          ))}
        </View>
      </Section>

      <Section title="Delivery">
        <Text variant="bodyMedium">{method.label}</Text>
        <Text variant="small" color="textMuted">
          {address.fullName} · {address.phone}
        </Text>
        <Text variant="small" color="textMuted">
          {address.street}, {address.city}, {address.state}
        </Text>
        {address.landmark && (
          <Text variant="small" color="textMuted">
            Landmark: {address.landmark}
          </Text>
        )}
      </Section>

      <Section title="Payment">
        <Text variant="small">
          {payment.method === 'card' ? `${payment.brand} ending ${payment.last4}` : 'Pay on delivery'}
        </Text>
        <View style={styles.summary}>
          <OrderSummary totals={order.totals} deliveryLabel={method.label} />
        </View>
      </Section>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text variant="caption" color="textMuted" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.xl, gap: spacing.lg, paddingBottom: spacing.xxxl },
  header: { gap: spacing.xs, marginBottom: spacing.sm },
  section: { gap: spacing.sm, padding: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.md },
  lines: { gap: spacing.lg },
  summary: { marginTop: spacing.md },
});
