/**
 * Typed client over the mock catalogue. It behaves like a network API:
 * every call is async, takes a random 250–750 ms, and fails occasionally so
 * loading, error and retry states are exercised during normal use.
 *
 * Swapping in a real backend means re-implementing `KoraApi` with `fetch`;
 * screens only talk to it through the TanStack Query hooks in `queries.ts`.
 */
import { categories, collections, products } from './catalogue';
import { applyQuery } from './query';
import type {
  Address,
  Category,
  Collection,
  DeliveryMethodId,
  PaymentDetails,
  Product,
  ProductQuery,
} from './types';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface PlaceOrderInput {
  lineCount: number;
  totalCents: number;
  address: Address;
  deliveryMethodId: DeliveryMethodId;
  payment: PaymentDetails;
}

export interface KoraApi {
  getCategories(): Promise<Category[]>;
  getCollection(id: string): Promise<Collection>;
  getProducts(query?: ProductQuery): Promise<Product[]>;
  getProduct(id: string): Promise<Product>;
  getProductsByIds(ids: string[]): Promise<Product[]>;
  placeOrder(input: PlaceOrderInput): Promise<{ orderId: string; placedAt: string }>;
}

export interface MockApiOptions {
  minLatencyMs?: number;
  maxLatencyMs?: number;
  /** Probability (0–1) that a read request fails with a 503. */
  failureRate?: number;
  random?: () => number;
}

export function createMockApi({
  minLatencyMs = 250,
  maxLatencyMs = 750,
  failureRate = 0.08,
  random = Math.random,
}: MockApiOptions = {}): KoraApi {
  async function respond<T>(produce: () => T, { canFail = true } = {}): Promise<T> {
    const latency = minLatencyMs + random() * (maxLatencyMs - minLatencyMs);
    await new Promise((resolve) => setTimeout(resolve, latency));
    if (canFail && random() < failureRate) {
      throw new ApiError('The Kora service is temporarily unavailable.', 503);
    }
    // Hand out copies so callers can never mutate the "server" data.
    return JSON.parse(JSON.stringify(produce())) as T;
  }

  function findProduct(id: string): Product {
    const product = products.find((p) => p.id === id);
    if (!product) throw new ApiError(`Product "${id}" was not found.`, 404);
    return product;
  }

  return {
    getCategories: () => respond(() => categories),
    getCollection: (id) =>
      respond(() => {
        const collection = collections.find((c) => c.id === id);
        if (!collection) throw new ApiError(`Collection "${id}" was not found.`, 404);
        return collection;
      }),
    getProducts: (query) => respond(() => applyQuery(products, query)),
    getProduct: (id) => respond(() => findProduct(id)),
    getProductsByIds: (ids) =>
      respond(() => ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p)),
    // Orders never fail randomly: a flaky checkout would only frustrate a demo.
    placeOrder: (input) =>
      respond(
        () => {
          if (input.lineCount === 0) throw new ApiError('Your bag is empty.', 422);
          const orderId = `KR-${Math.floor(100000 + random() * 900000)}`;
          return { orderId, placedAt: new Date().toISOString() };
        },
        { canFail: false },
      ),
  };
}

export const api: KoraApi = createMockApi();
