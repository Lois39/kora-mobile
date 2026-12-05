import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, Chip, Sheet, Text } from '@/components/ui';
import { categories, products } from '@/data/catalogue';
import { allSizes } from '@/data/query';
import { spacing } from '@/theme';

import { EMPTY_FILTERS, PRICE_BANDS, toggle, type CatalogueFilters } from './filters';

// Sizes are static catalogue metadata (like a facet list a backend would
// return alongside results), so reading them directly is acceptable here.
const SIZES = allSizes(products);

interface FilterSheetProps {
  visible: boolean;
  initial: CatalogueFilters;
  onApply: (filters: CatalogueFilters) => void;
  onClose: () => void;
}

/**
 * Edits a draft copy of the filters and only commits on "Show results", so
 * the grid behind does not refetch on every tap.
 */
export function FilterSheet({ visible, initial, onApply, onClose }: FilterSheetProps) {
  const [draft, setDraft] = useState(initial);
  const [wasVisible, setWasVisible] = useState(visible);

  // Start from the applied filters each time the sheet opens, discarding
  // anything left over from a previous, cancelled edit.
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (visible) setDraft(initial);
  }

  return (
    <Sheet
      visible={visible}
      title="Filter"
      onClose={onClose}
      footer={
        <View style={styles.footer}>
          <Button label="Clear" variant="secondary" onPress={() => setDraft(EMPTY_FILTERS)} style={styles.flex} />
          <Button label="Show results" onPress={() => onApply(draft)} style={styles.flex} />
        </View>
      }
    >
      <FilterGroup title="Category">
        {categories.map((c) => (
          <Chip
            key={c.id}
            label={c.name}
            selected={draft.categoryIds.includes(c.id)}
            onPress={() => setDraft((d) => ({ ...d, categoryIds: toggle(d.categoryIds, c.id) }))}
          />
        ))}
      </FilterGroup>
      <FilterGroup title="Price">
        {PRICE_BANDS.map((b) => (
          <Chip
            key={b.id}
            label={b.label}
            selected={draft.priceBandId === b.id}
            onPress={() => setDraft((d) => ({ ...d, priceBandId: d.priceBandId === b.id ? null : b.id }))}
          />
        ))}
      </FilterGroup>
      <FilterGroup title="Size in stock">
        {SIZES.map((s) => (
          <Chip
            key={s}
            label={s}
            accessibilityLabel={`Size ${s}`}
            selected={draft.sizes.includes(s)}
            onPress={() => setDraft((d) => ({ ...d, sizes: toggle(d.sizes, s) }))}
          />
        ))}
      </FilterGroup>
    </Sheet>
  );
}

function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      <Text variant="caption" color="textMuted" accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.chips}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  footer: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});
