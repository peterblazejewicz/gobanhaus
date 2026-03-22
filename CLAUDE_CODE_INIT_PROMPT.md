# 碁盤ハウス gobanhaus — Claude Code Initialization Prompt

## Context

You are working on an existing GitHub repository for **碁盤ハウス (gobanhaus)** — a browser-based 9×9 Go board game. The project was scaffolded by **Figma Make** and has an existing codebase:

**Actual tech stack:** React + TypeScript + Vite + Tailwind CSS + PostCSS + shadcn/ui

**What exists and works:** Visual board rendering, stone placement (visual only), theme toggle (light/system/dark), basic move log, player info sidebar, ghost hover preview, last-move indicator, confirmation modal.

**What does NOT work:** Capture logic (stones are never removed), ko rule, suicide rule, territory scoring (always returns komi-only), undo (may not restore captures correctly).

**Documentation** is in `docs/` — PRD, DESIGN, ARCHITECTURE, GAME_RULES. **Read ALL of them before writing any code.** They are the source of truth for requirements, design tokens, module boundaries, and game rules.

**Chrome browser integration** is available — you can launch the app and visually verify your work.

---

## Phase 0: Plan — Multi-Agent Review

Run a `/plan` session before writing any code.

### Agent Roles

**Agent 1 — Repository Architect**
- Read all docs (README.md, docs/*.md, CLAUDE.md)
- Audit current repo structure vs what ARCHITECTURE.md prescribes
- Identify what's missing: `.gitignore` updates, `.gitattributes`, `.editorconfig`, test configs
- Identify `.idea/` directory (should be gitignored, not tracked)
- Plan the commit strategy

**Agent 2 — Frontend Engineer**
- Read every `.tsx` file in `src/app/components/`
- Read `src/styles/*.css` — understand the theme token system
- Audit the shadcn/ui directory: which of the ~50 components are actually imported vs dead weight?
- Read `src/app/hooks/useGoGame.ts` — what state does it manage? What game logic does it contain? Does it call any real engine, or is the logic inline/fake?
- Read `src/app/hooks/useTheme.ts` — how is the three-state toggle implemented?
- Identify Figma Make artifacts: generated class names, inline styles, `src/imports/`, `src/app/components/figma/`, framework boilerplate
- Propose: what to keep, what to refactor, what to delete

**Agent 3 — Game Engine Specialist**
- Read `docs/GAME_RULES.md` and `docs/PRD.md` (FR-01 through FR-08)
- Read `src/app/hooks/useGoGame.ts` to understand current game "logic"
- Check: does `src/lib/game-engine.ts` exist? If not, it needs to be created.
- Plan the pure-function engine: types, API surface, algorithms (group detection, capture, ko, scoring)
- Map the 11 test scenarios from GAME_RULES.md to concrete test cases

**Agent 4 — QA & DevOps**
- Plan testing: Vitest config for engine tests, Playwright config for integration tests
- Audit `package.json` — what scripts exist? What's missing?
- Plan CI: GitHub Actions for lint, test:engine, test:integration
- Plan repository hygiene: `.gitignore`, `.gitattributes` (Windows 11 primary, cross-platform), `.editorconfig`
- Plan cleanup: `.idea/`, unused files, Figma Make artifacts
- Review CLAUDE.md — is it complete for agentic AI workflow?

### Plan Output

Produce a **numbered commit sequence** where each commit is atomic and the repository is functional after every commit. The first commit is repository setup and agentic AI harness — no game logic changes.

---

## Phase 1: Repository Setup & Agentic AI Harness (FIRST COMMIT)

Get the infrastructure right before touching application code.

### 1.1 Add Missing Repository Files

**`.gitignore`** — verify it includes:
```gitignore
# Dependencies
node_modules/

# Build
dist/

# IDE
.idea/
.vscode/
!.vscode/settings.json
!.vscode/extensions.json

# OS
.DS_Store
Thumbs.db
Desktop.ini

# Env
.env
.env.local
.env.*.local

# Test output
coverage/
test-results/
playwright-report/

# Logs
*.log
```

**`.gitattributes`** — critical for Windows 11 ↔ Linux/macOS:
```gitattributes
* text=auto
*.html text eol=lf
*.css text eol=lf
*.js text eol=lf
*.ts text eol=lf
*.tsx text eol=lf
*.json text eol=lf
*.md text eol=lf
*.yml text eol=lf
*.yaml text eol=lf
*.svg text eol=lf
*.mjs text eol=lf
*.png binary
*.jpg binary
*.ico binary
*.woff binary
*.woff2 binary
*.bat text eol=crlf
*.cmd text eol=crlf
*.ps1 text eol=crlf
```

**`.editorconfig`**
```ini
root = true

[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
trim_trailing_whitespace = true
indent_style = space
indent_size = 2

[*.md]
trim_trailing_whitespace = false
```

### 1.2 GitHub Configuration

Create `.github/` with:
- `ISSUE_TEMPLATE/bug_report.md` — fields: description, steps to reproduce, expected/actual, browser/OS/theme
- `ISSUE_TEMPLATE/feature_request.md` — fields: description, use case, PRD reference
- `PULL_REQUEST_TEMPLATE.md` — checklist: architecture compliance, both themes tested, mobile tested, tests pass, no hardcoded colors
- `workflows/ci.yml` — jobs: lint, test:engine (Vitest), test:integration (Playwright)

### 1.3 Add CLAUDE.md to Repository Root

Copy the CLAUDE.md provided in this package. This teaches Claude Code the architecture rules, module boundaries, commands, and cleanup priorities.

### 1.4 Configure Testing

**Vitest** for engine unit tests:

`vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/engine/**/*.test.ts'],
    environment: 'node',
  }
});
```

**Playwright** for integration tests:

`playwright.config.ts`:
```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/integration',
  webServer: {
    command: 'npm run dev -- --port 3001',
    port: 3001,
    reuseExistingServer: !process.env.CI,
  },
  use: {
    baseURL: 'http://localhost:3001',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
});
```

**Update `package.json` scripts** (add what's missing):
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "lint": "eslint src/ tests/",
    "test": "npm run test:engine && npm run test:integration",
    "test:engine": "vitest run tests/engine/",
    "test:engine:watch": "vitest watch tests/engine/",
    "test:integration": "playwright test tests/integration/"
  }
}
```

