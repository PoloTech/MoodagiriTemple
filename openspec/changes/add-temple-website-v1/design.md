# Design

## Context

Greenfield static site (see `proposal.md` for the why/what). No existing code,
no backend, no CMS. Five content sections (home, history, deities, events,
visit-info) plus shared shell (nav/footer). Must deploy free on Cloudflare
Pages or Vercel, use vertical-slice code organization, and minimize JS payload.
This section covers the **technical architecture only** — stack, hosting,
folder structure, tooling. The visual design system (palette, typography,
mockups) is added as a separate section after this one is approved, per the
project's explicit two-step approval requirement.

## Goals / Non-Goals

**Goals:**
- Pick the smallest stack that supports rich static content, fast builds, and
  near-zero shipped JS, while still allowing islands of interactivity
  (gallery lightbox, scroll-reveal animation) later.
- Define a vertical-slice folder structure where each section owns its
  components, content, and styles.
- Pick a free hosting target with a trivial Git-push deploy flow.

**Non-Goals:**
- No backend, database, auth, or server-rendered logic.
- No CMS integration in v1 — content authored as local markdown/content
  collections, edited directly in the repo.
- No multi-language infrastructure in v1 (English-only; see proposal) —
  but content files should be structured per-section so a translation layer
  could be added later without restructuring.

## Decisions

### Framework: Astro

**Chosen over**: Next.js (static export), plain Vite + React/Vue, plain
hand-written HTML/CSS/JS.

- Astro ships zero JS by default and only hydrates explicit "islands" —
  directly matches the "minimal JS payload" and "rich UI without bloat" goals.
- Built-in **content collections** (type-checked markdown/MDX with schemas)
  are a natural fit for history/events/deity content — non-dev-friendly,
  versionable in Git, no CMS needed.
- File-based routing maps cleanly onto one route per section.
- Supports component islands in React/Vue/Svelte/Solid *or* plain
  Astro components — can add a lightweight gallery lightbox or scroll
  animation without adopting a full SPA framework.
- Next.js static export was rejected: heavier runtime assumptions, more
  opinionated routing/data-fetching machinery than a static content site
  needs — most of its value (ISR, API routes, server components) is unused
  here since there's no backend.
- Plain Vite + React was rejected: would require hand-rolling what Astro's
  content collections give for free, and ships more JS by default for an
  otherwise static page.
- Hand-written HTML/CSS/JS was rejected: no templating/componentization
  would make 5 sections + shared shell repetitive to maintain, and content
  collections' type safety is valuable given content arrives incrementally.

### Hosting: Cloudflare Pages

**Chosen over**: Vercel.

- Both have workable free tiers for a static Astro site; the deciding
  factors are a closer fit, not a hard blocker on Vercel:
  - Cloudflare Pages: unlimited bandwidth on free tier (Vercel's free tier
    caps bandwidth), generous build minutes, first-class static-site
    support, simple custom-domain + free SSL setup, global CDN.
  - Vercel: richer built-in image optimization and analytics, but those are
    less critical here since Astro handles image optimization itself
    (`<Image />`) and a temple site doesn't need heavy analytics in v1.
- Deploy flow is the same shape either way: connect the Git repo, auto-deploy
  on push to `main`, preview deploys on branches/PRs.
- If a future need (e.g. serverless functions for a contact form) arises,
  Cloudflare Pages Functions cover that without switching platforms.

### Vertical slice structure

```
src/
  pages/                   # Astro file-based routes (thin — compose from features/)
    index.astro             -> home
    history.astro
    deities.astro
    events.astro
    visit.astro
  features/
    home/
      components/
      content/              # local data for home (highlights, hero copy)
    history/
      components/
      content/               # history timeline entries (content collection)
    deities/
      components/
      content/
    events/
      components/
      content/               # festival/event entries (content collection)
    visit-info/
      components/
      content/               # timings, location, contact as structured data
  shared/
    components/              # Nav, Footer, Layout, Seo, motifs (shared chrome only)
    styles/                  # design tokens (palette, type scale, spacing) — global.css
    content/
      config.ts               # Astro content collection schemas
public/
  images/                     # static image assets (real photos + placeholders)
```

