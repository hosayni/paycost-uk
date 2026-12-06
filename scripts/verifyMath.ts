import assert from 'node:assert/strict';
import { calculateBradford } from '../src/lib/calculators/bradford';
import { calculateCorpTax } from '../src/lib/calculators/corpTax';
import { calculateEmployeeCost } from '../src/lib/calculators/employeeCost';
import { calculateEmployerNi } from '../src/lib/calculators/employerNi';
import { calculateHolidayEntitlement, roundGovUkHalfUp } from '../src/lib/calculators/holiday';
import { calculateHourlySalary } from '../src/lib/calculators/hourlySalary';
import { calculateOvertime } from '../src/lib/calculators/overtime';
import { calculateProRata } from '../src/lib/calculators/proRata';
import { calculateRedundancy } from '../src/lib/calculators/redundancy';
import { calculateSsp } from '../src/lib/calculators/ssp';
import { calculateTermTimeOnly } from '../src/lib/calculators/termTimeOnly';
import { calculateVat, calculateVatBatch } from '../src/lib/calculators/vat';

let passed = 0;

function test(name: string, fn: () => void): void {
  fn();
  passed += 1;
  console.log(`✓ ${name}`);
}

// ---------------------------------------------------------------------------
// 7 MANDATORY 2026/27 REFERENCE ASSERTIONS
// ---------------------------------------------------------------------------
test('1. Bradford Factor (S=4, D=10) === 160', () => {
  const res = calculateBradford({ spells: 4, days: 10 });
  assert.equal(res.score, 160);
  assert.equal(res.band.key, 'written');
});

test('2. Employer NI Cat A (£35,000) === £4,500.00', () => {
  const res = calculateEmployerNi({ grossPay: 35000, period: 'annual', category: 'A' });
  assert.equal(res.netAnnualEmployerNi, 4500);
});

test('3. SSP 2026/27 (AWE=£400, 5 qualifying days, 3 sick days) === £73.95 (Day 1)', () => {
  const res = calculateSsp({
    averageWeeklyEarnings: 400,
    qualifyingDaysPerWeek: 5,
    sickDaysTaken: 3,
  });
  assert.equal(res.waitingDaysApplied, 0);
  assert.equal(res.ruleApplied, 'flat-cap');
  assert.equal(res.dailySspRate, 24.65);
  assert.equal(res.totalSsp, 73.95);
});

test('4. SSP 2026/27 low earner (AWE=£100, 5 qualifying days, 5 sick days) === £80.00 (80% cap)', () => {
  const res = calculateSsp({
    averageWeeklyEarnings: 100,
    qualifyingDaysPerWeek: 5,
    sickDaysTaken: 5,
  });
  assert.equal(res.ruleApplied, '80-percent-awe');
  assert.equal(res.weeklySspRate, 80);
  assert.equal(res.totalSsp, 80);
});

test('5. Redundancy (Age 45, 10 yrs, £800/wk) === £9,387.50 (capped at £751/wk × 12.5w)', () => {
  const res = calculateRedundancy({ age: 45, fullYearsService: 10, grossWeeklyPay: 800 });
  assert.equal(res.eligible, true);
  assert.equal(res.wasWeeklyPayCapped, true);
  assert.equal(res.cappedWeeklyPay, 751);
  assert.equal(res.totalWeeksMultiplier, 12.5);
  assert.equal(res.statutoryPay, 9387.5);
});

test('6. Corporation Tax (£100,000 profit, 0 associated companies) === £22,750.00 (MR £2,250.00)', () => {
  const res = calculateCorpTax({ taxableProfit: 100000, associatedCompanies: 0 });
  assert.equal(res.band, 'marginal-relief');
  assert.equal(res.marginalRelief, 2250);
  assert.equal(res.corporationTaxDue, 22750);
});

test('7. VAT Remove (£120.00 at 20%) === Net £100.00, VAT £20.00', () => {
  const res = calculateVat({ mode: 'remove', amount: 120, ratePct: 20 });
  assert.equal(res.netAmount, 100);
  assert.equal(res.vatAmount, 20);
  assert.equal(res.grossAmount, 120);
});

// ---------------------------------------------------------------------------
// EDGE CASES & REMAINING MATH ENGINES
// ---------------------------------------------------------------------------
test('Edge: Negative & NaN sanitization', () => {
  assert.equal(calculateEmployerNi({ grossPay: -5000 }).netAnnualEmployerNi, 0);
  assert.equal(calculateSsp({ averageWeeklyEarnings: Number.NaN, qualifyingDaysPerWeek: 5, sickDaysTaken: 3 }).totalSsp, 0);
  assert.equal(calculateCorpTax({ taxableProfit: -100 }).corporationTaxDue, 0);
});

