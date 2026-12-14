# Tasks

## 1. Real Content Replacement

- [ ] 1.1 Rewrite `src/features/history/content/*.md` as a real three-part narrative (founding
      legend, decline/abandonment, December 2025 revival) per the fundraising letter, setting
      `isPlaceholder: false` on confirmed facts and verify the content collection still
      validates against its schema
- [ ] 1.2 Rewrite `src/features/deities/content/primary-deity.md` with the confirmed name "Sri
      Venkitachalapathi" (`isPlaceholder: false`), keep ritual-timing details placeholder, and
      verify the deities page renders the confirmed name without a placeholder tag
- [ ] 1.3 Add a real recurring event entry for the monthly pooja (first Sunday of each month,
      `isPlaceholder: false`) alongside the existing placeholder festival entries, and verify
      the events page shows it without a placeholder tag while other entries keep theirs
- [ ] 1.4 Update `src/features/visit-info/content/visit-info.ts` location field to "Pollapoil,
      Kodakkad PO, Kasaragod District, Kerala" (`isPlaceholder: false`), keep
      timings/dress-code/contact placeholder, and verify the Visit page and footer both
      reflect the change consistently

## 2. Critical Fix Verification (already shipped as hotfix, verify it carried into this branch)

- [ ] 2.1 Confirm the `.reveal` `@supports`-gated fix from the hotfix is present on this
      branch (rebased from `main` post-merge) and verify content renders visible via
      `npm run build` + visual check on all 4 affected pages

## 3. Theme Token Updates

- [ ] 3.1 Retune `--gold` to `#d9a23c` and `--night` to `#1e0e0b` (both light and dark theme
      blocks) in `src/shared/styles/global.css` and verify the build has no broken token
      references
- [ ] 3.2 Add `--sandstone` (`#f3e7d3`) and `--charcoal-plum` (`#2f1b1a`) tokens and verify
      they're usable in new section backgrounds
- [ ] 3.3 Audit every use of `var(--gold)`/`var(--gold-soft)` as text color on light
      (`--cream`/`--sandstone`) backgrounds across `global.css` and all component `<style>`
      blocks; replace with `--crimson-deep` or `--ink` and verify no gold text remains on a
      light background via a manual contrast check (target ≥4.5:1 for body text)
- [ ] 3.4 Download Fraunces (display) and Instrument Sans (body) static `.woff2` files (SIL
      OFL licensed) into `public/fonts/`, declare `@font-face` with `font-display: swap` in
      `global.css`, update `--font-display`/`--font-body` to reference them with a
      serif/sans-serif fallback, and verify the fonts load (Network tab / computed
      `font-family`) on a fresh page load

## 4. Site Shell Fixes

- [ ] 4.1 Replace the star SVG brand mark in `src/shared/components/Nav.astro` with a
      tiered-gopuram-profile glyph and verify it reads identifiably as a temple symbol at
      34px, satisfying the site-shell spec's brand-mark scenario
- [ ] 4.2 Redraw the hero silhouette in `HeroSlider.astro` with tapering, varying-width tiers
      and a kalash-dot finial, replacing the even-rectangle "skyline" shape, and verify
      visually against the approved mockup

## 5. Hero Slideshow Accessibility

- [ ] 5.1 Convert the 3 slide-dot `<span>` indicators in `HeroSlider.astro` into real
      `<button>` elements with `aria-label="Go to slide N"` that jump the active slide on
      click, and verify keyboard activation (Enter/Space) also works
- [ ] 5.2 Add a pause/resume toggle button (`aria-pressed`, label text toggles) that sets
      `animation-play-state: paused` on the slide/dot animations, and verify clicking it stops
      auto-advance and clicking again resumes it, satisfying the home-page spec's pause
      scenario
