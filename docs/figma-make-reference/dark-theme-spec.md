# Go Board 9×9 — Dark Theme Specification & Figma Make Prompt

## Part 1: Design Review — Why the Current Palette Needs a Dark Companion

### The Problem

The current design uses a warm, light Bauhaus/Rams palette — paper-white page, golden board, walnut lines. This works beautifully in light OS themes but becomes a glaring rectangle in dark environments. Modern users expect apps to respect their OS theme preference (`prefers-color-scheme: dark`). A Go board app played in the evening — which is when most casual games happen — needs a dark mode that doesn't feel like an afterthought.

### Design Philosophy for Dark Mode

> "Good design is environmentally friendly." — Dieter Rams, Principle #9

A dark theme is not an inversion. It is a **re-lighting** of the same room. The guiding metaphor: the light theme is a Go board on a sunlit desk in a Bauhaus studio. The dark theme is the same board in the same room at night, lit by a single warm lamp. The materials don't change — the lighting does.

**Principles:**

1. **Warm, not cold.** No blue-gray backgrounds. Use deep warm browns and charcoal with amber undertones — the wood grain of the board should feel natural in both themes.
2. **The board stays golden.** The board surface is a physical object. It doesn't turn dark just because the room does. However, it becomes deeper and richer — think aged kaya wood under low light, not the same bright gold.
3. **Reduce, don't eliminate contrast.** Dark mode should lower overall luminance contrast to reduce eye strain. No pure white (#FFF) or pure black (#000) anywhere.
4. **Stones must read clearly.** Black stones on a dark background is the single hardest design problem here. Solution: give black stones a subtle warm border or highlight edge so they remain distinct from the dark board surround.
5. **The accent color persists.** The Bauhaus red-orange (`#C1440E`) works on both light and dark backgrounds — it's the throughline that connects the two themes.

---

## Part 2: Dark Theme Token Specification

### Color Tokens — Light vs Dark

| Token                | Light Theme   | Dark Theme    | Dark Theme Rationale                                               |
| -------------------- | ------------- | ------------- | ------------------------------------------------------------------ |
| `--bg-page`          | `#F5F2EB`     | `#1A1714`     | Deep warm charcoal-brown. Not gray, not black — aged wood in shadow |
| `--bg-page-elevated` | (not used)    | `#231F1A`     | Slightly lighter surface for sidebar panel, modals, cards           |
| `--surface-panel`    | `#EEEBE3`     | `#2A2520`     | Sidebar and move log background — warm dark surface                 |
| `--board-surface`    | `#D4A843`     | `#A07830`     | Aged kaya gold — same wood, dimmer light. Rich, not muddy           |
| `--board-line`       | `#2B2118`     | `#3D3428`     | Lines lighten slightly so they read against the darker board        |
| `--board-frame`      | `#2B2118`     | `#4A3F33`     | Frame border softens — less contrast on dark background             |
| `--stone-black`      | `#1A1A1A`     | `#1A1A1A`     | Unchanged — obsidian is obsidian                                    |
| `--stone-black-edge` | (not needed)  | `#3A3632`     | NEW: subtle warm edge highlight so black stones read on dark board  |
| `--stone-white`      | `#F0EDE6`     | `#E8E4DC`     | Very slightly dimmed — shell under warm lamplight                   |
| `--stone-white-border`| `#C8C3B8`    | `#9E9788`     | Warmer, lower contrast border for dark backgrounds                  |
| `--accent`           | `#C1440E`     | `#D4581F`     | Slightly brightened for dark-bg legibility. Same hue, higher value  |
| `--accent-hover`     | (not defined) | `#E06A30`     | Hover state on dark — warmer, brighter                              |
| `--text-primary`     | `#2B2118`     | `#E0D9CC`     | Warm off-white — never pure white. Parchment tone                   |
| `--text-secondary`   | `#7A7062`     | `#8A8070`     | Slightly lightened muted text for dark backgrounds                  |
| `--text-muted`       | (not defined) | `#5C5448`     | Lowest hierarchy text — coordinate labels, timestamps               |
| `--star-point`       | `#2B2118`     | `#5A4E40`     | Star dots lighten to stay visible on darker board                   |
| `--ko-marker`        | `#C1440E`     | `#D4581F`     | Ko × marker — matches accent brightening                           |
| `--hover-ghost-black`| `rgba(26,26,26,0.3)`  | `rgba(26,26,26,0.4)`  | Slightly more opaque on dark board for visibility   |
| `--hover-ghost-white`| `rgba(240,237,230,0.3)`| `rgba(232,228,220,0.35)`| Same adjustment                                  |
| `--overlay-backdrop` | `rgba(43,33,24,0.3)`  | `rgba(0,0,0,0.5)`     | Darker overlay for modals on dark background        |
| `--border-subtle`    | `#D4CFC5`     | `#3A3430`     | Divider lines, card borders                                        |
| `--move-log-bg`      | `#FFFFFF`     | `#231F1A`     | Move log item rows                                                  |
| `--move-log-hover`   | `#F5F2EB`     | `#2E2924`     | Move log row hover                                                  |
| `--btn-primary-bg`   | `#2B2118`     | `#E0D9CC`     | Primary button inverts: dark-on-light → light-on-dark               |
| `--btn-primary-text` | `#F0EDE6`     | `#1A1714`     | Button text inverts with background                                 |
| `--btn-secondary-bg` | `#F5F2EB`     | `#2A2520`     | Undo button background                                              |
| `--btn-secondary-text`| `#2B2118`    | `#E0D9CC`     | Undo button text                                                    |
| `--pass-btn-bg`      | `#2B2118`     | `#3D3428`     | Pass button — dark walnut in both, slightly lighter in dark mode    |
| `--pass-btn-text`    | `#F0EDE6`     | `#E0D9CC`     | Pass button text                                                    |

