import type { CategoryId, PriceRange, ProductQuery, SortOption } from '@/data/types';
import { usd } from '@/lib/money';

export interface PriceBand {
  id: string;
  label: string;
  range: PriceRange;
}

export const PRICE_BANDS: PriceBand[] = [
  { id: 'under-200', label: 'Under $200', range: { maxCents: usd(200) } },
  { id: '200-400', label: '$200 – $400', range: { minCents: usd(200), maxCents: usd(400) } },
  { id: '400-700', label: '$400 – $700', range: { minCents: usd(400), maxCents: usd(700) } },
  { id: 'over-700', label: 'Over $700', range: { minCents: usd(700) } },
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
