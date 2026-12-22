/**
 * Navigation config shared by the sidebar, bottom tab bar and "More" sheet.
 * Each item names the permission it needs; items a role can't use are hidden.
 * Route guards in router.tsx use the same permissions.
 */
import {
  ArrowLeftRight,
  Camera,
  ChartColumn,
  ClipboardList,
  Flag,
  Gauge,
  History,
  House,
  Lock,
  Settings,
  Store,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import type { Permission } from '@/core/permissions';

export type ShellArea = 'tenant' | 'platform';

export interface NavItem {
  key: string;
  to: string;
  labelKey: string;
  /** Shorter label for the bottom tab bar. */
  shortLabelKey?: string;
  icon: LucideIcon;
  permission: Permission;
  /** Match the path exactly (index routes). */
  end?: boolean;
  /** Lower number = earlier in the mobile tab bar. Items without it go to "More". */
  mobilePriority?: number;
}

export const TENANT_NAV: NavItem[] = [
  { key: 'dashboard', to: '/app', labelKey: 'nav.dashboard', icon: House, permission: 'dashboard.view', end: true, mobilePriority: 1 },
  { key: 'entries', to: '/app/entries', labelKey: 'nav.entries', shortLabelKey: 'nav.entriesShort', icon: ClipboardList, permission: 'entries.view', end: true, mobilePriority: 2 },
  { key: 'import', to: '/app/entries/import', labelKey: 'nav.import', icon: Camera, permission: 'entries.import' },
  { key: 'reconcile', to: '/app/reconcile', labelKey: 'nav.reconcile', shortLabelKey: 'nav.reconcileShort', icon: ArrowLeftRight, permission: 'reconcile.manage', mobilePriority: 3 },
  { key: 'washers', to: '/app/washers', labelKey: 'nav.washers', icon: Users, permission: 'washers.view', mobilePriority: 4 },
  { key: 'closeDay', to: '/app/close-day', labelKey: 'nav.closeDay', icon: Lock, permission: 'closing.perform', mobilePriority: 5 },
  { key: 'expenses', to: '/app/expenses', labelKey: 'nav.expenses', icon: Wallet, permission: 'expenses.manage' },
  { key: 'reports', to: '/app/reports', labelKey: 'nav.reports', icon: ChartColumn, permission: 'reports.view' },
  { key: 'customers', to: '/app/customers', labelKey: 'nav.customers', icon: UserRound, permission: 'customers.view' },
  { key: 'audit', to: '/app/audit', labelKey: 'nav.audit', icon: History, permission: 'audit.view' },
  { key: 'settings', to: '/app/settings', labelKey: 'nav.settings', icon: Settings, permission: 'settings.manage' },
];

export const PLATFORM_NAV: NavItem[] = [
  { key: 'tenants', to: '/platform', labelKey: 'nav.tenants', icon: Store, permission: 'platform.access', end: true, mobilePriority: 1 },
  { key: 'metrics', to: '/platform/metrics', labelKey: 'nav.metrics', icon: Gauge, permission: 'platform.access', mobilePriority: 2 },
  { key: 'flags', to: '/platform/flags', labelKey: 'nav.featureFlags', icon: Flag, permission: 'platform.access', mobilePriority: 3 },
];

export interface SettingsSection {
  key: 'services' | 'washers' | 'users' | 'branches' | 'notifications' | 'mpesa' | 'billing' | 'language';
  permission: Permission;
}

export const SETTINGS_SECTIONS: SettingsSection[] = [
  { key: 'services', permission: 'settings.manage' },
  { key: 'washers', permission: 'settings.manage' },
  { key: 'users', permission: 'users.manage' },
  { key: 'branches', permission: 'settings.manage' },
  { key: 'notifications', permission: 'settings.manage' },
  { key: 'mpesa', permission: 'settings.manage' },
  { key: 'billing', permission: 'billing.manage' },
  { key: 'language', permission: 'settings.manage' },
];

export const MAX_MOBILE_TABS = 4;

/** Splits permitted items into bottom-tab items and the overflow for "More". */
export function splitMobileNav(items: NavItem[]): { tabs: NavItem[]; overflow: NavItem[] } {
  const prioritized = items
    .filter((i) => i.mobilePriority !== undefined)
    .sort((a, b) => a.mobilePriority! - b.mobilePriority!);
  const tabs = prioritized.slice(0, MAX_MOBILE_TABS);
  const overflow = items.filter((i) => !tabs.includes(i));
  return { tabs, overflow };
}
