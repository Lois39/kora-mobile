import { useQuery } from '@tanstack/react-query';

import { api } from './api';
import type { ProductQuery } from './types';

/** Central query-key factory so invalidation and caching stay consistent. */
export const queryKeys = {
  categories: ['categories'] as const,
  collection: (id: string) => ['collection', id] as const,
  products: (query: ProductQuery = {}) => ['products', query] as const,
  product: (id: string) => ['product', id] as const,
  productsByIds: (ids: string[]) => ['products', 'byIds', ids] as const,
};

export function useCategories() {
  return useQuery({ queryKey: queryKeys.categories, queryFn: () => api.getCategories(), staleTime: Infinity });
}

export function useCollection(id: string) {
  return useQuery({ queryKey: queryKeys.collection(id), queryFn: () => api.getCollection(id) });
}

export function useProducts(query: ProductQuery = {}, { enabled = true } = {}) {
  return useQuery({ queryKey: queryKeys.products(query), queryFn: () => api.getProducts(query), enabled });
}

export function useProduct(id: string) {
  return useQuery({ queryKey: queryKeys.product(id), queryFn: () => api.getProduct(id), enabled: !!id });
}

export function useProductsByIds(ids: string[]) {
  return useQuery({
    queryKey: queryKeys.productsByIds(ids),
    queryFn: () => api.getProductsByIds(ids),
    enabled: ids.length > 0,
    placeholderData: (previous) => previous,
  });
}
