import { UK_RATES_2026 } from '../../data/ukRates2026';
import { roundPence, sanitizeNumber } from '../formatters';

export type VatMode = 'add' | 'remove';

export interface VatInput {
  mode: VatMode;
  amount: number;
  ratePct?: number; // default 20
}

export interface VatResult {
  mode: VatMode;
  ratePct: number;
  netAmount: number;
  vatAmount: number;
  grossAmount: number;
  exceedsRegistrationThreshold: boolean;
}

export interface VatBatchLineInput {
  id: string;
  description: string;
  mode: VatMode;
  amount: number;
  ratePct: number;
}

export interface VatBatchLineResult extends VatResult {
  id: string;
  description: string;
}

export interface VatBatchSummary {
  lines: VatBatchLineResult[];
  totalNet: number;
  totalVat: number;
  totalGross: number;
}

export function calculateVat(input: VatInput): VatResult {
  const ratePct = sanitizeNumber(input.ratePct, {
    min: 0,
    max: 100,
    fallback: UK_RATES_2026.vat.standardRate * 100,
  });
  const rateDecimal = ratePct / 100;
  const amount = roundPence(sanitizeNumber(input.amount, { min: 0, fallback: 0 }));

  let netAmount: number;
  let vatAmount: number;
  let grossAmount: number;

  if (input.mode === 'remove') {
    grossAmount = amount;
    netAmount = roundPence(grossAmount / (1 + rateDecimal));
    vatAmount = roundPence(grossAmount - netAmount);
  } else {
    netAmount = amount;
    vatAmount = roundPence(netAmount * rateDecimal);
    grossAmount = roundPence(netAmount + vatAmount);
  }

  return {
    mode: input.mode,
    ratePct,
    netAmount,
    vatAmount,
    grossAmount,
    exceedsRegistrationThreshold: netAmount >= UK_RATES_2026.vat.registrationThreshold,
  };
}

export function calculateVatBatch(lines: VatBatchLineInput[]): VatBatchSummary {
  const computedLines: VatBatchLineResult[] = lines.map((line) => ({
    id: line.id,
    description: line.description,
    ...calculateVat({ mode: line.mode, amount: line.amount, ratePct: line.ratePct }),
  }));

  const totalNet = roundPence(computedLines.reduce((sum, l) => sum + l.netAmount, 0));
  const totalVat = roundPence(computedLines.reduce((sum, l) => sum + l.vatAmount, 0));
  const totalGross = roundPence(computedLines.reduce((sum, l) => sum + l.grossAmount, 0));

  return {
    lines: computedLines,
    totalNet,
    totalVat,
    totalGross,
  };
}
