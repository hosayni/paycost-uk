import type { ReactNode } from 'react';

interface CalcShellProps {
  inputsTitle?: string;
  resultsTitle?: string;
  inputs: ReactNode;
  results: ReactNode;
  actions?: ReactNode;
  footerNote?: ReactNode;
}

/**
 * Split-pane calculator shell:
 * - Left pane: grouped inputs & 1-click UK preset chips (hidden when printing)
 * - Right pane: sticky live results card with KPIs, breakdown bar, and accounting ledger
 */
export function CalcShell({
  inputsTitle = 'Calculation Inputs',
  resultsTitle = 'Live 2026/27 Results',
  inputs,
  results,
  actions,
  footerNote,
}: CalcShellProps) {
  return (
    <section
      aria-label="Interactive calculator"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
    >
      <div className="no-print rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs sm:p-6 lg:col-span-5">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--color-border)] pb-3">
          <h2 className="text-base font-semibold text-[var(--color-ink)]">{inputsTitle}</h2>
          <span className="rounded-full bg-[var(--color-surface-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-ink-secondary)]">
            Instant update
          </span>
        </div>
        <div className="space-y-4">{inputs}</div>
      </div>

      <div className="print-only-card rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-xs sm:p-6 lg:sticky lg:top-20 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
          <h2 className="text-base font-semibold text-[var(--color-ink)]">{resultsTitle}</h2>
          {actions && <div className="no-print">{actions}</div>}
        </div>
        <div className="space-y-5">{results}</div>
        {footerNote && (
          <div className="mt-5 border-t border-[var(--color-border)] pt-3 text-xs leading-relaxed text-[var(--color-ink-muted)]">
            {footerNote}
          </div>
        )}
      </div>
    </section>
  );
}
