# Deal-to-Ledger — Site Redesign: Architecture, UX & Implementation Plan

The `deal-to-ledger/` directory is a production-grade, dependency-free static platform explaining the end-to-end
financial transaction lifecycle, from execution to accounting and regulatory reporting.

---

## 1. Information Architecture

```
deal-to-ledger/
├── index.html              Hero · stats · why-it-matters · module map · recruiter section
├── lifecycle.html          Trade Lifecycle Explorer (11 interactive stages)
├── asset-classes.html      10 asset-class modules (tabbed)
├── architecture.html       Enterprise systems architecture (SVG diagram + integration patterns)
├── lineage.html            Data Lineage Explorer (clickable node graph)
├── exceptions.html         Exception Management Center (6 exception classes)
├── reporting.html          Financial Reporting Layer (journal entries → statements)
├── regulatory.html         EMIR · MiFID II · SFTR · CFTC · SEC
├── learn.html              Learning Hub (3 quiz tracks, badges, study paths)
├── assets/css/style.css    Design system (single source of visual truth)
├── assets/js/data.js       Content data layer (all domain content, editable without touching markup)
├── assets/js/main.js       Interaction layer (renderers + behaviours)
├── sitemap.xml / robots.txt
```

**Navigation model:** flat top-nav (8 entries + CTA) — every page is one click from every other page.
Breadcrumbs on subpages. Footer groups links by intent: Explore / Operate / Learn.

## 2. UX Flow (the six-question spine)

Every module answers the same interrogation, which mirrors how the middle office actually works:

1. What is happening? 2. Why is it necessary? 3. What systems are involved?
4. What risks exist? 5. What controls mitigate them? 6. How is it reported?

This consistency is the storytelling differentiator: the site explains *why*, *what goes wrong*,
and *business/regulatory/accounting impact* — not just *what*.

## 3. Design System

- Palette: `#0a192f` (base) / `#172a45` (surface) / `#64ffda` (accent) / `#00d4ff` (highlight)
- Typography: Inter (UI) + IBM Plex Mono (data, tickers, labels) — Bloomberg-inspired scan-ability
- Glassmorphism cards, ambient grid backdrop, gradient text, animated ticker tape, count-up stats
- Accessibility: semantic landmarks, ARIA roles on tabs/panels, keyboard-operable lineage nodes,
  visible focus rings, `prefers-reduced-motion` support, WCAG-conscious text contrast on dark theme
- Responsive: 4/3/2/1-column adaptive grids, mobile drawer nav, horizontally scrollable diagrams/tables

## 4. Key Interactions

| Component | Behaviour |
|---|---|
| Lifecycle Explorer | 11-stage rail + detail panel; prev/next journey mode; visited-state tracking |
| Asset Classes | 10 tabbed modules with prev/next walk mode |
| Lineage Explorer | SVG node graph; click/Enter on any node swaps a detail card (source, transforms, controls, dependencies) |
| Exception Center | Filterable severity-tagged table (detection / impact / workflow / metrics) |
| Learning Hub | 3 quiz tracks, progress bar, score, gamified badges (First Blood → Ledger Master) |
| Homepage | Animated STP pipeline, count-up statistics, ticker tape, scroll-reveal |

## 5. SEO

- Per-page unique `<title>` + meta description targeting: trade lifecycle, deal to ledger, capital
  markets operations, settlement process, reconciliation, derivatives operations, post trade
  processing, financial market infrastructure, ledger accounting
- JSON-LD: `WebSite`, `ItemList`, `FAQPage`, `LearningResource`, `Course` (page-appropriate)
- Canonical URLs, OpenGraph/Twitter cards, `sitemap.xml`, `robots.txt`
- Internal linking: cross-module links in body copy (e.g. lineage → exceptions → reporting)

## 6. Performance & Scalability

- Zero runtime dependencies, no build step — deploys anywhere (GitHub Pages, Netlify, S3)
- Only external requests: two Google Font stylesheets (with `preconnect`); self-host for full
  independence if desired
- Content/data separated from presentation: `data.js` is the single content source — new lifecycle
  stages, asset classes or quiz tracks are data entries, not new markup
- Suggested evolution: migrate to Astro/Next.js if per-page code-splitting, MDX authoring or
  analytics-driven personalisation is needed; the data layer ports directly

## 7. Suggested Next Steps

1. Enable GitHub Pages for `deal-to-ledger/` (Settings → Pages → deploy from branch, root of `/deal-to-ledger`)
2. Update canonical/sitemap URLs if hosted on a custom domain
3. Add analytics (e.g. a privacy-friendly counter) and monitor quiz engagement
4. Extend `data.js`: deeper asset-class examples, per-jurisdiction regulatory timelines
5. Optional: PDF "cheat sheet" export of the lifecycle for recruiter hand-outs
