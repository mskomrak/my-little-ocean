# My Little Ocean

## Product & Engineering Specification

**Primary platforms:** iPad, iPhone  
**Secondary platform:** desktop browser for development/testing  
**Target age:** approximately 3–6  
**MVP orientation:** landscape

> This is the vendor-neutral canonical specification. A repo-ready split version is also provided separately.

---

# Product Specification

## Product vision

**Working title:** *My Little Ocean*

*My Little Ocean* is a calm, colorful underwater playground for young children. The child explores a reef, directly touches friendly marine animals, discovers new creatures, revisits them in a collection, and plays short sensory or educational activities.

The experience should feel closer to an **interactive aquarium / digital toy** than a conventional game.

## Core loop

**Explore → Interact → Discover → Collect → Play → Discover more**

## Audience

Approximately ages 3–6.

The child may not yet read fluently, may tap imprecisely or repeatedly, and may not understand conventional game UI.

## Product principles

The game should have:

- no losing
- no lives
- no health
- no game-over state
- no time pressure
- no punishments
- no ads
- no in-app purchases
- no complicated menus
- minimal dependence on text
- forgiving interactions
- immediate audiovisual feedback
- offline core gameplay

## Primary platforms

1. iPad
2. iPhone

Desktop browser support is secondary and mainly exists for development/testing.

## Orientation

Use **landscape** for the MVP.

Portrait support is not an MVP requirement. If portrait is encountered in a packaged app, use a simple visual rotate-device cue rather than relying on text-heavy instructions.

## MVP

The first meaningful version contains:

1. **Reef Explorer**
2. **My Animals**
3. **Bubble Pop**
4. one small educational activity after the basic sensory loop works

### Initial animals

- clownfish
- octopus
- crab
- turtle
- pufferfish

### Reef Explorer

The child controls a small friendly fish in one compact reef.

Each animal has:

- idle behavior/animation
- touch interaction behavior/animation
- display name
- discoverable state
- optional characteristic sound
- optional spoken name

There are no enemies, hazards, damage, or failure states.

### Movement

The first movement model to implement and test is **follow-finger**:

```text
touch and hold
      ↓
fish moves toward finger
      ↓
move finger
      ↓
fish follows
      ↓
release
      ↓
fish slows or stops
```

A tap-to-swim model may be tested later if it proves easier for children.

Keyboard WASD/arrow controls may exist for development, but they must not drive UX decisions.

### Direct animal interaction

Tapping an animal interacts with it immediately.

Example:

```text
tap octopus
↓
octopus reacts
↓
bubbles / playful visual feedback
↓
optional sound / "Octopus!"
```

A separate interact button is not required.

### Discovery

The first successful interaction with an undiscovered animal:

- marks it as discovered
- persists that state
- briefly shows a lightweight celebration
- never traps the child in a modal flow

Example:

```text
✨ NEW FRIEND ✨

     🐙

   OCTOPUS
```

The celebration should disappear automatically and should not prevent continued interaction.

### My Animals

A simple collection of registered animals.

- discovered animals appear normally
- undiscovered animals appear as friendly silhouettes
- tapping a discovered animal enlarges/animates it
- voice/sound may reinforce the animal's identity
- no reading is required for basic navigation

### Bubble Pop

Bubbles float upward and can be tapped.

Possible contents include:

- empty bubble
- fish
- crab
- octopus
- shell
- starfish

Basic loop:

```text
bubble appears
↓
floats
↓
tap
↓
pop
↓
visual/audio feedback
↓
possible creature or object reveal
```

Initial Bubble Pop has:

- no score
- no timer
- no losing
- no required text

### First educational activity

Once the sensory mechanics are enjoyable, add something simple such as **Find an Animal**:

> Find the turtle!

Show 2–3 large animals.

Correct selection:
- animal reacts/dances
- bubbles or sparkles
- happy sound

Other selection:
- gentle wiggle or neutral reaction
- no negative sound
- no penalty

## Longer-term expansion

Potential animals:

- seahorse
- dolphin
- whale
- stingray
- jellyfish
- starfish
- lobster
- shark
- squid
- hermit crab

Potential activities:

- colors
- counting
- size comparison
- matching pairs
- feeding
- simple habitat association

Potential biomes:

- reef
- beach
- tide pool
- kelp forest
- open ocean
- polar ocean
- deep sea

For the MVP, use **one reef only**.

## Parent settings

Adult settings should not be easy to enter through random toddler tapping.

A future parent-only entry can use a deliberate gesture such as holding both top corners for several seconds.

Potential settings:

- music volume
- effects volume
- voice volume
- language
- reset progress

Initial language support may include English and Croatian.

## Explicit MVP non-goals

Do not initially build:

