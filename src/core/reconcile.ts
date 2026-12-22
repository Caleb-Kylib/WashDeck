/**
 * M-Pesa reconciliation: matches book entries marked "M-Pesa" against the
 * transactions on the till/paybill statement.
 *
 * Passes, in order:
 *  0. De-duplicate statement rows with the same receipt number (same payment
 *     imported twice). Dropped rows are reported and excluded from totals.
 *  1. Manual matches chosen by the user.
 *  2. Exact-amount matches, scored and assigned greedily (best score first):
 *       reference  plate in the Paybill account reference, or payer phone
 *                  matches the customer phone. Same business date. High confidence.
 *       amount_time book time within `timeWindowMinutes` of the payment.
 *                  High confidence within 10 minutes, otherwise medium.
 *       amount_day  book line has no time; same business date. Low confidence.
 *  3. Reference-based matches with different amounts:
 *       split      two or more payments with the reference sum to the entry amount.
 *       partial    one payment with the reference, amount differs (under/over paid).
 *
 * Leftover payments with the same amount and payer as a matched payment within
 * 10 minutes are flagged as possible duplicate payments.
 *
 * Totals
 *   difference   = M-Pesa received - M-Pesa written in the book
 *   expectedCash = book total (cash + M-Pesa) - M-Pesa received
 */
import { combineDateTime, minutesBetween, toBusinessDate } from './dates';
import type { MatchMethod, MpesaTransaction, WashEntry } from './models';
import { phonesMatch } from './phone';
import { referenceContainsPlate } from './plate';

export type ReconcileEntry = Pick<
  WashEntry,
  'id' | 'date' | 'time' | 'plate' | 'amount' | 'paymentMethod' | 'status' | 'customerPhone'
>;
export type ReconcileTransaction = Pick<
  MpesaTransaction,
  'id' | 'receiptNo' | 'amount' | 'receivedAt' | 'payerPhone' | 'reference'
>;

export type MatchConfidence = 'high' | 'medium' | 'low';

export interface ReconcileMatch {
  entryId: string;
  transactionIds: string[];
  method: MatchMethod;
  confidence: MatchConfidence;
  bookAmount: number;
  receivedAmount: number;
  /** receivedAmount - bookAmount. Non-zero means under- or over-payment. */
  amountDifference: number;
  /** Minutes between book time and the first payment; null if the book line has no time. */
  timeDifferenceMinutes: number | null;
}

export interface PossibleDuplicate {
  transactionId: string;
  duplicateOfTransactionId: string;
}

export interface ReconcileTotals {
  bookTotal: number;
  bookCashTotal: number;
  bookMpesaTotal: number;
  receivedTotal: number;
  matchedReceivedTotal: number;
  unmatchedReceivedTotal: number;
  /** receivedTotal - bookMpesaTotal */
  difference: number;
  /** bookTotal - receivedTotal */
  expectedCash: number;
}

export interface ReconcileResult<E extends ReconcileEntry = ReconcileEntry, T extends ReconcileTransaction = ReconcileTransaction> {
  matched: ReconcileMatch[];
  unmatchedBook: E[];
  unmatchedMpesa: T[];
  possibleDuplicates: PossibleDuplicate[];
  /** Transaction ids dropped because another row had the same receipt number. */
  duplicateReceiptIds: string[];
  /** Manual matches that referenced unknown or already-used ids. */
  rejectedManualMatches: ManualMatch[];
  totals: ReconcileTotals;
}

export interface ManualMatch {
  entryId: string;
  transactionIds: string[];
}

export interface ReconcileOptions {
  /** Max minutes between book time and payment for an amount+time match. Default 45. */
  timeWindowMinutes?: number;
  manualMatches?: readonly ManualMatch[];
}

const DEFAULT_WINDOW = 45;
const HIGH_CONFIDENCE_MINUTES = 10;
const DUPLICATE_PAYMENT_MINUTES = 10;
const MAX_SPLIT_CANDIDATES = 8;

interface Candidate {
  entryIndex: number;
  txIndex: number;
  score: number;
  method: MatchMethod;
  confidence: MatchConfidence;
  minutes: number | null;
}

function hasReference(entry: ReconcileEntry, tx: ReconcileTransaction): boolean {
  return referenceContainsPlate(tx.reference, entry.plate) || phonesMatch(tx.payerPhone, entry.customerPhone);
}

function entryInstant(entry: ReconcileEntry): string | null {
  return entry.time ? combineDateTime(entry.date, entry.time) : null;
}

