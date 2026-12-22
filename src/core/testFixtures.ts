/**
 * Builders for core unit tests. Only imported by *.test.ts files.
 */
import type { Expense, MpesaTransaction, WashEntry, Washer, WasherPay } from './models';

let seq = 0;
const nextId = (prefix: string) => `${prefix}_${++seq}`;

export const DAY = '2026-12-18';

export function entry(overrides: Partial<WashEntry> = {}): WashEntry {
  const id = overrides.id ?? nextId('e');
  return {
    id,
    tenantId: 't1',
    branchId: 'b1',
    date: DAY,
    time: null,
    plate: 'KDA 123X',
    serviceId: 'svc_basic',
    washerId: 'w_juma',
    paymentMethod: 'cash',
    amount: 500,
    source: 'typed',
    enteredBy: 'u_clerk',
    status: 'recorded',
    customerPhone: null,
    note: null,
    createdAt: `${DAY}T18:00:00.000+03:00`,
    updatedAt: `${DAY}T18:00:00.000+03:00`,
    version: 1,
    ...overrides,
  };
}

export function washer(id: string, pay: WasherPay, overrides: Partial<Washer> = {}): Washer {
  return {
    id,
    tenantId: 't1',
    branchId: 'b1',
    name: id,
    phone: null,
    pay,
    active: true,
    createdAt: '2026-01-01T08:00:00.000+03:00',
    ...overrides,
  };
}

export function expense(overrides: Partial<Expense> = {}): Expense {
  return {
    id: overrides.id ?? nextId('x'),
    tenantId: 't1',
    branchId: 'b1',
    date: DAY,
    category: 'detergent',
    amount: 300,
    note: null,
    paidFrom: 'cash',
    receiptUrl: null,
    enteredBy: 'u_owner',
    createdAt: `${DAY}T12:00:00.000+03:00`,
    ...overrides,
  };
}

export function tx(overrides: Partial<MpesaTransaction> = {}): MpesaTransaction {
  const generated = nextId('tx'); // always advance so receipt numbers stay unique
  const id = overrides.id ?? generated;
  return {
    id,
    tenantId: 't1',
    branchId: 'b1',
    receiptNo: overrides.receiptNo ?? `SLK${String(seq).padStart(7, '0')}`,
    amount: 800,
    receivedAt: `${DAY}T10:00:00.000+03:00`,
    payerPhone: null,
    payerName: null,
    reference: null,
    importBatchId: null,
    createdAt: `${DAY}T20:00:00.000+03:00`,
    ...overrides,
  };
}

/** Time on the fixture day in Nairobi. */
export const at = (hhmm: string) => `${DAY}T${hhmm}:00.000+03:00`;
