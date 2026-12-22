/**
 * Role-based access. Single source of truth for route guards and for hiding
 * navigation a role cannot use. The server must enforce the same rules (RLS
 * in Supabase); this file only drives the UI.
 *
 * - clerk:       daily entries (typed and photo import) and day closing.
 * - manager:     everything in the tenant except billing and approving edits to closed days.
 * - owner:       everything in the tenant.
 * - super_admin: the /platform area only.
 */
import type { AppRole, TenantRole } from './models';

export const TENANT_ROLES: readonly TenantRole[] = ['owner', 'manager', 'clerk'];

const ALL: readonly TenantRole[] = TENANT_ROLES;
const OWNER_MANAGER: readonly TenantRole[] = ['owner', 'manager'];
const OWNER: readonly TenantRole[] = ['owner'];

export const PERMISSIONS = {
  'dashboard.view': OWNER_MANAGER,
  'entries.view': ALL,
  'entries.write': ALL,
  'entries.import': ALL,
  'closing.perform': ALL,
  'closing.approveEdit': OWNER,
  'reconcile.manage': OWNER_MANAGER,
  'washers.view': OWNER_MANAGER,
  'washers.markPaid': OWNER_MANAGER,
  'expenses.manage': OWNER_MANAGER,
  'reports.view': OWNER_MANAGER,
  'customers.view': OWNER_MANAGER,
  'audit.view': OWNER_MANAGER,
  'audit.approve': OWNER,
  'settings.manage': OWNER_MANAGER,
  'users.manage': OWNER_MANAGER,
  'billing.manage': OWNER,
  'platform.access': ['super_admin'] as readonly AppRole[],
} as const satisfies Record<string, readonly AppRole[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: AppRole | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return (PERMISSIONS[permission] as readonly AppRole[]).includes(role);
}

/** Roles that hold a permission, for <RequireRole roles={rolesFor('reports.view')}>. */
export function rolesFor(permission: Permission): AppRole[] {
  return [...PERMISSIONS[permission]];
}

/** Where a role lands after login. */
export function homePathFor(role: AppRole | null | undefined): string {
  switch (role) {
    case 'super_admin':
      return '/platform';
    case 'clerk':
      return '/app/entries';
    case 'owner':
    case 'manager':
      return '/app';
    default:
      return '/login';
  }
}
