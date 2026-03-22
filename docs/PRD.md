# 碁盤ハウス gobanhaus — Product Requirements Document

**Version:** 1.0
**Last updated:** March 2026
**Status:** In Development

---

## 1. Product Overview

碁盤ハウス is a browser-based 9×9 Go board game. Two human players share one screen, taking turns placing black and white stones. The application is local-first (no server, no accounts), runs as a single-page web app, and persists game state to localStorage.

### 1.1 Target Users

- **Primary:** Beginner Go players learning on 9×9 boards (30 kyu – 15 kyu)
- **Secondary:** Intermediate players wanting a quick casual game on a beautiful board
- **Tertiary:** Developers learning Go (the language) alongside Go (the game) via the Go Sensei curriculum

### 1.2 Core Value Proposition

The most beautifully designed Go board in a browser. No accounts, no downloads, no ads, no tracking. Open the page and play.

### 1.3 Non-Goals

- Online multiplayer (no server)
- 13×13 or 19×19 boards (v1.x is 9×9 only)
- AI opponent (v2.0 stretch goal)
- SGF import/export (future consideration)
- Rating system or matchmaking

---

## 2. Functional Requirements

### 2.1 Core Gameplay (v1.0)

#### FR-01: Stone Placement

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-01.1 | Players alternate placing stones, Black first | Must |
| FR-01.2 | Stones are placed on grid intersections, not in squares | Must |
| FR-01.3 | A stone cannot be placed on an occupied intersection | Must |
| FR-01.4 | Once placed, stones never move — only captured stones are removed | Must |
| FR-01.5 | Ghost preview (30–40% opacity) appears on hover over valid intersections | Must |
| FR-01.6 | Ghost does NOT appear on occupied intersections or ko-forbidden points | Must |
| FR-01.7 | Cursor shows `pointer` on valid intersections, `not-allowed` on invalid | Should |
| FR-01.8 | Stone placement animates: scale 0.85→1.0, 120ms ease-out | Should |

#### FR-02: Capture Logic

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-02.1 | A group is a set of same-colored stones connected orthogonally | Must |
| FR-02.2 | A group's liberties are the empty intersections orthogonally adjacent to any stone in the group | Must |
| FR-02.3 | When a group has zero liberties, all its stones are removed (captured) | Must |
| FR-02.4 | Capture resolution order: opponent groups checked first, then the placed stone's group | Must |
| FR-02.5 | Captured stones are added to the capturing player's prisoner count | Must |
| FR-02.6 | Captured stones animate out: opacity 1→0, 150ms ease-out | Should |
| FR-02.7 | Capture count updates in real time in the player info panel | Must |

#### FR-03: Suicide Rule

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-03.1 | A move is illegal if the placed stone's group would have zero liberties AND no opponent captures result | Must |
| FR-03.2 | Illegal suicide moves are rejected with a brief visual flash (accent border, 200ms) | Should |
| FR-03.3 | Optional toast: "Illegal move — no liberties" | Nice to have |

#### FR-04: Ko Rule

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-04.1 | A move is illegal if it recreates the immediately previous board state | Must |
| FR-04.2 | Ko detection compares the full board state hash after the move to the previous state hash | Must |
| FR-04.3 | The ko-forbidden intersection is visually marked with a small accent-colored × (10px) | Should |
| FR-04.4 | The ko marker is removed after the next move | Should |
| FR-04.5 | Optional toast: "Ko — play elsewhere first" | Nice to have |

#### FR-05: Move Validation Pipeline

Every stone placement passes through this sequence:

```
1. Is the intersection empty?              → No: reject
2. Temporarily place the stone
3. Check adjacent opponent groups           → Remove any with 0 liberties
4. Check placed stone's own group           → 0 liberties AND no captures? → Suicide: reject
5. Check board state hash vs previous       → Match? → Ko violation: reject
6. Commit move. Update state. Save.
```

#### FR-06: Pass and Game End

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-06.1 | A player may pass instead of placing a stone | Must |
| FR-06.2 | "Pass" is recorded in the move log | Must |
| FR-06.3 | Consecutive pass counter increments on pass, resets to 0 on any stone placement | Must |
| FR-06.4 | Two consecutive passes end the game | Must |
| FR-06.5 | On game end, the board enters scoring mode (no further stone placement) | Must |

#### FR-07: Scoring (v1.1)

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-07.1 | Territory scoring: count empty intersections surrounded by one color | Must |
| FR-07.2 | Add captures (prisoners) to each player's score | Must |
| FR-07.3 | White receives 6.5 komi (half-point prevents draws) | Must |
| FR-07.4 | Territory detection via flood fill: connected empty regions adjacent to only one color = that color's territory | Must |
| FR-07.5 | Territory overlay on board: semi-transparent markers on claimed intersections | Should |
| FR-07.6 | Result banner: "{Color} wins by {N} points" | Must |
| FR-07.7 | Dead stone marking: click groups to toggle as dead before final scoring | Nice to have |

