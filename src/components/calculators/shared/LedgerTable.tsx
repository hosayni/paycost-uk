export interface LedgerRowItem {
  label: string;
  detail?: string;
  value: string;
  emphasis?: 'normal' | 'subtle' | 'total';
}

interface LedgerTableProps {
  title?: string;
  rows: LedgerRowItem[];
}

export function LedgerTable({ title = "How it's worked out", rows }: LedgerTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
      <div className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-secondary)]">
        {title}
      </div>
      <table className="w-full border-collapse text-sm">
        <tbody>
          {rows.map((row, idx) => {
            const isTotal = row.emphasis === 'total';
            const isSubtle = row.emphasis === 'subtle';
            return (
              <tr
                key={`${row.label}-${idx}`}
                className={`border-b border-[var(--color-border)] last:border-b-0 ${
                  isTotal
                    ? 'bg-[var(--color-emerald-soft)] font-semibold text-[var(--color-ink)]'
                    : isSubtle
                      ? 'bg-[var(--color-surface-subtle)]/50 text-[var(--color-ink-secondary)]'
                      : 'bg-[var(--color-surface)] text-[var(--color-ink)]'
                }`}
              >
                <td className="px-4 py-2.5">
                  <div>{row.label}</div>
                  {row.detail && (
                    <div className="text-xs font-normal text-[var(--color-ink-muted)]">
                      {row.detail}
                    </div>
                  )}
                </td>
                <td
                  className={`tabular-nums whitespace-nowrap px-4 py-2.5 text-right ${
                    isTotal ? 'text-base font-bold text-[var(--color-emerald-brand)]' : 'font-medium'
                  }`}
                >
                  {row.value}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
