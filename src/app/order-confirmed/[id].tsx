import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Text } from '@/components/ui';
import { getDeliveryMethod } from '@/data/delivery';
import { formatPrice } from '@/lib/money';
import { useCheckoutStore } from '@/stores/checkout-store';
import { useOrder } from '@/stores/orders-store';
import { colors, spacing } from '@/theme';

export default function OrderConfirmedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const resetCheckout = useCheckoutStore((s) => s.reset);

  useEffect(() => {
    resetCheckout();
  }, [resetCheckout]);

  const firstName = order?.address.fullName.split(' ')[0];

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.center}>
        <Animated.View entering={ZoomIn.springify().damping(14)} style={styles.badge}>
          <Ionicons name="checkmark" size={36} color={colors.onAccent} />
        </Animated.View>
        <Text variant="caption" color="success">
          Order {id}
        </Text>
        <Text variant="display" align="center" accessibilityRole="header">
          {firstName ? `Thank you, ${firstName}.` : 'Thank you.'}
        </Text>
        {order && (
          <Text color="textMuted" align="center">
            We’ve received your order of {formatPrice(order.totals.totalCents)}.{' '}
            {getDeliveryMethod(order.deliveryMethodId).eta.split(',')[0]}.
            {order.payment.method === 'pay-later' ? ' Your first of four payments has been taken.' : ''}
          </Text>
        )}
        <Text variant="small" color="textSubtle" align="center">
          This is a demo store, so nothing will actually be shipped.
        </Text>
      </View>
      <View style={styles.actions}>
        <Button
          label="Track your order"
          onPress={() => router.replace({ pathname: '/orders/[id]', params: { id } })}
        />
        <Button label="Continue shopping" variant="secondary" onPress={() => router.dismissTo('/')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, padding: spacing.xl },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  actions: { gap: spacing.md },
});
