import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyState, Text } from '@/components/ui';
import { categories, collections } from '@/data/catalogue';
import { useProducts } from '@/data/queries';
import type { CategoryId, SortOption } from '@/data/types';
import { FilterSheet } from '@/features/catalogue/FilterSheet';
import {
  activeFilterCount,
  EMPTY_FILTERS,
  SORT_OPTIONS,
  toProductQuery,
  type CatalogueFilters,
} from '@/features/catalogue/filters';
import { ProductGrid } from '@/features/catalogue/ProductGrid';
import { SortSheet } from '@/features/catalogue/SortSheet';
import { colors, MIN_TOUCH, radius, spacing } from '@/theme';

type Params = { category?: string; collection?: string; sort?: string };

const isCategoryId = (v: string | undefined): v is CategoryId => categories.some((c) => c.id === v);
const isSort = (v: string | undefined): v is SortOption => SORT_OPTIONS.some((o) => o.id === v);

export default function ShopScreen() {
  const params = useLocalSearchParams<Params>();
  const collection = collections.find((c) => c.id === params.collection);

  const [filters, setFilters] = useState<CatalogueFilters>(() => ({
    ...EMPTY_FILTERS,
    categoryIds: isCategoryId(params.category) ? [params.category] : [],
  }));
  const [sort, setSort] = useState<SortOption>(isSort(params.sort) ? params.sort : 'featured');
  const [sheet, setSheet] = useState<'filter' | 'sort' | null>(null);

  const query = useMemo(() => toProductQuery(filters, sort, collection?.id), [filters, sort, collection?.id]);
  const { data, isLoading, error, refetch, isRefetching } = useProducts(query);

  const filterCount = activeFilterCount(filters);
  const singleCategory =
    filters.categoryIds.length === 1 ? categories.find((c) => c.id === filters.categoryIds[0]) : undefined;
  const title = collection?.title ?? singleCategory?.name ?? 'Shop all';
  const sortLabel = SORT_OPTIONS.find((o) => o.id === sort)?.label;

  const header = (
    <View style={styles.toolbar}>
      <Text variant="small" color="textMuted" accessibilityLiveRegion="polite">
        {isLoading ? 'Loading…' : `${data?.length ?? 0} pieces`}
      </Text>
      <View style={styles.actions}>
        <ToolbarButton icon="swap-vertical" label={sortLabel ?? 'Sort'} a11y={`Sort, currently ${sortLabel}`} onPress={() => setSheet('sort')} />
        <ToolbarButton
          icon="options-outline"
          label={filterCount ? `Filter (${filterCount})` : 'Filter'}
          a11y={filterCount ? `Filter, ${filterCount} active` : 'Filter'}
          active={filterCount > 0}
          onPress={() => setSheet('filter')}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.flex}>
      <Stack.Screen options={{ title }} />
      <ProductGrid
        products={data}
        isLoading={isLoading}
        error={error}
        onRetry={() => refetch()}
        isRefetching={isRefetching}
        header={header}
        empty={
          <EmptyState
            icon="funnel-outline"
            title="Nothing matches yet"
            body="Try removing a filter or choosing a different size."
            actionLabel="Clear filters"
            onAction={() => setFilters(EMPTY_FILTERS)}
          />
        }
      />
      <FilterSheet
        visible={sheet === 'filter'}
        initial={filters}
        onClose={() => setSheet(null)}
        onApply={(next) => {
          setFilters(next);
          setSheet(null);
        }}
      />
      <SortSheet
        visible={sheet === 'sort'}
        value={sort}
        onClose={() => setSheet(null)}
        onChange={(next) => {
          setSort(next);
          setSheet(null);
        }}
      />
    </View>
  );
}

interface ToolbarButtonProps {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  a11y: string;
  active?: boolean;
  onPress: () => void;
}

function ToolbarButton({ icon, label, a11y, active, onPress }: ToolbarButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      style={[styles.toolbarButton, active && styles.toolbarButtonActive]}
    >
      <Ionicons name={icon} size={16} color={active ? colors.onInverse : colors.text} />
      <Text variant="smallMedium" color={active ? 'onInverse' : 'text'} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  actions: { flexDirection: 'row', gap: spacing.sm, flexShrink: 1 },
  toolbarButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: MIN_TOUCH - 6,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexShrink: 1,
  },
  toolbarButtonActive: { backgroundColor: colors.text, borderColor: colors.text },
});
