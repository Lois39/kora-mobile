import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Sheet, Text } from '@/components/ui';
import { NIGERIAN_STATES } from '@/data/delivery';
import { colors, MIN_TOUCH, radius, spacing } from '@/theme';

interface StatePickerProps {
  value: string;
  onChange: (state: string) => void;
  error?: string;
}

export function StatePicker({ value, onChange, error }: StatePickerProps) {
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.wrap}>
      <Text variant="smallMedium" color="textMuted">
        State
      </Text>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={value ? `State, ${value}. Change` : 'Choose state'}
        style={[styles.field, !!error && styles.fieldError]}
      >
        <Text color={value ? 'text' : 'textSubtle'}>{value || 'Choose a state'}</Text>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>
      {error && (
        <Text variant="small" color="danger">
          {error}
        </Text>
      )}
      <Sheet visible={open} title="Choose a state" onClose={() => setOpen(false)}>
        <View>
          {NIGERIAN_STATES.map((state) => (
            <Pressable
              key={state}
              accessibilityRole="radio"
              accessibilityState={{ checked: state === value }}
              onPress={() => {
                onChange(state);
                setOpen(false);
              }}
              style={styles.row}
            >
              <Text variant={state === value ? 'subheading' : 'body'}>{state}</Text>
              {state === value && <Ionicons name="checkmark" size={18} color={colors.accent} />}
            </Pressable>
          ))}
        </View>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  field: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldError: { borderColor: colors.danger },
  row: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
});
