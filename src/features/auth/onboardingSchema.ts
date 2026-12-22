import { z } from 'zod';
import { normalizeKenyanPhone } from '@/core/phone';
import type { WasherPay } from '@/core/models';
import type { OnboardingInput } from '@/lib/api';

const name2 = z.string().trim().min(2, 'validation.minChars2');
const MAX_PRICE = 100_000;

export const serviceRowSchema = z.object({
  name: name2,
  price: z
    .number({ invalid_type_error: 'validation.amount' })
    .int('validation.wholeShillings')
    .positive('validation.positive')
    .max(MAX_PRICE, 'validation.maxPrice'),
});

export const washerRowSchema = z
  .object({
    name: name2,
    payType: z.enum(['per_car', 'percentage', 'flat']),
    /** KES per car, percent, or salary depending on payType. */
    amount: z.number({ invalid_type_error: 'validation.amount' }).nonnegative('validation.nonNegative'),
    period: z.enum(['day', 'week', 'month']),
  })
  .superRefine((w, ctx) => {
    if (w.payType === 'percentage' && w.amount > 100) {
      ctx.addIssue({ code: 'custom', path: ['amount'], message: 'validation.percentRange' });
    }
    if (w.payType !== 'percentage' && !Number.isInteger(w.amount)) {
      ctx.addIssue({ code: 'custom', path: ['amount'], message: 'validation.wholeShillings' });
    }
  });

export const clerkSchema = z
  .object({
    invite: z.boolean(),
    name: z.string().trim(),
    phone: z.string().trim(),
  })
  .superRefine((c, ctx) => {
    if (!c.invite) return;
    if (c.name.length < 2) ctx.addIssue({ code: 'custom', path: ['name'], message: 'validation.minChars2' });
    if (!normalizeKenyanPhone(c.phone)) ctx.addIssue({ code: 'custom', path: ['phone'], message: 'validation.phone' });
  });

export const onboardingSchema = z.object({
  ownerName: name2,
  businessName: name2,
  branchName: name2,
  location: z.string().trim(),
  services: z.array(serviceRowSchema).min(1, 'validation.atLeastOneService'),
  washers: z.array(washerRowSchema).min(1, 'validation.atLeastOneWasher'),
  clerk: clerkSchema,
});

export type OnboardingForm = z.infer<typeof onboardingSchema>;
export type WasherRow = z.infer<typeof washerRowSchema>;

export const ONBOARDING_STEPS = ['business', 'services', 'washers', 'clerk'] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export const STEP_FIELDS: Record<OnboardingStep, (keyof OnboardingForm)[]> = {
  business: ['ownerName', 'businessName', 'branchName', 'location'],
  services: ['services'],
  washers: ['washers'],
  clerk: ['clerk'],
};

export const DEFAULT_SERVICES = [
  { name: 'Basic Wash', price: 500 },
  { name: 'Full Wash', price: 800 },
  { name: 'Interior Detail', price: 1500 },
  { name: 'Engine Wash', price: 700 },
];

export const DEFAULT_PAY_AMOUNT: Record<WasherRow['payType'], number> = {
  per_car: 150,
  percentage: 30,
  flat: 15000,
};

export function toWasherPay(w: WasherRow): WasherPay {
  switch (w.payType) {
    case 'per_car':
      return { type: 'per_car', amountPerCar: w.amount };
    case 'percentage':
      return { type: 'percentage', percent: w.amount };
    case 'flat':
      return { type: 'flat', amount: w.amount, period: w.period };
  }
}

export function toOnboardingInput(f: OnboardingForm): OnboardingInput {
  return {
    ownerName: f.ownerName,
    businessName: f.businessName,
    branchName: f.branchName,
    location: f.location || null,
    services: f.services,
    washers: f.washers.map((w) => ({ name: w.name, pay: toWasherPay(w) })),
    clerk: f.clerk.invite ? { name: f.clerk.name, phone: f.clerk.phone } : null,
  };
}
