/**
 * Shared data model. Every entity is defined once as a Zod schema and its
 * TypeScript type is inferred from it, so validation (forms, API responses,
 * CSV import) and typing cannot drift apart.
 *
 * Conventions
 * - Money: integer KES (`kes`). Never floats.
 * - Timestamps: ISO 8601 with the Nairobi offset, e.g. "2026-12-18T09:30:00.000+03:00".
 * - Business dates: "yyyy-MM-dd" in Africa/Nairobi (the day the car was washed).
 * - Validation messages are i18n keys, translated by <FormMessage>.
 * - Every tenant-owned record carries tenantId, and branchId where applicable.
 */
import { z } from 'zod';

// ---------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------

export const idSchema = z.string().min(1);
export const isoDateTimeSchema = z.string().datetime({ offset: true });
export const businessDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'validation.date');
export const timeOfDaySchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'validation.time');

/** Non-negative integer KES amount. */
export const kesSchema = z
  .number({ invalid_type_error: 'validation.amount' })
  .int('validation.wholeShillings')
  .nonnegative('validation.nonNegative');
/** Integer KES that may be negative (variances, differences). */
export const signedKesSchema = z.number().int();

export type Id = z.infer<typeof idSchema>;
export type IsoDateTime = z.infer<typeof isoDateTimeSchema>;
export type BusinessDate = z.infer<typeof businessDateSchema>;
export type Kes = z.infer<typeof kesSchema>;

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const tenantRoleSchema = z.enum(['owner', 'manager', 'clerk']);
export type TenantRole = z.infer<typeof tenantRoleSchema>;

export const platformRoleSchema = z.enum(['super_admin']);
export type PlatformRole = z.infer<typeof platformRoleSchema>;

/** Roles used by route guards: tenant roles plus the platform role. */
export type AppRole = TenantRole | PlatformRole;

export const languageSchema = z.enum(['en', 'sw']);
export type Language = z.infer<typeof languageSchema>;

export const paymentMethodSchema = z.enum(['cash', 'mpesa']);
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;

export const entrySourceSchema = z.enum(['typed', 'photo']);
export type EntrySource = z.infer<typeof entrySourceSchema>;

export const entryStatusSchema = z.enum(['recorded', 'voided']);
export type EntryStatus = z.infer<typeof entryStatusSchema>;

export const expenseCategorySchema = z.enum([
  'water',
  'electricity',
  'detergent',
  'rent',
  'wages',
  'equipment',
  'transport',
  'other',
]);
export type ExpenseCategory = z.infer<typeof expenseCategorySchema>;

export const planSchema = z.enum(['starter', 'pro', 'multi_branch']);
export type Plan = z.infer<typeof planSchema>;

// ---------------------------------------------------------------------------
// Tenancy and identity
// ---------------------------------------------------------------------------

export const tenantSchema = z.object({
  id: idSchema,
  name: z.string().min(2, 'validation.minChars2'),
  phone: z.string().nullable(),
  status: z.enum(['trial', 'active', 'suspended', 'cancelled']),
  timezone: z.literal('Africa/Nairobi'),
  currency: z.literal('KES'),
  /** Loyalty rule: every Nth wash is free (0 disables loyalty). */
  loyaltyEveryNthFree: z.number().int().min(0),
  createdAt: isoDateTimeSchema,
});
export type Tenant = z.infer<typeof tenantSchema>;

export const branchSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  name: z.string().min(2, 'validation.minChars2'),
  location: z.string().nullable(),
  /** M-Pesa Buy Goods till or Paybill number that customers pay into. */
  mpesaShortcode: z.string().nullable(),
  active: z.boolean(),
  createdAt: isoDateTimeSchema,
});
export type Branch = z.infer<typeof branchSchema>;

export const userSchema = z.object({
  id: idSchema,
  /** Normalised Kenyan MSISDN, e.g. "254712345678". */
  phone: z.string().regex(/^254[17]\d{8}$/),
  name: z.string(),
  platformRole: platformRoleSchema.nullable(),
  language: languageSchema,
  createdAt: isoDateTimeSchema,
});
export type User = z.infer<typeof userSchema>;

export const membershipSchema = z.object({
  id: idSchema,
  userId: idSchema,
  tenantId: idSchema,
  role: tenantRoleSchema,
  /** Branches this member can use. Empty array means all branches of the tenant. */
  branchIds: z.array(idSchema),
  status: z.enum(['active', 'invited']),
  createdAt: isoDateTimeSchema,
});
export type Membership = z.infer<typeof membershipSchema>;

// ---------------------------------------------------------------------------
// Catalogue: services and washers
// ---------------------------------------------------------------------------

export const serviceSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  name: z.string().min(2, 'validation.minChars2'),
  price: kesSchema,
  active: z.boolean(),
  sortOrder: z.number().int(),
});
export type Service = z.infer<typeof serviceSchema>;

/**
 * How a washer is paid.
 * - per_car: fixed KES for every car washed.
 * - percentage: percent (0-100, up to 2 decimals) of the price charged for each car.
 * - flat: a salary of `amount` per `period`, independent of cars washed.
 */
