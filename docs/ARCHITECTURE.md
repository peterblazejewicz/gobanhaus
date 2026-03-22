# 碁盤ハウス gobanhaus — Technical Architecture

**Version:** 1.1 (corrected for actual stack)

---

## 1. Architecture Principles

1. **Pure-function game engine.** `src/lib/game-engine.ts` has zero side effects, zero React imports, zero DOM access. Input: board + move → Output: new board + captures. Testable in Node without a browser.
2. **React for UI, hooks for state.** Components are presentational. Business logic lives in `useGoGame` hook which delegates to the engine. Standard React patterns, no exotic state libraries.
3. **Tailwind + CSS custom properties for theming.** Design tokens are CSS variables in `go-theme.css`, extended through Tailwind config. No hardcoded hex values in components.
4. **Local-first.** All data stays in the browser. No network requests. Works offline after first load.
5. **Minimal dependencies.** Use shadcn/ui only for components actually needed. Remove all unused boilerplate from Figma Make generation.

---

## 2. Tech Stack

| Layer | Technology | Config File |
|-------|-----------|-------------|
| Language | TypeScript | `tsconfig.json` |
| UI | React 18+ | — |
| Build | Vite | `vite.config.ts` |
| Styling | Tailwind CSS + PostCSS | `postcss.config.mjs`, `tailwind.config.*` |
| Components | shadcn/ui (subset) | `src/app/components/ui/` |
| Unit Tests | Vitest | `vitest.config.ts` |
| Integration Tests | Playwright | `playwright.config.ts` |
| Linting | ESLint | `eslint.config.*` |

---

## 3. Module Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                        App.tsx                                │
│                  (composition root)                           │
├──────────┬──────────────┬──────────────┬─────────────────────┤
│          │              │              │                     │
│  Board.tsx    Sidebar.tsx    Header.tsx    ThemeToggle.tsx    │
│  (render)    (render)       (render)      (render)          │
│          │              │              │                     │
│          └──────┬───────┘              │                     │
│                 │                      │                     │
│          useGoGame.ts            useTheme.ts                 │
│          (state + actions)       (theme preference)          │
│                 │                                            │
│          game-engine.ts                                      │
│          (PURE FUNCTIONS)                                    │
│          NO React, NO DOM                                    │
└──────────────────────────────────────────────────────────────┘
```

### 3.1 Dependency Flow (strict, one-directional)

```
game-engine.ts    → imports NOTHING from the project
useGoGame.ts      → imports from game-engine.ts only
useTheme.ts       → standalone, no project imports
Board.tsx         → receives props from useGoGame, calls callbacks
Sidebar.tsx       → receives props from useGoGame, read-only display
Header.tsx        → receives props from useGoGame + useTheme, calls callbacks
ThemeToggle.tsx   → receives props from useTheme, calls callbacks
App.tsx           → calls hooks, passes props to components
```

### 3.2 What Goes Where

| Concern | Location | Rule |
|---------|----------|------|
| Go rules (liberties, capture, ko, scoring) | `src/lib/game-engine.ts` | Pure functions. No React. No DOM. |
| Game state (current board, turn, history) | `useGoGame.ts` via `useState`/`useReducer` | Single source of truth. Calls engine for validation. |
| Persistence (localStorage read/write) | `useGoGame.ts` (side effect in `useEffect`) | All wrapped in try-catch. |
| Board rendering (SVG/grid, stones, hover) | `Board.tsx` | Presentational. No game logic. |
| Player info, capture counts, move log | `Sidebar.tsx` | Presentational. Read-only display. |
| Theme switching | `useTheme.ts` + `ThemeToggle.tsx` | CSS `data-theme` attribute on `<html>`. |
| Design tokens | `src/styles/go-theme.css` | CSS custom properties for both themes. |

---

## 4. Game Engine (`src/lib/game-engine.ts`)

### 4.1 Type Definitions

```typescript
// Board: 9×9 2D array. board[row][col]
// 0 = empty, 1 = black, 2 = white
type Board = number[][];
type Player = 1 | 2;
type Position = { row: number; col: number };

