# Proposal

## Why

A detailed creative brief commissions a full visual and editorial redesign of the site under
a new direction — Kerala Sacred Heritage: Contemporary Luxury — aimed at a premium,
architecturally-inspired, culturally authentic experience comparable to heritage cultural
institutions, rather than the previously approved saffron/crimson/gold "grand photo-realistic"
direction. This supersedes the visual-design decisions of the in-flight
`update-site-content-and-layout` change (still open, 0/32 tasks tracked, though 5 of its 9
planned task groups were already implemented and merged). The real-content, accessibility,
and architectural work from that change is **not** being redone — only its token/font/
layout-still-to-be-built decisions are redirected. The brief also expands scope to 3 new
capabilities (Poojas & Offerings, Announcements, Gallery) the prior change never covered.

Separately, the user supplied a real, dated January 2027 temple notice (Malayalam, translated
and verified with the user) covering a monthly pooja, a Makara Sankranti celebration, and a
foundation-stone-laying ceremony for the new sanctum — giving the Events/Festivals and new
Announcements capabilities substantially real content where before only one recurring pooja
was confirmed.

## What Changes

- Replace the current color token system (saffron/crimson/gold) with the Kerala Sacred
  Heritage palette (deep brown/maroon/vermilion/antique-gold/ivory/parchment/stone/charcoal).
- Replace the current typography (Fraunces/Instrument Sans) with Playfair Display (display),
  Cormorant Garamond (editorial headings), DM Sans (body), Manrope (nav/utility), and
  self-host Noto Serif Malayalam in preparation for future Malayalam content (unused for now).
- Replace the current gradient-wash image placeholders with a restrained architectural
  placeholder treatment (warm stone/brass-toned fills, thin gold hairline frame, no visible
  dev-only labels).
- Restructure (not rebuild) the existing site shell and 5 pages — Nav/Footer, Home,
  History, Deities, Events/Festivals, Visit — under the new visual language, preserving all
  existing content-collection architecture, the accessible hero-slider interaction logic, and
  the `withBase()`/`PlaceholderTag` conventions already in place.
- Build the Home page's full content spine (hero, darshan strip, story teaser, deities
  preview, poojas teaser, festivals preview, gallery teaser, visit CTA, announcements strip)
  — this was planned but never built under the prior change.
- Add real, dated event content from the January 2027 notice to Events/Festivals (Masa Pooja
  Jan 3, Makara Sankranti celebration Jan 14, foundation-stone-laying Jan 14).
- Update primary navigation to: Home · History · Deities · Poojas · Festivals · Gallery ·
  Visit, plus a dismissible top announcement strip.

## Capabilities

### New Capabilities
- `poojas-offerings`: Lists the temple's poojas and offerings — the confirmed monthly pooja
  (with its specific January 3rd date) plus a small set of generic offering types pending
  full confirmation from the temple committee.
- `announcements`: Surfaces time-sensitive temple notices (the January 2027 notice's
  request for devotee cooperation and presence) via a compact strip and a dedicated section,
  distinct from the recurring/dated Events & Festivals listing.
- `gallery`: A dedicated photo gallery page with a keyboard-accessible lightbox, populated
  with placeholder imagery until real temple photography is supplied.

### Modified Capabilities
- `site-shell`: navigation gains Poojas and Gallery links and a brand-mark requirement
  (carried forward from the in-flight, not-yet-archived `update-site-content-and-layout`
  delta, which the live code already satisfies).
- `home-page`: the content-spine requirement (previously specified in the in-flight change
  but never implemented) gains Poojas as an explicit spine section; hero pause/slide-control
  accessibility requirements carry forward unchanged (already implemented and live).
- `events-festivals`: gains 3 real dated entries from the January 2027 notice — a genuine
  spec-level behavior change (previously only one recurring entry was confirmed; the page is
  now substantially real). Recurring-vs-one-time distinction and placeholder-marking
  requirements carry forward unchanged.

**Not listed as modified** (and intentionally so): `temple-history`, `deities-info`, and
`visit-info` have no spec-level behavior change under this redesign — only their visual
presentation (color, type, layout) changes, which is implementation detail that `design.md`
governs, not a testable requirement change. Per OpenSpec convention, a capability is only
listed as modified when its requirements/scenarios actually change.

## Impact

- **Affected code**: `src/shared/styles/global.css` (full token replacement),
  `src/shared/components/Layout.astro` (font imports), every component under
  `src/shared/components/` and `src/features/*/components/` (visual restructuring), new
  `src/features/{poojas,announcements,gallery}/` vertical slices, `src/pages/gallery.astro`.
- **New dependencies**: `@fontsource/playfair-display`, `@fontsource/cormorant-garamond`,
  `@fontsource/dm-sans`, `@fontsource/manrope`, `@fontsource/noto-serif-malayalam` (replacing
  the two current `@fontsource` packages). No new JS libraries — gallery lightbox reuses the
  existing vanilla-JS interaction pattern from the hero slider.
- **Content**: adds real January 2027 event/announcement content (translated from the
  temple committee's Malayalam notice, verified with the user); adds a small number of
  explicitly placeholder-tagged generic pooja-offering entries pending full committee
  confirmation.
- **Supersedes**: the visual-design decisions in `openspec/changes/update-site-content-and-
  layout/design.md`. That change's already-merged content/accessibility work is retained;
  its still-open task groups for home-page content spine, inner-page headers, and image
  cleanup are completed here instead, under the new direction. Recommend archiving or
  closing out `update-site-content-and-layout` once this change validates, noting in its
  record that its visual-design scope was superseded rather than abandoned outright.
