# Design

## Context

See `proposal.md` for motivation and the supersession relationship with
`update-site-content-and-layout`. This document is the single source of truth for the new
visual language — it replaces (does not append to) the "Visual Design System" sections of
both prior changes' `design.md` files for anything touching color, type, or placeholder
imagery. Architectural decisions from the prior change (Astro, vertical slices, Cloudflare/
GitHub Pages hosting, content collections, `withBase()` routing helper) are unaffected and
not repeated here.

## Goals / Non-Goals

**Goals:**
- Replace the color/type/placeholder-imagery system with the Kerala Sacred Heritage
  direction while preserving every existing architectural and accessibility decision.
- Add 3 new capabilities (Poojas & Offerings, Announcements, Gallery) using the same
  vertical-slice pattern as the existing 5 pages.
- Finally build the home-page content spine (planned twice before, never implemented).

**Non-Goals:**
- No real temple photography (none exists) — placeholder imagery only, honestly presented.
- No Malayalam content yet — only the font is prepared.
- No donation/payment UI (still out of scope, per every prior change in this project).
- No new JS framework or animation library.

## Decisions

### Color tokens

Full replacement of `src/shared/styles/global.css`'s `:root` custom properties:

| Token | Light hex | Replaces | Usage |
|---|---|---|---|
| `--temple-brown` | `#241613` | `--night` | Deep structural dark — nav, footer, dark sections |
| `--maroon-deep` | `#70252D` | `--night-soft` | Secondary dark surface, card backgrounds on dark sections |
| `--vermilion` | `#8B252B` | `--crimson` | Traditional accent, dated/event markers |
| `--vermilion-deep` | (derived, ~15% darker) | `--crimson-deep` | Gradient/shadow depth on dark surfaces |
| `--antique-gold` | `#C29A51` | `--saffron` + `--gold` | Restrained accent — rules, borders, dark-surface text/icons, CTA fill |
| `--antique-gold-soft` | (derived, ~20% lighter) | `--gold-soft` | Labels/eyebrows on dark surfaces |
| `--ivory` | `#F3EBDD` | `--cream` | Primary light surface / page base (flips with theme) |
| `--parchment` | `#E9DFC9` | `--sandstone` | Secondary light surface, alternating sections |
| `--stone` | `#B7AA96` | (new) | Muted borders, dividers, disabled/secondary text on light |
| `--charcoal` | `#292522` | `--ink` | Primary text on light surfaces |
| `--charcoal-soft` | (derived, ~35% lighter) | `--ink-soft` | Secondary/muted text on light surfaces |

`--on-dark`/`--on-dark-dim` (theme-invariant text for permanently-dark surfaces — nav,
footer, hero, dark cards) carry forward as a mechanism, repointed to `--ivory`/`--parchment`'s
light-mode values. The existing rule that `--antique-gold` must never be used as text color
on a light (`--ivory`/`--parchment`) background — only as a rule, border, icon fill, or on
dark surfaces — carries forward unchanged; this was a real WCAG failure fixed once already
this project (contrast ~1.7:1) and must not regress under the new palette. Use
`--vermilion`/`--charcoal` for small text on light backgrounds instead, mirroring the
existing `.eyebrow` pattern in `global.css`.

