import { StyleSheet, View } from 'react-native';

import { formatPrice, type Cents } from '@/lib/money';
import type { TypographyVariant } from '@/theme';

import { Text } from './Text';

export interface PriceProps {
  cents: Cents;
  compareAtCents?: Cents;
  variant?: TypographyVariant;
}

/** The only place product prices are turned into display strings. */
export function Price({ cents, compareAtCents, variant = 'bodyMedium' }: PriceProps) {
  const onSale = compareAtCents !== undefined && compareAtCents > cents;
  const label = onSale
    ? `${formatPrice(cents)}, reduced from ${formatPrice(compareAtCents)}`
    : formatPrice(cents);

  return (
    <View style={styles.row} accessible accessibilityLabel={label}>
      <Text variant={variant} color={onSale ? 'accent' : 'text'}>
        {formatPrice(cents)}
      </Text>
      {onSale && (
        <Text variant="small" color="textSubtle" style={styles.strike}>
          {formatPrice(compareAtCents)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  strike: { textDecorationLine: 'line-through' },
});
