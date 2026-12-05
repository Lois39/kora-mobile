import type { CategoryId, PriceRange, ProductQuery, SortOption } from '@/data/types';
import { naira } from '@/lib/money';

export interface PriceBand {
  id: string;
  label: string;
  range: PriceRange;
}

export const PRICE_BANDS: PriceBand[] = [
  { id: 'under-30k', label: 'Under ₦30k', range: { maxKobo: naira(30000) } },
  { id: '30-60k', label: '₦30k – ₦60k', range: { minKobo: naira(30000), maxKobo: naira(60000) } },
  { id: '60-100k', label: '₦60k – ₦100k', range: { minKobo: naira(60000), maxKobo: naira(100000) } },
  { id: 'over-100k', label: 'Over ₦100k', range: { minKobo: naira(100000) } },
];

export const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'newest', label: 'Newest' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
];

export interface CatalogueFilters {
  categoryIds: CategoryId[];
  priceBandId: string | null;
  sizes: string[];
}

export const EMPTY_FILTERS: CatalogueFilters = { categoryIds: [], priceBandId: null, sizes: [] };

export function activeFilterCount(f: CatalogueFilters): number {
  return f.categoryIds.length + (f.priceBandId ? 1 : 0) + f.sizes.length;
}

export function toProductQuery(
  filters: CatalogueFilters,
  sort: SortOption,
  collectionId?: string,
): ProductQuery {
  return {
    categoryIds: filters.categoryIds.length ? filters.categoryIds : undefined,
    price: PRICE_BANDS.find((b) => b.id === filters.priceBandId)?.range,
    sizes: filters.sizes.length ? filters.sizes : undefined,
    sort,
    collectionId,
  };
}

export function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