- accounts
- backend
- multiplayer
- cloud saves
- achievements
- inventory
- currency
- shops
- ads
- in-app purchases
- character customization
- procedural worlds
- complex physics
- story mode
- level editor
- multiple biomes
- Steam integration
- social features
- parental analytics

The goal is to prove that **one reef is enjoyable to touch, explore, and revisit**.


---

# Toddler & Touch UX Specification

These are product requirements, not optional polish.

## One-finger rule

All essential gameplay must be usable by a young child with one finger.

Never require:

- hover
- right click
- keyboard
- gamepad
- precise dragging
- multi-button combinations
- simultaneous gestures
- multi-touch to complete a task

## Generous touch targets

The interactive hit area should usually be larger than the visible object.

```text
visible animal:

    🐠

touch area:

 ┌───────────┐
 │           │
 │    🐠     │
 │           │
 └───────────┘
```

When nearby targets compete, choose a sensible visible/nearest target rather than failing due to precision.

## Immediate feedback

A valid interaction should produce perceptible feedback quickly, ideally within roughly 100–200 ms.

Feedback may include:

- movement
- squash/stretch
- wiggle
- bubbles
- sparkles
- particle effect
- sound
- spoken name

The child should rarely wonder whether the touch worked.

## Repeated tapping is normal

The game must tolerate:

- rapid tapping
- repeated tapping
- double taps
- tapping while an animation is running
- dragging into/out of an object
- touching nearby objects in quick succession

Avoid fragile state machines and long global input locks.

## Failure should be soft

Never use harsh failure feedback such as:

```text
❌ WRONG
```

Prefer:

- gentle wiggle
- soft neutral sound
- another playful reaction
- spoken encouragement such as "Try another one"

There is no loss of progress or score.

## Avoid mandatory waiting

Do not make a child sit through long, unskippable sequences.

Short celebrations should:

- be non-blocking where possible
- dismiss/finish automatically
- tolerate continued tapping

## Reading independence

Essential gameplay should be understandable through:

- layout
- animation
- icons
- voice
- visual highlighting

Text may reinforce, but should not be the only instruction channel.

## Responsive layout

Support a range of iPad and iPhone landscape sizes.

Design for:

- standard iPads
- iPad mini
- large iPads
- standard iPhones
- larger/Pro Max iPhones
- notches / Dynamic Island
- rounded corners
- home indicator

Respect iOS/iPadOS safe areas.

Avoid placing essential controls tightly against screen edges.

## Audio

Many players may not read, so audio is valuable.

Useful categories:

- UI selection/back
- discovery
- bubble pop
- success
- ambient water/bubbles
- creature interaction
- spoken animal names

However:

- spoken audio must not be required to complete an activity
- the game must remain usable when muted
- do not assume autoplay
- initialize/unlock audio in response to an appropriate user gesture when required
- recover gracefully after audio interruption/backgrounding

## Visual direction

Preferred direction:

**soft illustrated children's-book underwater world**

Characteristics:

- rounded forms
- clear silhouettes
- expressive friendly animals
- large readable subjects
- bright but not fluorescent presentation
- low clutter
- slow ambient motion
- gentle particles

Suggested depth layering:

```text
surface light
↓
distant fish
↓
distant reef
↓
coral and plants
↓
gameplay creatures
↓
foreground seaweed
↓
UI
```

## Child-testing questions

After the first playable MVP, observe an actual young child.

Questions:

- Do they understand how to move the fish?
- Do they naturally tap animals?
- Are touch targets large enough?
- Do they enjoy repeated interactions?
- Can they revisit the collection?
- Do they get stuck?
- Are animations too slow?
- Is the scene too visually busy?
- Does repeated audio become annoying?
- Which interactions attract them naturally?
- Does Bubble Pop hold attention?

Do not infer toddler usability from adult testing alone.


---

# Architecture & Technical Direction

## Goals

Optimize for:

- fast experimentation
- simple agent-generated changes
- touch-first browser play
- straightforward iOS/iPadOS packaging later
- readability
- maintainability
- data-driven content growth

## Initial stack

- TypeScript
- Phaser 3
- Vite
- browser/Web Audio APIs
- `localStorage` for MVP persistence

Later packaging target:

```text
Phaser web game
   ↓
Capacitor
   ↓
native iOS/iPadOS wrapper
   ↓
TestFlight / App Store
```

Capacitor packaging is not required for the earliest browser MVP unless a task explicitly adds it.

## Dependency policy

Use current stable, mutually compatible versions at project creation and pin them.

Do not add dependencies for problems already handled cleanly by Phaser, TypeScript, Vite, browser APIs, or small local code.

## Data-driven animal model

Avoid scattered shared-code checks such as:

```ts
if (animal === "octopus") {
  // special case
}
```

Prefer definitions.

Example shape:

