# Spec Delta

## MODIFIED Requirements

### Requirement: Location and directions
The system SHALL display the temple's location, including an address (or
placeholder if not yet confirmed) and a map reference, presenting the
confirmed general location as non-placeholder content.

#### Scenario: Visitor looks up the temple's location
- **WHEN** a visitor opens the Visit Info page
- **THEN** the system displays the temple's general location (Pollapoil,
  Kodakkad PO, Kasaragod District, Kerala) as confirmed content
- **AND** displays a placeholder indicator for the precise address/pin
  until that detail is confirmed
- **AND** displays a map reference for the location
