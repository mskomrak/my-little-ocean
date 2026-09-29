# Device Testing — My Little Ocean

How to verify the MVP on real iPads and iPhones before any scope expansion.

The desktop/browser logic pass is done (see `docs/ROADMAP.md` → Status). Automated tests cover
deterministic logic only; **touch, audio, safe areas, layout and lifecycle must be checked on
glass.** This document is the repeatable script for that pass and the place to record findings.

Run it against a release-mode build (`npm run build && npm run preview`) as the baseline, and use
the dev server only when you need to poke at state (see *Debug access*).

---

## What this pass must answer

These are the open questions. Everything else here is regression checking.

1. Does touching and holding the water actually move the fish the way a 3–6 year old expects?
2. Do children hit the animals, the HUD buttons and the bubbles without precision?
3. Is the bottom-centre HUD row clear of the iPhone home-indicator swipe zone in landscape?
4. Does audio start on first touch, survive backgrounding/lock, and behave on a muted device?
5. Do safe-area insets actually resolve on notched devices, in-tab and installed to the Home Screen?
6. Does progress survive reload, tab suspension and offline use?
7. Is anything too slow, too busy, or too quiet/loud to enjoy?
8. Can an adult open the parent gate comfortably without normal play ever triggering it?

---

## Setup

```bash
npm install
npm run dev            # dev server on :5173, bound to the LAN (server.host = true)
npm run build          # production build
npm run preview        # serve the build on :4173 for the real baseline
```

**Reaching a device.** Use the network URL that Vite prints (`http://<your-lan-ip>:5173` or `:4173`)
and open it in Safari on the device. Same Wi-Fi network, no VPN.

**HTTPS caveat.** A `http://` LAN origin is not a secure context. This is fine for gameplay, but if
something behaves differently from desktop, retest over HTTPS (tunnel or the eventual Capacitor
build) before filing it as a bug, and label the finding with how it was served.

**Home Screen install.** Also test *Share → Add to Home Screen* and launch from the icon, because
standalone mode changes the viewport, safe areas and audio session handling.

**Debug access.**
- Dev server only (`npm run dev`, not the production build) exposes `window.__myLittleOcean`
  (a Phaser `Game`) for the console. Scene state is reachable as
  `__myLittleOcean.scene.getScene('Reef')`.
- Safari on macOS: *Safari → Settings → Advanced → Show features for web developers*, then
  *Develop → \<device\> → \<page\>* on the iPad/iPhone. Requires the device to trust the Mac
  (and, for some iOS versions, *Settings → Safari → Advanced → Web Inspector* to be on).
- Keep the Web Inspector Console open during the pass; report any `error`/`unhandledrejection`.

---

## Device matrix

Fill one row per device/browser/build combination tested.

| Device | OS | Safari / other | Build | Date | Tester | Result |
| --- | --- | --- | --- | --- | --- | --- |
| iPad (model) | | | preview / dev / home-screen | | | |
| iPhone (model) | | | preview / dev / home-screen | | | |
| Mac (desktop) | | Safari | preview | | | |
| Mac (desktop) | | Chromium | preview | | | |

Minimum per `docs/ROADMAP.md`: at least one real iPad, at least one real iPhone, plus macOS Safari
and a Chromium-based browser.

---

## Findings legend

Severity — **S1** blocks play or loses progress · **S2** breaks a core interaction or is
frightening/confusing for a child · **S3** cosmetic or mildly annoying · **S4** observation/idea.

Log every finding in the *Findings log* at the end. Do not fix here — fix, then re-run the affected
section.

---

## 1. Launch, orientation, viewport

- [ ] Opens directly to the reef with no text prompt, spinner or tap-to-start gate.
- [ ] Landscape fills the screen with no letterboxing, cropping or blurry scaling.
- [ ] First paint is quick (comfortably under ~2 s on a recent device, offline included).
- [ ] Rotating to portrait shows the animated rotate-device cue and nothing else broken.
      *Watch for:* the cue not covering the canvas, or the game continuing to run oddly behind it.
- [ ] Rotating back to landscape resumes a usable layout.
- [ ] Double-tap does not zoom; pinch does not zoom; long-press does not select text or open a
      context menu.
- [ ] No browser chrome appears in Home Screen mode, and the game still fills the screen.

## 2. Safe areas

- [ ] In landscape, no HUD button, animal, bubble or piece of text is clipped by a rounded corner.
- [ ] On notched iPhones, the left and right insets are respected (nothing under the sensor housing).
- [ ] The mute button (top-right, deliberately inset from the corner) and back button (top-left)
      are clear of the status bar / notch.
