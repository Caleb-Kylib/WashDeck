import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { can as canRole, homePathFor, type Permission } from '@/core/permissions';
import type { AppRole, Branch, Tenant, TenantRole, User } from '@/core/models';
import { api, type MembershipDetail } from '@/lib/api';
import { queryKeys } from '@/lib/queryClient';
import { useSessionStore } from '@/lib/stores/session';

export type AuthStatus = 'anonymous' | 'loading' | 'authenticated' | 'error';

export interface AuthState {
  status: AuthStatus;
  error: unknown;
  user: User | null;
  memberships: MembershipDetail[];
  activeMembership: MembershipDetail | null;
  tenant: Tenant | null;
  branch: Branch | null;
  branches: Branch[];
  /** Role in the active tenant. */
  role: TenantRole | null;
  isSuperAdmin: boolean;
  /** True if the user holds any of `roles` (tenant role or super_admin). */
  hasRole: (roles: readonly AppRole[]) => boolean;
  can: (permission: Permission) => boolean;
  /** Landing path for this user. */
  homePath: string;
  switchTenant: (tenantId: string) => void;
  switchBranch: (branchId: string) => void;
  signOut: () => Promise<void>;
  refetch: () => void;
}

export function useMeQuery() {
  const token = useSessionStore((s) => s.token);
  return useQuery({
    queryKey: queryKeys.me(token),
    queryFn: () => api.auth.getMe(),
    enabled: !!token,
    staleTime: 5 * 60_000,
  });
}

/**
 * Resolves the active tenant and branch from the persisted selection,
 * falling back to the first membership/branch the user can access.
 */
export function resolveActive(
  memberships: MembershipDetail[],
  tenantId: string | null,
  branchId: string | null,
): { membership: MembershipDetail | null; branch: Branch | null } {
  const membership = memberships.find((m) => m.tenantId === tenantId) ?? memberships[0] ?? null;
  const branch = membership
    ? (membership.branches.find((b) => b.id === branchId) ?? membership.branches[0] ?? null)
    : null;
  return { membership, branch };
}

export function computeHomePath(
  user: User | null,
  memberships: MembershipDetail[],
  role: TenantRole | null,
): string {
  if (!user) return '/login';
  if (memberships.length === 0) return user.platformRole === 'super_admin' ? '/platform' : '/onboarding';
  return homePathFor(role);
}

export function useAuth(): AuthState {
  const queryClient = useQueryClient();
  const token = useSessionStore((s) => s.token);
  const activeTenantId = useSessionStore((s) => s.activeTenantId);
  const activeBranchId = useSessionStore((s) => s.activeBranchId);
  const setActiveTenant = useSessionStore((s) => s.setActiveTenant);
  const setActiveBranch = useSessionStore((s) => s.setActiveBranch);
  const clearSession = useSessionStore((s) => s.clearSession);
  const me = useMeQuery();

  const signOut = useCallback(async () => {
    try {
      await api.auth.signOut();
    } catch {
      // Signing out locally must work even offline.
    }
    clearSession();
    queryClient.clear();
  }, [clearSession, queryClient]);

  return useMemo<AuthState>(() => {
    const user = me.data?.user ?? null;
    const memberships = me.data?.memberships ?? [];
    const { membership, branch } = resolveActive(memberships, activeTenantId, activeBranchId);
    const role = membership?.role ?? null;
    const isSuperAdmin = user?.platformRole === 'super_admin';

    const status: AuthStatus = !token
      ? 'anonymous'
      : me.data
        ? 'authenticated'
        : me.isError
          ? 'error'
          : 'loading';

    return {
      status,
      error: me.error,
      user,
      memberships,
      activeMembership: membership,
      tenant: membership?.tenant ?? null,
      branch,
      branches: membership?.branches ?? [],
      role,
      isSuperAdmin,
      hasRole: (roles) => (role !== null && roles.includes(role)) || (isSuperAdmin && roles.includes('super_admin')),
      can: (permission) => canRole(role, permission) || (isSuperAdmin && canRole('super_admin', permission)),
      homePath: computeHomePath(user, memberships, role),
      switchTenant: (tenantId) => {
        const target = memberships.find((m) => m.tenantId === tenantId);
        setActiveTenant(tenantId, target?.branches[0]?.id ?? null);
      },
      switchBranch: setActiveBranch,
      signOut,
      refetch: () => void me.refetch(),
    };
  }, [me, token, activeTenantId, activeBranchId, setActiveTenant, setActiveBranch, signOut]);
}
