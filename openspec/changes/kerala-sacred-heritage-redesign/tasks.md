# Tasks

## 1. Theme Tokens and Fonts

- [x] 1.1 Replace `src/shared/styles/global.css`'s `:root` color tokens with the Kerala
      Sacred Heritage palette (temple-brown, maroon-deep, vermilion, antique-gold, ivory,
      parchment, stone, charcoal + derived shades) per design.md's table, independently
      tuning the dark-theme block, and verify `npm run build` succeeds with no broken token
      references
- [x] 1.2 Verify the gold-as-light-background-text contrast rule still holds after the token
      swap (grep every `.eyebrow`/text-color usage of `--antique-gold` and confirm none sit
      on `--ivory`/`--parchment` backgrounds, mirroring the audit already done once this
      project) — verify via manual contrast check
- [x] 1.3 Install `@fontsource/playfair-display`, `@fontsource/cormorant-garamond`,
      `@fontsource/dm-sans`, `@fontsource/manrope`, `@fontsource/noto-serif-malayalam`;
      replace the Fraunces/Instrument Sans imports in `Layout.astro` with the new weight
      files (400/500/italic for display/editorial, 400/600/700 for body/utility); add
      `--font-editorial`, `--font-utility`, `--font-malayalam` tokens alongside
      `--font-display`/`--font-body`; verify fonts actually load via computed
      `font-family`/`document.fonts` check (not falling back)

## 2. Site Shell Restructure

- [x] 2.1 Update `Nav.astro`'s link list to Home · History · Deities · Poojas · Festivals ·
      Gallery · Visit and apply the new type/color tokens, and verify all 7 links resolve
      under the site's base path
- [x] 2.2 Restyle `Footer.astro` under the new tokens, preserving its existing 3-column
      structure and `PlaceholderTag` contact-field pattern, and verify dark-surface text
      contrast
- [x] 2.3 Build the announcement strip (new, site-wide, rendered in `Layout.astro` above
      `Nav`) reading from the new Announcements content source, dismissible via a small
      script (session-scoped, same vanilla-JS pattern as the existing nav-toggle/hero-slider
      scripts — no new dependency), and verify it satisfies the announcements spec's
      dismiss-persists-for-the-visit scenario

## 3. Existing Page Restructure (visual only — content/data-fetching unchanged)

- [x] 3.1 Restyle `HistoryFeature.astro`'s alternating image/text spread under the new
      tokens/type roles, replacing the gradient-wash image block with the new architectural
      placeholder treatment (flat warm fill + gold hairline frame, no visible dev label), and
      verify the page still renders all 3 real history entries correctly
- [x] 3.2 Restyle `DeityCard.astro` as an architectural panel (per design.md — framed grid
      panel, not a generic rounded card) under the new tokens, and verify all 3 deity entries
      still render correctly
- [x] 3.3 Restyle `EventRow.astro` under the new tokens (date-chip + title/description +
      category badge, keeping the existing recurring-vs-annual visual distinction), and
      verify both old and newly-added entries (Task Group 5) render correctly
- [x] 3.4 Restyle `InfoGrid.astro`/`MapBand.astro` and confirm the Visit page's existing
      two-column/sticky-card structure (if already built) or compact-header treatment is
      preserved under the new tokens
- [x] 3.5 Replace every remaining visible "photo placeholder"/`frame-tag`/`frame-note` label
      across `HeroSlider.astro`, `HistoryFeature.astro`, `DeityCard.astro` with the silent
      architectural placeholder treatment (dev-only HTML comment noting the intended real
      asset, nothing visible to a visitor), and verify no such labels remain in a production
      build

## 4. Home Page Content Spine

- [x] 4.1 Restyle `HeroSlider.astro` as an asymmetric editorial layout (image panel +
      copy panel, not centered-heading-plus-buttons) under the new tokens/type, preserving
      its existing accessible slide-control/pause-toggle JS logic unchanged, and verify the
      interaction behavior (slide-jump, pause/resume, keyboard operability) still passes the
      same checks already established for it
- [x] 4.2 Build `src/features/home/components/DarshanStrip.astro` (3-column timings/next-
      observance/location band, overlapping the hero) pulling from `visit-info.ts` and the
      `events`/`poojas` collections, and verify it shows the real Jan 3 pooja time and next
      real festival date
- [x] 4.3 Build `src/features/home/components/StoryTeaser.astro` (asymmetric 2-column) and
      verify its link to `/history` resolves correctly
- [x] 4.4 Build `src/features/home/components/DeitiesPreview.astro` (architectural panel
      row, distinct composition from the Poojas/Festivals previews) and verify it displays
      the real primary deity entry
- [x] 4.5 Build `src/features/home/components/PoojasPreview.astro` (list-style, distinct
      from the deities panel treatment) and verify it shows the real Masa Pooja entry
      without conflating it with the placeholder generic entries
- [x] 4.6 Build `src/features/home/components/FestivalsPreview.astro` (horizontal date-chip
      rows) and verify it shows all 3 real January 2027 entries
- [x] 4.7 Build `src/features/home/components/GalleryTeaser.astro` (asymmetric masonry, not
      a uniform grid) linking to the new `/gallery` page, populated with the architectural
      placeholder treatment, and verify the link resolves
- [x] 4.8 Build `src/features/home/components/VisitCtaBand.astro` and
      `src/features/home/components/AnnouncementsSection.astro` (compact, distinct from the
      top strip) and verify both render correctly
- [x] 4.9 Wire all spine sections into `src/pages/index.astro` in the approved mockup order
      and verify the full home page builds and matches the approved mockup's structure