- [ ] The bottom HUD row is fully above the home indicator, and an upward swipe on the indicator
      does **not** trigger an activity button. *(Known risk: the row is bottom-centre.)*
- [ ] On iPad, where insets are usually zero, content is still comfortably inset from the edges.
- [ ] Behaviour is identical in-tab and installed to the Home Screen.
- [ ] No layout depends on one specific device size: check the smallest phone and the largest iPad.

## 3. One-finger movement (follow-finger)

- [ ] Touch and hold anywhere in the water: the fish swims toward the finger.
- [ ] Moving the finger drags the fish along; it eases rather than snapping or overshooting.
- [ ] Releasing lets the fish glide to a stop without drifting off or sticking to the edge.
- [ ] The fish never leaves the play area, and never gets stuck in a corner.
- [ ] Holding near the fish (small distance) does not cause jitter.
- [ ] Touching an animal does **not** drag the fish there on a plain tap, but holding and dragging
      from an animal does start swimming.
- [ ] Lifting a finger outside the canvas (over the HUD, off the edge) stops the fish; it does not
      keep swimming forever.
- [ ] Two fingers: a second touch while dragging does not fling the fish or wedge input.
- [ ] Wasd/arrow keys move the fish on a desktop keyboard (development fallback only).

## 4. Animal interaction & repeated tapping

For **each** of clownfish, octopus, crab, turtle, pufferfish, blue tang:

- [ ] The animal is visible, idles gently, and faces the fish as it swims past.
- [ ] A tap anywhere on or near the animal reacts immediately (well under ~200 ms).
- [ ] The reaction is playful and distinct between animals.
- [ ] Hammering the same animal ~20 times rapidly: reactions restart cleanly, nothing sticks,
      no console errors.
- [ ] Tapping while the reaction animation is mid-play still reacts.
- [ ] Tapping two animals in quick succession is handled.
- [ ] Tapping the gap between two overlapping animals still hits the intended one.
- [ ] Animals remain inside the play area on every device size and are not hidden behind the HUD.

## 5. Discovery & persistence

- [ ] First touch of a new animal shows the lightweight "new friend" celebration.
- [ ] The celebration dismisses itself, never blocks input, and does not appear on subsequent taps.
- [ ] While the celebration is on screen you can still tap animals and move the fish.
- [ ] Hard-reload the page: discovered animals stay discovered.
- [ ] Background the app, return, reload: discovery persists.
- [ ] Enable airplane mode, reload: the game starts and discovery persists (no network needed).
- [ ] Corrupt the save deliberately (`localStorage.setItem('my-little-ocean/save', 'not json')` in
      the Web Inspector, then reload): the game still starts, with empty progress and no crash.
- [ ] Private/incognito browsing: the game still plays (progress may not survive).
- [ ] Fill storage / storage blocked: gameplay is unaffected.
- [ ] Rapidly discover all six animals: all six persist, no duplicates.

## 6. My Animals

- [ ] The collection button opens a grid of all six animals (3 x 2 in landscape).
- [ ] Discovered animals are in colour; undiscovered are friendly silhouettes (no scary or broken art).
- [ ] Touching a discovered animal enlarges/animates it and speaks its name.
- [ ] Touching an undiscovered animal only wiggles it — no error tone, no "wrong" feedback.
- [ ] Rapid repeated taps on a card are safe.
- [ ] Layout works on the smallest phone and largest iPad landscape, respecting safe areas.
- [ ] The back control is obvious and always returns to the reef; a child cannot get trapped.
- [ ] Cards are large enough to hit comfortably with a thumb or a small finger.

## 7. Bubble Pop

- [ ] Bubbles spawn at the bottom and float up with gentle sway.
- [ ] Tapping a bubble pops it immediately with clear visual feedback and a pop sound.
- [ ] Some bubbles reveal an animal or a shell/starfish; most are empty.
- [ ] A revealed animal scales up, drifts away and cleans itself up (no leftovers piling up).
- [ ] No score, timer, counter or failure state is visible.
- [ ] Rapid repeated tapping cannot break the activity or leave stuck bubbles.
- [ ] Leaving the activity and returning resets it cleanly (no stale bubbles or timers).
- [ ] Works on small and large landscape viewports.

## 8. Find an Animal

