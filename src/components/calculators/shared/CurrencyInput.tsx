import { useId } from 'react';

interface CurrencyInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  hint?: string;
  id?: string;
}

export function CurrencyInput({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 100,
  suffix,
  hint,
  id,
}: CurrencyInputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-[var(--color-ink)]"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 text-sm font-semibold text-[var(--color-ink-muted)]"
        >
          £
        </span>
        <input
          id={inputId}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          value={Number.isFinite(value) ? value : 0}
          onChange={(e) => {
            const parsed = e.target.value === '' ? 0 : Number(e.target.value);
            onChange(Number.isFinite(parsed) ? parsed : 0);
          }}
          className={`tabular-nums w-full rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] py-2.5 pl-8 text-base font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-ink-muted)] focus:border-[var(--color-emerald-brand)] ${
            suffix ? 'pr-20' : 'pr-3.5'
          }`}
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3.5 text-xs font-medium text-[var(--color-ink-muted)]">
            {suffix}
          </span>
        )}
      </div>
      {hint && <p className="text-xs text-[var(--color-ink-muted)]">{hint}</p>}
    </div>
  );
}
