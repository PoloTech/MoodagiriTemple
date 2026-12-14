# Design

## Context

See `proposal.md` for motivation. This design captures a specific, detailed critique the
user provided (concrete layout order, exact hex values, named webfonts) rather than
proposing a fresh direction — the decisions below are the user's own specification, recorded
here as the source of truth per the project's design-before-implementation rule.

## Goals / Non-Goals

**Goals:**
- Give the home page an actual content spine; stop burying inner-page content below a
  full-viewport hero.
- Fix concrete accessibility failures (gold-on-cream contrast, non-interactive slide
  controls with no pause, system-font fallback inconsistency).
- Replace placeholder text content with the real facts now available; replace gradient image
  placeholders with real stand-in photography.

**Non-Goals:**
- No donation/contribution UI (explicitly deferred again).
- No real temple photography (none exists yet) — stand-in stock photos only.
- No Malayalam translation (still deferred from v1).
- No new JS framework/library — webfonts are static files, not a dependency.

## Decisions

### Content-spine order (home page)

Hero (trimmed to ~85vh) → Darshan strip (timings/next festival/location, overlapping hero by
~40px) → Story teaser (asymmetric 2-col, image 5:4 + text) → Deities preview (3-up, 3:4
portrait cards) → Festivals preview (horizontal rows, not cards) → Gallery teaser (6-image
loose grid) → Visit CTA band (map crop + directions link).

**Why this order**: timings/location is the single highest-utility fact for a temple visitor
and earns the above-the-fold position right after the hero; story → deities → festivals
mirrors how a visitor would naturally want to learn about the place before deciding to visit;
gallery and visit-CTA close the page as a soft conversion point toward the Visit page.

**Alternative considered**: keeping hero-then-footer and relying entirely on nav — rejected
because a visitor who never clicks a nav link currently learns nothing about the temple at
all, which is the single biggest gap the critique identified.

### Inner-page header: compact, not full-viewport

Inner pages (History/Deities/Events/Visit) get a ~40vh header (one image + page title)
instead of the current 100vh `HeroSlider`-style treatment, so content is reachable without a
full scroll. The Home page keeps its full hero — that's the one page where a grand opening
moment is earned; inner pages are task-oriented (learn a fact, plan a visit) and should get
to the point.

**Why a new shared header component instead of reusing `HeroSlider`**: `HeroSlider` is
specifically the 3-slide auto-rotating experience for the home page's "wow" moment; forcing
every inner page through the same component (just shorter) would carry its slideshow/dot/
accessibility machinery into contexts that don't need it. A new, much simpler
`PageHeader.astro` (single image + title, no rotation) is the right-sized tool for a 40vh
static header.

### Visit page: two columns with a sticky info card

Main content (left) + `position: sticky` card (right) holding timings/address/map — the
"trip planning" pattern users expect. Sticky card collapses to a normal (non-sticky) block
above/below content on narrow viewports (no room for a meaningful sticky column under ~900px).

### Brand mark and hero silhouette

Replace the star SVG (reads as a rating widget, not a temple) with a simple gopuram-profile
glyph — a small set of stacked, tapering rectangles with a kalash-dot finial, matching the
*intended* silhouette shape at icon scale (34px). The hero's large silhouette graphic gets
the same tapering-tiers treatment at full scale, replacing the current even-width "city
block" rectangles, so both the icon and the hero graphic read consistently as "temple," not
"skyline." Both remain placeholder-grade graphics (vector shapes, not photography) until
real photos exist, but they're now a *correct* placeholder shape rather than an incidental
one.

### Hero slideshow accessibility

Replace the 3 non-interactive `<span class="dot">` indicators with real `<button>` elements:
`aria-label="Go to slide N"`, `onclick` jumps the CSS animation state to that slide (toggle a
`data-active-slide` attribute on the container; CSS keys off `[data-active-slide="N"] .hero-slide:nth-child(N)`
rather than relying purely on the auto-advancing keyframe timing). Add a pause/resume toggle
button (`aria-pressed`, label text toggles "Pause slideshow" / "Resume slideshow") that adds/
removes a class pausing the CSS animation (`animation-play-state: paused`). This satisfies
WCAG 2.2.2 (Pause, Stop, Hide) — currently violated since the slideshow auto-advances
indefinitely with no user control.

Remove the "Scroll" cue entirely rather than repositioning it — the shortened 85vh hero
already lets the next section peek above the fold, making the cue redundant, and removing it
is the simplest fix for the mobile button-collision the user found.

### Theme token changes

