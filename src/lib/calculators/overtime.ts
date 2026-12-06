import { roundPence, sanitizeNumber } from '../formatters';

export interface OvertimeInput {
  baseHourlyRate: number;
  regularHours: number;
  tier1Hours: number;
  tier1Multiplier: number; // e.g. 1.5
  tier2Hours?: number;
  tier2Multiplier?: number; // e.g. 2.0
}

export interface OvertimeResult {
  baseHourlyRate: number;
  regularHours: number;
  regularPay: number;
  tier1Rate: number;
  tier1Hours: number;
  tier1Pay: number;
  tier2Rate: number;
  tier2Hours: number;
  tier2Pay: number;
  totalOvertimeHours: number;
  totalOvertimePay: number;
  totalHours: number;
  totalGrossPay: number;
  blendedHourlyRate: number;
}

export function calculateOvertime(input: OvertimeInput): OvertimeResult {
  const baseHourlyRate = sanitizeNumber(input.baseHourlyRate, { min: 0, fallback: 0 });
  const regularHours = sanitizeNumber(input.regularHours, { min: 0, max: 5000, fallback: 0 });
  const tier1Hours = sanitizeNumber(input.tier1Hours, { min: 0, max: 5000, fallback: 0 });
  const tier1Multiplier = sanitizeNumber(input.tier1Multiplier, { min: 0, max: 10, fallback: 1.5 });
  const tier2Hours = sanitizeNumber(input.tier2Hours, { min: 0, max: 5000, fallback: 0 });
  const tier2Multiplier = sanitizeNumber(input.tier2Multiplier, { min: 0, max: 10, fallback: 2.0 });

  const regularPay = roundPence(baseHourlyRate * regularHours);
  const tier1Rate = roundPence(baseHourlyRate * tier1Multiplier);
  const tier1Pay = roundPence(baseHourlyRate * tier1Multiplier * tier1Hours);
  const tier2Rate = roundPence(baseHourlyRate * tier2Multiplier);
  const tier2Pay = roundPence(baseHourlyRate * tier2Multiplier * tier2Hours);

  const totalOvertimeHours = roundPence(tier1Hours + tier2Hours);
  const totalOvertimePay = roundPence(tier1Pay + tier2Pay);
  const totalHours = roundPence(regularHours + totalOvertimeHours);
  const totalGrossPay = roundPence(regularPay + totalOvertimePay);
  const blendedHourlyRate = totalHours > 0 ? roundPence(totalGrossPay / totalHours) : 0;

  return {
    baseHourlyRate: roundPence(baseHourlyRate),
    regularHours,
    regularPay,
    tier1Rate,
    tier1Hours,
    tier1Pay,
    tier2Rate,
    tier2Hours,
    tier2Pay,
    totalOvertimeHours,
    totalOvertimePay,
    totalHours,
    totalGrossPay,
    blendedHourlyRate,
  };
}
