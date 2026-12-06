import { UK_RATES_2026 } from '../../data/ukRates2026';
import { roundPence, sanitizeNumber } from '../formatters';

export type HourlySalaryDirection = 'hourly-to-annual' | 'annual-to-hourly';
export type NmwAgeBand = '21+' | '18-20' | 'under-18-apprentice';

export interface HourlySalaryInput {
  direction: HourlySalaryDirection;
  amount: number; // hourly rate or annual salary depending on direction
  hoursPerWeek: number; // default 37.5
  paidWeeksPerYear?: number; // default 52
  ageBand?: NmwAgeBand;
}

export interface HourlySalaryResult {
  hourlyRate: number;
  dailyRate: number; // assuming 5 days/week
  weeklyPay: number;
  monthlyPay: number;
  annualSalary: number;
  totalAnnualHours: number;
  applicable2026MinRate: number;
  applicable2027MinRate: number;
  isCompliant2026: boolean;
  isCompliant2027: boolean;
  differencePerHour2026: number;
  differencePerHour2027: number;
}

export function getMinimumWageForBand(band: NmwAgeBand): { rate2026: number; rate2027: number } {
  const { current2026, confirmed2027 } = UK_RATES_2026.minimumWage;
  switch (band) {
    case '18-20':
      return { rate2026: current2026.rate18To20, rate2027: confirmed2027.rate18To20 };
    case 'under-18-apprentice':
      return {
        rate2026: current2026.under18AndApprentice,
        rate2027: confirmed2027.under18AndApprentice,
      };
    case '21+':
    default:
      return { rate2026: current2026.nlw21Plus, rate2027: confirmed2027.nlw21Plus };
  }
}

export function calculateHourlySalary(input: HourlySalaryInput): HourlySalaryResult {
  const hoursPerWeek = sanitizeNumber(input.hoursPerWeek, { min: 1, max: 112, fallback: 37.5 });
  const paidWeeksPerYear = sanitizeNumber(input.paidWeeksPerYear, {
    min: 1,
    max: 53,
    fallback: UK_RATES_2026.taxYear.weeksPerYear,
  });
  const totalAnnualHours = hoursPerWeek * paidWeeksPerYear;
  const amount = sanitizeNumber(input.amount, { min: 0, fallback: 0 });
  const ageBand = input.ageBand ?? '21+';

  let hourlyRate: number;
  let annualSalary: number;

  if (input.direction === 'hourly-to-annual') {
    hourlyRate = roundPence(amount);
    annualSalary = roundPence(amount * totalAnnualHours);
  } else {
    annualSalary = roundPence(amount);
    hourlyRate = totalAnnualHours > 0 ? roundPence(amount / totalAnnualHours) : 0;
  }

  const weeklyPay = paidWeeksPerYear > 0 ? roundPence(annualSalary / paidWeeksPerYear) : 0;
  const monthlyPay = roundPence(annualSalary / 12);
  const dailyRate = roundPence(weeklyPay / 5);

  const { rate2026, rate2027 } = getMinimumWageForBand(ageBand);
  const isCompliant2026 = hourlyRate + 1e-9 >= rate2026;
  const isCompliant2027 = hourlyRate + 1e-9 >= rate2027;

  return {
    hourlyRate,
    dailyRate,
    weeklyPay,
    monthlyPay,
    annualSalary,
    totalAnnualHours: roundPence(totalAnnualHours),
    applicable2026MinRate: rate2026,
    applicable2027MinRate: rate2027,
    isCompliant2026,
    isCompliant2027,
    differencePerHour2026: roundPence(hourlyRate - rate2026),
    differencePerHour2027: roundPence(hourlyRate - rate2027),
  };
}
