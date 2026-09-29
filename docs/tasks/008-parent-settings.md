# Task 008 — Parent Settings

## Goal

Add an adult-only settings screen (volume, language, reset progress) and a calm ambient
background music loop.

This is intentionally **not part of the MVP** in `docs/PRODUCT.md`, which describes the
parent entry as a *future* possibility. The requested task takes precedence, so build it — and
update `docs/PRODUCT.md`, `docs/ARCHITECTURE.md` and `docs/ROADMAP.md` to say it now exists.

The two hard constraints are:

1. A toddler must not be able to open it by random tapping.
2. Nothing a child can reach may be changed accidentally by a child.

## Entry gesture

Hold **both top corners of the screen** at the same time for about **3 seconds**.

- Left corner and right corner must be pressed *simultaneously*.
- Both presses must stay inside their corner zone for the whole hold; slipping out cancels.
- Releasing either finger before the hold completes cancels, with no side effects.
- Give quiet visual feedback while the hold is in progress (for example a slowly filling ring
  in each corner) so a parent can tell it is working. No text is needed.
- Only unlocked after the hold completes; nothing happens on the way there.

### A note on the one-finger rule

The one-finger rule in `docs/TODDLER-UX.md` applies to **child gameplay**. The parent gate is
adult-only and two-finger by design; that is exactly what keeps it out of a toddler's reach.

### Known conflict to solve

The HUD mute button currently sits in the top-right corner, which overlaps the right-hand
gesture zone. If a parent holds that corner for 3 seconds, mute must **not** toggle.

Recommended fix: give `IconButton` an optional "should ignore this press" predicate and have the
HUD buttons consult the gesture tracker, so presses that are part of a two-corner hold do not
fire their action. Alternatively, reposition the mute button clear of the corner zone — but do
not simply accept the mute toggle as a side effect.

Also consider: the same gesture on the settings screen could close it, but a large, obvious
"Done" button is enough and easier for an adult.

## Settings screen

A separate scene (`Settings`), not a modal inside the reef.

- Pause the scene underneath so the reef is not running, animating, or poking through.
- Respect safe areas; work in iPad and iPhone landscape; large touch targets; adults may read.
- Volume: **Effects**, **Voice** and **Music** sliders, each with live feedback when changed
  (a sample tone for effects, a spoken sample for voice, and the music itself fading in/out for
  music).
- Music defaults to the existing saved value (`musicVolume: 0.5`). Do not change the default
  silently; a parent can lower it.
- Mute: keep the existing mute control working here too, or make it obvious how mute and the
  sliders relate. Mute is already persisted in the save.
- Language: English / Hrvatski, switchable, applied immediately. Show each language in its own
  language ("English", "Hrvatski"). Default remains English.
- Reset progress: clears discovered animals. This is destructive, so it is a **hold-to-confirm**
  control (press and hold for ~2 seconds, with visible progress), never a single tap.
- Clear, large way back. Leaving the screen resumes the scene underneath.
- All changes save immediately through the existing progress store.

## Background music

A single calm ambient loop, generated with Web Audio so there is still nothing to download and
no third-party music to license.

- Build it from slow, sparse, quiet layers: a soft pad / slow arpeggio over a low drone, with a
  long loop (roughly 20–30 s) so repetition is not obvious.
- It must **never** get louder, faster, or add layers over time. Calm and flat for the whole
  session. No stingers, no drama, no percussion that could startle.
- Start only after the first user gesture, together with the rest of audio (iOS rules). Never
  attempt autoplay.
- Honour the persisted mute setting and `musicVolume` at all times, including changes made
  while it is playing.
- Stop or fade out when the app is backgrounded or locked, and come back gently on return.
- Duck (drop the volume) while speech is playing so animal names stay clear, then come back.
- Never overlap two loops, and never restart audibly on scene changes — going to the collection
  or an activity should not restart the music.
- Escape hatch: if the generated loop is unpleasant in practice, replace it with a real looping
  asset under `public/audio/music/` and keep the same slider and settings behaviour. Note that
  decision in `docs/ARCHITECTURE.md` if it happens.

## Out of scope

