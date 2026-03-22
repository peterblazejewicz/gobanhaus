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

## Design Principles

> "Good design is as little design as possible." — Dieter Rams

1. **Warm, not cold.** The board is kaya gold, not flat gray. Dark mode is lamplight, not spaceship.
2. **Honest materials.** No gradients, no gloss, no skeuomorphic shadows. Flat, warm, geometric, confident.
3. **Nothing superfluous.** If an element doesn't aid gameplay or understanding, it's removed.
4. **The object never fills its space.** Stones are 83% of cell size. Rams proportion.
5. **No false affordances.** If it looks clickable, it does something. If it does nothing, it doesn't look clickable.

## Quick Start

```bash
# Clone
git clone https://github.com/[your-username]/gobanhaus.git
cd gobanhaus

# Install
npm install

# Development
npm run dev

# Build
npm run build
```

## Tech Stack

- **React 18+** with TypeScript
- **Vite** — build tool and dev server
- **Tailwind CSS** — utility-first styling with custom Go theme tokens
- **shadcn/ui** — component primitives (button, dialog, tooltip)

## Project Structure

```
gobanhaus/
├── index.html                # Vite entry
├── vite.config.ts            # Vite configuration
├── postcss.config.mjs        # PostCSS / Tailwind
├── package.json
├── CLAUDE.md                 # Agentic AI development harness
├── src/
│   ├── main.tsx              # React entry point
│   ├── lib/
│   │   └── game-engine.ts    # Pure-function Go rules engine
│   ├── app/
│   │   ├── App.tsx           # Root component
│   │   ├── hooks/
│   │   │   ├── useGoGame.ts  # Game state management
│   │   │   └── useTheme.ts   # Theme preference management
│   │   └── components/
│   │       ├── Board.tsx     # Board rendering + interaction
│   │       ├── Sidebar.tsx   # Player info + move log
│   │       ├── Header.tsx    # Title + controls
│   │       └── ThemeToggle.tsx
│   └── styles/
│       ├── go-theme.css      # Design tokens (both themes)
│       └── ...
├── tests/
│   ├── engine/               # Game engine unit tests (Vitest)
│   └── integration/          # Browser tests (Playwright)
└── docs/
    ├── PRD.md                # Product requirements
    ├── DESIGN.md             # Design system specification
    ├── ARCHITECTURE.md       # Technical architecture
    └── GAME_RULES.md         # Go rules for contributors
```

## Documentation

| Document | Description |
|----------|-------------|
| [PRD](docs/PRD.md) | Product requirements — features, user stories, acceptance criteria |
| [Design System](docs/DESIGN.md) | Color tokens, typography, spacing, component specs for both themes |
| [Architecture](docs/ARCHITECTURE.md) | Module boundaries, engine API, state management, testing strategy |
| [Game Rules](docs/GAME_RULES.md) | Go rules reference for contributors unfamiliar with the game |

## Roadmap

- [x] Board rendering with star points and coordinates
- [x] Stone placement with turn alternation
- [x] Dark/light/system theme switching
- [x] localStorage persistence
- [x] Last-move indicator
- [x] Ghost hover preview
- [x] New Game confirmation modal
- [x] Move log (read-only kifu)
- [ ] **v1.0** — Capture logic (liberty counting, group detection)
- [ ] **v1.0** — Ko rule enforcement
- [ ] **v1.0** — Suicide rule prevention
- [ ] **v1.0** — Undo via history replay
- [ ] **v1.1** — Game-end scoring with territory overlay
- [ ] **v1.1** — Dead stone marking
- [ ] **v1.2** — Review mode (step through completed game)
- [ ] **v2.0** — AI opponent integration (KataGo/WASM)
- [ ] **v2.0** — 13×13 board support

## Name

**碁盤ハウス** (gobanhaus) — kanji 碁盤 (*goban*, the Go board) + katakana ハウス (*hausu*, from German *Haus* as in Bauhaus). The name is the design philosophy: a 2,500-year-old East Asian game housed in a Western modernist frame. The script itself — kanji meeting katakana — embodies the cultural bridge.

## License

MIT

---

*"The board is a mirror of the mind." — Go proverb*
*"The design is a mirror of the intention." — 碁盤ハウス*
