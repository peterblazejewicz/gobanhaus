# 碁盤ハウス gobanhaus

**A 9×9 Go board for the browser — where a 2,500-year-old game meets Bauhaus minimalism and Dieter Rams design principles.**

碁盤ハウス (gobanhaus) is a local-first, single-page web application for playing Go (碁) on a 9×9 board. Two players share one screen, placing black and white stones in alternating turns. No accounts, no servers, no telemetry — just the board, the stones, and the game.

The design fuses the warmth of a traditional kaya wood *goban* (碁盤) with the geometric clarity of the Bauhaus school and the honest minimalism of Dieter Rams. Every pixel earns its place.

---

## Features

- **Full 9×9 Go ruleset** — alternating play, capture via liberty counting, ko rule, suicide prevention, territory scoring with 6.5 komi
- **Dark & light themes** — three-state toggle (Light / System / Dark) respects OS preference via `prefers-color-scheme`, persisted to localStorage
- **Local-first persistence** — game state auto-saves after every move; survives page refresh
- **Move log** — scrollable kifu (棋譜) recording every move
- **Undo** — full undo via history replay, correctly restoring captures
- **Last-move indicator** — contrasting dot on the most recently placed stone
- **Ghost stone preview** — semi-transparent hover preview on valid intersections
- **New Game confirmation** — modal prevents accidental reset
- **Responsive** — desktop sidebar layout, compact mobile layout

## Quick Start

```bash
git clone https://github.com/AzureKn1ght/gobanhaus.git
cd gobanhaus

npm install
npm run dev
```

Requires **Node.js 24** (LTS). Use [nvm](https://github.com/nvm-sh/nvm) with the included `.nvmrc`:

```bash
nvm use
```

## Commands

```bash
npm run dev              # Start dev server (http://localhost:5173)
npm run build            # Production build
npm run test             # Run all tests (engine + integration)
npm run test:engine      # Vitest unit tests (pure-function engine)
npm run test:integration # Playwright browser tests
```

## Tech Stack

- **React 18** with TypeScript
- **Vite** — build tool and dev server
- **Tailwind CSS v4** — utility-first styling with custom Go theme tokens
- **motion** — stone placement and capture animations

## Project Structure

```
gobanhaus/
├── src/
│   ├── lib/game-engine.ts        # Pure-function Go rules engine
│   ├── app/hooks/useGoGame.ts    # Game state management
│   ├── app/hooks/useTheme.ts     # Theme preference
│   ├── app/components/           # React UI components
│   └── styles/go-theme.css       # Design tokens (light + dark)
├── tests/
│   ├── engine/                   # Vitest unit tests (38 tests)
│   └── integration/              # Playwright browser tests (18 tests)
└── docs/
    ├── PRD.md                    # Product requirements
    └── GAME_RULES.md             # Go rules for contributors
```

## Documentation

| Document | Description |
|----------|-------------|
| [PRD](docs/PRD.md) | Product requirements — features, acceptance criteria |
| [Game Rules](docs/GAME_RULES.md) | Go rules reference for contributors |
| [CLAUDE.md](CLAUDE.md) | Architecture rules, module boundaries, dev workflow |

## Design Principles

> "Good design is as little design as possible." — Dieter Rams

1. **Warm, not cold.** The board is kaya gold, not flat gray. Dark mode is lamplight, not spaceship.
2. **Honest materials.** No gradients, no gloss, no skeuomorphic shadows.
3. **Nothing superfluous.** If an element doesn't aid gameplay, it's removed.
4. **The object never fills its space.** Stones are 83% of cell size. Rams proportion.

## Name

**碁盤ハウス** (gobanhaus) — kanji 碁盤 (*goban*, the Go board) + katakana ハウス (*hausu*, from German *Haus* as in Bauhaus). The name is the design philosophy: a 2,500-year-old East Asian game housed in a Western modernist frame.

## License

[MIT](LICENSE)