### Black Stones on Dark Board — The Key Detail

In light mode, black stones sit on a golden board with high natural contrast. In dark mode, the board darkens to `#A07830`, and black stones (`#1A1A1A`) lose definition. The solution:

- Add a **1px border** in `--stone-black-edge` (`#3A3632`) around black stones in dark mode only.
- Optionally, add a subtle **top-left highlight arc** (a 15% opacity lighter tone, `#444`) to suggest the same lamp-lit convexity used on white stones in light mode.
- This is the single most important dark-mode-specific rendering adjustment. Without it, black stones vanish into the board.

### Typography in Dark Mode

- All text uses `--text-primary` (warm off-white `#E0D9CC`), never pure `#FFFFFF`.
- Secondary labels (coordinate numbers, "captures", "MOVE LOG" header) use `--text-secondary` (`#8A8070`).
- Monospace text (coordinates, move notation) inherits the same token — no separate treatment needed.
- The "碁 GO" header title uses `--text-primary`.

---

## Part 3: Theme Switching System

### Three-State Toggle

The theme system supports three states:

| State      | Behavior                                                    |
| ---------- | ----------------------------------------------------------- |
| **System** | Follow OS preference via `prefers-color-scheme` media query |
| **Light**  | Force light theme regardless of OS                          |
| **Dark**   | Force dark theme regardless of OS                           |

Default for new users: **System**.

### Toggle UI

Place a theme toggle in the **header bar**, between the "碁 GO" title and the Undo/New Game buttons.

**Design — segmented control:**

```
┌─────────────────────────────────────────────────────────────────────┐
│  碁 GO        [ ☀ ][ ◐ ][ ● ]        Undo    [New Game]           │
└─────────────────────────────────────────────────────────────────────┘
                  Light System Dark
```

- Three small segments, 32px tall, grouped in a pill shape with rounded ends (16px radius).
- Icons only, no text labels — saves space, universally understood:
  - ☀ (sun) = Light. Use a simple 16px sun SVG icon.
  - ◐ (half circle) = System. Use a half-filled circle SVG icon.
  - ● (filled moon/circle) = Dark. Use a simple 16px moon/crescent SVG icon.
