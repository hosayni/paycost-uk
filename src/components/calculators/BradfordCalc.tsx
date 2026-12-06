import { useEffect, useMemo, useState } from 'react';
import {
  calculateBradford,
  DEFAULT_BRADFORD_THRESHOLDS,
  type BradfordEpisode,
  type BradfordThresholds,
} from '../../lib/calculators/bradford';
import { buildShareableUrl, formatNumber, readQueryParams, sanitizeNumber } from '../../lib/formatters';
import {
  ActionToolbar,
  CalcShell,
  KpiTile,
  LedgerTable,
  NumberInput,
  PresetChips,
  type KpiTone,
} from './shared';

type BradfordMode = 'single-quick' | 'single-episodes' | 'team';

interface TeamRow {
  id: string;
  name: string;
  spells: number;
  days: number;
}

const DEFAULT_EPISODES: BradfordEpisode[] = [
  { id: 'ep-1', days: 2, excludedEqualityAct: false },
  { id: 'ep-2', days: 1, excludedEqualityAct: false },
  { id: 'ep-3', days: 3, excludedEqualityAct: false },
  { id: 'ep-4', days: 4, excludedEqualityAct: true },
];

const DEFAULT_TEAM: TeamRow[] = [
  { id: 't-1', name: 'Employee A', spells: 2, days: 4 },
  { id: 't-2', name: 'Employee B', spells: 4, days: 10 },
  { id: 't-3', name: 'Employee C', spells: 1, days: 15 },
];

const BAND_TONE_TO_KPI: Record<string, KpiTone> = {
  emerald: 'primary',
  info: 'info',
  amber: 'warning',
  danger: 'danger',
};

const BAND_BADGE_CLASSES: Record<string, string> = {
  emerald: 'border-[var(--color-emerald-border)] bg-[var(--color-emerald-soft)] text-[var(--color-emerald-brand)]',
  info: 'border-sky-200 bg-[var(--color-info-soft)] text-[var(--color-info-brand)]',
  amber: 'border-amber-300 bg-[var(--color-amber-soft)] text-[var(--color-amber-brand)]',
  danger: 'border-red-300 bg-[var(--color-danger-soft)] text-[var(--color-danger-brand)]',
};

