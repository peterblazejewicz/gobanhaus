# Go Board 9×9 — Figma Make Prompt

## Design Brief

Build a single-page interactive 9×9 Go (Weiqi/Baduk) board game web application for two local players (Black vs White). The visual language fuses a **classic Go board** with **1920s Bauhaus** geometry and **Dieter Rams / Braun** product-design principles: warm minimalism, honest materials, nothing superfluous. The app is local-first — all game state persists in the browser across sessions.

---

## Visual Design System

### Philosophy

> "Good design is as little design as possible." — Dieter Rams
> "Less, but better." — Apply to every pixel.

The board should feel like a beautifully manufactured physical object rendered on screen — a Braun product from a parallel universe where Braun made Go boards. No gradients, no gloss, no skeuomorphic shadows. Flat, warm, geometric, confident.

### Color Palette

| Token              | Hex       | Role                                       |
| ------------------- | --------- | ------------------------------------------ |
| `board-surface`     | `#D4A843` | Warm kaya-wood gold — the board background |
| `board-line`        | `#2B2118` | Dark walnut — grid lines                   |
| `stone-black`       | `#1A1A1A` | Near-black — black stones                  |
| `stone-white`       | `#F0EDE6` | Warm off-white — white stones              |
| `stone-white-border`| `#C8C3B8` | Subtle warm gray outline for white stones  |
| `bg-page`           | `#F5F2EB` | Page background — warm paper               |
| `accent`            | `#C1440E` | Bauhaus red-orange — active/highlight only |
| `text-primary`      | `#2B2118` | Primary text                               |
| `text-secondary`    | `#7A7062` | Secondary/muted text                       |
| `surface-panel`     | `#EEEBE3` | Side panel background                      |
| `star-point`        | `#2B2118` | Star point dots on board (same as lines)   |

### Typography

- **Primary:** A geometric sans-serif — `DM Sans`, `Inter`, or `Futura` (Bauhaus heritage).
- **Monospace accent:** `JetBrains Mono` or `IBM Plex Mono` — for move coordinates, captured stone counts, game notation.
- **Hierarchy:** Title 24px bold → Section labels 13px semibold uppercase tracking +0.08em → Body 15px regular.
- No decorative fonts. Let whitespace and weight do the work.

### Grid & Spacing

- 8px base unit. All spacing is multiples of 8.
- Board cell size: **48px × 48px** (432px total grid).
- Stone diameter: **40px** (83% of cell — Rams proportion: the object never fills its space completely).
- Board outer padding: 32px from grid edge to board frame.
- Board frame: 2px solid `board-line` color with 8px radius corners.

---

## Layout — Single Page

```
┌──────────────────────────────────────────────────────┐
│  HEADER BAR                                          │
│  "碁 GO" (left)              [New Game] [Undo] (right)│
├──────────────────────────────────────────────────────┤
│                                                      │
│   ┌─────────┐    ┌──────────────────────────────┐    │
│   │ PLAYER  │    │                              │    │
│   │ INFO    │    │                              │    │
│   │ BLACK   │    │        9 × 9 BOARD           │    │
│   │         │    │                              │    │
│   ├─────────┤    │                              │    │
│   │ PLAYER  │    │                              │    │
│   │ INFO    │    │                              │    │
│   │ WHITE   │    │                              │    │
│   │         │    │                              │    │
│   ├─────────┤    └──────────────────────────────┘    │
│   │ GAME    │                                        │
│   │ LOG     │                                        │
│   │         │                                        │
│   └─────────┘                                        │
│                                                      │
├──────────────────────────────────────────────────────┤
│  FOOTER: "Pass" button (centered)   Move # (right)  │
└──────────────────────────────────────────────────────┘
```

On **mobile** (< 768px): stack vertically — board on top, player info + controls below.

---

## Board Specifications

### Grid

- 9 horizontal lines × 9 vertical lines, evenly spaced at 48px intervals.
- Lines are 1.5px wide, color `board-line`.
- Lines extend to the edge of the board surface (no gap between outermost lines and board edge padding).
- **Star points (hoshi 星):** Small filled circles (6px diameter) at these intersections:
  - (3,3), (7,3), (3,7), (7,7) — four corner stars
  - (5,5) — tengen (center)
- Coordinate labels along left edge (1–9, bottom to top) and top edge (A–J, skip I, left to right) in monospace, `text-secondary`, 11px.

