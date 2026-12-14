# events-festivals Specification

## Purpose

Lists the festivals and recurring observances at Moodagiri Temple so
devotees can plan visits around significant dates.

## Requirements

### Requirement: Event listing
The system SHALL present a list of festivals and events, each with a time
reference (month or date), a title, a short description, and a category
(e.g. major festival, recurring observance, annual event).

#### Scenario: Visitor views the events page
- **WHEN** a visitor opens the Events page
- **THEN** the system displays each event with its time reference, title,
  description, and category

### Requirement: Recurring vs. one-time events distinguished
The system SHALL visually distinguish recurring observances (e.g. monthly
pujas) from one-time or annual events.

#### Scenario: Visitor compares event types
- **WHEN** a visitor views the events list
- **THEN** recurring events are visually labeled differently from annual or
  one-time events

### Requirement: Unconfirmed event details marked as placeholder
The system SHALL mark any event name, date, or description not yet
confirmed by the temple as placeholder content.

#### Scenario: An event's exact date is not yet confirmed
- **WHEN** an event's date has not been supplied by the temple
- **THEN** the event displays a visible placeholder indicator instead of a
  fabricated date
