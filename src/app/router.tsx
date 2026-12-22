import { lazy, Suspense, type ComponentType } from 'react';
import { createBrowserRouter, Navigate, Outlet, ScrollRestoration, type RouteObject } from 'react-router-dom';
import { rolesFor, type Permission } from '@/core/permissions';
import { FullPageLoader } from '@/components/shared/LoadingState';
import { NotFound, RouteError } from './RouteError';
import { SETTINGS_SECTIONS } from './navigation';

// Route-level code splitting: every page is its own chunk.
const LandingPage = lazy(() => import('@/features/landing/LandingPage'));
const LegalPage = lazy(() => import('@/features/landing/LegalPage'));
const LoginPage = lazy(() => import('@/features/auth/LoginPage'));
const RequireAuth = lazy(() => import('@/features/auth/guards').then((module) => ({ default: module.RequireAuth })));
const RequireRole = lazy(() => import('@/features/auth/guards').then((module) => ({ default: module.RequireRole })));
const AppShell = lazy(() => import('./AppShell').then((module) => ({ default: module.AppShell })));
const AppIndex = lazy(() => import('./AppIndex'));
const ApplicationProviders = lazy(() => import('./ApplicationProviders'));
const OnboardingPage = lazy(() => import('@/features/auth/OnboardingPage'));
const EntriesPage = lazy(() => import('@/features/entries/EntriesPage'));
const ImportPage = lazy(() => import('@/features/import/ImportPage'));
const ReconcilePage = lazy(() => import('@/features/reconcile/ReconcilePage'));
const WashersPage = lazy(() => import('@/features/washers/WashersPage'));
const WasherDetailPage = lazy(() => import('@/features/washers/WasherDetailPage'));
const ExpensesPage = lazy(() => import('@/features/expenses/ExpensesPage'));
const ReportsPage = lazy(() => import('@/features/reports/ReportsPage'));
const CustomersPage = lazy(() => import('@/features/customers/CustomersPage'));
const AuditPage = lazy(() => import('@/features/audit/AuditPage'));
const CloseDayPage = lazy(() => import('@/features/closing/CloseDayPage'));
const SettingsLayout = lazy(() => import('@/features/settings/SettingsLayout'));
const LanguageSettings = lazy(() => import('@/features/settings/LanguageSettings'));
const SettingsSectionPlaceholder = lazy(() => import('@/features/settings/SettingsSectionPlaceholder'));
const BillingPage = lazy(() => import('@/features/billing/BillingPage'));
const TenantsPage = lazy(() => import('@/features/platform/TenantsPage'));
const TenantDetailPage = lazy(() => import('@/features/platform/TenantDetailPage'));
const MetricsPage = lazy(() => import('@/features/platform/MetricsPage'));
const FeatureFlagsPage = lazy(() => import('@/features/platform/FeatureFlagsPage'));

/** Wraps a page in a role guard derived from a permission. */
function guarded(permission: Permission, Page: ComponentType) {
  return (
    <RequireRole roles={rolesFor(permission)}>
      <Page />
    </RequireRole>
  );
}

function RootLayout() {
  return (
    <>
      <ScrollRestoration />
      {/* Full-screen pages (login, onboarding) load here; shell pages have their own Suspense. */}
      <Suspense fallback={<FullPageLoader />}>
        <Outlet />
      </Suspense>
    </>
  );
}

const settingsChildren: RouteObject[] = [
  { index: true, element: <Navigate to="services" replace /> },
  ...SETTINGS_SECTIONS.map<RouteObject>((s) => ({
    path: s.key,
    element:
      s.key === 'language' ? (
        guarded(s.permission, LanguageSettings)
      ) : s.key === 'billing' ? (
        guarded(s.permission, BillingPage)
      ) : (
        <RequireRole roles={rolesFor(s.permission)}>
          <SettingsSectionPlaceholder section={s.key} />
        </RequireRole>
      ),
  })),
];

export const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/privacy', element: <LegalPage type="privacy" /> },
      { path: '/terms', element: <LegalPage type="terms" /> },
      {
        element: <ApplicationProviders />,
        children: [
          { path: '/login', element: <LoginPage /> },
          {
            path: '/onboarding',
            element: (
              <RequireAuth>
                <OnboardingPage />
              </RequireAuth>
            ),
          },
          {
            path: '/app',
            element: (
              <RequireAuth requireMembership>
                <AppShell area="tenant" />
              </RequireAuth>
            ),
            errorElement: <RouteError />,
            children: [
              { index: true, element: <AppIndex /> },
              { path: 'entries', element: guarded('entries.view', EntriesPage) },
              { path: 'entries/import', element: guarded('entries.import', ImportPage) },
              { path: 'reconcile', element: guarded('reconcile.manage', ReconcilePage) },
              { path: 'washers', element: guarded('washers.view', WashersPage) },
              { path: 'washers/:id', element: guarded('washers.view', WasherDetailPage) },
              { path: 'expenses', element: guarded('expenses.manage', ExpensesPage) },
              { path: 'reports', element: guarded('reports.view', ReportsPage) },
              { path: 'customers', element: guarded('customers.view', CustomersPage) },
              { path: 'audit', element: guarded('audit.view', AuditPage) },
              { path: 'close-day', element: guarded('closing.perform', CloseDayPage) },
              {
                path: 'settings',
                element: guarded('settings.manage', SettingsLayout),
                children: settingsChildren,
              },
              { path: '*', element: <NotFound /> },
            ],
          },
          {
            path: '/platform',
            element: (
              <RequireAuth>
                <RequireRole roles={['super_admin']}>
                  <AppShell area="platform" />
                </RequireRole>
              </RequireAuth>
            ),
            errorElement: <RouteError />,
            children: [
              { index: true, element: <TenantsPage /> },
              { path: 'tenants/:id', element: <TenantDetailPage /> },
              { path: 'metrics', element: <MetricsPage /> },
              { path: 'flags', element: <FeatureFlagsPage /> },
              { path: '*', element: <NotFound /> },
            ],
          },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
