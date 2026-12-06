# CalcGrid UK

100% client-side UK HR, Payroll & SME Tax Calculator Hub built with Astro 5, React Islands, Tailwind CSS v4, and TypeScript — verified against 2026/27 & confirmed April 2027 GOV.UK statutory rates.

## Commands

```bash
npm run dev           # Start local dev server
npm run build         # Build static site to dist/
npm run preview       # Preview dist/ locally
npm run check         # Run astro check
npm run verify:math   # Verify all 2026/27 UK math engines
npm run verify:guides # Verify guide word counts & internal links
npm run verify:seo    # Audit built dist/ SEO, JSON-LD, and 0 KB JS static pages
```

## Cloudflare Pages Deployment

- **Build command**: `npm run build`
- **Build output directory**: `dist`
- **Site config**: `src/data/siteConfig.ts` (`SITE_NAME`, `SITE_URL`)
