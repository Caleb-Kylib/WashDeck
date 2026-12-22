import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 512 512" aria-hidden="true" className={cn('h-8 w-8 shrink-0', className)}>
      <rect width="512" height="512" rx="112" className="fill-primary" />
      <path d="M256 104c-52 72-104 132-104 196a104 104 0 0 0 208 0c0-64-52-124-104-196z" className="fill-primary-foreground" />
      <path d="M212 300a44 44 0 0 0 44 44" strokeWidth="20" strokeLinecap="round" fill="none" className="stroke-primary" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <span className={cn('inline-flex items-center gap-2 text-lg font-bold tracking-tight', className)}>
      <LogoMark />
      {t('common.appName')}
    </span>
  );
}
