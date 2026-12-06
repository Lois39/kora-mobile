import { Redirect, router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Text } from '@/components/ui';
import { deliveryMethods, isMethodAvailable } from '@/data/delivery';
import { totals } from '@/features/cart/cart';
import { OrderSummary } from '@/features/cart/OrderSummary';
import { CheckoutGuard } from '@/features/checkout/CheckoutGuard';
import { OptionCard } from '@/features/checkout/OptionCard';
import { StepIndicator } from '@/features/checkout/StepIndicator';
import { formatPrice } from '@/lib/money';
import { useCartStore } from '@/stores/cart-store';
import { useCheckoutStore } from '@/stores/checkout-store';
import { colors, spacing } from '@/theme';

export default function DeliveryStep() {
  const lines = useCartStore((s) => s.lines);
  const { address, deliveryMethodId, setDeliveryMethod } = useCheckoutStore();

  if (!address) return <Redirect href="/checkout" />;

  return (
    <CheckoutGuard>
      <StepIndicator step={2} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="heading" accessibilityRole="header">
          How would you like it?
        </Text>
        <Text variant="small" color="textMuted">
          Delivering to {address.street}, {address.city}, {address.state}
        </Text>

        {deliveryMethods.map((method) => {
          const available = isMethodAvailable(method, address.state);
          const fee = totals(lines, method.id).deliveryCents;
          const feeLabel = fee === 0 ? 'Free' : formatPrice(fee);
          return (
            <OptionCard
              key={method.id}
              selected={deliveryMethodId === method.id}
              disabled={!available}
              onPress={() => setDeliveryMethod(method.id)}
              accessibilityLabel={`${method.label}, ${method.eta}, ${available ? feeLabel : 'not available for your address'}`}
            >
              <View style={styles.methodRow}>
                <Text variant="bodyMedium" style={styles.flex}>
                  {method.label}
                </Text>
                <Text variant="bodyMedium">{feeLabel}</Text>
              </View>
              <Text variant="small" color="textMuted">
                {available ? method.eta : `Only available in ${method.states?.join(', ')}`}
              </Text>
            </OptionCard>
          );
        })}

        <View style={styles.summary}>
          <OrderSummary totals={totals(lines, deliveryMethodId)} />
        </View>
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={styles.footer}>
        <Button label="Continue to payment" onPress={() => router.push('/checkout/payment')} />
      </SafeAreaView>
    </CheckoutGuard>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.md },
  methodRow: { flexDirection: 'row', gap: spacing.sm },
  flex: { flex: 1 },
  summary: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
