import { describe, expect, it } from 'vitest';
import { isCleanMatch, reconcile } from './reconcile';
import { at, entry, tx } from './testFixtures';

const mpesa = (o: Parameters<typeof entry>[0] = {}) => entry({ paymentMethod: 'mpesa', ...o });

describe('reconcile: exact matches', () => {
  it('matches by amount within the time window and computes totals', () => {
    const entries = [
      mpesa({ id: 'e1', amount: 800, time: '10:00' }),
      mpesa({ id: 'e2', amount: 1500, time: '11:00' }),
      entry({ id: 'e3', amount: 500, paymentMethod: 'cash' }),
    ];
    const txs = [
      tx({ id: 't1', amount: 800, receivedAt: at('10:04') }),
      tx({ id: 't2', amount: 1500, receivedAt: at('11:30') }),
    ];

    const r = reconcile(entries, txs);

    expect(r.matched).toHaveLength(2);
    expect(r.matched.find((m) => m.entryId === 'e1')).toMatchObject({
      transactionIds: ['t1'],
      method: 'amount_time',
      confidence: 'high',
      timeDifferenceMinutes: 4,
      amountDifference: 0,
    });
    expect(r.matched.find((m) => m.entryId === 'e2')).toMatchObject({ confidence: 'medium', timeDifferenceMinutes: 30 });
    expect(r.unmatchedBook).toEqual([]);
    expect(r.unmatchedMpesa).toEqual([]);
    expect(r.totals).toEqual({
      bookTotal: 2800,
      bookCashTotal: 500,
      bookMpesaTotal: 2300,
      receivedTotal: 2300,
      matchedReceivedTotal: 2300,
      unmatchedReceivedTotal: 0,
      difference: 0,
      expectedCash: 500,
    });
  });

  it('pairs same-amount cars with the closest payments', () => {
    const entries = [mpesa({ id: 'e1', amount: 800, time: '10:00' }), mpesa({ id: 'e2', amount: 800, time: '10:30' })];
    const txs = [
      tx({ id: 't_late', amount: 800, receivedAt: at('10:33') }),
      tx({ id: 't_early', amount: 800, receivedAt: at('10:02') }),
    ];
    const r = reconcile(entries, txs);
    const pairs = Object.fromEntries(r.matched.map((m) => [m.entryId, m.transactionIds[0]]));
    expect(pairs).toEqual({ e1: 't_early', e2: 't_late' });
  });

  it('does not match outside the time window without a reference', () => {
    const r = reconcile([mpesa({ id: 'e1', amount: 800, time: '08:00' })], [tx({ id: 't1', amount: 800, receivedAt: at('12:00') })]);
    expect(r.matched).toEqual([]);
    expect(r.unmatchedBook.map((e) => e.id)).toEqual(['e1']);
    expect(r.unmatchedMpesa.map((t) => t.id)).toEqual(['t1']);
    expect(r.totals.difference).toBe(0);
  });

  it('respects a custom time window', () => {
    const entries = [mpesa({ id: 'e1', amount: 800, time: '10:00' })];
    const txs = [tx({ id: 't1', amount: 800, receivedAt: at('10:20') })];
    expect(reconcile(entries, txs, { timeWindowMinutes: 15 }).matched).toEqual([]);
    expect(reconcile(entries, txs, { timeWindowMinutes: 30 }).matched).toHaveLength(1);
  });

  it('matches book lines with no time on the same business day, with low confidence', () => {
    const entries = [mpesa({ id: 'e1', amount: 500 }), mpesa({ id: 'e2', amount: 500 })];
    const txs = [
      tx({ id: 't1', amount: 500, receivedAt: at('09:00') }),
      tx({ id: 't2', amount: 500, receivedAt: at('15:00') }),
      tx({ id: 't_yesterday', amount: 500, receivedAt: '2026-12-17T15:00:00.000+03:00' }),
    ];
    const r = reconcile(entries, txs);
    expect(r.matched.map((m) => [m.entryId, m.transactionIds[0], m.method, m.confidence])).toEqual([
      ['e1', 't1', 'amount_day', 'low'],
      ['e2', 't2', 'amount_day', 'low'],
    ]);
    expect(r.unmatchedMpesa.map((t) => t.id)).toEqual(['t_yesterday']);
    expect(r.matched.every(isCleanMatch)).toBe(false);
  });
});

