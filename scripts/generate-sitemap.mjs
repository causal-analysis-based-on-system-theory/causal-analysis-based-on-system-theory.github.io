#!/usr/bin/env node
// Writes the sitemaps from the locale list in src/lib/locales.js:
//   static/sitemap.xml                a sitemap index that lists every locale's sitemap
//   static/<slug>/sitemap.xml         one sitemap per locale (its landing page and each
//                                     H2 section is one page, so one URL), with complete
//                                     hreflang alternates (xhtml:link) for every locale
// Each file is far under 50 MB and 50,000 URLs. Runs on every build. URLs end in "/"
// to match `trailingSlash = 'always'`.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://causal-analysis-based-on-system-theory.github.io';
const source = readFileSync(path.join(root, 'src/lib/locales.js'), 'utf8');
const values = [...(/export const LOCALES = \[([^\]]*)\]/.exec(source)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
const slugs = [...new Set(values.map((v) => (v === 'en' ? 'en-001' : v.toLowerCase().replace(/_/g, '-'))))].sort();
const tag = (slug) => {
	const [l, r] = slug.split('-');
	return /^\d{3}$/.test(r) ? l : `${l}-${r.toUpperCase()}`;
};
const today = new Date().toISOString().slice(0, 10);
const alternates = slugs.map((s) => `    <xhtml:link rel="alternate" hreflang="${tag(s)}" href="${SITE}/${s}/"/>`);
alternates.push(`    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/en-001/"/>`);

for (const slug of slugs) {
	mkdirSync(path.join(root, 'static', slug), { recursive: true });
	writeFileSync(
		path.join(root, 'static', slug, 'sitemap.xml'),
		['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">', '  <url>', `    <loc>${SITE}/${slug}/</loc>`, ...alternates, '  </url>', '</urlset>', ''].join('\n')
	);
}
writeFileSync(
	path.join(root, 'static/sitemap.xml'),
	['<?xml version="1.0" encoding="UTF-8"?>', '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...slugs.map((s) => `  <sitemap><loc>${SITE}/${s}/sitemap.xml</loc><lastmod>${today}</lastmod></sitemap>`), '</sitemapindex>', ''].join('\n')
);
console.log(`Wrote static/sitemap.xml and ${slugs.length} locale sitemaps.`);
