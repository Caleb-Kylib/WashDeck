/**
 * Mock implementation of `Api`. Behaves like the real backend where it
 * matters for the UI: latency, auth tokens, tenant scoping, audit events,
 * and failing with a network error when the browser is offline.
 */
import { nowIso } from '@/core/dates';
import type { AuditEvent, Membership, Tenant, User } from '@/core/models';
import { normalizeKenyanPhone } from '@/core/phone';
import { newId } from '@/lib/uuid';
import { pending, pendingNamespace } from '../pending';
import {
  ApiError,
  type Api,
  type AuditApi,
  type BillingApi,
  type ClosingApi,
  type CustomersApi,
  type EntriesApi,
  type ExpensesApi,
  type Me,
  type MembershipDetail,
  type MpesaApi,
  type PayrollApi,
  type PlatformApi,
  type TeamApi,
} from '../types';
import { getDb, persistDb, type MockDb } from './db';
import { MOCK_OTP } from './seed';

export interface MockApiOptions {
  getToken: () => string | null;
  /** Artificial latency in ms. */
  latencyMs?: number;
}

const clone = <T>(v: T): T => structuredClone(v);

export function createMockApi({ getToken, latencyMs = 300 }: MockApiOptions): Api {
  async function call<T>(fn: (db: MockDb) => T, { write = false } = {}): Promise<T> {
    if (latencyMs > 0) await new Promise((r) => setTimeout(r, latencyMs + Math.random() * latencyMs * 0.5));
    if (typeof navigator !== 'undefined' && navigator.onLine === false) throw new ApiError('network');
    const db = getDb();
    const result = fn(db);
    if (write) persistDb();
    return clone(result);
  }

  function currentUser(db: MockDb): User {
    const token = getToken();
    const userId = token ? db.sessions[token] : undefined;
    const user = userId ? db.users.find((u) => u.id === userId) : undefined;
    if (!user) throw new ApiError('unauthorized');
    return user;
  }

  function membershipFor(db: MockDb, userId: string, tenantId: string): Membership {
    const m = db.memberships.find((x) => x.userId === userId && x.tenantId === tenantId && x.status === 'active');
    if (!m) throw new ApiError('forbidden');
    return m;
  }

  function audit(db: MockDb, e: Omit<AuditEvent, 'id' | 'at' | 'changes' | 'afterClosing'> & Partial<AuditEvent>) {
    db.auditEvents.push({ id: newId(), at: nowIso(), changes: [], afterClosing: false, ...e });
  }

  return {
    auth: {
      requestOtp: (phone) =>
        call(() => {
          if (!normalizeKenyanPhone(phone)) throw new ApiError('invalid_phone');
          return { expiresInSeconds: 300 };
        }),

      verifyOtp: (phone, code) =>
        call(
          (db) => {
            const msisdn = normalizeKenyanPhone(phone);
            if (!msisdn) throw new ApiError('invalid_phone');
            if (code !== MOCK_OTP) throw new ApiError('invalid_otp');

            let user = db.users.find((u) => u.phone === msisdn);
            if (!user) {
              user = { id: newId(), phone: msisdn, name: '', platformRole: null, language: 'en', createdAt: nowIso() };
              db.users.push(user);
            }
            // Invitations become active on first login.
            for (const m of db.memberships) {
              if (m.userId === user.id && m.status === 'invited') m.status = 'active';
            }
            const token = `mock_${newId()}`;
            db.sessions[token] = user.id;
            return { token, userId: user.id };
          },
          { write: true },
        ),

      getMe: () =>
        call((db): Me => {
          const user = currentUser(db);
          const memberships: MembershipDetail[] = db.memberships
            .filter((m) => m.userId === user.id && m.status === 'active')
            .flatMap((m) => {
              const tenant = db.tenants.find((t) => t.id === m.tenantId);
              if (!tenant) return [];
              const branches = db.branches.filter(
                (b) => b.tenantId === m.tenantId && b.active && (m.branchIds.length === 0 || m.branchIds.includes(b.id)),
              );
              return [{ ...m, tenant, branches }];
            });
          return { user, memberships };
        }),

      updateProfile: (input) =>
        call(
          (db) => {
            const user = currentUser(db);
            if (input.name !== undefined) user.name = input.name.trim();
            if (input.language !== undefined) user.language = input.language;
            return user;
          },
          { write: true },
        ),

      signOut: () =>
        call(
          (db) => {
            const token = getToken();
            if (token) delete db.sessions[token];
          },
          { write: true },
        ),
    },

    tenancy: {
      completeOnboarding: (input) =>
        call(
          (db) => {
            const user = currentUser(db);
            const at = nowIso();
            if (input.ownerName.trim()) user.name = input.ownerName.trim();

            const tenant: Tenant = {
              id: newId(),
              name: input.businessName.trim(),
              phone: user.phone,
              status: 'trial',
              timezone: 'Africa/Nairobi',
              currency: 'KES',
              loyaltyEveryNthFree: 10,
              createdAt: at,
            };
            const branch = {
              id: newId(),
              tenantId: tenant.id,
              name: input.branchName.trim(),
              location: input.location?.trim() || null,
              mpesaShortcode: null,
              active: true,
              createdAt: at,
            };
            db.tenants.push(tenant);
            db.branches.push(branch);
            db.memberships.push({
              id: newId(),
              userId: user.id,
              tenantId: tenant.id,
              role: 'owner',
              branchIds: [],
              status: 'active',
              createdAt: at,
            });
            input.services.forEach((s, i) =>
              db.services.push({ id: newId(), tenantId: tenant.id, name: s.name.trim(), price: s.price, active: true, sortOrder: i + 1 }),
            );
            for (const w of input.washers) {
              db.washers.push({
                id: newId(),
                tenantId: tenant.id,
                branchId: branch.id,
                name: w.name.trim(),
                phone: null,
                pay: w.pay,
                active: true,
                createdAt: at,
              });
            }
            if (input.clerk) {
              const msisdn = normalizeKenyanPhone(input.clerk.phone);
              if (!msisdn) throw new ApiError('invalid_phone');
              let clerk = db.users.find((u) => u.phone === msisdn);
              if (!clerk) {
                clerk = { id: newId(), phone: msisdn, name: input.clerk.name.trim(), platformRole: null, language: 'sw', createdAt: at };
                db.users.push(clerk);
              }
              db.memberships.push({
                id: newId(),
                userId: clerk.id,
                tenantId: tenant.id,
                role: 'clerk',
                branchIds: [branch.id],
                status: 'invited',
                createdAt: at,
              });
            }
            const trialEnd = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
            db.subscriptions.push({
              id: newId(),
              tenantId: tenant.id,
              plan: 'starter',
              status: 'trialing',
              priceKes: 1500,
              branchLimit: 1,
              currentPeriodEnd: trialEnd.toISOString(),
              createdAt: at,
            });
            audit(db, { tenantId: tenant.id, branchId: null, actorId: user.id, action: 'create', entityType: 'tenant', entityId: tenant.id });
            return { tenant, branch };
          },
          { write: true },
        ),

      // Built in Phase 5 (settings).
      updateTenant: pending('tenancy.updateTenant'),
      listBranches: pending('tenancy.listBranches'),
      saveBranch: pending('tenancy.saveBranch'),
      getSettings: pending('tenancy.getSettings'),
      saveSettings: pending('tenancy.saveSettings'),
    },

    catalog: {
      listServices: (tenantId) =>
        call((db) => {
          const user = currentUser(db);
          membershipFor(db, user.id, tenantId);
          return db.services.filter((s) => s.tenantId === tenantId).sort((a, b) => a.sortOrder - b.sortOrder);
        }),

      listWashers: (tenantId, branchId) =>
        call((db) => {
          const user = currentUser(db);
          membershipFor(db, user.id, tenantId);
          return db.washers
            .filter((w) => w.tenantId === tenantId && (!branchId || w.branchId === branchId))
            .sort((a, b) => a.name.localeCompare(b.name));
        }),

      // Built in Phase 5 (settings).
      saveService: pending('catalog.saveService'),
      saveWasher: pending('catalog.saveWasher'),
    },

    billing: {
      getSubscription: (tenantId) =>
        call((db) => {
          const user = currentUser(db);
          membershipFor(db, user.id, tenantId);
          return db.subscriptions.find((s) => s.tenantId === tenantId) ?? null;
        }),
      // Built in Phase 5 (billing).
      listInvoices: pending('billing.listInvoices'),
      startStkPush: pending('billing.startStkPush'),
      getStkStatus: pending('billing.getStkStatus'),
    } satisfies BillingApi,

    // Namespaces not built yet. Each phase replaces its stub with a real implementation.
    team: pendingNamespace<TeamApi>('team', { listMembers: true, invite: true, updateMember: true, removeMember: true }),
    entries: pendingNamespace<EntriesApi>('entries', { list: true, upsert: true, search: true }),
    expenses: pendingNamespace<ExpensesApi>('expenses', { list: true, create: true, remove: true }),
    mpesa: pendingNamespace<MpesaApi>('mpesa', {
      listTransactions: true,
      importStatement: true,
      getReconciliation: true,
      saveReconciliation: true,
    }),
    closing: pendingNamespace<ClosingApi>('closing', {
      list: true,
      closeDay: true,
      listEditRequests: true,
      requestEdit: true,
      decideEdit: true,
    }),
    payroll: pendingNamespace<PayrollApi>('payroll', { listPayouts: true, createPayout: true }),
    customers: pendingNamespace<CustomersApi>('customers', { list: true, update: true, redeemFreeWash: true }),
    audit: pendingNamespace<AuditApi>('audit', { list: true }),
    platform: pendingNamespace<PlatformApi>('platform', {
      listTenants: true,
      getTenant: true,
      setTenantStatus: true,
      extendTrial: true,
      getMetrics: true,
      listFlags: true,
      saveFlag: true,
    }),
  };
}