interface Move {
  player: Player;
  row: number;
  col: number;
}

interface PassMove {
  player: Player;
  pass: true;
}

interface MoveResult {
  valid: boolean;
  reason?: 'occupied' | 'suicide' | 'ko' | 'out_of_bounds';
  board?: Board;
  captured?: Position[];
  koPoint?: Position | null;
}

interface Group {
  stones: Position[];
  liberties: number;
  color: Player;
}

interface ScoreResult {
  blackTerritory: number;
  whiteTerritory: number;
  blackCaptures: number;
  whiteCaptures: number;
  komi: number;
  blackTotal: number;
  whiteTotal: number;
  winner: 'black' | 'white';
  margin: number;
  territoryMap: number[][]; // 0=neutral, 1=black, 2=white
}
```

### 4.2 Public API

```typescript
// Create an empty 9×9 board
export function createBoard(): Board;

// Validate and apply a move. Returns new state — NEVER mutates input.
export function applyMove(
  board: Board,
  move: Move,
  previousBoardHash: string | null,
  koPoint: Position | null
): MoveResult;

// Get the group containing the stone at (row, col)
export function getGroup(board: Board, row: number, col: number): Group;

// Compute board hash for ko detection
export function hashBoard(board: Board): string;

// Calculate final score
export function calculateScore(
  board: Board,
  capturedByBlack: number,
  capturedByWhite: number,
  komi?: number // defaults to 6.5
): ScoreResult;

// Coordinate conversion utilities
export function toCoordinate(row: number, col: number): string;  // → "C3"
export function fromCoordinate(coord: string): Position;

// Constants
export const BOARD_SIZE = 9;
export const EMPTY = 0;
export const BLACK = 1;
export const WHITE = 2;
export const DEFAULT_KOMI = 6.5;
```

### 4.3 Move Validation Pipeline (inside `applyMove`)

```
1. Check bounds                → invalid("out_of_bounds")
2. Check intersection empty    → invalid("occupied")
3. Clone board, place stone
4. Find adjacent opponent groups with 0 liberties → capture them
5. Check placed stone's group liberties
   → 0 liberties AND 0 captures? → invalid("suicide")
6. Hash new board state
   → matches previousBoardHash? → invalid("ko")
7. Return valid MoveResult with new board, captures, ko point
```

### 4.4 Key Algorithms

**Group detection (flood fill):**
```typescript
function getGroup(board: Board, row: number, col: number): Group {
  const color = board[row][col];
  const visited = new Set<string>();
  const queue: Position[] = [{ row, col }];
  const stones: Position[] = [];
  const libertySet = new Set<string>();

  while (queue.length > 0) {
    const { row: r, col: c } = queue.shift()!;
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    visited.add(key);
    stones.push({ row: r, col: c });

    for (const [nr, nc] of neighbors(r, c)) {
      if (!inBounds(nr, nc)) continue;
      if (board[nr][nc] === EMPTY) libertySet.add(`${nr},${nc}`);
      if (board[nr][nc] === color && !visited.has(`${nr},${nc}`)) {
        queue.push({ row: nr, col: nc });
      }
    }
  }

  return { stones, liberties: libertySet.size, color };
}
```

---

## 5. Game State Hook (`src/app/hooks/useGoGame.ts`)

### 5.1 State Shape

```typescript
interface GameState {
  board: Board;
  currentPlayer: Player;
  moveHistory: (Move | PassMove)[];
  capturedByBlack: number;
  capturedByWhite: number;
  previousBoardHash: string | null;
  koPoint: Position | null;
  consecutivePasses: number;
  gameOver: boolean;
}
```

### 5.2 Hook API

```typescript
function useGoGame() {
  // State
  const state: GameState;

  // Actions
  const placeStone: (row: number, col: number) => MoveResult;
  const pass: () => void;
  const undo: () => void;
  const newGame: () => void;

  // Derived
  const lastMove: Position | null;
  const score: ScoreResult | null; // only when gameOver

  return { state, placeStone, pass, undo, newGame, lastMove, score };
}
```

### 5.3 Undo Strategy

Undo replays from scratch — does NOT try to reverse a single move:

1. Pop the last entry from `moveHistory`
2. Start with `createBoard()` (empty)
3. Replay every remaining move through `applyMove()`
4. Set state to the resulting board

This is O(n) but for 9×9 (max ~81 moves) it's instantaneous and handles captures, ko, everything correctly.

### 5.4 Persistence (via `useEffect`)

```typescript
useEffect(() => {
  try {
    localStorage.setItem('gobanhaus_game_state', JSON.stringify(state));
  } catch {
    // Silent fail — private browsing
  }
}, [state]);
```

On mount, check for existing state and restore if found.

---

## 6. Theme System (`src/app/hooks/useTheme.ts`)

Three-state toggle: `'light' | 'system' | 'dark'`.

- Sets `data-theme` attribute on `document.documentElement`
- Listens to `prefers-color-scheme` media query when in `'system'` mode
- Persists preference to `localStorage` as `gobanhaus_theme_preference`
- Default for new users: `'system'`

Design tokens switch via CSS:
```css
:root, [data-theme="light"] {
  --board-surface: #D4A843;
  --bg-page: #F5F2EB;
  /* ... */
}