describe('reconcile: references', () => {
  it('prefers the payment whose account reference contains the plate', () => {
    const entries = [
      mpesa({ id: 'e_kda', plate: 'KDA 123X', amount: 800, time: '10:00' }),
      mpesa({ id: 'e_kcb', plate: 'KCB 456Y', amount: 800, time: '10:00' }),
    ];
    const txs = [
      tx({ id: 't_kcb', amount: 800, receivedAt: at('10:01'), reference: 'kcb456y' }),
      tx({ id: 't_kda', amount: 800, receivedAt: at('10:20'), reference: 'KDA 123X' }),
    ];
    const r = reconcile(entries, txs);
    const pairs = Object.fromEntries(r.matched.map((m) => [m.entryId, [m.transactionIds[0], m.method]]));
    expect(pairs).toEqual({ e_kda: ['t_kda', 'reference'], e_kcb: ['t_kcb', 'reference'] });
  });

  it('matches on a masked payer phone even when the book time is wrong', () => {
    const entries = [mpesa({ id: 'e1', amount: 1500, time: '08:00', customerPhone: '0712345678' })];
    const txs = [tx({ id: 't1', amount: 1500, receivedAt: at('16:00'), payerPhone: '2547****5678' })];
    const r = reconcile(entries, txs);
    expect(r.matched[0]).toMatchObject({ method: 'reference', confidence: 'high', timeDifferenceMinutes: 480 });
  });
});

describe('reconcile: duplicates', () => {
  it('flags a customer who paid twice', () => {
    const entries = [mpesa({ id: 'e1', amount: 800, time: '10:00' })];
    const txs = [
      tx({ id: 't1', amount: 800, receivedAt: at('10:02'), payerPhone: '2547****5678' }),
      tx({ id: 't2', amount: 800, receivedAt: at('10:04'), payerPhone: '2547****5678' }),
    ];
    const r = reconcile(entries, txs);
    expect(r.matched).toHaveLength(1);
    expect(r.matched[0]!.transactionIds).toEqual(['t1']);
    expect(r.unmatchedMpesa.map((t) => t.id)).toEqual(['t2']);
    expect(r.possibleDuplicates).toEqual([{ transactionId: 't2', duplicateOfTransactionId: 't1' }]);
    expect(r.totals.difference).toBe(800);
    expect(r.totals.unmatchedReceivedTotal).toBe(800);
  });

  it('drops statement rows imported twice (same receipt number)', () => {
    const entries = [mpesa({ id: 'e1', amount: 800, time: '10:00' })];
    const txs = [
      tx({ id: 't1', receiptNo: 'SLK4H7X2QP', amount: 800, receivedAt: at('10:02') }),
      tx({ id: 't1_again', receiptNo: 'slk4h7x2qp', amount: 800, receivedAt: at('10:02') }),
    ];
    const r = reconcile(entries, txs);
    expect(r.duplicateReceiptIds).toEqual(['t1_again']);
    expect(r.totals.receivedTotal).toBe(800);
    expect(r.unmatchedMpesa).toEqual([]);
  });
});

describe('reconcile: partial and split payments', () => {
  it('records an underpayment as a partial match when the reference matches', () => {
    const entries = [mpesa({ id: 'e1', plate: 'KDG 789Z', amount: 800, time: '10:00' })];
    const txs = [tx({ id: 't1', amount: 700, receivedAt: at('10:05'), reference: 'KDG789Z' })];
    const r = reconcile(entries, txs);
    expect(r.matched[0]).toMatchObject({ method: 'partial', amountDifference: -100, receivedAmount: 700 });
    expect(isCleanMatch(r.matched[0]!)).toBe(false);
    expect(r.totals.difference).toBe(-100);
  });

  it('combines several payments with the same reference into a split match', () => {
    const entries = [mpesa({ id: 'e1', plate: 'KDA 123X', amount: 1500, time: '12:00' })];
    const txs = [
      tx({ id: 't1', amount: 1000, receivedAt: at('12:01'), reference: 'KDA123X' }),
      tx({ id: 't2', amount: 500, receivedAt: at('12:03'), reference: 'KDA123X' }),
      tx({ id: 't_other', amount: 300, receivedAt: at('12:04'), reference: 'KCB456Y' }),
    ];
    const r = reconcile(entries, txs);
    expect(r.matched).toHaveLength(1);
    expect(r.matched[0]).toMatchObject({ method: 'split', amountDifference: 0, receivedAmount: 1500 });
    expect([...r.matched[0]!.transactionIds].sort()).toEqual(['t1', 't2']);
    expect(r.unmatchedMpesa.map((t) => t.id)).toEqual(['t_other']);
  });

  it('does not guess a partial match without a reference', () => {
    const r = reconcile([mpesa({ id: 'e1', amount: 800, time: '10:00' })], [tx({ id: 't1', amount: 700, receivedAt: at('10:01') })]);
    expect(r.matched).toEqual([]);
  });
});