#### FR-08: Undo

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-08.1 | Undo removes the last move from history | Must |
| FR-08.2 | Board state is reconstructed by replaying all remaining moves from empty board | Must |
| FR-08.3 | Undo correctly restores captured stones (because it replays from scratch) | Must |
| FR-08.4 | Undo works on pass moves | Must |
| FR-08.5 | Undo button is disabled (grayed, opacity 0.4) when move history is empty | Must |
| FR-08.6 | Undo updates: board, current player, captures, ko point, move log, localStorage | Must |

### 2.2 UI & Interaction

#### FR-09: Board Display

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-09.1 | 9×9 grid of intersecting lines on warm golden surface | Must |
| FR-09.2 | Star points at (3,3), (3,7), (7,3), (7,7), (5,5) | Must |
| FR-09.3 | Coordinate labels A–J (skip I) aligned with grid columns, 1–9 aligned with grid rows | Must |
| FR-09.4 | Board frame with 8px border-radius, `overflow: hidden` | Must |
| FR-09.5 | Board, Pass button, and move counter centered as a single unit | Must |

#### FR-10: Last-Move Indicator

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-10.1 | Most recently placed stone shows a centered contrasting dot (8px) | Must |
| FR-10.2 | White dot on black stones, dark dot on white stones | Must |
| FR-10.3 | Only one stone has the indicator at any time | Must |
| FR-10.4 | Indicator stays on the last placed stone during pass moves | Must |

#### FR-11: Player Info Panel

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-11.1 | Shows Black and White player cards with stone icon and capture count | Must |
| FR-11.2 | Active player's card has accent-colored left border (3px) | Must |
| FR-11.3 | Capture count: "N captures" — same 15px size, number in monospace semibold | Must |
| FR-11.4 | Stone icons clearly distinguishable in both light and dark themes | Must |

#### FR-12: Move Log

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-12.1 | Numbered list of moves with stone color icon and coordinate or "Pass" | Must |
| FR-12.2 | Scrollable when moves exceed visible area | Must |
| FR-12.3 | Auto-scrolls to latest move | Should |
| FR-12.4 | Read-only — no hover states, no click interaction, cursor: default | Must |

#### FR-13: Theme System

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-13.1 | Three-state toggle: Light / System / Dark | Must |
| FR-13.2 | System mode follows OS `prefers-color-scheme` and reacts to changes in real time | Must |
| FR-13.3 | Theme preference persisted to localStorage as `go_theme_preference` | Must |
| FR-13.4 | Default for new users: System | Must |
| FR-13.5 | Theme toggle positioned left in header, next to title | Must |
| FR-13.6 | Theme switches without page reload, 300ms transition on surfaces | Must |
| FR-13.7 | Stones do NOT transition colors on theme switch | Must |

#### FR-14: Controls

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-14.1 | New Game button — requires confirmation modal when moves exist | Must |
| FR-14.2 | Undo button — disabled when no history | Must |
| FR-14.3 | Pass button — dark warm background, centered under board | Must |
| FR-14.4 | Move counter — "● MOVE N — {COLOR}'S TURN" centered under Pass | Must |

#### FR-15: Game Over Panel

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-15.1 | Appears below board after two consecutive passes | Must |
| FR-15.2 | Shows "Game Over" heading and "{Color} wins by {N} points" | Must |
| FR-15.3 | "New Game" button — active, styled as primary | Must |
| FR-15.4 | "Review" button — disabled, 0.4 opacity, tooltip "Coming soon" | Must |

### 2.3 Persistence

#### FR-16: Local State

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-16.1 | Game state saved to localStorage after every move, pass, and undo | Must |
| FR-16.2 | State restored silently on page load — no flash of empty board | Must |
| FR-16.3 | All localStorage wrapped in try-catch for private browsing compatibility | Must |
| FR-16.4 | If storage unavailable, game works in-memory for current session | Must |
| FR-16.5 | New Game clears state after confirmation | Must |

**State schema:**

```json
{
  "version": 1,
  "board": [/* 9×9 array: 0=empty, 1=black, 2=white */],
  "currentPlayer": 1,
  "moveHistory": [
    {"player": 1, "x": 2, "y": 2, "coordinate": "C3"},
    "pass"
  ],
  "capturedByBlack": 0,
  "capturedByWhite": 0,
  "previousBoardHash": "...",
  "koPoint": null,
  "consecutivePasses": 0,
  "gameOver": false,
  "startedAt": "ISO-8601",
  "updatedAt": "ISO-8601"
}
```