```ts
interface LocalizedString {
  en: string;
  hr?: string;
}

interface AnimalDefinition {
  id: string;
  name: LocalizedString;
  spriteKey: string;

  animations: {
    idle: string;
    interact: string;
  };

  audio?: {
    interaction?: string;
    voice?: Partial<Record<"en" | "hr", string>>;
  };

  discovery: {
    enabled: boolean;
  };
}
```

The exact shape may evolve with real implementation needs.

Adding animal #30 should not require fundamental gameplay rewrites.

## Interaction model

Use generic touch interaction rather than teaching input code about every object type.

A minimal conceptual interface may be:

```ts
interface Interactable {
  interact(context: InteractionContext): void;
}
```

Potential interactables:

- Animal
- Bubble
- Shell
- Treasure
- Coral
- Activity starter

Conceptually:

```ts
const target = interactionSystem.findTargetAt(pointerPosition);
target?.interact(context);
```

Target selection must be forgiving.

Do not introduce this abstraction before there is more than one concrete need if a simpler implementation is clearer.

## Activity model

Activities should be separable modules.

A minimal interface may become:

```ts
interface Activity {
  id: string;
  start(): void;
  reset(): void;
  destroy(): void;
}
```

Later, educational activities may share concepts such as:

```ts
interface EducationalActivity extends Activity {
  difficulty: Difficulty;
  generateRound(): Round;
  evaluateAnswer(answer: Answer): Result;
}
```

Potential modules:

- BubblePopActivity
- FindAnimalActivity
- ColorMatchActivity
- CountFishActivity
- FeedFishActivity
- FindBiggestActivity
- MatchPairsActivity

Again: implement abstractions when the project needs them, not pre-emptively.

## Persistence

MVP uses `localStorage`.

Use a versioned shape such as:

```ts
interface SaveGame {
  version: number;
  discoveredAnimals: string[];

  settings: {
    musicVolume: number;
    effectsVolume: number;
    voiceVolume: number;
    language: string;
  };
}
```

Requirements:

- malformed/old state must not prevent startup
- progress changes should be saved promptly
- future schema migrations should be possible
- reset should be deliberate and parent-facing

No account or cloud backend is needed for MVP.

## Localization

Do not bake English strings directly into gameplay logic.

At minimum, content definitions should permit localized names.

Potential initial languages:

- English
- Croatian

Voice assets may be added gradually.

## Input

Priority:

1. touch/pointer
2. keyboard development fallback
3. optional gamepad later

Preferred MVP touch movement: follow-finger.

Avoid a virtual joystick unless child testing demonstrates a concrete need.

## iOS/iPadOS behavior

Account for:

- safe areas
- audio activation/user gesture rules
- app/tab backgrounding
- device lock
- interruptions
- resume after pause
- audio interruption/recovery
- landscape layout
- Safari tab suspension during browser testing

No timer should punish the child for being away.

## Offline behavior

Core gameplay should work without internet.

MVP should not require:

- remote APIs
- authentication
- analytics
- cloud assets
- server-side saves

## Performance

Aim for a responsive, smooth experience on recent iPads/iPhones without relying on expensive effects.

Guidelines:

- keep startup assets reasonably small
- avoid unnecessarily huge textures
- use atlases where useful
- lazy-load large activity assets when worthwhile
- avoid excessive always-updating entities
- pool frequently spawned objects such as bubbles if profiling justifies it
- stop unnecessary work in inactive scenes
- avoid scene-transition memory leaks
- prefer simple visuals over expensive rendering tricks

## Asset organization

Placeholder art is encouraged early.

Example placeholders:

```text
fish    = ellipse
octopus = circle + tentacles
turtle  = oval + flippers
puffer  = circle that scales
```

Suggested eventual organization:

```text
public/
  sprites/
    animals/
      octopus/
        ...
  audio/
    animals/
      octopus/
        ...
  voice/
    en/
      animals/
        ...
    hr/
      animals/
        ...
```

Final art should be replaceable without rewriting gameplay.

## Suggested source layout

This is a direction, not a mandate to create empty classes.

```text
src/
  main.ts

  game/
  scenes/
  entities/

  animals/
    definitions/

  activities/
  interaction/
  input/
  audio/
  progress/
  localization/
  ui/
```

Create folders/modules as responsibilities actually emerge.

## Testing

Prefer automated tests for deterministic logic, for example:

- progress store
- save parsing/migration
- animal registry
- activity/round generation
- answer evaluation
- localization
- interaction target selection

Do not spend large effort unit-testing every Phaser animation.

Use actual-device testing early for touch, layout, audio and lifecycle behavior.

## Minimum device testing

### iPad

- at least one real iPad
- Safari
- packaged build once packaging exists

### iPhone

- at least one real iPhone
- Safari
- packaged build once packaging exists

### Desktop development

- macOS Safari
- Chromium-based browser for debugging

