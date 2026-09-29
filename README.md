# My Little Ocean

Touch-first marine exploration and activity game for young children.

## Target

- **Primary platforms:** iPad and iPhone
- **Secondary platform:** desktop browser for development and testing
- **Target age:** approximately 3–6
- **Orientation for MVP:** landscape
- **Core experience:** explore, touch animals, discover them, revisit them, and play short activities

## Technology direction

- TypeScript
- Phaser 3
- Vite
- Web Audio / browser audio APIs
- `localStorage` for MVP progress
- Capacitor as the intended later path to an installable iOS/iPadOS app

Use current stable, mutually compatible versions when the project is bootstrapped and pin them in the repository.

## Local development

Dependencies are pinned in `package.json` (Phaser 3, Vite, TypeScript, Vitest, ESLint, Prettier).

```bash
npm install        # install pinned dependencies
npm run dev        # start the Vite dev server (http://localhost:5173)
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
npm test           # run the deterministic logic tests (Vitest)
npm run typecheck  # tsc --noEmit
npm run lint       # ESLint
npm run format     # Prettier write
npm run check      # typecheck + lint + test + build
```

The dev server is exposed on the local network (`--host`) so a real iPad or iPhone on the same
network can open it in Safari for touch testing.

### What to expect when it runs

The app opens straight into the reef: a follow-finger player fish, six touchable animals, and
large icon buttons for **My Animals**, **Bubble Pop** and **Find an Animal**. Audio is generated
with Web Audio and only starts after the first touch/click, per iOS rules; that includes a calm
ambient music loop. Progress and settings are stored in `localStorage`.

Holding **both top corners simultaneously for about three seconds** opens the adult settings
screen (effects/voice/music volume, mute, English/Hrvatski, reset progress). The hold is
adult-only and the reef pauses behind it.

## Documentation map

- [`AGENTS.md`](AGENTS.md) — concise project rules for coding agents
- [`CLAUDE.md`](CLAUDE.md) — Claude Code loader for the shared agent rules
- [`docs/PRODUCT.md`](docs/PRODUCT.md) — product vision, scope, MVP and non-goals
- [`docs/TODDLER-UX.md`](docs/TODDLER-UX.md) — touch and toddler UX requirements
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — technical direction and system boundaries
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — implementation sequence, status and definition of done
- [`docs/DEVICE-TESTING.md`](docs/DEVICE-TESTING.md) — repeatable real-device verification checklist
- [`docs/tasks/`](docs/tasks/) — bounded implementation tasks

## Source layout

```text
src/
  main.ts            # game bootstrap, audio unlock on first gesture
  game/              # Phaser config, shared services, depth ordering, RNG
  art/               # declarative placeholder art + texture generation
  animals/           # animal definitions + registry
  entities/          # PlayerFish, Animal, Bubble
  interaction/       # Interactable, InteractionSystem, forgiving target selection
  activities/        # pure activity logic (bubble reveals, find-animal rounds)
  progress/          # versioned save shape + ProgressStore
  localization/       # localized strings and lookup
  audio/             # Web Audio effects + speech service
  reef/              # shared ocean background and reef decoration
  scenes/            # Boot, Reef, Collection, BubblePop, FindAnimal
  ui/                # HUD, buttons, cards, celebration, effects, safe areas
tests/               # Vitest coverage for deterministic logic
```

## Source-of-truth rule

The current user/requested task has highest project-level precedence.

For persistent project documentation:

1. `AGENTS.md` contains cross-cutting engineering rules.
2. `docs/PRODUCT.md` and `docs/TODDLER-UX.md` define product behavior and UX constraints.
3. `docs/ARCHITECTURE.md` defines current technical direction.
4. `docs/ROADMAP.md` defines sequencing, not immutable requirements.
5. A task file defines the scope of that implementation increment.

If implementation and documentation disagree, do not silently reinterpret the requirement. Follow the current product/UX requirement unless the requested change explicitly supersedes it, and update the relevant documentation when behavior intentionally changes.
