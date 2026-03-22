# 碁盤ハウス gobanhaus — Design System

**Version:** 1.0
**Philosophy:** Bauhaus geometry × Dieter Rams minimalism × traditional Go board warmth

> "Good design is as little design as possible. Less, but better — because it concentrates on the essential aspects, and the products are not burdened with non-essentials. Back to purity, back to simplicity." — Dieter Rams

---

## 1. Design Tokens

All colors are defined as CSS custom properties on `:root` and overridden via `[data-theme="dark"]`. Every visual element references tokens — no hardcoded hex values in component styles.

### 1.1 Color Palette

| Token                  | Light           | Dark            | Usage                              |
| ---------------------- | --------------- | --------------- | ---------------------------------- |
| `--bg-page`            | `#F5F2EB`       | `#1A1714`       | Page background                    |
| `--bg-page-elevated`   | `#F5F2EB`       | `#231F1A`       | Modals, elevated cards             |
| `--surface-panel`      | `#EEEBE3`       | `#2A2520`       | Sidebar, move log container        |
| `--board-surface`      | `#D4A843`       | `#A07830`       | Board background                   |
| `--board-line`         | `#2B2118`       | `#3D3428`       | Grid lines                         |
| `--board-frame`        | `#2B2118`       | `#4A3F33`       | Board outer border                 |
| `--star-point`         | `#2B2118`       | `#5A4E40`       | Star point dots (hoshi)            |
| `--stone-black`        | `#1A1A1A`       | `#1A1A1A`       | Black stones (unchanged)           |
| `--stone-black-edge`   | `transparent`   | `#3A3632`       | Black stone edge (dark mode only)  |
| `--stone-white`        | `#F0EDE6`       | `#E8E4DC`       | White stones                       |
| `--stone-white-border` | `#C8C3B8`       | `#9E9788`       | White stone border                 |
| `--accent`             | `#C1440E`       | `#D4581F`       | Active states, indicators          |
| `--accent-hover`       | `#A83A0C`       | `#E06A30`       | Accent hover state                 |
| `--text-primary`       | `#2B2118`       | `#E0D9CC`       | Primary text                       |
| `--text-secondary`     | `#7A7062`       | `#8A8070`       | Labels, muted text                 |
| `--text-muted`         | `#9E9788`       | `#5C5448`       | Coordinates, timestamps            |
| `--border-subtle`      | `#D4CFC5`       | `#3A3430`       | Dividers, card borders             |
| `--overlay-backdrop`   | `rgba(43,33,24,0.3)` | `rgba(0,0,0,0.5)` | Modal overlay              |
| `--btn-primary-bg`     | `#2B2118`       | `#E0D9CC`       | Primary button background          |
| `--btn-primary-text`   | `#F0EDE6`       | `#1A1714`       | Primary button text                |
| `--btn-secondary-bg`   | `#F5F2EB`       | `#2A2520`       | Secondary button background        |
| `--btn-secondary-text` | `#2B2118`       | `#E0D9CC`       | Secondary button text              |
| `--pass-btn-bg`        | `#2B2118`       | `#3D3428`       | Pass button background             |
| `--pass-btn-text`      | `#F0EDE6`       | `#E0D9CC`       | Pass button text                   |
| `--ko-marker`          | `#C1440E`       | `#D4581F`       | Ko forbidden point marker          |

### 1.2 Dark Theme Principle

Dark mode is **re-lighting**, not inverting. The metaphor: the same kaya wood Go board in the same Bauhaus studio, photographed at night under warm lamplight. Materials don't change — lighting does. No cold grays. No blue tints. No pure black (`#000000`) anywhere.

### 1.3 Critical Dark Mode Rule

**Black stones must have a 1px `--stone-black-edge` border in dark mode.** Without this, they vanish against the darkened board. In light mode, this border is transparent.

---

## 2. Typography

### 2.1 Font Stack

| Role       | Font                              | Fallback             |
| ---------- | --------------------------------- | -------------------- |
| Primary    | `DM Sans`, `Inter`                | `system-ui, sans-serif` |
| Monospace  | `JetBrains Mono`, `IBM Plex Mono` | `monospace`          |

### 2.2 Type Scale

