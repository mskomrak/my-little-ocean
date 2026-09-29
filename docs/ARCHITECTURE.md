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

## Implemented architecture (MVP)

This section records how the direction above is actually realised, and where the
implementation intentionally diverges from the illustrative examples.

### Scenes

Phaser scenes are the composition unit; there are no activity base classes.

| Scene | Responsibility |
| --- | --- |
| `BootScene` | Generates all textures, then starts the reef. No assets are downloaded. |
| `ReefScene` | Player fish, six animals, discovery, HUD entry points to activities. |
| `CollectionScene` | My Animals grid (discovered vs. silhouette). |
| `BubblePopScene` | Standalone sensory activity. |
| `FindAnimalScene` | First educational activity. |
| `ColorMatchScene` | Second educational activity: find the fish of a named colour. |
| `CountingScene` | Third educational activity: give the octopus the requested number of fish. |
| `SettingsScene` | Adult settings (volumes, mute, language, reset progress), launched while the reef is paused. |

Each scene computes its own layout from the current viewport and `safeBounds()`,
so the same code fills an iPad or an iPhone landscape screen. Scenes register
`resize`/`shutdown` handlers and remove them on shutdown to avoid leaks.

### Animal model (evolved shape)

The documented example used `animations: { idle, interact }` referencing animation
keys and a `spriteKey` spritesheet. The MVP has no spritesheets, so the shape was
adapted: animals are single generated textures, and "animations" became
data-parameterised motion.

```ts
interface AnimalDefinition {
  id: AnimalId;
  name: LocalizedString;
  spriteKey: string;          // generated placeholder texture
  displayScale: number;
  hitRadiusFactor: number;    // generous touch radius multiplier
  idle: IdleMotion;           // bob / sway / pulse / drift amplitudes + periods
  reaction: InteractionReaction; // scale / rotate / offset / bubbles / sparkles
  voice?: Partial<Record<LanguageCode, string>>;
  discovery: { enabled: boolean };
}
```

`entities/Animal.ts` is the only place that interprets `IdleMotion` and
`InteractionReaction`. Adding an animal means adding a definition and its art
entry, not touching gameplay systems. Reactions stop and restart cleanly, so
rapid and repeated taps can never stack tweens or wedge state.

### Placeholder art pipeline

Art is declared as data (`art/partTypes.ts`: ellipse/circle/rect/triangle/line/
polygon parts) and rendered into Phaser textures at boot (`art/parts.ts`,
`art/textures.ts`). This keeps the repository asset-free and offline-capable.
Replacing the placeholders with real files only requires loading under the same
texture keys (`TextureKeys`, `animalSpriteKey(id)`).

### Interaction

`interaction/InteractionSystem.ts` stores `Interactable` objects and uses the pure
`findTargetAt()` (radius pass, most-central wins) for forgiving hit testing.
Animals, bubbles and reveals all implement `Interactable`. Scenes re-evaluate the
target on every tap and never lock input.

`ui/Hud.ts` exposes `hitTest()`; scene-level pointer handlers consult it before
world input so a button tap never also moves the fish or pokes an animal.

**Phaser gotcha:** hit areas on a `Container` are expressed with a *top-left*
origin (`displayOriginX = width / 2` is added during hit testing), so a centred
circle is `new Phaser.Geom.Circle(size / 2, size / 2, radius)`.

### Activities

Activity *rules* are pure modules, separate from the scenes that render them:

- `activities/bubblePop/content.ts` → bubble reveal selection.
- `activities/findAnimal/round.ts` → round generation and answer evaluation.
- `activities/colorMatch/round.ts` → colour round generation, where colours may repeat
  between choices so more than one visible fish can be correct.
- `activities/counting/round.ts` → counting round generation, clamped to the 2–5 range the
  spoken number words cover; the target travels to the child as a row of slots plus a spoken
  word, never as a numeral.

All of them accept an injectable `RandomSource` (`game/random.ts`), which is what makes
them deterministic under test. No score, timer or failure state exists in any
activity; a wrong choice only produces a gentle wiggle and a soft tone.

### Persistence

`progress/ProgressStore.ts` takes an injected `StorageLike`, so it never touches
`localStorage` directly and degrades to in-memory storage when storage is blocked
or full. `progress/saveGame.ts` owns the versioned shape and sanitises everything
it parses: malformed JSON, wrong types, out-of-range volumes, unknown languages
and stale animal ids all fall back safely. Writes happen immediately on change.

### Audio

Phaser's audio manager is disabled (`audio: { noAudio: true }`); `audio/AudioService.ts`
uses Web Audio to synthesise short effects, an ambient music loop and `speechSynthesis` for
spoken animal names. It is created lazily, unlocked from the first user gesture, refuses to
throw, suspend/resumes across backgrounding, and is silenced by a persisted mute setting.
Speech is optional feedback: it never gates gameplay, and voice is used sparingly (discovery,
collection, find-animal, settings samples) to avoid repetition fatigue.

### Ambient music

The ambient loop is generated, not downloaded. The pattern is pure data in
`audio/musicPattern.ts` (a constant drone plus a 24 s loop of quiet pad and arpeggio notes), and
`AudioService` schedules it a loop at a time against the `AudioContext` clock, so it never drifts
or restarts on scene changes. A dedicated music gain node applies `musicVolume`, mute, ducking and
background fade-out, which is what lets the Music slider take effect live. The loop is fixed: it
never adds layers, speeds up or gets louder. There is no second audio system and no Phaser audio
manager involved. If the generated loop ever proves unpleasant, replacing it with a looping asset
under `public/audio/music/` keeps the same slider and settings behaviour.

### Parent gate and settings

The adult-only entry lives in `interaction/parentGesture.ts` as a pure state machine: the scene
feeds it pointer positions and timestamps and reads back progress, so the timing rules (both
corners, simultaneous presses, cancels on slip or release, hold duration) are unit tested with no
Phaser dependency. `ReefScene` draws the corner feedback rings with the shared
`ui/progressRing.ts` helper and, when the hold completes, pauses itself and launches
`SettingsScene`; the settings screen resumes it on exit. Because the mute button sits inside the
old right-corner zone, `Hud.layout()` offsets it just clear of the gesture zone: a corner press
can never also toggle mute, and a normal tap on the button is still a normal tap. `ProgressStore.reset()`
clears discovered animals only, so a parent's volume and language choices survive a reset.

### Testing

Vitest (node environment) covers deterministic logic only: save parsing, the
progress store, the animal registry, localization, target selection, find-animal
round generation, bubble reveals, the parent-gate gesture timing and the ambient music pattern.
Touch, layout, audio and lifecycle behaviour are verified on real devices as the roadmap requires.
