import { QueryClient } from '@tanstack/react-query';

import { ApiError } from '@/data/api';

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000,
        // Retry transient failures once; a 404 will not fix itself.
        retry: (failureCount, error) => !(error instanceof ApiError && error.status === 404) && failureCount < 1,
      },
    },
  });
}
