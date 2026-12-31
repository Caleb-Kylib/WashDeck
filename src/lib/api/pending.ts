/**
 * Typed stubs for API methods that are declared in the contract but not built
 * yet. A stub rejects with `ApiError('not_implemented')`, which the UI shows as
 * "This feature isn't available yet", so a half-built screen fails visibly and
 * the type checker still proves every adapter satisfies `Api`.
 *
 * Replace each stub with a real implementation in the phase that builds it.
 */
import { ApiError } from './types';

/** A single unbuilt method. Assignable to any async method signature. */
export function pending(method: string): () => Promise<never> {
  return () => Promise.reject(new ApiError('not_implemented', `api.${method} is not implemented yet`));
}

/**
 * A whole unbuilt namespace. `methods` must list every method of `T`
 * (enforced by the `Record` type), so adding a method to the contract fails
 * type-checking until the stub list is updated too.
 */
export function pendingNamespace<T extends object>(namespace: string, methods: Record<keyof T & string, true>): T {
  const entries = Object.keys(methods).map((method) => [method, pending(`${namespace}.${method}`)] as const);
  return Object.fromEntries(entries) as T;
}
