import { UK_RATES_2026 } from '../../data/ukRates2026';
import { roundPence, sanitizeNumber } from '../formatters';

export type HolidayMode = 'days' | 'hours' | 'mid-year' | 'irregular-12-07';

export interface HolidayInput {
  mode: HolidayMode;
  daysPerWeek?: number; // for 'days' and 'mid-year'
  hoursPerWeek?: number; // for 'hours'
  hoursWorkedInPeriod?: number; // for 'irregular-12-07'
  startDateIso?: string; // for 'mid-year'
  endDateIso?: string; // for 'mid-year' (inclusive)
  leaveYearDays?: number; // default 365
}

export interface HolidayResult {
  mode: HolidayMode;
  unit: 'days' | 'hours';
  exactEntitlement: number;
  roundedEntitlement: number;
  cappedAt28Days: boolean;
  proportionOfYear: number;
  employedDays: number | null;
}

/**
 * GOV.UK irregular-hours 12.07% rounding rule: round to nearest hour, with 0.5 rounding up.
 */
export function roundGovUkHalfUp(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.floor(value + 0.5 + 1e-9);
}

function diffDaysInclusive(startIso?: string, endIso?: string): number {
  if (!startIso || !endIso) return 365;
  const start = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return 0;
  }
  const msPerDay = 86_400_000;
  return Math.round((end.getTime() - start.getTime()) / msPerDay) + 1;
}

export function calculateHolidayEntitlement(input: HolidayInput): HolidayResult {
  const { statutoryWeeks, maxStatutoryDaysPerYear, irregularHoursAccrualRate } =
    UK_RATES_2026.holiday;

  if (input.mode === 'days') {
    const daysPerWeek = sanitizeNumber(input.daysPerWeek, { min: 0, max: 7, fallback: 5 });
    const rawDays = daysPerWeek * statutoryWeeks;
    const cappedAt28Days = rawDays > maxStatutoryDaysPerYear;
    const exactEntitlement = roundPence(Math.min(maxStatutoryDaysPerYear, rawDays));
    return {
      mode: 'days',
      unit: 'days',
      exactEntitlement,
      roundedEntitlement: Math.ceil(exactEntitlement * 2) / 2,
      cappedAt28Days,
      proportionOfYear: 1,
      employedDays: null,
    };
  }

  if (input.mode === 'hours') {
    const hoursPerWeek = sanitizeNumber(input.hoursPerWeek, { min: 0, max: 112, fallback: 37.5 });
    const daysPerWeek = sanitizeNumber(input.daysPerWeek, { min: 0.5, max: 7, fallback: 5 });
    const rawHours = hoursPerWeek * statutoryWeeks;
    const dailyAvgHours = hoursPerWeek / daysPerWeek;
    const maxHoursCap = maxStatutoryDaysPerYear * dailyAvgHours;
    const cappedAt28Days = daysPerWeek > 5 && rawHours > maxHoursCap;
    const exactEntitlement = roundPence(cappedAt28Days ? maxHoursCap : rawHours);
    return {
      mode: 'hours',
      unit: 'hours',
      exactEntitlement,
      roundedEntitlement: roundGovUkHalfUp(exactEntitlement),
      cappedAt28Days,
      proportionOfYear: 1,
      employedDays: null,
    };
  }

  if (input.mode === 'mid-year') {
    const daysPerWeek = sanitizeNumber(input.daysPerWeek, { min: 0, max: 7, fallback: 5 });
    const leaveYearDays = sanitizeNumber(input.leaveYearDays, { min: 1, max: 366, fallback: 365 });
    const employedDays = Math.min(leaveYearDays, diffDaysInclusive(input.startDateIso, input.endDateIso));
    const proportionOfYear = employedDays / leaveYearDays;
    const fullYearCapped = Math.min(maxStatutoryDaysPerYear, daysPerWeek * statutoryWeeks);
    const exactEntitlement = roundPence(fullYearCapped * proportionOfYear);
    return {
      mode: 'mid-year',
      unit: 'days',
      exactEntitlement,
      roundedEntitlement: Math.ceil(exactEntitlement * 2) / 2,
      cappedAt28Days: daysPerWeek > 5,
      proportionOfYear,
      employedDays,
    };
  }

  // 'irregular-12-07'
  const hoursWorked = sanitizeNumber(input.hoursWorkedInPeriod, { min: 0, max: 5000, fallback: 0 });
  const exactEntitlement = roundPence(hoursWorked * irregularHoursAccrualRate);
  return {
    mode: 'irregular-12-07',
    unit: 'hours',
    exactEntitlement,
    roundedEntitlement: roundGovUkHalfUp(exactEntitlement),
    cappedAt28Days: false,
    proportionOfYear: 1,
    employedDays: null,
  };
}