export function reconcile<E extends ReconcileEntry, T extends ReconcileTransaction>(
  bookEntries: readonly E[],
  mpesaTransactions: readonly T[],
  options: ReconcileOptions = {},
): ReconcileResult<E, T> {
  const window = options.timeWindowMinutes ?? DEFAULT_WINDOW;

  // ---- 0. De-duplicate identical receipts --------------------------------
  const seenReceipts = new Set<string>();
  const duplicateReceiptIds: string[] = [];
  const txs: T[] = [];
  for (const tx of mpesaTransactions) {
    const key = tx.receiptNo.trim().toUpperCase();
    if (seenReceipts.has(key)) {
      duplicateReceiptIds.push(tx.id);
      continue;
    }
    seenReceipts.add(key);
    txs.push(tx);
  }

  const active = bookEntries.filter((e) => e.status !== 'voided');
  const mpesaEntries = active.filter((e) => e.paymentMethod === 'mpesa');

  const entryUsed = new Array<boolean>(mpesaEntries.length).fill(false);
  const txUsed = new Array<boolean>(txs.length).fill(false);
  const matched: ReconcileMatch[] = [];
  const rejectedManualMatches: ManualMatch[] = [];

  const txDate = txs.map((t) => toBusinessDate(t.receivedAt));
  const entryIndexById = new Map(mpesaEntries.map((e, i) => [e.id, i]));
  const txIndexById = new Map(txs.map((t, i) => [t.id, i]));

  const pushMatch = (
    entryIndex: number,
    txIndexes: number[],
    method: MatchMethod,
    confidence: MatchConfidence,
  ) => {
    const entry = mpesaEntries[entryIndex]!;
    const received = txIndexes.reduce((s, i) => s + txs[i]!.amount, 0);
    const at = entryInstant(entry);
    const first = txs[txIndexes[0]!]!;
    entryUsed[entryIndex] = true;
    for (const i of txIndexes) txUsed[i] = true;
    matched.push({
      entryId: entry.id,
      transactionIds: txIndexes.map((i) => txs[i]!.id),
      method,
      confidence,
      bookAmount: entry.amount,
      receivedAmount: received,
      amountDifference: received - entry.amount,
      timeDifferenceMinutes: at ? Math.round(minutesBetween(at, first.receivedAt)) : null,
    });
  };

  // ---- 1. Manual matches -------------------------------------------------
  for (const mm of options.manualMatches ?? []) {
    const ei = entryIndexById.get(mm.entryId);
    const tis = mm.transactionIds.map((id) => txIndexById.get(id));
    const valid =
      ei !== undefined &&
      !entryUsed[ei] &&
      tis.length > 0 &&
      tis.every((ti) => ti !== undefined && !txUsed[ti]) &&
      new Set(tis).size === tis.length;
    if (!valid) {
      rejectedManualMatches.push(mm);
      continue;
    }
    pushMatch(ei, tis as number[], 'manual', 'high');
  }

  // ---- 2. Exact-amount candidates -----------------------------------------
  const candidates: Candidate[] = [];
  mpesaEntries.forEach((entry, entryIndex) => {
    if (entryUsed[entryIndex]) return;
    const at = entryInstant(entry);
    txs.forEach((tx, txIndex) => {
      if (txUsed[txIndex] || tx.amount !== entry.amount) return;
      const sameDay = txDate[txIndex] === entry.date;
      const minutes = at ? minutesBetween(at, tx.receivedAt) : null;
      const withinWindow = minutes !== null && Math.abs(minutes) <= window;
      const ref = hasReference(entry, tx);
      const closeness = minutes === null ? 0 : Math.max(0, window - Math.abs(minutes));

      if (ref && (sameDay || withinWindow)) {
        candidates.push({ entryIndex, txIndex, score: 1000 + closeness, method: 'reference', confidence: 'high', minutes });
      } else if (withinWindow) {
        const confidence = Math.abs(minutes!) <= HIGH_CONFIDENCE_MINUTES ? 'high' : 'medium';
        candidates.push({ entryIndex, txIndex, score: 500 + closeness, method: 'amount_time', confidence, minutes });
      } else if (minutes === null && sameDay) {
        candidates.push({ entryIndex, txIndex, score: 100, method: 'amount_day', confidence: 'low', minutes });
      }
    });
  });

  // Deterministic greedy assignment: best score, then closest in time, then
  // book order and statement order (so identical lines pair up first-to-first).
  candidates.sort(
    (a, b) =>
      b.score - a.score ||
      Math.abs(a.minutes ?? 0) - Math.abs(b.minutes ?? 0) ||
      a.entryIndex - b.entryIndex ||
      Date.parse(txs[a.txIndex]!.receivedAt) - Date.parse(txs[b.txIndex]!.receivedAt) ||
      a.txIndex - b.txIndex,
  );
  for (const c of candidates) {
    if (entryUsed[c.entryIndex] || txUsed[c.txIndex]) continue;
    pushMatch(c.entryIndex, [c.txIndex], c.method, c.confidence);
  }

  // ---- 3. Split and partial payments (reference required) ------------------
  mpesaEntries.forEach((entry, entryIndex) => {
    if (entryUsed[entryIndex]) return;
    const at = entryInstant(entry);
    const refTx: number[] = [];
    txs.forEach((tx, txIndex) => {
      if (txUsed[txIndex] || !hasReference(entry, tx)) return;
      const sameDay = txDate[txIndex] === entry.date;
      const withinWindow = at !== null && Math.abs(minutesBetween(at, tx.receivedAt)) <= window;
      if (sameDay || withinWindow) refTx.push(txIndex);
    });
    if (refTx.length === 0) return;

    const split = findSubsetSum(refTx.slice(0, MAX_SPLIT_CANDIDATES), (i) => txs[i]!.amount, entry.amount);
    if (split && split.length >= 2) {
      pushMatch(entryIndex, split, 'split', 'high');
      return;
    }
    const closest = refTx.reduce((best, i) =>
      Math.abs(txs[i]!.amount - entry.amount) < Math.abs(txs[best]!.amount - entry.amount) ? i : best,
    );
    pushMatch(entryIndex, [closest], 'partial', 'medium');
  });

  // ---- Leftovers and duplicate payments ------------------------------------
  const unmatchedBook = mpesaEntries.filter((_, i) => !entryUsed[i]);
  const unmatchedMpesa = txs.filter((_, i) => !txUsed[i]);

  const matchedTx = txs.filter((_, i) => txUsed[i]);
  const possibleDuplicates: PossibleDuplicate[] = [];
  for (const tx of unmatchedMpesa) {
    if (!tx.payerPhone) continue;
    const original = matchedTx.find(
      (m) =>
        m.amount === tx.amount &&
        m.payerPhone === tx.payerPhone &&
        Math.abs(minutesBetween(m.receivedAt, tx.receivedAt)) <= DUPLICATE_PAYMENT_MINUTES,
    );
    if (original) possibleDuplicates.push({ transactionId: tx.id, duplicateOfTransactionId: original.id });
  }

  // ---- Totals -----------------------------------------------------------------
  const bookTotal = active.reduce((s, e) => s + e.amount, 0);
  const bookMpesaTotal = mpesaEntries.reduce((s, e) => s + e.amount, 0);
  const receivedTotal = txs.reduce((s, t) => s + t.amount, 0);
  const matchedReceivedTotal = matchedTx.reduce((s, t) => s + t.amount, 0);

  return {
    matched,
    unmatchedBook,
    unmatchedMpesa,
    possibleDuplicates,
    duplicateReceiptIds,
    rejectedManualMatches,
    totals: {
      bookTotal,
      bookCashTotal: bookTotal - bookMpesaTotal,
      bookMpesaTotal,
      receivedTotal,
      matchedReceivedTotal,
      unmatchedReceivedTotal: receivedTotal - matchedReceivedTotal,
      difference: receivedTotal - bookMpesaTotal,
      expectedCash: bookTotal - receivedTotal,
    },
  };
}

/**
 * Smallest-first subset of `items` whose values sum to `target`, or null.
 * Brute force; callers cap the input size.
 */
function findSubsetSum(items: number[], value: (i: number) => number, target: number): number[] | null {
  const n = items.length;
  let best: number[] | null = null;
  for (let mask = 1; mask < 1 << n; mask++) {
    let sum = 0;
    const picked: number[] = [];
    for (let b = 0; b < n; b++) {
      if (mask & (1 << b)) {
        sum += value(items[b]!);
        picked.push(items[b]!);
      }
    }
    if (sum === target && (!best || picked.length < best.length)) best = picked;
  }
  return best;
}

/** Convenience split used by the Matched / Issues tabs. */
export function isCleanMatch(m: ReconcileMatch): boolean {
  return m.amountDifference === 0 && m.confidence !== 'low';
}
