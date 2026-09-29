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
