import { UK_RATES_2026 } from '../../data/ukRates2026';
import { roundPence, sanitizeNumber } from '../formatters';

export interface RedundancyInput {
  age: number;
  fullYearsService: number;
  grossWeeklyPay: number;
}

export interface RedundancyAgeBreakdown {
  yearsUnder22: number;
  yearsAge22To40: number;
  yearsAge41Plus: number;
  weeksUnder22: number;
  weeksAge22To40: number;
  weeksAge41Plus: number;
}

export interface RedundancyResult {
  eligible: boolean;
  age: number;
  fullYearsService: number;
  countableYears: number;
  grossWeeklyPay: number;
  cappedWeeklyPay: number;
  wasWeeklyPayCapped: boolean;
  totalWeeksMultiplier: number;
  statutoryPay: number;
  taxFreeHeadroom: number;
  breakdown: RedundancyAgeBreakdown;
}

export function calculateRedundancy(input: RedundancyInput): RedundancyResult {
  const {
    weeklyPayCap,
    maxCountableYears,
    minServiceYears,
    multipliers,
    taxFreeThreshold,
  } = UK_RATES_2026.redundancy;

  const age = Math.floor(sanitizeNumber(input.age, { min: 16, max: 100, fallback: 35 }));
  const fullYearsService = Math.floor(
    sanitizeNumber(input.fullYearsService, { min: 0, max: 65, fallback: 0 })
  );
  const grossWeeklyPay = roundPence(
    sanitizeNumber(input.grossWeeklyPay, { min: 0, fallback: 0 })
  );

  const eligible = fullYearsService >= minServiceYears;
  const countableYears = Math.min(fullYearsService, maxCountableYears);
  const wasWeeklyPayCapped = grossWeeklyPay > weeklyPayCap;
  const cappedWeeklyPay = roundPence(Math.min(grossWeeklyPay, weeklyPayCap));

  let yearsUnder22 = 0;
  let yearsAge22To40 = 0;
  let yearsAge41Plus = 0;

  if (eligible) {
    for (let i = 0; i < countableYears; i += 1) {
      const ageAtYear = age - i;
      if (ageAtYear >= 41) {
        yearsAge41Plus += 1;
      } else if (ageAtYear >= 22) {
        yearsAge22To40 += 1;
      } else {
        yearsUnder22 += 1;
      }
    }
  }

  const weeksUnder22 = yearsUnder22 * multipliers.under22;
  const weeksAge22To40 = yearsAge22To40 * multipliers.age22To40;
  const weeksAge41Plus = yearsAge41Plus * multipliers.age41Plus;
  const totalWeeksMultiplier = eligible ? weeksUnder22 + weeksAge22To40 + weeksAge41Plus : 0;

  const statutoryPay = eligible ? roundPence(totalWeeksMultiplier * cappedWeeklyPay) : 0;

  return {
    eligible,
    age,
    fullYearsService,
    countableYears: eligible ? countableYears : 0,
    grossWeeklyPay,
    cappedWeeklyPay,
    wasWeeklyPayCapped,
    totalWeeksMultiplier,
    statutoryPay,
    taxFreeHeadroom: roundPence(Math.max(0, taxFreeThreshold - statutoryPay)),
    breakdown: {
      yearsUnder22,
      yearsAge22To40,
      yearsAge41Plus,
      weeksUnder22,
      weeksAge22To40,
      weeksAge41Plus,
    },
  };
}