**Install dev dependencies** (if not present):
```bash
npm install -D vitest @playwright/test
npx playwright install chromium
```

### 1.5 Create Test Scaffolding (Todo Stubs)

Create test files with `.todo` test cases that define the contract:

**`tests/engine/groups.test.ts`** — group detection, liberty counting (8 cases)
**`tests/engine/capture.test.ts`** — single capture, group capture, multi-capture, edge/corner (8 cases)
**`tests/engine/ko.test.ts`** — reject immediate recapture, allow after intervening move (5 cases)
**`tests/engine/suicide.test.ts`** — reject zero-liberty, allow capture-then-survive (4 cases)
**`tests/engine/scoring.test.ts`** — territory counting, komi, neutral territory (7 cases)
**`tests/integration/gameplay.spec.ts`** — place stone, alternate turns, capture, pass, game over (9 cases)
**`tests/integration/theme.spec.ts`** — toggle states, persistence, dark mode visuals (6 cases)
**`tests/integration/persistence.spec.ts`** — save/load, restore on refresh, new game clears (5 cases)

### 1.6 Organize Figma Make Artifacts

```bash
# Move reference files out of src/
mkdir -p docs/figma-make-reference
mv src/imports/pasted_text/* docs/figma-make-reference/
rm -rf src/imports/

# Move Figma Make docs to docs/
mv README_FIGMA_MAKE.md docs/
mv ATTRIBUTIONS_FIGMA_MAKE.md docs/

# Review guidelines/ — merge useful content into docs/ or remove
# Review src/app/components/figma/ — remove if unused

# Ensure .idea/ is gitignored (not tracked)
```

### 1.7 First Commit

```
chore(repo): add agentic AI harness, testing infrastructure, and repository setup

- Add CLAUDE.md with architecture rules and module boundaries
- Add .gitattributes for cross-platform line ending normalization
- Add .editorconfig for consistent formatting
- Add .github/ templates (issues, PRs) and CI workflow
- Configure Vitest for engine unit tests
- Configure Playwright for integration tests
- Create test scaffolding with todo stubs for all game rule scenarios
- Organize Figma Make artifacts into docs/
- Update package.json scripts
- Update .gitignore to exclude .idea/, test output, coverage
```

---

## Phase 2: Cleanup & Engine Implementation (subsequent commits)

### Commit 2: `chore(ui): remove unused shadcn/ui components`

- Scan all `.tsx` files for actual imports from `ui/`
- Remove every component file in `src/app/components/ui/` that has zero imports
- Run `npm run build` to verify nothing breaks
- This alone should remove 40+ files

### Commit 3: `feat(engine): create game engine with types, board creation, and group detection`

- Create `src/lib/game-engine.ts`
- Implement: types, `createBoard()`, `getGroup()`, `hashBoard()`, `toCoordinate()`, `fromCoordinate()`
- `tests/engine/groups.test.ts` — all tests passing
- Verify: `npm run test:engine`

### Commit 4: `feat(engine): implement capture logic and move validation`

- Implement `applyMove()` with full validation pipeline
- Capture via flood-fill group detection, opponent-first resolution
- Suicide rule prevention
- `tests/engine/capture.test.ts` and `tests/engine/suicide.test.ts` — all passing
- Verify: `npm run test:engine`

