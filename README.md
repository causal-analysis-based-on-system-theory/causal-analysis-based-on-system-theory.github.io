# Causal Analysis based on System Theory (CAST) — website

The published website for the [CAST](https://github.com/causal-analysis-based-on-system-theory/causal-analysis-based-on-system-theory) project. Live at <https://causal-analysis-based-on-system-theory.github.io/>.

Built with [SvelteKit](https://svelte.dev/docs/kit) (`@sveltejs/adapter-static`, fully prerendered) and the [Lily Design System](https://lilydesignsystem.com/) (headless components, theme/language/text-size/share pickers). Content is the Markdown in the parent repo's `locales/<locale>/index.md`, rendered at build time with [marked](https://marked.js.org/). English is the `en-001` locale.

```sh
pnpm install
pnpm run content   # sync ../locales, search indexes, llms.txt/json, sitemaps
pnpm run dev       # http://localhost:5173
pnpm run build     # prerender into build/
pnpm run verify    # crawl build/ for broken links and anchors
pnpm run check     # svelte-check
```

**Never hand-edit** `src/content/`, `static/search/`, `static/llms.*`, or any `sitemap.xml`: edit `../locales/` and run `pnpm run content`. Add a locale to `LOCALES` in `src/lib/locales.js` and to `src/lib/data/hero.js`.

This directory is published to its own repository with `git subtree`:

```sh
git subtree push --prefix=causal-analysis-based-on-system-theory.github.io site main
```

GitHub Actions (`.github/workflows/deploy.yml`) builds and deploys to GitHub Pages on every push to `main`.
