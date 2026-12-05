import { Pressable, StyleSheet, View } from 'react-native';

import { Chip, Text } from '@/components/ui';
import type { Product } from '@/data/types';
import { colors, radius, spacing } from '@/theme';

import { stockFor } from './variants';

interface ColourPickerProps {
  product: Product;
  value: string;
  onChange: (colourId: string) => void;
}

export function ColourPicker({ product, value, onChange }: ColourPickerProps) {
  const selected = product.colours.find((c) => c.id === value);
  return (
    <View style={styles.group}>
      <Text variant="smallMedium">
        Colour <Text variant="small" color="textMuted">· {selected?.name}</Text>
      </Text>
      <View style={styles.row}>
        {product.colours.map((c) => {
          const soldOut = product.variants.filter((v) => v.colourId === c.id).every((v) => v.stock === 0);
          const isSelected = c.id === value;
          return (
            <Pressable
              key={c.id}
              accessibilityRole="radio"
              accessibilityLabel={`${c.name}${soldOut ? ', sold out' : ''}`}
              accessibilityState={{ checked: isSelected, disabled: soldOut }}
              disabled={soldOut}
              onPress={() => onChange(c.id)}
              hitSlop={6}
              style={[styles.swatchRing, isSelected && styles.swatchRingActive]}
            >
              <View style={[styles.swatch, { backgroundColor: c.hex }, soldOut && styles.swatchSoldOut]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

interface SizePickerProps {
  product: Product;
  colourId: string;
  value: string | null;
  onChange: (size: string) => void;
  error?: string;
}

export function SizePicker({ product, colourId, value, onChange, error }: SizePickerProps) {
  const selectedStock = value ? stockFor(product, colourId, value) : 0;
  return (
    <View style={styles.group}>
      <View style={styles.labelRow}>
        <Text variant="smallMedium">Size</Text>
        {value && selectedStock > 0 && selectedStock <= 3 && (
          <Text variant="small" color="accent">
            Only {selectedStock} left
          </Text>
        )}
      </View>
      <View style={[styles.row, styles.wrap]}>
        {product.sizes.map((size) => {
          const stock = stockFor(product, colourId, size);
          return (
            <Chip
              key={size}
              label={size}
              selected={value === size}
              disabled={stock === 0}
              accessibilityLabel={`Size ${size}${stock === 0 ? ', sold out' : ''}`}
              onPress={() => onChange(size)}
            />
          );
        })}
      </View>
      {error && (
        <Text variant="small" color="danger" accessibilityLiveRegion="assertive">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.md },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  row: { flexDirection: 'row', gap: spacing.sm },
  wrap: { flexWrap: 'wrap' },
  swatchRing: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchRingActive: { borderColor: colors.text },
  swatch: {
    width: 30,
    height: 30,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  swatchSoldOut: { opacity: 0.3 },
});
