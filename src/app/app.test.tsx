import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import '@/lib/i18n';
import { resetDb } from '@/lib/api/mock/db';
import { useSessionStore } from '@/lib/stores/session';
import { useUiStore } from '@/lib/stores/ui';
import { Providers } from './providers';
import { routes } from './router';

function renderApp(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(
    <Providers>
      <RouterProvider router={router} />
    </Providers>,
  );
  return router;
}

async function signIn(phone: string) {
  const user = userEvent.setup();
  await user.type(await screen.findByLabelText('Phone number'), phone);
  await user.click(screen.getByRole('button', { name: 'Send code' }));
  await user.type(await screen.findByLabelText('6-digit code'), '123456');
  return user;
}

// Routes are lazy-loaded. Compile the chunks these tests visit up front, so
// each test measures app behaviour rather than first-time module transforms.
beforeAll(async () => {
  await Promise.all([
    import('@/features/auth/LoginPage'),
    import('@/features/auth/OnboardingPage'),
    import('@/features/auth/guards'),
    import('./AppShell'),
    import('./AppIndex'),
    import('./ApplicationProviders'),
    import('@/features/dashboard/DashboardPage'),
    import('@/features/entries/EntriesPage'),
    import('@/features/reconcile/ReconcilePage'),
    import('@/lib/api/mock/mockApi'),
  ]);
}, 60_000);

beforeEach(() => {
  resetDb();
  useSessionStore.setState({ token: null, userId: null, activeTenantId: null, activeBranchId: null });
  useUiStore.setState({ language: 'en', theme: 'light' });
});

describe('app shell and auth (mock API)', () => {
  it('redirects anonymous users from /app to login', async () => {
    const router = renderApp('/app');
    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/login');
  });

  it('signs an owner in and shows role-aware navigation', async () => {
    const router = renderApp('/login');
    await signIn('0712345678');
    await waitFor(() => expect(router.state.location.pathname).toBe('/app'));
    const nav = await screen.findByRole('navigation', { name: 'Main navigation' });
    for (const label of ['Home', 'Entries', 'Reconcile', 'Washers', 'More']) {
      expect(within(nav).getByText(label)).toBeInTheDocument();
    }
  });

  it('lands a clerk on daily entries and hides owner-only screens', async () => {
    const router = renderApp('/login');
    await signIn('733000003');
    await waitFor(() => expect(router.state.location.pathname).toBe('/app/entries'));
    const nav = await screen.findByRole('navigation', { name: 'Main navigation' });
    expect(within(nav).queryByText('Reconcile')).not.toBeInTheDocument();
    expect(within(nav).getByText('Close day')).toBeInTheDocument();

    await router.navigate('/app/reconcile');
    expect(await screen.findByText("You don't have access to this page")).toBeInTheDocument();
  });

  it('rejects a wrong OTP with a message', async () => {
    renderApp('/login');
    const user = userEvent.setup();
    await user.type(await screen.findByLabelText('Phone number'), '0712345678');
    await user.click(screen.getByRole('button', { name: 'Send code' }));
    await user.type(await screen.findByLabelText('6-digit code'), '000000');
    expect(await screen.findByRole('alert')).toHaveTextContent('That code is not correct');
  });

  it('sends a new number to onboarding and creates the car wash', async () => {
    const router = renderApp('/login');
    const user = await signIn('0799111222');
    await waitFor(() => expect(router.state.location.pathname).toBe('/onboarding'));

    await user.type(await screen.findByLabelText('Your name'), 'Mary Njeri');
    await user.type(screen.getByLabelText('Car wash name'), 'Bubbles Car Wash');
    await user.type(screen.getByLabelText('Branch name'), 'Kasarani');
    await user.click(screen.getByRole('button', { name: /Continue/ }));

    // Default Kenyan services are prefilled.
    expect(await screen.findByDisplayValue('Basic Wash')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Continue/ }));

    await user.type(await screen.findByLabelText('Washer name'), 'Juma');
    await user.click(screen.getByRole('button', { name: /Continue/ }));

    await user.click(await screen.findByRole('switch', { name: 'Invite a clerk now' }));
    await user.click(screen.getByRole('button', { name: /Finish setup/ }));

    await waitFor(() => expect(router.state.location.pathname).toBe('/app'));
    expect(await screen.findAllByText('Bubbles Car Wash')).not.toHaveLength(0);
  });

  it('switches the UI to Kiswahili', async () => {
    renderApp('/login');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('radio', { name: 'Kiswahili' }));
    expect(await screen.findByRole('heading', { name: 'Ingia' })).toBeInTheDocument();
  });
});
