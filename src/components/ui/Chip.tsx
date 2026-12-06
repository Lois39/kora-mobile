import { Pressable, StyleSheet } from 'react-native';

import { colors, MIN_TOUCH, radius, spacing } from '@/theme';

import { Text } from './Text';

export interface ChipProps {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  /** Overrides the spoken label, e.g. "Size M, sold out". */
  accessibilityLabel?: string;
  testID?: string;
}

export function Chip({ label, selected = false, disabled = false, onPress, accessibilityLabel, testID }: ChipProps) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selected,
        disabled && styles.disabled,
        pressed && !selected && styles.pressed,
      ]}
    >
      <Text
        variant="smallMedium"
        color={selected ? 'onInverse' : disabled ? 'textSubtle' : 'text'}
        style={disabled && styles.strike}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: MIN_TOUCH - 6,
    minWidth: MIN_TOUCH - 6,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selected: { backgroundColor: colors.text, borderColor: colors.text },
  disabled: { backgroundColor: colors.surfaceMuted, borderStyle: 'dashed' },
  pressed: { backgroundColor: colors.surfaceMuted },
  strike: { textDecorationLine: 'line-through' },
});
