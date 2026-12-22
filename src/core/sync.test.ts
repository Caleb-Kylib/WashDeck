import { describe, expect, it } from 'vitest';
import { backoffDelay, diffFields, resolveWrite } from './sync';

const rec = (version: number, updatedAt: string, amount = 500) => ({ id: 'e1', version, updatedAt, amount });

describe('resolveWrite (last-write-wins)', () => {
  it('accepts new records', () => {
    expect(resolveWrite(rec(1, '2026-12-18T10:00:00+03:00'), undefined)).toMatchObject({ winner: 'incoming', conflict: false });
  });

  it('accepts a normal update and bumps the version', () => {
    const r = resolveWrite(rec(2, '2026-12-18T10:05:00+03:00', 800), rec(1, '2026-12-18T10:00:00+03:00'));
    expect(r).toMatchObject({ winner: 'incoming', conflict: false, record: { version: 2, amount: 800 } });
  });

  it('lets the newer write win a conflict', () => {
    const server = rec(3, '2026-12-18T10:10:00+03:00', 700);
    const newer = resolveWrite(rec(2, '2026-12-18T10:20:00+03:00', 800), server);
    expect(newer).toMatchObject({ winner: 'incoming', conflict: true, record: { version: 4, amount: 800 } });
    const older = resolveWrite(rec(2, '2026-12-18T10:05:00+03:00', 800), server);
    expect(older).toMatchObject({ winner: 'server', conflict: true, record: { amount: 700 } });
  });

  it('is idempotent for a retried identical write', () => {
    const first = resolveWrite(rec(1, '2026-12-18T10:00:00+03:00'), undefined).record;
    const retry = resolveWrite(rec(1, '2026-12-18T10:00:00+03:00'), first);
    expect(retry).toMatchObject({ winner: 'server', record: first });
  });
});

describe('diffFields', () => {
  it('lists changed fields only', () => {
    expect(diffFields({ amount: 500, plate: 'KDA 123X', version: 1 }, { amount: 800, plate: 'KDA 123X', version: 2 })).toEqual([
      { field: 'amount', from: 500, to: 800 },
    ]);
    expect(diffFields(undefined, { a: 1 })).toEqual([]);
  });
});

describe('backoffDelay', () => {
  it('grows exponentially and is capped', () => {
    const max = () => 1;
    expect(backoffDelay(1, 1000, 60_000, max)).toBe(1000);
    expect(backoffDelay(3, 1000, 60_000, max)).toBe(4000);
    expect(backoffDelay(20, 1000, 60_000, max)).toBe(60_000);
    expect(backoffDelay(3, 1000, 60_000, () => 0)).toBe(2000);
  });
});
