export interface BreakdownSegment {
  label: string;
  amount: number;
  displayValue: string;
  colorClass: string; // e.g. 'bg-[#0E6B52]', 'bg-[#1E4E79]', 'bg-[#D97706]'
}

interface BreakdownBarProps {
  title?: string;
  segments: BreakdownSegment[];
}

export function BreakdownBar({ title = 'Breakdown', segments }: BreakdownBarProps) {
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.amount), 0);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
        <span>{title}</span>
        <span>100%</span>
      </div>

      <div
        className="flex h-3.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-subtle)]"
        role="img"
        aria-label={title}
      >
        {segments.map((seg) => {
          const pct = total > 0 ? (Math.max(0, seg.amount) / total) * 100 : 0;
          if (pct <= 0) return null;
          return (
            <div
              key={seg.label}
              style={{ width: `${pct}%` }}
              className={`${seg.colorClass} h-full transition-all duration-300`}
              title={`${seg.label}: ${seg.displayValue} (${pct.toFixed(1)}%)`}
            />
          );
        })}
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs">
        {segments.map((seg) => {
          const pct = total > 0 ? (Math.max(0, seg.amount) / total) * 100 : 0;
          return (
            <div key={seg.label} className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-full ${seg.colorClass}`} />
              <span className="text-[var(--color-ink-secondary)]">{seg.label}:</span>
              <span className="tabular-nums font-semibold text-[var(--color-ink)]">
                {seg.displayValue}
              </span>
              <span className="tabular-nums text-[var(--color-ink-muted)]">
                ({pct.toFixed(1)}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