- Extra languages beyond English and Croatian.
- Per-child profiles, accounts, sync, analytics.
- Any child-facing UI change beyond what the entry gesture requires.
- A parental gate for leaving the app or for purchases (there are none).

## Decisions (settled by the product owner)

1. **Music slider:** yes — add ambient background music, and add the Music slider with it.
2. **Reset progress:** hold the button to confirm (child-proof, one control, easy to explain).
3. **Gesture feedback:** whatever is simplest to build and maintain.

## Still to decide while coding

The gesture-timing logic should live in a small pure module so it can be unit tested. Decide
there whether the corner rings are drawn by the scene that owns the gesture or by a tiny shared
helper, and keep it to one place.

## Context from the current implementation

Use what exists; do not build parallel systems.

- `src/progress/ProgressStore.ts` — `settings` getter, `updateSettings(patch)`, `setMuted()`,
  `reset()`, plus `discover()` / `discoveredAnimals`. All writes persist immediately.
- `src/progress/saveGame.ts` — the versioned shape. `settings` = `musicVolume`, `effectsVolume`,
  `voiceVolume`, `language`, `muted`. Parsing already sanitises and clamps.
- `src/game/context.ts` — shared `progressStore`, `audio`, `syncAudioSettings()`,
  `currentLanguage()`.
- `src/audio/AudioService.ts` — `applySettings()`, `play(effect)`, `speak(text, language)`,
  `stopSpeech()`, `unlock()`, `suspend()`/`resume()`. Call `applySettings` then
  `syncAudioSettings()` after any change. Music support is **new work**: the service currently
  only synthesises one-shot effects and speech, so it needs a small music scheduler plus
  start/stop/volume and ducking. Keep it inside this service rather than adding a second audio
  system.
- `src/localization/index.ts` — `LANGUAGES`, `t(key, language)`, `formatTemplate()`.
  Add new `UiStringKey` entries there; do not hard-code strings in the scene.
- `src/ui/Hud.ts` + `src/ui/IconButton.ts` — HUD buttons, `hitTest()` gating, press feedback.
- `src/scenes/hudHelpers.ts` — `hudLabels(language)` and `toggleMute(hud)` are shared by scenes.
- `src/scenes/ReefScene.ts` — the pattern to copy: `create()` builds, `layout(width, height)`
  runs on `resize`, and a `shutdown` handler removes listeners and destroys objects. Register
  and unregister listeners the same way so scene switching cannot leak.
- `src/ui/safeArea.ts` — `getSafeAreaInsets()`, `safeBounds()`.
- `src/ui/textStyle.ts` — `labelStyle()` for adult-readable text.
- Scene keys live in `src/scenes/keys.ts`, and scenes are listed in `src/game/config.ts`.

Keep the gesture's timing logic in a small pure module (no Phaser imports) so it can be unit
tested; the scene should only feed it pointer positions and timestamps.

## Acceptance criteria

- Holding both top corners for the required time opens settings; releasing early does nothing.
- Normal child play cannot open it: single-corner holds, two quick corner taps, and holding one
  corner while tapping elsewhere all fail to trigger it.
- Holding the top-right corner gesture does not toggle mute.
- The reef is paused while settings is open and resumes cleanly on exit.
- Effects, voice and music volume, language, and mute changes take effect immediately and
  survive a reload.
- Music starts after the first gesture, keeps playing across scene changes without restarting,
  respects mute and the Music slider live, fades out when backgrounded and returns on resume,
  ducks under speech, and never increases in volume or intensity over time.
- No music is requested or played before the first user gesture.
- Reset progress clears discovered animals, requires a deliberate confirmation, is confirmed
  visually after it happens, and does not corrupt the save.
- Corrupt or missing save data still starts the game safely.
- Layout is correct on small iPhone and large iPad landscape and respects safe areas.
- New strings exist in both English and Croatian.
- Deterministic logic has tests (gesture timing/arming, settings clamping/patch behaviour,
  reset clearing progress) and `npm run check` passes.
- `docs/PRODUCT.md`, `docs/ARCHITECTURE.md` and `docs/ROADMAP.md` are updated to reflect that
  parent settings and background music now exist. In particular, `docs/ROADMAP.md` currently
  notes that `musicVolume` exists but no music plays — that note must change.
