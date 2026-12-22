import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import '@/lib/i18n';
import type { TenantRole } from '@/core/models';
import { splitMobileNav, TENANT_NAV } from '@/app/navigation';
import { can } from '@/core/permissions';
import type { Me } from '@/lib/api';
import { createSeed } from '@/lib/api/mock/seed';
import { queryKeys } from '@/lib/queryClient';
import { useSessionStore } from '@/lib/stores/session';
import { RequireAuth, RequireRole } from './guards';

const seed = createSeed();

function meFor(role: TenantRole | null, platformAdmin = false): Me {
  const user = { ...seed.users[0]!, platformRole: platformAdmin ? ('super_admin' as const) : null };
  const tenant = seed.tenants[0]!;
  return {
    user,
    memberships: role
      ? [
          {
            id: 'm1',
            userId: user.id,
            tenantId: tenant.id,
            role,
            branchIds: [],
            status: 'active',
            createdAt: tenant.createdAt,
            tenant,
            branches: seed.branches.filter((b) => b.tenantId === tenant.id),
          },
        ]
      : [],
  };
}

function renderWith(me: Me | null, ui: React.ReactNode, path = '/app/x') {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  if (me) {
    useSessionStore.setState({ token: 'tok', userId: me.user.id });
    client.setQueryData(queryKeys.me('tok'), me);
  } else {
    useSessionStore.setState({ token: null, userId: null });
  }
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/login" element={<p>login screen</p>} />
          <Route path="/onboarding" element={<p>onboarding screen</p>} />
          <Route path="/platform" element={<p>platform screen</p>} />
          <Route path="/app/x" element={ui} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  useSessionStore.setState({ token: null, userId: null, activeTenantId: null, activeBranchId: null });
});

describe('RequireRole', () => {
  it('renders children for an allowed role', () => {
    renderWith(meFor('owner'), <RequireRole roles={['owner', 'manager']}>secret report</RequireRole>);
    expect(screen.getByText('secret report')).toBeInTheDocument();
  });

  it('shows a no-access screen for other roles', () => {
    renderWith(meFor('clerk'), <RequireRole roles={['owner', 'manager']}>secret report</RequireRole>);
    expect(screen.queryByText('secret report')).not.toBeInTheDocument();
    expect(screen.getByText("You don't have access to this page")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to my home screen' })).toHaveAttribute('href', '/app/entries');
  });

  it('allows super_admin only where listed', () => {
    renderWith(meFor(null, true), <RequireRole roles={['super_admin']}>platform tools</RequireRole>);
    expect(screen.getByText('platform tools')).toBeInTheDocument();
  });
});

describe('RequireAuth', () => {
  it('redirects anonymous users to login', () => {
    renderWith(null, <RequireAuth>private</RequireAuth>);
    expect(screen.getByText('login screen')).toBeInTheDocument();
  });

  it('sends users without a car wash to onboarding when membership is required', () => {
    renderWith(meFor(null), <RequireAuth requireMembership>private</RequireAuth>);
    expect(screen.getByText('onboarding screen')).toBeInTheDocument();
  });

  it('sends a super admin without memberships to the platform area', () => {
    renderWith(meFor(null, true), <RequireAuth requireMembership>private</RequireAuth>);
    expect(screen.getByText('platform screen')).toBeInTheDocument();
  });
});

describe('role-aware navigation', () => {
  const navFor = (role: TenantRole) => TENANT_NAV.filter((i) => can(role, i.permission));

  it('gives owners the specified mobile tabs', () => {
    expect(splitMobileNav(navFor('owner')).tabs.map((i) => i.key)).toEqual(['dashboard', 'entries', 'reconcile', 'washers']);
  });

  it('shows clerks only entries, photo import and day closing', () => {
    const items = navFor('clerk');
    expect(items.map((i) => i.key)).toEqual(['entries', 'import', 'closeDay']);
    expect(splitMobileNav(items).tabs.map((i) => i.key)).toEqual(['entries', 'closeDay']);
  });
});
