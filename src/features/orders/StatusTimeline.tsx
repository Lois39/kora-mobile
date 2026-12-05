import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui';
import type { OrderStatus } from '@/data/types';
import { colors, spacing } from '@/theme';

import { ORDER_STEPS, stepIndex } from './status';

export function StatusTimeline({ status }: { status: OrderStatus }) {
  const current = stepIndex(status);
  return (
    <View accessibilityLabel={`Order status: ${ORDER_STEPS[current].label}`}>
      {ORDER_STEPS.map((step, i) => {
        const done = i <= current;
        const isLast = i === ORDER_STEPS.length - 1;
        return (
          <View key={step.status} style={styles.step}>
            <View style={styles.rail}>
              <View style={[styles.node, done && styles.nodeDone]}>
                {done && <Ionicons name="checkmark" size={12} color={colors.onAccent} />}
              </View>
              {!isLast && <View style={[styles.line, i < current && styles.lineDone]} />}
            </View>
            <View style={styles.text}>
              <Text variant={i === current ? 'subheading' : 'bodyMedium'} color={done ? 'text' : 'textSubtle'}>
                {step.label}
              </Text>
              <Text variant="small" color={done ? 'textMuted' : 'textSubtle'}>
                {step.description}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: spacing.md },
  rail: { alignItems: 'center', width: 20 },
  node: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeDone: { backgroundColor: colors.success, borderColor: colors.success },
  line: { flex: 1, width: 2, backgroundColor: colors.border, marginVertical: 2 },
  lineDone: { backgroundColor: colors.success },
  text: { flex: 1, paddingBottom: spacing.xl, gap: 2 },
});
