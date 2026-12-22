import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { AppRole } from '@/core/models';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { FullPageLoader } from '@/components/shared/LoadingState';
import { Button } from '@/components/ui/button';
import { useAuth } from './useAuth';

interface GuardProps {
  children?: React.ReactNode;
}

/**
 * Requires a signed-in user. With `requireMembership`, users without a car
 * wash are sent to onboarding (or the platform area for super admins).
 */
export function RequireAuth({ children, requireMembership = false }: GuardProps & { requireMembership?: boolean }) {
  const { t } = useTranslation();
  const auth = useAuth();
  const location = useLocation();

  if (auth.status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (auth.status === 'loading') return <FullPageLoader label={t('auth.checkingSession')} />;
  if (auth.status === 'error') {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <ErrorState error={auth.error} onRetry={auth.refetch} />
      </div>
    );
  }
  if (requireMembership && auth.memberships.length === 0) {
    return <Navigate to={auth.homePath} replace />;
  }
  return children ? <>{children}</> : <Outlet />;
}

/**
 * Renders children only for the given roles. Others see an in-place
 * "no access" screen (not a redirect) so a shared link explains itself.
 * The server enforces the same rules; this guard only shapes the UI.
 */
export function RequireRole({ roles, children }: GuardProps & { roles: readonly AppRole[] }) {
  const auth = useAuth();
  if (!auth.hasRole(roles)) return <Forbidden />;
  return children ? <>{children}</> : <Outlet />;
}

export function Forbidden() {
  const { t } = useTranslation();
  const auth = useAuth();
  const roleLabel = auth.role ? t(`roles.${auth.role}`) : auth.isSuperAdmin ? t('roles.super_admin') : '';
  return (
    <EmptyState
      icon={ShieldAlert}
      title={t('guard.forbiddenTitle')}
      description={t('guard.forbiddenBody', { role: roleLabel })}
      action={
        <Button asChild>
          <Link to={auth.homePath}>{t('common.goHome')}</Link>
        </Button>
      }
    />
  );
}
