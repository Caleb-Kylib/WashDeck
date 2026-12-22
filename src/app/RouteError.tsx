import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';

export function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[60dvh] items-center justify-center">
      <EmptyState
        icon={FileQuestion}
        title={t('errors.notFoundTitle')}
        description={t('errors.notFoundBody')}
        action={
          <Button asChild>
            <Link to="/">{t('common.goHome')}</Link>
          </Button>
        }
      />
    </div>
  );
}

/** Router errorElement: unexpected render errors and failed chunk loads. */
export function RouteError() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  if (import.meta.env.DEV) console.error(error);
  return (
    <div className="flex min-h-[60dvh] items-center justify-center">
      <ErrorState error={error} onRetry={() => window.location.reload()} />
    </div>
  );
}