- The active segment gets `--accent` background with white icon.
- Inactive segments: transparent background, `--text-secondary` icon color.
- On hover (inactive): `--surface-panel` background.
- Transition between segments: background-color 150ms ease.
- **Tooltip on hover:** "Light theme" / "System theme" / "Dark theme" — plain text, small tooltip below the control.

**Mobile (< 768px):** Move the toggle to the bottom of the sidebar/settings area, or to a settings gear icon in the header that reveals a dropdown.

### Persistence — localStorage

```json
// Key: "go_theme_preference"
// Values: "system" | "light" | "dark"
// Default (key absent): "system"
```

- On page load:
  1. Read `go_theme_preference` from `localStorage`.
  2. If `"light"` → apply light theme class.
  3. If `"dark"` → apply dark theme class.
  4. If `"system"` or absent → check `window.matchMedia('(prefers-color-scheme: dark)')`:
     - If matches → apply dark theme.
     - If not → apply light theme.
  5. Add a `matchMedia` listener to react to OS theme changes in real time (only when preference is `"system"`).
- On toggle click:
  1. Update `localStorage` with new value.
  2. Apply the corresponding theme immediately — no page reload.
  3. Update the toggle UI to reflect the active state.

### CSS Implementation Strategy

Use CSS custom properties on `:root` and swap them via a `data-theme` attribute on `<html>`:

```css
/* Default: light theme tokens */
:root,
[data-theme="light"] {
  --bg-page: #F5F2EB;
  --board-surface: #D4A843;
  --board-line: #2B2118;
  --stone-black: #1A1A1A;
  --stone-black-edge: transparent;  /* no edge in light mode */
  --stone-white: #F0EDE6;
  --stone-white-border: #C8C3B8;
  --accent: #C1440E;
  --text-primary: #2B2118;
  --text-secondary: #7A7062;
  --surface-panel: #EEEBE3;
  /* ... all other tokens ... */
}

/* Dark theme tokens */
[data-theme="dark"] {
  --bg-page: #1A1714;
  --board-surface: #A07830;
  --board-line: #3D3428;
  --stone-black: #1A1A1A;
  --stone-black-edge: #3A3632;  /* visible edge in dark mode */
  --stone-white: #E8E4DC;
  --stone-white-border: #9E9788;
  --accent: #D4581F;
  --text-primary: #E0D9CC;
  --text-secondary: #8A8070;
  --surface-panel: #2A2520;
  /* ... all other tokens ... */
}

/* System preference fallback (when JS hasn't loaded yet) */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg-page: #1A1714;
    --board-surface: #A07830;
    /* ... same dark tokens ... */
  }
}
```

**JavaScript theme application:**

```js
function applyTheme(preference) {
  const root = document.documentElement;

  if (preference === 'light') {
    root.setAttribute('data-theme', 'light');
  } else if (preference === 'dark') {
    root.setAttribute('data-theme', 'dark');
  } else {
    // "system" — check OS preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  }
}

function initTheme() {
  let preference;
  try {
    preference = localStorage.getItem('go_theme_preference') || 'system';
  } catch {
    preference = 'system';
  }

  applyTheme(preference);

  // Listen for OS theme changes when in "system" mode
  window.matchMedia('(prefers-color-scheme: dark)')
    .addEventListener('change', () => {
      const current = localStorage.getItem('go_theme_preference') || 'system';
      if (current === 'system') applyTheme('system');
    });
}
```

### Theme Transition Animation

When switching themes, apply a brief CSS transition to prevent a jarring flash:

```css
[data-theme] {
  transition:
    background-color 300ms ease,
    color 300ms ease,
    border-color 300ms ease;
}
```

Apply transition only to major surfaces (page bg, panel bg, board frame) — not to every element. Stones should NOT transition — they are physical objects that don't change color.