- [ ] The target animal is shown large, with a spoken name when audio is available.
- [ ] Two or three large choices appear (fewer on smaller screens).
- [ ] Choosing the target gives success feedback; a new round follows automatically.
- [ ] Choosing a different animal gives a gentle wiggle and a soft tone — never a buzz or a
      "wrong" indicator — and you can immediately try again.
- [ ] Rapidly tapping every card, including during the success pause, cannot wedge the round.
- [ ] The activity is completable with sound muted and with no reading.
- [ ] Leaving and returning starts a fresh, valid round.

## 9. Color Match

- [ ] A large fish of the target colour is shown, and the colour word is spoken when audio is
      available.
- [ ] Two or three large choices appear (fewer on smaller screens).
- [ ] Every visible fish of the target colour counts as correct: colours may repeat, so a round can
      legitimately show two red fish.
- [ ] Choosing a fish of the target colour gives success feedback; a new round follows
      automatically with a new colour.
- [ ] Choosing a different colour gives a gentle wiggle and a soft tone — never a buzz or a
      "wrong" indicator — and you can immediately try again.
- [ ] Rapidly tapping every fish, including during the success pause, cannot wedge the round.
- [ ] The activity is completable with sound muted and with no reading.
- [ ] Leaving and returning starts a fresh, valid round.

## 10. Counting

- [ ] The octopus sits with a row of empty slots beside it, above the pool of little fish: the
      number of slots, backed by the spoken number word, is the whole request, and no numeral
      appears anywhere.
- [ ] A round asks for 2–5 fish, and the pool always offers one fish more than that: the child
      picks which fish to give, and no fish is ever wrong.
- [ ] Tapping a fish swims it into one slot and the running count is spoken; a light acknowledgement
      (sparkles and a small octopus pulse) follows each arrival.
- [ ] Tapping the same fish twice adds only one fish.
- [ ] The octopus celebrates exactly when the last needed fish arrives — "Well done!", sparkles and
      the success tone — and a new round starts on its own with a new request.
- [ ] Hammering the pool during the celebration adds nothing to the next round, and the new round
      always starts with empty slots and a full pool.
- [ ] There is no score, timer, wrong answer, over-tapping state or way to fail.
- [ ] The activity is playable with sound muted (the slot row still shows the request) and needs no
      reading at any point.
- [ ] Prompt, octopus, slot row and pool stay clear of each other, of the bottom HUD row and of the
      safe areas on the smallest phone and the largest iPad.
- [ ] Leaving and returning starts a fresh round.

## 11. Audio

- [ ] Nothing plays before the first touch/click (no autoplay attempt, no console warnings).
- [ ] The first touch unlocks audio: buttons beep, animals chime, bubbles pop.
- [ ] Speech: animal names are spoken on discovery and in the collection, in a clear voice.
- [ ] Rapid taps do not stack up a queue of overlapping speech.
- [ ] Mute button silences effects, speech **and** music, and the icon changes.
- [ ] Mute survives a reload.
- [ ] Unmuting restores sound without a reload.
- [ ] Ambient music starts after the first touch, is calm and quiet, and does not restart or
      stutter when moving between the reef, My Animals, Bubble Pop and Find an Animal.
- [ ] Music never gets louder, faster or busier the longer it plays (listen across several loops).
- [ ] Speech (animal names, the settings voice sample) is clearly audible over the music: music
      ducks under speech and comes back afterwards.
- [ ] Backgrounding the app silences audio; returning restores it (or stays silent until the next
      touch — either is acceptable, but it must not play garbled or double up).
- [ ] Locking and unlocking the device behaves the same way.
- [ ] A phone call / Siri / another app taking audio focus: on return, audio recovers without a reload.
- [ ] With the ringer/silent switch off, effects are silent but gameplay is unaffected.
- [ ] No clicks, pops, or runaway feedback loops after many rapid interactions.

## 12. Parent settings (adult-only gate)

The gate itself is deliberately hard: test it with adult hands, then try to trigger it by playing
normally (resting a hand on a corner, tapping corners quickly, two thumbs at once).

- [ ] Holding both top corners simultaneously for ~3 s opens Settings, with quiet rings filling in
      each corner while the hold is in progress.
- [ ] Releasing either finger early opens nothing and causes no side effect.
- [ ] Sliding a finger out of a corner cancels the hold, with no side effect.
- [ ] A single-corner hold, two quick corner taps, and holding one corner while tapping elsewhere
      all fail to open Settings.
