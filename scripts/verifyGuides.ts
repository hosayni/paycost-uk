import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const projectRoot = path.resolve(import.meta.dirname, '..');
const guidesDir = path.join(projectRoot, 'src', 'content', 'guides');
const pagesDir = path.join(projectRoot, 'src', 'pages');

const guideFiles = fs
  .readdirSync(guidesDir)
  .filter((f) => f.endsWith('.md'))
  .sort();

assert.ok(guideFiles.length > 0, 'Expected at least one markdown guide in src/content/guides');

// Collect all valid static internal routes currently in src/pages + src/content/guides
const staticRoutes = new Set<string>(['/']);
for (const entry of fs.readdirSync(pagesDir, { withFileTypes: true })) {
  if (entry.isFile() && entry.name.endsWith('.astro')) {
    const slug = entry.name.replace(/\.astro$/, '');
    staticRoutes.add(slug === 'index' ? '/' : `/${slug}`);
  }
}
staticRoutes.add('/guides');
for (const gf of guideFiles) {
  staticRoutes.add(`/guides/${gf.replace(/\.md$/, '')}`);
}

let allPassed = true;

for (const file of guideFiles) {
  const fullPath = path.join(guidesDir, file);
  const raw = fs.readFileSync(fullPath, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  assert.ok(match, `Missing YAML frontmatter in ${file}`);

  const body = match[2];
  // Strip markdown syntax tokens lightly without dropping real words
  const words = body
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_`|\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  const linkMatches = [...body.matchAll(/\[[^\]]+\]\((\/[^)#\s]+)\)/g)].map((m) => m[1]);
  const brokenLinks = linkMatches.filter((href) => !staticRoutes.has(href));

  const wordOk = words.length >= 900 && words.length <= 1500;
  const linkCountOk = linkMatches.length >= 5;
  const linksValid = brokenLinks.length === 0;

  if (!wordOk || !linkCountOk || !linksValid) {
    allPassed = false;
  }

  console.log(
    `${wordOk && linkCountOk && linksValid ? '✓' : '✗'} ${file}: ${words.length} words | ${linkMatches.length} internal links` +
      (brokenLinks.length ? ` | BROKEN: ${brokenLinks.join(', ')}` : '')
  );
}

assert.ok(allPassed, 'One or more guides failed the 900–1,500 word count or internal-link check.');
console.log(`\nAll ${guideFiles.length} guides passed word count (900–1,500) and link integrity checks.`);