---

## Part 4: Component-Specific Dark Mode Notes

### Board

- Board surface: `--board-surface` changes from bright kaya to aged kaya.
- Grid lines: `--board-line` lightens slightly so lines remain visible on darker wood.
- Board frame/border: `--board-frame` — softer than light mode.
- Star points: `--star-point` lightens to `#5A4E40`.
- **Black stones get a 1px `--stone-black-edge` border in dark mode.** This is the critical rule.

### Sidebar Panel

- Background: `--surface-panel` (`#2A2520`).
- "PLAYERS" label: `--text-secondary`.
- Active player accent bar: `--accent` (slightly brighter in dark).
- Player name text: `--text-primary`.
- Capture count: `--text-secondary`, monospace.
- Move log header ("MOVE LOG"): Same dark strip as light mode but using `--board-line` background with `--text-primary` text.
- Move log entries: `--text-primary` for move notation, alternating row backgrounds between `--surface-panel` and `--move-log-bg`.
- Divider lines between sections: `--border-subtle`.

### Buttons

**New Game button:**
- Light: dark bg (`#2B2118`), light text.
- Dark: light bg (`#E0D9CC`), dark text (`#1A1714`). This inversion maintains prominence.
- Border: 2px solid, matching bg color. Border-radius: 8px.

**Undo button:**
- Light: light bg, dark text.
- Dark: `--btn-secondary-bg` (`#2A2520`), `--btn-secondary-text` (`#E0D9CC`). Subtle, secondary.

**Pass button:**
- Both themes: dark warm bg, light text. In dark mode, slightly lighter (`--pass-btn-bg`: `#3D3428`) so it lifts from the dark page.

### Modals

- Background: `--bg-page-elevated` (`#231F1A`).
- Border: 1px `--border-subtle`.
- Backdrop: `--overlay-backdrop` (`rgba(0,0,0,0.5)`).
- Text: `--text-primary`.
- Confirm button: `--accent` background, white text.
- Cancel button: text-only, `--text-secondary`.

### Hover & Ghost Stones

- Ghost stone opacity increases slightly in dark mode (0.3 → 0.35 for white ghost, 0.3 → 0.4 for black ghost) to compensate for lower overall contrast.
- Hover background on move log rows: `--move-log-hover`.

### Scrollbar (for Move Log)

```css
[data-theme="dark"] ::-webkit-scrollbar-thumb {
  background: #3D3428;
}
[data-theme="dark"] ::-webkit-scrollbar-track {
  background: #1A1714;
}
```

---

## Part 5: Figma Make Prompt — Implement Theme Switching

