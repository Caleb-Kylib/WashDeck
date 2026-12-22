import type { Plan } from './models';

export type PlanFeature =
  | 'entries'
  | 'reconcile'
  | 'commissions'
  | 'closing'
  | 'photoImport'
  | 'reports'
  | 'whatsapp'
  | 'loyalty'
  | 'multiBranch'
  | 'auditApprovals';

export interface PlanDefinition {
  priceKes: number;
  branchLimit: number;
  features: PlanFeature[];
}

const STARTER: PlanFeature[] = ['entries', 'reconcile', 'commissions', 'closing'];
const PRO: PlanFeature[] = [...STARTER, 'photoImport', 'reports', 'whatsapp', 'loyalty'];

/** Monthly price in KES. */
export const PLANS: Record<Plan, PlanDefinition> = {
  starter: { priceKes: 1500, branchLimit: 1, features: STARTER },
  pro: { priceKes: 3000, branchLimit: 1, features: PRO },
  multi_branch: { priceKes: 4500, branchLimit: 5, features: [...PRO, 'multiBranch', 'auditApprovals'] },
};

export const PLAN_ORDER: Plan[] = ['starter', 'pro', 'multi_branch'];

export const ALL_PLAN_FEATURES: PlanFeature[] = PLANS.multi_branch.features;