[data-theme="dark"] {
  --board-surface: #A07830;
  --bg-page: #1A1714;
  /* ... */
}
```

---

## 7. Component Responsibilities

### Board.tsx
- Renders 9×9 grid (SVG recommended for crisp circles and unified coordinate system)
- Places stone elements from `state.board`
- Shows ghost preview on hover (current player's color, 30% opacity)
- Shows last-move indicator dot
- Shows ko marker on forbidden point
- Animates stone placement (scale in) and capture (fade out)
- Calls `placeStone(row, col)` callback on intersection click
- Aligns coordinate labels to the same grid as intersections

### Sidebar.tsx
- Displays player cards (Black/White) with active-turn indicator
- Shows capture counts per player
- Renders scrollable move log (read-only, no hover states, no click handlers)
- Auto-scrolls to latest move entry

### Header.tsx
- "碁 GO" title
- Theme toggle (via ThemeToggle.tsx)
- Undo button (disabled when no history)
- New Game button (with confirmation modal when moves exist)

---

## 8. shadcn/ui Cleanup

Figma Make installed the complete shadcn/ui library (~50 components). The app uses approximately 5. Remove all unused components to reduce bundle size and cognitive overhead.

**Used (keep):** button, alert-dialog or dialog, tooltip, scroll-area, separator
**Unused (remove after verifying no imports):** everything else in `src/app/components/ui/`

---

## 9. Testing Strategy

### 9.1 Game Engine Tests (Vitest, Node)

Pure functions → test with zero browser overhead:

```typescript
describe('applyMove', () => {
  it('captures a single surrounded stone', () => { ... });
  it('rejects suicide move', () => { ... });
  it('rejects ko violation', () => { ... });
  it('allows capture-then-survive', () => { ... });
});

describe('calculateScore', () => {
  it('counts territory correctly', () => { ... });
  it('applies 6.5 komi to white', () => { ... });
});
```

### 9.2 Integration Tests (Playwright)

Browser-based end-to-end tests:

```typescript
test('places black stone on first click', async ({ page }) => { ... });
test('two passes trigger game over with score', async ({ page }) => { ... });
test('theme toggle persists across reload', async ({ page }) => { ... });
```

---

## 10. Performance Budget

| Metric | Target |
|--------|--------|
| Production bundle (JS + CSS) | < 100KB gzipped |
| First contentful paint | < 500ms |
| Move response (click → render) | < 16ms (one animation frame) |
| Undo (full replay, 81 moves) | < 50ms |
| Works offline | Yes (after first load) |

---

*"The architecture is the shape of your groups on the board — if the connections are strong, the whole position is alive." — 碁盤ハウス*
