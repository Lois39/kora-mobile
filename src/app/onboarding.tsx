import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Text } from '@/components/ui';
import { photo } from '@/data/catalogue';
import { useAppStore } from '@/stores/app-store';
import { colors, radius, spacing } from '@/theme';

const SLIDES = [
  {
    image: photo('1619086303291-0ef7699e4b31'),
    kicker: 'Welcome to Kora',
    title: 'Modern African style, made by hand.',
    body: 'Ready-to-wear, accessories and homeware from independent makers in Lagos, Aba, Abeokuta and beyond.',
  },
  {
    image: photo('1589156280159-27698a70f29e'),
    kicker: 'Delivered nationwide',
    title: 'Free delivery on orders over ₦150,000.',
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
        <Image source={slide.image} style={StyleSheet.absoluteFill} contentFit="cover" accessibilityIgnoresInvertColors />
        <View style={styles.scrim} />
      </Animated.View>
      <SafeAreaView style={styles.content}>
        <View style={styles.top}>
          <Text variant="heading" color="onDark" style={styles.wordmark}>
            KORA
          </Text>
          {!isLast && (
            <Pressable onPress={finish} accessibilityRole="button" accessibilityLabel="Skip introduction" hitSlop={12}>
              <Text variant="smallMedium" color="onDark">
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
  root: { flex: 1, backgroundColor: colors.text },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(27,25,22,0.25)' },
  content: { flex: 1, justifyContent: 'space-between', padding: spacing.xl },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  wordmark: { letterSpacing: 6 },
  card: { backgroundColor: colors.background, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.md },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },
  dotActive: { width: 18, backgroundColor: colors.text },
});
