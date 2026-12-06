import { Ionicons } from '@expo/vector-icons';
import { useMutation } from '@tanstack/react-query';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Text, TextField } from '@/components/ui';
import { api } from '@/data/api';
import { getDeliveryMethod } from '@/data/delivery';
import type { PaymentDetails } from '@/data/types';
import { totals } from '@/features/cart/cart';
import { OrderSummary } from '@/features/cart/OrderSummary';
import { CheckoutGuard } from '@/features/checkout/CheckoutGuard';
import { OptionCard } from '@/features/checkout/OptionCard';
import { StepIndicator } from '@/features/checkout/StepIndicator';
import {
  cardBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  hasErrors,
  isPayLaterAvailable,
  PAY_LATER_LIMIT_CENTS,
  validateCard,
  type CardInput,
  type FieldErrors,
} from '@/features/checkout/validation';
import { formatPrice } from '@/lib/money';
import { useCartStore } from '@/stores/cart-store';
import { useCheckoutStore } from '@/stores/checkout-store';
import { useOrdersStore } from '@/stores/orders-store';
import { colors, radius, spacing } from '@/theme';

type Method = PaymentDetails['method'];

export default function PaymentStep() {
  const lines = useCartStore((s) => s.lines);
  const clearCart = useCartStore((s) => s.clear);
  const addOrder = useOrdersStore((s) => s.addOrder);
  const { address, deliveryMethodId } = useCheckoutStore();

  const [method, setMethod] = useState<Method>('card');
  const [card, setCard] = useState<CardInput>({ name: '', number: '', expiry: '', cvc: '' });
  const [errors, setErrors] = useState<FieldErrors<CardInput>>({});

  const orderTotals = totals(lines, deliveryMethodId);
  const payLaterAvailable = isPayLaterAvailable(orderTotals.totalCents);

  const placeOrder = useMutation({ mutationFn: api.placeOrder });

  if (!address) return <Redirect href="/checkout" />;

  const setField = (field: keyof CardInput, value: string) => {
    setCard((c) => ({ ...c, [field]: value }));
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }));
  };

  const onSubmit = () => {
    let payment: PaymentDetails;
    if (method === 'card') {
      const validation = validateCard(card);
      setErrors(validation);
      if (hasErrors(validation)) return;
      // Only non-sensitive details are kept; the full number never leaves this screen.
      payment = { method: 'card', brand: cardBrand(card.number), last4: digitsOnly(card.number).slice(-4) };
    } else {
      payment = { method: 'pay-later' };
    }

    placeOrder.mutate(
      { lineCount: lines.length, totalCents: orderTotals.totalCents, address, deliveryMethodId, payment },
      {
        onSuccess: ({ orderId, placedAt }) => {
          addOrder({ id: orderId, placedAt, lines, totals: orderTotals, address, deliveryMethodId, payment });
          router.replace({ pathname: '/order-confirmed/[id]', params: { id: orderId } });
          // The checkout draft is reset by the confirmation screen; resetting
          // it here would make this (still mounted) step redirect mid-transition.
          clearCart();
        },
      },
    );
  };

  return (
    <CheckoutGuard>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <StepIndicator step={3} />
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.demo} accessibilityRole="alert">
            <Ionicons name="information-circle-outline" size={20} color={colors.accent} />
            <Text variant="small" style={styles.flex}>
              <Text variant="smallMedium">Demo checkout.</Text> No real payment is taken. Use card 4242 4242 4242 4242, any
              future expiry and any 3-digit CVC.
            </Text>
          </View>

          <Text variant="heading" accessibilityRole="header">
            Payment
          </Text>

          <OptionCard selected={method === 'card'} onPress={() => setMethod('card')} accessibilityLabel="Pay by card">
            <Text variant="bodyMedium">Debit or credit card</Text>
            <Text variant="small" color="textMuted">
              Visa, Mastercard and American Express
            </Text>
          </OptionCard>

          {method === 'card' && (
            <View style={styles.form}>
              <TextField
                label="Name on card"
                value={card.name}
                onChangeText={(v) => setField('name', v)}
                error={errors.name}
                autoComplete="cc-name"
                autoCapitalize="words"
              />
              <TextField
                label="Card number"
                value={card.number}
                onChangeText={(v) => setField('number', formatCardNumber(v))}
                error={errors.number}
                keyboardType="number-pad"
                autoComplete="cc-number"
                placeholder="4242 4242 4242 4242"
                maxLength={23}
                testID="card-number"
              />
              <View style={styles.row}>
                <View style={styles.flex}>
                  <TextField
                    label="Expiry"
                    value={card.expiry}
                    onChangeText={(v) => setField('expiry', formatExpiry(v))}
                    error={errors.expiry}
                    keyboardType="number-pad"
                    autoComplete="cc-exp"
                    placeholder="MM/YY"
                    maxLength={5}
                  />
                </View>
                <View style={styles.flex}>
                  <TextField
                    label="CVC"
                    value={card.cvc}
                    onChangeText={(v) => setField('cvc', digitsOnly(v).slice(0, 4))}
                    error={errors.cvc}
                    keyboardType="number-pad"
                    autoComplete="cc-csc"
                    placeholder="123"
                    secureTextEntry
                  />
                </View>
              </View>
            </View>
          )}

          <OptionCard
            selected={method === 'pay-later'}
            disabled={!payLaterAvailable}
            onPress={() => setMethod('pay-later')}
            accessibilityLabel="Pay in 4, interest-free"
          >
            <Text variant="bodyMedium">Pay in 4, interest-free</Text>
            <Text variant="small" color="textMuted">
              {payLaterAvailable
                ? `4 payments of ${formatPrice(Math.ceil(orderTotals.totalCents / 4))}, the first one today`
                : `Available on orders up to ${formatPrice(PAY_LATER_LIMIT_CENTS)}`}
            </Text>
          </OptionCard>

          <View style={styles.recap}>
            <RecapRow label="Deliver to" value={`${address.fullName}, ${address.street}, ${address.city}`} onEdit={() => router.dismissTo('/checkout')} />
            <RecapRow label="Delivery" value={getDeliveryMethod(deliveryMethodId).label} onEdit={() => router.back()} />
          </View>

          <OrderSummary totals={orderTotals} />

          {placeOrder.isError && (
            <Text variant="small" color="danger" accessibilityLiveRegion="assertive">
              {placeOrder.error.message} Please try again.
            </Text>
          )}
        </ScrollView>
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <Button
            label={method === 'card' ? `Pay ${formatPrice(orderTotals.totalCents)}` : 'Place order'}
            variant="accent"
            icon="lock-closed"
            loading={placeOrder.isPending}
            onPress={onSubmit}
            testID="place-order"
          />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </CheckoutGuard>
  );
}

function RecapRow({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return (
    <View style={styles.recapRow}>
      <View style={styles.flex}>
        <Text variant="caption" color="textMuted">
          {label}
        </Text>
        <Text variant="small" numberOfLines={2}>
          {value}
        </Text>
      </View>
      <Button label="Change" variant="ghost" onPress={onEdit} accessibilityHint={`Change ${label.toLowerCase()}`} style={styles.change} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.md },
  demo: {
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.accentSoft,
  },
  form: { gap: spacing.lg, paddingVertical: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.md },
  recap: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  recapRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs },
  change: { paddingHorizontal: spacing.sm },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
