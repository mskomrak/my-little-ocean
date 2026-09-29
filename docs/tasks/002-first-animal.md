# Task 002 — First Interactive Animal

## Goal

Add an octopus and establish the smallest useful animal pattern.

## Scope

The octopus should:

- have a placeholder visual
- have idle behavior
- have a simple interaction reaction
- use a generous touch hit area
- respond directly to tap/pointer input
- tolerate rapid/repeated taps
- provide immediate visual feedback

Introduce only the minimum data-driven animal definition/registry behavior justified by this task.

## Out of scope

- discovery
- persistence
- localization UI
- voice/audio
- collection screen

## Acceptance criteria

- octopus is visible in the reef
- tapping it reliably reacts
- repeated taps do not break its state
- shared gameplay code does not depend on a brittle octopus-specific branch if a small reusable pattern is appropriate
- existing movement remains working
- relevant checks/build pass
