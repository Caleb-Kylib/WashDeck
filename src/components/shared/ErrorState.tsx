import { AlertTriangle, RefreshCw, WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { isApiError } from '@/lib/api';
import { cn } from '@/lib/utils';

/** Translated, user-facing message for any thrown value. */
export function useErrorMessage() {
  const { t } = useTranslation();
  return (error: unknown) => (isApiError(error) ? t(`errors.${error.code}`) : t('errors.unknown'));
}

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  title?: string;
  className?: string;
}

export function ErrorState({ error, onRetry, title, className }: ErrorStateProps) {
  const { t } = useTranslation();
  const message = useErrorMessage()(error);
  const offline = isApiError(error) && error.code === 'network';
  const Icon = offline ? WifiOff : AlertTriangle;

  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center gap-3 px-6 py-12 text-center', className)}>
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-danger-soft text-danger-text">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </div>
      <div className="max-w-sm space-y-1">
        <h2 className="text-base font-semibold">{title ?? t('errors.title')}</h2>
        <p className="text-sm text-muted-foreground">{message}</p>
      </div>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          <RefreshCw />
          {t('common.retry')}
        </Button>
      )}
    </div>
  );
}
