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

## Documentation map

- [`AGENTS.md`](AGENTS.md) — concise project rules for coding agents
- [`CLAUDE.md`](CLAUDE.md) — Claude Code loader for the shared agent rules
- [`docs/PRODUCT.md`](docs/PRODUCT.md) — product vision, scope, MVP and non-goals
- [`docs/TODDLER-UX.md`](docs/TODDLER-UX.md) — touch and toddler UX requirements
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — technical direction and system boundaries
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — implementation sequence and definition of done
- [`docs/tasks/`](docs/tasks/) — bounded implementation tasks

## Source-of-truth rule

The current user/requested task has highest project-level precedence.

For persistent project documentation:

1. `AGENTS.md` contains cross-cutting engineering rules.
2. `docs/PRODUCT.md` and `docs/TODDLER-UX.md` define product behavior and UX constraints.
3. `docs/ARCHITECTURE.md` defines current technical direction.
4. `docs/ROADMAP.md` defines sequencing, not immutable requirements.
5. A task file defines the scope of that implementation increment.

If implementation and documentation disagree, do not silently reinterpret the requirement. Follow the current product/UX requirement unless the requested change explicitly supersedes it, and update the relevant documentation when behavior intentionally changes.
