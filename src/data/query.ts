import type { Product, ProductQuery, SortOption } from './types';

/** Normalises text for search: lower-case, accents stripped (Ìfẹ -> ife). */
export function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function matchesSearch(product: Product, term: string): boolean {
  const needle = normalise(term);
  if (!needle) return true;
  const haystack = normalise(
    [product.name, product.description, product.categoryId, product.origin, ...product.tags].join(' '),
  );
  return needle.split(/\s+/).every((word) => haystack.includes(word));
}

/** True when the product has at least one in-stock variant in the given size. */
export function hasSizeInStock(product: Product, size: string): boolean {
  return product.variants.some((v) => v.size === size && v.stock > 0);
}

export function isSoldOut(product: Product): boolean {
  return product.variants.every((v) => v.stock === 0);
}

const sorters: Record<SortOption, (a: Product, b: Product) => number> = {
  featured: (a, b) => b.sold30d - a.sold30d,
  newest: (a, b) => b.addedAt.localeCompare(a.addedAt),
  'price-asc': (a, b) => a.priceCents - b.priceCents,
  'price-desc': (a, b) => b.priceCents - a.priceCents,
};

/**
 * Applies filters and sorting. Pure, so the mock API and the unit tests share
 * exactly the same behaviour a real backend would be expected to provide.
 */
export function applyQuery(products: readonly Product[], query: ProductQuery = {}): Product[] {
  const { categoryIds, collectionId, price, sizes, sort = 'featured', search } = query;

  return products
    .filter((p) => !categoryIds?.length || categoryIds.includes(p.categoryId))
    .filter((p) => !collectionId || p.collections.includes(collectionId))
    .filter((p) => price?.minCents === undefined || p.priceCents >= price.minCents)
    .filter((p) => price?.maxCents === undefined || p.priceCents <= price.maxCents)
    .filter((p) => !sizes?.length || sizes.some((s) => hasSizeInStock(p, s)))
    .filter((p) => !search || matchesSearch(p, search))
    .sort(sorters[sort]);
}

/** Every distinct size in the catalogue, in a sensible display order. */
export function allSizes(products: readonly Product[]): string[] {
  const order = ['XS', 'S', 'M', 'L', 'XL', '39', '40', '41', '42', '43', '44', 'One size'];
  const present = new Set(products.flatMap((p) => p.sizes));
  return order.filter((s) => present.has(s));
}
