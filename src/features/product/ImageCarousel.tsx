import { Image } from 'expo-image';
import { useState } from 'react';
import { FlatList, StyleSheet, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { imageSource } from '@/data/images';
import { colors, spacing } from '@/theme';

interface ImageCarouselProps {
  images: string[];
  productName: string;
}

/** Full-bleed, paged image carousel with position dots. */
export function ImageCarousel({ images, productName }: ImageCarouselProps) {
  const { width } = useWindowDimensions();
  const height = Math.round(width * 1.25);
  const [index, setIndex] = useState(0);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / width);
    if (next !== index) setIndex(next);
  };

  return (
    <View>
      <FlatList
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={32}
        keyExtractor={(uri) => uri}
        renderItem={({ item, index: i }) => (
          <Image
            source={imageSource(item)}
            style={{ width, height, backgroundColor: colors.surfaceMuted }}
            contentFit="cover"
            transition={200}
            accessibilityLabel={`${productName}, image ${i + 1} of ${images.length}`}
            accessibilityIgnoresInvertColors
          />
        )}
      />
      {images.length > 1 && (
        <View style={styles.dots} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {images.map((uri, i) => (
            <View key={uri} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: {
    position: 'absolute',
    bottom: spacing.lg,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotActive: { width: 18, backgroundColor: colors.accent },
});
