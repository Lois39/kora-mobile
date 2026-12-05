import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Screen, ScreenTitle } from '@/components/Screen';
import { IconButton, Text, TextField } from '@/components/ui';
import { useAppStore } from '@/stores/app-store';
import { useOrdersStore } from '@/stores/orders-store';
import { useProfileStore } from '@/stores/profile-store';
import { colors, MIN_TOUCH, radius, spacing } from '@/theme';

export default function ProfileScreen() {
  const { name, addresses, setName, removeAddress } = useProfileStore();
  const orderCount = useOrdersStore((s) => s.orders.length);
  const resetOnboarding = useAppStore((s) => s.resetOnboarding);
  const [draftName, setDraftName] = useState(name);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <ScreenTitle title={name ? `Hello, ${name.split(' ')[0]}` : 'Profile'} />

        <View style={styles.block}>
          <TextField
            label="Your name"
            value={draftName}
            onChangeText={setDraftName}
            onBlur={() => setName(draftName)}
            onSubmitEditing={() => setName(draftName)}
            placeholder="Add your name"
            autoComplete="name"
            returnKeyType="done"
          />
        </View>

        <View style={styles.block}>
          <Row icon="receipt-outline" label="Your orders" detail={orderCount ? String(orderCount) : undefined} onPress={() => router.push('/orders')} />
          <Row icon="heart-outline" label="Wishlist" onPress={() => router.push('/wishlist')} />
        </View>

        <View style={styles.block}>
          <Text variant="caption" color="textMuted" accessibilityRole="header" style={styles.blockTitle}>
            Saved addresses
          </Text>
          {addresses.length === 0 ? (
            <Text variant="small" color="textMuted" style={styles.blockTitle}>
              Addresses you use at checkout are saved here.
            </Text>
          ) : (
            addresses.map((a) => (
              <View key={a.id} style={styles.address}>
                <View style={styles.flex}>
                  <Text variant="bodyMedium">{a.fullName}</Text>
                  <Text variant="small" color="textMuted">
                    {a.street}, {a.city}, {a.state}
                  </Text>
                </View>
                <IconButton
                  icon="trash-outline"
                  size={18}
                  color={colors.textMuted}
                  accessibilityLabel={`Delete address ${a.street}`}
                  onPress={() => removeAddress(a.id)}
                />
              </View>
            ))
          )}
        </View>

        <View style={styles.block}>
          <Row icon="play-circle-outline" label="Replay introduction" onPress={resetOnboarding} />
        </View>

        <Text variant="small" color="textSubtle" align="center">
          Kora v{Constants.expoConfig?.version ?? '1.0.0'} · Demo store, no real orders are placed
        </Text>
      </ScrollView>
    </Screen>
  );
}

interface RowProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  detail?: string;
  onPress: () => void;
}

function Row({ icon, label, detail, onPress }: RowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.6 }]}
    >
      <Ionicons name={icon} size={20} color={colors.text} />
      <Text style={styles.flex}>{label}</Text>
      {detail && (
        <Text variant="smallMedium" color="textMuted">
          {detail}
        </Text>
      )}
      <Ionicons name="chevron-forward" size={18} color={colors.textSubtle} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxxl, gap: spacing.lg },
  block: {
    marginHorizontal: spacing.xl,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    gap: spacing.xs,
  },
  blockTitle: { marginBottom: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: MIN_TOUCH },
  address: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  flex: { flex: 1 },
});
