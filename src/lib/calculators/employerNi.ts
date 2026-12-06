import {
  EMPLOYER_NI_CATEGORY_INFO,
  UK_RATES_2026,
  type EmployerNiCategory,
} from '../../data/ukRates2026';
import { roundPence, sanitizeNumber } from '../formatters';

export type PayPeriod = 'annual' | 'monthly' | 'weekly';

export interface EmployerNiInput {
  grossPay: number;
  period?: PayPeriod;
  category?: EmployerNiCategory;
  applyEmploymentAllowance?: boolean;
  allowanceUsedElsewhere?: number; // optional prior EA already consumed
}

export interface EmployerNiResult {
  category: EmployerNiCategory;
  period: PayPeriod;
  annualGrossPay: number;
  annualThreshold: number;
  annualNiableEarnings: number;
  grossAnnualEmployerNi: number;
  employmentAllowanceClaimed: number;
  employmentAllowanceRemaining: number;
  netAnnualEmployerNi: number;
  netMonthlyEmployerNi: number;
  netWeeklyEmployerNi: number;
  effectiveNiRate: number;
}

function toAnnualGross(amount: number, period: PayPeriod): number {
  switch (period) {
    case 'monthly':
      return amount * 12;
    case 'weekly':
      return amount * UK_RATES_2026.taxYear.weeksPerYear;
    case 'annual':
    default:
      return amount;
  }
}

export function calculateEmployerNi(input: EmployerNiInput): EmployerNiResult {
  const period: PayPeriod = input.period ?? 'annual';
  const category: EmployerNiCategory = input.category ?? 'A';
  const cleanPay = sanitizeNumber(input.grossPay, { min: 0, fallback: 0 });
  const annualGrossPay = roundPence(toAnnualGross(cleanPay, period));

  const annualThreshold = EMPLOYER_NI_CATEGORY_INFO[category].zeroRateLimitAnnual;
  const annualNiableEarnings = Math.max(0, roundPence(annualGrossPay - annualThreshold));
  const grossAnnualEmployerNi = roundPence(annualNiableEarnings * UK_RATES_2026.employerNi.rate);

  const maxAllowance = UK_RATES_2026.employerNi.employmentAllowance.maxAnnual;
  const alreadyUsed = sanitizeNumber(input.allowanceUsedElsewhere, {
    min: 0,
    max: maxAllowance,
    fallback: 0,
  });
  const availableAllowance = Math.max(0, maxAllowance - alreadyUsed);

  const employmentAllowanceClaimed = input.applyEmploymentAllowance
    ? roundPence(Math.min(grossAnnualEmployerNi, availableAllowance))
    : 0;

  const netAnnualEmployerNi = roundPence(Math.max(0, grossAnnualEmployerNi - employmentAllowanceClaimed));
  const employmentAllowanceRemaining = input.applyEmploymentAllowance
    ? roundPence(Math.max(0, availableAllowance - employmentAllowanceClaimed))
    : roundPence(availableAllowance);

  const netMonthlyEmployerNi = roundPence(netAnnualEmployerNi / 12);
  const netWeeklyEmployerNi = roundPence(netAnnualEmployerNi / UK_RATES_2026.taxYear.weeksPerYear);
  const effectiveNiRate = annualGrossPay > 0 ? netAnnualEmployerNi / annualGrossPay : 0;

  return {
    category,
    period,
    annualGrossPay,
    annualThreshold,
    annualNiableEarnings,
    grossAnnualEmployerNi,
    employmentAllowanceClaimed,
    employmentAllowanceRemaining,
    netAnnualEmployerNi,
    netMonthlyEmployerNi,
    netWeeklyEmployerNi,
    effectiveNiRate,
  };
}
