# Go Board 9×9 — Round 2 Fix Prompt

## Context

This document addresses issues found in the second iteration of the Go Board web app after dark theme implementation. The dark/light theme system is working well overall. These fixes target alignment, layout centering, and several visual/functional issues observed across both themes.

Apply all changes while preserving the existing theme system, color tokens, and overall design language.

---

## Fix 1 — Coordinate Labels Must Align with Grid Intersections

**Priority: High — this is the most visually distracting issue on the board.**

**Problem:** The column letters (A–J) along the top and row numbers (1–9) along the left side are not aligned with their corresponding grid line intersections. The letters and numbers appear to be evenly spaced within their own container but do not match the actual grid spacing, creating a visible misalignment that worsens toward the edges.

**Required fix:**

- Each column letter (A, B, C, D, E, F, G, H, J) must be **horizontally centered exactly on the vertical grid line** it labels. The letter's center point must sit directly above the intersection column it represents.
- Each row number (1, 2, 3 ... 9) must be **vertically centered exactly on the horizontal grid line** it labels. The number's vertical midpoint must sit directly beside the intersection row it represents.
- The simplest implementation: use the **same CSS Grid or positioning system** as the board itself for the coordinate labels. If the board uses a 9-column grid with specific column positions, the labels should reference those same positions — not be in a separate evenly-spaced container.
- Alternatively, if using absolute/relative positioning: calculate label positions from the same origin and cell-size values used for the grid intersections.

**Test:** At every board size and viewport width, draw an imaginary vertical line from each column letter — it should pass through the center of every stone placed in that column. Same logic horizontally for row numbers.

---

## Fix 2 — Board Must Be Centered on the Main Canvas

**Priority: High — affects overall visual balance and downstream element alignment.**

**Problem:** The board is not horizontally centered in the main content area (the space to the right of the sidebar). This makes the Pass button and move counter — which ARE centered relative to the viewport or main area — appear misaligned relative to the board. The visual effect is that the board drifts slightly to one side while the controls sit centered, creating an unbalanced composition.

**Required fix:**

- The board (including its frame border and coordinate labels) must be **horizontally and vertically centered** within the main content area (the full viewport width minus the sidebar width).
- The Pass button and move counter ("● MOVE N — BLACK'S/WHITE'S TURN") must be **centered relative to the board**, not relative to the viewport or the main content area. This means if the board shifts due to sidebar width changes, the Pass button moves with it.
- Implementation approach: wrap the board, Pass button, and move counter in a single flex container. Center that container in the main content area. Inside the container, center the Pass button and move counter relative to the board width.

```
┌─ sidebar ─┐┌─────────── main content area ───────────────┐
│            ││                                             │
│  PLAYERS   ││            ┌─── board ───┐                  │
│  MOVE LOG  ││            │             │                  │
│            ││            │             │                  │
│            ││            └─────────────┘                  │
│            ││               [ Pass ]                      │
│            ││          ● MOVE 4 — WHITE                   │
│            ││                                             │
└────────────┘└─────────────────────────────────────────────┘
                           ↑ all three centered as a unit
```

- On mobile (sidebar collapses below), center the board in the full viewport width.
- The Pass button's width should NOT exceed the board's width. Currently it appears to match the board width which is fine — just ensure it stays aligned as a unit.

---

## Fix 3 — Theme Toggle Position: Move from Center to Left of Header

**Priority: Medium — affects visual hierarchy and reading order.**

**Problem:** The three-state theme toggle (sun / half-circle / moon) is currently centered in the header bar between the "碁 GO" title and the Undo/New Game buttons. This center position creates visual tension — the eye bounces between three anchor points (title, toggle, buttons) instead of reading left-to-right naturally. The toggle also competes with the board for the visual center of the page.

**Required fix:**

- Move the theme toggle to sit **immediately to the right of the "碁 GO" title**, with 16px gap between them. This groups it with the title as a "brand + settings" cluster on the left side of the header.
- The Undo and New Game buttons remain on the right side of the header.
- The header now reads: `[碁 GO] [16px gap] [☀ ◐ ●]  ———————————  [Undo] [New Game]`
- This creates two clear zones: identity + preference on the left, game actions on the right. The center of the header is empty — which is correct because the board below occupies the visual center.

```
┌──────────────────────────────────────────────────────────────┐
│  碁 GO  [☀][◐][●]                      Undo    [New Game]   │
│  ↑ grouped left                              grouped right ↑ │
└──────────────────────────────────────────────────────────────┘
```

- On mobile: the toggle can remain next to the title if space allows, or move into a stacked layout below the header. Do not center it.

---

## Fix 4 — Move Log Stone Icons: Distinguish Black from White in Dark Mode

**Priority: Medium — functional readability issue.**

**Problem:** In dark mode, the small stone icons in the move log (the circles next to "C3", "D4", etc.) all appear as a similar muted gray tone. Black stones and white stones are not clearly distinguishable from each other in the move log list. Compare the light mode sidebar (where black ● is clearly dark and white ○ is clearly light) to the dark mode sidebar where they blend together.

**Required fix:**

- In the move log, black stone icons must use a strong dark fill — `#1A1A1A` with a 1px `#4A4440` border for visibility on the dark panel background.
- White stone icons must use a clear light fill — `#E8E4DC` with a 1px `#9E9788` border.
- The contrast between the two icons must be immediately obvious at a glance. A player scanning the move log should instantly see the alternating black-white-black-white pattern.
- Apply the same fix to the stone icons in the Players panel (next to "Black" and "White" labels).