### Stones

- **Black stone:** Filled circle, 40px diameter, color `stone-black`. No border. Subtle inset appearance via a single-pixel highlight at top-left (a tiny `#333` arc, 15% opacity) to suggest convexity — Rams-level restraint.
- **White stone:** Filled circle, 40px diameter, color `stone-white`. 1px border `stone-white-border`. Same minimal convexity hint (tiny shadow arc, 8% opacity).
- **Last-move indicator:** The most recently placed stone gets a small dot in its center — white dot on black stone, dark dot on white stone, 8px diameter. This is the only decoration.
- **Hover preview:** When hovering over a valid empty intersection, show a semi-transparent (30% opacity) stone of the current player's color. The cursor is `pointer`. Invalid intersections show `not-allowed` cursor.

---

## Interaction Design

### Placing a Stone

1. Hover over intersection → ghost stone appears (30% opacity).
2. Click/tap → stone is placed with a subtle CSS transition (scale from 0.85 to 1.0 over 120ms, ease-out). No bounce. Bauhaus doesn't bounce.
3. Captured stones are removed with a quick fade-out (opacity 1→0, 150ms).
4. Turn switches. Active player indicator updates.

### Controls

| Control      | Position        | Style                                                   |
| ------------ | --------------- | ------------------------------------------------------- |
| **New Game** | Header, right   | Text button, uppercase, 13px, `accent` color on hover   |
| **Undo**     | Header, right   | Text button, grayed when no history                     |
| **Pass**     | Footer, center  | Pill button, 40px height, `board-line` bg, white text   |
| **Resign**   | Footer or menu  | Secondary text link, requires confirmation modal         |

### Confirmation Modal (New Game / Resign)

Centered overlay, `surface-panel` background, 400px wide, 16px radius. Two buttons: "Confirm" (accent color) and "Cancel" (text-only). Overlay backdrop: `rgba(43,33,24, 0.3)`.

### Game End

When both players pass consecutively:

1. Show a scoring overlay on the board — territory marked with small translucent squares (pale red for Black territory, pale blue for White territory — low saturation, Rams-approved).
2. Display a result banner below the board: "Black wins by 4.5 points" in large type.
3. Two buttons: "Review Game" (steps through moves) and "New Game."

---

## Player Info Panel (Left Sidebar)

Each player panel:

```
┌─────────────────────────┐
│  ● BLACK                │  ← stone icon + name, bold when active turn
│  Captures: 3            │  ← monospace number
│  ⏱ 12:34               │  ← optional: elapsed time per player
│                         │
│  ○ WHITE                │
│  Captures: 1            │
│  ⏱ 08:17               │
├─────────────────────────┤
│  MOVE LOG               │  ← scrollable list
│  1. B D5                │
│  2. W E3                │
│  3. B C4                │
│  ...                    │
└─────────────────────────┘
```

- Active player has an `accent` colored left-border indicator (3px).
- Captures show removed enemy stones as small stone icons (16px) in a row, Braun-calculator style.

---

## Game Rules Implementation

### Core Rules (Japanese Ruleset)

