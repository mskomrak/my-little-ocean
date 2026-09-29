# Task 004 — Initial Five Animals

## Goal

Expand the reef to the MVP animal set.

Add:

- clownfish
- crab
- turtle
- pufferfish

Keep the existing octopus.

Each animal should have:

- placeholder visual
- idle behavior
- simple distinct interaction behavior
- generous touch target
- discovery support

## Architecture constraint

Use the existing animal patterns.

Do not add animal-specific branches to shared gameplay systems unless a concrete behavior cannot reasonably be represented by data or encapsulated animal behavior.

## Acceptance criteria

- all five animals are visible/interactable
- all five can be discovered
- discovery persists
- repeated taps remain safe
- movement and existing octopus behavior still work
- relevant checks/build pass
