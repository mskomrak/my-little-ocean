# My Little Ocean — Coding Agent Instructions

This repository is a touch-first game for children aged approximately 3–6.

## Stack and commands

TypeScript, Phaser 3, Vite, Vitest, ESLint, Prettier. Progress is stored locally in `localStorage`.

```bash
npm run dev           # Vite dev server, exposed on the LAN for device testing
npm run check         # typecheck + lint + test + build
npm run format:check  # Prettier check (not included in `check`)
```

## Code map

- `src/animals/` — data-driven animal definitions and registry
- `src/activities/` — activity logic (bubble pop, find animal, color match, counting)
- `src/scenes/` — Phaser scenes, one per screen or activity
- `src/interaction/` — generic touch handling and hit testing
- `src/progress/` — shared, versioned save data (`saveGame.ts`, `ProgressStore.ts`)
- `src/ui/` — reusable UI pieces, including safe-area handling (`safeArea.ts`)
- `src/art/`, `src/audio/`, `src/reef/`, `src/entities/` — visuals, sound, background, game objects
- `src/localization/` — UI strings
- `tests/` — Vitest tests for pure logic

Extend the existing module for a responsibility instead of adding a parallel one.

## Platform priority

1. iPad
2. iPhone
3. Desktop browser for development/testing

Touch is the primary input. Keyboard support is a development convenience. Gamepad support is optional and is not part of the MVP unless explicitly requested.

## Priorities

In order:

1. toddler-safe UX
2. immediate and playful feedback
3. reliable one-finger touch interaction
4. simplicity
5. maintainability
6. extensibility
7. performance

## Never introduce without an explicit requirement

- game-over states
- lives or health
- punishments
- countdown pressure
- precision-dependent gameplay
- essential keyboard or gamepad input
- hover-only behavior
- required multi-touch gestures
- ads or in-app purchases
- accounts, backend services, or online-only dependencies
- flashing or strobing effects
- sudden loud sounds

## Interaction rules

Essential gameplay must work with one finger.

Interactions should:

- use generous hit areas
- respond quickly, with perceptible feedback within roughly 100–200 ms
- tolerate rapid and repeated taps
- avoid long input lockouts
- provide clear visual and/or audio feedback
- fail softly rather than showing negative feedback

Do not require reading to understand essential gameplay.

## Engineering rules

Prefer:

- simple code
- data-driven animal definitions
- generic touch interaction
- modular activities
- shared, versioned local progress
- small, reviewable changes

Do not overengineer.

Do not add a dependency without a concrete reason.

Do not introduce abstractions solely because they appear in documentation. Add them when they solve an actual current problem.

Before significant architectural changes:

1. inspect the existing implementation
2. extend established patterns where practical
3. avoid parallel abstractions for the same responsibility
4. update architecture documentation when a decision intentionally changes

## Progress data

Saved progress must survive app updates.

- When the save shape changes, bump `SAVE_VERSION` in `src/progress/saveGame.ts`.
- Add a migration or salvage path so existing saves are not lost.
- Cover the change with a test in `tests/saveGame.test.ts`.

## Testing

Tests cover deterministic logic, not Phaser scenes. Put rules, round generation, and state changes in plain TypeScript modules that can be tested without Phaser, and keep scenes thin.

## iOS/iPadOS requirements

- respect safe areas
- do not assume audio autoplay
- tolerate app background/resume
- keep core gameplay available offline
- design for landscape during the MVP
- avoid layouts that depend on one specific iPhone or iPad size

## Completion checks

For code changes, run before finishing:

- `npm run check`
- `npm run format:check`

Report any check that cannot be run or does not pass.

## Commits

Use Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `test:`, `refactor:`).

## Documentation to read

For substantial work, read the relevant project documents:

- `docs/PRODUCT.md`
- `docs/TODDLER-UX.md`
- `docs/ARCHITECTURE.md`

For touch, layout, audio, or other device-specific changes, also read:

- `docs/DEVICE-TESTING.md`

For milestone work, also read:

- `docs/ROADMAP.md`
- the relevant file under `docs/tasks/`

Keep `docs/ROADMAP.md` current when adding or changing activities.

## Requirement conflicts

Do not silently resolve meaningful contradictions.

The current requested task takes precedence when it intentionally changes the product. When a requested change supersedes persistent documentation, update the affected documentation as part of the change when appropriate.
