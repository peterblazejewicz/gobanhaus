# Go Board 9×9 — Final Design Corrections (Visual & Layout Only)

## Scope

This document covers **design and layout fixes only**. Game logic (captures, ko, scoring, territory) will be coded separately — do not attempt to fix or implement game engine behavior. Focus entirely on visual alignment, spacing, and rendering.

---

## Fix A — Coordinate Labels Must Align with Grid Intersections

**This is the single most important fix in this document.**

**Problem:** The column letters (A–J) along the top and row numbers (1–9) along the left are evenly distributed within their own containers but do not align with the actual grid line positions on the board. The misalignment is most visible at the edges — the first and last labels drift noticeably from their corresponding grid lines.

**Root cause:** The labels are likely in a separate flex/grid container with `justify-content: space-between` or `space-around`, which distributes them evenly across the label container's width. But the board grid lines start with padding/inset from the board frame edge, so the label spacing doesn't match the grid spacing.

**Required fix — use the exact same positioning as the grid:**

- The column labels (A–J) must each be **positioned at the exact same horizontal X coordinate** as the vertical grid line they label. If the first vertical grid line is at X=32px from the board's left edge, the letter "A" must be centered at X=32px.
- The row labels (1–9) must each be **positioned at the exact same vertical Y coordinate** as the horizontal grid line they label.
- **Implementation approach 1 (recommended):** Place the labels inside the same CSS Grid or coordinate system as the board. If the board intersections are placed on a 9×9 grid with specific column/row tracks, add the labels as items in that same grid positioned in an extra row above (for columns) and an extra column to the left (for rows).
- **Implementation approach 2:** Use absolute positioning. Read the computed position of each grid intersection and position each label element at the same X (for columns) or Y (for rows) coordinate.
- **Implementation approach 3:** If the board is SVG, place the labels as `<text>` elements at the same X/Y coordinates as the grid lines, offset by a fixed amount above (columns) or to the left (rows).

**Do NOT use a separate evenly-spaced container for labels. The labels must share the board's coordinate system.**

**Verification test:** Take a screenshot. Draw a vertical line straight down from the center of each column letter — it must pass through the center of every stone in that column. Draw a horizontal line from each row number — it must pass through the center of every stone in that row. If any label is off by more than 2px, it's wrong.

---

## Fix B — Board and Controls Centered as a Single Unit

**Problem:** The board, Pass button, and move counter are not aligned as a single centered group in the main content area. The board drifts slightly to one side while the Pass button centers independently, creating a subtle but visible misalignment.

**Required fix:**

- Wrap the board (including coordinate labels and frame), the Pass button, and the move counter ("● MOVE N — BLACK'S/WHITE'S TURN") in a **single parent container**.
- Center that parent container horizontally within the main content area (viewport width minus sidebar width).
- Inside the parent container:
  - The board is the anchor element.
  - The Pass button is centered relative to the board, with `max-width` equal to the board width.
  - The move counter is centered relative to the board.
- All three elements share the same horizontal center axis.

```css
/* Conceptual structure */
.board-column {
  display: flex;
  flex-direction: column;
  align-items: center;     /* centers children horizontally */
  margin: 0 auto;          /* centers the column in available space */
  width: fit-content;       /* shrink-wraps to board width */
}
```

- On mobile (sidebar collapses), the board-column centers in the full viewport width.

---

## Fix C — Ghost Stone Must Not Clip Outside Board Frame

**Problem:** When hovering over corner intersections (especially A9, J9, A1, J1), the ghost preview stone extends beyond the board's outer frame boundary. The stone circle overlaps the board edge.

**Required fix:**

- Add `overflow: hidden` to the board frame container (the element with the border). This clips any stone rendering that extends beyond the frame.
- Alternatively, if `overflow: hidden` causes issues with coordinate labels outside the frame, apply clipping only to the stone rendering layer (the inner grid area, not including labels).
- Stones at edge and corner intersections should be visually clipped at the board frame — this is how physical Go boards work (stones at the edge sit flush against the board's raised edge).

---

## Fix D — Move Log Stone Icons: Stronger Contrast in Dark Mode

**Problem:** In the dark mode move log, black and white stone icons are difficult to distinguish at a glance. Both read as similar-toned small circles against the dark panel background. In a long game (15+ moves), scanning the alternating pattern is harder than it should be.

**Required fix:**

- **Black stone icon in move log:**
  - Fill: `#1A1A1A`
  - Border: 1.5px solid `#5A5048` (stronger than current — visible warm edge)
  - This should look like a dark filled circle with a distinct outline.

- **White stone icon in move log:**
  - Fill: `#E8E4DC` (solid fill, not just an outline)
  - Border: 1px solid `#9E9788`
  - This should look like a clearly light/bright filled circle.

- The visual contrast between black and white icons should be **immediately obvious** without focusing — a quick scroll should show a clear alternating dark/light pattern.

- Apply the same treatment to the stone icons in the Players panel (next to "Black" and "White" labels).

- **In light mode**, the current icons are fine — no changes needed there.

---

## Fix E — Mobile Layout: Compact Player Info

**Problem:** On mobile viewports, the sidebar maintains its full desktop width and layout, consuming screen space that should go to the board.

**Required fix for viewports below 768px:**

- Remove the sidebar column entirely.
- Show player info as a **compact horizontal bar** above the board:

```
┌──────────────────────────────────────────┐
│  ● Black: 0 captured    ○ White: 0      │
│                          ↑ accent bar    │
└──────────────────────────────────────────┘
┌──────────────────────────────────────────┐
│                                          │
│              9×9 BOARD                   │
│                                          │
└──────────────────────────────────────────┘
         [ Pass ]
     ● MOVE 4 — WHITE'S TURN
```

- The active player gets the accent-colored indicator (a dot or underline, not a side bar — there's no side to bar in horizontal layout).
- Move log becomes a **collapsible section** below the move counter, collapsed by default. A small "Show moves" text link expands it. This keeps the board as the dominant element on mobile.
- The board should occupy maximum available width: `calc(100vw - 32px)` with 16px padding on each side. Board cells scale proportionally.

---

## Fix F — Board Frame Corner Radius Consistency

**Problem:** The board frame corners appear sharp or inconsistently rounded between themes and viewport sizes.

**Required fix:**

- Board frame: `border-radius: 8px` in both light and dark themes, at all viewport sizes.
- Ensure the inner grid content does not visually break the rounded corners — use `overflow: hidden` on the frame (this also resolves Fix C).

---

## Summary

| Fix | Description                                  | Priority   |
| --- | -------------------------------------------- | ---------- |
| A   | Coordinate labels align with grid lines      | **Critical** |
| B   | Board + Pass + counter centered as one unit  | **High**   |
| C   | Ghost stone clips at board frame edge        | Medium     |
| D   | Move log icons: stronger dark-mode contrast  | Medium     |
| E   | Mobile: compact horizontal player bar        | Medium     |
| F   | Board frame 8px radius, both themes          | Low        |

**Do not modify:** theme colors, theme toggle, stone rendering, last-move indicator, confirmation modal, Review button disabled state, move log read-only behavior, Pass button styling, capture count text size. All of these are correct.

**Do not implement:** capture logic, ko rule, suicide rule, territory scoring, territory overlay. These will be coded separately.

---

*"The last stones of yose decide the game by a single point. The last pixels of alignment decide the design by a single glance." — Go Sensei*