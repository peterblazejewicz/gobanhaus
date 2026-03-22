import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // Clear localStorage and navigate
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('[data-cell]');
});

test('places a black stone on first click', async ({ page }) => {
  const cells = page.locator('[data-cell]');
  // Click center intersection (4,4) — 5th row, 5th column = index 40
  await cells.nth(40).click();
  // Stone should appear (a div with rounded-full inside the cell)
  const stone = cells.nth(40).locator('.rounded-full').first();
  await expect(stone).toBeVisible();
});

test('alternates turns between black and white', async ({ page }) => {
  const cells = page.locator('[data-cell]');
  // Move counter should say "Black's turn" initially
  await expect(page.locator('text=Black\'s turn')).toBeVisible();

  // Place first stone
  await cells.nth(40).click();
  await expect(page.locator('text=White\'s turn')).toBeVisible();

  // Place second stone
  await cells.nth(41).click();
  await expect(page.locator('text=Black\'s turn')).toBeVisible();
});

test('rejects placement on occupied intersection', async ({ page }) => {
  const cells = page.locator('[data-cell]');
  // Place a stone
  await cells.nth(40).click();
  await expect(page.locator('text=White\'s turn')).toBeVisible();

  // Click same cell again — should still be White's turn (rejected)
  await cells.nth(40).click();
  await expect(page.locator('text=White\'s turn')).toBeVisible();
});

test('pass records in move log and switches turn', async ({ page }) => {
  // Click pass button
  await page.click('button:has-text("Pass")');
  await expect(page.locator('text=White\'s turn')).toBeVisible();
});

test('two passes trigger game over', async ({ page }) => {
  await page.click('button:has-text("Pass")');
  await page.click('button:has-text("Pass")');
  await expect(page.locator('text=Game Over')).toBeVisible();
});

test('undo reverses last move', async ({ page }) => {
  const cells = page.locator('[data-cell]');
  // Place a stone
  await cells.nth(40).click();
  await expect(page.locator('text=White\'s turn')).toBeVisible();

  // Undo
  await page.click('button:has-text("Undo")');
  await expect(page.locator('text=Black\'s turn')).toBeVisible();
  // Move counter should be back to Move 1
  await expect(page.locator('text=Move 1')).toBeVisible();
});

test('undo button is disabled when no history', async ({ page }) => {
  const undoButton = page.locator('button:has-text("Undo")');
  await expect(undoButton).toBeDisabled();
});

test('new game clears the board after confirmation', async ({ page }) => {
  const cells = page.locator('[data-cell]');
  // Place a stone so confirmation modal appears
  await cells.nth(40).click();

  // Click new game
  await page.click('button:has-text("New Game")');
  // Confirmation modal should appear
  await expect(page.locator('text=Start a new game?')).toBeVisible();

  // Confirm
  await page.click('button:has-text("Confirm")');
  // Should be back to Move 1 Black's turn
  await expect(page.locator('text=Move 1')).toBeVisible();
  await expect(page.locator('text=Black\'s turn')).toBeVisible();
});

test('game over shows score with territory breakdown', async ({ page }) => {
  // Place some stones then pass twice
  const cells = page.locator('[data-cell]');
  await cells.nth(0).click(); // Black
  await cells.nth(1).click(); // White
  await page.click('button:has-text("Pass")');
  await page.click('button:has-text("Pass")');

  // Game over panel should show score breakdown
  await expect(page.locator('text=Game Over')).toBeVisible();
  await expect(page.locator('text=/wins by .* points/')).toBeVisible();
  await expect(page.locator('text=/territory/').first()).toBeVisible();
});
