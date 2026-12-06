export interface PresetChipItem<T = unknown> {
  label: string;
  value: T;
  active?: boolean;
}

interface PresetChipsProps<T = unknown> {
  label?: string;
  presets: PresetChipItem<T>[];
  onSelect: (value: T) => void;
}

export function PresetChips<T = unknown>({
  label = 'Quick UK presets',
  presets,
  onSelect,
}: PresetChipsProps<T>) {
  return (
    <div className="space-y-1.5">
      {label && (
        <span className="block text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
          {label}
        </span>
      )}
      <div className="flex flex-wrap gap-1.5">
        {presets.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => onSelect(preset.value)}
            className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
              preset.active
                ? 'border-[var(--color-emerald-brand)] bg-[var(--color-emerald-soft)] text-[var(--color-emerald-brand)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-ink-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-ink)]'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  );
}
