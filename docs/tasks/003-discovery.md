# Task 003 — Discovery & Persistence

## Goal

Persist the first discovered animal.

## Behavior

When the octopus is successfully interacted with for the first time:

- mark it discovered
- persist discovery in `localStorage`
- show a short non-blocking "new friend" celebration

The celebration:

- disappears automatically
- does not require confirmation
- does not prevent continued touch interaction
- does not replay on every ordinary interaction

## Persistence requirements

- use a versioned save shape
- missing save data is valid
- malformed save data must not prevent the game from starting
- add tests for discovery/persistence logic

## Acceptance criteria

- discovery survives reload
- corrupted/invalid stored data falls back safely
- repeated octopus taps remain safe
- relevant checks/build pass
