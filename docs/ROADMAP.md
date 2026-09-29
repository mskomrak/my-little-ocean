# Roadmap

The roadmap is sequencing guidance. Product and UX requirements live in the other documents.

## Status

Phases 0–8 are implemented in this repository, and the MVP definition of done is met:
Vite/TypeScript/Phaser 3 skeleton with linting, formatting, tests and a working production
build; follow-finger movement with a keyboard development fallback; one reef with six
touchable animals; persisted discovery with a non-blocking celebration; My Animals;
Bubble Pop; Find an Animal; and an adult-only parent settings screen with a generated
ambient music loop.

Color Match — a second educational activity that asks the child to find the fish of a named
colour — was added on request after that MVP was complete. Counting — a third activity that asks
the child to give the octopus the number of fish shown as a row of slots — followed the same way,
on request. Both are post-MVP scope, so the MVP list above is unchanged.

The open item is the **product decision gate** below: observing an actual young child with the
playable MVP. Before that, run the real-device pass described in `docs/DEVICE-TESTING.md` (the
roadmap's “Minimum device testing” section is the checklist's source). Until the gate is passed,
do not expand scope further.

See `docs/ARCHITECTURE.md` → “Implemented architecture (MVP)” for how each piece is built.

## Phase 0 — Project skeleton

Set up:

- Vite
- TypeScript
- Phaser 3
- linting
- formatting
- test runner
- development/build scripts

Deliverable:

> The application opens to a simple underwater scene in desktop Safari/Chromium and is structured for mobile browser testing.

## Phase 1 — Touch swimming

Implement:

- placeholder player fish
- follow-finger movement
- keyboard fallback
- scene bounds
- simple swimming feedback/animation
- responsive landscape layout

Deliverable:

> Moving the fish with one finger feels pleasant and forgiving.

## Phase 2 — Reef playground

Add:

- reef background
- coral/plants
- six placeholder animals
- idle behaviors
- ambient motion

Deliverable:

> The scene already feels like an interactive aquarium before objectives exist.

## Phase 3 — Animal interaction

Add:

- direct tap interaction
- generous hit areas
- playful reaction
- rapid/repeated-tap safety

Deliverable:

> Every animal is enjoyable to poke repeatedly.

## Phase 4 — Discovery

Add:

- discovered state
- first-touch discovery
- persistence
- lightweight non-blocking celebration

Deliverable:

> Newly discovered animals are remembered across reloads.

## Phase 5 — My Animals

Add:

- collection screen
- discovered/undiscovered presentation
- touch interaction with discovered entries
- responsive iPhone/iPad landscape layout

Deliverable:

> The child can revisit discovered animals without reading instructions.

## Phase 6 — Bubble Pop

Add:

- bubbles
- touch popping
- satisfying visual feedback
- optional contents/reveals

Deliverable:

> A standalone sensory activity works with no score, timer, or failure.

## Phase 7 — Find an Animal

Add:

- a simple visual/voice prompt
- 2–3 large choices
- positive response for target
- neutral playful response otherwise

Deliverable:

> The first educational activity works without punishment or reading dependence.

## Phase 8 — Parent settings and ambient music

Add:

- an adult-only entry gesture (hold both top corners simultaneously)
- a separate settings scene that pauses the reef
- effects, voice and music volume sliders with live feedback
- language switching (English / Hrvatski)
- a hold-to-confirm reset that clears discovered animals only
- a calm, generated, flat ambient music loop that honours mute and the Music slider

Deliverable:

> A parent can adjust sound, language and progress without a toddler being able to open it or
> change it by accident, and the game is calmer to play for longer.

## MVP definition of done

The MVP is complete when:

- the project runs with documented local commands
- the production build succeeds
- the game works in iPad Safari
- the game works in iPhone Safari
- one underwater reef exists
- touch movement works
- keyboard movement exists only as development fallback
- six sea animals exist
- every animal has idle behavior
- every animal responds to direct touch
- hit targets are forgiving
- discovery persists
- My Animals works
- Bubble Pop works
- one simple educational activity works
- audio activation follows browser/iOS constraints
- safe areas are respected
- background/resume does not corrupt state
- core gameplay works offline
- no mechanic makes the child lose
- no essential interaction requires reading
- malformed persisted progress cannot permanently break startup

## Product decision gate

Before adding major systems, test the playable MVP with an actual young child.

Do not add many more animals, biomes, progression systems, or technical abstractions merely because they are easy to implement.

Use observation to decide what deserves expansion.