- [ ] Holding the top-right corner (the parent gesture) does **not** toggle mute.
- [ ] A normal tap on the mute button still toggles mute.
- [ ] The reef is frozen behind Settings and resumes cleanly, in place, on exit.
- [ ] Effects, Voice and Music sliders all take effect live while dragging; Music continues playing
      and changes level without restarting.
- [ ] A spoken sample plays when the Voice slider changes; a tone plays when Effects changes.
- [ ] Language switches immediately, each language shown in its own language, and the reef HUD
      labels are in the new language on return.
- [ ] Reset progress requires a press-and-hold with visible progress, never a single tap, and
      afterwards discovered animals are gone while volumes, language and mute are unchanged.
- [ ] Every settings change survives a reload.
- [ ] Layout is correct on the smallest iPhone and the largest iPad in landscape, with safe areas
      respected and no control clipped or overlapping another.

## 13. Lifecycle

- [ ] Background the app for ~30 s and return: the scene resumes, animation timing looks right,
      and the fish has not teleported or been left mid-tween.
- [ ] Background for several minutes and return: still healthy.
- [ ] Leave the tab suspended, come back: no crash, no duplicate HUD buttons, no doubled input
      (one tap must cause exactly one reaction).
- [ ] Rotate the device repeatedly: layout reflows each time, no drift or duplicated elements.
- [ ] Switching activities back and forth many times does not accumulate objects or slow down
      (watch the Web Inspector memory graph if available).
- [ ] No timer punishes the child for being away.

## 14. Offline

- [ ] Airplane mode from a cold start: the game loads and plays.
- [ ] Airplane mode mid-session: nothing breaks.
- [ ] No requests to remote hosts appear in the network panel during play (only local assets).

## 15. Performance & stability

- [ ] Motion is smooth on the target device; no visible stutter while swimming or popping bubbles.
- [ ] Long session (5–10 minutes of continuous play): no progressive slowdown, no memory growth
      spiralling, no fan/thermal complaints on older devices.
- [ ] Bubble Pop left running for a few minutes stays capped and stable.
- [ ] No console errors or unhandled rejections across the whole pass.

## 16. Ergonomics / toddler-specific

Run these by handing the device to the child if possible; otherwise judge with a child's hands in
mind (thumb reach, small fingers, imprecise aim).

- [ ] Every essential action is achievable with one finger, one tap, no dragging precision, no
      multi-touch, no hover.
- [ ] Nothing requires reading to proceed.
- [ ] Buttons and animals are comfortably larger than a child's fingertip.
- [ ] Nothing important sits under an edge or in the home-indicator swipe strip.
- [ ] Nothing punishes, scolds, counts down, or shows a negative symbol.
- [ ] The child can find a way out of every screen without adult help.
- [ ] Nothing is so fast it is scary or so slow it is boring.

## 17. Regression watch-list (fixed on desktop — confirm on device)

- [ ] HUD buttons and collection/choice cards respond to a tap **in the middle** of the button
      (this was a Phaser container hit-area bug; a regression would mean taps only work near an edge).
- [ ] Tapping a HUD button does not also move the fish or poke an animal behind it.
- [ ] A press in a top corner never moves the fish or pokes an animal (the parent gate owns it).
- [ ] Speech does not repeat endlessly in Bubble Pop (voice there is deliberately occasional).
- [ ] The whole app starts from a save written by an older build.

---

## Not in this build (do not file as bugs)

- Portrait gameplay — portrait shows the rotate cue only.
- Capacitor/native packaging, TestFlight, App Store — not started.
- Extra languages beyond English and Croatian.
- Per-child profiles, accounts, sync, analytics.
- A parental gate for leaving the app or for purchases (there are no purchases).
- Additional animals, biomes, activities, achievements, progress systems.
- Sign-in, sync, analytics, ads, purchases — permanently out of scope for the MVP.

---

## Findings log

| # | Section | Device | Severity | What happened | Repro steps | Fixed / verified |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | |
| 2 | | | | | | |
| 3 | | | | | | |

---

## Exit criteria

This pass is complete when:

- [ ] Every section above has been run on at least one real iPad and one real iPhone in landscape.
- [ ] Every S1 and S2 finding is fixed and re-verified on the device that produced it.
- [ ] S3/S4 findings are recorded and consciously deferred or fixed.
- [ ] `npm run check` still passes after any fixes.
- [ ] The remaining open questions in *What this pass must answer* are answered in writing.

After that, the next item is the **product decision gate** in `docs/ROADMAP.md`: observe an actual
young child using the MVP before adding any major systems.
