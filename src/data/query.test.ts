import { products } from './catalogue';
import { allSizes, applyQuery, hasSizeInStock, matchesSearch, normalise } from './query';

describe('catalogue integrity', () => {
  it('has unique ids, integer cents prices and valid cross-references', () => {
    const ids = new Set(products.map((p) => p.id));
    expect(ids.size).toBe(products.length);
    for (const p of products) {
      expect(Number.isInteger(p.priceCents)).toBe(true);
      expect(p.images.length).toBeGreaterThan(0);
      p.pairsWith.forEach((id) => expect(ids.has(id)).toBe(true));
      // Every colour/size combination must have a variant entry.
      expect(p.variants).toHaveLength(p.colours.length * p.sizes.length);
    }
  });
});

describe('applyQuery', () => {
  it('filters by category', () => {
    const result = applyQuery(products, { categoryIds: ['beauty'] });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.categoryId === 'beauty')).toBe(true);
  });

  it('filters by an inclusive price range', () => {
    const result = applyQuery(products, { price: { minCents: 20_000, maxCents: 40_000 } });
    expect(result.every((p) => p.priceCents >= 20_000 && p.priceCents <= 40_000)).toBe(true);
  });

  it('only matches sizes that are actually in stock', () => {
    const result = applyQuery(products, { sizes: ['XS'] });
    expect(result.every((p) => hasSizeInStock(p, 'XS'))).toBe(true);
    // The foil dress is sold out in XS in every colour.
    expect(result.find((p) => p.id === 'foil-wrap-dress')).toBeUndefined();
  });

  it('sorts by price ascending and descending', () => {
    const asc = applyQuery(products, { sort: 'price-asc' }).map((p) => p.priceCents);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = applyQuery(products, { sort: 'price-desc' }).map((p) => p.priceCents);
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
  });

  it('sorts newest first', () => {
    const dates = applyQuery(products, { sort: 'newest' }).map((p) => p.addedAt);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('filters by collection', () => {
    const result = applyQuery(products, { collectionId: 'neo-2099' });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.collections.includes('neo-2099'))).toBe(true);
  });

  it('does not mutate the source list', () => {
    const before = products.map((p) => p.id);
    applyQuery(products, { sort: 'price-asc' });
    expect(products.map((p) => p.id)).toEqual(before);
  });
});

describe('search', () => {
  it('ignores case and diacritics', () => {
    expect(normalise('Lamé Crème')).toBe('lame creme');
    const result = applyQuery(products, { search: 'LAMÉ' });
    expect(result.map((p) => p.id)).toContain('disco-corset-mini');
  });

  it('requires every word to match', () => {
    const dress = products.find((p) => p.id === 'foil-wrap-dress')!;
    expect(matchesSearch(dress, 'wrap dress')).toBe(true);
    expect(matchesSearch(dress, 'wrap lipstick')).toBe(false);
  });

  it('searches tags and origin, not just the name', () => {
    expect(applyQuery(products, { search: 'kyoto' }).map((p) => p.id)).toContain('circuit-overshirt');
  });
});

describe('allSizes', () => {
  it('lists sizes in display order', () => {
    expect(allSizes(products).slice(0, 5)).toEqual(['XS', 'S', 'M', 'L', 'XL']);
  });
});
