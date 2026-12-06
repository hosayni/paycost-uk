const gbpFormatter = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const gbpWholeFormatter = new Intl.NumberFormat('en-GB', {
  style: 'currency',
  currency: 'GBP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('en-GB', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

/**
 * Round half away from zero to 2 decimal places (nearest penny).
 */
export function roundPence(value: number): number {
  if (!Number.isFinite(value)) return 0;
  const sign = value < 0 ? -1 : 1;
  return (sign * Math.round((Math.abs(value) + Number.EPSILON) * 100)) / 100;
}

/**
 * Format a numeric value as UK Sterling (£1,234.56).
 */
export function formatGBP(value: number): string {
  const clean = Number.isFinite(value) ? value : 0;
  return gbpFormatter.format(roundPence(clean));
}

/**
 * Format a numeric value as whole pounds (£1,235).
 */
export function formatGBPWhole(value: number): string {
  const clean = Number.isFinite(value) ? value : 0;
  return gbpWholeFormatter.format(Math.round(clean));
}

/**
 * Format a decimal ratio (e.g. 0.15 -> '15.0%') or raw percentage when isRatio=false.
 */
export function formatPercent(value: number, decimals = 1, isRatio = true): string {
  const clean = Number.isFinite(value) ? value : 0;
  const pct = isRatio ? clean * 100 : clean;
  return `${pct.toFixed(decimals)}%`;
}

/**
 * Format general numbers using en-GB grouping.
 */
export function formatNumber(value: number, maxDecimals = 2): string {
  const clean = Number.isFinite(value) ? value : 0;
  if (maxDecimals === 2) {
    return numberFormatter.format(clean);
  }
  return new Intl.NumberFormat('en-GB', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(clean);
}

/**
 * Clamp and sanitize numeric inputs so NaN, Infinity, or out-of-range numbers never break math.
 */
export function sanitizeNumber(
  value: number | string | null | undefined,
  options: { min?: number; max?: number; fallback?: number } = {}
): number {
  const { min = 0, max = Number.MAX_SAFE_INTEGER, fallback = 0 } = options;
  const parsed = typeof value === 'string' ? Number(value) : value;
  if (parsed === null || parsed === undefined || !Number.isFinite(parsed)) {
    return Math.min(max, Math.max(min, fallback));
  }
  return Math.min(max, Math.max(min, parsed));
}

/**
 * Read typed query params safely on the client.
 */
export function readQueryParams(): URLSearchParams {
  if (typeof window === 'undefined') {
    return new URLSearchParams();
  }
  return new URLSearchParams(window.location.search);
}

/**
 * Build a shareable URL containing non-empty parameter values.
 */
export function buildShareableUrl(
  params: Record<string, string | number | boolean | undefined>
): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.href);
  url.search = '';
  for (const [key, val] of Object.entries(params)) {
    if (val !== undefined && val !== '') {
      url.searchParams.set(key, String(val));
    }
  }
  return url.toString();
}
