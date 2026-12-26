/**
 * In-browser mock database. Tables mirror the Supabase schema (one array per
 * table, camelCase fields; the Supabase adapter maps to snake_case columns).
 * Persisted to localStorage so demo data survives reloads.
 */
import type {
  AuditEvent,
  Branch,
  Customer,
  DailyClosing,
  EditRequest,
  Expense,
  FeatureFlag,
  Invoice,
  Membership,
  MessageUsage,
  MpesaTransaction,
  Plan,
  Reconciliation,
  Service,
  Subscription,
  Tenant,
  TenantSettings,
  User,
  WashEntry,
  Washer,
  WasherPayout,
} from '@/core/models';
import { createSeed, MOCK_DB_VERSION } from './seed';

export interface StkRequest {
  id: string;
  tenantId: string;
  plan: Plan;
  phone: string;
  amount: number;
  createdAt: string;
  /** Polls before the mock "customer" approves on their phone. */
  pollsUntilDone: number;
  outcome: 'success' | 'failed';
}

export interface MockDb {
  version: number;
  seededFor: string;
  tenants: Tenant[];
  branches: Branch[];
  users: User[];
  memberships: Membership[];
  services: Service[];
  washers: Washer[];
  washEntries: WashEntry[];
  mpesaTransactions: MpesaTransaction[];
  reconciliations: Reconciliation[];
  expenses: Expense[];
  dailyClosings: DailyClosing[];
  editRequests: EditRequest[];
  customers: Customer[];
  auditEvents: AuditEvent[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  payouts: WasherPayout[];
  settings: TenantSettings[];
  featureFlags: FeatureFlag[];
  messageUsage: MessageUsage[];
  stkRequests: StkRequest[];
  /** token -> userId */
  sessions: Record<string, string>;
}

const STORAGE_KEY = 'washdesk-mock-db';

const REQUIRED_ARRAYS = [
  'tenants',
  'branches',
  'users',
  'memberships',
  'services',
  'washers',
  'washEntries',
  'mpesaTransactions',
  'reconciliations',
  'expenses',
  'dailyClosings',
  'editRequests',
  'customers',
  'auditEvents',
  'subscriptions',
  'invoices',
  'payouts',
  'settings',
  'featureFlags',
  'messageUsage',
  'stkRequests',
] as const satisfies readonly (keyof MockDb)[];

function isUsableSnapshot(value: unknown): value is MockDb {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<MockDb>;
  return (
    candidate.version === MOCK_DB_VERSION &&
    typeof candidate.seededFor === 'string' &&
    candidate.sessions !== null &&
    typeof candidate.sessions === 'object' &&
    REQUIRED_ARRAYS.every((key) => Array.isArray(candidate[key]))
  );
}

let db: MockDb | null = null;

function hasStorage(): boolean {
  try {
    return typeof localStorage !== 'undefined';
  } catch {
    return false;
  }
}

export function getDb(): MockDb {
  if (db) return db;
  if (hasStorage()) {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (isUsableSnapshot(parsed)) {
          db = parsed;
          return db;
        }
        // A stale snapshot can break authentication (notably a missing sessions
        // map). Discard it and seed the current schema instead of accepting a
        // version number without checking the shape.
      } catch {
        // Corrupt or old snapshot: fall through and reseed.
      }
    }
  }
  db = createSeed();
  persistDb();
  return db;
}

export function persistDb(): void {
  if (!db || !hasStorage()) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Quota exceeded: keep working in memory for this session.
  }
}

/** Wipes local demo data and reseeds. */
export function resetDb(): MockDb {
  db = createSeed();
  persistDb();
  return db;
}
