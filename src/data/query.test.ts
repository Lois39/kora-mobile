import { products } from './catalogue';
import { allSizes, applyQuery, hasSizeInStock, matchesSearch, normalise } from './query';

describe('catalogue integrity', () => {
  it('has unique ids, integer kobo prices and valid cross-references', () => {
    const ids = new Set(products.map((p) => p.id));
    expect(ids.size).toBe(products.length);
    for (const p of products) {
      expect(Number.isInteger(p.priceKobo)).toBe(true);
      expect(p.images.length).toBeGreaterThan(0);
      p.pairsWith.forEach((id) => expect(ids.has(id)).toBe(true));
      // Every colour/size combination must have a variant entry.
      expect(p.variants).toHaveLength(p.colours.length * p.sizes.length);
    }
  });
});

describe('applyQuery', () => {
  it('filters by category', () => {
    const result = applyQuery(products, { categoryIds: ['home'] });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.categoryId === 'home')).toBe(true);
  });

  it('filters by an inclusive price range', () => {
    const result = applyQuery(products, { price: { minKobo: 3_000_000, maxKobo: 6_000_000 } });
    expect(result.every((p) => p.priceKobo >= 3_000_000 && p.priceKobo <= 6_000_000)).toBe(true);
  });

  it('only matches sizes that are actually in stock', () => {
    const result = applyQuery(products, { sizes: ['XS'] });
    expect(result.every((p) => hasSizeInStock(p, 'XS'))).toBe(true);
    // The Ìfẹ dress is sold out in XS in every colour.
    expect(result.find((p) => p.id === 'ife-wrap-dress')).toBeUndefined();
  });

  it('sorts by price ascending and descending', () => {
    const asc = applyQuery(products, { sort: 'price-asc' }).map((p) => p.priceKobo);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    const desc = applyQuery(products, { sort: 'price-desc' }).map((p) => p.priceKobo);
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
  });

  it('sorts newest first', () => {
    const dates = applyQuery(products, { sort: 'newest' }).map((p) => p.addedAt);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('filters by collection', () => {
    const result = applyQuery(products, { collectionId: 'harmattan' });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.collections.includes('harmattan'))).toBe(true);
  });

  it('does not mutate the source list', () => {
    const before = products.map((p) => p.id);
    applyQuery(products, { sort: 'price-asc' });
    expect(products.map((p) => p.id)).toEqual(before);
  });
});

describe('search', () => {
  it('ignores case and Yoruba diacritics', () => {
    expect(normalise('Ìfẹ́')).toBe('ife');
    const result = applyQuery(products, { search: 'ife' });
    expect(result.map((p) => p.id)).toContain('ife-wrap-dress');
  });

  it('requires every word to match', () => {
    const dress = products.find((p) => p.id === 'ife-wrap-dress')!;
    expect(matchesSearch(dress, 'wrap dress')).toBe(true);
    expect(matchesSearch(dress, 'wrap ceramic')).toBe(false);
  });

  it('searches tags and origin, not just the name', () => {
    expect(applyQuery(products, { search: 'abeokuta' }).map((p) => p.id)).toContain('indigo-overshirt');
  });
});

describe('allSizes', () => {
  it('lists sizes in display order', () => {
    expect(allSizes(products).slice(0, 5)).toEqual(['XS', 'S', 'M', 'L', 'XL']);
  });
});
