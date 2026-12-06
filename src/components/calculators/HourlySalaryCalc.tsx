import { useEffect, useMemo, useState } from 'react';
import { UK_RATES_2026 } from '../../data/ukRates2026';
import {
  calculateHourlySalary,
  type HourlySalaryDirection,
  type NmwAgeBand,
} from '../../lib/calculators/hourlySalary';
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

export function HourlySalaryCalc() {
  const [direction, setDirection] = useState<HourlySalaryDirection>('hourly-to-annual');
  const [amount, setAmount] = useState<number>(15.5);
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(37.5);
  const [paidWeeksPerYear, setPaidWeeksPerYear] = useState<number>(
    UK_RATES_2026.taxYear.weeksPerYear
  );
  const [ageBand, setAgeBand] = useState<NmwAgeBand>('21+');

  useEffect(() => {
    const q = readQueryParams();
    const qDir = q.get('dir');
    if (qDir === 'hourly-to-annual' || qDir === 'annual-to-hourly') setDirection(qDir);
    if (q.get('amt') !== null) setAmount(sanitizeNumber(q.get('amt'), { min: 0, fallback: 15.5 }));
    if (q.get('hrs') !== null) setHoursPerWeek(sanitizeNumber(q.get('hrs'), { min: 1, max: 112, fallback: 37.5 }));
    if (q.get('wks') !== null) setPaidWeeksPerYear(sanitizeNumber(q.get('wks'), { min: 1, max: 53, fallback: 52 }));
    const qBand = q.get('band');
    if (qBand === '21+' || qBand === '18-20' || qBand === 'under-18-apprentice') setAgeBand(qBand);
  }, []);

  function switchDirection(next: HourlySalaryDirection) {
    if (next === direction) return;
    setDirection(next);
    setAmount(next === 'annual-to-hourly' ? result.annualSalary : result.hourlyRate);
  }

  const result = useMemo(
    () =>
      calculateHourlySalary({
        direction,
        amount,
        hoursPerWeek,
        paidWeeksPerYear,
        ageBand,
      }),
    [direction, amount, hoursPerWeek, paidWeeksPerYear, ageBand]
  );

  const nlw2026 = UK_RATES_2026.minimumWage.current2026.nlw21Plus;
  const nlw2027 = UK_RATES_2026.minimumWage.confirmed2027.nlw21Plus;

  const shareUrl = buildShareableUrl({
    dir: direction,
    amt: amount,
    hrs: hoursPerWeek,
    wks: paidWeeksPerYear,
    band: ageBand,
  });

  const summaryText = `${formatGBP(result.hourlyRate)}/hr at ${hoursPerWeek} hrs/wk × ${paidWeeksPerYear} wks = ${formatGBP(result.annualSalary)}/yr (${formatGBP(result.monthlyPay)}/mo).`;

  return (
    <CalcShell
      inputsTitle="Pay Rate & Working Hours"
      resultsTitle="Salary & 2026/27 NMW Check"
      actions={<ActionToolbar summaryText={summaryText} shareUrl={shareUrl} />}
      inputs={
        <>
          <div className="space-y-1.5">
            <span className="block text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
              Conversion Direction
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--color-surface-subtle)] p-1">
              <button
                type="button"
                onClick={() => switchDirection('hourly-to-annual')}
                className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  direction === 'hourly-to-annual'
                    ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                Hourly &rarr; Annual
              </button>
              <button
                type="button"
                onClick={() => switchDirection('annual-to-hourly')}
                className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  direction === 'annual-to-hourly'
                    ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                Annual &rarr; Hourly
              </button>
            </div>
          </div>

          <PresetChips
            presets={[
              {
                label: `NLW £${nlw2026.toFixed(2)} (2026)`,
                value: { dir: 'hourly-to-annual' as const, amt: nlw2026 },
                active: direction === 'hourly-to-annual' && amount === nlw2026,
              },
              {
                label: `Apr 2027 £${nlw2027.toFixed(2)}`,
                value: { dir: 'hourly-to-annual' as const, amt: nlw2027 },
                active: direction === 'hourly-to-annual' && amount === nlw2027,
              },
              {
                label: '£18/hr',
                value: { dir: 'hourly-to-annual' as const, amt: 18 },
                active: direction === 'hourly-to-annual' && amount === 18,
              },
              {
                label: '£35k/yr',
                value: { dir: 'annual-to-hourly' as const, amt: 35000 },
                active: direction === 'annual-to-hourly' && amount === 35000,
              },
              {
                label: '£50k/yr',
                value: { dir: 'annual-to-hourly' as const, amt: 50000 },
                active: direction === 'annual-to-hourly' && amount === 50000,
              },
            ]}
            onSelect={(p) => {
              setDirection(p.dir);
              setAmount(p.amt);
            }}
          />

          <CurrencyInput
            label={direction === 'hourly-to-annual' ? 'Hourly Pay Rate' : 'Annual Gross Salary'}
            value={amount}
            step={direction === 'hourly-to-annual' ? 0.25 : 500}
            suffix={direction === 'hourly-to-annual' ? 'per hour' : 'per year'}
            onChange={setAmount}
          />

          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Hours / Week"
              value={hoursPerWeek}
              min={1}
              max={112}
              step={0.5}
              onChange={setHoursPerWeek}
            />
            <NumberInput
              label="Paid Weeks / Year"
              value={paidWeeksPerYear}
              min={1}
              max={52}
              step={1}
              hint="52 for salaried staff; 46–48 for contractors"
              onChange={setPaidWeeksPerYear}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="nmw-band" className="block text-sm font-medium text-[var(--color-ink)]">
              Minimum Wage Age Band
            </label>
            <select
              id="nmw-band"
              value={ageBand}
              onChange={(e) => setAgeBand(e.target.value as NmwAgeBand)}
              className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-ink)] focus:border-[var(--color-emerald-brand)]"
            >
              <option value="21+">21 and over — National Living Wage (£12.71/hr)</option>
              <option value="18-20">18 to 20 — NMW (£10.85/hr)</option>
              <option value="under-18-apprentice">Under 18 &amp; Apprentice — NMW (£8.00/hr)</option>
            </select>
          </div>
        </>
      }
      results={
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiTile
              label={direction === 'hourly-to-annual' ? 'Annual Gross Salary' : 'Equivalent Hourly Rate'}
              value={
                direction === 'hourly-to-annual'
                  ? formatGBP(result.annualSalary)
                  : `${formatGBP(result.hourlyRate)}/hr`
              }
              sublabel={`${formatNumber(result.totalAnnualHours)} paid hrs/yr`}
              tone="primary"
            />
            <KpiTile
              label="Monthly Gross Pay"
              value={formatGBP(result.monthlyPay)}
              sublabel="Annual ÷ 12 months"
            />
            <KpiTile
              label="Weekly Gross Pay"
              value={formatGBP(result.weeklyPay)}
              sublabel={`${formatGBP(result.dailyRate)}/day (5d basis)`}
            />
          </div>

          {/* 2026/27 & Confirmed April 2027 NMW Compliance Indicator */}
          <div
            className={`rounded-xl border p-4 text-xs leading-relaxed ${
              result.isCompliant2026
                ? 'border-[var(--color-emerald-border)] bg-[var(--color-emerald-soft)] text-[var(--color-ink)]'
                : 'border-red-300 bg-[var(--color-danger-soft)] text-[var(--color-danger-brand)]'
            }`}
          >
            <div className="font-bold">
              {result.isCompliant2026
                ? `2026/27 UK Minimum Wage Compliant (+${formatGBP(result.differencePerHour2026)}/hr above statutory minimum)`
                : `Below 2026/27 UK Statutory Minimum (${formatGBP(Math.abs(result.differencePerHour2026))}/hr shortfall)`}
            </div>
            <p className="mt-1 opacity-90">
              Active 1 April 2026 minimum for this band:{' '}
              <strong className="tabular-nums">{formatGBP(result.applicable2026MinRate)}/hr</strong>.
              Confirmed 1 April 2027 rate (+3.9%):{' '}
              <strong className="tabular-nums">{formatGBP(result.applicable2027MinRate)}/hr</strong>{' '}
              ({result.isCompliant2027
                ? `already compliant by +${formatGBP(result.differencePerHour2027)}/hr`
                : `needs +${formatGBP(Math.abs(result.differencePerHour2027))}/hr uplift from April 2027`}
              ).
            </p>
          </div>

          <BreakdownBar
            title="Hourly Rate vs 2026/27 Statutory Floor"
            segments={[
              {
                label: 'Statutory Minimum Floor',
                amount: Math.min(result.hourlyRate, result.applicable2026MinRate),
                displayValue: `${formatGBP(Math.min(result.hourlyRate, result.applicable2026MinRate))}/hr`,
                colorClass: 'bg-[#1E4E79]',
              },
              {
                label: 'Above Statutory Minimum',
                amount: Math.max(0, result.hourlyRate - result.applicable2026MinRate),
                displayValue: `${formatGBP(Math.max(0, result.hourlyRate - result.applicable2026MinRate))}/hr`,
                colorClass: 'bg-[#0E6B52]',
              },
            ]}
          />

          <LedgerTable
            rows={[
              { label: 'Hourly Rate', value: `${formatGBP(result.hourlyRate)} / hr` },
              {
                label: 'Daily Pay (÷ 5 days)',
                value: formatGBP(result.dailyRate),
                emphasis: 'subtle',
              },
              {
                label: `Weekly Pay (${formatNumber(hoursPerWeek)} hrs)`,
                value: formatGBP(result.weeklyPay),
              },
              {
                label: 'Monthly Pay (÷ 12)',
                value: formatGBP(result.monthlyPay),
              },
              {
                label: `Annual Gross Salary (${formatNumber(result.totalAnnualHours)} hrs)`,
                value: formatGBP(result.annualSalary),
                emphasis: 'total',
              },
            ]}
          />
        </>
      }
      footerNote="National Living Wage (21+) rose to £12.71/hr on 1 April 2026 and is confirmed to rise to £13.21/hr on 1 April 2027."
    />
  );
}
