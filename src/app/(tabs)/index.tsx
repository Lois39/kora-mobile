import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Screen } from '@/components/Screen';
import { Button, Chip, Skeleton, Text } from '@/components/ui';
import { imageSource } from '@/data/images';
import { useCategories, useCollection, useProducts } from '@/data/queries';
import { ProductRail } from '@/features/catalogue/ProductRail';
import { colors, radius, spacing } from '@/theme';

const FEATURED_COLLECTION = 'neo-2099';
const RAIL_SIZE = 8;

/** Sections rise into place one after another when the screen first mounts. */
const rise = (order: number) => FadeInDown.duration(520).delay(80 * order).springify().damping(18);

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const collection = useCollection(FEATURED_COLLECTION);
  const categories = useCategories();
  const newIn = useProducts({ sort: 'newest' });
  const bestSellers = useProducts({ sort: 'featured' });

  const refreshing = newIn.isRefetching || bestSellers.isRefetching;
  const onRefresh = () => {
    collection.refetch();
    newIn.refetch();
    bestSellers.refetch();
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      >
        <Animated.View entering={rise(0)} style={styles.header}>
          <Text variant="title" style={styles.wordmark} accessibilityRole="header" accessibilityLabel="Kora">
            KORA
          </Text>
          <Text variant="small" color="textMuted">
            Free shipping over $500
          </Text>
        </Animated.View>

        {/* Featured collection hero */}
        <Animated.View entering={rise(1)} style={styles.heroWrap}>
          {collection.data ? (
            <Link href={{ pathname: '/shop', params: { collection: collection.data.id } }} asChild>
              <Pressable accessibilityRole="link" accessibilityLabel={`${collection.data.title}. Shop the edit`}>
                <Image
                  source={imageSource(collection.data.image)}
                  style={[styles.hero, { height: width * 1.05 }]}
                  contentFit="cover"
                  transition={300}
                  accessibilityIgnoresInvertColors
                />
                <View style={styles.heroOverlay}>
                  <Text variant="caption" color="onImage">
                    {collection.data.kicker}
                  </Text>
                  <Text variant="display" color="onImage">
                    {collection.data.title}
                  </Text>
                  <Text variant="small" color="onImage" style={styles.heroBody}>
                    {collection.data.description}
                  </Text>
                  <View style={styles.heroCta}>
                    <Text variant="smallMedium" color="onAccent">
                      Shop the edit →
                    </Text>
                  </View>
                </View>
              </Pressable>
            </Link>
          ) : collection.isError ? (
            <View style={[styles.hero, styles.heroFallback, { height: width * 0.6 }]}>
              <Text variant="heading" align="center">
                Discover Neo 2099
              </Text>
              <Button label="Try again" variant="secondary" onPress={() => collection.refetch()} />
            </View>
          ) : (
            <Skeleton height={width * 1.05} radius={radius.lg} />
          )}
        </Animated.View>

        {/* Category chips */}
        <Animated.ScrollView
          entering={rise(2)}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          accessibilityLabel="Shop by category"
        >
          <Chip label="Shop all" onPress={() => router.push('/shop')} />
          {categories.data
            ? categories.data.map((c) => (
                <Chip
                  key={c.id}
                  label={c.name}
                  onPress={() => router.push({ pathname: '/shop', params: { category: c.id } })}
                />
              ))
            : [0, 1, 2, 3].map((i) => <Skeleton key={i} width={84} height={38} radius={radius.pill} />)}
        </Animated.ScrollView>

        <Animated.View entering={rise(3)}>
          <ProductRail
          title="New in"
          subtitle="Just landed from the studio"
          seeAllHref={{ pathname: '/shop', params: { sort: 'newest' } }}
          products={newIn.data?.slice(0, RAIL_SIZE)}
          isLoading={newIn.isLoading}
          error={newIn.error}
          onRetry={() => newIn.refetch()}
          />
        </Animated.View>

        <Animated.View entering={rise(4)} style={styles.story}>
          <Text variant="caption" color="accent">
            Dress for what’s next
          </Text>
          <Text variant="italic">
            “We design for the person who shows up a little ahead of everyone else: mirrored, iridescent, impossible
            to ignore.”
          </Text>
          <Text variant="small" color="textMuted">
            Clothing, accessories and beauty in liquid metal, holographic shine and technical fabrics.
          </Text>
        </Animated.View>

        <ProductRail
          title="Best sellers"
          subtitle="What everyone is wearing right now"
          seeAllHref={{ pathname: '/shop', params: { sort: 'featured' } }}
          products={bestSellers.data?.slice(0, RAIL_SIZE)}
          isLoading={bestSellers.isLoading}
          error={bestSellers.error}
          onRetry={() => bestSellers.refetch()}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxxl, gap: spacing.xl },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
  },
  wordmark: { letterSpacing: 10, color: colors.accent },
  heroWrap: { paddingHorizontal: spacing.xl },
  hero: { width: '100%', borderRadius: radius.lg, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border },
  heroOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.xl,
    gap: spacing.sm,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    backgroundColor: colors.scrim,
  },
  heroBody: { opacity: 0.92 },
  heroCta: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  heroFallback: { alignItems: 'center', justifyContent: 'center', gap: spacing.lg, padding: spacing.xl },
  chips: { paddingHorizontal: spacing.xl, gap: spacing.sm },
  story: {
    marginHorizontal: spacing.xl,
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 3,
    borderLeftColor: colors.accent,
  },
});
