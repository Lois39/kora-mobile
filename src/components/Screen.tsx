import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

import { Text } from './ui';

interface ScreenProps {
  children: ReactNode;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
}

export function Screen({ children, edges = ['top'], style }: ScreenProps) {
  return (
    <SafeAreaView edges={edges} style={[styles.screen, style]}>
      {children}
    </SafeAreaView>
  );
}

interface ScreenTitleProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}

/** Large editorial title used at the top of each tab. */
export function ScreenTitle({ title, subtitle, right }: ScreenTitleProps) {
  return (
    <View style={styles.titleRow}>
      <View style={styles.titleText}>
        <Text variant="title" accessibilityRole="header">
          {title}
        </Text>
        {subtitle && (
          <Text variant="small" color="textMuted">
            {subtitle}
          </Text>
        )}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  titleText: { flex: 1, gap: 2 },
});