### 2.4 Responsive Design

| ID | Requirement | Priority |
|----|-------------|----------|
| FR-17.1 | ≥1024px: sidebar left, board right | Must |
| FR-17.2 | 768–1023px: board full-width, panel below | Should |
| FR-17.3 | <768px: compact player bar above board, board max-width, collapsible move log | Should |
| FR-17.4 | Board always square, cells minimum 40px for touch targets (44px+ preferred) | Must |
| FR-17.5 | Coordinate labels hidden on mobile if space is insufficient | Should |

---

## 3. Non-Functional Requirements

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-01 | Page load time (first contentful paint) | < 500ms |
| NFR-02 | No external runtime dependencies | Zero |
| NFR-03 | Total bundle size (HTML + CSS + JS) | < 50KB uncompressed |
| NFR-04 | Works offline after first load | Full functionality |
| NFR-05 | WCAG AA contrast for all text elements | Both themes |
| NFR-06 | Touch targets minimum 44px | All interactive elements |
| NFR-07 | No cookies, no tracking, no analytics | Zero telemetry |
| NFR-08 | Game engine module is pure-function, zero side effects | Testable in isolation |

---

## 4. Release Plan

### v1.0 — Playable Game

- Stone placement with full validation
- Capture logic (liberty counting, group detection, removal)
- Ko rule enforcement
- Suicide rule prevention
- Undo via history replay
- All existing UI features (themes, persistence, move log, indicators)

### v1.1 — Complete Scoring

- Territory detection and scoring with visual overlay
- Dead stone marking (simplified: click to toggle)
- Score breakdown display

### v1.2 — Review Mode

- Step through completed game with forward/back controls
- Move numbers displayed on stones during review
- Accessible from Game Over panel and game archive

### v1.3 — Game Archive

- Store last 5 completed games in localStorage
- Replay any archived game in review mode
- Archive accessible from sidebar or header menu

### v2.0 — AI Opponent (Stretch)

- KataGo compiled to WASM for in-browser AI
- Adjustable difficulty from 20 kyu to dan-level
- AI move hints during play (optional training mode)

### v2.1 — Board Size Options (Stretch)

- 13×13 support
- Board size selector in New Game flow

---

## 5. User Stories

### US-01: First Game

> As a beginner, I want to open the page and immediately understand how to play, so that I can start my first Go game within 30 seconds.

**Acceptance criteria:**
- Page loads with an empty board, "Black's Turn" indicated
- Clicking an intersection places a black stone
- The next click places a white stone
- No setup, no registration, no instructions required

### US-02: Evening Play

> As a player who prefers dark mode, I want the board to automatically match my OS theme, so that the app doesn't blind me at night.

**Acceptance criteria:**
- With OS set to dark mode, the board renders in dark theme on first visit
- Switching OS theme updates the app in real time (when set to System)
- Manual override persists across sessions

### US-03: Capture

> As a learning player, I want to see captured stones removed from the board and counted, so that I understand when and why captures happen.

**Acceptance criteria:**
- Surrounding an opponent's group removes it with a fade animation
- Capture count increments in the player panel
- The capturing move's position remains on the board

### US-04: Resume Game

> As a player who closed the browser mid-game, I want my game to be exactly where I left it when I return, so that I never lose progress.

**Acceptance criteria:**
- Refreshing the page restores the exact board position, turn, captures, and move log
- No "welcome back" dialog — the game is just there

### US-05: Undo Mistake

> As a beginner, I want to undo my last move, so that I can learn from mistakes without restarting the entire game.

**Acceptance criteria:**
- Undo removes the last stone (or pass) and restores the previous state, including any captures
- Multiple undos work sequentially back through history
- Undo button is grayed out when there's nothing to undo

### US-06: Game End

> As a player finishing a game, I want to see who won and by how much, so that I can understand the result.

**Acceptance criteria:**
- After both players pass, a result banner shows the winner and point margin
- Territory is visually marked on the board
- "New Game" is the clear next action

---

## 6. Out of Scope for v1.x

- Server-side anything (multiplayer, accounts, leaderboards)
- SGF file import/export
- Game clock / timer
- Sound effects
- Accessibility screen reader annotations for board state (future consideration)
- 13×13 and 19×19 boards
- Tutorial / interactive rules explanation
- Mobile app (native iOS/Android)

---

*"A product requirements document is like fuseki — it shapes everything that follows. Get it wrong and the middle game is chaos." — 碁盤ハウス*
