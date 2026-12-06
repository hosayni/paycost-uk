export type KpiTone = 'primary' | 'default' | 'info' | 'warning' | 'danger';

interface KpiTileProps {
  label: string;
  value: string;
  sublabel?: string;
  tone?: KpiTone;
}

const TONE_CLASSES: Record<KpiTone, string> = {
  primary:
    'border-[var(--color-emerald-border)] bg-[var(--color-emerald-soft)] text-[var(--color-emerald-brand)]',
  default:
    'border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-ink)]',
  info: 'border-sky-200 bg-[var(--color-info-soft)] text-[var(--color-info-brand)]',
  warning: 'border-amber-300 bg-[var(--color-amber-soft)] text-[var(--color-amber-brand)]',
  danger: 'border-red-300 bg-[var(--color-danger-soft)] text-[var(--color-danger-brand)]',
};

export function KpiTile({ label, value, sublabel, tone = 'default' }: KpiTileProps) {
  return (
    <div className={`rounded-xl border p-3.5 ${TONE_CLASSES[tone]}`}>
      <div className="text-xs font-medium text-[var(--color-ink-secondary)]">{label}</div>
      <div className="tabular-nums mt-1 text-xl font-bold tracking-tight sm:text-2xl">{value}</div>
      {sublabel && (
        <div className="mt-0.5 text-xs text-[var(--color-ink-muted)]">{sublabel}</div>
      )}
    </div>
  );
}
