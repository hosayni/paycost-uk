/**
 * SINGLE SOURCE OF TRUTH for all 2026/27 UK Statutory Rates & Confirmed April 2027 Updates.
 * Tax year: 6 April 2026 – 5 April 2027.
 * Never hardcode or override statutory thresholds/rates in calculator modules or UI components.
 */

export const UK_RATES_2026 = {
  taxYear: {
    label: '2026/27',
    startDate: '2026-04-06',
    endDate: '2027-04-05',
    weeksPerYear: 52,
    exactWeeksPerYear: 52.1429,
    daysPerYear: 365,
  },

  employerNi: {
    rate: 0.15,
    class1A1BRate: 0.15,
    secondaryThreshold: {
      annual: 5000,
      monthly: 417,
      weekly: 96,
    },
    upperSecondaryThreshold: {
      // Cat M (Under 21), Cat H (Apprentice under 25), Cat V (Veterans)
      annual: 50270,
      monthly: 4189,
      weekly: 967,
    },
    freeportUpperSecondaryThreshold: {
      // Cat F (Freeport), Cat N (Investment Zone)
      annual: 25000,
      monthly: 2083,
      weekly: 481,
    },
    employmentAllowance: {
      maxAnnual: 10500,
      priorCapRemoved: true,
    },
    sources: [
      {
        label: 'HMRC: Rates and thresholds for employers 2026 to 2027',
        url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027',
      },
      {
        label: 'GOV.UK: Employment Allowance eligibility',
        url: 'https://www.gov.uk/claim-employment-allowance/eligibility',
      },
    ],
  },

  minimumWage: {
    // Active from 1 April 2026
    current2026: {
      effectiveFrom: '1 April 2026',
      nlw21Plus: 12.71,
      rate18To20: 10.85,
      under18AndApprentice: 8.0,
      accommodationOffsetPerDay: 11.1,
    },
    // Confirmed 1 April 2027 (+3.9%, announced 28 Oct 2026)
    confirmed2027: {
      effectiveFrom: '1 April 2027',
      announcedDate: '28 October 2026',
      nlw21Plus: 13.21,
      rate18To20: 11.27,
      under18AndApprentice: 8.31,
      accommodationOffsetPerDay: 11.53,
    },
    sources: [
      {
        label: 'GOV.UK: National Minimum Wage and National Living Wage rates',
        url: 'https://www.gov.uk/national-minimum-wage-rates',
      },
      {
        label: 'GOV.UK: LPC recommendations take the National Living Wage to £13.21 (April 2027)',
        url: 'https://www.gov.uk/government/news/lpc-recommendations-take-the-national-living-wage-to-1321',
      },
    ],
  },

  ssp: {
    // Employment Rights Act 2025 / 6 April 2026 Reform
    waitingDays: 0, // Payable from Day 1
    lowerEarningsLimitRemoved: true,
    flatWeeklyRate: 123.25,
    awePercentageCap: 0.8,
    maxWeeks: 28,
    sources: [
      {
        label: 'GOV.UK: Statutory Sick Pay — manually calculate payments',
        url: 'https://www.gov.uk/guidance/statutory-sick-pay-manually-calculate-your-employees-payments',
      },
      {
        label: 'Business.gov.uk: Employment changes — Statutory Sick Pay',
        url: 'https://www.business.gov.uk/campaign/employment-changes/employers/statutory-sick-pay/',
      },
    ],
  },

  parentalPay: {
    flatWeeklyRate: 194.32,
    earningsPercentageFloor: 0.9,
    smallEmployerRecoveryRate: 1.09,
    smallEmployerNiThreshold: 45000,
    standardRecoveryRate: 0.92,
  },

  redundancy: {
    effectiveFrom: '6 April 2026',
    weeklyPayCap: 751,
    maxCountableYears: 20,
    minServiceYears: 2,
    maxStatutoryTotal: 22530,
    taxFreeThreshold: 30000,
    multipliers: {
      under22: 0.5,
      age22To40: 1.0,
      age41Plus: 1.5,
    },
    sources: [
      {
        label: 'GOV.UK: Redundancy — your rights and statutory redundancy pay',
        url: 'https://www.gov.uk/redundancy-your-rights/redundancy-pay',
      },
    ],
  },

  pension: {
    autoEnrolmentTriggerAnnual: 10000,
    qualifyingEarningsLowerAnnual: 6240,
    qualifyingEarningsUpperAnnual: 50270,
    employerMinimumRate: 0.03,
    totalMinimumRate: 0.08,
    sources: [
      {
        label: 'The Pensions Regulator: Earnings thresholds 2026/27',
        url: 'https://www.thepensionsregulator.gov.uk/en/employers/new-employers/im-an-employer-who-has-to-provide-a-pension/declare-your-compliance/ongoing-duties-for-employers/earnings-thresholds',
      },
    ],
  },

  holiday: {
    statutoryWeeks: 5.6,
    maxStatutoryDaysPerYear: 28,
    irregularHoursAccrualRate: 0.1207, // 5.6 / 46.4
    sources: [
      {
        label: 'GOV.UK: Holiday entitlement — calculate leave entitlement',
        url: 'https://www.gov.uk/holiday-entitlement-rights/calculate-leave-entitlement',
      },
    ],
  },

  corporationTax: {
    smallProfitsRate: 0.19,
    mainRate: 0.25,
    smallProfitsLimit: 50000,
    upperLimit: 250000,
    marginalReliefFraction: 3 / 200, // 0.015
    effectiveMarginalRate: 0.265,
    sources: [
      {
        label: 'GOV.UK: Rates and allowances — Corporation Tax',
        url: 'https://www.gov.uk/government/publications/rates-and-allowances-corporation-tax/rates-and-allowances-corporation-tax',
      },
    ],
  },

  vat: {
    standardRate: 0.2,
    reducedRate: 0.05,
    zeroRate: 0,
    registrationThreshold: 90000,
    deregistrationThreshold: 88000,
    sources: [
      {
        label: 'GOV.UK: VAT Notice 700/1 — registration thresholds',
        url: 'https://www.gov.uk/government/publications/vat-notice-7001-should-i-be-registered-for-vat/vat-notice-7001-supplement--2',
      },
    ],
  },
} as const;

