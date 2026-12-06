import { useEffect, useMemo, useState } from 'react';
import {
  EMPLOYER_NI_CATEGORY_INFO,
  UK_RATES_2026,
  type EmployerNiCategory,
} from '../../data/ukRates2026';
import { calculateEmployerNi, type PayPeriod } from '../../lib/calculators/employerNi';
import {
  buildShareableUrl,
  formatGBP,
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
  PresetChips,
} from './shared';

export function EmployerNiCalc() {
  const [grossPay, setGrossPay] = useState<number>(35000);
  const [period, setPeriod] = useState<PayPeriod>('annual');
  const [category, setCategory] = useState<EmployerNiCategory>('A');
  const [applyEmploymentAllowance, setApplyEmploymentAllowance] = useState<boolean>(false);
  const [allowanceUsedElsewhere, setAllowanceUsedElsewhere] = useState<number>(0);

  useEffect(() => {
    const q = readQueryParams();
    if (q.get('pay') !== null) setGrossPay(sanitizeNumber(q.get('pay'), { min: 0, fallback: 35000 }));
    const qPeriod = q.get('period');
    if (qPeriod === 'annual' || qPeriod === 'monthly' || qPeriod === 'weekly') setPeriod(qPeriod);
    const qCat = q.get('cat') as EmployerNiCategory | null;
    if (qCat && qCat in EMPLOYER_NI_CATEGORY_INFO) setCategory(qCat);
    if (q.get('ea') === '1' || q.get('ea') === 'true') setApplyEmploymentAllowance(true);
  }, []);

  const result = useMemo(
    () =>
      calculateEmployerNi({
        grossPay,
        period,
        category,
        applyEmploymentAllowance,
        allowanceUsedElsewhere,
      }),
    [grossPay, period, category, applyEmploymentAllowance, allowanceUsedElsewhere]
  );

  const catAResult = useMemo(
    () =>
      calculateEmployerNi({
        grossPay,
        period,
        category: 'A',
        applyEmploymentAllowance: false,
      }),
    [grossPay, period]
  );

  const categorySaving = Math.max(0, catAResult.grossAnnualEmployerNi - result.grossAnnualEmployerNi);
  const thresholdPortion = Math.min(result.annualGrossPay, result.annualThreshold);

  const shareUrl = buildShareableUrl({
    pay: grossPay,
    period,
    cat: category,
    ea: applyEmploymentAllowance ? 1 : undefined,
  });

  const summaryText = `2026/27 Employer NI (Cat ${category} on ${formatGBP(result.annualGrossPay)}/yr): ${formatGBP(result.netAnnualEmployerNi)}/yr (${formatGBP(result.netMonthlyEmployerNi)}/mo) — Effective ${formatPercent(result.effectiveNiRate, 1)}.`;

  return (
    <CalcShell
      inputsTitle="Employee Pay & NI Category"
      resultsTitle="2026/27 Employer NI Liability"
      actions={<ActionToolbar summaryText={summaryText} shareUrl={shareUrl} />}
      inputs={
        <>
          <PresetChips
            presets={[
              {
                label: '£25k (Cat A)',
                value: { pay: 25000, period: 'annual' as const, cat: 'A' as const },
                active: grossPay === 25000 && period === 'annual' && category === 'A',
              },
              {
                label: '£35k (Cat A)',
                value: { pay: 35000, period: 'annual' as const, cat: 'A' as const },
                active: grossPay === 35000 && period === 'annual' && category === 'A',
              },
              {
                label: '£50k (Cat A)',
                value: { pay: 50000, period: 'annual' as const, cat: 'A' as const },
                active: grossPay === 50000 && period === 'annual' && category === 'A',
              },
              {
                label: '£45k Under 21 (Cat M)',
                value: { pay: 45000, period: 'annual' as const, cat: 'M' as const },
                active: grossPay === 45000 && period === 'annual' && category === 'M',
              },
              {
                label: '£65k (Cat A)',
                value: { pay: 65000, period: 'annual' as const, cat: 'A' as const },
                active: grossPay === 65000 && period === 'annual' && category === 'A',
              },
            ]}
            onSelect={(p) => {
              setGrossPay(p.pay);
              setPeriod(p.period);
              setCategory(p.cat);
            }}
          />

          <div className="space-y-1.5">
            <span className="block text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
              Input Pay Period
            </span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--color-surface-subtle)] p-1">
              {(['annual', 'monthly', 'weekly'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`cursor-pointer rounded-lg px-2 py-2 text-xs font-semibold capitalize transition-colors ${
                    period === p
                      ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <CurrencyInput
            label={`Gross Employee Pay (${period})`}
            value={grossPay}
            step={period === 'annual' ? 500 : 50}
            suffix={`per ${period === 'annual' ? 'year' : period === 'monthly' ? 'month' : 'week'}`}
            onChange={setGrossPay}
          />

          <div className="space-y-1.5">
            <label htmlFor="ni-cat" className="block text-sm font-medium text-[var(--color-ink)]">
              Employer NI Category (2026/27)
            </label>
            <select
              id="ni-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as EmployerNiCategory)}
              className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-ink)] focus:border-[var(--color-emerald-brand)]"
            >
              {Object.values(EMPLOYER_NI_CATEGORY_INFO).map((info) => (
                <option key={info.code} value={info.code}>
                  {info.label}
                </option>
              ))}
            </select>
            <p className="text-xs text-[var(--color-ink-muted)]">
              {EMPLOYER_NI_CATEGORY_INFO[category].description}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/60 p-3.5 space-y-2.5">
            <label className="flex cursor-pointer items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={applyEmploymentAllowance}
                onChange={(e) => setApplyEmploymentAllowance(e.target.checked)}
                className="mt-0.5 rounded border-[var(--color-border-strong)]"
              />
              <span>
                <span className="font-semibold text-[var(--color-ink)]">
                  Apply £{UK_RATES_2026.employerNi.employmentAllowance.maxAnnual.toLocaleString('en-GB')}{' '}
                  Employment Allowance
                </span>
                <span className="block text-xs text-[var(--color-ink-muted)]">
                  Eligible employers only (single-director Ltd companies excluded).
                </span>
              </span>
            </label>

            {applyEmploymentAllowance && (
              <CurrencyInput
                label="Allowance Already Used by Other Staff"
                value={allowanceUsedElsewhere}
                min={0}
                max={UK_RATES_2026.employerNi.employmentAllowance.maxAnnual}
                step={500}
                suffix="used"
                onChange={setAllowanceUsedElsewhere}
              />
            )}
          </div>
        </>
      }
      results={
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiTile
              label="Net Annual Employer NI"
              value={formatGBP(result.netAnnualEmployerNi)}
              sublabel={`Cat ${category} · ${formatPercent(UK_RATES_2026.employerNi.rate, 0)} band`}
              tone="primary"
            />
            <KpiTile
              label="Net Monthly Employer NI"
              value={formatGBP(result.netMonthlyEmployerNi)}
              sublabel={`${formatGBP(result.netWeeklyEmployerNi)} / week`}
            />
            <KpiTile
              label="Effective Employer NI %"
              value={formatPercent(result.effectiveNiRate, 1)}
              sublabel="As % of gross salary"
              tone="info"
            />
          </div>

          <BreakdownBar
            title="Annual Earnings Split: 0% Threshold vs 15% NI-able Band"
            segments={[
              {
                label: '0% Threshold Band',
                amount: thresholdPortion,
                displayValue: formatGBP(thresholdPortion),
                colorClass: 'bg-[#1E4E79]',
              },
              {
                label: '15% NI-able Earnings',
                amount: result.annualNiableEarnings,
                displayValue: formatGBP(result.annualNiableEarnings),
                colorClass: 'bg-[#0E6B52]',
              },
            ]}
          />

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            {category !== 'A' && categorySaving > 0 ? (
              <span>
                <strong className="font-semibold text-[var(--color-ink)]">Category {category} saving:</strong>{' '}
                Saves <strong className="tabular-nums">{formatGBP(categorySaving)}/yr</strong> compared to standard Category A.
              </span>
            ) : applyEmploymentAllowance ? (
              <span>
                <strong className="font-semibold text-[var(--color-ink)]">Employment Allowance offset:</strong>{' '}
                Claimed <strong className="tabular-nums">{formatGBP(result.employmentAllowanceClaimed)}</strong>;{' '}
                <strong className="tabular-nums">{formatGBP(result.employmentAllowanceRemaining)}</strong> remains for other employees.
              </span>
            ) : (
              <span>
                <strong className="font-semibold text-[var(--color-ink)]">2026/27 threshold note:</strong>{' '}
                Employer NI of 15% starts at{' '}
                <strong className="tabular-nums">{formatGBP(result.annualThreshold)}/yr</strong>{' '}
                (£417/mo · £96/wk for Cat A). Toggle Employment Allowance if your business qualifies for up to £10,500 relief.
              </span>
            )}
          </div>

          <LedgerTable
            rows={[
              {
                label: 'Annualised Gross Pay',
                value: formatGBP(result.annualGrossPay),
              },
              {
                label: `Zero-Rate Threshold (Cat ${category})`,
                detail: EMPLOYER_NI_CATEGORY_INFO[category].description,
                value: formatGBP(result.annualThreshold),
              },
              {
                label: 'NI-able Earnings Above Threshold',
                value: formatGBP(result.annualNiableEarnings),
              },
              {
                label: 'Gross Employer NI (15%)',
                value: formatGBP(result.grossAnnualEmployerNi),
              },
              {
                label: 'Employment Allowance Offset',
                detail: applyEmploymentAllowance
                  ? `${formatGBP(result.employmentAllowanceRemaining)} remaining`
                  : 'Not applied',
                value: `-${formatGBP(result.employmentAllowanceClaimed)}`,
                emphasis: 'subtle',
              },
              {
                label: 'Net Annual Employer NI',
                detail: `${formatGBP(result.netMonthlyEmployerNi)}/mo · ${formatGBP(result.netWeeklyEmployerNi)}/wk`,
                value: formatGBP(result.netAnnualEmployerNi),
                emphasis: 'total',
              },
            ]}
          />
        </>
      }
      footerNote="Class 1A & 1B Employer NI on taxable benefits and PAYE Settlement Agreements is also 15% in 2026/27."
    />
  );
}
