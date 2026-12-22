# Spec Delta

## Purpose

Lists the poojas and offerings performed at Moodagiri Temple so devotees understand what
rituals are available and when the confirmed recurring pooja takes place.

## ADDED Requirements

### Requirement: Pooja listing
The system SHALL present a list of poojas/offerings, each with a name, a time reference (if
applicable), and a short description.

#### Scenario: Visitor views the poojas page
- **WHEN** a visitor opens the Poojas & Offerings page
- **THEN** the system displays each pooja with its name and available time reference

### Requirement: Confirmed monthly pooja schedule
The system SHALL present the confirmed monthly pooja (first Sunday of each month, 6:00–9:00
AM) as non-placeholder content.

#### Scenario: Visitor checks the monthly pooja schedule
- **WHEN** a visitor views the poojas page
- **THEN** the Monthly Pooja / Masa Pooja entry displays its confirmed day-of-week pattern
  and time window as confirmed content, not placeholder

### Requirement: Unconfirmed pooja details marked as placeholder
The system SHALL mark any pooja name, schedule, or description not yet confirmed by the
temple as placeholder content.

#### Scenario: A pooja's details are not yet confirmed
- **WHEN** a pooja entry's details have not been confirmed by the temple
- **THEN** the entry displays a visible placeholder indicator rather than invented
  descriptive text
