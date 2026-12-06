import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Text, TextField } from '@/components/ui';
import { deliveryMethods, getDeliveryMethod, isMethodAvailable } from '@/data/delivery';
import type { Address } from '@/data/types';
import { CheckoutGuard } from '@/features/checkout/CheckoutGuard';
import { OptionCard } from '@/features/checkout/OptionCard';
import { StatePicker } from '@/features/checkout/StatePicker';
import { StepIndicator } from '@/features/checkout/StepIndicator';
import { hasErrors, validateAddress, type AddressInput, type FieldErrors } from '@/features/checkout/validation';
import { useCheckoutStore } from '@/stores/checkout-store';
import { useProfileStore } from '@/stores/profile-store';
import { colors, spacing } from '@/theme';

const NEW_ADDRESS = 'new';

export default function AddressStep() {
  const savedAddresses = useProfileStore((s) => s.addresses);
  const profileName = useProfileStore((s) => s.name);
  const saveAddress = useProfileStore((s) => s.saveAddress);
  const { address: current, deliveryMethodId, setAddress, setDeliveryMethod } = useCheckoutStore();

  const [selectedId, setSelectedId] = useState(
    current?.id ?? savedAddresses[0]?.id ?? NEW_ADDRESS,
  );
  const [form, setForm] = useState<AddressInput>({
    fullName: profileName,
    phone: '',
    street: '',
    apt: '',
    city: '',
    state: '',
    zip: '',
  });
  const [errors, setErrors] = useState<FieldErrors<AddressInput>>({});
  const [submitted, setSubmitted] = useState(false);

  const update = (field: keyof AddressInput) => (value: string) => {
    const next = { ...form, [field]: value };
    setForm(next);
    // Re-validate live only after the first submit attempt, so users are
    // not shouted at while they are still typing.
    if (submitted) setErrors(validateAddress(next));
  };

  const onContinue = () => {
    let address: Address | undefined;
    if (selectedId === NEW_ADDRESS) {
      const validation = validateAddress(form);
      setSubmitted(true);
      setErrors(validation);
      if (hasErrors(validation)) return;
      address = { ...form, id: `addr-${Date.now()}`, apt: form.apt?.trim() || undefined, zip: form.zip.trim() };
      saveAddress(address);
      setSelectedId(address.id);
    } else {
      address = savedAddresses.find((a) => a.id === selectedId);
    }
    if (!address) return;
    setAddress(address);
    // If the chosen method doesn't serve the new state, fall back to standard.
    if (!isMethodAvailable(getDeliveryMethod(deliveryMethodId), address.state)) {
      setDeliveryMethod(deliveryMethods[0].id);
    }
    router.push('/checkout/delivery');
  };

  return (
    <CheckoutGuard>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <StepIndicator step={1} />
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text variant="heading" accessibilityRole="header">
            Where should we deliver?
          </Text>

          {savedAddresses.map((a) => (
            <OptionCard
              key={a.id}
              selected={selectedId === a.id}
              onPress={() => setSelectedId(a.id)}
              accessibilityLabel={`${a.fullName}, ${a.street}, ${a.city}, ${a.state} ${a.zip}`}
            >
              <Text variant="bodyMedium">{a.fullName}</Text>
              <Text variant="small" color="textMuted">
                {a.street}
                {a.apt ? `, ${a.apt}` : ''}, {a.city}, {a.state} {a.zip}
              </Text>
              <Text variant="small" color="textMuted">
                {a.phone}
              </Text>
            </OptionCard>
          ))}

          {savedAddresses.length > 0 && (
            <OptionCard
              selected={selectedId === NEW_ADDRESS}
              onPress={() => setSelectedId(NEW_ADDRESS)}
              accessibilityLabel="Use a new address"
            >
              <Text variant="bodyMedium">Use a new address</Text>
            </OptionCard>
          )}

          {selectedId === NEW_ADDRESS && (
            <View style={styles.form}>
              <TextField
                label="Full name"
                value={form.fullName}
                onChangeText={update('fullName')}
                error={errors.fullName}
                autoComplete="name"
                textContentType="name"
              />
              <TextField
                label="Phone number"
                value={form.phone}
                onChangeText={update('phone')}
                error={errors.phone}
                keyboardType="phone-pad"
                autoComplete="tel"
                placeholder="(212) 555-0142"
              />
              <TextField
                label="Street address"
                value={form.street}
                onChangeText={update('street')}
                error={errors.street}
                autoComplete="street-address"
                placeholder="120 Mercer Street"
              />
              <TextField
                label="Apt, suite or unit (optional)"
                value={form.apt}
                onChangeText={update('apt')}
                autoComplete="address-line2"
                placeholder="Apt 4B"
              />
              <TextField
                label="City or town"
                value={form.city}
                onChangeText={update('city')}
                error={errors.city}
                placeholder="New York"
              />
              <StatePicker value={form.state} onChange={update('state')} error={errors.state} />
              <TextField
                label="ZIP code"
                value={form.zip}
                onChangeText={update('zip')}
                error={errors.zip}
                keyboardType="number-pad"
                autoComplete="postal-code"
                textContentType="postalCode"
                placeholder="10012"
                maxLength={10}
              />
              <Text variant="small" color="textSubtle">
                We’ll save this address to your profile for next time.
              </Text>
            </View>
          )}
        </ScrollView>
        <SafeAreaView edges={['bottom']} style={styles.footer}>
          <Button label="Continue to delivery" onPress={onContinue} />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </CheckoutGuard>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl, gap: spacing.md },
  form: { gap: spacing.lg, marginTop: spacing.sm },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
});