### Commit 5: `feat(engine): implement ko rule`

- Ko detection via board state hash comparison
- Return `koPoint` in MoveResult for UI display
- `tests/engine/ko.test.ts` — all passing
- Verify: `npm run test:engine`

### Commit 6: `feat(engine): implement territory scoring`

- `calculateScore()` with flood-fill territory detection
- Komi application (default 6.5)
- `tests/engine/scoring.test.ts` — all passing
- Verify: `npm run test:engine` (all suites pass)

### Commit 7: `refactor(hooks): rewrite useGoGame to use real engine`

- Replace existing inline game logic with calls to `game-engine.ts`
- State management via `useReducer` or `useState` calling engine functions
- Undo via full history replay through engine
- Persistence via `useEffect` to localStorage
- **This is the integration point — engine meets UI**
- Verify: `npm run dev` → open in Chrome → play a game with REAL captures

### Commit 8: `feat(ui): add capture animation, ko marker, invalid move feedback`

- Capture: fade out removed stones (opacity transition, 150ms)
- Ko marker: small accent-colored × on forbidden intersection
- Invalid move: flash accent border on rejected click
- Verify: visually in Chrome — surround a stone, see it captured and fade

### Commit 9: `feat(ui): implement game-end scoring overlay`

- Two consecutive passes → game over state
- Territory overlay on board (semi-transparent markers)
- Game Over panel with correct score (not just komi)
- Verify: play a complete game in Chrome, verify territory is shown and score is correct

### Commit 10: `fix(ui): coordinate label alignment and board centering`

- Coordinate labels positioned using same coordinate system as grid intersections
- Board + Pass + counter centered as single flex unit
- Ghost stone clipped at board frame (`overflow: hidden`)
- Verify: visually in Chrome at desktop and 390px mobile viewport

### Commit 11: `test: implement integration test suite`

- All `tests/integration/gameplay.spec.ts` tests
- All `tests/integration/theme.spec.ts` tests
- All `tests/integration/persistence.spec.ts` tests
- Verify: `npm run test` (all suites pass)

---

## Phase 3: Quality Verification

### 3.1 Chrome Visual Audit

Open the app and verify:

- [ ] Board renders correctly (star points, coordinates aligned with grid lines)
- [ ] Black stone places on first click at correct intersection
- [ ] Turn alternates correctly
- [ ] Ghost preview appears (correct color, correct opacity per theme)
- [ ] Ghost does NOT appear on occupied intersections
- [ ] Last-move dot visible (white on black, dark on white)
- [ ] **CAPTURE WORKS:** surround a stone → it fades out → capture count increments
- [ ] **KO WORKS:** after ko capture, forbidden point marked, recapture rejected
- [ ] **SUICIDE BLOCKED:** zero-liberty placement with no captures is rejected
- [ ] Undo restores previous state INCLUDING captured stones
- [ ] Pass switches turn, recorded in move log
- [ ] Two passes → Game Over panel with CORRECT score (not just 6.5)
- [ ] Territory overlay shows on board at game end
- [ ] New Game confirmation modal when moves exist
- [ ] Theme toggle: light/system/dark works, persists on refresh
- [ ] Dark mode: black stones have visible edge, board darkened, warm text
- [ ] Page refresh: game state fully restored (board, turn, captures, move log)
- [ ] Mobile (390px): board fills width appropriately

### 3.2 Test Suite

```bash
npm run lint           # Zero errors
npm run test:engine    # All engine tests pass
npm run test:integration  # All Playwright tests pass
npm run build          # Production build succeeds
```

---

## Key Reminders

1. **Read all docs/ FIRST.** Every design and architecture decision is documented.
2. **Engine purity is sacred.** `src/lib/game-engine.ts` must have zero React imports, zero DOM access. Test it in Node.
3. **Don't rewrite the UI from scratch.** The Figma Make components (Board, Sidebar, Header, ThemeToggle) work visually. Refactor them to use the real engine via `useGoGame`, don't rebuild them.
4. **Verify visually in Chrome** after every UI commit.
5. **Tests before implementation.** The todo stubs define the contract. Make them pass.
6. **Both themes, always.** Every visual change verified in light AND dark.
7. **Remove shadcn/ui bloat early.** 40+ unused component files clutter the codebase.
8. **Cross-platform line endings.** `.gitattributes` handles this — respect it.
9. **The existing `useGoGame.ts` is the refactoring target.** It probably has inline game logic that should move to `game-engine.ts`.
10. **Check `guidelines/Guidelines.md`** — it may contain Figma Make-specific instructions that are useful context for understanding the current code.

---

*"The first commit is the first stone. Place it with intention — everything that follows builds from this position." — 碁盤ハウス*
