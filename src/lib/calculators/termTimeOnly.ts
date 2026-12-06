import { UK_RATES_2026 } from '../../data/ukRates2026';
import { roundPence, sanitizeNumber } from '../formatters';

export interface TermTimeOnlyInput {
  fteSalary: number;
  workingWeeks: number; // e.g. 39
  paidHolidayWeeks: number; // e.g. 5.6 or NJC 6.08
  actualHoursPerWeek: number; // e.g. 32.5
  fteHoursPerWeek: number; // e.g. 37
  weeksInYear?: 52 | 52.1429;
}

export interface TermTimeOnlyResult {
  paidWeeks: number;
  weeksInYear: number;
  weeksRatio: number;
  hoursRatio: number;
  combinedTtoRatio: number;
  annualSalary: number;
  monthlyEqualisedPay: number;
  weeklyEquivalentPay: number;
  hourlyRateOnWorkedAndHolidayWeeks: number;
  suggestedStatutoryHolidayWeeks: number;
  statutoryFloorRatio: number;
}

/**
 * Calculate UK school / NJC Term-Time Only (TTO) equalised salary.
 * Suggests statutory paid holiday weeks using 12.07% of working weeks (capped cleanly).
 */
export function suggestTtoHolidayWeeks(workingWeeks: number): number {
  const cleanWorking = sanitizeNumber(workingWeeks, { min: 0, max: 52 });
  return roundPence(cleanWorking * UK_RATES_2026.holiday.irregularHoursAccrualRate);
}

export function calculateTermTimeOnly(input: TermTimeOnlyInput): TermTimeOnlyResult {
  const fteSalary = sanitizeNumber(input.fteSalary, { min: 0, fallback: 0 });
  const weeksInYear = input.weeksInYear === 52.1429 ? 52.1429 : 52;
  const workingWeeks = sanitizeNumber(input.workingWeeks, { min: 0, max: weeksInYear, fallback: 39 });
  const paidHolidayWeeks = sanitizeNumber(input.paidHolidayWeeks, { min: 0, max: weeksInYear - workingWeeks, fallback: 5.6 });
  const fteHoursPerWeek = sanitizeNumber(input.fteHoursPerWeek, { min: 1, max: 80, fallback: 37 });
  const actualHoursPerWeek = sanitizeNumber(input.actualHoursPerWeek, { min: 0, max: 80, fallback: 32.5 });

  const paidWeeks = Math.min(weeksInYear, workingWeeks + paidHolidayWeeks);
  const weeksRatio = paidWeeks / weeksInYear;
  const hoursRatio = fteHoursPerWeek > 0 ? actualHoursPerWeek / fteHoursPerWeek : 0;
  const combinedTtoRatio = weeksRatio * hoursRatio;

  const annualSalary = roundPence(fteSalary * combinedTtoRatio);
  const monthlyEqualisedPay = roundPence(annualSalary / 12);
  const weeklyEquivalentPay = roundPence(annualSalary / weeksInYear);
  const totalPaidHours = paidWeeks * actualHoursPerWeek;
  const hourlyRateOnWorkedAndHolidayWeeks =
    totalPaidHours > 0 ? roundPence(annualSalary / totalPaidHours) : 0;

  const suggestedStatutoryHolidayWeeks = suggestTtoHolidayWeeks(workingWeeks);
  const statutoryFloorRatio =
    ((workingWeeks + suggestedStatutoryHolidayWeeks) / weeksInYear) * hoursRatio;

  return {
    paidWeeks: roundPence(paidWeeks),
    weeksInYear,
    weeksRatio,
    hoursRatio,
    combinedTtoRatio,
    annualSalary,
    monthlyEqualisedPay,
    weeklyEquivalentPay,
    hourlyRateOnWorkedAndHolidayWeeks,
    suggestedStatutoryHolidayWeeks,
    statutoryFloorRatio,
  };
}
