import { useEffect, useMemo, useState } from 'react';
import { UK_RATES_2026 } from '../../data/ukRates2026';
import { calculateCorpTax } from '../../lib/calculators/corpTax';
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
  NumberInput,
  PresetChips,
} from './shared';

export function CorpTaxCalc() {
  const [taxableProfit, setTaxableProfit] = useState<number>(100000);
  const [associatedCompanies, setAssociatedCompanies] = useState<number>(0);
  const [accountingPeriodDays, setAccountingPeriodDays] = useState<number>(365);
  const [exemptDistributions, setExemptDistributions] = useState<number>(0);

  useEffect(() => {
    const q = readQueryParams();
    if (q.get('profit') !== null) {
      setTaxableProfit(sanitizeNumber(q.get('profit'), { min: 0, fallback: 100000 }));
    }
    if (q.get('assoc') !== null) {
      setAssociatedCompanies(sanitizeNumber(q.get('assoc'), { min: 0, max: 100, fallback: 0 }));
    }
    if (q.get('days') !== null) {
      setAccountingPeriodDays(sanitizeNumber(q.get('days'), { min: 1, max: 365, fallback: 365 }));
    }
    if (q.get('dist') !== null) {
      setExemptDistributions(sanitizeNumber(q.get('dist'), { min: 0, fallback: 0 }));
    }
  }, []);

  const result = useMemo(
    () =>
      calculateCorpTax({
        taxableProfit,
        associatedCompanies,
        accountingPeriodDays,
        exemptDistributions,
      }),
    [taxableProfit, associatedCompanies, accountingPeriodDays, exemptDistributions]
  );

  const retainedProfit = Math.max(0, result.taxableProfit - result.corporationTaxDue);
  const shareUrl = buildShareableUrl({
    profit: taxableProfit,
    assoc: associatedCompanies,
    days: accountingPeriodDays !== 365 ? accountingPeriodDays : undefined,
    dist: exemptDistributions > 0 ? exemptDistributions : undefined,
  });

  const summaryText = `FY 2026/27 UK Corporation Tax on ${formatGBP(result.taxableProfit)} profit (${associatedCompanies} assoc co): ${formatGBP(result.corporationTaxDue)} due (Marginal Relief ${formatGBP(result.marginalRelief)}, Effective ${formatPercent(result.effectiveTaxRate, 2)}).`;

  const bands = [
    {
      key: 'small-profits',
      title: '19% Small Profits',
      range: `<= ${formatGBP(result.lowerLimit)}`,
    },
    {
      key: 'marginal-relief',
      title: '26.5% Marginal Zone',
      range: `${formatGBP(result.lowerLimit)} – ${formatGBP(result.upperLimit)}`,
    },
    {
      key: 'main-rate',
      title: '25% Main Rate',
      range: `>= ${formatGBP(result.upperLimit)}`,
    },
  ] as const;

  return (
    <CalcShell
      inputsTitle="Company Profit & Limits (FY 2026/27)"
      resultsTitle="Corporation Tax & Marginal Relief"
      actions={<ActionToolbar summaryText={summaryText} shareUrl={shareUrl} />}
      inputs={
        <>
          <PresetChips
            presets={[
              {
                label: '£40k Small (19%)',
                value: { profit: 40000, assoc: 0 },
                active: taxableProfit === 40000 && associatedCompanies === 0,
              },
              {
                label: '£100k Marginal (£22,750)',
                value: { profit: 100000, assoc: 0 },
                active: taxableProfit === 100000 && associatedCompanies === 0,
              },
              {
                label: '£250k Main (25%)',
                value: { profit: 250000, assoc: 0 },
                active: taxableProfit === 250000 && associatedCompanies === 0,
              },
              {
                label: '£100k + 1 Assoc Co',
                value: { profit: 100000, assoc: 1 },
                active: taxableProfit === 100000 && associatedCompanies === 1,
              },
            ]}
            onSelect={(p) => {
              setTaxableProfit(p.profit);
              setAssociatedCompanies(p.assoc);
              setAccountingPeriodDays(365);
              setExemptDistributions(0);
            }}
          />

          <CurrencyInput
            label="Taxable Profit (TTP)"
            value={taxableProfit}
            step={1000}
            suffix="per period"
            onChange={setTaxableProfit}
          />

          <div className="grid grid-cols-2 gap-3">
            <NumberInput
              label="Associated Companies"
              value={associatedCompanies}
              min={0}
              max={50}
              step={1}
              hint="Divides £50k & £250k limits by (1 + N)"
              onChange={(v) => setAssociatedCompanies(Math.round(v))}
            />
            <NumberInput
              label="Accounting Period (Days)"
              value={accountingPeriodDays}
              min={1}
              max={365}
              step={1}
              suffix="days"
              hint="Pro-rates limits if <365 days"
              onChange={(v) => setAccountingPeriodDays(Math.round(v))}
            />
          </div>

          <CurrencyInput
            label="Exempt ABGH Distributions Received"
            value={exemptDistributions}
            step={500}
            suffix="optional"
            hint="Non-group dividends received; added to TTP to form Augmented Profits."
            onChange={setExemptDistributions}
          />
        </>
      }
      results={
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KpiTile
              label="Corporation Tax Due"
              value={formatGBP(result.corporationTaxDue)}
              sublabel={`Post-tax profit: ${formatGBP(retainedProfit)}`}
              tone="primary"
            />
            <KpiTile
              label="Marginal Relief Saved"
              value={formatGBP(result.marginalRelief)}
              sublabel="3/200 statutory fraction"
              tone="info"
            />
            <KpiTile
              label="Effective Tax Rate"
              value={formatPercent(result.effectiveTaxRate, 2)}
              sublabel={`Next £1 marginal rate: ${formatPercent(result.marginalRateNextPound, 1)}`}
            />
          </div>

          {/* 3-Zone Band Meter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
              <span>FY 2026/27 Corporation Tax Band Position</span>
              <span className="font-semibold text-[var(--color-ink)]">
                Augmented Profits: {formatGBP(result.augmentedProfits)}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {bands.map((b) => {
                const active = result.band === b.key;
                return (
                  <div
                    key={b.key}
                    className={`rounded-xl border p-2.5 text-center transition-all ${
                      active
                        ? 'border-[var(--color-emerald-brand)] bg-[var(--color-emerald-soft)] ring-2 ring-[var(--color-emerald-brand)]/20'
                        : 'border-[var(--color-border)] bg-[var(--color-surface-subtle)]/50 opacity-75'
                    }`}
                  >
                    <div className="text-xs font-bold text-[var(--color-ink)]">{b.title}</div>
                    <div className="tabular-nums mt-0.5 text-[11px] text-[var(--color-ink-secondary)]">
                      {b.range}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <BreakdownBar
            title="Profit Allocation: Post-Tax Profit vs Corporation Tax"
            segments={[
              {
                label: 'Post-Tax Retained Profit',
                amount: retainedProfit,
                displayValue: formatGBP(retainedProfit),
                colorClass: 'bg-[#0E6B52]',
              },
              {
                label: 'Corporation Tax Due',
                amount: result.corporationTaxDue,
                displayValue: formatGBP(result.corporationTaxDue),
                colorClass: 'bg-[#1E4E79]',
              },
            ]}
          />

          <LedgerTable
            rows={[
              {
                label: 'Taxable Profit (TTP)',
                value: formatGBP(result.taxableProfit),
              },
              {
                label: 'Adjusted Lower / Upper Limits',
                detail: `Divided by ${1 + result.associatedCompanies} company & ${result.accountingPeriodDays}/365 days`,
                value: `${formatGBP(result.lowerLimit)} – ${formatGBP(result.upperLimit)}`,
                emphasis: 'subtle',
              },
              {
                label:
                  result.band === 'small-profits'
                    ? `Small Profits Tax (${formatPercent(UK_RATES_2026.corporationTax.smallProfitsRate, 0)})`
                    : `Gross Tax at Main Rate (${formatPercent(UK_RATES_2026.corporationTax.mainRate, 0)})`,
                value: formatGBP(result.grossTaxAtMainRate),
              },
              {
                label: 'Less: Marginal Relief (3/200)',
                value: `-${formatGBP(result.marginalRelief)}`,
                emphasis: 'subtle',
              },
              {
                label: 'Net Corporation Tax Payable',
                detail: `Effective rate ${formatPercent(result.effectiveTaxRate, 2)}`,
                value: formatGBP(result.corporationTaxDue),
                emphasis: 'total',
              },
            ]}
          />
        </>
      }
      footerNote="Close investment-holding companies do not qualify for the 19% Small Profits Rate or Marginal Relief and pay the 25% main rate on all taxable profits."
    />
  );
}
