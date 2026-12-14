# Spec Delta

## MODIFIED Requirements

### Requirement: Event listing
The system SHALL present a list of festivals and events, each with a time
reference (month or date), a title, a short description, and a category
(e.g. major festival, recurring observance, annual event), presenting the
confirmed monthly pooja schedule as non-placeholder content.

#### Scenario: Visitor views the events page
- **WHEN** a visitor opens the Events page
- **THEN** the system displays each event with its time reference, title,
  description, and category
- **AND** the recurring monthly pooja (first Sunday of each month) is
  presented as confirmed content, not placeholder
