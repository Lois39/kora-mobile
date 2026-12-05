import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { Button, Chip, Skeleton, Text } from '@/components/ui';
import { useCategories, useCollection, useProducts } from '@/data/queries';
import { ProductRail } from '@/features/catalogue/ProductRail';
import { colors, radius, spacing } from '@/theme';

const FEATURED_COLLECTION = 'harmattan';
const RAIL_SIZE = 8;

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
        <View style={styles.header}>
          <Text variant="title" style={styles.wordmark} accessibilityRole="header" accessibilityLabel="Kora">
            KORA
          </Text>
          <Text variant="small" color="textMuted">
            Free delivery over ₦150k
          </Text>
        </View>

        {/* Featured collection hero */}
        <View style={styles.heroWrap}>
          {collection.data ? (
            <Link href={{ pathname: '/shop', params: { collection: collection.data.id } }} asChild>
              <Pressable accessibilityRole="link" accessibilityLabel={`${collection.data.title}. Shop the edit`}>
                <Image
                  source={collection.data.image}
                  style={[styles.hero, { height: width * 1.05 }]}
                  contentFit="cover"
                  transition={300}
                  accessibilityIgnoresInvertColors
                />
                <View style={styles.heroOverlay}>
                  <Text variant="caption" color="onDark">
                    {collection.data.kicker}
                  </Text>
                  <Text variant="display" color="onDark">
                    {collection.data.title}
                  </Text>
                  <Text variant="small" color="onDark" style={styles.heroBody}>
                    {collection.data.description}
                  </Text>
                  <View style={styles.heroCta}>
                    <Text variant="smallMedium" color="text">
                      Shop the edit
                    </Text>
                  </View>
                </View>
              </Pressable>
            </Link>
          ) : collection.isError ? (
            <View style={[styles.hero, styles.heroFallback, { height: width * 0.6 }]}>
              <Text variant="heading" align="center">
                Discover the Harmattan Edit
              </Text>
              <Button label="Try again" variant="secondary" onPress={() => collection.refetch()} />
            </View>
          ) : (
            <Skeleton height={width * 1.05} radius={radius.lg} />
          )}
        </View>

        {/* Category chips */}
        <ScrollView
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
        </ScrollView>

        <ProductRail
          title="New in"
          subtitle="Fresh from the workshop this month"
          seeAllHref={{ pathname: '/shop', params: { sort: 'newest' } }}
          products={newIn.data?.slice(0, RAIL_SIZE)}
          isLoading={newIn.isLoading}
          error={newIn.error}
          onRetry={() => newIn.refetch()}
        />

        <View style={styles.story}>
          <Text variant="caption" color="accent">
            Our makers
          </Text>
          <Text variant="italic">
            “Every adire shirt is dyed by hand in Abeokuta. No two come out of the indigo pit the same.”
          </Text>
          <Text variant="small" color="textMuted">
            We work directly with 14 workshops across Nigeria and pay makers before we sell.
          </Text>
        </View>

        <ProductRail
          title="Best sellers"
          subtitle="What Lagos is wearing right now"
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
  wordmark: { letterSpacing: 8 },
  heroWrap: { paddingHorizontal: spacing.xl },
  hero: { width: '100%', borderRadius: radius.lg, backgroundColor: colors.surfaceMuted },
  heroOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.xl,
    gap: spacing.sm,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    backgroundColor: 'rgba(27,25,22,0.38)',
  },
  heroBody: { opacity: 0.92 },
  heroCta: {
    alignSelf: 'flex-start',
    marginTop: spacing.sm,
    backgroundColor: colors.background,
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
    backgroundColor: colors.accentSoft,
    borderRadius: radius.lg,
  },
});
