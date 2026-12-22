# Spec Delta

## Purpose

Surfaces time-sensitive temple notices to visitors in a prominent but non-disruptive way,
distinct from the dated Events & Festivals listing.

## ADDED Requirements

### Requirement: Announcement strip
The system SHALL present a dismissible strip, visible on every page, surfacing the current
active announcement when one exists.

#### Scenario: Visitor loads any page while an announcement is active
- **WHEN** a visitor opens any page and an announcement is currently active
- **THEN** a strip is visible containing the announcement text
- **AND** the strip can be dismissed by the visitor

#### Scenario: Visitor dismisses the announcement
- **WHEN** a visitor dismisses the announcement strip
- **THEN** the strip no longer appears for the remainder of that visit

### Requirement: Confirmed announcement content
The system SHALL present the current announcement as confirmed content when it has been
supplied by the temple, not as placeholder.

#### Scenario: Visitor reads the active announcement
- **WHEN** an announcement is active
- **THEN** its text reflects an actual communication supplied by the temple committee, not
  invented or speculative content
