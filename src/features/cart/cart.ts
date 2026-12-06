/**
 * Pure cart logic. The Zustand store is a thin wrapper around these
 * functions, which keeps the rules (merging, stock limits, delivery fees)
 * easy to unit-test without rendering anything.
 */
import { FREE_DELIVERY_THRESHOLD_CENTS, getDeliveryMethod } from '@/data/delivery';
import type { DeliveryMethodId, Product } from '@/data/types';
import type { Cents } from '@/lib/money';

/** Hard cap per line, regardless of stock, to keep orders sensible. */
export const MAX_QTY_PER_LINE = 10;

export interface CartLine {
  /** `${productId}:${colourId}:${size}`; one line per variant. */
  key: string;
  productId: string;
  name: string;
  image: string;
  colourId: string;
  colourName: string;
  size: string;
  /** Price captured when added, in cents. */
  unitPriceCents: Cents;
  qty: number;
  /** Stock available for this variant when it was added. */
  maxQty: number;
}

export type NewCartLine = Omit<CartLine, 'key' | 'qty'>;

export function lineKey(productId: string, colourId: string, size: string): string {
  return `${productId}:${colourId}:${size}`;
}

function clampQty(qty: number, maxQty: number): number {
  return Math.max(0, Math.min(Math.floor(qty), maxQty, MAX_QTY_PER_LINE));
}

/** Builds a cart line from a product and a chosen variant. Throws if the variant is invalid. */
export function lineFromProduct(product: Product, colourId: string, size: string): NewCartLine {
  const variant = product.variants.find((v) => v.colourId === colourId && v.size === size);
  if (!variant) throw new Error(`No variant ${colourId}/${size} for ${product.id}`);
  const colour = product.colours.find((c) => c.id === colourId);
  return {
    productId: product.id,
    name: product.name,
    image: product.images[0],
    colourId,
    colourName: colour?.name ?? colourId,
    size,
    unitPriceCents: product.priceCents,
    maxQty: variant.stock,
  };
}

/**
 * Adds `qty` of a variant. Merges with an existing line for the same variant
 * and clamps to available stock. Out-of-stock items are ignored.
 */
export function addItem(lines: readonly CartLine[], item: NewCartLine, qty = 1): CartLine[] {
  const key = lineKey(item.productId, item.colourId, item.size);
  const existing = lines.find((l) => l.key === key);
  if (existing) {
    return lines.map((l) =>
      l.key === key ? { ...l, ...item, key, qty: clampQty(l.qty + qty, item.maxQty) } : l,
    );
  }
  const clamped = clampQty(qty, item.maxQty);
  if (clamped === 0) return [...lines];
  return [...lines, { ...item, key, qty: clamped }];
}

/** Sets a line's quantity. Zero or less removes the line. */
export function updateQty(lines: readonly CartLine[], key: string, qty: number): CartLine[] {
  return lines
    .map((l) => (l.key === key ? { ...l, qty: clampQty(qty, l.maxQty) } : l))
    .filter((l) => l.qty > 0);
}

export function removeItem(lines: readonly CartLine[], key: string): CartLine[] {
  return lines.filter((l) => l.key !== key);
}

/** Puts a removed line back at its original position (used by "Undo"). */
export function restoreItem(lines: readonly CartLine[], line: CartLine, index: number): CartLine[] {
  if (lines.some((l) => l.key === line.key)) return [...lines];
  const next = [...lines];
  next.splice(Math.max(0, Math.min(index, next.length)), 0, line);
  return next;
}

export interface CartTotals {
  itemCount: number;
  subtotalCents: Cents;
  deliveryCents: Cents;
  totalCents: Cents;
  /** How much more to spend for free standard delivery (0 once reached). */
  freeDeliveryRemainingCents: Cents;
  /** 0–1 progress towards the free-delivery threshold. */
  freeDeliveryProgress: number;
}

export function totals(lines: readonly CartLine[], deliveryMethodId: DeliveryMethodId = 'standard'): CartTotals {
  const itemCount = lines.reduce((n, l) => n + l.qty, 0);
  const subtotalCents = lines.reduce((sum, l) => sum + l.unitPriceCents * l.qty, 0);
  const method = getDeliveryMethod(deliveryMethodId);
  const qualifiesForFree = subtotalCents >= FREE_DELIVERY_THRESHOLD_CENTS;
  const deliveryCents =
    itemCount === 0 || (method.freeAboveThreshold && qualifiesForFree) ? 0 : method.feeCents;

  return {
    itemCount,
    subtotalCents,
    deliveryCents,
    totalCents: subtotalCents + deliveryCents,
    freeDeliveryRemainingCents: Math.max(0, FREE_DELIVERY_THRESHOLD_CENTS - subtotalCents),
    freeDeliveryProgress: Math.min(1, subtotalCents / FREE_DELIVERY_THRESHOLD_CENTS),
  };
}
