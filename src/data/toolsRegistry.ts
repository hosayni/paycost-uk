export type SiloSlug =
  | 'hr-calculators'
  | 'payroll-calculators'
  | 'sme-tax-calculators'
  | 'salary-calculators'
  | 'contractor-calculators';

export interface SiloDefinition {
  slug: SiloSlug;
  title: string;
  shortLabel: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  keyStatLabel: string;
  intro: string;
  ratesSummary: { label: string; value: string; note: string }[];
  faqs: { question: string; answer: string }[];
  govUkSources: { label: string; url: string }[];
}

export interface ToolDefinition {
  slug: string;
  title: string;
  shortTitle: string;
  silo: SiloSlug;
  secondarySilos?: SiloSlug[];
  statBadge: string;
  description: string;
  keywords: string[];
  relatedSlugs: string[];
  pairedGuideSlug: string;
  pairedGuideTitle: string;
  govUkSource: { label: string; url: string };
  /**
   * 'coming-soon' during Step 1 before individual tool pages are built in Steps 2–3.
   * Prevents broken href links during Step 1 QA.
   */
  status: 'live' | 'coming-soon';
}

export const SILOS: SiloDefinition[] = [
  {
    slug: 'hr-calculators',
    title: 'HR & Absence Calculators',
    shortLabel: 'HR & Absence',
    h1: 'UK HR, Absence & Redundancy Calculators (2026/27)',
    metaTitle: 'UK HR, Absence & Redundancy Calculators (2026/27) | CalcGrid UK',
    metaDescription:
      'Free 2026/27 UK HR calculators: Bradford Factor absence scores, Day-1 Statutory Sick Pay (£123.25/wk), 5.6-week / 12.07% holiday entitlement, and £751/wk redundancy pay.',
    keyStatLabel: 'Day-1 SSP · £751/wk Cap',
    intro:
      'Operational tools for UK people teams and line managers — updated for the April 2026 Employment Rights Act Statutory Sick Pay reform, the £751/week Great Britain redundancy cap, and 12.07% irregular-hours holiday accrual.',
    ratesSummary: [
      { label: 'SSP Weekly Cap (from 6 April 2026)', value: '£123.25 / wk or 80% AWE', note: 'Payable from Day 1; Lower Earnings Limit removed' },
      { label: 'Statutory Redundancy Weekly Cap (GB)', value: '£751 / wk', note: 'Max 20 countable years; statutory cap £22,530' },
      { label: 'Statutory Holiday Entitlement', value: '5.6 weeks / yr', note: 'Capped at 28 days for 5+ days/week' },
      { label: 'Irregular-Hours / Part-Year Accrual', value: '12.07%', note: '5.6 ÷ 46.4 weeks, rounded to nearest hour (0.5 up)' },
    ],
    faqs: [
      {
        question: 'Did UK Statutory Sick Pay change in April 2026?',
        answer:
          'Yes. Under the April 2026 SSP reforms, the three waiting days and the Lower Earnings Limit were removed. Eligible employees now receive SSP from Day 1 at the lower of £123.25 per week or 80% of their Average Weekly Earnings.',
      },
      {
        question: 'What is the maximum statutory redundancy pay in 2026/27?',
        answer:
          'From 6 April 2026 in Great Britain, weekly pay is capped at £751 across up to 20 full years of service. An employee aged 41 or over for all 20 years receives 30 weeks × £751 = £22,530.',
      },
      {
        question: 'Are disability-related absences excluded from the Bradford Factor?',
        answer:
          'Best-practice UK HR policies exclude or adjust disability-related and pregnancy/maternity absences from Bradford Factor triggers to comply with reasonable adjustment duties under the Equality Act 2010.',
      },
      {
        question: 'When should employers use the 12.07% holiday accrual rate?',
        answer:
          'The 12.07% statutory accrual method applies to irregular-hours and part-year workers whose leave accrues at 12.07% of hours worked in each pay period.',
      },
    ],
    govUkSources: [
      { label: 'GOV.UK: Statutory Sick Pay calculation guidance', url: 'https://www.gov.uk/guidance/statutory-sick-pay-manually-calculate-your-employees-payments' },
      { label: 'GOV.UK: Holiday entitlement calculation', url: 'https://www.gov.uk/holiday-entitlement-rights/calculate-leave-entitlement' },
      { label: 'GOV.UK: Statutory redundancy pay rates', url: 'https://www.gov.uk/redundancy-your-rights/redundancy-pay' },
    ],
  },
  {
    slug: 'payroll-calculators',
    title: 'Payroll & Employer Cost Calculators',
    shortLabel: 'Payroll & Costs',
    h1: 'UK Payroll & Employer Cost Calculators (2026/27)',
    metaTitle: 'UK Employer NI & True Staff Cost Calculators (2026/27) | CalcGrid UK',
    metaDescription:
      'Calculate 2026/27 UK Employer Class 1 National Insurance (15% over £5,000), £10,500 Employment Allowance, 3% auto-enrolment pension, and true total employee cost.',
    keyStatLabel: '15% NI · £10,500 Allowance',
    intro:
      'Budget UK headcount with exact 2026/27 HMRC employer thresholds — covering the 15% Class 1 Secondary NI rate above £5,000, zero-rate categories (M, H, V, F, N), the £10,500 Employment Allowance, and 3% workplace pension contributions.',
    ratesSummary: [
      { label: 'Employer NI Rate (Class 1, 1A, 1B)', value: '15%', note: 'Applies above the Secondary Threshold' },
      { label: 'Secondary Threshold (Category A)', value: '£5,000 / yr', note: '£417 / month or £96 / week' },
      { label: 'UST (Cat M Under 21, H Apprentice, V Veteran)', value: '£50,270 / yr', note: '0% Employer NI up to £50,270; 15% above' },
      { label: 'Employment Allowance (2026/27)', value: '£10,500 / yr max', note: 'Prior £100,000 Class 1 NI cap removed' },
      { label: 'Employer Pension Minimum (Auto-Enrolment)', value: '3%', note: 'On qualifying earnings £6,240 – £50,270/yr (trigger £10,000)' },
    ],
    faqs: [
      {
        question: 'What is the Employer National Insurance threshold in 2026/27?',
        answer:
          'For standard Category A employees, Employer NI is 15% on earnings above the Secondary Threshold of £5,000 per year (£417/month or £96/week).',
      },
      {
        question: 'Who qualifies for the £10,500 Employment Allowance?',
        answer:
          'Eligible UK businesses and charities can claim up to £10,500 per tax year off their Class 1 Secondary Employer NI bill. The previous £100,000 prior-year NI liability cap was removed from April 2025, though single-director companies with no other employees remain excluded.',
      },
      {
        question: 'How much does an employee actually cost above gross salary?',
        answer:
          'Including 15% Employer NI over £5,000 and 3% minimum employer pension contributions on qualifying earnings (£6,240–£50,270), a standard UK hire typically costs 1.13x to 1.18x their gross salary before benefits or software.',
      },
      {
        question: 'Are overtime hours subject to Employer NI?',
        answer:
          'Yes. Gross contractual overtime is subject to 15% Employer NI in the pay period it is paid, just like regular salary.',
      },
    ],
    govUkSources: [
      { label: 'HMRC: Rates and thresholds for employers 2026 to 2027', url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027' },
      { label: 'GOV.UK: Employment Allowance eligibility', url: 'https://www.gov.uk/claim-employment-allowance/eligibility' },
      { label: 'The Pensions Regulator: 2026/27 earnings thresholds', url: 'https://www.thepensionsregulator.gov.uk/en/employers/new-employers/im-an-employer-who-has-to-provide-a-pension/declare-your-compliance/ongoing-duties-for-employers/earnings-thresholds' },
    ],
  },
  {
    slug: 'sme-tax-calculators',
    title: 'SME Tax & VAT Calculators',
    shortLabel: 'SME Tax & VAT',
    h1: 'UK SME Corporation Tax & VAT Calculators (2026/27)',
    metaTitle: 'UK Corporation Tax & VAT Calculators (FY 2026/27) | CalcGrid UK',
    metaDescription:
      'Instant UK SME tax tools for FY 2026/27: Corporation Tax with 19% small profits rate, 3/200 Marginal Relief (26.5% band), associated companies, and 20% / 5% UK VAT.',
    keyStatLabel: '19%–25% CT · 20% VAT',
    intro:
      'Model UK limited company Corporation Tax (including Marginal Relief and associated company limit splits) and add or extract 20% / 5% UK VAT for quotes, invoices, and £90,000 threshold checks.',
    ratesSummary: [
      { label: 'Corporation Tax Small Profits Rate', value: '19%', note: 'Augmented profits <= £50,000 (single company, 365 days)' },
      { label: 'Corporation Tax Main Rate', value: '25%', note: 'Augmented profits >= £250,000' },
      { label: 'Marginal Relief Standard Fraction', value: '3 / 200 (0.015)', note: 'Creates an effective 26.5% marginal rate between £50k and £250k' },
      { label: 'UK VAT Standard / Reduced / Zero', value: '20% / 5% / 0%', note: 'Registration threshold £90,000; deregistration £88,000' },
    ],
    faqs: [
      {
        question: 'Why is the effective marginal Corporation Tax rate 26.5%?',
        answer:
          'Between £50,000 and £250,000 of augmented profits (for a standalone company with a 12-month period), profits are taxed at 25% minus Marginal Relief using the 3/200 fraction, resulting in a 26.5% tax rate on each extra £1 inside that band.',
      },
      {
        question: 'How do associated companies affect Corporation Tax thresholds?',
        answer:
          'Both the £50,000 lower limit and £250,000 upper limit are divided by (1 + number of associated companies). For example, 1 associated company halves the thresholds to £25,000 and £125,000.',
      },
      {
        question: 'How do I remove 20% VAT from a gross UK price?',
        answer:
          'Divide the VAT-inclusive gross amount by 1.20 to get the net price, then subtract net from gross (or multiply net by 0.20) for the VAT portion.',
      },
      {
        question: 'What is the UK VAT registration threshold in 2026/27?',
        answer:
          'Businesses must register for VAT if taxable turnover exceeds £90,000 over any rolling 12-month period (or is expected to exceed £90,000 in the next 30 days alone).',
      },
    ],
    govUkSources: [
      { label: 'GOV.UK: Corporation Tax rates and allowances', url: 'https://www.gov.uk/government/publications/rates-and-allowances-corporation-tax/rates-and-allowances-corporation-tax' },
      { label: 'GOV.UK: VAT Notice 700/1 registration threshold', url: 'https://www.gov.uk/government/publications/vat-notice-7001-should-i-be-registered-for-vat/vat-notice-7001-supplement--2' },
    ],
  },
  {
    slug: 'salary-calculators',
    title: 'Salary & Working Hours Calculators',
    shortLabel: 'Salary & Hours',
    h1: 'UK Salary, Pro-Rata & Term-Time Calculators (2026/27)',
    metaTitle: 'UK Pro-Rata, Term-Time Only & Hourly Salary Calculators (2026/27) | CalcGrid UK',
    metaDescription:
      'Convert hourly rates to UK annual salaries with live £12.71 NLW compliance (plus confirmed £13.21 April 2027), pro-rata part-time pay, term-time only school pay, and overtime.',
    keyStatLabel: '£12.71 NLW · £13.21 Apr 2027',
    intro:
      'Verify UK pay packages against the active April 2026 National Living Wage (£12.71/hr) and confirmed April 2027 rates (£13.21/hr), calculate part-time pro-rata salaries, model school term-time equalised pay, and price overtime multipliers.',
    ratesSummary: [
      { label: 'National Living Wage (21+, from 1 April 2026)', value: '£12.71 / hr', note: 'Confirmed rise to £13.21/hr from 1 April 2027 (+3.9%)' },
      { label: 'National Minimum Wage (18–20, 2026/27)', value: '£10.85 / hr', note: 'Confirmed rise to £11.27/hr from 1 April 2027' },
      { label: 'Under 18 & Apprentice Rate (2026/27)', value: '£8.00 / hr', note: 'Confirmed rise to £8.31/hr from 1 April 2027' },
      { label: 'Accommodation Offset (2026/27)', value: '£11.10 / day', note: 'Confirmed rise to £11.53/day from 1 April 2027' },
    ],
    faqs: [
      {
        question: 'What is £12.71 an hour as a full-time annual UK salary?',
        answer:
          'At 37.5 hours per week across 52 weeks (1,950 hours), £12.71/hr equals £24,784.50 per year. At 40 hours per week (2,080 hours), it equals £26,436.80 per year.',
      },
      {
        question: 'When does the £13.21 National Living Wage take effect?',
        answer:
          'The Low Pay Commission recommendation announced on 28 October 2026 takes effect on 1 April 2027, raising the 21+ National Living Wage by 50p (+3.9%) from £12.71 to £13.21 per hour.',
      },
      {
        question: 'How is Term-Time Only (TTO) pay divided across 12 months?',
        answer:
          'TTO annual pay scales FTE salary by (Paid Weeks ÷ 52 or 52.1429) and by (Actual Weekly Hours ÷ FTE Weekly Hours), then divides that annual figure by 12 for steady monthly pay.',
      },
      {
        question: 'Does pro-rata holiday entitlement scale with part-time hours?',
        answer:
          'Yes. Part-time staff working fewer days or hours per week receive 5.6 times their actual working days or hours per week, including pro-rata bank holiday entitlement.',
      },
    ],
    govUkSources: [
      { label: 'GOV.UK: National Minimum Wage and Living Wage rates', url: 'https://www.gov.uk/national-minimum-wage-rates' },
      { label: 'GOV.UK: Confirmed April 2027 NLW announcement (£13.21)', url: 'https://www.gov.uk/government/news/lpc-recommendations-take-the-national-living-wage-to-1321' },
    ],
  },
  {
    slug: 'contractor-calculators',
    title: 'Contractor & Freelancer Calculators',
    shortLabel: 'Contractors',
    h1: 'UK Contractor, Director & Freelancer Calculators (2026/27)',
    metaTitle: 'UK Contractor, Limited Company & Freelancer Calculators (2026/27) | CalcGrid UK',
    metaDescription:
      'Essential 2026/27 calculators for UK limited company directors, freelancers, and umbrella contractors: Corporation Tax, 20% VAT, hourly/day-rate equivalents, and Employer NI.',
    keyStatLabel: 'CT · VAT · Day Rate · NI',
    intro:
      'Purpose-built cross-reference hub for UK limited company contractors, agency workers, and sole traders — bringing together FY 2026/27 Corporation Tax, £90,000 VAT invoice calculations, day-rate to annual salary equivalents, and 15% Employer NI checks.',
    ratesSummary: [
      { label: 'Corporation Tax Band (FY 2026/27)', value: '19% – 25%', note: '26.5% marginal rate between £50k and £250k profits' },
      { label: 'UK VAT Registration Threshold', value: '£90,000 / yr', note: '20% standard rate; £88,000 deregistration threshold' },
      { label: 'Employer NI Secondary Threshold', value: '£5,000 / yr', note: '15% above £5,000 (single-director Ltd cos excluded from EA)' },
      { label: 'Irregular / Agency Holiday Accrual', value: '12.07%', note: 'Applies to umbrella / irregular-hours assignments' },
    ],
    faqs: [
      {
        question: 'Can a single-director limited company claim the £10,500 Employment Allowance?',
        answer:
          'No. Companies where the only employee paid above the Secondary Threshold (£5,000) is a director cannot claim the Employment Allowance under HMRC eligibility rules.',
      },
      {
        question: 'How do I convert an hourly or day rate to a salaried benchmark?',
        answer:
          'Use the Hourly to Salary calculator to multiply your hourly rate by billable hours per week and working weeks per year (typically 46–48 weeks for contractors taking unpaid leave).',
      },
      {
        question: 'Do I need to charge VAT on UK contractor invoices?',
        answer:
          'Only if your business is VAT registered (mandatory once taxable turnover exceeds £90,000 over 12 months, or optional via voluntary registration).',
      },
      {
        question: 'Which Corporation Tax rate applies to my PSC limited company?',
        answer:
          'With 0 associated companies and a 12-month period, profits up to £50,000 pay 19%, profits between £50,000 and £250,000 receive Marginal Relief (26.5% marginal rate), and profits of £250,000+ pay 25%.',
      },
    ],
    govUkSources: [
      { label: 'GOV.UK: Employment Allowance single-director rules', url: 'https://www.gov.uk/claim-employment-allowance/eligibility' },
      { label: 'GOV.UK: Corporation Tax rates and allowances', url: 'https://www.gov.uk/government/publications/rates-and-allowances-corporation-tax/rates-and-allowances-corporation-tax' },
      { label: 'GOV.UK: VAT Notice 700/1 registration threshold', url: 'https://www.gov.uk/government/publications/vat-notice-7001-should-i-be-registered-for-vat/vat-notice-7001-supplement--2' },
    ],
  },
];

export const TOOLS: ToolDefinition[] = [
  {
    slug: 'bradford-factor-calculator',
    title: 'Bradford Factor Calculator',
    shortTitle: 'Bradford Factor',
    silo: 'hr-calculators',
    statBadge: 'B = S² × D',
    description:
      'Calculate individual or multi-employee Bradford Factor scores (S² × D), trigger bands, and Equality Act exclusions.',
    keywords: ['bradford factor', 'absence', 'sickness', 'spells', 'hr triggers'],
    relatedSlugs: ['statutory-sick-pay-calculator', 'holiday-entitlement-calculator', 'employee-cost-calculator'],
    pairedGuideSlug: 'bradford-factor-thresholds',
    pairedGuideTitle: 'Bradford Factor Score Chart & UK HR Thresholds',
    govUkSource: {
      label: 'GOV.UK: Taking sick leave & fit notes',
      url: 'https://www.gov.uk/taking-sick-leave',
    },
    status: 'coming-soon',
  },
  {
    slug: 'pro-rata-salary-calculator',
    title: 'Pro-Rata Salary Calculator',
    shortTitle: 'Pro-Rata Salary',
    silo: 'salary-calculators',
    secondarySilos: ['hr-calculators'],
    statBadge: 'FTE → Part-Time',
    description:
      'Convert full-time equivalent salaries to part-time annual, monthly, weekly, and hourly pay plus pro-rata holiday.',
    keywords: ['pro rata', 'part time', 'fte', 'salary', 'hours', 'days'],
    relatedSlugs: ['term-time-only-salary-calculator', 'holiday-entitlement-calculator', 'hourly-to-salary-calculator'],
    pairedGuideSlug: 'uk-annual-leave-entitlement',
    pairedGuideTitle: 'UK Statutory Annual Leave & Pro-Rata Entitlement',
    govUkSource: {
      label: 'GOV.UK: Part-time workers rights',
      url: 'https://www.gov.uk/part-time-worker-rights',
    },
    status: 'coming-soon',
  },
  {
    slug: 'term-time-only-salary-calculator',
    title: 'Term-Time Only Salary Calculator',
    shortTitle: 'Term-Time Only Pay',
    silo: 'salary-calculators',
    secondarySilos: ['hr-calculators'],
    statBadge: '39 Wks · 52 / 52.14',
    description:
      'Calculate equalised 12-month school and NJC term-time only pay from FTE salary, paid holiday weeks, and hours.',
    keywords: ['term time only', 'tto', 'school', 'njc', '39 weeks', '52.1429'],
    relatedSlugs: ['pro-rata-salary-calculator', 'holiday-entitlement-calculator', 'hourly-to-salary-calculator'],
    pairedGuideSlug: 'term-time-only-pay-explained',
    pairedGuideTitle: 'Term-Time Only Pay Explained (UK Schools & NJC)',
    govUkSource: {
      label: 'GOV.UK: Holiday entitlement for part-year workers',
      url: 'https://www.gov.uk/holiday-entitlement-rights/calculate-leave-entitlement',
    },
    status: 'coming-soon',
  },
  {
    slug: 'hourly-to-salary-calculator',
    title: 'Hourly to Salary Calculator',
    shortTitle: 'Hourly ↔ Salary',
    silo: 'salary-calculators',
    secondarySilos: ['contractor-calculators'],
    statBadge: '£12.71 NLW (2026)',
    description:
      'Convert between hourly pay and annual UK salary with live 2026/27 National Living Wage (£12.71) & April 2027 (£13.21) checks.',
    keywords: ['hourly', 'salary', 'minimum wage', 'nlw', '12.71', '13.21', 'day rate'],
    relatedSlugs: ['overtime-pay-calculator', 'pro-rata-salary-calculator', 'employee-cost-calculator'],
    pairedGuideSlug: 'national-minimum-wage',
    pairedGuideTitle: 'UK Minimum Wage 2026/27 & Confirmed April 2027 Rates',
    govUkSource: {
      label: 'GOV.UK: National Minimum Wage and Living Wage rates',
      url: 'https://www.gov.uk/national-minimum-wage-rates',
    },
    status: 'coming-soon',
  },
  {
    slug: 'overtime-pay-calculator',
    title: 'Overtime Pay Calculator',
    shortTitle: 'Overtime Pay',
    silo: 'salary-calculators',
    secondarySilos: ['payroll-calculators'],
    statBadge: '1.25x · 1.5x · 2x',
    description:
      'Calculate regular pay, multi-tier overtime multipliers (time-and-a-half, double time), and blended hourly rate.',
    keywords: ['overtime', 'time and a half', 'double time', 'multiplier', 'gross pay'],
    relatedSlugs: ['hourly-to-salary-calculator', 'employer-ni-calculator', 'employee-cost-calculator'],
    pairedGuideSlug: 'national-minimum-wage',
    pairedGuideTitle: 'UK Minimum Wage & Working Hours Guide (2026/27)',
    govUkSource: {
      label: 'GOV.UK: Overtime — your rights',
      url: 'https://www.gov.uk/overtime-your-rights',
    },
    status: 'coming-soon',
  },
  {
    slug: 'employer-ni-calculator',
    title: 'Employer NI Calculator',
    shortTitle: 'Employer NI',
    silo: 'payroll-calculators',
    secondarySilos: ['contractor-calculators'],
    statBadge: '15% > £5,000 ST',
    description:
      'Compute 2026/27 Class 1 Secondary Employer NI across Cat A, M, H, V, F, and N plus £10,500 Employment Allowance.',
    keywords: ['employer ni', 'national insurance', '15%', '5000', 'employment allowance', 'cat m'],
    relatedSlugs: ['employee-cost-calculator', 'corporation-tax-calculator', 'overtime-pay-calculator'],
    pairedGuideSlug: 'employer-ni-rates',
    pairedGuideTitle: 'Employer National Insurance Rates & Categories (2026/27)',
    govUkSource: {
      label: 'HMRC: Rates and thresholds for employers 2026 to 2027',
      url: 'https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027',
    },
    status: 'coming-soon',
  },
  {
    slug: 'employee-cost-calculator',
    title: 'Employee Cost Calculator',
    shortTitle: 'True Employee Cost',
    silo: 'payroll-calculators',
    secondarySilos: ['contractor-calculators'],
    statBadge: '~1.16x Salary',
    description:
      'Calculate the true total cost of hiring in the UK: gross salary, 15% Employer NI, 3% workplace pension, and on-costs.',
    keywords: ['employee cost', 'total cost of employment', 'pension', 'employer ni', 'on-costs'],
    relatedSlugs: ['employer-ni-calculator', 'hourly-to-salary-calculator', 'statutory-sick-pay-calculator'],
    pairedGuideSlug: 'cost-of-employing-someone-uk',
    pairedGuideTitle: 'True Cost of Employing Someone in the UK (2026/27)',
    govUkSource: {
      label: 'The Pensions Regulator: Earnings thresholds 2026/27',
      url: 'https://www.thepensionsregulator.gov.uk/en/employers/new-employers/im-an-employer-who-has-to-provide-a-pension/declare-your-compliance/ongoing-duties-for-employers/earnings-thresholds',
    },
    status: 'coming-soon',
  },
  {
    slug: 'statutory-sick-pay-calculator',
    title: 'Statutory Sick Pay (SSP) Calculator',
    shortTitle: 'Statutory Sick Pay',
    silo: 'hr-calculators',
    secondarySilos: ['payroll-calculators'],
    statBadge: '£123.25/wk · Day 1',
    description:
      'Calculate 2026/27 Day-1 UK SSP using the lower of £123.25/week or 80% Average Weekly Earnings (no waiting days).',
    keywords: ['ssp', 'statutory sick pay', 'day 1', '123.25', '80%', 'qualifying days'],
    relatedSlugs: ['bradford-factor-calculator', 'employee-cost-calculator', 'holiday-entitlement-calculator'],
    pairedGuideSlug: 'statutory-sick-pay-rules',
    pairedGuideTitle: 'Statutory Sick Pay (SSP) Day-1 Rules 2026/27',
    govUkSource: {
      label: 'GOV.UK: Statutory Sick Pay — manually calculate payments',
      url: 'https://www.gov.uk/guidance/statutory-sick-pay-manually-calculate-your-employees-payments',
    },
    status: 'coming-soon',
  },
  {
    slug: 'holiday-entitlement-calculator',
    title: 'Holiday Entitlement Calculator',
    shortTitle: 'Holiday Entitlement',
    silo: 'hr-calculators',
    secondarySilos: ['salary-calculators', 'contractor-calculators'],
    statBadge: '5.6 Wks / 12.07%',
    description:
      'Calculate statutory UK annual leave for full-time, part-time, mid-year starters/leavers, and 12.07% irregular-hours staff.',
    keywords: ['holiday entitlement', 'annual leave', '5.6 weeks', '28 days', '12.07%', 'pro rata'],
    relatedSlugs: ['pro-rata-salary-calculator', 'term-time-only-salary-calculator', 'statutory-sick-pay-calculator'],
    pairedGuideSlug: 'uk-annual-leave-entitlement',
    pairedGuideTitle: 'UK Statutory Holiday Entitlement & 12.07% Accrual',
    govUkSource: {
      label: 'GOV.UK: Holiday entitlement — calculate leave entitlement',
      url: 'https://www.gov.uk/holiday-entitlement-rights/calculate-leave-entitlement',
    },
    status: 'coming-soon',
  },
  {
    slug: 'redundancy-pay-calculator',
    title: 'Redundancy Pay Calculator',
    shortTitle: 'Redundancy Pay',
    silo: 'hr-calculators',
    secondarySilos: ['payroll-calculators'],
    statBadge: '£751/wk Cap (2026)',
    description:
      'Calculate Great Britain statutory redundancy pay using the 6 April 2026 £751/week cap, age bands, and 20-year limit.',
    keywords: ['redundancy', 'statutory redundancy pay', '751', '22530', 'severance', 'tax free'],
    relatedSlugs: ['holiday-entitlement-calculator', 'employer-ni-calculator', 'employee-cost-calculator'],
    pairedGuideSlug: 'uk-redundancy-pay-rules',
    pairedGuideTitle: 'UK Statutory Redundancy Pay Rules (£751/wk Cap)',
    govUkSource: {
      label: 'GOV.UK: Redundancy — your rights and statutory pay',
      url: 'https://www.gov.uk/redundancy-your-rights/redundancy-pay',
    },
    status: 'coming-soon',
  },
  {
    slug: 'corporation-tax-calculator',
    title: 'Corporation Tax Calculator',
    shortTitle: 'Corporation Tax',
    silo: 'sme-tax-calculators',
    secondarySilos: ['contractor-calculators'],
    statBadge: '19%–25% · 3/200 MR',
    description:
      'Model FY 2026/27 UK Corporation Tax with 19% Small Profits, 3/200 Marginal Relief (26.5% band), and associated companies.',
    keywords: ['corporation tax', 'marginal relief', '26.5%', '19%', '25%', 'associated companies'],
    relatedSlugs: ['vat-calculator-uk', 'employer-ni-calculator', 'employee-cost-calculator'],
    pairedGuideSlug: 'corporation-tax-and-vat-uk',
    pairedGuideTitle: 'UK Corporation Tax (Marginal Relief) & VAT Guide 2026/27',
    govUkSource: {
      label: 'GOV.UK: Rates and allowances — Corporation Tax',
      url: 'https://www.gov.uk/government/publications/rates-and-allowances-corporation-tax/rates-and-allowances-corporation-tax',
    },
    status: 'coming-soon',
  },
  {
    slug: 'vat-calculator-uk',
    title: 'UK VAT Calculator',
    shortTitle: 'UK VAT (20% / 5%)',
    silo: 'sme-tax-calculators',
    secondarySilos: ['contractor-calculators'],
    statBadge: '20% · £90k Threshold',
    description:
      'Add or remove 20% Standard or 5% Reduced UK VAT, build multi-line invoice totals, and check the £90,000 VAT threshold.',
    keywords: ['vat', '20%', '5%', 'add vat', 'remove vat', '90000', 'invoice'],
    relatedSlugs: ['corporation-tax-calculator', 'hourly-to-salary-calculator', 'employer-ni-calculator'],
    pairedGuideSlug: 'corporation-tax-and-vat-uk',
    pairedGuideTitle: 'UK Corporation Tax & £90,000 VAT Threshold Guide',
    govUkSource: {
      label: 'GOV.UK: VAT Notice 700/1 registration thresholds',
      url: 'https://www.gov.uk/government/publications/vat-notice-7001-should-i-be-registered-for-vat/vat-notice-7001-supplement--2',
    },
    status: 'coming-soon',
  },
];

export function getSiloBySlug(slug: SiloSlug): SiloDefinition {
  const found = SILOS.find((s) => s.slug === slug);
  if (!found) {
    throw new Error(`Unknown silo slug: ${slug}`);
  }
  return found;
}

export function getToolsForSilo(slug: SiloSlug): ToolDefinition[] {
  return TOOLS.filter((t) => t.silo === slug || t.secondarySilos?.includes(slug));
}

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS.find((t) => t.slug === slug);
}
