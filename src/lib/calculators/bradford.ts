import { sanitizeNumber } from '../formatters';

export interface BradfordThresholds {
  informal: number; // default 51
  writtenWarning: number; // default 125
  finalWarning: number; // default 400
  dismissalReview: number; // default 650
}

export interface BradfordEpisode {
  id: string;
  days: number;
  excludedEqualityAct?: boolean;
}

export type BradfordBandKey = 'low' | 'informal' | 'written' | 'final' | 'dismissal';

export interface BradfordBand {
  key: BradfordBandKey;
  label: string;
  rangeLabel: string;
  tone: 'emerald' | 'info' | 'amber' | 'danger';
  recommendedAction: string;
}

export interface BradfordScenario {
  label: string;
  spells: number;
  days: number;
  score: number;
}

export interface BradfordInput {
  spells?: number;
  days?: number;
  episodes?: BradfordEpisode[];
  thresholds?: Partial<BradfordThresholds>;
}

export interface BradfordResult {
  spells: number;
  days: number;
  excludedEpisodesCount: number;
  excludedDaysCount: number;
  score: number;
  band: BradfordBand;
  nextThresholdLabel: string | null;
  pointsToNextThreshold: number | null;
  extraDaysWithCurrentSpellsToNext: number | null;
  oneMoreSpellWithOneDayScore: number;
  scenarios: BradfordScenario[];
}

export const DEFAULT_BRADFORD_THRESHOLDS: BradfordThresholds = {
  informal: 51,
  writtenWarning: 125,
  finalWarning: 400,
  dismissalReview: 650,
};

export function classifyBradfordScore(
  score: number,
  thresholds: BradfordThresholds = DEFAULT_BRADFORD_THRESHOLDS
): BradfordBand {
  if (score < thresholds.informal) {
    return {
      key: 'low',
      label: 'Acceptable / No Trigger',
      rangeLabel: `0–${thresholds.informal - 1}`,
      tone: 'emerald',
      recommendedAction: 'No formal HR action; conduct standard return-to-work check-in.',
    };
  }
  if (score < thresholds.writtenWarning) {
    return {
      key: 'informal',
      label: 'Informal Review',
      rangeLabel: `${thresholds.informal}–${thresholds.writtenWarning - 1}`,
      tone: 'info',
      recommendedAction: 'Hold a supportive return-to-work discussion and explore underlying patterns.',
    };
  }
  if (score < thresholds.finalWarning) {
    return {
      key: 'written',
      label: 'Stage 1 — Written Warning',
      rangeLabel: `${thresholds.writtenWarning}–${thresholds.finalWarning - 1}`,
      tone: 'amber',
      recommendedAction: 'Issue first formal attendance warning and set a 3-month review target.',
    };
  }
  if (score < thresholds.dismissalReview) {
    return {
      key: 'final',
      label: 'Stage 2 — Final Warning',
      rangeLabel: `${thresholds.finalWarning}–${thresholds.dismissalReview - 1}`,
      tone: 'amber',
      recommendedAction: 'Escalate to final written warning and consider occupational health referral.',
    };
  }
  return {
    key: 'dismissal',
    label: 'Stage 3 — Capability / Dismissal Review',
    rangeLabel: `${thresholds.dismissalReview}+`,
    tone: 'danger',
    recommendedAction: 'Formal capability hearing in line with ACAS Code of Practice & Equality Act checks.',
  };
}

export function calculateBradford(input: BradfordInput): BradfordResult {
  const thresholds: BradfordThresholds = {
    informal: sanitizeNumber(input.thresholds?.informal, { min: 1, fallback: DEFAULT_BRADFORD_THRESHOLDS.informal }),
    writtenWarning: sanitizeNumber(input.thresholds?.writtenWarning, { min: 2, fallback: DEFAULT_BRADFORD_THRESHOLDS.writtenWarning }),
    finalWarning: sanitizeNumber(input.thresholds?.finalWarning, { min: 3, fallback: DEFAULT_BRADFORD_THRESHOLDS.finalWarning }),
    dismissalReview: sanitizeNumber(input.thresholds?.dismissalReview, { min: 4, fallback: DEFAULT_BRADFORD_THRESHOLDS.dismissalReview }),
  };

  let spells: number;
  let days: number;
  let excludedEpisodesCount = 0;
  let excludedDaysCount = 0;

  if (input.episodes && input.episodes.length > 0) {
    const countable = input.episodes.filter((ep) => !ep.excludedEqualityAct);
    const excluded = input.episodes.filter((ep) => ep.excludedEqualityAct);
    excludedEpisodesCount = excluded.length;
    excludedDaysCount = excluded.reduce((acc, ep) => acc + sanitizeNumber(ep.days, { min: 0 }), 0);
    spells = countable.length;
    days = countable.reduce((acc, ep) => acc + sanitizeNumber(ep.days, { min: 0 }), 0);
  } else {
    spells = Math.round(sanitizeNumber(input.spells, { min: 0, max: 365, fallback: 0 }));
    days = sanitizeNumber(input.days, { min: 0, max: 365, fallback: 0 });
  }

  const score = Math.round(spells * spells * days * 100) / 100;
  const band = classifyBradfordScore(score, thresholds);

  const orderedTriggers = [
    { label: 'Informal Review', value: thresholds.informal },
    { label: 'Stage 1 Written Warning', value: thresholds.writtenWarning },
    { label: 'Stage 2 Final Warning', value: thresholds.finalWarning },
    { label: 'Stage 3 Dismissal Review', value: thresholds.dismissalReview },
  ];

  const nextTrigger = orderedTriggers.find((t) => score < t.value) ?? null;
  const pointsToNextThreshold = nextTrigger ? Math.max(0, Math.ceil(nextTrigger.value - score)) : null;
  const extraDaysWithCurrentSpellsToNext =
    nextTrigger && spells > 0
      ? Math.max(1, Math.ceil(nextTrigger.value / (spells * spells) - days))
      : null;

  const oneMoreSpellWithOneDayScore = (spells + 1) * (spells + 1) * (days + 1);

  const comparisonDays = days > 0 ? days : 10;
  const scenarios: BradfordScenario[] = [
    { label: `1 spell × ${comparisonDays} days`, spells: 1, days: comparisonDays, score: 1 * comparisonDays },
    { label: `2 spells × ${comparisonDays} days`, spells: 2, days: comparisonDays, score: 4 * comparisonDays },
    { label: `3 spells × ${comparisonDays} days`, spells: 3, days: comparisonDays, score: 9 * comparisonDays },
    { label: `5 spells × ${comparisonDays} days`, spells: 5, days: comparisonDays, score: 25 * comparisonDays },
  ];

  return {
    spells,
    days,
    excludedEpisodesCount,
    excludedDaysCount,
    score,
    band,
    nextThresholdLabel: nextTrigger?.label ?? null,
    pointsToNextThreshold,
    extraDaysWithCurrentSpellsToNext,
    oneMoreSpellWithOneDayScore,
    scenarios,
  };
}