export const washerPaySchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('per_car'), amountPerCar: kesSchema }),
  z.object({
    type: z.literal('percentage'),
    percent: z.number().min(0, 'validation.percentRange').max(100, 'validation.percentRange'),
  }),
  z.object({
    type: z.literal('flat'),
    amount: kesSchema,
    period: z.enum(['day', 'week', 'month']),
  }),
]);
export type WasherPay = z.infer<typeof washerPaySchema>;
export type WasherPayType = WasherPay['type'];

export const washerSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  branchId: idSchema,
  name: z.string().min(2, 'validation.minChars2'),
  phone: z.string().nullable(),
  pay: washerPaySchema,
  active: z.boolean(),
  createdAt: isoDateTimeSchema,
});
export type Washer = z.infer<typeof washerSchema>;

// ---------------------------------------------------------------------------
// Daily operations
// ---------------------------------------------------------------------------

export const washEntrySchema = z.object({
  /** Client-generated UUID so offline retries are idempotent. */
  id: idSchema,
  tenantId: idSchema,
  branchId: idSchema,
  date: businessDateSchema,
  /** Time written in the book, if any ("HH:mm", Nairobi). Used to match M-Pesa payments. */
  time: timeOfDaySchema.nullable(),
  /** Display format, e.g. "KDA 123X". Compare using normalizePlate(). */
  plate: z.string().min(3, 'validation.plate'),
  serviceId: idSchema,
  washerId: idSchema,
  paymentMethod: paymentMethodSchema,
  /** Price actually charged (may differ from the service list price). */
  amount: kesSchema,
  source: entrySourceSchema,
  enteredBy: idSchema,
  status: entryStatusSchema,
  customerPhone: z.string().nullable(),
  note: z.string().nullable(),
  createdAt: isoDateTimeSchema,
  updatedAt: isoDateTimeSchema,
  /** Incremented on every write; used for last-write-wins conflict detection. */
  version: z.number().int().positive(),
});
export type WashEntry = z.infer<typeof washEntrySchema>;

export const mpesaTransactionSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  branchId: idSchema,
  /** M-Pesa receipt number, e.g. "SLK4H7X2QP". Unique per real payment. */
  receiptNo: z.string().min(6),
  amount: kesSchema,
  receivedAt: isoDateTimeSchema,
  /** As printed on the statement; often masked, e.g. "2547****5678". */
  payerPhone: z.string().nullable(),
  payerName: z.string().nullable(),
  /** Paybill account reference typed by the customer (often the plate). */
  reference: z.string().nullable(),
  importBatchId: idSchema.nullable(),
  createdAt: isoDateTimeSchema,
});
export type MpesaTransaction = z.infer<typeof mpesaTransactionSchema>;

export const matchMethodSchema = z.enum(['manual', 'reference', 'amount_time', 'amount_day', 'split', 'partial']);
export type MatchMethod = z.infer<typeof matchMethodSchema>;

export const reconciliationSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  branchId: idSchema,
  date: businessDateSchema,
  status: z.enum(['open', 'completed']),
  manualMatches: z.array(z.object({ entryId: idSchema, transactionIds: z.array(idSchema).min(1) })),
  flags: z.array(
    z.object({
      targetType: z.enum(['entry', 'transaction']),
      targetId: idSchema,
      reason: z.string(),
      flaggedBy: idSchema,
      flaggedAt: isoDateTimeSchema,
    }),
  ),
  bookMpesaTotal: kesSchema,
  receivedTotal: kesSchema,
  difference: signedKesSchema,
  expectedCash: signedKesSchema,
  updatedAt: isoDateTimeSchema,
  completedBy: idSchema.nullable(),
});
export type Reconciliation = z.infer<typeof reconciliationSchema>;

export const expenseSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  branchId: idSchema,
  date: businessDateSchema,
  category: expenseCategorySchema,
  amount: kesSchema.positive('validation.positive'),
  note: z.string().nullable(),
  /** Whether the expense came out of the cash drawer (affects expected cash) or M-Pesa. */
  paidFrom: paymentMethodSchema,
  receiptUrl: z.string().nullable(),
  enteredBy: idSchema,
  createdAt: isoDateTimeSchema,
});
export type Expense = z.infer<typeof expenseSchema>;

export const dailyClosingSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  branchId: idSchema,
  date: businessDateSchema,
  status: z.enum(['open', 'closed']),
  carCount: z.number().int().nonnegative(),
  revenue: kesSchema,
  cashRevenue: kesSchema,
  mpesaReceived: kesSchema,
  expensesTotal: kesSchema,
  commissionsOwed: kesSchema,
  expectedCash: signedKesSchema,
  countedCash: kesSchema.nullable(),
  /** countedCash - expectedCash. Positive = surplus, negative = shortage. */
  cashVariance: signedKesSchema.nullable(),
  notes: z.string().nullable(),
  closedBy: idSchema.nullable(),
  closedAt: isoDateTimeSchema.nullable(),
});
export type DailyClosing = z.infer<typeof dailyClosingSchema>;

