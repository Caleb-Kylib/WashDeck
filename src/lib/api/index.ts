/**
 * The single `api` instance used by the app. Pick the backend with
 * VITE_API_MODE=mock|supabase (see .env.example). Nothing outside /src/lib
 * should import the mock or Supabase modules directly.
 */
import { getAccessToken } from '@/lib/stores/session';
import type { Api } from './types';

export * from './types';

export const apiMode = import.meta.env.VITE_API_MODE ?? 'mock';
/** Every mode except the explicit Supabase mode uses the in-browser mock API. */
export const isMockApiMode = apiMode !== 'supabase';

async function createApi(): Promise<Api> {
  if (apiMode === 'supabase') {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
    if (!url || !key) throw new Error('VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are required when VITE_API_MODE=supabase');
    // Loaded lazily so the mock build does not ship supabase-js and vice versa.
    const [{ createClient }, { createSupabaseApi }] = await Promise.all([
      import('@supabase/supabase-js'),
      import('./supabase/supabaseApi'),
    ]);
    return createSupabaseApi(createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } }));
  }
  const { createMockApi } = await import('./mock/mockApi');
  const latencyMs = import.meta.env.MODE === 'test' ? 0 : Number(import.meta.env.VITE_MOCK_LATENCY_MS ?? 300);
  return createMockApi({ getToken: getAccessToken, latencyMs });
}

const apiPromise = createApi();

/**
 * Proxy so callers can write `api.auth.getMe()` without awaiting the
 * (lazy) backend construction themselves.
 */
function lazyNamespace<K extends keyof Api>(key: K): Api[K] {
  return new Proxy({} as Api[K], {
    get(_target, method: string) {
      return async (...args: unknown[]) => {
        const impl = (await apiPromise)[key] as unknown as Record<string, ((...a: unknown[]) => Promise<unknown>) | undefined>;
        const fn = impl[method];
        if (!fn) throw new Error(`api.${String(key)}.${method} is not implemented`);
        return fn(...args);
      };
    },
  });
}

const NAMESPACES = [
  'auth',
  'tenancy',
  'team',
  'catalog',
  'entries',
  'expenses',
  'mpesa',
  'closing',
  'payroll',
  'customers',
  'audit',
  'billing',
  'platform',
] as const satisfies readonly (keyof Api)[];

export const api = Object.fromEntries(NAMESPACES.map((k) => [k, lazyNamespace(k)])) as unknown as Api;
