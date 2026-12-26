/**
 * Realistic Kenyan demo data.
 *
 * Demo logins (OTP for every number is 123456):
 *   +254 712 345 678  Grace Wanjiku   owner of Sparkle Auto Spa, manager at Splash Point
 *   +254 722 000 002  Peter Ochieng   manager, Sparkle Auto Spa (Westlands)
 *   +254 733 000 003  Faith Akinyi    clerk, Sparkle Auto Spa (Westlands)
 *   +254 700 000 009  Brian Mutua     platform super admin
 * Any other valid number logs in as a new user and goes to onboarding.
 *
 * Daily entries, M-Pesa statements and expenses are seeded in later steps.
 */
import type { MockDb } from './db';

export const MOCK_OTP = '123456';
/** Bump when the seed shape changes so stale localStorage snapshots are replaced. */
export const MOCK_DB_VERSION = 2;

const T = (date: string, time = '08:00') => `${date}T${time}:00.000+03:00`;

export function createSeed(): MockDb {
  return {
    version: MOCK_DB_VERSION,
    seededFor: '2026-12-22',
    tenants: [
      {
        id: 't_sparkle',
        name: 'Sparkle Auto Spa',
        phone: '254712345678',
        status: 'active',
        timezone: 'Africa/Nairobi',
        currency: 'KES',
        loyaltyEveryNthFree: 10,
        createdAt: T('2026-03-02'),
      },
      {
        id: 't_splash',
        name: 'Splash Point Car Wash',
        phone: '254798112233',
        status: 'trial',
        timezone: 'Africa/Nairobi',
        currency: 'KES',
        loyaltyEveryNthFree: 0,
        createdAt: T('2026-11-20'),
      },
    ],
    branches: [
      {
        id: 'b_westlands',
        tenantId: 't_sparkle',
        name: 'Westlands',
        location: 'Waiyaki Way, Westlands, Nairobi',
        mpesaShortcode: '5123456',
        active: true,
        createdAt: T('2026-03-02'),
      },
      {
        id: 'b_kilimani',
        tenantId: 't_sparkle',
        name: 'Kilimani',
        location: 'Argwings Kodhek Road, Kilimani, Nairobi',
        mpesaShortcode: '5123457',
        active: true,
        createdAt: T('2026-08-15'),
      },
      {
        id: 'b_roysambu',
        tenantId: 't_splash',
        name: 'Thika Road',
        location: 'Roysambu, Thika Road, Nairobi',
        mpesaShortcode: '8874512',
        active: true,
        createdAt: T('2026-11-20'),
      },
    ],
    users: [
      { id: 'u_grace', phone: '254712345678', name: 'Grace Wanjiku', platformRole: null, language: 'en', createdAt: T('2026-03-02') },
      { id: 'u_peter', phone: '254722000002', name: 'Peter Ochieng', platformRole: null, language: 'en', createdAt: T('2026-03-05') },
      { id: 'u_faith', phone: '254733000003', name: 'Faith Akinyi', platformRole: null, language: 'sw', createdAt: T('2026-03-05') },
      { id: 'u_brian', phone: '254700000009', name: 'Brian Mutua', platformRole: 'super_admin', language: 'en', createdAt: T('2026-01-10') },
    ],
    memberships: [
      { id: 'm_grace_sparkle', userId: 'u_grace', tenantId: 't_sparkle', role: 'owner', branchIds: [], status: 'active', createdAt: T('2026-03-02') },
      { id: 'm_grace_splash', userId: 'u_grace', tenantId: 't_splash', role: 'manager', branchIds: [], status: 'active', createdAt: T('2026-11-20') },
      { id: 'm_peter_sparkle', userId: 'u_peter', tenantId: 't_sparkle', role: 'manager', branchIds: ['b_westlands'], status: 'active', createdAt: T('2026-03-05') },
      { id: 'm_faith_sparkle', userId: 'u_faith', tenantId: 't_sparkle', role: 'clerk', branchIds: ['b_westlands'], status: 'active', createdAt: T('2026-03-05') },
    ],
    services: [
      { id: 'svc_basic', tenantId: 't_sparkle', name: 'Basic Wash', price: 500, active: true, sortOrder: 1 },
      { id: 'svc_full', tenantId: 't_sparkle', name: 'Full Wash', price: 800, active: true, sortOrder: 2 },
      { id: 'svc_interior', tenantId: 't_sparkle', name: 'Interior Detail', price: 1500, active: true, sortOrder: 3 },
      { id: 'svc_engine', tenantId: 't_sparkle', name: 'Engine Wash', price: 700, active: true, sortOrder: 4 },
      { id: 'svc_splash_basic', tenantId: 't_splash', name: 'Basic Wash', price: 400, active: true, sortOrder: 1 },
      { id: 'svc_splash_full', tenantId: 't_splash', name: 'Full Wash', price: 700, active: true, sortOrder: 2 },
    ],
    washers: [
      { id: 'w_juma', tenantId: 't_sparkle', branchId: 'b_westlands', name: 'Juma', phone: '254711223344', pay: { type: 'per_car', amountPerCar: 150 }, active: true, createdAt: T('2026-03-02') },
      { id: 'w_otieno', tenantId: 't_sparkle', branchId: 'b_westlands', name: 'Otieno', phone: '254722334455', pay: { type: 'percentage', percent: 30 }, active: true, createdAt: T('2026-03-02') },
      { id: 'w_wanjiru', tenantId: 't_sparkle', branchId: 'b_westlands', name: 'Wanjiru', phone: '254733445566', pay: { type: 'flat', amount: 15000, period: 'month' }, active: true, createdAt: T('2026-03-02') },
      { id: 'w_kamau', tenantId: 't_sparkle', branchId: 'b_westlands', name: 'Kamau', phone: null, pay: { type: 'per_car', amountPerCar: 120 }, active: true, createdAt: T('2026-04-11') },
      { id: 'w_achieng', tenantId: 't_sparkle', branchId: 'b_kilimani', name: 'Achieng', phone: null, pay: { type: 'percentage', percent: 35 }, active: true, createdAt: T('2026-08-15') },
      { id: 'w_mwangi', tenantId: 't_sparkle', branchId: 'b_kilimani', name: 'Mwangi', phone: null, pay: { type: 'flat', amount: 800, period: 'day' }, active: true, createdAt: T('2026-08-15') },
      { id: 'w_kiprono', tenantId: 't_splash', branchId: 'b_roysambu', name: 'Kiprono', phone: null, pay: { type: 'per_car', amountPerCar: 100 }, active: true, createdAt: T('2026-11-20') },
    ],
    washEntries: [],
    mpesaTransactions: [],
    reconciliations: [],
    expenses: [],
    dailyClosings: [],
    editRequests: [],
    customers: [],
    auditEvents: [],
    subscriptions: [
      { id: 'sub_sparkle', tenantId: 't_sparkle', plan: 'multi_branch', status: 'active', priceKes: 4500, branchLimit: 5, currentPeriodEnd: T('2027-01-02'), createdAt: T('2026-03-02') },
      { id: 'sub_splash', tenantId: 't_splash', plan: 'starter', status: 'trialing', priceKes: 1500, branchLimit: 1, currentPeriodEnd: T('2026-12-20'), createdAt: T('2026-11-20') },
    ],
    invoices: [],
    payouts: [],
    settings: [
      {
        tenantId: 't_sparkle',
        notifications: {
          dailySummary: true,
          mismatchAlerts: true,
          closingReminder: true,
          channel: 'whatsapp',
          recipientPhone: '254712345678',
          summaryTime: '20:00',
        },
        mpesa: { accountType: 'paybill', matchWindowMinutes: 45, requireReference: false },
      },
      {
        tenantId: 't_splash',
        notifications: {
          dailySummary: true,
          mismatchAlerts: true,
          closingReminder: false,
          channel: 'sms',
          recipientPhone: '254712345678',
          summaryTime: '19:30',
        },
        mpesa: { accountType: 'till', matchWindowMinutes: 45, requireReference: false },
      },
    ],
    featureFlags: [
      { key: 'photo_import', description: 'Read rows from a photographed book page', enabled: true, tenantOverrides: {} },
      { key: 'whatsapp_summary', description: 'Share daily summaries to WhatsApp', enabled: true, tenantOverrides: {} },
      { key: 'loyalty', description: 'Customer visits and loyalty rewards', enabled: true, tenantOverrides: {} },
    ],
    messageUsage: [
      { tenantId: 't_sparkle', month: '2026-12', sms: 18, whatsapp: 42 },
      { tenantId: 't_splash', month: '2026-12', sms: 6, whatsapp: 9 },
    ],
    stkRequests: [],
    sessions: {},
  };
}
