#!/usr/bin/env node
// Writes static/llms.txt and static/llms.json from the LOCALES array in src/lib/locales.js.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://causal-analysis-based-on-system-theory.github.io';
const REPO = 'https://github.com/causal-analysis-based-on-system-theory/causal-analysis-based-on-system-theory';
const TITLE = 'Causal Analysis based on System Theory (CAST)';
const SUMMARY =
  'CAST is an accident analysis technique that maximizes learning from accidents and incidents, based on STAMP and STPA, from Nancy G. Leveson\'s CAST Handbook.';
const source = readFileSync(path.join(root, 'src/lib/locales.js'), 'utf8');
const values = [...(/export const LOCALES = \[([^\]]*)\]/.exec(source)?.[1] ?? '').matchAll(/'([^']+)'/g)].map((m) => m[1]);
const slugs = [...new Set(values.map((v) => (v === 'en' ? 'en-001' : v.toLowerCase().replace(/_/g, '-'))))].sort();

const txt = [
  `# ${TITLE}`,
  '',
  `> ${SUMMARY} Source: ${REPO}`,
  '',
  '## Guide',
  '',
  `- [CAST guide (English)](${SITE}/en-001/): perspectives, goals, analysis steps, controls, STAMP, STPA, safety culture, terminology`,
  '',
  '## Translations',
  '',
  ...slugs.map((s) => `- [${s}](${SITE}/${s}/)`),
  ''
].join('\n');
const json = { name: TITLE, summary: SUMMARY, site: SITE, repository: REPO, locales: slugs.map((s) => ({ locale: s, url: `${SITE}/${s}/` })) };
writeFileSync(path.join(root, 'static/llms.txt'), txt);
writeFileSync(path.join(root, 'static/llms.json'), JSON.stringify(json, null, 2) + '\n');
console.log(`Wrote static/llms.txt and static/llms.json (${slugs.length} locales).`);
