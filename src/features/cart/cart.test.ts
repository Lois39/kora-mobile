import { naira } from '@/lib/money';

import {
  addItem,
  lineKey,
  MAX_QTY_PER_LINE,
  removeItem,
  restoreItem,
  totals,
  updateQty,
  type CartLine,
  type NewCartLine,
} from './cart';

const item = (overrides: Partial<NewCartLine> = {}): NewCartLine => ({
  productId: 'ife-wrap-dress',
  name: 'Ìfẹ Wrap Dress',
  image: 'https://example.com/dress.jpg',
  colourId: 'scarlet',
  colourName: 'Scarlet',
  size: 'M',
  unitPriceKobo: naira(68500),
  maxQty: 8,
  ...overrides,
});

describe('addItem', () => {
  it('adds a new line with a deterministic key', () => {
    const lines = addItem([], item());
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ key: 'ife-wrap-dress:scarlet:M', qty: 1 });
  });

  it('merges quantities for the same variant instead of duplicating', () => {
    const lines = addItem(addItem([], item()), item(), 2);
    expect(lines).toHaveLength(1);
    expect(lines[0].qty).toBe(3);
  });

  it('keeps different sizes of the same product as separate lines', () => {
    const lines = addItem(addItem([], item({ size: 'M' })), item({ size: 'L' }));
    expect(lines.map((l) => l.key)).toEqual([lineKey('ife-wrap-dress', 'scarlet', 'M'), lineKey('ife-wrap-dress', 'scarlet', 'L')]);
  });

  it('clamps to available stock', () => {
    const lines = addItem([], item({ maxQty: 2 }), 5);
    expect(lines[0].qty).toBe(2);
  });

  it('clamps to the per-line maximum even with plenty of stock', () => {
    const lines = addItem([], item({ maxQty: 50 }), 25);
    expect(lines[0].qty).toBe(MAX_QTY_PER_LINE);
  });

  it('ignores out-of-stock variants', () => {
    expect(addItem([], item({ maxQty: 0 }))).toEqual([]);
  });

  it('does not mutate the input array', () => {
    const original: CartLine[] = [];
    addItem(original, item());
    expect(original).toEqual([]);
  });
});

describe('updateQty', () => {
  const start = addItem([], item(), 2);
  const key = start[0].key;

  it('sets the quantity', () => {
    expect(updateQty(start, key, 4)[0].qty).toBe(4);
  });

  it('removes the line when quantity drops to zero', () => {
    expect(updateQty(start, key, 0)).toEqual([]);
  });

  it('clamps to stock', () => {
    expect(updateQty(start, key, 99)[0].qty).toBe(8);
  });

  it('leaves other lines untouched', () => {
    const two = addItem(start, item({ size: 'L' }));
    expect(updateQty(two, key, 1)[1]).toBe(two[1]);
  });
});

describe('removeItem / restoreItem', () => {
  it('restores a removed line at its original position', () => {
    let lines = addItem([], item({ size: 'S' }));
    lines = addItem(lines, item({ size: 'M' }));
    lines = addItem(lines, item({ size: 'L' }));
    const removed = lines[1];
    const after = removeItem(lines, removed.key);
    expect(after.map((l) => l.size)).toEqual(['S', 'L']);
    expect(restoreItem(after, removed, 1).map((l) => l.size)).toEqual(['S', 'M', 'L']);
  });

  it('does not duplicate a line that is already back in the cart', () => {
    const lines = addItem([], item());
    expect(restoreItem(lines, lines[0], 0)).toHaveLength(1);
  });
});

describe('totals', () => {
  it('returns zeros for an empty bag, with no delivery charge', () => {
    expect(totals([])).toMatchObject({ itemCount: 0, subtotalKobo: 0, deliveryKobo: 0, totalKobo: 0 });
  });

  it('sums integer kobo exactly and adds standard delivery below the threshold', () => {
    const lines = addItem([], item({ unitPriceKobo: naira(68500) }), 2);
    const t = totals(lines);
    expect(t.subtotalKobo).toBe(13_700_000);
    expect(t.deliveryKobo).toBe(naira(3500));
    expect(t.totalKobo).toBe(13_700_000 + 350_000);
    expect(t.freeDeliveryRemainingKobo).toBe(naira(150000) - naira(137000));
  });

  it('makes standard delivery free at the threshold', () => {
    const lines = addItem([], item({ unitPriceKobo: naira(75000) }), 2);
    const t = totals(lines);
    expect(t.deliveryKobo).toBe(0);
    expect(t.freeDeliveryRemainingKobo).toBe(0);
    expect(t.freeDeliveryProgress).toBe(1);
  });

  it('still charges express delivery above the threshold', () => {
    const lines = addItem([], item({ unitPriceKobo: naira(200000) }));
    expect(totals(lines, 'express').deliveryKobo).toBe(naira(7500));
  });

  it('charges nothing for studio pick-up', () => {
    const lines = addItem([], item());
    expect(totals(lines, 'pickup').deliveryKobo).toBe(0);
  });
});