export type EmployerNiCategory = 'A' | 'M' | 'H' | 'V' | 'F' | 'N';

export const EMPLOYER_NI_CATEGORY_INFO: Record<
  EmployerNiCategory,
  { code: EmployerNiCategory; label: string; zeroRateLimitAnnual: number; description: string }
> = {
  A: {
    code: 'A',
    label: 'Category A — Standard',
    zeroRateLimitAnnual: UK_RATES_2026.employerNi.secondaryThreshold.annual,
    description: '15% above £5,000 Secondary Threshold',
  },
  M: {
    code: 'M',
    label: 'Category M — Under 21',
    zeroRateLimitAnnual: UK_RATES_2026.employerNi.upperSecondaryThreshold.annual,
    description: '0% up to £50,270 UST, 15% above',
  },
  H: {
    code: 'H',
    label: 'Category H — Apprentice Under 25',
    zeroRateLimitAnnual: UK_RATES_2026.employerNi.upperSecondaryThreshold.annual,
    description: '0% up to £50,270 UST, 15% above',
  },
  V: {
    code: 'V',
    label: 'Category V — Qualifying Veteran',
    zeroRateLimitAnnual: UK_RATES_2026.employerNi.upperSecondaryThreshold.annual,
    description: '0% up to £50,270 UST (first 12 months), 15% above',
  },
  F: {
    code: 'F',
    label: 'Category F — Freeport Employee',
    zeroRateLimitAnnual: UK_RATES_2026.employerNi.freeportUpperSecondaryThreshold.annual,
    description: '0% up to £25,000 Freeport UST, 15% above',
  },
  N: {
    code: 'N',
    label: 'Category N — Investment Zone Employee',
    zeroRateLimitAnnual: UK_RATES_2026.employerNi.freeportUpperSecondaryThreshold.annual,
    description: '0% up to £25,000 Investment Zone UST, 15% above',
  },
};