describe('reconcile: manual matches', () => {
  it('applies manual matches before automatic ones', () => {
    const entries = [mpesa({ id: 'e1', amount: 800, time: '10:00' }), mpesa({ id: 'e2', amount: 800, time: '10:00' })];
    const txs = [tx({ id: 't1', amount: 800, receivedAt: at('10:01') }), tx({ id: 't2', amount: 800, receivedAt: at('10:40') })];
    const r = reconcile(entries, txs, { manualMatches: [{ entryId: 'e1', transactionIds: ['t2'] }] });
    const pairs = Object.fromEntries(r.matched.map((m) => [m.entryId, [m.transactionIds[0], m.method]]));
    expect(pairs).toEqual({ e1: ['t2', 'manual'], e2: ['t1', 'amount_time'] });
  });

  it('rejects manual matches with unknown or reused ids', () => {
    const entries = [mpesa({ id: 'e1', amount: 800 }), mpesa({ id: 'e2', amount: 800 })];
    const txs = [tx({ id: 't1', amount: 800 })];
    const r = reconcile(entries, txs, {
      manualMatches: [
        { entryId: 'e1', transactionIds: ['t1'] },
        { entryId: 'e2', transactionIds: ['t1'] },
        { entryId: 'nope', transactionIds: ['t1'] },
        { entryId: 'e2', transactionIds: [] },
      ],
    });
    expect(r.matched.map((m) => m.entryId)).toEqual(['e1']);
    expect(r.rejectedManualMatches).toHaveLength(3);
  });
});

describe('reconcile: edge cases', () => {
  it('ignores voided and cash entries for matching', () => {
    const entries = [
      mpesa({ id: 'e_void', amount: 800, time: '10:00', status: 'voided' }),
      entry({ id: 'e_cash', amount: 800, time: '10:00', paymentMethod: 'cash' }),
    ];
    const r = reconcile(entries, [tx({ id: 't1', amount: 800, receivedAt: at('10:00') })]);
    expect(r.matched).toEqual([]);
    expect(r.unmatchedBook).toEqual([]);
    // The cash car was really paid by M-Pesa: expected cash drops to zero.
    expect(r.totals).toMatchObject({ bookTotal: 800, bookMpesaTotal: 0, receivedTotal: 800, difference: 800, expectedCash: 0 });
  });

  it('handles a zero-car day with incoming payments', () => {
    const r = reconcile([], [tx({ id: 't1', amount: 500 })]);
    expect(r.unmatchedMpesa).toHaveLength(1);
    expect(r.totals).toMatchObject({ bookTotal: 0, receivedTotal: 500, difference: 500, expectedCash: -500 });
  });

  it('handles empty input', () => {
    const r = reconcile([], []);
    expect(r.matched).toEqual([]);
    expect(r.totals.expectedCash).toBe(0);
  });

  it('is deterministic for identical input', () => {
    const entries = [mpesa({ id: 'a', amount: 500 }), mpesa({ id: 'b', amount: 500 }), mpesa({ id: 'c', amount: 500 })];
    const txs = [tx({ id: 'x', amount: 500, receivedAt: at('09:00') }), tx({ id: 'y', amount: 500, receivedAt: at('10:00') })];
    expect(reconcile(entries, txs)).toEqual(reconcile(entries, txs));
    expect(reconcile(entries, txs).unmatchedBook.map((e) => e.id)).toEqual(['c']);
  });
});
