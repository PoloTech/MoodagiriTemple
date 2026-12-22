# site-shell Specification

## Purpose

Provides the global navigation, footer, and shared layout chrome that wraps
every page of the Moodagiri Temple website, giving visitors a consistent way
to move between sections regardless of which page they land on.

## Requirements

### Requirement: Global navigation
The system SHALL present a persistent navigation bar on every page linking to
Home, History, Deities, Events, and Visit Info.

#### Scenario: Visitor navigates between sections
- **WHEN** a visitor clicks a navigation link for a given section
- **THEN** the system displays that section's page
- **AND** the navigation bar indicates which section is currently active

### Requirement: Shared footer
The system SHALL present a footer on every page containing a short temple
description, section links, and contact details.

#### Scenario: Visitor views the footer on any page
- **WHEN** a visitor scrolls to the bottom of any page
- **THEN** the footer displays section links and available contact details

### Requirement: Responsive layout chrome
The system SHALL render navigation and footer chrome usably on both desktop
and mobile viewport widths.

#### Scenario: Visitor loads the site on a narrow viewport
- **WHEN** a visitor opens the site on a mobile-width screen
- **THEN** the navigation collapses into a mobile-appropriate form
- **AND** no layout element overflows the viewport width

### Requirement: Placeholder content distinguishable from confirmed content
The system SHALL render any placeholder content (not yet supplied by the
temple) in a visibly or structurally distinct way from confirmed content.

#### Scenario: Page includes unsupplied temple facts
- **WHEN** a page renders content that has not yet been confirmed by the
  temple (e.g. exact address, deity details)
- **THEN** that content is marked as placeholder rather than presented as
  confirmed fact
