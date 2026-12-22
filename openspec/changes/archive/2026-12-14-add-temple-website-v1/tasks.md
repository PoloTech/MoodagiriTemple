# Tasks

## 1. Project Setup

- [ ] 1.1 Scaffold a new Astro project at the repo root (`npm create astro@latest`) and verify `npm run dev` serves a default page
- [ ] 1.2 Configure Prettier with `prettier-plugin-astro` and verify `npx prettier --check .` runs without config errors
- [ ] 1.3 Create the vertical-slice folder skeleton from `design.md` (`src/pages`, `src/features/{home,history,deities,events,visit-info}/{components,content}`, `src/shared/{components,styles,content}`, `public/images`) and verify the tree matches the documented structure
- [ ] 1.4 Add global design tokens to `src/shared/styles/global.css` using the approved palette/type values from `design.md` (CSS custom properties for light/dark themes) and verify the tokens load without a build error
- [ ] 1.5 Define content collection schemas in `src/shared/content/config.ts` for history entries and events (title, date/time-reference, description, image, `isPlaceholder` flag) and verify `npm run build` type-checks the schema with no entries yet

## 2. Site Shell (site-shell capability)

- [ ] 2.1 Build `src/shared/components/Layout.astro` (base HTML shell, meta tags, global stylesheet import) and verify every page route renders through it
- [ ] 2.2 Build `src/shared/components/Nav.astro` with links to Home/History/Deities/Events/Visit Info, active-link state, and a mobile-collapsed variant; verify it renders correctly at both a desktop and mobile viewport width and satisfies the site-shell spec's navigation and responsive scenarios
- [ ] 2.3 Build `src/shared/components/Footer.astro` with temple description, section links, and contact fields (rendering placeholder tags for unconfirmed fields); verify it satisfies the site-shell spec's footer scenario
- [ ] 2.4 Build a reusable `src/shared/components/PlaceholderTag.astro` component for marking unconfirmed content and verify it renders the dashed-border placeholder style from the mockup; verify it satisfies the site-shell spec's placeholder-distinguishability scenario
- [ ] 2.5 Add `:focus-visible` styles and a `prefers-reduced-motion` CSS baseline to `global.css` and verify keyboard tab order reaches every nav link with a visible focus ring

## 3. Home Page (home-page capability)

- [ ] 3.1 Build `src/features/home/components/HeroSlider.astro` implementing the 3-slide auto-rotating hero (CSS-only animation per `design.md`, ~5s per slide) using placeholder gradient washes; verify it satisfies the home-page spec's hero introduction and rotation scenarios
- [ ] 3.2 Add dot indicators and a `prefers-reduced-motion` fallback (freeze on slide 1, first dot active) to the hero; verify the reduced-motion scenario by toggling the OS setting and confirming no animation runs
- [ ] 3.3 Build the home page's call-to-action links to Visit Info and History and verify both links resolve to the correct routes, satisfying the home-page spec's entry-point scenarios
- [ ] 3.4 Wire `src/pages/index.astro` to compose `Layout` + `HeroSlider` + CTA section and verify the home page builds and matches the approved mockup's structure

## 4. History Page (temple-history capability)

- [ ] 4.1 Add placeholder history entries to the content collection (founding, renovation, present-day) each tagged `isPlaceholder: true` per `proposal.md`'s content inventory and verify the collection validates against its schema
- [ ] 4.2 Build `src/features/history/components/HistoryFeature.astro` rendering one alternating photo-block/text spread per entry, with `PlaceholderTag` shown for unconfirmed dates/details; verify it satisfies the temple-history spec's narrative-entry and placeholder-marking scenarios
- [ ] 4.3 Wire `src/pages/history.astro` to render all entries in chronological order and verify the rendered order matches the content collection's date ordering

## 5. Deities Page (deities-info capability)

- [ ] 5.1 Add placeholder deity/shrine profile data (name, significance description, ritual/offering info, `isPlaceholder` flags) and verify it validates against its schema
- [ ] 5.2 Build `src/features/deities/components/DeityCard.astro` (full-bleed photo-wash card with bottom text scrim, per the mockup) and verify each profile renders with name, description, and ritual info, satisfying the deities-info spec's profile and ritual-information scenarios
- [ ] 5.3 Wire `src/pages/deities.astro` to render the primary deity and any additional shrine profiles in a responsive grid and verify layout at desktop and mobile widths

## 6. Events Page (events-festivals capability)

- [ ] 6.1 Add placeholder event entries (Brahmotsavam, monthly Pournami puja, one annual festival) each with month reference, category, and `isPlaceholder` flags, and verify the collection validates against its schema
- [ ] 6.2 Build `src/features/events/components/EventRow.astro` with the month/title/description/category-badge layout from the mockup, visually distinguishing "Recurring" from "Major"/"Annual" badges; verify it satisfies the events-festivals spec's listing and recurring-vs-one-time scenarios
- [ ] 6.3 Wire `src/pages/events.astro` to render the full event list and verify placeholder dates show a visible placeholder indicator per the spec

## 7. Visit Info Page (visit-info capability)

- [ ] 7.1 Add visit-info data (timings, location/placeholder address, dress code text, contact fields) to a local content source and verify required fields are present or explicitly marked placeholder
- [ ] 7.2 Build `src/features/visit-info/components/InfoGrid.astro` (three-cell timings/location/dress-code layout on dark background per the mockup) and verify it satisfies the visit-info spec's hours, location, and dress-code scenarios
- [ ] 7.3 Build the placeholder map band component and verify it renders without requiring a real map API key
- [ ] 7.4 Wire `src/pages/visit.astro` to compose the info grid, map band, and contact section, and verify the contact section matches what's rendered in the footer (no duplicated real data drift)

## 8. Cross-Cutting Polish

- [ ] 8.1 Add CSS `animation-timeline: view()` scroll-reveal to section headings across all pages per `design.md` and verify it degrades to static visibility under `prefers-reduced-motion`
- [ ] 8.2 Implement the light/dark theme token overrides (`prefers-color-scheme` + `data-theme` attribute support) in `global.css` and verify toggling OS theme and a manual override both render correctly on every page
- [ ] 8.3 Run Astro's built-in image optimization (`<Image />`/`<Picture />`) wherever a real image placeholder exists and verify build output includes optimized responsive image variants
- [ ] 8.4 Run a Lighthouse or equivalent accessibility check on each page and verify no critical contrast or missing-alt-text issues remain on shipped (non-placeholder-gradient) content

## 9. Deployment

- [ ] 9.1 Connect the GitHub repository to a new Cloudflare Pages project (build command `npm run build`, output directory `dist/`) and verify a production deploy succeeds from `main`
- [ ] 9.2 Verify a preview deploy is generated automatically for a non-main branch or PR
- [ ] 9.3 Confirm the deployed site's rendered pages match the approved mockup's layout and palette on both desktop and mobile, and verify all five routes (`/`, `/history`, `/deities`, `/events`, `/visit`) resolve without errors

## Workflow follow-up

- Run the QA validation pass (per the project's planned QA role) against `proposal.md`, `design.md`, and all six spec files before archiving this change.
- Archive the change with `openspec archive add-temple-website-v1` once QA confirms the deployed site satisfies every requirement and scenario above.
- Swap placeholder content (history text, deity details, event dates, real photos, exact address) for confirmed temple facts as the user supplies them, updating `isPlaceholder` flags accordingly — tracked as follow-up content work, not a new architectural change.
