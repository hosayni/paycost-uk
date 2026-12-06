import { UK_RATES_2026 } from '../../data/ukRates2026';
import { roundPence, sanitizeNumber } from '../formatters';

export type CorpTaxBand = 'small-profits' | 'marginal-relief' | 'main-rate';

export interface CorpTaxInput {
  taxableProfit: number;
  associatedCompanies?: number; // default 0
  accountingPeriodDays?: number; // default 365
  exemptDistributions?: number; // ABGH exempt dividends received
}

export interface CorpTaxResult {
  taxableProfit: number;
  exemptDistributions: number;
  augmentedProfits: number;
  associatedCompanies: number;
  accountingPeriodDays: number;
  lowerLimit: number;
  upperLimit: number;
  band: CorpTaxBand;
  grossTaxAtMainRate: number;
  marginalRelief: number;
  corporationTaxDue: number;
  effectiveTaxRate: number;
  marginalRateNextPound: number;
}

export function calculateCorpTax(input: CorpTaxInput): CorpTaxResult {
  const { smallProfitsRate, mainRate, smallProfitsLimit, upperLimit, marginalReliefFraction, effectiveMarginalRate } =
    UK_RATES_2026.corporationTax;

  const taxableProfit = roundPence(sanitizeNumber(input.taxableProfit, { min: 0, fallback: 0 }));
  const exemptDistributions = roundPence(
    sanitizeNumber(input.exemptDistributions, { min: 0, fallback: 0 })
  );
  const augmentedProfits = roundPence(taxableProfit + exemptDistributions);

  const associatedCompanies = Math.floor(
    sanitizeNumber(input.associatedCompanies, { min: 0, max: 100, fallback: 0 })
  );
  const accountingPeriodDays = Math.round(
    sanitizeNumber(input.accountingPeriodDays, { min: 1, max: 366, fallback: 365 })
  );

  const companyDivisor = 1 + associatedCompanies;
  const periodFactor = accountingPeriodDays < 365 ? accountingPeriodDays / 365 : 1;

  const adjustedLowerLimit = roundPence((smallProfitsLimit / companyDivisor) * periodFactor);
  const adjustedUpperLimit = roundPence((upperLimit / companyDivisor) * periodFactor);

  if (taxableProfit <= 0) {
    return {
      taxableProfit: 0,
      exemptDistributions,
      augmentedProfits,
      associatedCompanies,
      accountingPeriodDays,
      lowerLimit: adjustedLowerLimit,
      upperLimit: adjustedUpperLimit,
      band: 'small-profits',
      grossTaxAtMainRate: 0,
      marginalRelief: 0,
      corporationTaxDue: 0,
      effectiveTaxRate: 0,
      marginalRateNextPound: smallProfitsRate,
    };
  }

  let band: CorpTaxBand;
  let grossTaxAtMainRate = roundPence(taxableProfit * mainRate);
  let marginalRelief = 0;
  let corporationTaxDue = 0;
  let marginalRateNextPound: number;

  if (augmentedProfits <= adjustedLowerLimit) {
    band = 'small-profits';
    grossTaxAtMainRate = roundPence(taxableProfit * smallProfitsRate);
    corporationTaxDue = grossTaxAtMainRate;
    marginalRateNextPound = smallProfitsRate;
  } else if (augmentedProfits >= adjustedUpperLimit) {
    band = 'main-rate';
    corporationTaxDue = grossTaxAtMainRate;
    marginalRateNextPound = mainRate;
  } else {
    band = 'marginal-relief';
    const rawRelief =
      marginalReliefFraction *
      (adjustedUpperLimit - augmentedProfits) *
      (taxableProfit / augmentedProfits);
    marginalRelief = roundPence(Math.max(0, rawRelief));
    corporationTaxDue = roundPence(Math.max(0, grossTaxAtMainRate - marginalRelief));
    marginalRateNextPound = effectiveMarginalRate;
  }

  const effectiveTaxRate = taxableProfit > 0 ? corporationTaxDue / taxableProfit : 0;

  return {
    taxableProfit,
    exemptDistributions,
    augmentedProfits,
    associatedCompanies,
    accountingPeriodDays,
    lowerLimit: adjustedLowerLimit,
    upperLimit: adjustedUpperLimit,
    band,
    grossTaxAtMainRate,
    marginalRelief,
    corporationTaxDue,
    effectiveTaxRate,
    marginalRateNextPound,
  };
}
