import type { DateRange } from './commission';
import type { WasherPayout } from './models';

export type PayoutStatus = 'paid' | 'partial' | 'unpaid' | 'nothing_due';

export interface PayoutSummary {
  paid: number;
  outstanding: number;
  status: PayoutStatus;
}

/**
 * How much of a washer's commission for `range` has been paid. Only payouts
 * whose own period lies inside `range` count, so a weekly payout is not
 * double-counted against the following week.
 */
export function summarizePayouts(
  commission: number,
  payouts: readonly Pick<WasherPayout, 'washerId' | 'from' | 'to' | 'amount'>[],
  washerId: string,
  range: DateRange,
): PayoutSummary {
  const paid = payouts
    .filter((p) => p.washerId === washerId && p.from >= range.from && p.to <= range.to)
    .reduce((s, p) => s + p.amount, 0);
  const outstanding = Math.max(0, commission - paid);
  let status: PayoutStatus;
  if (commission === 0) status = paid > 0 ? 'paid' : 'nothing_due';
  else if (paid >= commission) status = 'paid';
  else if (paid > 0) status = 'partial';
  else status = 'unpaid';
  return { paid, outstanding, status };
}
