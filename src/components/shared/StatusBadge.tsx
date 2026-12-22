import {
  AlertTriangle,
  Banknote,
  CircleCheck,
  CircleX,
  Clock,
  CloudOff,
  Lock,
  LockOpen,
  Smartphone,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Badge, type BadgeProps } from '@/components/ui/badge';

export type Status =
  | 'cash'
  | 'mpesa'
  | 'matched'
  | 'paid'
  | 'unpaid'
  | 'pending'
  | 'lowConfidence'
  | 'mismatch'
  | 'error'
  | 'synced'
  | 'offline'
  | 'closed'
  | 'open';

const MAP: Record<Status, { variant: NonNullable<BadgeProps['variant']>; icon: LucideIcon }> = {
  cash: { variant: 'muted', icon: Banknote },
  mpesa: { variant: 'success', icon: Smartphone },
  matched: { variant: 'success', icon: CircleCheck },
  paid: { variant: 'success', icon: CircleCheck },
  unpaid: { variant: 'warning', icon: Clock },
  pending: { variant: 'warning', icon: Clock },
  lowConfidence: { variant: 'warning', icon: AlertTriangle },
  mismatch: { variant: 'danger', icon: CircleX },
  error: { variant: 'danger', icon: CircleX },
  synced: { variant: 'success', icon: CircleCheck },
  offline: { variant: 'muted', icon: CloudOff },
  closed: { variant: 'secondary', icon: Lock },
  open: { variant: 'outline', icon: LockOpen },
};

interface StatusBadgeProps {
  status: Status;
  /** Overrides the default label, e.g. "Pending 3". */
  label?: string;
  className?: string;
}

/**
 * Status colours always come with an icon and a text label so meaning never
 * depends on colour alone.
 */
export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const { t } = useTranslation();
  const { variant, icon: Icon } = MAP[status];
  return (
    <Badge variant={variant} className={className}>
      <Icon aria-hidden="true" />
      {label ?? t(`status.${status}`)}
    </Badge>
  );
}
