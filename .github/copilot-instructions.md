# Copilot Instructions for `gobanhaus`

## Build and test commands

- `npm install` (requires Node.js `>=24`, see `package.json` engines and `.nvmrc`)
- `npm run dev` starts Vite dev server (default `http://localhost:5173`)
- `npm run build` creates production build in `dist/`
- `npm run preview` serves built app locally
- `npm run test` runs engine tests then integration tests
- `npm run test:engine` runs all Vitest engine tests (`tests/engine/**/*.test.ts`)
- `npm run test:integration` runs Playwright integration tests (`tests/integration`)
- `npm run test:engine -- tests/engine/ko.test.ts` runs a single engine test file
- `npm run test:integration -- tests/integration/gameplay.spec.ts` runs a single integration spec
- `npm run test:integration -- -g "two passes trigger game over"` runs one Playwright test by title

There is currently no lint script configured in `package.json`.

## High-level architecture

- Game rules live in `src/lib/game-engine.ts` as pure functions and shared types/constants (`BLACK`, `WHITE`, `BOARD_SIZE`, etc.). Keep this module side-effect free and independent from React/DOM.
- `src/app/hooks/useGoGame.ts` is the state bridge: it owns React state, calls engine functions (`applyMove`, `calculateScore`, etc.), persists state, and exposes actions (`playMove`, `pass`, `undo`, `newGame`) plus derived values (`lastMove`, `score`).
- `undo` intentionally rebuilds state by replaying move history from a fresh board, so captures/ko/counters are recomputed consistently.
- Components under `src/app/components/` are mostly presentational and consume hook outputs. `Board.tsx` renders the grid and interaction feedback, while rule decisions still come from hook/engine results.
- Routing is minimal: `routes.ts` maps `/` to `Root` + `Home`. `Root` also mounts the global `sonner` `Toaster`.

## Key repository conventions

- Respect module boundaries from `CLAUDE.md`:
  - `game-engine.ts` imports nothing from project modules.
  - `useGoGame` depends on engine.
  - UI components should not re-implement game logic.
- Local persistence is local-first and versioned:
  - Game state key: `gobanhaus_state_v3` in `useGoGame.ts`.
  - Theme key: `go_theme_preference` in `useTheme.ts`.
  - Storage operations are wrapped in `try/catch` for private browsing compatibility.
- Theme/style convention: use CSS variables from `src/styles/go-theme.css` (e.g. `var(--board-surface)`) instead of hardcoded palette values in UI.
- Coordinates intentionally skip `I`: `COLUMNS = ['A','B','C','D','E','F','G','H','J']`.
- Rule validation order is important and documented in code/docs:
  1. bounds/occupied checks
  2. place stone
  3. resolve opponent captures
  4. suicide check
  5. ko check via board hash (+ ko point)
- Engine tests are Node-only (`vitest.config.ts` includes only `tests/engine/**/*.test.ts` with `environment: 'node'`), while browser behavior is covered by Playwright with auto-started dev server on port `3001` (`playwright.config.ts`).