- [ ] 5.3 Remove the "Scroll" cue entirely and verify no layout collision remains with the
      CTA buttons at mobile widths (per the user's reported bug)

## 6. Home Page Content Spine

- [ ] 6.1 Trim `HeroSlider.astro`'s height from 100vh to ~85vh and verify the next section
      peeks above the fold on common viewport heights
- [ ] 6.2 Build `src/features/home/components/DarshanStrip.astro` (3-column timings/next
      observance/location band, overlapping the hero by ~40px) pulling from `visit-info.ts`
      and the `events` collection, and verify it renders real content (not placeholder) where
      confirmed
- [ ] 6.3 Build `src/features/home/components/StoryTeaser.astro` (asymmetric 2-col, 5:4 image
      + text with a gold rule, linking to `/history`) and verify the link resolves correctly
      under the site's base path
- [ ] 6.4 Build `src/features/home/components/DeitiesPreview.astro` (3-up, 3:4 portrait cards)
      reusing or adapting `DeityCard.astro`'s visual language, and verify it displays the
      confirmed primary deity plus supporting cards
- [ ] 6.5 Build `src/features/home/components/FestivalsPreview.astro` (horizontal date-chip
      rows, not cards) and verify it correctly distinguishes the confirmed recurring pooja
      from placeholder festival entries
- [ ] 6.6 Build `src/features/home/components/GalleryTeaser.astro` (6-image loose grid, using
      user-supplied stock photos once available, solid muted-fill blocks otherwise — no
      visible "placeholder" label) and verify it degrades cleanly without images supplied
- [ ] 6.7 Build `src/features/home/components/VisitCtaBand.astro` (full-width dark band, map
      crop + directions link to `/visit`) and verify the link resolves correctly
- [ ] 6.8 Wire all new sections into `src/pages/index.astro` in the approved order and verify
      the full home page builds and matches the approved mockup's structure

## 7. Inner Page Header Redesign

- [ ] 7.1 Build `src/shared/components/PageHeader.astro` (compact ~40vh header: one image +
      page title, no slideshow machinery) and verify it renders correctly across viewport
      widths
- [ ] 7.2 Replace the full-viewport hero treatment on `history.astro`, `deities.astro`, and
      `events.astro` with `PageHeader`, and verify each page's primary content is reachable
      without a full scroll
- [ ] 7.3 Restructure `visit.astro` into a two-column layout (main content left, `position:
      sticky` info card right holding timings/address/map) that collapses to a single column
      on narrow viewports, and verify the sticky behavior and the mobile collapse both work

## 8. Image Placeholder Cleanup

- [ ] 8.1 Remove all visible "photo placeholder" / `frame-tag` / `frame-note` labels from
      `HeroSlider.astro`, `HistoryFeature.astro`, `DeityCard.astro`, and any new gallery
      component, replacing with either user-supplied stock photography (if received) or a
      clean solid muted-fill block with no visible dev-only text, and verify no such labels
      remain visible in a production build

## 9. Verification

- [ ] 9.1 Run `npm run build` and visually verify every page (Home, History, Deities, Events,
      Visit) in both light and dark themes, at desktop and mobile (390px) widths
- [ ] 9.2 Verify `prefers-reduced-motion` freezes the hero slideshow and disables scroll-reveal
      animation on all pages
- [ ] 9.3 Verify keyboard operability of the new hero slide controls (dot buttons, pause
      toggle) and confirm visible focus states
- [ ] 9.4 Verify no gold text remains on a light background anywhere in the rendered site
      (the Phase 3 contrast audit's concrete regression test)
- [ ] 9.5 Run a code-review pass (reuse/simplification/efficiency/altitude) on the new home
      page section components and the PageHeader/sticky-Visit-card work, given the volume of
      new component code
- [ ] 9.6 Run a QA validation pass against this change's spec deltas plus the unmodified
      specs from the archived `add-temple-website-v1` baseline, confirming every scenario
      still holds

## Workflow follow-up

- Archive this change (`openspec archive update-site-content-and-layout`) once QA confirms
  the deployed site satisfies every requirement and scenario above.
- If the user has not yet supplied stock photography by the time this change is ready to
  merge, ship with the clean muted-fill fallback and track image integration as a small
  separate follow-up (content-only, not a new architectural change).