Important scenarios:

- landscape
- safe areas
- rapid repeated tapping
- touch during animations
- background/resume
- audio resume
- muted device
- offline/no network
- small iPhone
- large iPad


---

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


---

# Shared Coding-Agent Rules

# My Little Ocean — Coding Agent Instructions

This repository is a touch-first game for children aged approximately 3–6.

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

## Interaction rules

Essential gameplay must work with one finger.

Interactions should:

- use generous hit areas
- respond quickly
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

## iOS/iPadOS requirements

- respect safe areas
- do not assume audio autoplay
- tolerate app background/resume
- keep core gameplay available offline
- design for landscape during the MVP
- avoid layouts that depend on one specific iPhone or iPad size

## Completion checks

For code changes, run the relevant available checks before finishing. As the repository gains them, this should normally include:

- tests
- typecheck
- lint
- production build

Report any check that cannot be run or does not pass.

## Documentation to read

For substantial work, read the relevant project documents:

- `docs/PRODUCT.md`
- `docs/TODDLER-UX.md`
- `docs/ARCHITECTURE.md`

For milestone work, also read:

- `docs/ROADMAP.md`
- the relevant file under `docs/tasks/`

## Requirement conflicts

Do not silently resolve meaningful contradictions.

The current requested task takes precedence when it intentionally changes the product. When a requested change supersedes persistent documentation, update the affected documentation as part of the change when appropriate.


---

# Implementation Tasks

The split repository bundle stores these as individual files under `docs/tasks/`.

## Task 001 — Bootstrap

# Task 001 — Bootstrap

## Goal

Create the first runnable project.

## Scope

Use TypeScript, Phaser 3 and Vite.

Primary target devices are iPad and iPhone.

Create only what is necessary for:

- boot/loading scene as needed
- reef scene
- placeholder underwater background
- placeholder player fish
- touch-first follow-finger movement
- WASD/arrow movement as a development fallback
- responsive landscape sizing

## Requirements

- respect safe areas in the page/app layout
- do not add a virtual joystick
- do not add gamepad support
- no backend
- no final art
- no unnecessary architectural layers
- document install, dev, test and build commands
- add reasonable linting/formatting
- add a test setup appropriate for later deterministic logic

Use current stable, compatible dependencies and pin them.

## Acceptance criteria

- local development command starts the game
- production build succeeds
- tests/checks available at this stage pass
- pointer/touch movement works in browser emulation
- keyboard fallback works
- resizing does not obviously break the landscape scene


## Task 002 — First Interactive Animal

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


## Task 003 — Discovery & Persistence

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


## Task 004 — Initial Five Animals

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


## Task 005 — My Animals

# Task 005 — My Animals

## Goal

Add the collection screen.

## Requirements

- display all registered animals
- discovered animals appear normally
- undiscovered animals appear as friendly silhouettes
- tapping a discovered animal gives a playful enlarged/animated response
- tapping an undiscovered animal has no negative feedback
- navigation is understandable without reading
- layout works in both iPad and iPhone landscape sizes
- respect safe areas
- use large touch targets

Use the existing animal registry and progress state.

## Acceptance criteria

- collection reflects persisted discovery state
- child can enter and leave the collection without getting trapped
- touch interactions remain forgiving
- small and large landscape viewport tests do not obviously break layout
- relevant checks/build pass


## Task 006 — Bubble Pop

# Task 006 — Bubble Pop

## Goal

Implement the first standalone sensory activity.

## Requirements

- bubbles spawn and float upward
- tapping a bubble pops it immediately
- touch targets are forgiving
- popping gives clear visual feedback
- some bubbles may reveal registered animals or simple objects
- no score
- no timer
- no losing
- no required text
- rapid repeated taps cannot break activity state

Keep the first implementation small.

## Acceptance criteria

- activity starts and ends/returns safely
- bubbles can be popped reliably on touch
- repeated taps do not cause exceptions or stuck state
- activity works on representative iPhone/iPad landscape viewport sizes
- relevant checks/build pass


## Task 007 — Find an Animal

# Task 007 — Find an Animal

## Goal

Implement the first lightweight educational activity.

## Round

Present a target animal using visual emphasis and, when audio is available, an optional spoken name.

Show 2–3 large animal choices.

## Feedback

Target selection:

- playful success animation
- bubbles/sparkles
- positive sound where available

Other selection:

- neutral playful wiggle/reaction
- no harsh error sound
- no penalty
- child can immediately try again

## Requirements

- no timer
- no score requirement
- no reading dependency
- large touch targets
- do not require audio
- reuse registered animals rather than duplicating animal metadata

## Acceptance criteria

- rounds can be generated safely
- selecting the target succeeds
- selecting another animal does not punish or lock the child
- relevant deterministic round/evaluation logic is tested
- relevant checks/build pass
