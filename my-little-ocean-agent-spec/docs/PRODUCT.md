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
