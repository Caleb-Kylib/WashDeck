import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

/**
 * Auth session and the tenant/branch the user is working in.
 * Server data (user, memberships) lives in TanStack Query, not here.
 */
interface SessionState {
  token: string | null;
  userId: string | null;
  activeTenantId: string | null;
  activeBranchId: string | null;
  setSession: (token: string, userId: string) => void;
  clearSession: () => void;
  setActiveTenant: (tenantId: string, branchId: string | null) => void;
  setActiveBranch: (branchId: string) => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      userId: null,
      activeTenantId: null,
      activeBranchId: null,
      setSession: (token, userId) => set({ token, userId }),
      clearSession: () => set({ token: null, userId: null, activeTenantId: null, activeBranchId: null }),
      setActiveTenant: (activeTenantId, activeBranchId) => set({ activeTenantId, activeBranchId }),
      setActiveBranch: (activeBranchId) => set({ activeBranchId }),
    }),
    {
      name: 'washdesk-session',
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

/** Non-React accessor for the API client. */
export const getAccessToken = () => useSessionStore.getState().token;
