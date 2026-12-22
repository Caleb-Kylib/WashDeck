/**
 * Last-write-wins conflict resolution for records edited offline.
 *
 * A conflict exists when the server copy changed after the client last saw it
 * (server.version >= incoming.version). The newer `updatedAt` wins; ties go to
 * the server so every device converges on the same value.
 */
export interface Versioned {
  id: string;
  version: number;
  updatedAt: string;
}

export interface Resolution<T extends Versioned> {
  winner: 'incoming' | 'server';
  conflict: boolean;
  /** The record to store, with the version bumped when the incoming write wins. */
  record: T;
}

export function resolveWrite<T extends Versioned>(incoming: T, server: T | undefined): Resolution<T> {
  if (!server) return { winner: 'incoming', conflict: false, record: { ...incoming, version: Math.max(1, incoming.version) } };
  const conflict = server.version >= incoming.version;
  if (!conflict) return { winner: 'incoming', conflict: false, record: { ...incoming, version: server.version + 1 } };
  if (Date.parse(incoming.updatedAt) > Date.parse(server.updatedAt)) {
    return { winner: 'incoming', conflict: true, record: { ...incoming, version: server.version + 1 } };
  }
  return { winner: 'server', conflict: true, record: server };
}

/** Field-level diff for audit events. Ignores bookkeeping fields. */
export function diffFields(
  before: Record<string, unknown> | undefined,
  after: Record<string, unknown>,
  ignore: readonly string[] = ['updatedAt', 'version', 'createdAt'],
): { field: string; from: unknown; to: unknown }[] {
  if (!before) return [];
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  const out: { field: string; from: unknown; to: unknown }[] = [];
  for (const k of keys) {
    if (ignore.includes(k)) continue;
    if (JSON.stringify(before[k]) !== JSON.stringify(after[k])) out.push({ field: k, from: before[k] ?? null, to: after[k] ?? null });
  }
  return out;
}

/** Exponential backoff with full jitter, in ms. attempt starts at 1. */
export function backoffDelay(attempt: number, baseMs = 1000, maxMs = 5 * 60_000, random: () => number = Math.random): number {
  const ceiling = Math.min(maxMs, baseMs * 2 ** Math.max(0, attempt - 1));
  return Math.round(ceiling / 2 + random() * (ceiling / 2));
}
