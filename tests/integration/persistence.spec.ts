import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('[data-cell]');
});

test('game state persists across page reload', async ({ page }) => {
  const cells = page.locator('[data-cell]');
  // Place a stone
  await cells.nth(40).click();
  await expect(page.locator('text=White\'s turn')).toBeVisible();

  // Reload
  await page.reload();
  await page.waitForSelector('[data-cell]');

  // Should still be White's turn (stone was saved)
  await expect(page.locator('text=White\'s turn')).toBeVisible();
});

test('move history persists across reload', async ({ page }) => {
  const cells = page.locator('[data-cell]');
  // Play 4 moves
  await cells.nth(0).click();  // Black
  await cells.nth(1).click();  // White
  await cells.nth(2).click();  // Black
  await cells.nth(10).click(); // White

  await page.reload();
  await page.waitForSelector('[data-cell]');

  // Move counter should reflect 4 moves played
  await expect(page.locator('text=Move 5')).toBeVisible();
});

test('new game clears persisted state', async ({ page }) => {
  const cells = page.locator('[data-cell]');
  // Place a stone
  await cells.nth(40).click();

  // New game
  await page.click('button:has-text("New Game")');
  await page.click('button:has-text("Confirm")');

  // Reload
  await page.reload();
  await page.waitForSelector('[data-cell]');

  // Should start fresh
  await expect(page.locator('text=Move 1')).toBeVisible();
  await expect(page.locator('text=Black\'s turn')).toBeVisible();
});

test('works in private browsing mode (localStorage unavailable)', async ({ page, context }) => {
  // Simulate localStorage failure by overriding setItem
  await page.evaluate(() => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function() {
      throw new DOMException('QuotaExceededError');
    };
  });

  const cells = page.locator('[data-cell]');
  // Should still work — stone placement without persistence
  await cells.nth(40).click();
  await expect(page.locator('text=White\'s turn')).toBeVisible();
});
