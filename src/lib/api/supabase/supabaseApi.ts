/**
 * Supabase implementation of `Api`.
 *
 * Expected schema (snake_case columns mirroring /src/core/models):
 *   profiles(id = auth.users.id, phone, name, platform_role, language, created_at)
 *   tenants, branches, memberships, services, washers, subscriptions, ...
 *   rpc complete_onboarding(payload jsonb) returns { tenant, branch }
 *
 * Row Level Security must scope every table by membership; this client never
 * uses the service-role key. Rows are validated with the core Zod schemas at
 * this boundary so components can trust the types.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import {
  branchSchema,
  membershipSchema,
  serviceSchema,
  subscriptionSchema,
  tenantSchema,
  userSchema,
  washerSchema,
} from '@/core/models';
import { normalizeKenyanPhone } from '@/core/phone';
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
  type MembershipDetail,
  type MpesaApi,
  type PayrollApi,
  type PlatformApi,
  type TeamApi,
} from '../types';

type Row = Record<string, unknown>;

const camel = (s: string) => s.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
const snake = (s: string) => s.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);

function toCamel(row: Row): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) {
    out[camel(k)] = v && typeof v === 'object' && !Array.isArray(v) ? toCamel(v as Row) : v;
  }
  return out;
}

export function toSnake(row: Row): Row {
  const out: Row = {};
  for (const [k, v] of Object.entries(row)) out[snake(k)] = v;
  return out;
}

function parseRows<S extends z.ZodTypeAny>(schema: S, rows: unknown): z.infer<S>[] {
  if (!Array.isArray(rows)) throw new ApiError('unknown', 'Expected rows');
  return rows.map((r) => schema.parse(toCamel(r as Row)));
}

function fail(error: { message: string; code?: string } | null): void {
  if (!error) return;
  if (error.code === 'PGRST301' || error.code === '401') throw new ApiError('unauthorized', error.message);
  if (error.code === '42501') throw new ApiError('forbidden', error.message);
  throw new ApiError('unknown', error.message);
}

const e164 = (phone: string) => {
  const n = normalizeKenyanPhone(phone);
  if (!n) throw new ApiError('invalid_phone');
  return `+${n}`;
};

export function createSupabaseApi(client: SupabaseClient): Api {
  async function requireUserId(): Promise<string> {
    const { data, error } = await client.auth.getUser();
    if (error || !data.user) throw new ApiError('unauthorized');
    return data.user.id;
  }

  return {
    auth: {
      async requestOtp(phone) {
        const { error } = await client.auth.signInWithOtp({ phone: e164(phone) });
        fail(error);
        return { expiresInSeconds: 300 };
      },

      async verifyOtp(phone, code) {
        const { data, error } = await client.auth.verifyOtp({ phone: e164(phone), token: code, type: 'sms' });
        if (error) throw new ApiError(error.message.toLowerCase().includes('expired') ? 'otp_expired' : 'invalid_otp');
        if (!data.session || !data.user) throw new ApiError('invalid_otp');
        return { token: data.session.access_token, userId: data.user.id };
      },

      async getMe() {
        const userId = await requireUserId();
        const profile = await client.from('profiles').select('*').eq('id', userId).single();
        fail(profile.error);
        const user = userSchema.parse(toCamel(profile.data as Row));

        const ms = await client
          .from('memberships')
          .select('*, tenant:tenants(*)')
          .eq('user_id', userId)
          .eq('status', 'active');
        fail(ms.error);
        const rows = (ms.data ?? []) as Row[];
        const tenantIds = rows.map((r) => r.tenant_id as string);

        const br = tenantIds.length
          ? await client.from('branches').select('*').in('tenant_id', tenantIds).eq('active', true)
          : { data: [], error: null };
        fail(br.error);
        const branches = parseRows(branchSchema, br.data);

        const memberships: MembershipDetail[] = rows.map((r) => {
          const { tenant, ...rest } = toCamel(r);
          const m = membershipSchema.parse(rest);
          return {
            ...m,
            tenant: tenantSchema.parse(tenant),
            branches: branches.filter(
              (b) => b.tenantId === m.tenantId && (m.branchIds.length === 0 || m.branchIds.includes(b.id)),
            ),
          };
        });
        return { user, memberships };
      },

      async updateProfile(input) {
        const userId = await requireUserId();
        const { data, error } = await client.from('profiles').update(toSnake(input)).eq('id', userId).select().single();
        fail(error);
        return userSchema.parse(toCamel(data as Row));
      },

      async signOut() {
        const { error } = await client.auth.signOut();
        fail(error);
      },
    },

    tenancy: {
      async completeOnboarding(input) {
        // One transaction on the server: tenant, branch, owner membership,
        // services, washers, clerk invite, trial subscription, audit event.
        const { data, error } = await client.rpc('complete_onboarding', { payload: input });
        fail(error);
        const res = data as { tenant: Row; branch: Row };
        return { tenant: tenantSchema.parse(toCamel(res.tenant)), branch: branchSchema.parse(toCamel(res.branch)) };
      },

      updateTenant: pending('tenancy.updateTenant'),
      listBranches: pending('tenancy.listBranches'),
      saveBranch: pending('tenancy.saveBranch'),
      getSettings: pending('tenancy.getSettings'),
      saveSettings: pending('tenancy.saveSettings'),
    },

    catalog: {
      async listServices(tenantId) {
        const { data, error } = await client.from('services').select('*').eq('tenant_id', tenantId).order('sort_order');
        fail(error);
        return parseRows(serviceSchema, data);
      },

      async listWashers(tenantId, branchId) {
        let q = client.from('washers').select('*').eq('tenant_id', tenantId);
        if (branchId) q = q.eq('branch_id', branchId);
        const { data, error } = await q.order('name');
        fail(error);
        return parseRows(washerSchema, data);
      },

      saveService: pending('catalog.saveService'),
      saveWasher: pending('catalog.saveWasher'),
    },

    billing: {
      async getSubscription(tenantId) {
        const { data, error } = await client.from('subscriptions').select('*').eq('tenant_id', tenantId).maybeSingle();
        fail(error);
        return data ? subscriptionSchema.parse(toCamel(data as Row)) : null;
      },
      listInvoices: pending('billing.listInvoices'),
      startStkPush: pending('billing.startStkPush'),
      getStkStatus: pending('billing.getStkStatus'),
    } satisfies BillingApi,

    // Not built for Supabase yet. The schema and RLS are a Phase 6 proposal.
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
