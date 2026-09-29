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
