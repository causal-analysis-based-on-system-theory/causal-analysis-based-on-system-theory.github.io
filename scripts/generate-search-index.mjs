#!/usr/bin/env node
// Writes static/search/<slug>.json, one search index per locale, from
// src/content/locales/<slug>/index.md: one record per H2 section (linking to
// its anchor). A locale's file contains only that locale's text, which keeps
// /<slug>/?<query> from ever matching another locale.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contentRoot = path.join(siteRoot, 'src/content/locales');
const outDir = path.join(siteRoot, 'static/search');

const plainText = (md) =>
	md
		.replace(/<!--[\s\S]*?-->/g, ' ')
		.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/<[^>]+>/g, ' ')
		.replace(/^\s{0,3}#{1,6}\s+/gm, '')
		.replace(/^\s*[-*+>]\s+/gm, '')
		.replace(/^\s*\d+\.\s+/gm, '')
		.replace(/[|`*_~]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
// Same slug rule as src/lib/server/locale-pages.js
const slugify = (text) =>
	text.trim().toLowerCase().replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{M}\p{N}\-_ ]/gu, '').replace(/ /g, '-');

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
for (const slug of readdirSync(contentRoot).sort()) {
	const file = path.join(contentRoot, slug, 'index.md');
	if (!existsSync(file)) continue;
	const md = readFileSync(file, 'utf8');
	const title = plainText((/^#\s+(.+)$/m.exec(md) ?? [, slug])[1]);
	const records = [];
	const parts = md.split(/^(?=## )/m);
	parts.forEach((part, i) => {
		const h = /^##\s+(.+?)\s*#*$/m.exec(part);
		const heading = i === 0 || !h ? title : plainText(h[1]);
		records.push({
			id: i === 0 ? 'index' : slugify(plainText(h?.[1] ?? '')),
			title: heading,
			section: title,
			kind: 'readme',
			url: i === 0 || !h ? `/${slug}/` : `/${slug}/#${slugify(plainText(h[1]))}`,
			headings: [],
			text: plainText(part)
		});
	});
	writeFileSync(path.join(outDir, `${slug}.json`), JSON.stringify({ locale: slug, records }));
	console.log(`${slug}: ${records.length} records`);
}
