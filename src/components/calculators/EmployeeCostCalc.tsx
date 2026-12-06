import { useEffect, useMemo, useState } from 'react';
import {
  EMPLOYER_NI_CATEGORY_INFO,
  UK_RATES_2026,
  type EmployerNiCategory,
} from '../../data/ukRates2026';
import { calculateEmployeeCost, type PensionBasis } from '../../lib/calculators/employeeCost';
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

export function EmployeeCostCalc() {
  const [grossAnnualSalary, setGrossAnnualSalary] = useState<number>(35000);
  const [niCategory, setNiCategory] = useState<EmployerNiCategory>('A');
  const [employerPensionRatePct, setEmployerPensionRatePct] = useState<number>(
    UK_RATES_2026.pension.employerMinimumRate * 100
  );
  const [pensionBasis, setPensionBasis] = useState<PensionBasis>('qualifying-earnings');
  const [annualOnCosts, setAnnualOnCosts] = useState<number>(0);
  const [applyEmploymentAllowance, setApplyEmploymentAllowance] = useState<boolean>(false);

  useEffect(() => {
    const q = readQueryParams();
    if (q.get('salary') !== null) {
      setGrossAnnualSalary(sanitizeNumber(q.get('salary'), { min: 0, fallback: 35000 }));
    }
    const qCat = q.get('cat') as EmployerNiCategory | null;
    if (qCat && qCat in EMPLOYER_NI_CATEGORY_INFO) setNiCategory(qCat);
    if (q.get('pension') !== null) {
      setEmployerPensionRatePct(sanitizeNumber(q.get('pension'), { min: 0, max: 100, fallback: 3 }));
    }
    const qBasis = q.get('basis');
    if (qBasis === 'qualifying-earnings' || qBasis === 'full-gross') setPensionBasis(qBasis);
    if (q.get('oncosts') !== null) {
      setAnnualOnCosts(sanitizeNumber(q.get('oncosts'), { min: 0, fallback: 0 }));
    }
    if (q.get('ea') === '1' || q.get('ea') === 'true') setApplyEmploymentAllowance(true);
  }, []);

  const result = useMemo(
    () =>
      calculateEmployeeCost({
        grossAnnualSalary,
        niCategory,
        applyEmploymentAllowance,
        employerPensionRatePct,
        pensionBasis,
        annualOnCosts,
      }),
    [
      grossAnnualSalary,
      niCategory,
      applyEmploymentAllowance,
      employerPensionRatePct,
      pensionBasis,
      annualOnCosts,
    ]
  );

  const shareUrl = buildShareableUrl({
    salary: grossAnnualSalary,
    cat: niCategory,
    pension: employerPensionRatePct,
    basis: pensionBasis,
    oncosts: annualOnCosts > 0 ? annualOnCosts : undefined,
    ea: applyEmploymentAllowance ? 1 : undefined,
  });

  const summaryText = `True UK Employee Cost (${formatGBP(grossAnnualSalary)} salary, Cat ${niCategory}): ${formatGBP(result.totalAnnualCost)}/yr (${formatGBP(result.totalMonthlyCost)}/mo) — ${formatNumber(result.costMultiplier, 2)}× salary.`;

  return (
    <CalcShell
      inputsTitle="Salary, NI & Pension Inputs"
      resultsTitle="True Total Employment Cost"
      actions={<ActionToolbar summaryText={summaryText} shareUrl={shareUrl} />}
      inputs={
        <>
          <PresetChips
            presets={[
              {
                label: 'NLW £24.8k',
                value: { salary: 24785, cat: 'A' as const, oncosts: 0 },
                active: grossAnnualSalary === 24785 && niCategory === 'A' && annualOnCosts === 0,
              },
              {
                label: '£35k Standard',
                value: { salary: 35000, cat: 'A' as const, oncosts: 0 },
                active: grossAnnualSalary === 35000 && niCategory === 'A' && annualOnCosts === 0,
              },
              {
                label: '£50k Senior',
                value: { salary: 50000, cat: 'A' as const, oncosts: 0 },
                active: grossAnnualSalary === 50000 && niCategory === 'A' && annualOnCosts === 0,
              },
              {
                label: '£35k + £1.5k On-Costs',
                value: { salary: 35000, cat: 'A' as const, oncosts: 1500 },
                active: grossAnnualSalary === 35000 && annualOnCosts === 1500,
              },
              {
                label: '£40k Under 21 (Cat M)',
                value: { salary: 40000, cat: 'M' as const, oncosts: 0 },
                active: grossAnnualSalary === 40000 && niCategory === 'M',
              },
            ]}
            onSelect={(p) => {
              setGrossAnnualSalary(p.salary);
              setNiCategory(p.cat);
              setAnnualOnCosts(p.oncosts);
            }}
          />

          <CurrencyInput
            label="Gross Annual Salary"
            value={grossAnnualSalary}
            step={500}
            suffix="per year"
            onChange={setGrossAnnualSalary}
          />

          <div className="space-y-1.5">
            <label htmlFor="ec-ni-cat" className="block text-sm font-medium text-[var(--color-ink)]">
              Employer NI Category (2026/27)
            </label>
            <select
              id="ec-ni-cat"
              value={niCategory}
              onChange={(e) => setNiCategory(e.target.value as EmployerNiCategory)}
              className="w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-ink)] focus:border-[var(--color-emerald-brand)]"
            >
              {Object.values(EMPLOYER_NI_CATEGORY_INFO).map((info) => (
                <option key={info.code} value={info.code}>
                  {info.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <NumberInput
              label="Employer Pension %"
              value={employerPensionRatePct}
              min={0}
              max={100}
              step={0.5}
              suffix="%"
              hint="Statutory minimum is 3%"
              onChange={setEmployerPensionRatePct}
            />
            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-[var(--color-ink)]">
                Pensionable Basis
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-xl bg-[var(--color-surface-subtle)] p-1">
                <button
                  type="button"
                  onClick={() => setPensionBasis('qualifying-earnings')}
                  className={`cursor-pointer rounded-lg px-2 py-2 text-[11px] font-semibold transition-colors ${
                    pensionBasis === 'qualifying-earnings'
                      ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)]'
                  }`}
                >
                  Qualifying Band
                </button>
                <button
                  type="button"
                  onClick={() => setPensionBasis('full-gross')}
                  className={`cursor-pointer rounded-lg px-2 py-2 text-[11px] font-semibold transition-colors ${
                    pensionBasis === 'full-gross'
                      ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)]'
                  }`}
                >
                  Full Gross
                </button>
              </div>
              <p className="text-[11px] text-[var(--color-ink-muted)]">
                Qualifying band: £6,240–£50,270/yr
              </p>
            </div>
          </div>

          <CurrencyInput
            label="Optional Annual On-Costs"
            value={annualOnCosts}
            step={250}
            suffix="per year"
            hint="Software licences, training, EL insurance, equipment, or PMI."
            onChange={setAnnualOnCosts}
          />

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/60 p-3 text-xs">
            <input
              type="checkbox"
              checked={applyEmploymentAllowance}
              onChange={(e) => setApplyEmploymentAllowance(e.target.checked)}
              className="mt-0.5 rounded border-[var(--color-border-strong)]"
            />
            <span className="text-[var(--color-ink-secondary)]">
              <strong className="font-semibold text-[var(--color-ink)]">
                Offset £10,500 Employment Allowance
              </strong>{' '}
              against this role&rsquo;s Employer NI (eligible businesses only).
            </span>
          </label>
        </>
      }
      results={
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiTile
              label="Total Annual Cost"
              value={formatGBP(result.totalAnnualCost)}
              sublabel={`${formatGBP(result.totalWeeklyCost)} / week`}
              tone="primary"
            />
            <KpiTile
              label="Total Monthly Cost"
              value={formatGBP(result.totalMonthlyCost)}
              sublabel="Equalised ÷ 12 months"
            />
            <KpiTile
              label="True Cost Multiplier"
              value={`${formatNumber(result.costMultiplier, 2)}×`}
              sublabel={`+${formatPercent(result.onCostPercentage, 1)} employer on-costs`}
              tone="info"
            />
          </div>

          <BreakdownBar
            title="Total Employment Cost Breakdown"
            segments={[
              {
                label: 'Gross Salary',
                amount: result.grossAnnualSalary,
                displayValue: formatGBP(result.grossAnnualSalary),
                colorClass: 'bg-[#1E4E79]',
              },
              {
                label: 'Employer NI (15%)',
                amount: result.employerNi,
                displayValue: formatGBP(result.employerNi),
                colorClass: 'bg-[#0E6B52]',
              },
              {
                label: 'Employer Pension',
                amount: result.employerPension,
                displayValue: formatGBP(result.employerPension),
                colorClass: 'bg-[#D97706]',
              },
              {
                label: 'Other On-Costs',
                amount: result.annualOnCosts,
                displayValue: formatGBP(result.annualOnCosts),
                colorClass: 'bg-[#64748B]',
              },
            ]}
          />

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
            <strong className="font-semibold text-[var(--color-ink)]">
              Auto-enrolment status:
            </strong>{' '}
            {result.qualifiesForAutoEnrolment ? (
              <span>
                Salary meets or exceeds the £10,000/yr trigger — statutory workplace pension
                enrolment applies (employer contributes{' '}
                <strong className="tabular-nums">{formatGBP(result.employerPension)}/yr</strong> on{' '}
                <strong className="tabular-nums">{formatGBP(result.pensionableEarnings)}</strong>{' '}
                pensionable earnings).
              </span>
            ) : (
              <span>
                Salary is below the £10,000/yr automatic enrolment trigger (though eligible
                workers earning over £6,240 can opt in to receive employer contributions).
              </span>
            )}
          </div>

          <LedgerTable
            rows={[
              {
                label: 'Gross Annual Salary',
                value: formatGBP(result.grossAnnualSalary),
              },
              {
                label: `Employer National Insurance (Cat ${niCategory})`,
                detail: applyEmploymentAllowance
                  ? 'After Employment Allowance offset'
                  : '15% above category threshold',
                value: formatGBP(result.employerNi),
              },
              {
                label: `Employer Pension (${formatNumber(employerPensionRatePct, 1)}%)`,
                detail:
                  pensionBasis === 'qualifying-earnings'
                    ? `On qualifying earnings (${formatGBP(result.pensionableEarnings)})`
                    : 'On 100% of gross salary',
                value: formatGBP(result.employerPension),
              },
              {
                label: 'Optional Annual On-Costs',
                value: formatGBP(result.annualOnCosts),
                emphasis: 'subtle',
              },
              {
                label: 'Total Annual Cost to Employer',
                detail: `${formatGBP(result.totalMonthlyCost)}/mo · ${formatNumber(result.costMultiplier, 2)}× salary`,
                value: formatGBP(result.totalAnnualCost),
                emphasis: 'total',
              },
            ]}
          />
        </>
      }
      footerNote="Excludes variable statutory leave cover (such as Day-1 SSP) and one-off recruitment fees unless added to Optional Annual On-Costs."
    />
  );
}