/** A request to change data on a closed day. Only an owner can approve it. */
export const editRequestSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  branchId: idSchema,
  closingId: idSchema,
  entityType: z.enum(['wash_entry', 'expense']),
  entityId: idSchema,
  changes: z.record(z.unknown()),
  reason: z.string().min(3, 'validation.minChars3'),
  requestedBy: idSchema,
  requestedAt: isoDateTimeSchema,
  status: z.enum(['pending', 'approved', 'rejected']),
  decidedBy: idSchema.nullable(),
  decidedAt: isoDateTimeSchema.nullable(),
});
export type EditRequest = z.infer<typeof editRequestSchema>;

export const customerSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  plate: z.string().min(3),
  name: z.string().nullable(),
  phone: z.string().nullable(),
  visits: z.number().int().nonnegative(),
  lastVisitAt: isoDateTimeSchema.nullable(),
  /** Consent to receive loyalty/marketing SMS or WhatsApp messages. */
  messagingOptIn: z.boolean(),
  freeWashesRedeemed: z.number().int().nonnegative(),
  createdAt: isoDateTimeSchema,
});
export type Customer = z.infer<typeof customerSchema>;

export const auditActionSchema = z.enum([
  'create',
  'update',
  'void',
  'delete',
  'close_day',
  'request_edit',
  'approve_edit',
  'reject_edit',
  'sync_conflict',
  'mark_paid',
  'login',
  'import',
  'reconcile',
  'invite',
  'remove_member',
  'plan_change',
  'status_change',
]);
export type AuditAction = z.infer<typeof auditActionSchema>;

export const auditEventSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  branchId: idSchema.nullable(),
  actorId: idSchema,
  action: auditActionSchema,
  entityType: z.string(),
  entityId: idSchema,
  changes: z.array(z.object({ field: z.string(), from: z.unknown(), to: z.unknown() })),
  /** True when the change touched a day that was already closed. */
  afterClosing: z.boolean(),
  at: isoDateTimeSchema,
});
export type AuditEvent = z.infer<typeof auditEventSchema>;

export const subscriptionSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  plan: planSchema,
  status: z.enum(['trialing', 'active', 'past_due', 'cancelled']),
  priceKes: kesSchema,
  branchLimit: z.number().int().positive(),
  currentPeriodEnd: isoDateTimeSchema,
  createdAt: isoDateTimeSchema,
});
export type Subscription = z.infer<typeof subscriptionSchema>;

export const invoiceSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  subscriptionId: idSchema,
  amount: kesSchema,
  issuedAt: isoDateTimeSchema,
  status: z.enum(['paid', 'due', 'failed']),
  mpesaReceipt: z.string().nullable(),
});
export type Invoice = z.infer<typeof invoiceSchema>;

// ---------------------------------------------------------------------------
// Payouts, settings, platform
// ---------------------------------------------------------------------------

/** A payment of commission to a washer covering [from, to]. */
export const washerPayoutSchema = z.object({
  id: idSchema,
  tenantId: idSchema,
  branchId: idSchema,
  washerId: idSchema,
  from: businessDateSchema,
  to: businessDateSchema,
  amount: kesSchema.positive('validation.positive'),
  method: paymentMethodSchema,
  note: z.string().nullable(),
  paidAt: isoDateTimeSchema,
  paidBy: idSchema,
});
export type WasherPayout = z.infer<typeof washerPayoutSchema>;

export const notificationSettingsSchema = z.object({
  dailySummary: z.boolean(),
  mismatchAlerts: z.boolean(),
  closingReminder: z.boolean(),
  channel: z.enum(['sms', 'whatsapp']),
  recipientPhone: z.string().nullable(),
  summaryTime: timeOfDaySchema,
});
export type NotificationSettings = z.infer<typeof notificationSettingsSchema>;

export const mpesaSettingsSchema = z.object({
  accountType: z.enum(['till', 'paybill']),
  matchWindowMinutes: z
    .number({ invalid_type_error: 'validation.amount' })
    .int('validation.wholeNumber')
    .min(5, 'validation.windowRange')
    .max(240, 'validation.windowRange'),
  requireReference: z.boolean(),
});
export type MpesaSettings = z.infer<typeof mpesaSettingsSchema>;

export const tenantSettingsSchema = z.object({
  tenantId: idSchema,
  notifications: notificationSettingsSchema,
  mpesa: mpesaSettingsSchema,
});
export type TenantSettings = z.infer<typeof tenantSettingsSchema>;

export const featureFlagSchema = z.object({
  key: z.string(),
  description: z.string(),
  enabled: z.boolean(),
  /** tenantId -> forced value, overriding `enabled`. */
  tenantOverrides: z.record(z.boolean()),
});
export type FeatureFlag = z.infer<typeof featureFlagSchema>;

export const messageUsageSchema = z.object({
  tenantId: idSchema,
  /** "2026-12" */
  month: z.string(),
  sms: z.number().int().nonnegative(),
  whatsapp: z.number().int().nonnegative(),
});
export type MessageUsage = z.infer<typeof messageUsageSchema>;
