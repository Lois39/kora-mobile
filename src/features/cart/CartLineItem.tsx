import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { QuantityStepper, Text } from '@/components/ui';
import { imageSource } from '@/data/images';
import { formatPrice } from '@/lib/money';
import { colors, radius, spacing } from '@/theme';

import { MAX_QTY_PER_LINE, type CartLine } from './cart';

interface CartLineItemProps {
  line: CartLine;
  onChangeQty?: (qty: number) => void;
  onRemove?: () => void;
}

/** A bag line. Without handlers it renders read-only (checkout, order detail). */
export function CartLineItem({ line, onChangeQty, onRemove }: CartLineItemProps) {
  const editable = !!onChangeQty;
  const variantLabel = line.size === 'One size' ? line.colourName : `${line.colourName} · ${line.size}`;

  return (
    <View style={styles.row}>
      <Link href={{ pathname: '/product/[id]', params: { id: line.productId } }} asChild>
        <Pressable accessibilityRole="link" accessibilityLabel={`View ${line.name}`}>
          <Image source={imageSource(line.image)} style={styles.image} contentFit="cover" accessibilityIgnoresInvertColors />
        </Pressable>
      </Link>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text variant="bodyMedium" numberOfLines={2} style={styles.flex}>
            {line.name}
          </Text>
          {onRemove && (
            <Pressable
              onPress={onRemove}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${line.name} from bag`}
              hitSlop={12}
            >
              <Text variant="small" color="textMuted" style={styles.remove}>
                Remove
              </Text>
            </Pressable>
          )}
        </View>
        <Text variant="small" color="textMuted">
          {variantLabel}
          {!editable && ` · Qty ${line.qty}`}
        </Text>
        <View style={styles.footer}>
          {editable ? (
            <QuantityStepper
              value={line.qty}
              max={Math.min(line.maxQty, MAX_QTY_PER_LINE)}
              onChange={onChangeQty}
              itemName={line.name}
            />
          ) : (
            <View />
          )}
          <Text variant="bodyMedium">{formatPrice(line.unitPriceCents * line.qty)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  image: { width: 84, height: 105, borderRadius: radius.sm, backgroundColor: colors.surfaceMuted },
  body: { flex: 1, gap: spacing.xs },
  titleRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  flex: { flex: 1 },
  remove: { textDecorationLine: 'underline' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' },
});