1. **Alternating play.** Black places first. Players alternate.
2. **Liberties.** An orthogonally connected group's liberties = adjacent empty intersections. A group with zero liberties is captured.
3. **Capture resolution.** On placement, check opponent groups first — remove any with zero liberties. Then check the placed stone's group — if it also has zero liberties and no captures were made, the move is **illegal** (suicide rule).
4. **Ko rule.** If a move would recreate the immediately previous board position, it is illegal. Highlight the ko point with a small `accent`-colored × mark.
5. **Passing.** A player may pass instead of placing. Two consecutive passes end the game.
6. **Scoring.** Territory scoring: count empty intersections surrounded by one color + captured stones. **Komi: 6.5 points** to White (compensation for Black's first-move advantage).
7. **Dead stone removal.** After both pass, players mark dead groups by clicking them. Implement simple toggle — click a group to mark/unmark as dead. Marked groups dim to 40% opacity.

### Move Validation

Before accepting a placement:

- Check intersection is empty.
- Simulate the placement, resolve captures, check for suicide.
- Check for ko violation (compare resulting board hash to the previous board state).
- If invalid, briefly flash the intersection border in `accent` color (200ms) and reject.

---

## State Persistence — Local-First

### Storage Model

Use `localStorage` with a single JSON key: `go_game_state`.

```json
{
  "version": 1,
  "board": [[0,0,1,...], ...],      // 9×9 array: 0=empty, 1=black, 2=white
  "currentPlayer": 1,               // 1=black, 2=white
  "moveHistory": [                   // ordered list of all moves
    {"player": 1, "x": 4, "y": 4},
    {"player": 2, "x": 2, "y": 6},
    "pass",                          // string for pass moves
    ...
  ],
  "capturedBlack": 0,               // stones captured BY black (white prisoners)
  "capturedWhite": 0,               // stones captured BY white (black prisoners)
  "previousBoardHash": "abc123",     // for ko detection
  "koPoint": null,                   // {x, y} or null
  "consecutivePasses": 0,            // 2 = game over
  "gameOver": false,
  "startedAt": "2026-03-22T10:00:00Z",
  "updatedAt": "2026-03-22T10:15:00Z"
}
```

### Persistence Rules

- Save to `localStorage` after every move, undo, or pass.
- On page load, check for existing state. If found, restore the board silently.
- "New Game" clears state after confirmation.
- "Undo" pops the last move from `moveHistory`, recomputes board state from history (replay all moves from scratch — simple and correct).
- Store up to **5 completed games** in a `go_game_archive` key for review (move history only, no board state needed — replay from empty board).

---

## Animations & Micro-interactions

All animations are restrained. Rams rule: if it doesn't aid understanding, remove it.

| Interaction         | Animation                                           |
| ------------------- | --------------------------------------------------- |
| Stone placement     | Scale 0.85→1.0, 120ms ease-out                     |
| Stone capture       | Opacity 1→0, 150ms ease-out                        |
| Hover ghost         | Opacity 0→0.3, 80ms                                |
| Invalid move flash  | Border flash `accent`, 200ms                        |
| Turn indicator      | Left-border color slide, 200ms                      |
| Score overlay       | Fade in 300ms                                       |
| Modal               | Fade + slight scale (0.97→1.0), 200ms              |

No sound effects. (Optional future feature: a single, satisfying wooden "tok" on stone placement.)

---

## Responsive Behavior

| Breakpoint  | Layout                                           |
| ----------- | ------------------------------------------------ |
| ≥ 1024px    | Side-by-side: panel left, board right            |
| 768–1023px  | Board full-width, panel below as horizontal bar  |
| < 768px     | Board full-width (cells shrink to 40px), controls and info stacked below. Coordinate labels hidden. |

Board should always be square and centered. On mobile, ensure tap targets are at least 44px (48px cell size satisfies this).

---

## Tech Notes for Implementation

- **Single HTML file** or minimal SPA — no framework required. Vanilla JS + CSS is ideal for this scope and keeps it Rams-honest.
- Alternatively, React/Preact with a single component tree is acceptable.
- Board rendering: **CSS Grid** (9×9) or **SVG** — either works. SVG gives cleaner circles and lines. CSS Grid gives easier click handling.
- For `localStorage`, wrap reads/writes in try-catch for private browsing compatibility.
- The game engine (move validation, capture logic, ko detection) should be a **pure-function module** — input: board state + move → output: new board state + captures. No side effects. This makes undo trivial (replay from history) and testing easy.

---

## Summary for Figma Make

> Design a single-page 9×9 Go board game web app. Two local players, Black and White, take turns placing stones on intersections. Classic Go board look (warm golden surface, dark grid lines, black and white round stones) merged with Bauhaus geometric minimalism and Dieter Rams / Braun product design: flat, warm, no unnecessary decoration, generous whitespace, geometric sans-serif typography (DM Sans or Inter). Left sidebar shows player info (captures, active turn indicator with red-orange accent bar) and a scrollable move log. Header has "碁 GO" title and New Game / Undo buttons. Footer has a centered Pass button and move counter. Board has coordinate labels (A–J along top, 1–9 along side) and star points at (3,3), (3,7), (7,3), (7,7), (5,5). Hover shows ghost stone preview, placement animates subtly (scale in), captures fade out. Ko point marked with a small red-orange ×. Game state saves to localStorage automatically. Responsive: sidebar beside board on desktop, stacked on mobile. Color palette: board #D4A843, lines #2B2118, black stones #1A1A1A, white stones #F0EDE6, page background #F5F2EB, accent #C1440E. No gradients, no gloss, no bounce animations. Braun calculator meets ancient strategy game.