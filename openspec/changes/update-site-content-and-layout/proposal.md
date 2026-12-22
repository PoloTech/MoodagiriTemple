# Proposal

## Why

The shipped v1 site has a critical defect: `.reveal`'s scroll-in animation relied on
`animation-timeline: view()` with no fallback, so content on History, Deities, Events, and
Visit Info can render permanently invisible in any browser without support for that very
recent CSS feature. (Already hotfixed separately and deployed; tracked here for the record.)
Separately, the user has now supplied the temple's actual fundraising letter — real name,
location, deity, and history — so placeholder content should be replaced with fact. A design
review also found the homepage has no content spine between hero and footer, inner pages
bury content below a full-viewport hero, and several theme/contrast/accessibility issues
need fixing.

## What Changes

- Replace placeholder temple name, location, deity, and history narrative with real facts
  from the temple committee's fundraising letter. Facts still unconfirmed (exact hours,
  dress code, phone/email, precise address, full festival calendar) remain placeholder.
- Replace gradient-wash image placeholders with real royalty-free stock photography
  (supplied by the user) — the gradient blocks and visible "photo placeholder" labels do not
  ship to visitors.
- Restructure the home page from "hero + footer" into a full content spine: darshan strip,
  story teaser, deities preview, festivals preview, gallery teaser, visit CTA band.
- Replace the full-viewport hero treatment on inner pages (History, Deities, Events, Visit)
  with a compact page header so content starts near-immediately.
- Restructure the Visit page into a two-column layout with a sticky info card.
- Fix the temple brand mark (currently an ambiguous star icon) and hero silhouette (currently
  reads as generic city blocks, not a gopuram).
- Make the hero slide-show accessible: real interactive slide controls, a pause mechanism
  (previously non-interactive, auto-advancing with no way to stop it — fails WCAG 2.2.2).
- Retune the color palette for contrast (gold text on light backgrounds currently fails WCAG)
  and add a mid-tone plane; replace the system-font display stack with a self-hosted webfont
  pair so the intended typographic voice renders consistently across operating systems.
- Donations/contribution UI and a full festival calendar remain explicitly out of scope.

## Capabilities

### New Capabilities
_None — no new durable system behaviors; this modifies requirements on existing capabilities._

### Modified Capabilities
- `home-page`: adds the content-spine section requirements (darshan strip, story teaser,
  deities/festivals previews, gallery teaser, visit CTA) beyond the current hero-only spec.
- `temple-history`: historical narrative requirements now reference confirmed real content
  where available, alongside the existing placeholder-marking rule for what's still unknown.
- `deities-info`: deity profile requirements now reference the confirmed deity name/identity.
- `events-festivals`: event requirements now include the confirmed recurring monthly pooja.
- `visit-info`: location requirement now reflects the confirmed general location.
- `site-shell`: brand-mark requirement (must read as a temple symbol, not a generic icon) and
  hero-slider accessibility requirements (pausable, keyboard-operable slide controls).

## Impact

- **Affected code**: `src/features/**/content/*`, `src/features/home/components/`,
  `src/pages/*.astro`, `src/shared/components/Nav.astro`,
  `src/features/home/components/HeroSlider.astro`, `src/shared/styles/global.css`.
- **New assets**: self-hosted webfont files under `public/fonts/`; stock photography under
  `public/images/` (pending user-supplied URLs/files — see design.md for the fallback if not
  supplied in time).
- **No new runtime dependencies** — webfonts are static files, not a package; no JS framework
  additions.
- **Housekeeping note**: `add-temple-website-v1` was merged and deployed but never archived
  in OpenSpec (`tasks.md` still shows 0/34 checked despite the work being done). Not blocking
  this change, but should be cleaned up — either backfill the checkboxes and archive it, or
  archive it as-is with a note that tracking lagged the actual implementation.