test('Edge: Employer NI Cat M/H/V (£50,270 UST) & Cat F/N (£25,000 UST) & Employment Allowance', () => {
  const catM = calculateEmployerNi({ grossPay: 50270, category: 'M' });
  assert.equal(catM.netAnnualEmployerNi, 0);

  const catMOver = calculateEmployerNi({ grossPay: 60270, category: 'M' });
  assert.equal(catMOver.netAnnualEmployerNi, 1500);

  const catF = calculateEmployerNi({ grossPay: 35000, category: 'F' });
  assert.equal(catF.netAnnualEmployerNi, 1500);

  const withEa = calculateEmployerNi({ grossPay: 35000, category: 'A', applyEmploymentAllowance: true });
  assert.equal(withEa.employmentAllowanceClaimed, 4500);
  assert.equal(withEa.netAnnualEmployerNi, 0);
  assert.equal(withEa.employmentAllowanceRemaining, 6000);
});

test('Edge: Employee Cost (£35,000 salary, Cat A, 3% qualifying earnings pension)', () => {
  const res = calculateEmployeeCost({
    grossAnnualSalary: 35000,
    niCategory: 'A',
    employerPensionRatePct: 3,
    pensionBasis: 'qualifying-earnings',
  });
  // NI = £4,500; Pensionable = 35000 - 6240 = £28,760; 3% = £862.80; Total = £40,362.80
  assert.equal(res.employerNi, 4500);
  assert.equal(res.employerPension, 862.8);
  assert.equal(res.totalAnnualCost, 40362.8);
});

test('Edge: Redundancy < 2 years ineligible & max 20 years cap (£22,530)', () => {
  const inelig = calculateRedundancy({ age: 40, fullYearsService: 1, grossWeeklyPay: 600 });
  assert.equal(inelig.eligible, false);
  assert.equal(inelig.statutoryPay, 0);

  const maxCap = calculateRedundancy({ age: 62, fullYearsService: 25, grossWeeklyPay: 1000 });
  assert.equal(maxCap.countableYears, 20);
  assert.equal(maxCap.totalWeeksMultiplier, 30);
  assert.equal(maxCap.statutoryPay, 22530);
});

test('Edge: Corp Tax associated company & small profits 19%', () => {
  const small = calculateCorpTax({ taxableProfit: 40000, associatedCompanies: 0 });
  assert.equal(small.band, 'small-profits');
  assert.equal(small.corporationTaxDue, 7600);

  const assoc = calculateCorpTax({ taxableProfit: 100000, associatedCompanies: 1 });
  // Upper limit halved to £125,000, lower limit £25,000
  assert.equal(assoc.lowerLimit, 25000);
  assert.equal(assoc.upperLimit, 125000);
  assert.equal(assoc.marginalRelief, 375); // 0.015 * (125000 - 100000) = 375
  assert.equal(assoc.corporationTaxDue, 24625);
});

test('Edge: Holiday Entitlement (28-day cap & 12.07% half-up rounding)', () => {
  const sixDays = calculateHolidayEntitlement({ mode: 'days', daysPerWeek: 6 });
  assert.equal(sixDays.cappedAt28Days, true);
  assert.equal(sixDays.exactEntitlement, 28);

  const irreg = calculateHolidayEntitlement({ mode: 'irregular-12-07', hoursWorkedInPeriod: 100 });
  assert.equal(irreg.exactEntitlement, 12.07);
  assert.equal(irreg.roundedEntitlement, 12);
  assert.equal(roundGovUkHalfUp(12.5), 13);
});

test('Edge: Pro-Rata, Term-Time Only, Hourly NLW, Overtime & VAT Batch', () => {
  const proRata = calculateProRata({ fteSalary: 40000, mode: 'days', actualUnits: 3, fteUnits: 5 });
  assert.equal(proRata.annualSalary, 24000);

  const tto = calculateTermTimeOnly({
    fteSalary: 30000,
    workingWeeks: 39,
    paidHolidayWeeks: 5.6,
    actualHoursPerWeek: 37,
    fteHoursPerWeek: 37,
    weeksInYear: 52,
  });
  assert.equal(tto.paidWeeks, 44.6);
  assert.equal(tto.annualSalary, 25730.77);

  const nlw = calculateHourlySalary({
    direction: 'hourly-to-annual',
    amount: 12.71,
    hoursPerWeek: 37.5,
    paidWeeksPerYear: 52,
    ageBand: '21+',
  });
  assert.equal(nlw.annualSalary, 24784.5);
  assert.equal(nlw.isCompliant2026, true);
  assert.equal(nlw.isCompliant2027, false);

  const ot = calculateOvertime({
    baseHourlyRate: 20,
    regularHours: 37.5,
    tier1Hours: 4,
    tier1Multiplier: 1.5,
    tier2Hours: 2,
    tier2Multiplier: 2,
  });
  assert.equal(ot.regularPay, 750);
  assert.equal(ot.totalOvertimePay, 200);
  assert.equal(ot.totalGrossPay, 950);

  const batch = calculateVatBatch([
    { id: '1', description: 'Consulting', mode: 'add', amount: 1000, ratePct: 20 },
    { id: '2', description: 'Energy', mode: 'add', amount: 200, ratePct: 5 },
  ]);
  assert.equal(batch.totalNet, 1200);
  assert.equal(batch.totalVat, 210);
  assert.equal(batch.totalGross, 1410);
});

console.log(`\nAll ${passed} UK 2026/27 math verification tests passed.`);