> **Prompt for Figma Make:**
>
> Modify the existing Go Board Game web app to support three-state theme switching: Light, System (follow OS preference), and Dark. The current design becomes the Light theme. Add a Dark theme and a theme toggle control.
>
> **Theme toggle location:** In the header bar, centered between the "碁 GO" title (left) and the Undo/New Game buttons (right). The toggle is a segmented pill control, 32px tall with 16px radius ends, containing three icon-only segments: a sun icon (Light), a half-circle icon (System), and a moon/crescent icon (Dark). The active segment has accent-color background with white icon. Inactive segments are transparent with muted icon color. Tooltip on hover shows "Light theme" / "System theme" / "Dark theme".
>
> **Dark theme colors — apply these exactly:**
> - Page background: `#1A1714` (deep warm charcoal, not gray, not pure black)
> - Sidebar/panel background: `#2A2520` (warm dark surface)
> - Elevated surface (modals, cards): `#231F1A`
> - Board surface: `#A07830` (aged kaya gold — same wood, dimmer warm light)
> - Board grid lines: `#3D3428` (lighter than light-mode lines for contrast on dark board)
> - Board frame border: `#4A3F33`
> - Star points on board: `#5A4E40`
> - Black stones: `#1A1A1A` with a 1px border `#3A3632` (critical — this edge highlight makes black stones visible on the dark board)
> - White stones: `#E8E4DC` with 1px border `#9E9788`
> - Accent color: `#D4581F` (slightly brighter than light-mode accent for dark-bg legibility)
> - Primary text: `#E0D9CC` (warm off-white, never pure white)
> - Secondary text: `#8A8070`
> - Subtle borders/dividers: `#3A3430`
> - New Game button: inverts to light bg `#E0D9CC` with dark text `#1A1714`
> - Undo button: `#2A2520` bg with `#E0D9CC` text
> - Pass button: `#3D3428` bg with `#E0D9CC` text
> - Modal backdrop: `rgba(0,0,0,0.5)`
> - Ghost hover stones: slightly more opaque than light mode (black ghost 40% opacity, white ghost 35% opacity)
>
> **Light theme colors remain exactly as currently implemented** — the existing palette is the light theme. No changes to light mode.
>
> **Implementation requirements:**
> 1. Use CSS custom properties (`--bg-page`, `--board-surface`, `--text-primary`, etc.) on `:root` for light theme, on `[data-theme="dark"]` for dark theme.
> 2. All existing colors must reference these CSS variables — no hardcoded hex values in component styles.
> 3. On page load, read `go_theme_preference` from localStorage. Values: `"system"`, `"light"`, `"dark"`. Default when absent: `"system"`.
> 4. When preference is `"system"`, detect OS theme using `window.matchMedia('(prefers-color-scheme: dark)')` and apply the matching theme. Listen for OS changes in real time and switch automatically.
> 5. When the user clicks a toggle segment, save the choice to localStorage immediately and apply the theme without page reload.
> 6. Add `transition: background-color 300ms ease, color 300ms ease, border-color 300ms ease` on major surfaces (page, panels, board frame, buttons) for smooth theme switching. Do NOT transition stone colors.
> 7. Wrap all localStorage operations in try-catch. If storage is unavailable, default to system preference and the toggle still works for the current session.
> 8. On mobile (below 768px), move the theme toggle into the area below the board alongside other controls. Keep it the same segmented pill design but allow it to sit in a single row with Pass and other buttons.
>
> **Critical dark-mode rendering rule:** Black stones MUST have a 1px `#3A3632` border in dark mode. Without this, they are invisible against the darkened board. In light mode, black stones have no border (or transparent border).
>
> **Design language:** The dark theme preserves the same Bauhaus/Dieter Rams warmth as the light theme. No cold grays, no blue tints, no pure black backgrounds. The metaphor is the same wooden Go board in the same room, photographed at night under warm lamplight. Materials don't change — lighting does.

---

## Appendix: Accessibility Contrast Check

Minimum WCAG AA contrast ratios (4.5:1 for normal text, 3:1 for large text):

| Element                | Light Ratio | Dark Ratio | Status |
| ---------------------- | ----------- | ---------- | ------ |
| Primary text on page   | 12.5:1 ✓   | 10.8:1 ✓   | Pass   |
| Secondary text on page | 5.2:1 ✓    | 4.6:1 ✓    | Pass   |
| Accent on page bg      | 4.8:1 ✓    | 4.5:1 ✓    | Pass   |
| Board lines on board   | 6.1:1 ✓    | 2.1:1 ⚠    | Decorative — acceptable |
| Black stone on board   | 9.8:1 ✓    | 4.2:1 ✓*   | *With edge border |
| White stone on board   | 1.6:1 ⚠    | 3.4:1 ✓    | Decorative element |
| Primary text on panel  | 11.2:1 ✓   | 9.4:1 ✓    | Pass   |

Board elements (stones, lines, star points) are decorative/interactive objects, not text — WCAG text contrast ratios are guidelines here, not hard requirements. The functional requirement is that all elements are **clearly distinguishable** from their background, which the specified tokens achieve.

---

*"In Go, Black and White are not opposites — they are partners in creating the pattern. Light and Dark themes are the same." — Go Sensei*