| Level              | Size   | Weight   | Tracking    | Usage                         |
| ------------------ | ------ | -------- | ----------- | ----------------------------- |
| Title              | 24px   | Bold     | Normal      | "碁 GO" header                |
| Section label      | 13px   | Semibold | +0.08em     | "PLAYERS", "MOVE LOG"         |
| Body               | 15px   | Regular  | Normal      | Player names, move entries    |
| Body emphasis      | 15px   | Semibold | Normal      | Active player name            |
| Monospace data     | 15px   | Semibold | Normal      | Capture counts, coordinates   |
| Coordinate label   | 11px   | Regular  | Normal      | Board A–J, 1–9               |
| Result heading     | 24px   | Bold     | Normal      | "Game Over"                   |
| Result detail      | 15px   | Regular  | Normal      | "White wins by 6.5 points"   |
| Tooltip            | 12px   | Regular  | Normal      | "Coming soon"                 |

### 2.3 Rules

- Never use decorative fonts.
- All text uses `--text-primary` or `--text-secondary` — never pure white or pure black.
- No text shadow. No text gradients. No text outlines.

---

## 3. Spacing & Layout

### 3.1 Base Unit

**8px.** All spacing is a multiple of 8: 8, 16, 24, 32, 40, 48.

### 3.2 Board Dimensions

| Element            | Value                                      |
| ------------------ | ------------------------------------------ |
| Cell size          | 48px (desktop), 40px minimum (mobile)      |
| Grid total         | 432px (desktop)                            |
| Stone diameter     | 40px = 83.3% of cell (Rams proportion)     |
| Board padding      | 32px from grid edge to frame               |
| Board frame        | 2px solid `--board-frame`, 8px radius      |
| Star point         | 6px diameter filled circle                 |
| Last-move dot      | 8px diameter centered on stone             |
| Ko marker          | 10px × marker in `--ko-marker`             |

### 3.3 Page Layout

```
Desktop (≥1024px):
┌─ header (56px) ────────────────────────────┐
├─ sidebar (240px) ─┬─ main ─────────────────┤
│ Players panel     │                         │
│ Move log          │   Board (centered)      │
│                   │   Pass button           │
│                   │   Move counter          │
└───────────────────┴─────────────────────────┘

Mobile (<768px):
┌─ header ───────────────────┐
├─ compact player bar ───────┤
├─ board (full-width) ───────┤
├─ pass + move counter ──────┤
├─ move log (collapsible) ───┤
└────────────────────────────┘
```

### 3.4 Centering Rule

The board, Pass button, and move counter are wrapped in a single flex column container. This container is centered horizontally in the main content area. All three share the same center axis. The Pass button's `max-width` equals the board width.

---

## 4. Components

### 4.1 Stones

**Black stone:**
- Fill: `--stone-black` (`#1A1A1A`)
- Border: 1px `--stone-black-edge` (transparent in light, `#3A3632` in dark)
- Diameter: 40px
- Subtle convexity hint: 1px highlight at top-left, 15% opacity `#333`

**White stone:**
- Fill: `--stone-white`
- Border: 1px `--stone-white-border`
- Diameter: 40px
- Subtle convexity hint: tiny shadow arc, 8% opacity

**Ghost stone (hover preview):**
- Same as current player's stone at 30% opacity (black) or 30% opacity (white)
- Dark mode: increase to 40% (black) / 35% (white) for visibility
- Appears only on valid empty intersections
- Does not appear on occupied intersections or ko-forbidden point

### 4.2 Buttons

**Primary button (New Game):**
- Background: `--btn-primary-bg`
- Text: `--btn-primary-text`
- Border: 2px solid matching bg
- Border-radius: 8px
- Height: 40px
- Padding: 0 24px
- Hover: darken bg 10% (light) / lighten bg 10% (dark)

**Secondary button (Undo):**
- Background: `--btn-secondary-bg`
- Text: `--btn-secondary-text`
- Border: 1px `--border-subtle`
- Border-radius: 8px
- Height: 40px
- Disabled state: opacity 0.4, `cursor: not-allowed`

**Pass button:**
- Background: `--pass-btn-bg`
- Text: `--pass-btn-text`
- Border-radius: 8px
- Height: 48px
- Width: matches board width
- Centered under board

**Disabled button (Review):**
- Opacity: 0.4
- Cursor: `not-allowed`
- No hover effect
- Tooltip on hover (desktop): "Coming soon"

### 4.3 Player Card

```
┌──────────────────────────────────┐
│ ●│ Black          0 captures     │  ← accent bar on active
└──────────────────────────────────┘
```

