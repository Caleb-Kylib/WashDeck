import { z } from 'zod';
import { nowIso } from '@/core/dates';
import { normalizeKenyanPhone } from '@/core/phone';
import { newId } from '@/lib/uuid';

export const leadSchema = z.object({
  name: z.string().trim().min(2, 'validation.minChars2'),
  carWashName: z.string().trim().min(2, 'validation.minChars2'),
  phone: z.string().trim().refine((value) => normalizeKenyanPhone(value) !== null, 'validation.phone'),
  branches: z.number().int('landing.lead.branchesError').min(1, 'landing.lead.branchesError').max(50, 'landing.lead.branchesError'),
});

export type LeadInput = z.infer<typeof leadSchema>;

export interface MarketingLead extends Omit<LeadInput, 'phone'> {
  id: string;
  phone: string;
  source: 'public_homepage';
  createdAt: string;
}

const LEADS_KEY = 'washdesk-marketing-leads';

/**
 * Mock `POST /api/marketing/leads` endpoint. It validates and normalizes the
 * payload, waits like a network request, and stores leads locally for the demo.
 * Replace this module with a public server endpoint before production.
 */
export async function postMarketingLead(payload: LeadInput): Promise<MarketingLead> {
  const input = leadSchema.parse(payload);
  await new Promise((resolve) => window.setTimeout(resolve, 450));
  if (!navigator.onLine) throw new Error('offline');

  const lead: MarketingLead = {
    id: newId(),
    name: input.name,
    carWashName: input.carWashName,
    phone: normalizeKenyanPhone(input.phone)!,
    branches: input.branches,
    source: 'public_homepage',
    createdAt: nowIso(),
  };

  const existing = readMockLeads();
  localStorage.setItem(LEADS_KEY, JSON.stringify([...existing, lead]));
  return lead;
}

export function readMockLeads(): MarketingLead[] {
  try {
    const raw = localStorage.getItem(LEADS_KEY);
    return raw ? (JSON.parse(raw) as MarketingLead[]) : [];
  } catch {
    return [];
  }
}
