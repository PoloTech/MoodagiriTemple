# deities-info Specification

## Purpose

Informs devotees and visitors about the presiding deity (or deities) at
Moodagiri Temple, their significance, and associated daily rituals.

## Requirements

### Requirement: Deity profile cards
The system SHALL present each deity or shrine as a distinct profile
including a name, a short description of significance, and an associated
visual.

#### Scenario: Visitor views the deities page
- **WHEN** a visitor opens the Deities page
- **THEN** the system displays a separate profile for the primary deity and
  for each additional shrine, if any

### Requirement: Ritual and offering information
The system SHALL present an overview of daily rituals (pujas, abhishekam,
or equivalent) associated with the deity profiles.

#### Scenario: Visitor wants to know ritual timing
- **WHEN** a visitor views a deity profile
- **THEN** the system displays available ritual/offering information for
  that deity
- **AND** displays a placeholder indicator if the schedule has not yet been
  confirmed

### Requirement: Unconfirmed deity details marked as placeholder
The system SHALL mark any deity name, iconography detail, or significance
description not yet confirmed by the temple as placeholder content.

#### Scenario: A deity's full details are not yet supplied
- **WHEN** a deity profile's details have not been confirmed by the temple
- **THEN** the profile displays a visible placeholder indicator rather than
  invented descriptive text
