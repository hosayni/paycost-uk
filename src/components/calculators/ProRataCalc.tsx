import { useEffect, useMemo, useState } from 'react';
import { UK_RATES_2026 } from '../../data/ukRates2026';
import { calculateProRata, type ProRataMode } from '../../lib/calculators/proRata';
import {
  buildShareableUrl,
  formatGBP,
  formatNumber,
  formatPercent,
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

export function ProRataCalc() {
  const [fteSalary, setFteSalary] = useState<number>(35000);
  const [mode, setMode] = useState<ProRataMode>('days');
  const [actualUnits, setActualUnits] = useState<number>(3);
  const [fteUnits, setFteUnits] = useState<number>(5);
  const [workingWeeks, setWorkingWeeks] = useState<number>(UK_RATES_2026.taxYear.weeksPerYear);

  useEffect(() => {
    const q = readQueryParams();
    const qFte = q.get('fte');
    const qMode = q.get('mode');
    const qActual = q.get('actual');
    const qFteUnits = q.get('fteUnits');
    const qWeeks = q.get('weeks');

    if (qFte !== null) setFteSalary(sanitizeNumber(qFte, { min: 0, fallback: 35000 }));
    if (qMode === 'days' || qMode === 'hours') setMode(qMode);
    if (qActual !== null) setActualUnits(sanitizeNumber(qActual, { min: 0, max: 168, fallback: 3 }));
    if (qFteUnits !== null) {
      setFteUnits(sanitizeNumber(qFteUnits, { min: 0.5, max: 168, fallback: 5 }));
    }
    if (qWeeks !== null) setWorkingWeeks(sanitizeNumber(qWeeks, { min: 1, max: 52, fallback: 52 }));
  }, []);

  function switchMode(next: ProRataMode) {
    if (next === mode) return;
    setMode(next);
    if (next === 'hours') {
      setActualUnits(22.5);
      setFteUnits(37.5);
    } else {
      setActualUnits(3);
      setFteUnits(5);
    }
  }

  const result = useMemo(
    () =>
      calculateProRata({
        fteSalary,
        mode,
        actualUnits,
        fteUnits,
        workingWeeksPerYear: workingWeeks,
      }),
    [fteSalary, mode, actualUnits, fteUnits, workingWeeks]
  );

  const unworkedPortion = Math.max(0, fteSalary - result.annualSalary);
  const shareUrl = buildShareableUrl({
    fte: fteSalary,
    mode,
    actual: actualUnits,
    fteUnits,
    weeks: workingWeeks,
  });

  const summaryText = `Pro-Rata Salary (${formatPercent(result.combinedRatio, 1)} FTE of ${formatGBP(fteSalary)}): ${formatGBP(result.annualSalary)}/yr (${formatGBP(result.monthlySalary)}/mo) · Statutory Holiday: ${formatNumber(result.proRataHolidayDays)} days.`;

  return (
    <CalcShell
      inputsTitle="FTE & Part-Time Pattern"
      resultsTitle="Pro-Rata Salary & Leave"
      actions={<ActionToolbar summaryText={summaryText} shareUrl={shareUrl} />}
      inputs={
        <>
          <PresetChips
            presets={[
              {
                label: '3 days (0.6 FTE)',
                value: { fte: 35000, m: 'days' as const, a: 3, f: 5 },
                active: mode === 'days' && actualUnits === 3 && fteUnits === 5 && fteSalary === 35000,
              },
              {
                label: '4 days (0.8 FTE)',
                value: { fte: 35000, m: 'days' as const, a: 4, f: 5 },
                active: mode === 'days' && actualUnits === 4 && fteUnits === 5,
              },
              {
                label: '22.5h / 37.5h',
                value: { fte: 35000, m: 'hours' as const, a: 22.5, f: 37.5 },
                active: mode === 'hours' && actualUnits === 22.5 && fteUnits === 37.5,
              },
              {
                label: '£50k · 4 days',
                value: { fte: 50000, m: 'days' as const, a: 4, f: 5 },
                active: fteSalary === 50000 && mode === 'days' && actualUnits === 4,
              },
            ]}
            onSelect={(p) => {
              setFteSalary(p.fte);
              setMode(p.m);
              setActualUnits(p.a);
              setFteUnits(p.f);
              setWorkingWeeks(52);
            }}
          />

          <CurrencyInput
            label="Full-Time Equivalent (FTE) Annual Salary"
            value={fteSalary}
            step={500}
            suffix="per year"
            onChange={setFteSalary}
          />

          <div className="space-y-1.5">
            <span className="block text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
              Pro-Rata Basis
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--color-surface-subtle)] p-1">
              <button
                type="button"
                onClick={() => switchMode('days')}
                className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'days'
                    ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                Days per week
              </button>
              <button
                type="button"
                onClick={() => switchMode('hours')}
                className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === 'hours'
                    ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                Hours per week
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label={mode === 'days' ? 'Actual Days / Wk' : 'Actual Hours / Wk'}
              value={actualUnits}
              min={0}
              max={mode === 'days' ? 7 : 168}
              step={mode === 'days' ? 0.5 : 0.5}
              onChange={setActualUnits}
            />
            <NumberInput
              label={mode === 'days' ? 'FTE Days / Wk' : 'FTE Hours / Wk'}
              value={fteUnits}
              min={0.5}
              max={mode === 'days' ? 7 : 168}
              step={mode === 'days' ? 0.5 : 0.5}
              onChange={setFteUnits}
            />
          </div>

          <NumberInput
            label="Paid Working Weeks per Year"
            value={workingWeeks}
            min={1}
            max={52}
            step={1}
            suffix="weeks"
            hint="Keep at 52 for year-round part-time roles; lower for part-year contracts."
            onChange={setWorkingWeeks}
          />
        </>
      }
      results={
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiTile
              label="Pro-Rata Annual Salary"
              value={formatGBP(result.annualSalary)}
              sublabel={`${formatPercent(result.combinedRatio, 1)} of FTE`}
              tone="primary"
            />
            <KpiTile
              label="Monthly Gross Pay"
              value={formatGBP(result.monthlySalary)}
              sublabel="Equalised ÷ 12 months"
            />
            <KpiTile
              label="Statutory Holiday"
              value={`${formatNumber(result.proRataHolidayDays)} days`}
              sublabel={`${formatNumber(result.proRataHolidayHours)} hrs/yr (5.6w)`}
              tone="info"
            />
          </div>

          <BreakdownBar
            title="Pro-Rata Salary vs Full-Time Equivalent (FTE)"
            segments={[
              {
                label: 'Pro-Rata Annual Pay',
                amount: result.annualSalary,
                displayValue: formatGBP(result.annualSalary),
                colorClass: 'bg-[#0E6B52]',
              },
              {
                label: 'Unworked FTE Portion',
                amount: unworkedPortion,
                displayValue: formatGBP(unworkedPortion),
                colorClass: 'bg-[#CBD5E1]',
              },
            ]}
          />

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            <strong className="font-semibold text-[var(--color-ink)]">Part-time parity check:</strong>{' '}
            Working <strong className="tabular-nums">{formatNumber(actualUnits)}</strong> of{' '}
            <strong className="tabular-nums">{formatNumber(fteUnits)}</strong> {mode} across{' '}
            <strong className="tabular-nums">{formatNumber(workingWeeks)}</strong> weeks gives an effective
            hourly rate of <strong className="tabular-nums">{formatGBP(result.hourlyRate)}/hr</strong> and{' '}
            <strong className="tabular-nums">{formatNumber(result.proRataHolidayDays)}</strong> days
            pro-rata annual leave (including bank holidays).
          </div>

          <LedgerTable
            rows={[
              {
                label: 'FTE Base Salary',
                detail: `${formatNumber(fteUnits)} ${mode}/wk`,
                value: formatGBP(fteSalary),
              },
              {
                label: 'FTE Proportion Applied',
                detail: `${formatNumber(actualUnits)} ÷ ${formatNumber(fteUnits)}${
                  workingWeeks < 52 ? ` × (${workingWeeks} ÷ 52)` : ''
                }`,
                value: formatPercent(result.combinedRatio, 2),
              },
              {
                label: 'Monthly Gross Pay',
                value: formatGBP(result.monthlySalary),
                emphasis: 'subtle',
              },
              {
                label: 'Weekly Gross Pay',
                value: formatGBP(result.weeklySalary),
                emphasis: 'subtle',
              },
              {
                label: 'Daily / Hourly Rate',
                value: `${formatGBP(result.dailySalary)} / ${formatGBP(result.hourlyRate)}`,
                emphasis: 'subtle',
              },
              {
                label: 'Total Pro-Rata Annual Salary',
                value: formatGBP(result.annualSalary),
                emphasis: 'total',
              },
            ]}
          />
        </>
      }
      footerNote="Under the UK Part-Time Workers (Prevention of Less Favourable Treatment) Regulations, part-time employees must receive pro-rata pay and at least 5.6 weeks pro-rata statutory annual leave."
    />
  );
}
