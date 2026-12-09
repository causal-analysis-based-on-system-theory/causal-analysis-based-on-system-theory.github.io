#!/usr/bin/env node
// Copies each locale's index.md (the translated README, the landing page) from
// ../locales/<slug>/index.md into src/content/locales/<slug>/index.md.
// Reads the parent monorepo, so it runs with `pnpm run content`; the copied
// files are committed. Never hand-edit src/content/locales/.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const localesRoot = path.resolve(siteRoot, '..', 'locales');
const outRoot = path.join(siteRoot, 'src/content/locales');

rmSync(outRoot, { recursive: true, force: true });
const slugs = readdirSync(localesRoot, { withFileTypes: true })
	.filter((e) => e.isDirectory() && /^[a-z]{2,3}-[a-z0-9]{2,3}$/.test(e.name))
	.map((e) => e.name)
	.sort();
let n = 0;
for (const slug of slugs) {
	const src = path.join(localesRoot, slug, 'index.md');
	if (!existsSync(src)) continue;
	mkdirSync(path.join(outRoot, slug), { recursive: true });
	copyFileSync(src, path.join(outRoot, slug, 'index.md'));
	n += 1;
}
console.log(`Synced ${n} locale(s) into src/content/locales/`);