Dark-theme block (`:root[data-theme="dark"]` + matching `@media` query) gets independently
tuned equivalents — not a mechanical copy of light-mode values — continuing the established
pattern (e.g. deepen `--temple-brown` further, lift `--antique-gold` slightly for legibility
against a darker ground, same as the prior palette's dark-mode tuning).

### Typography

Replace `--font-display`/`--font-body` and add two new roles:

- `--font-display: "Playfair Display", Georgia, serif` — hero headline, major section titles.
- `--font-editorial: "Cormorant Garamond", Georgia, serif` — section introductions,
  pull-quotes, sub-headings one level below the main display face.
- `--font-body: "DM Sans", "Segoe UI", sans-serif` — primary reading text.
- `--font-utility: "Manrope", "Segoe UI", sans-serif` — nav links, buttons, eyebrows,
  captions, labels (replaces the body font's role in `.eyebrow`/nav/button contexts).
- `--font-malayalam: "Noto Serif Malayalam", serif` — imported via `@fontsource`, declared as
  a token now, not yet applied to any element (no Malayalam content exists). Documented here
  so a future change wiring up Malayalam content has zero font-loading work left to do.

All via `@fontsource` (self-hosted, OFL-1.1, confirmed available, zero dependencies, same
pattern as the current Fraunces/Instrument Sans imports in `Layout.astro`):
`@fontsource/playfair-display`, `@fontsource/cormorant-garamond`, `@fontsource/dm-sans`,
`@fontsource/manrope`, `@fontsource/noto-serif-malayalam`. Import only the weights actually
used (400/600/700 body-utility range; 400/500 + italic for display/editorial, matching the
weight-selection approach already used for Fraunces).

**Why four type roles instead of two**: the brief explicitly calls for an editorial feel with
clear hierarchy beyond "one display face, one body face" — Playfair Display's higher contrast
suits large one-off moments (hero, major titles) while Cormorant Garamond's lighter, more
text-friendly proportions suit recurring section introductions; splitting "body" from
"utility" (DM Sans vs. Manrope) gives navigation/labels a distinct, slightly more geometric
voice from long-form reading text, which is a common luxury-editorial convention (distinct
voices for "read this" vs. "act on this").

### Layout & motif language

- **No repeated section template.** Each home-page section gets distinct composition:
  hero (full-bleed, editorial alignment, layered imagery — not centered-heading-plus-two-
  buttons), darshan strip (horizontal band), story teaser (asymmetric 2-column), deities
  preview (architectural framing, not a generic 3-card grid), poojas teaser (list-like,
  distinct from deities' card treatment), festivals preview (horizontal date-chip rows,
  already planned in the prior change and kept), gallery teaser (asymmetric masonry, not a
  uniform grid), visit CTA (full-width band), announcements (compact strip, visually quiet).
- **Single-rule divider motif**: a thin `--antique-gold` or `--stone` hairline rule used
  consistently as a section-introduction device (already partially present as the "gold rule"
  in the prior change's story-teaser mockup) — replaces any instinct toward card borders or
  drop shadows as the primary separator.
- **Avoid excessive rounding**: corners stay sharp or minimally rounded (2-4px, matching the
  existing `.btn` radius already in `global.css`) — no generic `rounded-xl` card aesthetic.
- Inner pages (History/Deities/Events/Visit) keep the prior change's decision of a compact
  ~40vh page header (not full-viewport hero) — that structural decision is sound and not
  tied to the old color palette, just restyled.
- Visit page keeps the prior change's two-column/sticky-info-card decision — same rationale.

### Placeholder imagery

Replace every gradient-wash placeholder (`HeroSlider`, `HistoryFeature`, `DeityCard`, and new
Poojas/Gallery components) with a flat or very subtly textured warm fill derived from
`--stone`/`--parchment` (not a loud gradient), framed with a 1px `--antique-gold` hairline
border, inside the same fixed-aspect-ratio `object-fit: cover`-ready containers already
established. No visible "photo placeholder" text ships to production (the prior change's
Task Group 8 goal, finally executed here). Each placeholder-image component carries an
HTML comment (not visible, dev-only) noting what real asset should replace it, so a future
photo-integration pass has a checklist without needing to re-derive intent from code.

**Revised 2026-12-22 (supersedes the flat fills above):** every image slot now holds a
temporary illustration in a Kerala-mural style, drawn by `scripts/generate-art.mjs` into
`src/assets/art/`. They are deliberately not photorealistic, so none can be mistaken for the
real temple. Gallery tiles are tagged "Illustration" and the footer says the artwork is
illustrative. Section padding, gutters and content width now come only from the `--section-y`,
`--gutter` and `--content` tokens in `global.css`.

### Map

The Visit page and home visit band embed the temple's own Google Maps listing
(12.211468, 75.188243, supplied by the user). The pin and links live in `visit-info.ts`.

### New capability: Poojas & Offerings

`src/features/poojas/content/*.md` — schema: `name`, `timeReference`, `description`,
`sortOrder`, `isPlaceholder` (same shape as `events`). Entries:
1. **Monthly Pooja / Masa Pooja** — real, `isPlaceholder: false`. Reconciles the existing
   `events` collection's "Monthly Pooja" entry with the January 2027 notice's specific
   confirmation (first Sunday, 6:00–9:00 AM, next occurrence Jan 3 2027) — same recurring
   ritual, now with a confirmed time window in addition to the day-of-week pattern.
2–4. Generic placeholder entries (e.g. Abhishekam, Archana, Vilakku) — `isPlaceholder: true`,
   clearly tagged, since the notice doesn't itemize a standing offerings menu beyond the
   monthly pooja.

New page `src/pages/poojas.astro` using the same compact-page-header + list pattern as
Events.

### New capability: Announcements

Lightweight — not a full content collection, since there is exactly one real announcement
right now. A small typed array in `src/features/announcements/content/announcements.ts`
(mirroring the `visit-info.ts` pattern: typed objects, not Zod-validated collection, since
volume doesn't warrant markdown files yet). One real entry:

> "All devotees' cooperation and presence are requested, in the name of the Lord, for the
> upcoming temple events." (translated framing from the January 2027 notice; paired with
> links to the 3 real Events/Festivals entries it refers to)

Rendered as: (a) a dismissible top strip (site-wide, in `Layout.astro`, above `Nav`), (b) a
compact section on the home page content spine. No separate `/announcements` route needed
for one entry — if more accumulate later, promoting to a full collection + page is a small
follow-up, not a redesign.

### New capability: Gallery

`src/pages/gallery.astro` + `src/features/gallery/components/`. An asymmetric masonry grid
of placeholder image tiles (treatment per "Placeholder imagery" above), each opening a
lightbox on click. Lightbox implementation: vanilla JS (new `<script>` block, same pattern as
`HeroSlider.astro`'s existing interaction script) — a fixed-position overlay, `Escape` to
close, left/right arrow keys and on-screen prev/next buttons to navigate, focus trapped
within the lightbox while open, focus returned to the triggering tile on close. No new
dependency.

## Risks / Trade-offs

- **[Risk]** Four type roles (vs. the prior two) could fragment the type system if applied
  inconsistently → **Mitigation**: document a one-line rule per role in this file (above) and
  apply it as code is restructured; a code-review pass (Task Group verification step) checks
  for stray use of the wrong role.
- **[Risk]** Reconciling "Monthly Pooja" (existing `events` entry) with the new Poojas
  capability risks content duplication/drift → **Mitigation**: Poojas' entry explicitly notes
  it's the same ritual as the Events entry with an added specific time window; both read from
  independently-named files by design (different capabilities, different pages) but the
  content-honesty facts (first Sunday, now also 6–9 AM) must be kept consistent — a QA check
  item.
- **[Risk]** Announcements-as-plain-array (not a content collection) could feel inconsistent
  with the rest of the codebase's Zod-schema convention → **Mitigation**: acceptable for
  exactly one entry; the `visit-info.ts` precedent already establishes this lighter pattern
  for low-volume structured data in this codebase.
- **[Risk]** Lightbox focus-trap is hand-rolled, not from a tested library → **Mitigation**:
  keep it minimal (single-image-at-a-time overlay, no carousel physics), verify keyboard
  behavior explicitly in Task Group verification, same bar already applied to the hero
  slider's hand-rolled interaction logic.

## Migration Plan

- Single coordinated token/font swap commit first (Task: "Swap theme tokens and fonts"),
  since every other component consumes tokens by variable name — this unblocks all visual
  restructuring work without touching component markup yet.
- Then restructure site shell → existing pages → home content spine → new capabilities, each
  as its own commit, consistent with this project's established commit granularity.
- No data migration — static content files only. Deploy via the existing GitHub Actions →
  GitHub Pages pipeline, unchanged.
- Rollback: revert the merge commit; `fix/content-visibility-and-layout`'s first 5 commits
  (content, accessibility, base-path fixes) remain valid and functional independent of this
  redesign's visual layer.

## Open Questions

None blocking. Real temple photography remains a known, tracked future dependency (not an
open question — the placeholder treatment and its fallback behavior are already decided).
