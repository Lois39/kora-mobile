import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { formatNaira } from '@/lib/money';
import { colors, spacing } from '@/theme';

import type { CartTotals } from './cart';

interface OrderSummaryProps {
  totals: CartTotals;
  deliveryLabel?: string;
}

export function OrderSummary({ totals, deliveryLabel = 'Delivery' }: OrderSummaryProps) {
  return (
    <View style={styles.container}>
      <Row label={`Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'})`} value={formatNaira(totals.subtotalKobo)} />
      <Row label={deliveryLabel} value={totals.deliveryKobo === 0 ? 'Free' : formatNaira(totals.deliveryKobo)} />
      <View style={styles.divider} />
      <Row label="Total" value={formatNaira(totals.totalKobo)} strong />
    </View>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text variant={strong ? 'subheading' : 'body'} color={strong ? 'text' : 'textMuted'}>
        {label}
      </Text>
      <Text variant={strong ? 'heading' : 'bodyMedium'}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginVertical: spacing.xs },
});
