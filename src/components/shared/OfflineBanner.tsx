import { WifiOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useOnlineStatus } from '@/lib/hooks/useOnlineStatus';
import { cn } from '@/lib/utils';

/** Announced politely to screen readers when the connection drops. */
export function OfflineBanner({ className }: { className?: string }) {
  const { t } = useTranslation();
  const online = useOnlineStatus();
  return (
    <div role="status" aria-live="polite" className={cn(online && 'sr-only', className)}>
      {!online && (
        <div className="flex items-center gap-2 bg-warning-soft px-4 py-2 text-sm font-medium text-warning-text">
          <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t('network.offlineBanner')}</span>
        </div>
      )}
    </div>
  );
}
