import type { ReactElement, ReactNode } from 'react';
import { Easing as RNEasing, Platform, StyleSheet } from 'react-native';
import Animated, { Easing, FadeInRight } from 'react-native-reanimated';

/** Shared timing for every page transition, so the whole app moves the same way. */
export const TRANSITION_MS = 320;
/** Ease-out-quint: a quick start and a soft landing. */
const CURVE = [0.22, 1, 0.36, 1] as const;
/** For React Navigation's own (Animated-based) transitions, e.g. tab switches. */
export const transitionEasing = RNEasing.bezier(...CURVE);

const enter = FadeInRight.duration(TRANSITION_MS).easing(Easing.bezier(...CURVE));

/**
 * Stack `screenLayout`. iOS and Android get native slide transitions from the
 * stack itself; on web the native stack does not animate, so each screen fades
 * and glides in as it mounts instead of appearing abruptly.
 */
export function stackScreenLayout({ children }: { children: ReactNode }): ReactElement {
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <Animated.View entering={enter} style={styles.fill}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