| Token | Old | New | Rationale |
|---|---|---|---|
| `--gold` | `#efb83d` | `#d9a23c` | Less neon at large display sizes |
| `--night` | `#2b130f` | `#1e0e0b` | Deeper base, sharper contrast against gold |
| `--sandstone` (new) | — | `#f3e7d3` | Mid-tone plane for alternating light sections |
| `--charcoal-plum` (new) | — | `#2f1b1a` | Mid-tone plane for card surfaces (distinct from `--night`) |

**Gold-as-text ban on light backgrounds**: `--gold`/`--gold-soft` remain valid for rules,
dividers, icon fills, and text on dark/`--on-dark` surfaces (contrast already acceptable
there), but are no longer used as text color on `--cream`/`--sandstone` backgrounds. Small
text on light backgrounds uses `--crimson-deep` or `--ink` instead. This is a find-and-fix
pass across `global.css` and every component's scoped `<style>` block — primarily `.eyebrow`
when it appears inside a light (non-`alt-bg`) section, and any inline gold text color in
`HistoryFeature.astro`/`EventRow.astro`/`InfoGrid.astro` that currently sits on a light
background.

Dark theme (`:root[data-theme="dark"]`, `@media (prefers-color-scheme: dark)`) values get
the equivalent retune so the same contrast rule holds in both themes — not just copy-pasted
light-mode fixes.

### Self-hosted webfonts: Fraunces + Instrument Sans

Both are open-source (SIL OFL 1.1), support self-hosting (no CDN link required — consistent
with the project's existing no-webfont-CDN constraint). Download static `.woff2` files for
the weights actually used (display: ~400/500 for headings and italic for the hero's emphasis
word; body: ~400/600) into `public/fonts/`, declare `@font-face` with `font-display: swap` in
`global.css`, and replace the `--font-display`/`--font-body` custom-property values with the
new font-family names, keeping a plain `serif`/`sans-serif` fallback for the brief window
before the webfont loads.

**Why over keeping the system stack**: the current `Didot, "Big Caslon", ...` chain only
resolves to its intended face on macOS/iOS; Windows and most Linux visitors silently get
`Bodoni MT` or a generic serif, meaning most visitors never see the designed typographic
voice at all. A single self-hosted pair guarantees the same voice everywhere.

**Alternative considered**: a variable font file to cover all weights in one download —
deferred as unnecessary complexity for a 5-weight-total need; static per-weight files are
simpler to reason about and the total payload difference is negligible at this scale.

### Image-sourcing dependency

Real royalty-free stock photography must be supplied by the user (direct URLs or files) for:
hero slides (3), history entries (3), deity profile(s), and the new gallery teaser (6). This
is requested mid-implementation, not a blocker for the rest of the change — every other task
proceeds first. If images aren't supplied by the time image-dependent components are
otherwise ready, those components render a solid muted-fill block (no visible "placeholder"
text, unlike the current gradient-wash-plus-label treatment) as a clean interim state.

## Risks / Trade-offs

- **[Risk]** Hand-coding slide-jump/pause JS interactivity adds a small amount of
  client-side JS where there was none before (previously pure CSS animation) →
  **Mitigation**: kept minimal (a few lines toggling a data-attribute and a CSS class), no
  new dependency, consistent with the project's "minimize JS payload" goal — this is the
  smallest JS footprint that satisfies the WCAG requirement.
- **[Risk]** Self-hosted webfont files add page weight vs. the current system-font-only
  approach → **Mitigation**: `.woff2` only (smallest modern format), `font-display: swap`
  avoids a blocking render, and only the actually-used weights are included — a few hundred
  KB total, acceptable for the typographic-consistency gain.
- **[Risk]** Stock photography supplied by the user may vary in aspect ratio/quality →
  **Mitigation**: components use `object-fit: cover` with fixed aspect-ratio containers
  (already the pattern for the 4:5/3:4 image boxes), so inconsistent source dimensions don't
  break layout.
- **[Risk]** Sticky Visit-page card could overlap footer content on short viewports →
  **Mitigation**: `position: sticky` with both a `top` and appropriate `max-height`/
  `overflow` handling, verified visually at common short-viewport sizes during Phase 6.

## Migration Plan

- No data migration (static content files only). Deploy is the existing GitHub Actions →
  GitHub Pages pipeline, unchanged.
- Rollout order: this PR ships as one deploy once merged (content + layout + theme are
  tightly coupled — e.g. new layout components reference new theme tokens — splitting further
  would leave the site in a visually inconsistent intermediate state).
- Rollback: revert the merge commit; the previous (already-hotfixed) version remains fully
  functional.

## Open Questions

None blocking. Image sourcing (see above) is a known, tracked dependency, not an open
question — the fallback behavior is already decided.