## 5. Poojas & Offerings Capability

- [x] 5.1 Define the `poojas` content collection schema in `src/shared/content/config.ts`
      (name, timeReference, description, sortOrder, isPlaceholder — matching the established
      pattern) and verify it validates
- [x] 5.2 Add content entries: Monthly Pooja/Masa Pooja (real, `isPlaceholder: false`,
      6:00–9:00 AM / first Sunday, reconciled consistently with the Events entry of the same
      ritual) + 2-3 generic placeholder-tagged entries (e.g. Abhishekam, Archana), and verify
      the reconciliation note from design.md's risk section is satisfied (consistent facts
      across both capabilities)
- [x] 5.3 Build `src/features/poojas/components/PoojaRow.astro` and `src/pages/poojas.astro`
      (compact page header + list, same architectural pattern as Events) and verify the page
      builds and displays all entries with correct placeholder marking

## 6. Real Event Content (Events/Festivals)

- [x] 6.1 Add 3 real content entries to `src/features/events/content/`: Masa Pooja (Jan 3,
      2027, 6:00–9:00 AM), Makara Sankranti celebration (Jan 14, 2027, 5:00–8:30 PM,
      Deepakazhcha/Sharana Ghosham/Bhajan/Thiruvathirakali, open to all), foundation-stone-
      laying ceremony (Jan 14, 2027, 9:00–10:30 AM, with dignitaries, followed by a cultural
      gathering) — all `isPlaceholder: false` — and verify the events page renders all 3
      without a placeholder tag and in correct date order alongside the existing recurring
      entry

## 7. Announcements Capability

- [x] 7.1 Create `src/features/announcements/content/announcements.ts` (typed array, same
      lightweight pattern as `visit-info.ts`) with the one real entry (devotee-cooperation
      request tied to the January 2027 events) and verify it's importable from both the strip
      and the home-page section
- [x] 7.2 Verify the announcement strip (built in Task 2.3) and the home-page
      `AnnouncementsSection` (built in Task 4.8) both read from this single source without
      duplicating the text independently

## 8. Gallery Capability

- [x] 8.1 Define gallery placeholder image data (position/aspect-ratio metadata, no real
      files yet) and build `src/pages/gallery.astro` with an asymmetric masonry grid of
      placeholder tiles in the architectural treatment, and verify the page builds
- [x] 8.2 Build the lightbox interaction (vanilla JS `<script>`, same pattern as
      `HeroSlider.astro`'s existing script): click/Enter opens a tile in an overlay,
      next/prev buttons and arrow keys navigate, Escape closes and returns focus to the
      triggering tile, and verify all of this via Playwright (click-to-open, arrow-key
      navigation, Escape-closes-and-restores-focus)

## 9. Verification

- [x] 9.1 Run `npm run build` and visually verify all 7 pages (Home, History, Deities,
      Poojas, Events, Gallery, Visit) in both light and dark themes, at desktop and mobile
      (390px) widths
- [x] 9.2 Verify `prefers-reduced-motion` still freezes the hero slideshow and disables
      scroll-reveal animation on all pages (regression check — this logic is unchanged but
      must survive the restyle)
- [x] 9.3 Verify keyboard operability of: hero slide controls (unchanged, re-verify after
      restyle), the gallery lightbox (new), and the announcement strip's dismiss control
- [x] 9.4 Verify no gold-as-light-background-text regressions anywhere in the rendered site
      (the concrete regression test from Task 1.2, re-run against the final build)
- [x] 9.5 Verify every placeholder entry (poojas, gallery images) is honestly marked per the
      project's established `isPlaceholder`/`PlaceholderTag` convention, and that the real
      January 2027 content is NOT marked placeholder anywhere it appears
- [x] 9.6 Run a code-review pass (reuse/simplification/efficiency/altitude — same 4-angle
      process used earlier this project) given the volume of new/restructured component code
- [x] 9.7 Run a QA validation pass against this change's spec deltas plus the carried-forward
      baseline specs (temple-history/deities-info/visit-info — unchanged, confirm no
      regression), confirming every scenario holds

## 10. Layout Review, Temporary Artwork and Map

- [x] 10.1 Fix layout defects found in review: history images not alternating, doubled
      section padding on Home, gap in the gallery teaser, sticky nav not sticking
- [x] 10.2 Fill every image slot with temporary illustrations, marked as illustrative
- [x] 10.3 Add the compact page headers and two-column Visit page planned in design.md
- [x] 10.4 Embed the temple's Google Maps location with directions links

## 11. Home Page Visibility and History Content

- [x] 11.1 Fix sections staying invisible in production (minifier broke the scroll reveal);
      hidden state now lives only in keyframes
- [x] 11.2 Rewrite the History page from the committee's Malayalam notice, without past dates
- [x] 11.3 Draw Sree Venkata Chalapathi, the village and the rebuilding for Home, Deities,
      Gallery and History

## Workflow follow-up

- Archive this change (`openspec archive kerala-sacred-heritage-redesign`) once QA confirms
  the deployed site satisfies every requirement and scenario above.
- Resolve `update-site-content-and-layout`'s open status: its content/accessibility work is
  complete and superseded-but-retained here; its visual-design task groups are completed
  under this change instead. Archive it noting the supersession, or mark it abandoned with a
  pointer to this change — a small housekeeping step, not blocking.
- When real temple photography becomes available, swap it into every placeholder slot
  identified by the dev-only HTML comments added in Task 3.5 and the gallery tiles from Task
  8.1 — tracked as follow-up content work, not a new architectural change.
