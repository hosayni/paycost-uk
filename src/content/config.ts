import { defineCollection, z } from 'astro:content';

const guidesCollection = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    metaDescription: z.string(),
    h1: z.string(),
    category: z.enum([
      'HR & Absence Calculators',
      'Payroll & Employer Cost Calculators',
      'SME Tax & VAT Calculators',
      'Salary & Working Hours Calculators',
      'Contractor & Freelancer Calculators',
    ]),
    siloSlug: z.enum([
      'hr-calculators',
      'payroll-calculators',
      'sme-tax-calculators',
      'salary-calculators',
      'contractor-calculators',
    ]),
    primaryKeyword: z.string(),
    secondaryKeywords: z.array(z.string()),
    publishedDate: z.string(),
    lastVerified: z.string(),
    lastVerifiedLabel: z.string(),
    taxYearBadge: z.string(),
    readingTime: z.string(),
    answerFirstSummary: z.string(),
    govUkUpdateNote: z.string(),
    primaryToolSlug: z.string(),
    primaryToolLabel: z.string(),
    relatedToolSlugs: z.array(z.string()),
    relatedGuideSlugs: z.array(z.string()),
    govUkSources: z.array(
      z.object({
        label: z.string(),
        url: z.string().url(),
      })
    ),
    faqs: z.array(
      z.object({
        question: z.string(),
        answer: z.string(),
      })
    ),
  }),
});

export const collections = {
  guides: guidesCollection,
};
