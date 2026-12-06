import { UK_RATES_2026 } from '../../data/ukRates2026';
import { roundPence, sanitizeNumber } from '../formatters';

export type ProRataMode = 'hours' | 'days';

export interface ProRataInput {
  fteSalary: number;
  mode: ProRataMode;
  actualUnits: number; // actual hours/wk or days/wk
  fteUnits: number; // FTE hours/wk (default 37.5) or days/wk (default 5)
  workingWeeksPerYear?: number; // optional part-year weeks (default 52)
  weeksDivisor?: number; // default 52
}

export interface ProRataResult {
  fteRatio: number;
  partYearRatio: number;
  combinedRatio: number;
  annualSalary: number;
  monthlySalary: number;
  weeklySalary: number;
  dailySalary: number;
  hourlyRate: number;
  proRataHolidayDays: number;
  proRataHolidayHours: number;
}

export function calculateProRata(input: ProRataInput): ProRataResult {
  const fteSalary = sanitizeNumber(input.fteSalary, { min: 0, fallback: 0 });
  const fteUnits = sanitizeNumber(input.fteUnits, {
    min: 0.5,
    max: input.mode === 'days' ? 7 : 168,
    fallback: input.mode === 'days' ? 5 : 37.5,
  });
  const actualUnits = sanitizeNumber(input.actualUnits, {
    min: 0,
    max: input.mode === 'days' ? 7 : 168,
    fallback: 0,
  });
  const weeksDivisor = sanitizeNumber(input.weeksDivisor, {
    min: 1,
    max: 53,
    fallback: UK_RATES_2026.taxYear.weeksPerYear,
  });
  const workingWeeksPerYear = sanitizeNumber(input.workingWeeksPerYear, {
    min: 0,
    max: weeksDivisor,
    fallback: weeksDivisor,
  });

  const fteRatio = fteUnits > 0 ? actualUnits / fteUnits : 0;
  const partYearRatio = weeksDivisor > 0 ? workingWeeksPerYear / weeksDivisor : 1;
  const combinedRatio = fteRatio * partYearRatio;

  const annualSalary = roundPence(fteSalary * combinedRatio);
  const monthlySalary = roundPence(annualSalary / 12);
  const weeklySalary = workingWeeksPerYear > 0 ? roundPence(annualSalary / workingWeeksPerYear) : 0;

  const estimatedDaysPerWeek =
    input.mode === 'days' ? actualUnits : fteUnits > 0 ? (actualUnits / fteUnits) * 5 : 0;
  const dailySalary = estimatedDaysPerWeek > 0 ? roundPence(weeklySalary / estimatedDaysPerWeek) : 0;

  const estimatedHoursPerWeek =
    input.mode === 'hours' ? actualUnits : fteUnits > 0 ? (actualUnits / fteUnits) * 37.5 : 0;
  const hourlyRate = estimatedHoursPerWeek > 0 ? roundPence(weeklySalary / estimatedHoursPerWeek) : 0;

  const statutoryWeeks = UK_RATES_2026.holiday.statutoryWeeks * partYearRatio;
  const proRataHolidayDays = Math.min(
    UK_RATES_2026.holiday.maxStatutoryDaysPerYear * partYearRatio,
    roundPence(estimatedDaysPerWeek * statutoryWeeks)
  );
  const proRataHolidayHours = roundPence(estimatedHoursPerWeek * statutoryWeeks);

  return {
    fteRatio,
    partYearRatio,
    combinedRatio,
    annualSalary,
    monthlySalary,
    weeklySalary,
    dailySalary,
    hourlyRate,
    proRataHolidayDays,
    proRataHolidayHours,
  };
}
