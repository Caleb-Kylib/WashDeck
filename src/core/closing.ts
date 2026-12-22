/**
 * Figures for closing one branch-day.
 *
 * expectedCash is the cash that should be in the drawer:
 *   with a statement:    book total - M-Pesa actually received - cash expenses
 *   without a statement: book cash - cash expenses
 * The statement basis catches cars written as "M-Pesa" that were paid in cash
 * (and the reverse). cashVariance = counted - expected (negative = shortage).
 */
import { toBusinessDate } from './dates';
import { calculateDaySummary, type SummaryEntry, type SummaryExpense, type SummaryWasher } from './daySummary';
import type { BusinessDate } from './models';
import { reconcile, type ManualMatch, type ReconcileEntry, type ReconcileTransaction } from './reconcile';

export type ClosingEntry = SummaryEntry & ReconcileEntry;

export interface ClosingFigures {
  date: BusinessDate;
  basis: 'statement' | 'book';
  carCount: number;
  revenue: number;
  cashRevenue: number;
  mpesaBook: number;
  mpesaReceived: number;
  /** mpesaReceived - mpesaBook */
  mpesaDifference: number;
  expensesTotal: number;
  cashExpenses: number;
  commissionsOwed: number;
  expectedCash: number;
  countedCash: number | null;
  cashVariance: number | null;
  netProfit: number;
  /** Unmatched book lines + unmatched payments + matches with an amount difference. */
  issueCount: number;
}

export interface ClosingOptions {
  date: BusinessDate;
  countedCash?: number | null;
  timeWindowMinutes?: number;
  manualMatches?: readonly ManualMatch[];
  /** Whether an M-Pesa statement was imported. Defaults to "any payment exists that day". */
  hasStatement?: boolean;
}

export function calculateClosing(
  entries: readonly ClosingEntry[],
  expenses: readonly SummaryExpense[],
  washers: readonly SummaryWasher[],
  transactions: readonly ReconcileTransaction[],
  options: ClosingOptions,
): ClosingFigures {
  const { date } = options;
  const dayEntries = entries.filter((e) => e.date === date);
  const summary = calculateDaySummary(dayEntries, expenses, washers, { date });
  const dayTx = transactions.filter((t) => toBusinessDate(t.receivedAt) === date);
  const rec = reconcile(dayEntries, dayTx, {
    timeWindowMinutes: options.timeWindowMinutes,
    manualMatches: options.manualMatches,
  });
  const basis = (options.hasStatement ?? dayTx.length > 0) ? 'statement' : 'book';
  const expectedCash =
    basis === 'statement' ? rec.totals.expectedCash - summary.cashExpenses : summary.cashRevenue - summary.cashExpenses;
  const countedCash = options.countedCash ?? null;

  return {
    date,
    basis,
    carCount: summary.carCount,
    revenue: summary.revenue,
    cashRevenue: summary.cashRevenue,
    mpesaBook: summary.mpesaRevenue,
    mpesaReceived: rec.totals.receivedTotal,
    mpesaDifference: basis === 'statement' ? rec.totals.difference : 0,
    expensesTotal: summary.expensesTotal,
    cashExpenses: summary.cashExpenses,
    commissionsOwed: summary.commissionsOwed,
    expectedCash,
    countedCash,
    cashVariance: countedCash === null ? null : countedCash - expectedCash,
    netProfit: summary.netProfit,
    issueCount:
      basis === 'statement'
        ? rec.unmatchedBook.length + rec.unmatchedMpesa.length + rec.matched.filter((m) => m.amountDifference !== 0).length
        : 0,
  };
}
