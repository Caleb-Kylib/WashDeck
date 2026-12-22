import { formatMoney } from '@/core/money';
import { cn } from '@/lib/utils';

interface MoneyTextProps {
  amount: number;
  /** "always" prints +/- (variances). */
  signDisplay?: 'auto' | 'always';
  /** "signed" colours positive green and negative red. */
  tone?: 'none' | 'signed';
  className?: string;
}

/** Integer KES rendered as "KES 12,500" with tabular digits. */
export function MoneyText({ amount, signDisplay = 'auto', tone = 'none', className }: MoneyTextProps) {
  return (
    <span
      className={cn(
        'tabular whitespace-nowrap',
        tone === 'signed' && amount > 0 && 'text-success-text',
        tone === 'signed' && amount < 0 && 'text-danger-text',
        className,
      )}
    >
      {formatMoney(amount, { signDisplay })}
    </span>
  );
}
