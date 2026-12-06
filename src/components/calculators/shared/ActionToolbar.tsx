import { useState } from 'react';

interface ActionToolbarProps {
  summaryText: string;
  shareUrl?: string;
  onExportCsv?: () => void;
  csvLabel?: string;
}

export function ActionToolbar({
  summaryText,
  shareUrl,
  onExportCsv,
  csvLabel = 'Export CSV',
}: ActionToolbarProps) {
  const [copiedType, setCopiedType] = useState<'summary' | 'link' | null>(null);

  async function copyText(text: string, type: 'summary' | 'link') {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopiedType(type);
        window.setTimeout(() => setCopiedType(null), 2000);
      }
    } catch {
      // Clipboard blocked in restricted contexts; fail silently
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => copyText(summaryText, 'summary')}
        className="cursor-pointer rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-emerald-brand)] hover:text-[var(--color-emerald-brand)]"
      >
        {copiedType === 'summary' ? 'Copied summary!' : 'Copy summary'}
      </button>

      <button
        type="button"
        onClick={() =>
          copyText(shareUrl ?? (typeof window !== 'undefined' ? window.location.href : ''), 'link')
        }
        className="cursor-pointer rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-emerald-brand)] hover:text-[var(--color-emerald-brand)]"
      >
        {copiedType === 'link' ? 'Copied link!' : 'Copy link'}
      </button>

      {onExportCsv && (
        <button
          type="button"
          onClick={onExportCsv}
          className="cursor-pointer rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-emerald-brand)] hover:text-[var(--color-emerald-brand)]"
        >
          {csvLabel}
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          if (typeof window !== 'undefined') window.print();
        }}
        className="cursor-pointer rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--color-ink-secondary)] transition-colors hover:border-[var(--color-emerald-brand)] hover:text-[var(--color-emerald-brand)]"
      >
        Print / PDF
      </button>
    </div>
  );
}
