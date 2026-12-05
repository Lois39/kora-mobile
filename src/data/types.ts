import type { Kobo } from '@/lib/money';

export type CategoryId = 'women' | 'men' | 'accessories' | 'footwear' | 'home';

export interface Category {
  id: CategoryId;
  name: string;
  blurb: string;
}

export interface Colour {
  id: string;
  name: string;
  hex: string;
}

/** A purchasable combination of colour and size, with its own stock level. */
export interface Variant {
  colourId: string;
  size: string;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  categoryId: CategoryId;
  priceKobo: Kobo;
  /** Original price when the item is marked down. */
  compareAtKobo?: Kobo;
  description: string;
  details: string[];
  /** Where and by whom it is made, shown on the product page. */
  origin: string;
  images: string[];
  colours: Colour[];
  sizes: string[];
  variants: Variant[];
  /** ISO date the product was added; drives "New in" and newest sort. */
  addedAt: string;
  /** Units sold in the last 30 days; drives "Best sellers". */
  sold30d: number;
  collections: string[];
  tags: string[];
  /** Product ids suggested under "Complete the look". */
  pairsWith: string[];
}

export interface Collection {
  id: string;
  title: string;
  kicker: string;
  description: string;
  image: string;
}

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc';

export interface PriceRange {
  minKobo?: Kobo;
  maxKobo?: Kobo;
}

export interface ProductQuery {
  categoryIds?: CategoryId[];
  collectionId?: string;
  price?: PriceRange;
  sizes?: string[];
  sort?: SortOption;
  search?: string;
}

export interface Address {
  id: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  landmark?: string;
}

export type DeliveryMethodId = 'standard' | 'express' | 'pickup';

export interface DeliveryMethod {
  id: DeliveryMethodId;
  label: string;
  eta: string;
  feeKobo: Kobo;
  /** Standard delivery becomes free above the threshold. */
  freeAboveThreshold: boolean;
  /** States the method is offered in; undefined means nationwide. */
  states?: string[];
}

export type PaymentDetails =
  | { method: 'card'; brand: string; last4: string }
  | { method: 'pay-on-delivery' };

export type OrderStatus = 'placed' | 'confirmed' | 'dispatched' | 'delivered';