export function BradfordCalc() {
  const [mode, setMode] = useState<BradfordMode>('single-quick');
  const [spells, setSpells] = useState<number>(3);
  const [days, setDays] = useState<number>(6);
  const [episodes, setEpisodes] = useState<BradfordEpisode[]>(DEFAULT_EPISODES);
  const [teamRows, setTeamRows] = useState<TeamRow[]>(DEFAULT_TEAM);
  const [showThresholds, setShowThresholds] = useState<boolean>(false);
  const [thresholds, setThresholds] = useState<BradfordThresholds>(DEFAULT_BRADFORD_THRESHOLDS);

  useEffect(() => {
    const q = readQueryParams();
    const qMode = q.get('mode');
    if (qMode === 'single-quick' || qMode === 'single-episodes' || qMode === 'team') {
      setMode(qMode);
    }
    const qSpells = q.get('s');
    const qDays = q.get('d');
    if (qSpells !== null) setSpells(sanitizeNumber(qSpells, { min: 0, max: 365, fallback: 3 }));
    if (qDays !== null) setDays(sanitizeNumber(qDays, { min: 0, max: 365, fallback: 6 }));
  }, []);

  const singleResult = useMemo(
    () =>
      calculateBradford(
        mode === 'single-episodes'
          ? { episodes, thresholds }
          : { spells, days, thresholds }
      ),
    [mode, episodes, spells, days, thresholds]
  );

  const teamComputed = useMemo(
    () =>
      teamRows.map((row) => ({
        ...row,
        result: calculateBradford({ spells: row.spells, days: row.days, thresholds }),
      })),
    [teamRows, thresholds]
  );

  const teamStats = useMemo(() => {
    const count = teamComputed.length;
    const totalScore = teamComputed.reduce((sum, r) => sum + r.result.score, 0);
    const avgScore = count > 0 ? Math.round(totalScore / count) : 0;
    const flaggedCount = teamComputed.filter((r) => r.result.score >= thresholds.informal).length;
    const highest = teamComputed.reduce((max, r) => Math.max(max, r.result.score), 0);
    return { count, avgScore, flaggedCount, highest };
  }, [teamComputed, thresholds.informal]);

  const tiers = useMemo(
    () => [
      { key: 'low', label: 'Acceptable', range: `0–${thresholds.informal - 1}`, bg: 'bg-[#0E6B52]' },
      { key: 'informal', label: 'Informal', range: `${thresholds.informal}–${thresholds.writtenWarning - 1}`, bg: 'bg-[#1E4E79]' },
      { key: 'written', label: 'Stage 1', range: `${thresholds.writtenWarning}–${thresholds.finalWarning - 1}`, bg: 'bg-[#D97706]' },
      { key: 'final', label: 'Stage 2', range: `${thresholds.finalWarning}–${thresholds.dismissalReview - 1}`, bg: 'bg-[#EA580C]' },
      { key: 'dismissal', label: 'Stage 3', range: `${thresholds.dismissalReview}+`, bg: 'bg-[#B91C1C]' },
    ],
    [thresholds]
  );

  const shareUrl = buildShareableUrl({
    mode,
    s: mode === 'single-quick' ? spells : undefined,
    d: mode === 'single-quick' ? days : undefined,
  });

  const summaryText =
    mode === 'team'
      ? `Bradford Factor Team Summary (${teamStats.count} staff): Avg ${teamStats.avgScore}, Highest ${teamStats.highest}, Triggered ${teamStats.flaggedCount}.`
      : `Bradford Factor Score: ${singleResult.score} (${singleResult.spells} spells × ${singleResult.days} days) — ${singleResult.band.label}.`;

  function handleExportCsv() {
    if (typeof window === 'undefined') return;
    const header = 'Employee,Spells,Days,Bradford Score,Trigger Band';
    const lines = teamComputed.map(
      (r) =>
        `"${r.name.replace(/"/g, '""')}",${r.spells},${r.days},${r.result.score},"${r.result.band.label}"`
    );
    const blob = new Blob([[header, ...lines].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bradford-factor-team-2026-27.csv';
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <CalcShell
      inputsTitle="Absence Inputs & Mode"
      resultsTitle={mode === 'team' ? 'Team Bradford Overview' : 'Bradford Factor Score'}
      actions={
        <ActionToolbar
          summaryText={summaryText}
          shareUrl={shareUrl}
          onExportCsv={mode === 'team' ? handleExportCsv : undefined}
        />
      }
      inputs={
        <>
          <div className="space-y-1.5">
            <span className="block text-xs font-medium uppercase tracking-wide text-[var(--color-ink-muted)]">
              Calculator Mode
            </span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[var(--color-surface-subtle)] p-1">
              {(
                [
                  { id: 'single-quick', label: 'Quick S & D' },
                  { id: 'single-episodes', label: 'Episode Log' },
                  { id: 'team', label: 'Team Table' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`cursor-pointer rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
                    mode === item.id
                      ? 'bg-[var(--color-surface)] text-[var(--color-emerald-brand)] shadow-xs'
                      : 'text-[var(--color-ink-secondary)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {mode === 'single-quick' && (
            <>
              <PresetChips
                presets={[
                  { label: '2 spells · 4d (16)', value: { s: 2, d: 4 }, active: spells === 2 && days === 4 },
                  { label: '3 spells · 6d (54)', value: { s: 3, d: 6 }, active: spells === 3 && days === 6 },
                  { label: '4 spells · 10d (160)', value: { s: 4, d: 10 }, active: spells === 4 && days === 10 },
                  { label: '1 spell · 20d (20)', value: { s: 1, d: 20 }, active: spells === 1 && days === 20 },
                ]}
                onSelect={(val) => {
                  setSpells(val.s);
                  setDays(val.d);
                }}
              />
              <NumberInput
                label="Absence Spells (S) in 52 weeks"
                value={spells}
                min={0}
                max={365}
                step={1}
                suffix="spells"
                hint="Separate occasions of sickness absence over a rolling 52-week period."
                onChange={(v) => setSpells(Math.round(v))}
              />
              <NumberInput
                label="Total Days Absent (D)"
                value={days}
                min={0}
                max={365}
                step={0.5}
                suffix="days"
                hint="Cumulative working days missed across all countable spells."
                onChange={setDays}
              />
            </>
          )}

          {mode === 'single-episodes' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--color-ink-secondary)]">
                  Absence episodes ({episodes.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEpisodes((prev) => [
                      ...prev,
                      { id: `ep-${Date.now()}`, days: 2, excludedEqualityAct: false },
                    ])
                  }
                  className="cursor-pointer rounded-lg border border-[var(--color-emerald-border)] bg-[var(--color-emerald-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-emerald-brand)]"
                >
                  + Add episode
                </button>
              </div>
              <div className="space-y-2">
                {episodes.map((ep, idx) => (
                  <div
                    key={ep.id}
                    className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/50 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--color-ink)]">
                        Episode #{idx + 1}
                      </span>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          max={365}
                          step={0.5}
                          aria-label={`Episode ${idx + 1} days`}
                          value={ep.days}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setEpisodes((prev) =>
                              prev.map((row) => (row.id === ep.id ? { ...row, days: val } : row))
                            );
                          }}
                          className="tabular-nums w-20 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2 py-1 text-xs font-medium"
                        />
                        <span className="text-xs text-[var(--color-ink-muted)]">days</span>
                        {episodes.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setEpisodes((prev) => prev.filter((row) => row.id !== ep.id))
                            }
                            className="cursor-pointer text-xs font-medium text-[var(--color-danger-brand)] hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-[var(--color-ink-secondary)]">
                      <input
                        type="checkbox"
                        checked={Boolean(ep.excludedEqualityAct)}
                        onChange={(e) =>
                          setEpisodes((prev) =>
                            prev.map((row) =>
                              row.id === ep.id
                                ? { ...row, excludedEqualityAct: e.target.checked }
                                : row
                            )
                          )
                        }
                        className="rounded border-[var(--color-border-strong)]"
                      />
                      <span>Exclude (Equality Act 2010 disability / pregnancy)</span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === 'team' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--color-ink-secondary)]">
                  Team members ({teamRows.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setTeamRows((prev) => [
                      ...prev,
                      {
                        id: `t-${Date.now()}`,
                        name: `Employee ${String.fromCharCode(65 + prev.length)}`,
                        spells: 2,
                        days: 5,
                      },
                    ])
                  }
                  className="cursor-pointer rounded-lg border border-[var(--color-emerald-border)] bg-[var(--color-emerald-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--color-emerald-brand)]"
                >
                  + Add employee
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[var(--color-ink-muted)]">
                Edit employee rows in the results table on the right and export a clean CSV report.
              </p>
            </div>
          )}

          <div className="border-t border-[var(--color-border)] pt-3">
            <button
              type="button"
              onClick={() => setShowThresholds((prev) => !prev)}
              className="cursor-pointer text-xs font-semibold text-[var(--color-emerald-brand)] hover:underline"
            >
              {showThresholds ? 'Hide custom HR thresholds' : 'Customise HR trigger thresholds'}
            </button>
            {showThresholds && (
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <NumberInput
                  label="Informal"
                  value={thresholds.informal}
                  min={1}
                  onChange={(v) => setThresholds((t) => ({ ...t, informal: v }))}
                />
                <NumberInput
                  label="Stage 1"
                  value={thresholds.writtenWarning}
                  min={2}
                  onChange={(v) => setThresholds((t) => ({ ...t, writtenWarning: v }))}
                />
                <NumberInput
                  label="Stage 2"
                  value={thresholds.finalWarning}
                  min={3}
                  onChange={(v) => setThresholds((t) => ({ ...t, finalWarning: v }))}
                />
                <NumberInput
                  label="Stage 3"
                  value={thresholds.dismissalReview}
                  min={4}
                  onChange={(v) => setThresholds((t) => ({ ...t, dismissalReview: v }))}
                />
              </div>
            )}
          </div>
        </>
      }
      results={
        mode === 'team' ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <KpiTile
                label="Team Average Score"
                value={formatNumber(teamStats.avgScore)}
                sublabel={`Across ${teamStats.count} employees`}
                tone="primary"
              />
              <KpiTile
                label="Highest Score"
                value={formatNumber(teamStats.highest)}
                sublabel="Rolling 52-week peak"
                tone={teamStats.highest >= thresholds.writtenWarning ? 'warning' : 'default'}
              />
              <KpiTile
                label="Above Informal Trigger"
                value={`${teamStats.flaggedCount} / ${teamStats.count}`}
                sublabel={`Score >= ${thresholds.informal}`}
                tone={teamStats.flaggedCount > 0 ? 'info' : 'default'}
              />
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-xs uppercase tracking-wide text-[var(--color-ink-muted)]">
                    <th className="px-3 py-2.5 font-semibold">Employee</th>
                    <th className="px-3 py-2.5 font-semibold">Spells (S)</th>
                    <th className="px-3 py-2.5 font-semibold">Days (D)</th>
                    <th className="px-3 py-2.5 text-right font-semibold">Score</th>
                    <th className="px-3 py-2.5 font-semibold">Trigger Band</th>
                    <th className="no-print px-2 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {teamComputed.map((row) => (
                    <tr key={row.id} className="border-b border-[var(--color-border)] last:border-b-0">
                      <td className="px-3 py-2">
                        <input
                          type="text"
                          aria-label="Employee name"
                          value={row.name}
                          onChange={(e) =>
                            setTeamRows((prev) =>
                              prev.map((r) => (r.id === row.id ? { ...r, name: e.target.value } : r))
                            )
                          }
                          className="w-28 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs font-medium sm:w-36"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={0}
                          max={365}
                          aria-label={`${row.name} spells`}
                          value={row.spells}
                          onChange={(e) => {
                            const val = Math.max(0, Math.round(Number(e.target.value) || 0));
                            setTeamRows((prev) =>
                              prev.map((r) => (r.id === row.id ? { ...r, spells: val } : r))
                            );
                          }}
                          className="tabular-nums w-16 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs font-medium"
                        />
                      </td>
                      <td className="px-3 py-2">
                        <input
                          type="number"
                          min={0}
                          max={365}
                          step={0.5}
                          aria-label={`${row.name} days`}
                          value={row.days}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setTeamRows((prev) =>
                              prev.map((r) => (r.id === row.id ? { ...r, days: val } : r))
                            );
                          }}
                          className="tabular-nums w-16 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-xs font-medium"
                        />
                      </td>
                      <td className="tabular-nums px-3 py-2 text-right font-bold text-[var(--color-ink)]">
                        {formatNumber(row.result.score)}
                      </td>
                      <td className="px-3 py-2">
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                            BAND_BADGE_CLASSES[row.result.band.tone]
                          }`}
                        >
                          {row.result.band.label}
                        </span>
                      </td>
                      <td className="no-print px-2 py-2 text-right">
                        {teamRows.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setTeamRows((prev) => prev.filter((r) => r.id !== row.id))
                            }
                            className="cursor-pointer text-xs text-[var(--color-danger-brand)] hover:underline"
                          >
                            &times;
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <KpiTile
                label="Bradford Score (S² × D)"
                value={formatNumber(singleResult.score)}
                sublabel={singleResult.band.label}
                tone={BAND_TONE_TO_KPI[singleResult.band.tone] ?? 'default'}
              />
              <KpiTile
                label="Countable Spells (S)"
                value={formatNumber(singleResult.spells)}
                sublabel={
                  singleResult.excludedEpisodesCount > 0
                    ? `${singleResult.excludedEpisodesCount} Equality Act excluded`
                    : `S² factor = ${singleResult.spells * singleResult.spells}`
                }
              />
              <KpiTile
                label="Countable Days (D)"
                value={formatNumber(singleResult.days)}
                sublabel={
                  singleResult.excludedDaysCount > 0
                    ? `${singleResult.excludedDaysCount} excluded days`
                    : 'Rolling 52-week total'
                }
              />
            </div>

            {/* 5-Tier Trigger Gauge */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--color-ink-secondary)]">
                <span>5-Tier UK HR Trigger Band</span>
                <span className="font-semibold text-[var(--color-ink)]">
                  Current: {singleResult.band.rangeLabel}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {tiers.map((tier) => {
                  const active = singleResult.band.key === tier.key;
                  return (
                    <div
                      key={tier.key}
                      className={`rounded-xl border p-2 text-center transition-all ${
                        active
                          ? 'border-[var(--color-ink)] bg-[var(--color-surface)] ring-2 ring-[var(--color-ink)]/15'
                          : 'border-[var(--color-border)] bg-[var(--color-surface-subtle)]/50 opacity-75'
                      }`}
                    >
                      <div className={`mx-auto mb-1.5 h-1.5 w-full rounded-full ${tier.bg}`} />
                      <div className="text-[11px] font-bold text-[var(--color-ink)]">{tier.label}</div>
                      <div className="tabular-nums text-[10px] text-[var(--color-ink-muted)]">
                        {tier.range}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Next Trigger Callout */}
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--color-ink-secondary)]">
              <strong className="font-semibold text-[var(--color-ink)]">Recommended HR step:</strong>{' '}
              {singleResult.band.recommendedAction}{' '}
              {singleResult.nextThresholdLabel && singleResult.pointsToNextThreshold !== null && (
                <span>
                  Currently <strong className="tabular-nums">{singleResult.pointsToNextThreshold}</strong>{' '}
                  points below <strong>{singleResult.nextThresholdLabel}</strong> (1 extra 1-day spell
                  would raise the score to{' '}
                  <strong className="tabular-nums">{singleResult.oneMoreSpellWithOneDayScore}</strong>).
                </span>
              )}
            </div>

            <LedgerTable
              rows={[
                {
                  label: 'Countable Spells Squared (S²)',
                  detail: `${singleResult.spells} × ${singleResult.spells}`,
                  value: String(singleResult.spells * singleResult.spells),
                },
                {
                  label: 'Countable Absence Days (D)',
                  detail: 'Multiplied by S²',
                  value: `${formatNumber(singleResult.days)} days`,
                },
                {
                  label: 'Bradford Factor Score',
                  value: formatNumber(singleResult.score),
                  emphasis: 'total',
                },
              ]}
            />

            {/* Same Days, Different Spells Comparison Strip */}
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wide text-[var(--color-ink-muted)]">
                Same Days, Different Spells Comparison
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {singleResult.scenarios.map((sc) => (
                  <div
                    key={sc.label}
                    className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)]/60 p-2.5"
                  >
                    <div className="text-[11px] text-[var(--color-ink-secondary)]">{sc.label}</div>
                    <div className="tabular-nums mt-0.5 text-sm font-bold text-[var(--color-ink)]">
                      {formatNumber(sc.score)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )
      }
      footerNote="Equality Act 2010 reminder: Disability-related, pregnancy, and maternity absences should be recorded separately or excluded from Bradford Factor triggers as a reasonable adjustment."
    />
  );
}
