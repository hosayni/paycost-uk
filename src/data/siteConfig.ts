export const SITE_NAME = 'CalcGrid UK';
export const SITE_URL = 'https://calcgrid.me';
export const SITE_TAGLINE = 'UK HR, Payroll & SME Tax Calculators (2026/27)';
export const SITE_DESCRIPTION =
  'Free, instant client-side UK HR, payroll, salary, and SME tax calculators updated for the 2026/27 tax year and confirmed April 2027 GOV.UK statutory rates.';

export const TAX_YEAR = '2026/27';
export const TAX_YEAR_RANGE = '6 April 2026 – 5 April 2027';
export const LAST_VERIFIED_ISO = '2026-12-06';
export const LAST_VERIFIED_LABEL = 'December 2026';

export const DISCLAIMER_TEXT =
  'Estimate only — based on published 2026/27 UK statutory rates. Figures are indicative and do not constitute tax, payroll, or legal advice. Always verify final payroll runs against HMRC PAYE tools or a qualified accountant.';

/**
 * Build a canonical URL matching Astro's `trailingSlash: 'never'` and `sitemap` output.
 * Root `/` returns `https://calcgrid.me/`; non-root paths strip any trailing slash.
 */
export function buildCanonical(pathname: string): string {
  const cleanPath = pathname.replace(/\/+$/, '');
  if (!cleanPath || cleanPath === '') {
    return `${SITE_URL}/`;
  }
  const normalized = cleanPath.startsWith('/') ? cleanPath : `/${cleanPath}`;
  return `${SITE_URL}${normalized}`;
}
