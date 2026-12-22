# Spec Delta

## Purpose

Gives visitors an immersive visual sense of the temple through a dedicated photo gallery,
viewable in an enlarged lightbox view.

## ADDED Requirements

### Requirement: Gallery grid
The system SHALL present a grid of gallery images on a dedicated Gallery page.

#### Scenario: Visitor views the gallery page
- **WHEN** a visitor opens the Gallery page
- **THEN** the system displays a grid of image tiles

### Requirement: Lightbox viewing
The system SHALL allow a visitor to open any gallery image in an enlarged lightbox view and
navigate between images without leaving the lightbox.

#### Scenario: Visitor opens an image
- **WHEN** a visitor activates a gallery tile
- **THEN** the system displays that image enlarged in a lightbox overlay

#### Scenario: Visitor navigates within the lightbox
- **WHEN** a visitor activates a next/previous control or presses an arrow key while the
  lightbox is open
- **THEN** the lightbox displays the adjacent image

#### Scenario: Visitor closes the lightbox via keyboard
- **WHEN** a visitor presses Escape while the lightbox is open
- **THEN** the lightbox closes
- **AND** keyboard focus returns to the gallery tile that was activated

### Requirement: Gallery images marked as placeholder until real photography exists
The system SHALL present a placeholder visual treatment for any gallery image that is not
real temple photography, without implying a real photo exists.

#### Scenario: No real photograph exists for a gallery position
- **WHEN** a gallery position has no real photograph supplied
- **THEN** the system displays a placeholder visual treatment in its place
