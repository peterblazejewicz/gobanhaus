# CLAUDE.md — 碁盤ハウス (gobanhaus)

## Project Overview

碁盤ハウス is a browser-based 9×9 Go board game built with React, TypeScript, Vite, and Tailwind CSS. The visual design follows Bauhaus minimalism and Dieter Rams principles. The app is local-first — no server, no accounts, all state in localStorage.

## Tech Stack

- **React 18** with TypeScript (`.tsx` components)
- **Vite** — build tool and dev server
- **Tailwind CSS v4** — utility-first styling with custom theme tokens
- **motion** — stone placement and capture animations
- **sonner** — toast notifications for invalid moves

## Architecture Rules — NEVER VIOLATE

1. **The game engine is PURE FUNCTIONS.** `src/lib/game-engine.ts` must have zero React imports, zero DOM access, zero side effects. Input → Output. Testable in Node without a browser.

2. **The `useGoGame` hook is the bridge.** It owns mutable game state via React state, calls engine functions, and exposes state + actions to components. Components never call the engine directly.

3. **Components are presentational.** `Board.tsx`, `Sidebar.tsx`, `Header.tsx` receive props from hooks and render. They do not contain game logic. They call hook-provided callbacks for user actions.

4. **All theme colors use CSS custom properties.** Never hardcode hex values in components. Reference design tokens from `src/styles/go-theme.css`.

5. **All localStorage operations are wrapped in try-catch.** The app must work in private browsing mode where storage throws.

## Module Boundaries (strict dependency flow)

```
src/lib/game-engine.ts          → imports NOTHING from the project
src/app/hooks/useGoGame.ts      → imports from game-engine.ts only
src/app/hooks/useTheme.ts       → standalone, no project imports
src/app/components/*.tsx         → import from hooks only
src/app/App.tsx                  → composes components
```

## File Structure

```
gobanhaus/
├── index.html                    # Vite HTML entry
├── vite.config.ts                # Vite configuration
├── vitest.config.ts              # Vitest test configuration
├── playwright.config.ts          # Playwright integration tests
├── package.json                  # Dependencies and scripts
├── CLAUDE.md                     # THIS FILE
├── docs/
│   ├── PRD.md                    # Product requirements (60+ acceptance criteria)
│   └── GAME_RULES.md             # Go rules reference (11 test scenarios)
├── src/
│   ├── main.tsx                  # React entry point
│   ├── lib/
│   │   └── game-engine.ts        # Pure-function Go rules engine
│   ├── app/
│   │   ├── App.tsx               # Root component
│   │   ├── routes.ts             # Routing config
│   │   ├── hooks/
│   │   │   ├── useGoGame.ts      # Game state hook (delegates to engine)
│   │   │   └── useTheme.ts       # Theme preference hook
│   │   └── components/
│   │       ├── Board.tsx          # Board rendering
│   │       ├── Sidebar.tsx        # Player info + move log
│   │       ├── Header.tsx         # Title + theme toggle + controls
│   │       ├── Home.tsx           # Main page layout + game over panel
│   │       ├── Root.tsx           # Layout root with toaster
│   │       └── ThemeToggle.tsx    # Light/System/Dark toggle
│   └── styles/
│       ├── go-theme.css          # Design tokens (light + dark)
│       ├── theme.css             # Base theme
│       ├── tailwind.css          # Tailwind directives
│       ├── fonts.css             # Font imports
│       └── index.css             # Style entry point
├── tests/
│   ├── engine/                   # Vitest unit tests (38 tests)
│   └── integration/              # Playwright browser tests (18 tests)
└── .github/workflows/ci.yml     # CI: build + test
```

## Commands

```bash
npm run dev              # Start Vite dev server (http://localhost:5173)
npm run build            # Production build to dist/
npm run preview          # Preview production build locally
npm run test             # Run all tests (engine + integration)
npm run test:engine      # Run game engine unit tests (Vitest, Node)
npm run test:engine:watch # Watch mode for engine tests
npm run test:integration # Run Playwright browser tests
npm run lint             # ESLint check (src/ and tests/)
```

## Testing

- **Engine tests** in `tests/engine/` — pure-function tests, run in Node via Vitest. Fast (<300ms).
- **Integration tests** in `tests/integration/` — Playwright with Chromium. Full UI verification.
- When adding a game rule, write test cases FIRST (see 11 scenarios in `docs/GAME_RULES.md`), then implement.

## Design Tokens Quick Reference

| Token | Light | Dark |
|-------|-------|------|
| `--board-surface` | #D4A843 | #A07830 |
| `--stone-black` | #1A1A1A | #1A1A1A |
| `--stone-black-edge` | transparent | #3A3632 |
| `--stone-white` | #F0EDE6 | #E8E4DC |
| `--accent` | #C1440E | #D4581F |
| `--bg-page` | #F5F2EB | #1A1714 |
| `--text-primary` | #2B2118 | #E0D9CC |

Full token definitions: `src/styles/go-theme.css`

## Commit Convention

```
type(scope): description
```

Types: feat, fix, refactor, test, docs, chore, style, perf
Scopes: engine, ui, hooks, theme, app, ci, repo
