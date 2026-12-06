import { useEffect, useMemo, useState } from 'react';
import { UK_RATES_2026 } from '../../data/ukRates2026';
import { calculateSsp } from '../../lib/calculators/ssp';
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

export function SspCalc() {
  const [averageWeeklyEarnings, setAverageWeeklyEarnings] = useState<number>(400);
  const [qualifyingDaysPerWeek, setQualifyingDaysPerWeek] = useState<number>(5);
  const [sickDaysTaken, setSickDaysTaken] = useState<number>(3);

  useEffect(() => {
    const q = readQueryParams();
    if (q.get('awe') !== null) {
      setAverageWeeklyEarnings(sanitizeNumber(q.get('awe'), { min: 0, fallback: 400 }));
    }
    if (q.get('qdays') !== null) {
      setQualifyingDaysPerWeek(sanitizeNumber(q.get('qdays'), { min: 1, max: 7, fallback: 5 }));
    }
    if (q.get('sdays') !== null) {
      setSickDaysTaken(sanitizeNumber(q.get('sdays'), { min: 0, max: 365, fallback: 3 }));
    }
  }, []);

  const result = useMemo(
    () =>
      calculateSsp({
        averageWeeklyEarnings,
        qualifyingDaysPerWeek,
        sickDaysTaken,
      }),
    [averageWeeklyEarnings, qualifyingDaysPerWeek, sickDaysTaken]
  );

  const shareUrl = buildShareableUrl({
    awe: averageWeeklyEarnings,
    qdays: qualifyingDaysPerWeek,
    sdays: sickDaysTaken,
  });

  const summaryText = `2026/27 Day-1 SSP (${result.payableDays} qualifying sick days @ AWE ${formatGBP(result.averageWeeklyEarnings)}): ${formatGBP(result.totalSsp)} total (${formatGBP(result.dailySspRate)}/day, ${formatGBP(result.weeklySspRate)}/wk).`;

  return (
    <CalcShell
      inputsTitle="AWE & Sick Days (April 2026 Rules)"
      resultsTitle="Day-1 Statutory Sick Pay"
      actions={<ActionToolbar summaryText={summaryText} shareUrl={shareUrl} />}
      inputs={
        <>
          <PresetChips
            presets={[
              {
                label: 'Standard (£400 · 3d)',
                value: { awe: 400, q: 5, s: 3 },
                active: averageWeeklyEarnings === 400 && qualifyingDaysPerWeek === 5 && sickDaysTaken === 3,
              },
              {
                label: 'Full Week (£400 · 5d)',
                value: { awe: 400, q: 5, s: 5 },
                active: averageWeeklyEarnings === 400 && qualifyingDaysPerWeek === 5 && sickDaysTaken === 5,
              },
              {
                label: 'Low Earner (£100 · 5d)',
                value: { awe: 100, q: 5, s: 5 },
                active: averageWeeklyEarnings === 100 && qualifyingDaysPerWeek === 5 && sickDaysTaken === 5,
              },
              {
                label: 'Part-Time (£140 · 3q · 3d)',
                value: { awe: 140, q: 3, s: 3 },
                active: averageWeeklyEarnings === 140 && qualifyingDaysPerWeek === 3 && sickDaysTaken === 3,
              },
            ]}
            onSelect={(p) => {
              setAverageWeeklyEarnings(p.awe);
              setQualifyingDaysPerWeek(p.q);
              setSickDaysTaken(p.s);
            }}
          />

          <CurrencyInput
            label="Average Weekly Earnings (AWE)"
            value={averageWeeklyEarnings}
            step={10}
            suffix="per week"
            hint="8-week relevant period average; Lower Earnings Limit removed from 6 April 2026."
            onChange={setAverageWeeklyEarnings}
          />

          <NumberInput
            label="Qualifying Days per Week"
            value={qualifyingDaysPerWeek}
            min={1}
            max={7}
            step={1}
            suffix="days/wk"
            hint="Contracted normal working days (5 for Mon–Fri)."
            onChange={(v) => setQualifyingDaysPerWeek(Math.round(v))}
          />

          <NumberInput
            label="Qualifying Sick Days Taken"
            value={sickDaysTaken}
            min={0}
            max={365}
            step={1}
            suffix="days"
            hint="All qualifying sick days are payable from Day 1 (0 waiting days)."
            onChange={(v) => setSickDaysTaken(Math.round(v))}
          />
        </>
      }
      results={
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiTile
              label="Total SSP Payable"
              value={formatGBP(result.totalSsp)}
              sublabel={`${result.payableDays} Day-1 payable days`}
              tone="primary"
            />
            <KpiTile
              label="Daily SSP Rate"
              value={formatGBP(result.dailySspRate)}
              sublabel={`÷ ${result.qualifyingDaysPerWeek} qualifying days`}
            />
            <KpiTile
              label="Weekly SSP Rate"
              value={formatGBP(result.weeklySspRate)}
              sublabel={
                result.ruleApplied === '80-percent-awe'
                  ? '80% of AWE applied'
                  : '£123.25 flat cap applied'
              }
              tone="info"
            />
          </div>

          <div
            className={`rounded-xl border p-4 text-xs leading-relaxed ${
              result.ruleApplied === '80-percent-awe'
                ? 'border-sky-200 bg-[var(--color-info-soft)] text-[var(--color-ink)]'
                : 'border-[var(--color-emerald-border)] bg-[var(--color-emerald-soft)] text-[var(--color-ink)]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2 font-bold">
              <span>
                {result.ruleApplied === '80-percent-awe'
                  ? '80% AWE Rule Applied'
                  : '£123.25 Flat Cap Applied'}
              </span>
              <span className="rounded-full bg-[var(--color-surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-emerald-brand)]">
                Day 1 &middot; 0 Waiting Days &middot; LEL Removed
              </span>
            </div>
            <p className="mt-1 text-[var(--color-ink-secondary)]">
              80% of {formatGBP(result.averageWeeklyEarnings)} AWE is{' '}
              <strong className="tabular-nums">{formatGBP(result.eightyPercentAwe)}/wk</strong>,
              compared against the statutory flat cap of{' '}
              <strong className="tabular-nums">
                {formatGBP(UK_RATES_2026.ssp.flatWeeklyRate)}/wk
              </strong>
              . Under 2026/27 HMRC rules, the lower figure applies from the very first qualifying day
              of sickness.
            </p>
          </div>

          <BreakdownBar
            title="Weekly SSP vs Employee's Normal Weekly Earnings"
            segments={[
              {
                label: 'Weekly SSP Entitlement',
                amount: result.weeklySspRate,
                displayValue: formatGBP(result.weeklySspRate),
                colorClass: 'bg-[#0E6B52]',
              },
              {
                label: 'Unreplaced Weekly Earnings',
                amount: Math.max(0, result.averageWeeklyEarnings - result.weeklySspRate),
                displayValue: formatGBP(
                  Math.max(0, result.averageWeeklyEarnings - result.weeklySspRate)
                ),
                colorClass: 'bg-[#CBD5E1]',
              },
            ]}
          />

          <LedgerTable
            rows={[
              {
                label: 'Average Weekly Earnings (AWE)',
                value: formatGBP(result.averageWeeklyEarnings),
              },
              {
                label: '80% of AWE vs £123.25 Statutory Cap',
                detail: `${formatGBP(result.eightyPercentAwe)} vs ${formatGBP(UK_RATES_2026.ssp.flatWeeklyRate)}`,
                value: `${formatGBP(result.weeklySspRate)} / wk`,
              },
              {
                label: 'Waiting Days Deducted (April 2026 Reform)',
                detail: '3-day waiting rule abolished',
                value: `${result.waitingDaysApplied} days`,
                emphasis: 'subtle',
              },
              {
                label: 'Daily Qualifying SSP Rate',
                detail: `${formatGBP(result.weeklySspRate)} ÷ ${formatNumber(result.qualifyingDaysPerWeek)} qualifying days`,
                value: `${formatGBP(result.dailySspRate)} / day`,
              },
              {
                label: `Total SSP (${result.payableDays} Payable Days)`,
                detail: `Max ${UK_RATES_2026.ssp.maxWeeks} weeks entitlement`,
                value: formatGBP(result.totalSsp),
                emphasis: 'total',
              },
            ]}
          />
        </>
      }
      footerNote="Under the Employment Rights Act 2025 reforms active from 6 April 2026, SSP is payable from Day 1 regardless of earnings level (at 80% AWE where lower than £123.25/wk)."
    />
  );
}
