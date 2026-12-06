import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { Text } from '@/components/ui';
import { formatPrice, type Cents } from '@/lib/money';
import { colors, radius, spacing } from '@/theme';

interface FreeDeliveryProgressProps {
  progress: number;
  remainingCents: Cents;
}

export function FreeDeliveryProgress({ progress, remainingCents }: FreeDeliveryProgressProps) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.set(withTiming(progress, { duration: 450 }));
  }, [progress, width]);

  const barStyle = useAnimatedStyle(() => ({ width: `${width.get() * 100}%` }));
  const reached = remainingCents === 0;

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
    >
      <Text variant="small" color={reached ? 'success' : 'text'}>
        {reached ? (
          'You’ve unlocked free standard delivery.'
        ) : (
          <>
            Add <Text variant="smallMedium">{formatPrice(remainingCents)}</Text> more for free delivery
          </>
        )}
      </Text>
      <View style={styles.track}>
        <Animated.View style={[styles.bar, reached && styles.barDone, barStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
  },
  track: { height: 6, borderRadius: 3, backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
  bar: { height: 6, borderRadius: 3, backgroundColor: colors.accent },
  barDone: { backgroundColor: colors.success },
});