- Background: `--surface-panel`
- Border: 1px `--border-subtle`
- Border-radius: 8px
- Padding: 12px 16px
- Active indicator: 3px left border in `--accent`
- Stone icon: 24px diameter, fills matching stone colors
- Text: player name in `--text-primary`, "N captures" in `--text-secondary`
- Capture number: monospace, semibold, 15px (same size as label)

### 4.4 Move Log

- Header: "MOVE LOG" — `--board-line` background, `--text-primary` text (light mode) / `--text-muted` background tone (dark mode)
- Entries: numbered, stone icon + coordinate or "Pass"
- Scrollable with styled scrollbar
- **No hover state. No click handler. cursor: default. Read-only.**
- Stone icons: solid filled circles, high contrast between black and white in both themes

### 4.5 Confirmation Modal

- Overlay backdrop: `--overlay-backdrop`
- Panel: `--bg-page-elevated`, 400px max-width, 16px radius
- Padding: 32px
- Title: 18px bold `--text-primary`
- Body: 15px regular `--text-secondary`
- Confirm button: `--accent` background, white text, 8px radius
- Cancel button: text-only, `--text-secondary`
- Animation: fade + scale 0.97→1.0, 200ms ease-out
- Does not appear when board is empty

### 4.6 Game Over Panel

- Background: `--bg-page-elevated`
- Border: 1px `--border-subtle`
- Border-radius: 16px
- Padding: 32px
- "Game Over": 24px bold
- Score: 15px regular
- New Game button: `--btn-primary-bg`, full primary styling
- Review button: disabled state (0.4 opacity, `cursor: not-allowed`)
- Centered below board, max-width matches board width

### 4.7 Theme Toggle

- Position: header, immediately right of "碁 GO" title, 16px gap
- Style: segmented pill, 32px height, 16px radius ends
- Three icon-only segments: ☀ (sun) / ◐ (half-circle) / ● (moon/crescent)
- Active segment: `--accent` background, white icon
- Inactive segment: transparent background, `--text-secondary` icon
- Hover (inactive): `--surface-panel` background
- Segment transition: background-color 150ms ease
- Tooltip: "Light theme" / "System theme" / "Dark theme"

---

## 5. Animations

All animations are restrained. If it doesn't aid understanding, remove it.

| Interaction          | Animation                             |
| -------------------- | ------------------------------------- |
| Stone placement      | Scale 0.85→1.0, 120ms ease-out       |
| Stone capture        | Opacity 1→0, 150ms ease-out          |
| Hover ghost          | Opacity 0→30%, 80ms                  |
| Invalid move flash   | Border flash `--accent`, 200ms        |
| Turn indicator       | Left-border color slide, 200ms        |
| Score overlay        | Fade in 300ms                         |
| Modal appear         | Fade + scale 0.97→1.0, 200ms         |
| Theme switch         | bg/color/border 300ms ease (surfaces only) |

**No bounce. No spring. No elastic. Bauhaus doesn't bounce.**

Stones do NOT animate on theme switch — physical objects don't change color when you dim the lights.

---

## 6. Accessibility

| Requirement                  | Target              |
| ---------------------------- | -------------------- |
| Text contrast (AA)           | 4.5:1 minimum        |
| Large text contrast (AA)     | 3:1 minimum          |
| Touch targets                | 44px minimum         |
| Focus indicators             | Visible ring on tab  |
| Reduced motion               | Respect `prefers-reduced-motion` — disable all animations |
| Keyboard navigation          | Future: arrow keys for board, Enter to place |

---

## 7. File Structure for Styles

```css
/* css/style.css structure */

/* 1. Reset / base */
/* 2. Token definitions — :root (light) and [data-theme="dark"] */
/* 3. Typography */
/* 4. Layout — page grid, sidebar, main, responsive breakpoints */
/* 5. Board — grid, lines, star points, coordinates */
/* 6. Stones — placement, capture animation, ghost, last-move dot */
/* 7. Sidebar — player cards, move log */
/* 8. Buttons — primary, secondary, pass, disabled */
/* 9. Modal — overlay, panel, buttons */
/* 10. Game Over panel */
/* 11. Theme toggle */
/* 12. Scrollbar styling */
/* 13. Animations and transitions */
/* 14. Responsive overrides */
```

---

*"The design system is the joseki of the interface — proven local patterns that the professionals have settled." — 碁盤ハウス*
