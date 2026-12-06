import { useEffect, useMemo, useState } from 'react';
import { UK_RATES_2026 } from '../../data/ukRates2026';
import { calculateOvertime } from '../../lib/calculators/overtime';
import {
  buildShareableUrl,
  formatGBP,
  formatNumber,
  roundPence,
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

type BaseInputMode = 'hourly' | 'salary';

export function OvertimeCalc() {
  const [baseMode, setBaseMode] = useState<BaseInputMode>('hourly');
  const [baseHourlyRate, setBaseHourlyRate] = useState<number>(18);
  const [annualSalary, setAnnualSalary] = useState<number>(35100);
  const [regularHours, setRegularHours] = useState<number>(37.5);
  const [tier1Hours, setTier1Hours] = useState<number>(5);
  const [tier1Multiplier, setTier1Multiplier] = useState<number>(1.5);
  const [tier2Hours, setTier2Hours] = useState<number>(2);
  const [tier2Multiplier, setTier2Multiplier] = useState<number>(2.0);

  useEffect(() => {
    const q = readQueryParams();
    if (q.get('rate') !== null) {
      const r = sanitizeNumber(q.get('rate'), { min: 0, fallback: 18 });
      setBaseHourlyRate(r);
      setAnnualSalary(roundPence(r * 37.5 * 52));
    }
    if (q.get('reg') !== null) setRegularHours(sanitizeNumber(q.get('reg'), { min: 0, max: 5000, fallback: 37.5 }));
    if (q.get('ot1') !== null) setTier1Hours(sanitizeNumber(q.get('ot1'), { min: 0, max: 5000, fallback: 5 }));
    if (q.get('m1') !== null) setTier1Multiplier(sanitizeNumber(q.get('m1'), { min: 0, max: 10, fallback: 1.5 }));
    if (q.get('ot2') !== null) setTier2Hours(sanitizeNumber(q.get('ot2'), { min: 0, max: 5000, fallback: 2 }));
    if (q.get('m2') !== null) setTier2Multiplier(sanitizeNumber(q.get('m2'), { min: 0, max: 10, fallback: 2.0 }));
  }, []);

  const derivedHourly = useMemo(() => {
    if (baseMode === 'hourly') return baseHourlyRate;
    const denom = Math.max(1, regularHours) * UK_RATES_2026.taxYear.weeksPerYear;
    return roundPence(annualSalary / denom);
  }, [baseMode, baseHourlyRate, annualSalary, regularHours]);

  const result = useMemo(
    () =>
      calculateOvertime({
        baseHourlyRate: derivedHourly,
        regularHours,
        tier1Hours,
        tier1Multiplier,
        tier2Hours,
        tier2Multiplier,
      }),
    [derivedHourly, regularHours, tier1Hours, tier1Multiplier, tier2Hours, tier2Multiplier]
  );

  const upliftPct =
    result.regularPay > 0 ? (result.totalOvertimePay / result.regularPay) * 100 : 0;

  const shareUrl = buildShareableUrl({
    rate: derivedHourly,
    reg: regularHours,
    ot1: tier1Hours,
    m1: tier1Multiplier,
    ot2: tier2Hours,
    m2: tier2Multiplier,
  });

  const summaryText = `Overtime Pay (${formatNumber(result.totalHours)} hrs total): Regular ${formatGBP(result.regularPay)} + Overtime ${formatGBP(result.totalOvertimePay)} = ${formatGBP(result.totalGrossPay)} (${formatGBP(result.blendedHourlyRate)}/hr blended).`;

  return (
    <CalcShell
      inputsTitle="Base Rate & Overtime Tiers"
      resultsTitle="Gross Pay & Blended Rate"
      actions={<ActionToolbar summaryText={summaryText} shareUrl={shareUrl} />}
      inputs={
        <>
          <PresetChips
            presets={[
              {
                label: '+4h @ 1.5x',
                value: { rate: 18, ot1: 4, m1: 1.5, ot2: 0, m2: 2 },
                active: derivedHourly === 18 && tier1Hours === 4 && tier2Hours === 0,
              },
              {
                label: '+6h Weekend @ 2.0x',
                value: { rate: 18, ot1: 0, m1: 1.5, ot2: 6, m2: 2 },
                active: tier1Hours === 0 && tier2Hours === 6,
              },
              {
                label: 'NLW £12.71 +8h @ 1.5x',
                value: {
                  rate: UK_RATES_2026.minimumWage.current2026.nlw21Plus,
                  ot1: 8,
                  m1: 1.5,
                  ot2: 0,
                  m2: 2,
                },
                active:
                  derivedHourly === UK_RATES_2026.minimumWage.current2026.nlw21Plus &&
                  tier1Hours === 8,
              },
            ]}
            onSelect={(p) => {
              setBaseMode('hourly');
              setBaseHourlyRate(p.rate);
              setTier1Hours(p.ot1);
              setTier1Multiplier(p.m1);
              setTier2Hours(p.ot2);
              setTier2Multiplier(p.m2);
            }}
          />

          <div className="space-y-1.5">
            <span className="block text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
              Base Pay Input
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--color-surface-subtle)] p-1">
              <button
                type="button"
                onClick={() => {
                  setBaseHourlyRate(derivedHourly);
                  setBaseMode('hourly');
                }}
                className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  baseMode === 'hourly'
                    ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                Hourly Rate (£/hr)
              </button>
              <button
                type="button"
                onClick={() => {
                  setAnnualSalary(roundPence(derivedHourly * Math.max(1, regularHours) * 52));
                  setBaseMode('salary');
                }}
                className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  baseMode === 'salary'
                    ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                From Annual Salary
              </button>
            </div>
          </div>

          {baseMode === 'hourly' ? (
            <CurrencyInput
              label="Base Hourly Rate"
              value={baseHourlyRate}
              step={0.25}
              suffix="per hour"
              onChange={setBaseHourlyRate}
            />
          ) : (
            <CurrencyInput
              label="Annual Gross Salary"
              value={annualSalary}
              step={500}
              suffix="per year"
              hint={`Derives ${formatGBP(derivedHourly)}/hr across ${regularHours} hrs/wk × 52 wks`}
              onChange={setAnnualSalary}
            />
          )}

          <NumberInput
            label="Regular Hours Worked"
            value={regularHours}
            min={0}
            max={500}
            step={0.5}
            suffix="hours"
            onChange={setRegularHours}
          />

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/50 p-3.5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
              Tier 1 Overtime (e.g. Weekday / Saturday)
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[1.25, 1.5, 2.0].map((mult) => (
                <button
                  key={mult}
                  type="button"
                  onClick={() => setTier1Multiplier(mult)}
                  className={`tabular-nums cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    tier1Multiplier === mult
                      ? 'border-[var(--color-emerald-brand)] bg-[var(--color-emerald-soft)] text-[var(--color-emerald-brand)]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)]'
                  }`}
                >
                  {mult}x
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="Tier 1 Hours"
                value={tier1Hours}
                min={0}
                step={0.5}
                onChange={setTier1Hours}
              />
              <NumberInput
                label="Multiplier"
                value={tier1Multiplier}
                min={0}
                max={10}
                step={0.05}
                suffix="×"
                onChange={setTier1Multiplier}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/50 p-3.5 space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
              Tier 2 Overtime (Optional, e.g. Sunday / Bank Holiday)
            </div>
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="Tier 2 Hours"
                value={tier2Hours}
                min={0}
                step={0.5}
                onChange={setTier2Hours}
              />
              <NumberInput
                label="Multiplier"
                value={tier2Multiplier}
                min={0}
                max={10}
                step={0.05}
                suffix="×"
                onChange={setTier2Multiplier}
              />
            </div>
          </div>
        </>
      }
      results={
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiTile
              label="Total Gross Pay"
              value={formatGBP(result.totalGrossPay)}
              sublabel={`${formatNumber(result.totalHours)} total hrs`}
              tone="primary"
            />
            <KpiTile
              label="Total Overtime Pay"
              value={formatGBP(result.totalOvertimePay)}
              sublabel={`+${formatNumber(upliftPct, 1)}% above base`}
              tone="info"
            />
            <KpiTile
              label="Blended Hourly Rate"
              value={`${formatGBP(result.blendedHourlyRate)}/hr`}
              sublabel={`Base rate ${formatGBP(result.baseHourlyRate)}/hr`}
            />
          </div>

          <BreakdownBar
            title="Pay Mix: Regular vs Overtime Tiers"
            segments={[
              {
                label: 'Regular Pay',
                amount: result.regularPay,
                displayValue: formatGBP(result.regularPay),
                colorClass: 'bg-[#1E4E79]',
              },
              {
                label: `Tier 1 (${tier1Multiplier}x)`,
                amount: result.tier1Pay,
                displayValue: formatGBP(result.tier1Pay),
                colorClass: 'bg-[#0E6B52]',
              },
              {
                label: `Tier 2 (${tier2Multiplier}x)`,
                amount: result.tier2Pay,
                displayValue: formatGBP(result.tier2Pay),
                colorClass: 'bg-[#D97706]',
              },
            ]}
          />

          <LedgerTable
            rows={[
              {
                label: 'Regular Hours Pay',
                detail: `${formatNumber(result.regularHours)} hrs × ${formatGBP(result.baseHourlyRate)}/hr`,
                value: formatGBP(result.regularPay),
              },
              {
                label: `Tier 1 Overtime (${tier1Multiplier}x)`,
                detail: `${formatNumber(result.tier1Hours)} hrs × ${formatGBP(result.tier1Rate)}/hr`,
                value: formatGBP(result.tier1Pay),
              },
              {
                label: `Tier 2 Overtime (${tier2Multiplier}x)`,
                detail: `${formatNumber(result.tier2Hours)} hrs × ${formatGBP(result.tier2Rate)}/hr`,
                value: formatGBP(result.tier2Pay),
              },
              {
                label: 'Total Gross Pay',
                detail: `${formatNumber(result.totalHours)} hrs @ ${formatGBP(result.blendedHourlyRate)}/hr blended`,
                value: formatGBP(result.totalGrossPay),
                emphasis: 'total',
              },
            ]}
          />
        </>
      }
      footerNote="Average pay including regular overtime must remain at or above the 2026/27 National Minimum Wage (£12.71/hr for 21+)."
    />
  );
}
