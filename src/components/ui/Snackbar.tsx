import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { colors, fonts, radius, spacing } from '@/theme';

import { Text } from './Text';

export interface SnackbarProps {
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss: () => void;
  durationMs?: number;
  /** Distance from the bottom of the parent, e.g. to clear a sticky footer. */
  bottomOffset?: number;
}

/** Transient message with an optional action (e.g. "Undo"); auto-dismisses. */
export function Snackbar({ message, actionLabel, onAction, onDismiss, durationMs = 5000, bottomOffset = spacing.lg }: SnackbarProps) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [message, durationMs, onDismiss]);

  if (!message) return null;

  return (
    <Animated.View
      entering={FadeInDown.duration(220)}
      exiting={FadeOutDown.duration(180)}
      style={[styles.wrap, { bottom: bottomOffset }]}
      pointerEvents="box-none"
    >
      <View style={styles.bar} accessibilityLiveRegion="polite" accessibilityRole="alert">
        <Text variant="small" color="onInverse" style={styles.message}>
          {message}
        </Text>
        {actionLabel && onAction && (
          <Pressable onPress={onAction} accessibilityRole="button" accessibilityLabel={actionLabel} hitSlop={12}>
            <Text variant="smallMedium" style={styles.action}>
              {actionLabel}
            </Text>
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: spacing.lg, right: spacing.lg },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.text,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  message: { flex: 1 },
  action: { color: colors.onInverse, fontFamily: fonts.bodySemiBold, textDecorationLine: 'underline' },
});
