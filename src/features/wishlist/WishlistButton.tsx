import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Platform, Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';

import { useIsWishlisted, useWishlistStore } from '@/stores/wishlist-store';
import { colors, radius } from '@/theme';

interface WishlistButtonProps {
  productId: string;
  productName: string;
  size?: 'sm' | 'md';
}

/** Heart toggle with a small spring "pop" when an item is saved. */
export function WishlistButton({ productId, productName, size = 'sm' }: WishlistButtonProps) {
  const saved = useIsWishlisted(productId);
  const toggle = useWishlistStore((s) => s.toggle);
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const dimension = size === 'sm' ? 32 : 44;

  const onPress = () => {
    if (!saved) {
      scale.set(withSequence(withSpring(1.3, { damping: 8, stiffness: 400 }), withSpring(1)));
      if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    toggle(productId);
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`}
      accessibilityState={{ selected: saved }}
      onPress={onPress}
      hitSlop={size === 'sm' ? 8 : 4}
      style={[styles.button, { width: dimension, height: dimension }]}
    >
      <Animated.View style={animatedStyle}>
        <Ionicons
          name={saved ? 'heart' : 'heart-outline'}
          size={size === 'sm' ? 18 : 22}
          color={saved ? colors.accent : colors.text}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
