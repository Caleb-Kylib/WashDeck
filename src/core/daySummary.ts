/**
 * Day summary for one branch and one business date.
 *
 * revenue        sum of non-voided entries (cash + M-Pesa as written in the book)
 * expectedCash   cash revenue minus expenses paid from the cash drawer
 * netProfit      revenue - commissions owed - all expenses
 *
 * Commissions use calculateCommission() over the single day, so salaried
 * (flat week/month) washers accrue their daily share even on a zero-car day.
 */
import { calculateCommission, isCountable, type CommissionResult } from './commission';
import type { BusinessDate, Expense, WashEntry, Washer } from './models';
import { assertKes } from './money';

export type SummaryEntry = Pick<
  WashEntry,
  'id' | 'date' | 'serviceId' | 'washerId' | 'paymentMethod' | 'amount' | 'status'
>;
export type SummaryExpense = Pick<Expense, 'date' | 'amount' | 'paidFrom' | 'category'>;
export type SummaryWasher = Pick<Washer, 'id' | 'pay' | 'active'>;

export interface ServiceBreakdown {
  serviceId: string;
  cars: number;
  revenue: number;
}

export interface DaySummary {
  date: BusinessDate | null;
  carCount: number;
  voidedCount: number;
  revenue: number;
  cashRevenue: number;
  mpesaRevenue: number;
  byService: ServiceBreakdown[];
  byWasher: CommissionResult[];
  commissionsOwed: number;
  expensesTotal: number;
  cashExpenses: number;
  mpesaExpenses: number;
  /** Cash that should be in the drawer: cash revenue - cash expenses. */
  expectedCash: number;
  netProfit: number;
  /** Washer ids on entries that do not match any washer passed in. */
  unknownWasherIds: string[];
}

export interface DaySummaryOptions {
  /**
   * The business date to summarise. When given, entries and expenses for
   * other dates are ignored. When omitted, it is inferred from the data.
   */
  date?: BusinessDate;
}

export function calculateDaySummary(
  entries: readonly SummaryEntry[],
  expenses: readonly SummaryExpense[],
  washers: readonly SummaryWasher[],
  options: DaySummaryOptions = {},
): DaySummary {
  const date = options.date ?? entries[0]?.date ?? expenses[0]?.date ?? null;
  const dayEntries = date ? entries.filter((e) => e.date === date) : [...entries];
  const dayExpenses = date ? expenses.filter((x) => x.date === date) : [...expenses];

  const counted = dayEntries.filter(isCountable);
  let revenue = 0;
  let cashRevenue = 0;
  let mpesaRevenue = 0;
  const services = new Map<string, ServiceBreakdown>();

  for (const e of counted) {
    assertKes(e.amount, `entry ${e.id} amount`);
    revenue += e.amount;
    if (e.paymentMethod === 'cash') cashRevenue += e.amount;
    else mpesaRevenue += e.amount;

    const s = services.get(e.serviceId) ?? { serviceId: e.serviceId, cars: 0, revenue: 0 };
    s.cars++;
    s.revenue += e.amount;
    services.set(e.serviceId, s);
  }

  let cashExpenses = 0;
  let mpesaExpenses = 0;
  for (const x of dayExpenses) {
    assertKes(x.amount, 'expense amount');
    if (x.paidFrom === 'cash') cashExpenses += x.amount;
    else mpesaExpenses += x.amount;
  }
  const expensesTotal = cashExpenses + mpesaExpenses;

  // Washers who worked today, plus active salaried washers who accrue regardless.
  const workedIds = new Set(counted.map((e) => e.washerId));
  const knownIds = new Set(washers.map((w) => w.id));
  const range = date ? { from: date, to: date } : undefined;
  const byWasher = washers
    .filter((w) => workedIds.has(w.id) || (w.active && w.pay.type === 'flat' && w.pay.period !== 'day'))
    .map((w) => calculateCommission(counted, w, range))
    .sort((a, b) => b.revenue - a.revenue || a.washerId.localeCompare(b.washerId));
  const commissionsOwed = byWasher.reduce((sum, r) => sum + r.commission, 0);

  return {
    date,
    carCount: counted.length,
    voidedCount: dayEntries.length - counted.length,
    revenue,
    cashRevenue,
    mpesaRevenue,
    byService: [...services.values()].sort((a, b) => b.revenue - a.revenue || a.serviceId.localeCompare(b.serviceId)),
    byWasher,
    commissionsOwed,
    expensesTotal,
    cashExpenses,
    mpesaExpenses,
    expectedCash: cashRevenue - cashExpenses,
    netProfit: revenue - commissionsOwed - expensesTotal,
    unknownWasherIds: [...workedIds].filter((id) => !knownIds.has(id)).sort(),
  };
}