---

## Fix 5 — Game Over Panel: Add Territory Overlay on Board

**Priority: Medium — scoring comprehension.**

**Problem:** The Game Over panel (observed in dark mode screenshot) shows "White wins by 6.5 points" with "New Game" and "Review" buttons. This is good — but the board itself has no visual scoring overlay showing which empty intersections belong to which player. The score appears as a number without visual explanation.

**Required fix:**

- When the game ends (two consecutive passes), overlay territory markers on the board:
  - Empty intersections counted as **Black territory**: small semi-transparent square or circle, color `rgba(26, 26, 26, 0.25)` in light mode, `rgba(200, 190, 170, 0.2)` in dark mode.
  - Empty intersections counted as **White territory**: small semi-transparent square or circle, color `rgba(240, 237, 230, 0.5)` in light mode, `rgba(240, 237, 230, 0.15)` in dark mode.
  - **Neutral/contested** intersections: unmarked.
- Territory markers should be approximately 50% of cell size — visible but not obscuring the grid.
- The Game Over panel positioning is fine — keep it below the board as shown.

---

## Fix 6 — Pass Button Styling in Dark Mode

**Priority: Low — cosmetic refinement.**

**Problem:** In the dark mode mobile view, the Pass button appears to use a flat muted brown-gray that blends into the dark background. It lacks the visual weight needed for a primary action button.

**Required fix:**

- Dark mode Pass button: background `#3D3428`, text `#E0D9CC`, with a subtle 1px border `#4A3F33` to lift it from the page.
- On hover: lighten to `#4A3F33` background.
- The button should have enough visual contrast to be immediately identifiable as the primary game action, even in dark mode.
- In light mode, the Pass button should use dark walnut background (`#2B2118`) with light text (`#F0EDE6`) as previously specified — verify this is correct in light mode as well.

---

## Fix 7 — Board Frame: Soften in Dark Mode

**Priority: Low — polish.**

**Problem:** The board frame/border in dark mode appears quite heavy — similar weight to light mode. On a dark background, the same border weight reads as more prominent because it's one of the few high-contrast edges on the page.

**Required fix:**

- In dark mode, the board frame border should use `#4A3F33` (as specified in the theme tokens) with 1.5px width instead of the 2px used in light mode.
- Alternatively, keep 2px but ensure the color is `#4A3F33` not `#2B2118` — the dark mode border should be softer, not the same darkness as the light mode border.
- The board frame corner radius should be 8px in both modes.

---

## Fix 8 — Mobile Layout: Sidebar Proportions

**Priority: Low — affects mobile experience.**

**Problem:** In the mobile/narrow viewport screenshot, the sidebar takes a significant portion of the horizontal space, pushing the board to be smaller than necessary. The sidebar column appears to be the same width as on desktop.

**Required fix:**

- Below 768px viewport width: collapse the sidebar entirely. Show player info (Black/White captures) as a compact horizontal bar ABOVE the board, and the move log as a collapsible/scrollable section BELOW the game-over area.
- The board should occupy the maximum available width (with 16px padding on each side).
- Player info compact layout:

```
┌──────────────────────────────────────┐
│  ● Black: 0 captured  ○ White: 0    │
└──────────────────────────────────────┘
```

- Move log becomes a horizontally scrolling or collapsible section, not a tall fixed sidebar.

---

## Summary — All Fixes

| #  | Issue                                         | Priority | Type      |
| -- | --------------------------------------------- | -------- | --------- |
| 1  | Coordinate labels align with grid lines       | **High** | Layout    |
| 2  | Board + Pass centered as a unit in main area  | **High** | Layout    |
| 3  | Theme toggle: move from center to left        | Medium   | Layout    |
| 4  | Move log stone icons: contrast in dark mode   | Medium   | Visual    |
| 5  | Territory overlay on board at game end        | Medium   | Feature   |
| 6  | Pass button styling in dark mode              | Low      | Visual    |
| 7  | Board frame softer in dark mode               | Low      | Visual    |
| 8  | Mobile: collapse sidebar, maximize board      | Low      | Layout    |

---

## What's Working Well — Do Not Change

These elements are correctly implemented and should be preserved:

- **Dark theme warmth and color palette** — the deep warm charcoal page, aged kaya board, and warm text tones are excellent. This feels like the same room with dimmer lighting, not a different app.
- **Theme toggle design** — the three-segment pill with sun/half-circle/moon icons is clean and works. Only the position needs to change, not the design.
- **Last-move indicator dot** — white dot on black stone, dark dot on white stone. Present and working correctly.
- **Ghost hover stone** — semi-transparent preview on empty intersections. Working in both themes.
- **Active player accent bar** — orange left-border switching between Black and White panels. Correct.
- **Move counter with turn label** — "● MOVE N — BLACK'S/WHITE'S TURN" is clear and informative.
- **Game Over panel** — "White wins by 6.5 points" with New Game and Review buttons. Layout and styling are good.
- **Stone rendering** — black stones with subtle edge visibility on dark board, white stones clean in both themes.
- **Light mode overall** — the original light palette remains faithful to the Bauhaus/Rams spec.

---

*"Alignment is to design what liberties are to stones — without them, nothing survives." — Go Sensei*