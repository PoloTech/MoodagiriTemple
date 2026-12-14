# visit-info Specification

## Purpose

Gives visitors the practical information they need to plan an in-person
visit to Moodagiri Temple: timings, location, dress code, and contact
details.

## Requirements

### Requirement: Visiting hours
The system SHALL display the temple's daily visiting/darshan hours.

#### Scenario: Visitor checks when the temple is open
- **WHEN** a visitor opens the Visit Info page
- **THEN** the system displays the daily opening and closing times

### Requirement: Location and directions
The system SHALL display the temple's location, including an address (or
placeholder if not yet confirmed) and a map reference.

#### Scenario: Visitor looks up the temple's location
- **WHEN** a visitor opens the Visit Info page
- **THEN** the system displays the temple's address or a placeholder if the
  address has not yet been confirmed
- **AND** displays a map reference for the location

### Requirement: Dress code guidance
The system SHALL display guidance on appropriate attire for entering the
temple.

#### Scenario: Visitor wants to know what to wear
- **WHEN** a visitor opens the Visit Info page
- **THEN** the system displays dress code guidance

### Requirement: Contact details
The system SHALL display available contact information (phone, email, or
address) for the temple office, marking any unconfirmed field as
placeholder.

#### Scenario: Visitor wants to contact the temple
- **WHEN** a visitor opens the Visit Info page or footer
- **THEN** the system displays whichever contact fields have been confirmed
- **AND** marks any unconfirmed contact field as placeholder rather than
  omitting it silently
