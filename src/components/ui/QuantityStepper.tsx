import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';

import { IconButton } from './IconButton';
import { Text } from './Text';

interface QuantityStepperProps {
  value: number;
  max: number;
  onChange: (next: number) => void;
  /** Used in spoken labels, e.g. "Increase quantity of Cage Runner". */
  itemName: string;
}

export function QuantityStepper({ value, max, onChange, itemName }: QuantityStepperProps) {
  return (
    <View style={styles.row} accessibilityLabel={`Quantity ${value}`}>
      <IconButton
        icon={value <= 1 ? 'trash-outline' : 'remove'}
        size={18}
        accessibilityLabel={value <= 1 ? `Remove ${itemName}` : `Decrease quantity of ${itemName}`}
        onPress={() => onChange(value - 1)}
        style={styles.button}
      />
      <Text variant="bodyMedium" style={styles.value} accessibilityLiveRegion="polite">
        {value}
      </Text>
      <IconButton
        icon="add"
        size={18}
        accessibilityLabel={`Increase quantity of ${itemName}`}
        onPress={() => onChange(value + 1)}
        disabled={value >= max}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  button: { width: 34, height: 34 },
  value: { minWidth: 24, textAlign: 'center' },
});
