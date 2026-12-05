import type { Product } from '@/data/types';

export function stockFor(product: Product, colourId: string, size: string): number {
  return product.variants.find((v) => v.colourId === colourId && v.size === size)?.stock ?? 0;
}

/** First colour that has any stock, so the page never opens on a sold-out colour. */
export function defaultColour(product: Product): string {
  const available = product.colours.find((c) =>
    product.variants.some((v) => v.colourId === c.id && v.stock > 0),
  );
  return (available ?? product.colours[0]).id;
}

/** One-size products are pre-selected; everything else requires a choice. */
export function defaultSize(product: Product, colourId: string): string | null {
  if (product.sizes.length !== 1) return null;
  return stockFor(product, colourId, product.sizes[0]) > 0 ? product.sizes[0] : null;
}
