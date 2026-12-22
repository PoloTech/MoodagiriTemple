# Proposal

## Why

Moodagiri Temple currently has no web presence. Devotees, diaspora followers, and
first-time visitors have no reliable online source for the temple's history, deity
information, visiting hours, or festival calendar. A static, visually rich website
gives the temple a durable, low-maintenance presence that works for all three
audiences (local devotees, diaspora/remote devotees, and tourists/first-time
visitors) without requiring any backend infrastructure.

## What Changes

- Introduce a new static website with five content sections: Home, History,
  Deities/About, Events/Festivals, and Visit Info.
- Content is English-only for v1. Malayalam translation (full-site) is a
  planned future enhancement — content/copy should be structured so a
  language toggle can be added later without rework, but no translation work
  or toggle UI is built in v1.
- No forms, accounts, payments, or dynamic backend logic in v1 — pure static
  content. (Donation link/contact form were considered and explicitly deferred;
  see Impact.)
- Visual design must be "rich UI" grade: custom color palette, typography,
  motion/graphics — not a generic template. A full draft design (layout + colors)
  must be produced and approved before any implementation begins (hard
  requirement from project stakeholder).
- Code organized as vertical slices: one feature folder per section
  (home, history, deities, events, visit-info), each owning its own components,
  content, and styles.

## Capabilities

### New Capabilities
- `site-shell`: Global navigation, footer, and shared layout chrome that wraps
  every page. Content structure should not preclude adding a language toggle
  later, but no toggle UI ships in v1.
- `home-page`: Landing page — hero section, highlights of the temple, entry
  points into other sections.
- `temple-history`: Founding story, historical timeline, and significance of
  Moodagiri Temple.
- `deities-info`: Information about the presiding deity/deities — iconography,
  significance, associated rituals.
- `events-festivals`: List/calendar of festivals, special pujas, and annual
  events observed at the temple.
- `visit-info`: Practical visitor information — timings, location/map, dress
  code, and contact details.

### Modified Capabilities
_None — this is a greenfield project, no existing capabilities._

## Impact

- **Affected code**: entire repo (currently empty aside from README) — this is
  the initial build.
- **Content dependencies**: Real temple facts (exact location, full history,
  deity details, festival dates) are not yet finalized. The user will supply
  these incrementally in chat. Until supplied, content is clearly labeled
  placeholder text in planning artifacts and must not be presented as
  historical fact.
- **Deferred features** (explicitly out of scope for v1, revisit later):
  Malayalam translation + language toggle, donation link/button, contact form
  (would require a static-site-compatible form backend like Formspree since
  there's no server).
- **Hosting/stack**: No technology choice has been made yet — that is the
  subject of the next planning artifact (`design.md`), which requires explicit
  user approval before implementation starts.
