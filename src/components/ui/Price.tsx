import { StyleSheet, View } from 'react-native';

import { formatNaira, type Kobo } from '@/lib/money';
import type { TypographyVariant } from '@/theme';

import { Text } from './Text';

export interface PriceProps {
  kobo: Kobo;
  compareAtKobo?: Kobo;
  variant?: TypographyVariant;
}

/** The only place product prices are turned into display strings. */
export function Price({ kobo, compareAtKobo, variant = 'bodyMedium' }: PriceProps) {
  const onSale = compareAtKobo !== undefined && compareAtKobo > kobo;
  const label = onSale
    ? `${formatNaira(kobo)}, reduced from ${formatNaira(compareAtKobo)}`
    : formatNaira(kobo);

  return (
    <View style={styles.row} accessible accessibilityLabel={label}>
      <Text variant={variant} color={onSale ? 'accent' : 'text'}>
        {formatNaira(kobo)}
      </Text>
      {onSale && (
        <Text variant="small" color="textSubtle" style={styles.strike}>
          {formatNaira(compareAtKobo)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' },
  strike: { textDecorationLine: 'line-through' },
});
