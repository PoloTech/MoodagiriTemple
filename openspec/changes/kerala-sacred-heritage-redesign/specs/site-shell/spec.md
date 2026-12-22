# Spec Delta

## MODIFIED Requirements

### Requirement: Global navigation
The system SHALL present a persistent navigation bar on every page linking to Home, History,
Deities, Poojas & Offerings, Festivals, Gallery, and Visit Info, with a brand mark that is
visually identifiable as a temple symbol rather than a generic icon.

#### Scenario: Visitor navigates between sections
- **WHEN** a visitor clicks a navigation link for a given section
- **THEN** the system displays that section's page
- **AND** the navigation bar indicates which section is currently active

#### Scenario: Visitor views the brand mark
- **WHEN** a visitor views the navigation bar on any page
- **THEN** the brand mark renders as a temple-associated silhouette (e.g. a tiered gopuram
  profile), not an unrelated icon such as a star or rating symbol
