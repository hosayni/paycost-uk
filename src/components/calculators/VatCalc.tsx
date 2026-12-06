import { useEffect, useMemo, useState } from 'react';
import { UK_RATES_2026 } from '../../data/ukRates2026';
import {
  calculateVat,
  calculateVatBatch,
  type VatBatchLineInput,
  type VatMode,
} from '../../lib/calculators/vat';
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

type VatView = 'single' | 'batch';

const DEFAULT_BATCH: VatBatchLineInput[] = [
  { id: 'v-1', description: 'Consulting Services', mode: 'add', amount: 1000, ratePct: 20 },
  { id: 'v-2', description: 'Commercial Energy', mode: 'add', amount: 200, ratePct: 5 },
  { id: 'v-3', description: 'Gross Expense Receipt', mode: 'remove', amount: 120, ratePct: 20 },
];

export function VatCalc() {
  const [view, setView] = useState<VatView>('single');
  const [mode, setMode] = useState<VatMode>('add');
  const [amount, setAmount] = useState<number>(1000);
  const [ratePct, setRatePct] = useState<number>(UK_RATES_2026.vat.standardRate * 100);
  const [batchLines, setBatchLines] = useState<VatBatchLineInput[]>(DEFAULT_BATCH);

  useEffect(() => {
    const q = readQueryParams();
    const qView = q.get('view');
    if (qView === 'single' || qView === 'batch') setView(qView);
    const qMode = q.get('mode');
    if (qMode === 'add' || qMode === 'remove') setMode(qMode);
    if (q.get('amt') !== null) setAmount(sanitizeNumber(q.get('amt'), { min: 0, fallback: 1000 }));
    if (q.get('rate') !== null) setRatePct(sanitizeNumber(q.get('rate'), { min: 0, max: 100, fallback: 20 }));
  }, []);

  const singleResult = useMemo(
    () => calculateVat({ mode, amount, ratePct }),
    [mode, amount, ratePct]
  );

  const batchSummary = useMemo(() => calculateVatBatch(batchLines), [batchLines]);

  const shareUrl = buildShareableUrl({
    view,
    mode: view === 'single' ? mode : undefined,
    amt: view === 'single' ? amount : undefined,
    rate: view === 'single' ? ratePct : undefined,
  });

  const summaryText =
    view === 'batch'
      ? `UK VAT Invoice Batch (${batchSummary.lines.length} items): Net ${formatGBP(batchSummary.totalNet)} + VAT ${formatGBP(batchSummary.totalVat)} = Gross ${formatGBP(batchSummary.totalGross)}.`
      : `UK VAT (${mode === 'add' ? 'Add' : 'Remove'} ${formatNumber(ratePct, 1)}%): Net ${formatGBP(singleResult.netAmount)}, VAT ${formatGBP(singleResult.vatAmount)}, Gross ${formatGBP(singleResult.grossAmount)}.`;

  function handleExportCsv() {
    if (typeof window === 'undefined') return;
    const header = 'Item,Mode,VAT Rate %,Net (£),VAT (£),Gross (£)';
    const rows = batchSummary.lines.map(
      (l) =>
        `"${l.description.replace(/"/g, '""')}",${l.mode},${l.ratePct},${l.netAmount.toFixed(2)},${l.vatAmount.toFixed(2)},${l.grossAmount.toFixed(2)}`
    );
    const fixedTotals = `"TOTAL",,,${batchSummary.totalNet.toFixed(2)},${batchSummary.totalVat.toFixed(2)},${batchSummary.totalGross.toFixed(2)}`;
    const blob = new Blob([[header, ...rows, fixedTotals].join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'uk-vat-invoice-batch-2026-27.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <CalcShell
      inputsTitle="VAT Mode & Rate (UK 2026/27)"
      resultsTitle={view === 'batch' ? 'Invoice Batch VAT Summary' : 'Net, VAT & Gross Breakdown'}
      actions={
        <ActionToolbar
          summaryText={summaryText}
          shareUrl={shareUrl}
          onExportCsv={view === 'batch' ? handleExportCsv : undefined}
        />
      }
      inputs={
        <>
          <div className="space-y-1.5">
            <span className="block text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
              Calculator View
            </span>
            <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--color-surface-subtle)] p-1">
              <button
                type="button"
                onClick={() => setView('single')}
                className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  view === 'single'
                    ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                Single Amount
              </button>
              <button
                type="button"
                onClick={() => setView('batch')}
                className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  view === 'batch'
                    ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                    : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                }`}
              >
                Invoice Batch (CSV)
              </button>
            </div>
          </div>

          {view === 'single' ? (
            <>
              <PresetChips
                presets={[
                  {
                    label: 'Add 20% to £1,000',
                    value: { m: 'add' as const, amt: 1000, r: 20 },
                    active: mode === 'add' && amount === 1000 && ratePct === 20,
                  },
                  {
                    label: 'Remove 20% from £120',
                    value: { m: 'remove' as const, amt: 120, r: 20 },
                    active: mode === 'remove' && amount === 120 && ratePct === 20,
                  },
                  {
                    label: '5% Reduced on £500',
                    value: { m: 'add' as const, amt: 500, r: 5 },
                    active: mode === 'add' && amount === 500 && ratePct === 5,
                  },
                  {
                    label: '£90k Threshold Check',
                    value: { m: 'add' as const, amt: 90000, r: 20 },
                    active: amount === 90000,
                  },
                ]}
                onSelect={(p) => {
                  setMode(p.m);
                  setAmount(p.amt);
                  setRatePct(p.r);
                }}
              />

              <div className="space-y-1.5">
                <span className="block text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
                  Operation
                </span>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[var(--color-surface-subtle)] p-1">
                  <button
                    type="button"
                    onClick={() => setMode('add')}
                    className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      mode === 'add'
                        ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                        : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    Add VAT (Net &rarr; Gross)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('remove')}
                    className={`cursor-pointer rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                      mode === 'remove'
                        ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                        : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    Remove VAT (Gross &rarr; Net)
                  </button>
                </div>
              </div>

              <CurrencyInput
                label={mode === 'add' ? 'Net Amount (Excl. VAT)' : 'Gross Amount (Incl. VAT)'}
                value={amount}
                step={50}
                suffix={mode === 'add' ? 'excl. VAT' : 'incl. VAT'}
                onChange={setAmount}
              />

              <div className="space-y-2">
                <span className="block text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
                  UK VAT Rate
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: '20% Standard', val: 20 },
                    { label: '5% Reduced', val: 5 },
                    { label: '0% Zero', val: 0 },
                  ].map((r) => (
                    <button
                      key={r.val}
                      type="button"
                      onClick={() => setRatePct(r.val)}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                        ratePct === r.val
                          ? 'border-[var(--color-emerald-brand)] bg-[var(--color-emerald-soft)] text-[var(--color-emerald-brand)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-ink-secondary)]'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
                <NumberInput
                  label="Custom VAT Rate (%)"
                  value={ratePct}
                  min={0}
                  max={100}
                  step={0.5}
                  suffix="%"
                  onChange={setRatePct}
                />
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--color-ink-secondary)]">
                  Invoice line items ({batchLines.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setBatchLines((prev) => [
                      ...prev,
                      {
                        id: `v-${Date.now()}`,
                        description: `Line Item ${prev.length + 1}`,
                        mode: 'add',
                        amount: 250,
                        ratePct: 20,
                      },
                    ])
                  }
                  className="cursor-pointer rounded-lg border border-[var(--color-emerald-border)] bg-[var(--color-emerald-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-emerald-brand)]"
                >
                  + Add line
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                Edit descriptions, amounts, and VAT rates in the batch table on the right, then
                download a formatted CSV summary.
              </p>
            </div>
          )}
        </>
      }
      results={
        view === 'batch' ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <KpiTile
                label="Total Net (Excl. VAT)"
                value={formatGBP(batchSummary.totalNet)}
                sublabel={`${batchSummary.lines.length} invoice items`}
              />
              <KpiTile
                label="Total VAT"
                value={formatGBP(batchSummary.totalVat)}
                sublabel="Mixed rate invoice total"
                tone="info"
              />
              <KpiTile
                label="Total Gross (Incl. VAT)"
                value={formatGBP(batchSummary.totalGross)}
                sublabel="Total payable"
                tone="primary"
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs uppercase tracking-wide text-[var(--color-ink-muted)]">
                    <th className="px-3 py-2.5 font-semibold">Item</th>
                    <th className="px-3 py-2.5 font-semibold">Mode</th>
                    <th className="px-3 py-2.5 font-semibold">Amount</th>
                    <th className="px-3 py-2.5 font-semibold">Rate %</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Net</th>
                    <th className="px-3 py-2.5 text-right font-semibold">VAT</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Gross</th>
                    <th className="no-print px-2 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {batchSummary.lines.map((line, idx) => {
                    const src = batchLines[idx];
                    return (
                      <tr key={line.id} className="border-b border-[var(--color-border)] last:border-b-0">
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            aria-label={`Line ${idx + 1} description`}
                            value={src.description}
                            onChange={(e) =>
                              setBatchLines((prev) =>
                                prev.map((r) =>
                                  r.id === line.id ? { ...r, description: e.target.value } : r
                                )
                              )
                            }
                            className="w-28 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs font-medium"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <select
                            aria-label={`Line ${idx + 1} mode`}
                            value={src.mode}
                            onChange={(e) =>
                              setBatchLines((prev) =>
                                prev.map((r) =>
                                  r.id === line.id ? { ...r, mode: e.target.value as VatMode } : r
                                )
                              )
                            }
                            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-1 text-xs"
                          >
                            <option value="add">Add</option>
                            <option value="remove">Remove</option>
                          </select>
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            step={10}
                            aria-label={`Line ${idx + 1} amount`}
                            value={src.amount}
                            onChange={(e) => {
                              const val = Math.max(0, Number(e.target.value) || 0);
                              setBatchLines((prev) =>
                                prev.map((r) => (r.id === line.id ? { ...r, amount: val } : r))
                              );
                            }}
                            className="tabular-nums w-20 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs font-medium"
                          />
                        </td>
                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={0}
                            max={100}
                            step={1}
                            aria-label={`Line ${idx + 1} rate`}
                            value={src.ratePct}
                            onChange={(e) => {
                              const val = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                              setBatchLines((prev) =>
                                prev.map((r) => (r.id === line.id ? { ...r, ratePct: val } : r))
                              );
                            }}
                            className="tabular-nums w-14 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs font-medium"
                          />
                        </td>
                        <td className="tabular-nums whitespace-nowrap px-3 py-2 text-right font-medium">
                          {formatGBP(line.netAmount)}
                        </td>
                        <td className="tabular-nums whitespace-nowrap px-3 py-2 text-right text-[var(--color-ink-secondary)]">
                          {formatGBP(line.vatAmount)}
                        </td>
                        <td className="tabular-nums whitespace-nowrap px-3 py-2 text-right font-bold text-[var(--color-emerald-brand)]">
                          {formatGBP(line.grossAmount)}
                        </td>
                        <td className="no-print px-2 py-2 text-right">
                          {batchLines.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setBatchLines((prev) => prev.filter((r) => r.id !== line.id))
                              }
                              className="cursor-pointer text-xs text-[var(--color-danger-brand)] hover:underline"
                            >
                              &times;
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <KpiTile
                label="Net Amount (Excl. VAT)"
                value={formatGBP(singleResult.netAmount)}
                sublabel={mode === 'remove' ? 'Extracted from gross' : 'Base price'}
                tone={mode === 'remove' ? 'primary' : 'default'}
              />
              <KpiTile
                label={`VAT Amount (${formatNumber(singleResult.ratePct, 1)}%)`}
                value={formatGBP(singleResult.vatAmount)}
                sublabel={mode === 'add' ? 'Added to net' : 'Included in gross'}
                tone="info"
              />
              <KpiTile
                label="Gross Total (Incl. VAT)"
                value={formatGBP(singleResult.grossAmount)}
                sublabel="Final invoice total"
                tone={mode === 'add' ? 'primary' : 'default'}
              />
            </div>

            <BreakdownBar
              title="Gross Invoice Composition: Net vs VAT"
              segments={[
                {
                  label: 'Net Price',
                  amount: singleResult.netAmount,
                  displayValue: formatGBP(singleResult.netAmount),
                  colorClass: 'bg-[#0E6B52]',
                },
                {
                  label: `UK VAT (${formatNumber(singleResult.ratePct, 1)}%)`,
                  amount: singleResult.vatAmount,
                  displayValue: formatGBP(singleResult.vatAmount),
                  colorClass: 'bg-[#1E4E79]',
                },
              ]}
            />

            <div
              className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                singleResult.exceedsRegistrationThreshold
                  ? 'border-amber-300 bg-[var(--color-amber-soft)] text-[var(--color-amber-brand)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-ink-secondary)]'
              }`}
            >
              <strong className="font-semibold">
                £{UK_RATES_2026.vat.registrationThreshold.toLocaleString('en-GB')} UK VAT Threshold:
              </strong>{' '}
              {singleResult.exceedsRegistrationThreshold
                ? `This net amount meets or exceeds the £${UK_RATES_2026.vat.registrationThreshold.toLocaleString('en-GB')} rolling 12-month mandatory UK VAT registration threshold (deregistration threshold £${UK_RATES_2026.vat.deregistrationThreshold.toLocaleString('en-GB')}).`
                : `Mandatory UK VAT registration applies when rolling 12-month taxable turnover exceeds £${UK_RATES_2026.vat.registrationThreshold.toLocaleString('en-GB')} (deregistration £${UK_RATES_2026.vat.deregistrationThreshold.toLocaleString('en-GB')}).`}
            </div>

            <LedgerTable
              rows={[
                {
                  label: 'Net Price (Excl. VAT)',
                  value: formatGBP(singleResult.netAmount),
                },
                {
                  label: `VAT Portion (${formatNumber(singleResult.ratePct, 1)}%)`,
                  detail:
                    mode === 'remove'
                      ? `Gross ÷ ${(1 + singleResult.ratePct / 100).toFixed(2)} = Net`
                      : `Net × ${(singleResult.ratePct / 100).toFixed(2)}`,
                  value: formatGBP(singleResult.vatAmount),
                },
                {
                  label: 'Gross Total (Incl. VAT)',
                  value: formatGBP(singleResult.grossAmount),
                  emphasis: 'total',
                },
              ]}
            />
          </>
        )
      }
      footerNote="UK standard VAT is 20%, reduced rate (e.g. domestic fuel) is 5%, and zero-rated supplies (most food, children's clothing, books) are 0%."
    />
  );
}
