# Spec Delta

## MODIFIED Requirements

### Requirement: Hero imagery rotation
The system SHALL rotate through multiple hero images or visual treatments automatically, and
SHALL provide a visible, operable control allowing a visitor to pause the rotation at any
time.

#### Scenario: Visitor stays on the home page
- **WHEN** a visitor remains on the home page for longer than one rotation interval
- **THEN** the hero visual automatically advances to the next image
- **AND** an indicator shows which image in the sequence is active

#### Scenario: Visitor has reduced motion enabled
- **WHEN** a visitor has requested reduced motion at the operating system level
- **THEN** the hero does not auto-rotate
- **AND** a single hero image is shown without animation

#### Scenario: Visitor pauses the rotation
- **WHEN** a visitor activates the pause control
- **THEN** the hero stops auto-advancing
- **AND** the control's label and state indicate the rotation is paused
- **AND** activating the control again resumes rotation

#### Scenario: Visitor navigates slides directly
- **WHEN** a visitor activates one of the slide indicators via mouse or keyboard
- **THEN** the hero jumps to the corresponding slide

## ADDED Requirements

### Requirement: Home page content spine
The system SHALL present a sequence of content sections between the hero and the footer so a
visitor who does not use navigation still learns the temple's key facts, story, deities,
poojas, festivals, and gallery, and how to visit.

#### Scenario: Visitor scrolls past the hero without using navigation
- **WHEN** a visitor scrolls down the home page past the hero
- **THEN** the system displays, in order: a darshan-info strip (timings, next observance,
  location), a story teaser linking to the History page, a preview of the deities, a preview
  of poojas and offerings, a preview of upcoming festivals, a gallery teaser, and a
  call-to-action band for planning a visit

### Requirement: Darshan info strip
The system SHALL present a compact strip summarizing visiting timings, the next notable
observance, and the temple's general location, positioned so it is reachable without a full
scroll past the hero.

#### Scenario: Visitor wants a quick fact before deciding to read further
- **WHEN** a visitor views the home page
- **THEN** the darshan strip is visible at or near the top of the viewport, overlapping or
  immediately following the hero
