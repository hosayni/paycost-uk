import { useEffect, useMemo, useState } from 'react';
import {
  calculateTermTimeOnly,
  suggestTtoHolidayWeeks,
} from '../../lib/calculators/termTimeOnly';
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

export function TermTimeCalc() {
  const [fteSalary, setFteSalary] = useState<number>(28000);
  const [workingWeeks, setWorkingWeeks] = useState<number>(39);
  const [paidHolidayWeeks, setPaidHolidayWeeks] = useState<number>(5.6);
  const [actualHoursPerWeek, setActualHoursPerWeek] = useState<number>(32.5);
  const [fteHoursPerWeek, setFteHoursPerWeek] = useState<number>(37);
  const [weeksInYear, setWeeksInYear] = useState<52 | 52.1429>(52);

  useEffect(() => {
    const q = readQueryParams();
    if (q.get('fte') !== null) setFteSalary(sanitizeNumber(q.get('fte'), { min: 0, fallback: 28000 }));
    if (q.get('wks') !== null) setWorkingWeeks(sanitizeNumber(q.get('wks'), { min: 0, max: 52, fallback: 39 }));
    if (q.get('hol') !== null) setPaidHolidayWeeks(sanitizeNumber(q.get('hol'), { min: 0, max: 15, fallback: 5.6 }));
    if (q.get('hrs') !== null) setActualHoursPerWeek(sanitizeNumber(q.get('hrs'), { min: 0, max: 80, fallback: 32.5 }));
    if (q.get('fteHrs') !== null) setFteHoursPerWeek(sanitizeNumber(q.get('fteHrs'), { min: 1, max: 80, fallback: 37 }));
    if (q.get('div') === '52.1429') setWeeksInYear(52.1429);
  }, []);

  const result = useMemo(
    () =>
      calculateTermTimeOnly({
        fteSalary,
        workingWeeks,
        paidHolidayWeeks,
        actualHoursPerWeek,
        fteHoursPerWeek,
        weeksInYear,
      }),
    [fteSalary, workingWeeks, paidHolidayWeeks, actualHoursPerWeek, fteHoursPerWeek, weeksInYear]
  );

  const unpaidWeeks = Math.max(0, result.weeksInYear - result.paidWeeks);
  const shareUrl = buildShareableUrl({
    fte: fteSalary,
    wks: workingWeeks,
    hol: paidHolidayWeeks,
    hrs: actualHoursPerWeek,
    fteHrs: fteHoursPerWeek,
    div: weeksInYear,
  });

  const summaryText = `Term-Time Only Pay (${workingWeeks} working + ${paidHolidayWeeks} holiday wks, ${actualHoursPerWeek}h/${fteHoursPerWeek}h): ${formatGBP(result.annualSalary)}/yr (${formatGBP(result.monthlyEqualisedPay)}/mo × 12).`;

  return (
    <CalcShell
      inputsTitle="School / TTO Contract Inputs"
      resultsTitle="Equalised Term-Time Salary"
      actions={<ActionToolbar summaryText={summaryText} shareUrl={shareUrl} />}
      inputs={
        <>
          <PresetChips
            presets={[
              {
                label: 'Teaching Asst (39w · 32.5h)',
                value: { fte: 26000, wks: 39, hol: 5.6, hrs: 32.5, fteHrs: 37 },
                active: fteSalary === 26000 && workingWeeks === 39 && actualHoursPerWeek === 32.5,
              },
              {
                label: 'School Admin (40w · 35h)',
                value: { fte: 30000, wks: 40, hol: 5.8, hrs: 35, fteHrs: 37 },
                active: fteSalary === 30000 && workingWeeks === 40 && actualHoursPerWeek === 35,
              },
              {
                label: 'Full-Time TTO (39w · 37h)',
                value: { fte: 32000, wks: 39, hol: 5.6, hrs: 37, fteHrs: 37 },
                active: fteSalary === 32000 && workingWeeks === 39 && actualHoursPerWeek === 37,
              },
            ]}
            onSelect={(p) => {
              setFteSalary(p.fte);
              setWorkingWeeks(p.wks);
              setPaidHolidayWeeks(p.hol);
              setActualHoursPerWeek(p.hrs);
              setFteHoursPerWeek(p.fteHrs);
            }}
          />

          <CurrencyInput
            label="Full-Time Equivalent (FTE) Salary"
            value={fteSalary}
            step={500}
            suffix="per year"
            onChange={setFteSalary}
          />

          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Working Weeks / Yr"
              value={workingWeeks}
              min={1}
              max={52}
              step={0.5}
              hint="Typically 38–40 weeks"
              onChange={setWorkingWeeks}
            />
            <div className="space-y-1.5">
              <NumberInput
                label="Paid Holiday Weeks"
                value={paidHolidayWeeks}
                min={0}
                max={15}
                step={0.1}
                onChange={setPaidHolidayWeeks}
              />
              <button
                type="button"
                onClick={() => setPaidHolidayWeeks(suggestTtoHolidayWeeks(workingWeeks))}
                className="cursor-pointer text-[11px] font-semibold text-[var(--color-emerald-brand)] hover:underline"
              >
                Use 12.07% floor ({formatNumber(result.suggestedStatutoryHolidayWeeks)} wks)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Actual Hours / Wk"
              value={actualHoursPerWeek}
              min={0}
              max={80}
              step={0.5}
              onChange={setActualHoursPerWeek}
            />
            <NumberInput
              label="FTE Hours / Wk"
              value={fteHoursPerWeek}
              min={1}
              max={80}
              step={0.5}
              hint="NJC standard: 37h"
              onChange={setFteHoursPerWeek}
            />
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
              Annual Weeks Divisor
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--color-surface-subtle)] p-1">
              {([52, 52.1429] as const).map((div) => (
                <button
                  key={div}
                  type="button"
                  onClick={() => setWeeksInYear(div)}
                  className={`tabular-nums cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    weeksInYear === div
                      ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {div} weeks
                </button>
              ))}
            </div>
          </div>
        </>
      }
      results={
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiTile
              label="Equalised Monthly Pay"
              value={formatGBP(result.monthlyEqualisedPay)}
              sublabel="Paid evenly × 12 months"
              tone="primary"
            />
            <KpiTile
              label="Actual Annual TTO Salary"
              value={formatGBP(result.annualSalary)}
              sublabel={`${formatPercent(result.combinedTtoRatio, 2)} of FTE`}
            />
            <KpiTile
              label="Paid Weeks Multiplier"
              value={`${formatNumber(result.paidWeeks)} wks`}
              sublabel={`${formatPercent(result.weeksRatio, 2)} of ${weeksInYear} wks`}
              tone="info"
            />
          </div>

          <BreakdownBar
            title="Annual Calendar Allocation (Weeks)"
            segments={[
              {
                label: 'Term-Time Worked',
                amount: workingWeeks,
                displayValue: `${formatNumber(workingWeeks)} wks`,
                colorClass: 'bg-[#0E6B52]',
              },
              {
                label: 'Paid Holiday Weeks',
                amount: paidHolidayWeeks,
                displayValue: `${formatNumber(paidHolidayWeeks)} wks`,
                colorClass: 'bg-[#1E4E79]',
              },
              {
                label: 'Unpaid Closure Weeks',
                amount: unpaidWeeks,
                displayValue: `${formatNumber(unpaidWeeks)} wks`,
                colorClass: 'bg-[#CBD5E1]',
              },
            ]}
          />

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            <strong className="font-semibold text-[var(--color-ink)]">12.07% part-year check:</strong>{' '}
            For <strong className="tabular-nums">{formatNumber(workingWeeks)}</strong> working weeks, the
            statutory 12.07% irregular/part-year accrual equates to{' '}
            <strong className="tabular-nums">{formatNumber(result.suggestedStatutoryHolidayWeeks)}</strong>{' '}
            paid holiday weeks. Your contract specifies{' '}
            <strong className="tabular-nums">{formatNumber(paidHolidayWeeks)}</strong> paid weeks (
            {paidHolidayWeeks + 1e-9 >= result.suggestedStatutoryHolidayWeeks
              ? 'meets or exceeds the 12.07% statutory floor'
              : 'below the 12.07% statutory holiday floor — check Green Book / local authority uplift'}
            ).
          </div>

          <LedgerTable
            rows={[
              {
                label: 'FTE Annual Salary',
                detail: `${formatNumber(fteHoursPerWeek)} hrs/wk across ${weeksInYear} weeks`,
                value: formatGBP(fteSalary),
              },
              {
                label: 'Paid Weeks Ratio',
                detail: `(${formatNumber(workingWeeks)} working + ${formatNumber(paidHolidayWeeks)} holiday) ÷ ${weeksInYear}`,
                value: formatPercent(result.weeksRatio, 2),
              },
              {
                label: 'Weekly Hours Ratio',
                detail: `${formatNumber(actualHoursPerWeek)} ÷ ${formatNumber(fteHoursPerWeek)} hours`,
                value: formatPercent(result.hoursRatio, 2),
              },
              {
                label: 'Combined TTO Pro-Rata Factor',
                value: formatPercent(result.combinedTtoRatio, 2),
                emphasis: 'subtle',
              },
              {
                label: 'Weekly Equivalent Pay (÷ ' + weeksInYear + ')',
                value: formatGBP(result.weeklyEquivalentPay),
                emphasis: 'subtle',
              },
              {
                label: 'Actual Annual TTO Salary (Equalised ÷ 12)',
                detail: `${formatGBP(result.monthlyEqualisedPay)} per calendar month`,
                value: formatGBP(result.annualSalary),
                emphasis: 'total',
              },
            ]}
          />
        </>
      }
      footerNote="Many UK local authorities and Multi-Academy Trusts use 52.1429 weeks (365 ÷ 7) instead of 52, and grant extra holiday weeks for 5+ years' continuous NJC service."
    />
  );
}
