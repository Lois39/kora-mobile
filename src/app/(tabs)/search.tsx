import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Screen, ScreenTitle } from '@/components/Screen';
import { Chip, EmptyState, Text } from '@/components/ui';
import { useProducts } from '@/data/queries';
import { ProductGrid } from '@/features/catalogue/ProductGrid';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useAppStore } from '@/stores/app-store';
import { colors, fonts, MAX_FONT_SCALE, MIN_TOUCH, radius, spacing } from '@/theme';

const SUGGESTIONS = ['Chrome', 'Visor', 'Sequin', 'Glitter', 'Metallic', 'Sneakers'];
const MIN_QUERY_LENGTH = 2;

export default function SearchScreen() {
  const [input, setInput] = useState('');
  const term = useDebouncedValue(input.trim(), 300);
  const active = term.length >= MIN_QUERY_LENGTH;
  const { data, isLoading, error, refetch, isRefetching } = useProducts({ search: term }, { enabled: active });

  const recent = useAppStore((s) => s.recentSearches);
  const addRecent = useAppStore((s) => s.addRecentSearch);
  const clearRecent = useAppStore((s) => s.clearRecentSearches);

  const runSearch = (value: string) => {
    setInput(value);
    addRecent(value);
  };

  return (
    <Screen>
      <ScreenTitle title="Search" />
      <View style={styles.inputWrap}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={input}
          onChangeText={setInput}
          onSubmitEditing={() => addRecent(input)}
          placeholder="Search chrome, visor, glitter…"
          placeholderTextColor={colors.textSubtle}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel="Search products"
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          style={styles.input}
          testID="search-input"
        />
        {input.length > 0 && (
          <Pressable onPress={() => setInput('')} accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={12}>
            <Ionicons name="close-circle" size={18} color={colors.textSubtle} />
          </Pressable>
        )}
      </View>

      {active ? (
        <ProductGrid
          products={data}
          isLoading={isLoading}
          error={error}
          isRefetching={isRefetching}
          onRetry={() => refetch()}
          header={
            data ? (
              <Text variant="small" color="textMuted" style={styles.count} accessibilityLiveRegion="polite">
                {data.length} {data.length === 1 ? 'result' : 'results'} for “{term}”
              </Text>
            ) : undefined
          }
          empty={
            <EmptyState
              icon="search-outline"
              title={`No results for “${term}”`}
              body="Check the spelling, or try a broader word like “dress” or “bag”."
            />
          }
        />
      ) : (
        <View style={styles.idle}>
          {recent.length > 0 && (
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text variant="caption" color="textMuted" accessibilityRole="header">
                  Recent searches
                </Text>
                <Pressable onPress={clearRecent} accessibilityRole="button" accessibilityLabel="Clear recent searches" hitSlop={12}>
                  <Text variant="smallMedium" style={styles.clear}>
                    Clear
                  </Text>
                </Pressable>
              </View>
              {recent.map((item) => (
                <Pressable
                  key={item}
                  onPress={() => runSearch(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`Search for ${item}`}
                  style={styles.recentRow}
                >
                  <Ionicons name="time-outline" size={18} color={colors.textMuted} />
                  <Text style={styles.flex}>{item}</Text>
                  <Ionicons name="arrow-up-outline" size={16} color={colors.textSubtle} style={styles.diagonal} />
                </Pressable>
              ))}
            </View>
          )}
          <View style={styles.section}>
            <Text variant="caption" color="textMuted" accessibilityRole="header">
              Popular right now
            </Text>
            <View style={styles.chips}>
              {SUGGESTIONS.map((s) => (
                <Chip key={s} label={s} onPress={() => runSearch(s)} />
              ))}
            </View>
          </View>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.xl,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.md,
    minHeight: MIN_TOUCH + 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: { flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.text, paddingVertical: spacing.sm },
  count: { paddingHorizontal: spacing.xl },
  idle: { paddingHorizontal: spacing.xl, gap: spacing.xxl },
  section: { gap: spacing.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  clear: { textDecorationLine: 'underline' },
  recentRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: MIN_TOUCH },
  diagonal: { transform: [{ rotate: '-45deg' }] },
  flex: { flex: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
