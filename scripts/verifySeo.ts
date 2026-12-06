import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SITE_URL } from '../src/data/siteConfig';
import { SILOS, TOOLS } from '../src/data/toolsRegistry';

const projectRoot = path.resolve(import.meta.dirname, '..');
const distDir = path.join(projectRoot, 'dist');

assert.ok(fs.existsSync(distDir), 'dist/ directory not found — run npm run build first.');

function walkHtmlFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results.sort();
}

function htmlFileToRoute(filePath: string): string {
  const rel = path.relative(distDir, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  return `/${rel.replace(/\.html$/, '')}`;
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

// 1. Verify required static files exist in dist/
for (const required of [
  '_headers',
  'robots.txt',
  'llms.txt',
  'favicon.svg',
  'sitemap-index.xml',
  'sitemap-0.xml',
  '404.html',
]) {
  assert.ok(fs.existsSync(path.join(distDir, required)), `Missing dist/${required}`);
}
console.log('✓ Production static files (_headers, robots.txt, llms.txt, sitemaps, 404.html) present');

// 2. Verify sitemap-0.xml lists exactly 33 Vague-1 URLs and excludes /404
const sitemapXml = fs.readFileSync(path.join(distDir, 'sitemap-0.xml'), 'utf8');
const sitemapLocs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
assert.equal(sitemapLocs.length, 33, `Expected 33 sitemap URLs, found ${sitemapLocs.length}`);
assert.ok(!sitemapLocs.some((loc) => loc.endsWith('/404')), '404 page must NOT appear in sitemap');
console.log('✓ sitemap-0.xml contains exactly 33 URLs and excludes /404');

// 3. Collect all HTML files
const allHtmlFiles = walkHtmlFiles(distDir);
const indexableHtmlFiles = allHtmlFiles.filter((f) => path.relative(distDir, f) !== '404.html');
assert.equal(indexableHtmlFiles.length, 33, `Expected 33 indexable HTML pages, found ${indexableHtmlFiles.length}`);

// Verify 404.html has noindex and 0 JS
const html404 = fs.readFileSync(path.join(distDir, '404.html'), 'utf8');
assert.match(html404, /<meta\s+name="robots"\s+content="noindex,\s*nofollow"/i, '404.html missing noindex');

const validRoutes = new Set<string>(allHtmlFiles.map(htmlFileToRoute));
const titles = new Map<string, string>();
const descriptions = new Map<string, string>();

const toolSlugs = new Set(TOOLS.map((t) => `/${t.slug}`));
const siloSlugs = new Set(SILOS.map((s) => `/${s.slug}`));
const trustSlugs = new Set(['/about', '/privacy', '/disclaimer', '/methodology']);

// Check static zero-JS routes (guides, /guides, silos, trust pages, 404)
for (const filePath of allHtmlFiles) {
  const route = htmlFileToRoute(filePath);
  const html = fs.readFileSync(filePath, 'utf8');
  const isCalculator = toolSlugs.has(route);
  const isHomepage = route === '/';

  if (!isCalculator && !isHomepage) {
    // Only JSON-LD scripts allowed on static routes
    const scriptTags = [...html.matchAll(/<script\b([^>]*)>/gi)];
    const nonJsonLdScripts = scriptTags.filter(
      (m) => !/type=["']application\/ld\+json["']/i.test(m[1])
    );
    assert.equal(
      nonJsonLdScripts.length,
      0,
      `Static route ${route} must have 0 client JS <script> tags, found ${nonJsonLdScripts.length}`
    );
  }
}
console.log('✓ Strict 0 KB client JS confirmed on all 21 non-calculator static routes (10 guides, /guides, 5 hubs, 4 trust, /404)');

// 4. Audit all 33 indexable pages for lang, title, description, canonical, slug years, JSON-LD & internal links
let totalInternalLinksChecked = 0;

for (const filePath of indexableHtmlFiles) {
  const route = htmlFileToRoute(filePath);
  const html = fs.readFileSync(filePath, 'utf8');

  // No hardcoded years in slugs
  assert.ok(!/202\d/.test(route), `Hardcoded year found in URL route: ${route}`);

  // lang="en-GB"
  assert.match(html, /<html[^>]*\blang="en-GB"/i, `${route} missing lang="en-GB"`);

  // Unique <title>
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  assert.ok(titleMatch && titleMatch[1].trim().length > 0, `${route} missing <title>`);
  const title = decodeHtmlEntities(titleMatch[1].trim());
  assert.ok(!titles.has(title), `Duplicate <title> "${title}" on ${route} and ${titles.get(title)}`);
  titles.set(title, route);

  // Unique <meta name="description">
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
  assert.ok(descMatch && descMatch[1].trim().length > 20, `${route} missing or too short meta description`);
  const desc = decodeHtmlEntities(descMatch[1].trim());
  assert.ok(!descriptions.has(desc), `Duplicate meta description on ${route} and ${descriptions.get(desc)}`);
  descriptions.set(desc, route);

  // Self-referencing canonical
  const expectedCanonical = route === '/' ? `${SITE_URL}/` : `${SITE_URL}${route}`;
  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  assert.ok(canonicalMatch, `${route} missing <link rel="canonical">`);
  assert.equal(
    canonicalMatch[1],
    expectedCanonical,
    `${route} canonical mismatch: got ${canonicalMatch[1]}, expected ${expectedCanonical}`
  );
  assert.ok(sitemapLocs.includes(expectedCanonical), `${expectedCanonical} missing from sitemap-0.xml`);

  // JSON-LD validation
  const ldMatches = [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)];
  assert.ok(ldMatches.length >= 1, `${route} missing JSON-LD script`);
  const graphTypes = new Set<string>();
  const graphNodes: Record<string, unknown>[] = [];

  for (const m of ldMatches) {
    const parsed = JSON.parse(m[1]) as { '@graph'?: Record<string, unknown>[]; '@type'?: string };
    const nodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
    for (const node of nodes) {
      if (typeof node['@type'] === 'string') {
        graphTypes.add(node['@type']);
      }
      graphNodes.push(node);
    }
  }

  if (route === '/') {
    assert.ok(graphTypes.has('WebSite'), 'Homepage missing WebSite JSON-LD');
  } else if (toolSlugs.has(route)) {
    assert.ok(graphTypes.has('WebApplication'), `${route} missing WebApplication JSON-LD`);
    assert.ok(graphTypes.has('FAQPage'), `${route} missing FAQPage JSON-LD`);
    assert.ok(graphTypes.has('BreadcrumbList'), `${route} missing BreadcrumbList JSON-LD`);
  } else if (route.startsWith('/guides/')) {
    assert.ok(graphTypes.has('Article'), `${route} missing Article JSON-LD`);
    assert.ok(graphTypes.has('FAQPage'), `${route} missing FAQPage JSON-LD`);
    assert.ok(graphTypes.has('BreadcrumbList'), `${route} missing BreadcrumbList JSON-LD`);
    const articleNode = graphNodes.find((n) => n['@type'] === 'Article');
    assert.ok(articleNode?.datePublished && articleNode?.dateModified, `${route} Article JSON-LD missing dates`);
  } else if (siloSlugs.has(route)) {
    assert.ok(graphTypes.has('FAQPage'), `${route} missing FAQPage JSON-LD`);
    assert.ok(graphTypes.has('BreadcrumbList'), `${route} missing BreadcrumbList JSON-LD`);
  } else if (trustSlugs.has(route) || route === '/guides') {
    assert.ok(graphTypes.has('BreadcrumbList'), `${route} missing BreadcrumbList JSON-LD`);
  }

  // Verify every internal href="/..." exists in dist/
  const hrefMatches = [...html.matchAll(/\bhref="(\/[^"]*)"/gi)];
  for (const hm of hrefMatches) {
    const rawHref = hm[1];
    if (rawHref.startsWith('//')) continue;
    const cleanTarget = rawHref.split('#')[0].split('?')[0];
    if (!cleanTarget) continue;
    totalInternalLinksChecked += 1;
    const normalized = cleanTarget === '/' ? '/' : cleanTarget.replace(/\/+$/, '');
    const existsAsRoute = validRoutes.has(normalized);
    const existsAsFile = fs.existsSync(path.join(distDir, normalized.replace(/^\//, '')));
    assert.ok(
      existsAsRoute || existsAsFile,
      `Broken internal href="${rawHref}" found on ${route}`
    );
  }
}

console.log(`✓ All 33 indexable pages passed unique title/description, lang="en-GB", canonical, and JSON-LD validation`);
console.log(`✓ Verified ${totalInternalLinksChecked} internal href links across dist/ with 0 broken links`);
