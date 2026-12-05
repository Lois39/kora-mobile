import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import { colors, spacing } from '@/theme';

const STEPS = ['Address', 'Delivery', 'Payment'];

export function StepIndicator({ step }: { step: 1 | 2 | 3 }) {
  return (
    <View style={styles.wrap} accessible accessibilityLabel={`Step ${step} of 3: ${STEPS[step - 1]}`}>
      <View style={styles.bars}>
        {STEPS.map((label, i) => (
          <View key={label} style={[styles.bar, i < step && styles.barDone]} />
        ))}
      </View>
      <View style={styles.labels}>
        {STEPS.map((label, i) => (
          <Text key={label} variant="caption" color={i < step ? 'text' : 'textSubtle'}>
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm, paddingHorizontal: spacing.xl, paddingBottom: spacing.lg },
  bars: { flexDirection: 'row', gap: spacing.xs },
  bar: { flex: 1, height: 3, borderRadius: 2, backgroundColor: colors.border },
  barDone: { backgroundColor: colors.accent },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
});
