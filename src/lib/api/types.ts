/**
 * Data-access contract. Components and hooks depend only on `Api`; the mock
 * and Supabase implementations both satisfy it, so switching backends is a
 * configuration change (VITE_API_MODE), not a code change.
 *
 * Inputs and outputs are expressed in /src/core/models types.
 */
import type {
  AuditAction,
  AuditEvent,
  Branch,
  BusinessDate,
  Customer,
  DailyClosing,
  EditRequest,
  Expense,
  FeatureFlag,
  Invoice,
  Language,
  Membership,
  MessageUsage,
  MpesaTransaction,
  Plan,
  Reconciliation,
  Service,
  Subscription,
  Tenant,
  TenantRole,
  TenantSettings,
  User,
  WashEntry,
  Washer,
  WasherPay,
  WasherPayout,
} from '@/core/models';

export type ApiErrorCode =
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'invalid_phone'
  | 'invalid_otp'
  | 'otp_expired'
  | 'validation'
  | 'conflict'
  | 'day_closed'
  | 'plan_limit'
  | 'not_implemented'
  | 'network'
  | 'unknown';

/** Errors carry a code; the UI translates `errors.<code>`. */
export class ApiError extends Error {
  override name = 'ApiError';
  constructor(
    public readonly code: ApiErrorCode,
    message?: string,
  ) {
    super(message ?? code);
  }
}

export const isApiError = (e: unknown): e is ApiError => e instanceof ApiError;

/** Errors worth retrying later (sync queue). */
export const isRetryable = (e: unknown) => !isApiError(e) || e.code === 'network' || e.code === 'unknown';

export interface AuthSession {
  token: string;
  userId: string;
}

export interface MembershipDetail extends Membership {
  tenant: Tenant;
  /** Branches this member may use (already resolved from branchIds). */
  branches: Branch[];
}

export interface Me {
  user: User;
  memberships: MembershipDetail[];
}

export interface OnboardingInput {
  ownerName: string;
  businessName: string;
  branchName: string;
  location: string | null;
  services: { name: string; price: number }[];
  washers: { name: string; pay: WasherPay }[];
  clerk: { name: string; phone: string } | null;
}

export interface OnboardingResult {
  tenant: Tenant;
  branch: Branch;
}

/** Scope for branch-level queries. `branchId: null` means all branches the user can see. */
export interface Scope {
  tenantId: string;
  branchId: string | null;
}

export interface DateQuery extends Scope {
  from: BusinessDate;
  to: BusinessDate;
}

// ---------------------------------------------------------------------------

export interface AuthApi {
  /** Sends a 6-digit code by SMS. */
  requestOtp(phone: string): Promise<{ expiresInSeconds: number }>;
  verifyOtp(phone: string, code: string): Promise<AuthSession>;
  getMe(): Promise<Me>;
  updateProfile(input: { name?: string; language?: Language }): Promise<User>;
  signOut(): Promise<void>;
}

export interface TenancyApi {
  completeOnboarding(input: OnboardingInput): Promise<OnboardingResult>;
  updateTenant(tenantId: string, patch: Partial<Pick<Tenant, 'name' | 'phone' | 'loyaltyEveryNthFree'>>): Promise<Tenant>;
  listBranches(tenantId: string): Promise<Branch[]>;
  saveBranch(input: Omit<Branch, 'createdAt' | 'id'> & { id?: string }): Promise<Branch>;
  getSettings(tenantId: string): Promise<TenantSettings>;
  saveSettings(settings: TenantSettings): Promise<TenantSettings>;
}

export interface TeamMember {
  membership: Membership;
  user: User;
}

export interface TeamApi {
  listMembers(tenantId: string): Promise<TeamMember[]>;
  invite(input: { tenantId: string; name: string; phone: string; role: TenantRole; branchIds: string[] }): Promise<TeamMember>;
  updateMember(membershipId: string, patch: { role?: TenantRole; branchIds?: string[] }): Promise<Membership>;
  removeMember(membershipId: string): Promise<void>;
}

export interface CatalogApi {
  listServices(tenantId: string): Promise<Service[]>;
  saveService(input: Omit<Service, 'id'> & { id?: string }): Promise<Service>;
  listWashers(tenantId: string, branchId?: string | null): Promise<Washer[]>;
  saveWasher(input: Omit<Washer, 'id' | 'createdAt'> & { id?: string }): Promise<Washer>;
}

export interface UpsertEntryResult {
  entry: WashEntry;
  /** True when the server resolved a last-write-wins conflict. */
  conflict: boolean;
}

export interface EntriesApi {
  list(q: DateQuery): Promise<WashEntry[]>;
  /** Idempotent by client-generated id. Rejects writes to closed days with `day_closed`. */
  upsert(entry: WashEntry): Promise<UpsertEntryResult>;
  /** Plate search across all dates (most recent first). */
  search(tenantId: string, plate: string): Promise<WashEntry[]>;
}

