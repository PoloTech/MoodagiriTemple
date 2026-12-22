# Spec Delta

## MODIFIED Requirements

### Requirement: Event listing
The system SHALL present a list of festivals and events, each with a time reference (month or
date), a title, a short description, and a category (e.g. major festival, recurring
observance, annual event), presenting the confirmed January 2027 temple notice's events as
non-placeholder content.

#### Scenario: Visitor views the events page
- **WHEN** a visitor opens the Events page
- **THEN** the system displays each event with its time reference, title, description, and
  category
- **AND** the Masa Pooja (Jan 3, 2027), Makara Sankranti celebration (Jan 14, 2027), and
  foundation-stone-laying ceremony (Jan 14, 2027) are presented as confirmed content, not
  placeholder
