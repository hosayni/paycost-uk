import { UK_RATES_2026 } from '../../data/ukRates2026';
import { roundPence, sanitizeNumber } from '../formatters';

export interface SspInput {
  averageWeeklyEarnings: number;
  qualifyingDaysPerWeek: number; // 1–7, default 5
  sickDaysTaken: number; // qualifying days of sickness
}

export interface SspResult {
  averageWeeklyEarnings: number;
  qualifyingDaysPerWeek: number;
  sickDaysTaken: number;
  payableDays: number;
  waitingDaysApplied: number;
  eightyPercentAwe: number;
  weeklySspRate: number;
  dailySspRate: number;
  totalSsp: number;
  ruleApplied: 'flat-cap' | '80-percent-awe';
}

/**
 * 2026/27 Statutory Sick Pay (Employment Rights Act 2025 / April 2026 Reform):
 * - Payable from Day 1 (0 waiting days)
 * - Lower Earnings Limit (LEL) removed
 * - Weekly rate = min(£123.25, 0.80 * AWE)
 * - Capped at 28 weeks total entitlement
 */
export function calculateSsp(input: SspInput): SspResult {
  const averageWeeklyEarnings = roundPence(
    sanitizeNumber(input.averageWeeklyEarnings, { min: 0, fallback: 0 })
  );
  const qualifyingDaysPerWeek = Math.round(
    sanitizeNumber(input.qualifyingDaysPerWeek, { min: 1, max: 7, fallback: 5 })
  );
  const maxPayableDays = UK_RATES_2026.ssp.maxWeeks * qualifyingDaysPerWeek;
  const sickDaysTaken = Math.round(
    sanitizeNumber(input.sickDaysTaken, { min: 0, max: 365, fallback: 0 })
  );
  const payableDays = Math.min(sickDaysTaken, maxPayableDays);

  const eightyPercentAwe = roundPence(
    averageWeeklyEarnings * UK_RATES_2026.ssp.awePercentageCap
  );
  const flatCap = UK_RATES_2026.ssp.flatWeeklyRate;
  const ruleApplied = eightyPercentAwe < flatCap ? '80-percent-awe' : 'flat-cap';
  const weeklySspRate = roundPence(Math.min(flatCap, eightyPercentAwe));

  const rawDailyRate = weeklySspRate / qualifyingDaysPerWeek;
  const dailySspRate = roundPence(rawDailyRate);
  const totalSsp = roundPence(rawDailyRate * payableDays);

  return {
    averageWeeklyEarnings,
    qualifyingDaysPerWeek,
    sickDaysTaken,
    payableDays,
    waitingDaysApplied: UK_RATES_2026.ssp.waitingDays,
    eightyPercentAwe,
    weeklySspRate,
    dailySspRate,
    totalSsp,
    ruleApplied,
  };
}