export interface ExpensesApi {
  list(q: DateQuery): Promise<Expense[]>;
  create(input: Omit<Expense, 'id' | 'createdAt' | 'enteredBy'> & { id?: string }): Promise<Expense>;
  remove(id: string): Promise<void>;
}

export interface ImportStatementResult {
  batchId: string;
  added: number;
  /** Receipt numbers already imported earlier. */
  duplicates: number;
}

export interface MpesaApi {
  listTransactions(q: DateQuery): Promise<MpesaTransaction[]>;
  importStatement(
    scope: { tenantId: string; branchId: string },
    rows: Pick<MpesaTransaction, 'receiptNo' | 'amount' | 'receivedAt' | 'payerPhone' | 'payerName' | 'reference'>[],
  ): Promise<ImportStatementResult>;
  getReconciliation(scope: { tenantId: string; branchId: string }, date: BusinessDate): Promise<Reconciliation | null>;
  saveReconciliation(rec: Omit<Reconciliation, 'id' | 'updatedAt'> & { id?: string }): Promise<Reconciliation>;
}

export interface CloseDayInput {
  tenantId: string;
  branchId: string;
  date: BusinessDate;
  countedCash: number;
  notes: string | null;
}

export interface ClosingApi {
  list(q: DateQuery): Promise<DailyClosing[]>;
  /** Server recomputes figures from its own data, then locks the day. */
  closeDay(input: CloseDayInput): Promise<DailyClosing>;
  listEditRequests(tenantId: string, status?: EditRequest['status']): Promise<EditRequest[]>;
  requestEdit(input: Pick<EditRequest, 'tenantId' | 'branchId' | 'entityType' | 'entityId' | 'changes' | 'reason'>): Promise<EditRequest>;
  /** Owner only. Approving applies the change and writes an audit event flagged afterClosing. */
  decideEdit(requestId: string, approve: boolean): Promise<EditRequest>;
}

export interface PayrollApi {
  listPayouts(q: DateQuery): Promise<WasherPayout[]>;
  createPayout(input: Omit<WasherPayout, 'id' | 'paidAt' | 'paidBy'>): Promise<WasherPayout>;
}

export interface CustomersApi {
  list(tenantId: string): Promise<Customer[]>;
  update(id: string, patch: Partial<Pick<Customer, 'name' | 'phone' | 'messagingOptIn'>>): Promise<Customer>;
  redeemFreeWash(id: string): Promise<Customer>;
}

export interface AuditQuery {
  tenantId: string;
  branchId?: string | null;
  from?: BusinessDate;
  to?: BusinessDate;
  actorId?: string;
  action?: AuditAction;
  entityType?: string;
  afterClosingOnly?: boolean;
}

export interface AuditApi {
  list(q: AuditQuery): Promise<AuditEvent[]>;
}

export type StkStatus = 'pending' | 'success' | 'failed' | 'cancelled';

export interface BillingApi {
  getSubscription(tenantId: string): Promise<Subscription | null>;
  listInvoices(tenantId: string): Promise<Invoice[]>;
  /** Sends an M-Pesa STK push to the phone. Poll getStkStatus with the returned id. */
  startStkPush(input: { tenantId: string; plan: Plan; phone: string }): Promise<{ checkoutRequestId: string }>;
  getStkStatus(checkoutRequestId: string): Promise<StkStatus>;
}

export interface TenantSummary {
  tenant: Tenant;
  subscription: Subscription | null;
  branchCount: number;
  ownerName: string | null;
  ownerPhone: string | null;
  carsLast30: number;
  revenueLast30: number;
  lastActiveAt: string | null;
}

export interface TenantDetail extends TenantSummary {
  branches: Branch[];
  members: TeamMember[];
  invoices: Invoice[];
  usage: MessageUsage[];
  recentAudit: AuditEvent[];
}

export interface PlatformMetrics {
  mrr: number;
  activeTenants: number;
  trialTenants: number;
  churnedLast30: number;
  /** churnedLast30 / tenants active at the start of the window, as a percent. */
  churnRate: number;
  mrrHistory: { month: string; mrr: number }[];
  messageUsage: { month: string; sms: number; whatsapp: number }[];
  planMix: { plan: Plan; count: number }[];
}

export interface PlatformApi {
  listTenants(): Promise<TenantSummary[]>;
  getTenant(tenantId: string): Promise<TenantDetail>;
  setTenantStatus(tenantId: string, status: Tenant['status']): Promise<Tenant>;
  extendTrial(tenantId: string, days: number): Promise<Subscription>;
  getMetrics(): Promise<PlatformMetrics>;
  listFlags(): Promise<FeatureFlag[]>;
  saveFlag(flag: FeatureFlag): Promise<FeatureFlag>;
}

export interface Api {
  auth: AuthApi;
  tenancy: TenancyApi;
  team: TeamApi;
  catalog: CatalogApi;
  entries: EntriesApi;
  expenses: ExpensesApi;
  mpesa: MpesaApi;
  closing: ClosingApi;
  payroll: PayrollApi;
  customers: CustomersApi;
  audit: AuditApi;
  billing: BillingApi;
  platform: PlatformApi;
}
