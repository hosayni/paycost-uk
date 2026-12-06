import { useEffect, useMemo, useState } from 'react';
import { UK_RATES_2026 } from '../../data/ukRates2026';
import { calculateRedundancy } from '../../lib/calculators/redundancy';
import {
  buildShareableUrl,
  formatGBP,
  formatNumber,
  readQueryParams,
  sanitizeNumber,
} from '../../lib/formatters';
import {
  ActionToolbar,
  BreakdownBar,
  CalcShell,
  CurrencyInput,
  KpiTile,
  LedgerTable,
  NumberInput,
  PresetChips,
} from './shared';

export function RedundancyCalc() {
  const [age, setAge] = useState<number>(45);
  const [fullYearsService, setFullYearsService] = useState<number>(10);
  const [grossWeeklyPay, setGrossWeeklyPay] = useState<number>(800);

  useEffect(() => {
    const q = readQueryParams();
    if (q.get('age') !== null) setAge(sanitizeNumber(q.get('age'), { min: 16, max: 100, fallback: 45 }));
    if (q.get('yrs') !== null) setFullYearsService(sanitizeNumber(q.get('yrs'), { min: 0, max: 65, fallback: 10 }));
    if (q.get('pay') !== null) setGrossWeeklyPay(sanitizeNumber(q.get('pay'), { min: 0, fallback: 800 }));
  }, []);

  const result = useMemo(
    () =>
      calculateRedundancy({
        age,
        fullYearsService,
        grossWeeklyPay,
      }),
    [age, fullYearsService, grossWeeklyPay]
  );

  const shareUrl = buildShareableUrl({
    age,
    yrs: fullYearsService,
    pay: grossWeeklyPay,
  });

  const summaryText = result.eligible
    ? `GB Statutory Redundancy Pay (Age ${result.age}, ${result.fullYearsService} yrs, ${formatGBP(result.cappedWeeklyPay)}/wk capped): ${formatGBP(result.statutoryPay)} (${formatNumber(result.totalWeeksMultiplier, 1)} weeks, tax-free under £30,000).`
    : `Not eligible for Statutory Redundancy Pay (${result.fullYearsService} full year — minimum 2 full years required).`;

  return (
    <CalcShell
      inputsTitle="Employee Age, Service & Weekly Pay"
      resultsTitle="Statutory Redundancy Pay (GB 2026/27)"
      actions={<ActionToolbar summaryText={summaryText} shareUrl={shareUrl} />}
      inputs={
        <>
          <PresetChips
            presets={[
              {
                label: 'Age 45 · 10y · £800/wk',
                value: { age: 45, yrs: 10, pay: 800 },
                active: age === 45 && fullYearsService === 10 && grossWeeklyPay === 800,
              },
              {
                label: 'Age 30 · 5y · £600/wk',
                value: { age: 30, yrs: 5, pay: 600 },
                active: age === 30 && fullYearsService === 5 && grossWeeklyPay === 600,
              },
              {
                label: 'Max Statutory (£22,530)',
                value: { age: 62, yrs: 20, pay: 800 },
                active: age === 62 && fullYearsService === 20 && grossWeeklyPay === 800,
              },
              {
                label: '<2 Years Ineligible',
                value: { age: 35, yrs: 1, pay: 650 },
                active: age === 35 && fullYearsService === 1,
              },
            ]}
            onSelect={(p) => {
              setAge(p.age);
              setFullYearsService(p.yrs);
              setGrossWeeklyPay(p.pay);
            }}
          />

          <NumberInput
            label="Age at Redundancy Date"
            value={age}
            min={16}
            max={100}
            step={1}
            suffix="years"
            onChange={(v) => setAge(Math.round(v))}
          />

          <NumberInput
            label="Full Years of Continuous Service"
            value={fullYearsService}
            min={0}
            max={50}
            step={1}
            suffix="years"
            hint={`Min ${UK_RATES_2026.redundancy.minServiceYears} full years required; max ${UK_RATES_2026.redundancy.maxCountableYears} years counted.`}
            onChange={(v) => setFullYearsService(Math.round(v))}
          />

          <CurrencyInput
            label="Gross Weekly Pay (Before Tax)"
            value={grossWeeklyPay}
            step={25}
            suffix="per week"
            hint={`Capped at £${UK_RATES_2026.redundancy.weeklyPayCap}/week in Great Britain from 6 April 2026.`}
            onChange={setGrossWeeklyPay}
          />
        </>
      }
      results={
        <>
          {!result.eligible && (
            <div className="rounded-xl border border-amber-300 bg-[var(--color-amber-soft)] p-4 text-xs leading-relaxed text-[var(--color-amber-brand)]">
              <strong className="font-bold">Under 2 years&rsquo; continuous service:</strong>{' '}
              Employees with fewer than {UK_RATES_2026.redundancy.minServiceYears} full years of
              service are not legally entitled to UK statutory redundancy pay (£0.00), though
              contractual notice pay (PILON) and accrued holiday pay remain payable.
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiTile
              label="Statutory Redundancy Pay"
              value={formatGBP(result.statutoryPay)}
              sublabel={
                result.eligible
                  ? `Tax-free up to £${UK_RATES_2026.redundancy.taxFreeThreshold.toLocaleString('en-GB')}`
                  : 'Minimum 2 full years required'
              }
              tone={result.eligible ? 'primary' : 'warning'}
            />
            <KpiTile
              label="Total Weeks Entitlement"
              value={`${formatNumber(result.totalWeeksMultiplier, 1)} wks`}
              sublabel={`${result.countableYears} countable full years`}
              tone="info"
            />
            <KpiTile
              label="Weekly Pay Used"
              value={formatGBP(result.cappedWeeklyPay)}
              sublabel={
                result.wasWeeklyPayCapped
                  ? `Capped at £${UK_RATES_2026.redundancy.weeklyPayCap}/wk`
                  : 'Actual weekly pay'
              }
            />
          </div>

          <BreakdownBar
            title="Age-Band Weeks Multiplier Breakdown (Most Recent 20 Years)"
            segments={[
              {
                label: 'Under 22 (0.5w/yr)',
                amount: result.breakdown.weeksUnder22,
                displayValue: `${formatNumber(result.breakdown.weeksUnder22, 1)}w`,
                colorClass: 'bg-[#64748B]',
              },
              {
                label: 'Age 22–40 (1.0w/yr)',
                amount: result.breakdown.weeksAge22To40,
                displayValue: `${formatNumber(result.breakdown.weeksAge22To40, 1)}w`,
                colorClass: 'bg-[#1E4E79]',
              },
              {
                label: 'Age 41+ (1.5w/yr)',
                amount: result.breakdown.weeksAge41Plus,
                displayValue: `${formatNumber(result.breakdown.weeksAge41Plus, 1)}w`,
                colorClass: 'bg-[#0E6B52]',
              },
            ]}
          />

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            <strong className="font-semibold text-[var(--color-ink)]">Tax treatment:</strong>{' '}
            Statutory redundancy pay is generally <strong>tax-free up to £30,000</strong> (since
            the maximum statutory payout in 2026/27 is{' '}
            <strong className="tabular-nums">
              {formatGBP(UK_RATES_2026.redundancy.maxStatutoryTotal)}
            </strong>
            , statutory redundancy itself is fully tax-free). However, Payment in Lieu of Notice
            (PILON) and accrued holiday pay are taxed as normal earnings.
          </div>

          <LedgerTable
            rows={[
              {
                label: 'Years Aged 41+ (× 1.5 weeks)',
                detail: `${result.breakdown.yearsAge41Plus} full years`,
                value: `${formatNumber(result.breakdown.weeksAge41Plus, 1)} weeks`,
              },
              {
                label: 'Years Aged 22–40 (× 1.0 week)',
                detail: `${result.breakdown.yearsAge22To40} full years`,
                value: `${formatNumber(result.breakdown.weeksAge22To40, 1)} weeks`,
              },
              {
                label: 'Years Under 22 (× 0.5 week)',
                detail: `${result.breakdown.yearsUnder22} full years`,
                value: `${formatNumber(result.breakdown.weeksUnder22, 1)} weeks`,
                emphasis: 'subtle',
              },
              {
                label: 'Capped Weekly Pay (GB 6 Apr 2026)',
                detail: result.wasWeeklyPayCapped
                  ? `Actual ${formatGBP(result.grossWeeklyPay)} capped at £${UK_RATES_2026.redundancy.weeklyPayCap}`
                  : 'Below £751 statutory cap',
                value: formatGBP(result.cappedWeeklyPay),
              },
              {
                label: 'Total Statutory Redundancy Pay',
                detail: `${formatNumber(result.totalWeeksMultiplier, 1)} weeks × ${formatGBP(result.cappedWeeklyPay)}`,
                value: formatGBP(result.statutoryPay),
                emphasis: 'total',
              },
            ]}
          />
        </>
      }
      footerNote="Applies to Great Britain (England, Scotland, Wales) from 6 April 2026 (£751/wk cap). Northern Ireland operates a separate statutory weekly cap."
    />
  );
}
