import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { isApiError } from '@/lib/api';
import { useSessionStore } from '@/lib/stores/session';

const NO_RETRY = new Set([
  'unauthorized',
  'forbidden',
  'not_found',
  'validation',
  'invalid_otp',
  'invalid_phone',
  'not_implemented',
]);

function onAnyError(error: unknown) {
  // A dead session anywhere signs the user out; RequireAuth then redirects to /login.
  if (isApiError(error) && error.code === 'unauthorized') {
    useSessionStore.getState().clearSession();
  }
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    queryCache: new QueryCache({ onError: onAnyError }),
    mutationCache: new MutationCache({ onError: onAnyError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 24 * 60 * 60 * 1000,
        // Serve cached data offline instead of erroring immediately.
        networkMode: 'offlineFirst',
        refetchOnWindowFocus: true,
        retry: (count, error) => !(isApiError(error) && NO_RETRY.has(error.code)) && count < 2,
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10_000),
      },
      mutations: {
        networkMode: 'offlineFirst',
        retry: false,
      },
    },
  });
}

/** Query keys in one place so invalidation stays consistent. */
export const queryKeys = {
  me: (token: string | null) => ['me', token] as const,
  services: (tenantId: string) => ['services', tenantId] as const,
  washers: (tenantId: string, branchId?: string | null) => ['washers', tenantId, branchId ?? 'all'] as const,
  subscription: (tenantId: string) => ['subscription', tenantId] as const,
};
