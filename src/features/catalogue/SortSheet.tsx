import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';

import { Sheet, Text } from '@/components/ui';
import type { SortOption } from '@/data/types';
import { colors, MIN_TOUCH, spacing } from '@/theme';

import { SORT_OPTIONS } from './filters';

interface SortSheetProps {
  visible: boolean;
  value: SortOption;
  onChange: (value: SortOption) => void;
  onClose: () => void;
}

export function SortSheet({ visible, value, onChange, onClose }: SortSheetProps) {
  return (
    <Sheet visible={visible} title="Sort by" onClose={onClose}>
      {SORT_OPTIONS.map((option) => {
        const selected = option.id === value;
        return (
          <Pressable
            key={option.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onChange(option.id)}
            style={styles.row}
          >
            <Text variant={selected ? 'subheading' : 'body'}>{option.label}</Text>
            {selected && <Ionicons name="checkmark" size={20} color={colors.accent} />}
          </Pressable>
        );
      })}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: -spacing.sm,
  },
});
