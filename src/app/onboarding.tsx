import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Text } from '@/components/ui';
import { imageSource } from '@/data/images';
import { useAppStore } from '@/stores/app-store';
import { colors, radius, spacing } from '@/theme';

const SLIDES = [
  {
    image: 'onboarding-1',
    kicker: 'Welcome to Kora',
    title: 'Fashion from the future, ready to wear now.',
    body: 'Liquid metal, mirrored visors, holographic accessories and beauty that glows. Designed in our New York studio.',
  },
  {
    image: 'onboarding-2',
    kicker: 'Shipped across the US',
    title: 'Free shipping on orders over $500.',
    body: 'Save pieces to your wishlist, check out in three steps and follow every order to your door.',
  },
];

export default function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  const finish = () => {
    completeOnboarding();
    router.replace('/');
  };

  return (
    <View style={styles.root}>
      <Animated.View key={slide.image} entering={FadeIn.duration(400)} style={StyleSheet.absoluteFill}>
        <Image source={imageSource(slide.image)} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityIgnoresInvertColors />
        <View style={styles.scrim} />
      </Animated.View>
      <SafeAreaView style={styles.content}>
        <View style={styles.top}>
          <Text variant="heading" color="onImage" style={styles.wordmark}>
            KORA
          </Text>
          {!isLast && (
            <Pressable onPress={finish} accessibilityRole="button" accessibilityLabel="Skip introduction" hitSlop={12}>
              <Text variant="smallMedium" color="onImage">
                Skip
              </Text>
            </Pressable>
          )}
        </View>
        <View style={styles.card}>
          <Text variant="caption" color="accent">
            {slide.kicker}
          </Text>
          <Text variant="display" accessibilityRole="header">
            {slide.title}
          </Text>
          <Text color="textMuted">{slide.body}</Text>
          <View style={styles.footer}>
            <View style={styles.dots} accessibilityLabel={`Step ${index + 1} of ${SLIDES.length}`}>
              {SLIDES.map((s, i) => (
                <View key={s.image} style={[styles.dot, i === index && styles.dotActive]} />
              ))}
            </View>
            <Button
              label={isLast ? 'Start shopping' : 'Next'}
              variant={isLast ? 'accent' : 'primary'}
              onPress={isLast ? finish : () => setIndex(index + 1)}
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(7,8,11,0.2)' },
  content: { flex: 1, justifyContent: 'space-between', padding: spacing.xl },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  wordmark: { letterSpacing: 8, color: colors.accent },
  card: {
    backgroundColor: 'rgba(7,8,11,0.86)',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
  },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { width: 18, backgroundColor: colors.accent },
});
