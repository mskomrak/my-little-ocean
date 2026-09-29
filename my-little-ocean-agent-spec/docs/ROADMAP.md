# Roadmap

The roadmap is sequencing guidance. Product and UX requirements live in the other documents.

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
- five placeholder animals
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

## MVP definition of done

The MVP is complete when:

- the project runs with documented local commands
- the production build succeeds
- the game works in iPad Safari
- the game works in iPhone Safari
- one underwater reef exists
- touch movement works
- keyboard movement exists only as development fallback
- five sea animals exist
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
