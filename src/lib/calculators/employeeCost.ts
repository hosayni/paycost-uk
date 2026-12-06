import { UK_RATES_2026, type EmployerNiCategory } from '../../data/ukRates2026';
import { roundPence, sanitizeNumber } from '../formatters';
import { calculateEmployerNi } from './employerNi';

export type PensionBasis = 'qualifying-earnings' | 'full-gross';

export interface EmployeeCostInput {
  grossAnnualSalary: number;
  niCategory?: EmployerNiCategory;
  applyEmploymentAllowance?: boolean;
  employerPensionRatePct?: number; // e.g. 3 for 3%
  pensionBasis?: PensionBasis;
  annualOnCosts?: number; // software, EL insurance, benefits, training
}

export interface EmployeeCostResult {
  grossAnnualSalary: number;
  employerNi: number;
  pensionableEarnings: number;
  employerPension: number;
  qualifiesForAutoEnrolment: boolean;
  annualOnCosts: number;
  totalAnnualCost: number;
  totalMonthlyCost: number;
  totalWeeklyCost: number;
  costMultiplier: number;
  onCostPercentage: number;
}

export function calculateEmployeeCost(input: EmployeeCostInput): EmployeeCostResult {
  const grossAnnualSalary = roundPence(sanitizeNumber(input.grossAnnualSalary, { min: 0, fallback: 0 }));
  const niCategory: EmployerNiCategory = input.niCategory ?? 'A';
  const employerPensionRatePct = sanitizeNumber(input.employerPensionRatePct, {
    min: 0,
    max: 100,
    fallback: UK_RATES_2026.pension.employerMinimumRate * 100,
  });
  const pensionBasis: PensionBasis = input.pensionBasis ?? 'qualifying-earnings';
  const annualOnCosts = roundPence(sanitizeNumber(input.annualOnCosts, { min: 0, fallback: 0 }));

  const niResult = calculateEmployerNi({
    grossPay: grossAnnualSalary,
    period: 'annual',
    category: niCategory,
    applyEmploymentAllowance: input.applyEmploymentAllowance,
  });

  const {
    autoEnrolmentTriggerAnnual,
    qualifyingEarningsLowerAnnual,
    qualifyingEarningsUpperAnnual,
  } = UK_RATES_2026.pension;

  const qualifiesForAutoEnrolment = grossAnnualSalary >= autoEnrolmentTriggerAnnual;

  let pensionableEarnings = 0;
  if (pensionBasis === 'full-gross') {
    pensionableEarnings = grossAnnualSalary;
  } else {
    const capped = Math.min(grossAnnualSalary, qualifyingEarningsUpperAnnual);
    pensionableEarnings = Math.max(0, roundPence(capped - qualifyingEarningsLowerAnnual));
  }

  const employerPension = roundPence(pensionableEarnings * (employerPensionRatePct / 100));
  const totalAnnualCost = roundPence(
    grossAnnualSalary + niResult.netAnnualEmployerNi + employerPension + annualOnCosts
  );
  const totalMonthlyCost = roundPence(totalAnnualCost / 12);
  const totalWeeklyCost = roundPence(totalAnnualCost / UK_RATES_2026.taxYear.weeksPerYear);
  const costMultiplier = grossAnnualSalary > 0 ? totalAnnualCost / grossAnnualSalary : 0;
  const onCostPercentage =
    grossAnnualSalary > 0 ? (totalAnnualCost - grossAnnualSalary) / grossAnnualSalary : 0;

  return {
    grossAnnualSalary,
    employerNi: niResult.netAnnualEmployerNi,
    pensionableEarnings,
    employerPension,
    qualifiesForAutoEnrolment,
    annualOnCosts,
    totalAnnualCost,
    totalMonthlyCost,
    totalWeeklyCost,
    costMultiplier,
    onCostPercentage,
  };
}