- Each `features/<slice>/` folder owns everything specific to that section.
  `pages/*.astro` files stay thin — they import and compose from the
  matching feature folder, so routing is decoupled from slice internals.
- Only genuinely cross-cutting things (nav, footer, design tokens, base
  layout) live in `shared/` — kept deliberately small to avoid it becoming
  a dumping ground.
- Content collections (`shared/content/config.ts` + per-feature `content/`)
  give type-checked frontmatter for history timeline entries and events,
  catching content mistakes at build time.

### Tooling

- Package manager: `npm` (already available, no need to introduce pnpm/yarn
  for a project this size).
- Formatting: Prettier with the official `prettier-plugin-astro`. No ESLint
  config beyond Astro's defaults — avoid tooling overhead disproportionate
  to project size.
- Images: Astro's built-in `<Image />` / `<Picture />` for automatic
  optimization (responsive sizes, modern formats) — no external image CDN
  needed.
- Animation: CSS-first (transitions, `@keyframes`, scroll-driven animation
  via CSS where supported) plus Astro's built-in View Transitions for
  page-to-page transitions. Add a small JS animation library (e.g. a few KB
  scroll-reveal utility) only if CSS alone can't achieve the agreed motion
  design — decide once the visual design section defines what motion is
  actually needed.
- No testing framework in v1 — static content site, no business logic to
  unit test. Visual/manual QA (per the project's QA phase) substitutes for
  automated tests at this scale.

### CI/Deploy

- Connect the GitHub repo directly to Cloudflare Pages (dashboard or
  `wrangler pages project create`). Push to `main` → production deploy;
  push to any other branch/PR → preview deploy. No custom CI pipeline
  needed — Cloudflare builds Astro out of the box (`npm run build`,
  output directory `dist/`).

## Risks / Trade-offs

- **[Risk]** Astro is less familiar than Next.js/plain React to some
  developers → **Mitigation**: Astro's component syntax is HTML-like and
  the project is small; ramp-up cost is low, and docs/examples are strong
  for exactly this use case (content-driven marketing sites).
- **[Risk]** Content collections add a small amount of schema-definition
  overhead up front → **Mitigation**: schemas are simple (title, date,
  body, image) and pay for themselves once events/history entries exceed a
  handful of items.
- **[Risk]** Cloudflare Pages free tier could change terms → **Mitigation**:
  static Astro output (`dist/`) is portable; switching to Vercel or Netlify
  later is a config change, not a rewrite, since there's no platform-specific
  runtime code.
- **[Risk]** No automated tests means visual regressions could slip through
  → **Mitigation**: the planned QA validation phase does manual review
  against `design.md` before each change is archived; revisit automated
  visual regression testing if the site grows significantly.

## Open Questions

None — all decisions needed to unblock the visual design phase and
implementation have been made above. Content specifics (exact history text,
deity details, event dates, real photos) remain pending from the user per
`proposal.md`, but do not block architecture or visual design work.

## Visual Design System (approved)

Rendered reference mockup: `mockups/home-draft.html` (also published as a
live Artifact during design review). Approved after two revision rounds —
v1 (muted architectural palette) was rejected outright; v2 (grand,
photo-realistic, saffron/crimson/gold) was approved after tuning for a
rotating hero slider, a warmer color balance, and a more distinctive display
typeface.

### Color palette

Defined as CSS custom properties, light and dark variants both designed
(not auto-inverted):

| Token | Light hex | Dark hex | Usage |
|---|---|---|---|
| `--night` | `#2B130F` | `#140907` | Dark section backgrounds (deities, visit info, footer) |
| `--night-soft` | `#3D1D15` | `#241210` | Slightly lighter dark panels (visit-info cells) |
| `--crimson` | `#C42A2E` | `#E8536E` | Secondary accent, event month labels |
| `--crimson-deep` | `#8A1F1A` | `#C23B4E` | Gradient shadows, deep accents |
| `--saffron` | `#EF7B1F` | `#F2954F` | Primary warm accent — dominant in hero/gradients |
| `--gold` | `#EFB83D` | `#F3C457` | CTA buttons, highlight accents, active states |
| `--gold-soft` | `#F6D27A` | `#F7D788` | Eyebrows/labels on dark backgrounds |
| `--cream` | `#FEF8EC` | `#1A0E0A` | Light section background / page base (flips with theme) |
| `--ink` | `#33201A` | `#F8EBDD` | Primary text |
| `--ink-soft` | `#6B4B3C` | `#D9B298` | Secondary/muted text |
| `--on-dark` | `#FEF8EC` (both themes) | — | Text on surfaces that stay dark in both themes (nav, footer, hero, dark-toned cards) — does NOT flip with theme |
| `--on-dark-dim` | `#F7E9C8` (both themes) | — | Muted variant of `--on-dark` for the same always-dark surfaces |

Saffron and gold are intentionally the dominant warm notes; crimson/night
are used for depth and grounding rather than dominating the palette (first
draft over-indexed on dark crimson and was rejected for feeling too heavy).

### Typography

- **Display** (headlines, `h1`/`h2`/`h3`): `Didot, 'Big Caslon', 'Bodoni MT',
  'Hoefler Text', 'Iowan Old Style', 'Noto Serif Display', serif` — a tall,
  high-contrast serif chosen for editorial/magazine-grade character over a
  generic Georgia/Times default (explicit user feedback: "headline serif
  feels generic"). Rendered at `font-weight: 400` since Didot's contrast
  carries weight on its own; hero `h1` uses `clamp(3.2rem, 8vw, 6.4rem)`.
- **Body**: `'Avenir Next', 'Segoe UI', -apple-system, sans-serif` — clean
  humanist sans for readability against the display serif's drama.
- **Eyebrows/labels**: body sans, uppercase, `letter-spacing: 0.22em`,
  gold-colored — used for section kickers ("Our Story", "Festivals", etc.)
  and the nav wordmark subtitle.
- No webfont CDN usage (Artifact/production CSP-safe) — relies on system
  font stacks only. If a licensed web font is wanted later for brand
  consistency across OSes, it must be self-hosted (not CDN-linked) and
  embedded via `@font-face` with a local file.

### Layout & motifs

- **Hero**: full-viewport-height auto-rotating slide show (3 slides,
  5s each, 15s cycle) standing in for grand temple photography until real
  photos are supplied — each slide is a distinct warm gradient "wash" plus
  a temple silhouette graphic anchored at the bottom. Pill-style dot
  indicators show rotation progress. Respects `prefers-reduced-motion`
  (freezes on slide 1, first dot shown active).
- **History**: alternating large photo-block / editorial-text spreads
  (magazine-style), one per timeline entry — not a plain vertical timeline.
- **Deities**: full-bleed photo-card grid, each card a gradient wash with a
  bottom text scrim (title + description), evoking devotional portrait
  photography.
- **Events**: editorial list rows (month in italic serif, title, description,
  gold gradient badge for event type) rather than a calendar grid.
- **Visit Info**: dark three-cell info grid (timings / location / dress
  code) plus a placeholder map band — kept on the dark `--night` background
  for contrast against the lighter content sections above it.
- **Section rhythm**: alternates light (`--cream`) and dark (`--night`)
  full-bleed section backgrounds rather than a single flat page background,
  reinforcing the "grand/dramatic" direction.
- Scroll-reveal via CSS `animation-timeline: view()` on a shared `.reveal`
  class — no JS animation library needed, consistent with the architecture's
  "minimal JS" goal. Falls back to static visibility under
  `prefers-reduced-motion`.

### Placeholder content convention

All invented copy, dates, and names in the mockup are visibly tagged
(`[Placeholder]` inline text, dashed-border `placeholder-tag` spans, or a
`frame-tag` note on image slots) so nothing reads as confirmed temple fact.
This convention carries into implementation: placeholder content in the
actual site must remain visibly/structurally distinguishable until the user
supplies real content, per `proposal.md`.

### Accessibility notes

- Both light and dark themes were designed with distinct, intentional
  token values (not a mechanical inversion) — contrast was checked visually
  during review for text against both the light-cream and dark-night
  grounds.
- `:focus-visible` outlines are defined on nav links, buttons, and other
  interactive elements (gold outline, 3px offset).
- All motion (hero slideshow, dot indicators, scroll-reveal) has a
  `prefers-reduced-motion: reduce` fallback.
- Implementation must carry forward real `alt` text for images once real
  photos replace the gradient placeholders — not yet applicable to the
  mockup since no `<img>` tags are used.
