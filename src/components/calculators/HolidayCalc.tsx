import { useEffect, useMemo, useState } from 'react';
import { UK_RATES_2026 } from '../../data/ukRates2026';
import { calculateHolidayEntitlement, type HolidayMode } from '../../lib/calculators/holiday';
import {
  buildShareableUrl,
  formatNumber,
  formatPercent,
  readQueryParams,
  sanitizeNumber,
} from '../../lib/formatters';
import {
  ActionToolbar,
  BreakdownBar,
  CalcShell,
  KpiTile,
  LedgerTable,
  NumberInput,
  PresetChips,
} from './shared';

export function HolidayCalc() {
  const [mode, setMode] = useState<HolidayMode>('days');
  const [daysPerWeek, setDaysPerWeek] = useState<number>(5);
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(37.5);
  const [hoursWorkedInPeriod, setHoursWorkedInPeriod] = useState<number>(100);
  const [startDateIso, setStartDateIso] = useState<string>('2026-07-01');
  const [endDateIso, setEndDateIso] = useState<string>('2027-03-31');

  useEffect(() => {
    const q = readQueryParams();
    const qMode = q.get('mode');
    if (
      qMode === 'days' ||
      qMode === 'hours' ||
      qMode === 'mid-year' ||
      qMode === 'irregular-12-07'
    ) {
      setMode(qMode);
    }
    if (q.get('days') !== null) setDaysPerWeek(sanitizeNumber(q.get('days'), { min: 0, max: 7, fallback: 5 }));
    if (q.get('hours') !== null) setHoursPerWeek(sanitizeNumber(q.get('hours'), { min: 0, max: 112, fallback: 37.5 }));
    if (q.get('worked') !== null) setHoursWorkedInPeriod(sanitizeNumber(q.get('worked'), { min: 0, max: 5000, fallback: 100 }));
    if (q.get('start')) setStartDateIso(q.get('start')!);
    if (q.get('end')) setEndDateIso(q.get('end')!);
  }, []);

  const result = useMemo(
    () =>
      calculateHolidayEntitlement({
        mode,
        daysPerWeek,
        hoursPerWeek,
        hoursWorkedInPeriod,
        startDateIso,
        endDateIso,
      }),
    [mode, daysPerWeek, hoursPerWeek, hoursWorkedInPeriod, startDateIso, endDateIso]
  );

  const shareUrl = buildShareableUrl({
    mode,
    days: mode === 'days' || mode === 'mid-year' || mode === 'hours' ? daysPerWeek : undefined,
    hours: mode === 'hours' ? hoursPerWeek : undefined,
    worked: mode === 'irregular-12-07' ? hoursWorkedInPeriod : undefined,
    start: mode === 'mid-year' ? startDateIso : undefined,
    end: mode === 'mid-year' ? endDateIso : undefined,
  });

  const summaryText = `UK Statutory Holiday Entitlement (${mode}): ${formatNumber(result.exactEntitlement)} exact ${result.unit} (${formatNumber(result.roundedEntitlement)} ${result.unit} rounded).`;

  return (
    <CalcShell
      inputsTitle="Working Pattern & Leave Mode"
      resultsTitle="Statutory Annual Leave"
      actions={<ActionToolbar summaryText={summaryText} shareUrl={shareUrl} />}
      inputs={
        <>
          <div className="space-y-1.5">
            <span className="block text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
              Calculation Basis
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--color-surface-subtle)] p-1">
              {(
                [
                  { id: 'days', label: 'Days / Week' },
                  { id: 'hours', label: 'Hours / Week' },
                  { id: 'mid-year', label: 'Mid-Year Starter' },
                  { id: 'irregular-12-07', label: 'Irregular (12.07%)' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`cursor-pointer rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors ${
                    mode === item.id
                      ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <PresetChips
            presets={[
              {
                label: 'Full-Time 5d (28d)',
                value: { mode: 'days' as const, days: 5, hours: 37.5, worked: 100 },
                active: mode === 'days' && daysPerWeek === 5,
              },
              {
                label: 'Part-Time 3d (16.8d)',
                value: { mode: 'days' as const, days: 3, hours: 22.5, worked: 100 },
                active: mode === 'days' && daysPerWeek === 3,
              },
              {
                label: '6d Shift (28d Cap)',
                value: { mode: 'days' as const, days: 6, hours: 45, worked: 100 },
                active: mode === 'days' && daysPerWeek === 6,
              },
              {
                label: 'Irregular 100h (12.07%)',
                value: { mode: 'irregular-12-07' as const, days: 5, hours: 37.5, worked: 100 },
                active: mode === 'irregular-12-07' && hoursWorkedInPeriod === 100,
              },
            ]}
            onSelect={(p) => {
              setMode(p.mode);
              setDaysPerWeek(p.days);
              setHoursPerWeek(p.hours);
              setHoursWorkedInPeriod(p.worked);
            }}
          />

          {(mode === 'days' || mode === 'mid-year') && (
            <NumberInput
              label="Working Days per Week"
              value={daysPerWeek}
              min={0}
              max={7}
              step={0.5}
              suffix="days/wk"
              hint="Statutory maximum is strictly capped at 28 days for 5+ days/week."
              onChange={setDaysPerWeek}
            />
          )}

          {mode === 'hours' && (
            <div className="grid grid-cols-2 gap-3">
              <NumberInput
                label="Hours / Week"
                value={hoursPerWeek}
                min={0}
                max={112}
                step={0.5}
                onChange={setHoursPerWeek}
              />
              <NumberInput
                label="Days / Week"
                value={daysPerWeek}
                min={0.5}
                max={7}
                step={0.5}
                hint="Used for 28-day cap if >5d"
                onChange={setDaysPerWeek}
              />
            </div>
          )}

          {mode === 'mid-year' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="hol-start" className="block text-sm font-medium text-[var(--color-ink)]">
                  Start / Period Date
                </label>
                <input
                  id="hol-start"
                  type="date"
                  value={startDateIso}
                  onChange={(e) => setStartDateIso(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm font-medium text-[var(--color-ink)]"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="hol-end" className="block text-sm font-medium text-[var(--color-ink)]">
                  End of Leave Year
                </label>
                <input
                  id="hol-end"
                  type="date"
                  value={endDateIso}
                  onChange={(e) => setEndDateIso(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-sm font-medium text-[var(--color-ink)]"
                />
              </div>
            </div>
          )}

          {mode === 'irregular-12-07' && (
            <NumberInput
              label="Hours Worked in Pay Period"
              value={hoursWorkedInPeriod}
              min={0}
              max={5000}
              step={1}
              suffix="hours"
              hint="Statutory accrual = 12.07% of hours worked (5.6 ÷ 46.4 weeks)."
              onChange={setHoursWorkedInPeriod}
            />
          )}
        </>
      }
      results={
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiTile
              label="Exact Statutory Leave"
              value={`${formatNumber(result.exactEntitlement)} ${result.unit}`}
              sublabel={
                mode === 'irregular-12-07'
                  ? '12.07% accrual rate'
                  : `${UK_RATES_2026.holiday.statutoryWeeks} weeks statutory`
              }
              tone="primary"
            />
            <KpiTile
              label="Practical / Rounded"
              value={`${formatNumber(result.roundedEntitlement)} ${result.unit}`}
              sublabel={
                mode === 'irregular-12-07' || mode === 'hours'
                  ? 'Nearest hour (0.5 rounds up)'
                  : 'Rounded up to nearest 0.5 day'
              }
              tone="info"
            />
            <KpiTile
              label="28-Day Statutory Cap"
              value={result.cappedAt28Days ? 'Cap Applied' : 'Within Cap'}
              sublabel={
                mode === 'mid-year' && result.employedDays !== null
                  ? `${result.employedDays} of 365 days (${formatPercent(result.proportionOfYear, 1)})`
                  : 'Max 28 statutory days/yr'
              }
              tone={result.cappedAt28Days ? 'warning' : 'default'}
            />
          </div>

          <BreakdownBar
            title={
              mode === 'days' && daysPerWeek >= 5
                ? 'Typical England & Wales Leave Split (Bank Holidays Included)'
                : 'Leave Entitlement Proportion'
            }
            segments={
              mode === 'days' && daysPerWeek >= 5
                ? [
                    {
                      label: 'Core Annual Leave',
                      amount: Math.max(0, result.exactEntitlement - 8),
                      displayValue: `${formatNumber(Math.max(0, result.exactEntitlement - 8))} days`,
                      colorClass: 'bg-[#0E6B52]',
                    },
                    {
                      label: '8 E&W Bank Holidays',
                      amount: Math.min(8, result.exactEntitlement),
                      displayValue: `${formatNumber(Math.min(8, result.exactEntitlement))} days`,
                      colorClass: 'bg-[#1E4E79]',
                    },
                  ]
                : [
                    {
                      label: 'Statutory Accrued Leave',
                      amount: result.exactEntitlement,
                      displayValue: `${formatNumber(result.exactEntitlement)} ${result.unit}`,
                      colorClass: 'bg-[#0E6B52]',
                    },
                  ]
            }
          />

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            <strong className="font-semibold text-[var(--color-ink)]">Bank holiday rule:</strong>{' '}
            UK employers can include the 8 England &amp; Wales bank holidays (9 in Scotland, 10 in
            Northern Ireland) inside the statutory 5.6-week (28-day max) entitlement rather than
            granting them on top. Employers cannot round statutory entitlement down below the exact
            figure (except the specific 12.07% irregular-hours nearest-hour rounding rule).
          </div>

          <LedgerTable
            rows={[
              {
                label: 'Calculation Mode',
                value:
                  mode === 'days'
                    ? 'Regular Days / Week'
                    : mode === 'hours'
                      ? 'Regular Hours / Week'
                      : mode === 'mid-year'
                        ? 'Mid-Year Starter / Leaver'
                        : 'Irregular / Part-Year (12.07%)',
              },
              {
                label:
                  mode === 'irregular-12-07'
                    ? 'Hours Worked × 12.07%'
                    : 'Statutory Multiplier (5.6 weeks)',
                detail:
                  mode === 'mid-year' && result.employedDays !== null
                    ? `${result.employedDays} ÷ 365 days (${formatPercent(result.proportionOfYear, 2)})`
                    : result.cappedAt28Days
                      ? '28-day statutory ceiling applied'
                      : undefined,
                value: `${formatNumber(result.exactEntitlement)} ${result.unit}`,
              },
              {
                label: 'Statutory Entitlement (Rounded)',
                value: `${formatNumber(result.roundedEntitlement)} ${result.unit}`,
                emphasis: 'total',
              },
            ]}
          />
        </>
      }
      footerNote="Irregular-hours and part-year workers accrue leave at 12.07% of hours worked in each pay period, rounded to the nearest hour (0.5 rounds up)."
    />
  );
}
