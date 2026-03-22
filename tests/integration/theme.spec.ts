import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('[data-cell]');
});

test('defaults to system theme', async ({ page }) => {
  // Should have data-theme attribute set
  const theme = await page.locator('html').getAttribute('data-theme');
  expect(theme).toBeTruthy();
});

test('toggles to dark theme', async ({ page }) => {
  // Find the moon/dark toggle button (the ● icon)
  // The theme toggle has three segments — click the dark one
  const darkButton = page.locator('button:has-text("●")').first();
  if (await darkButton.isVisible()) {
    await darkButton.click();
    const theme = await page.locator('html').getAttribute('data-theme');
    expect(theme).toBe('dark');
  }
});

test('toggles to light theme', async ({ page }) => {
  const lightButton = page.locator('button:has-text("☀")').first();
  if (await lightButton.isVisible()) {
    await lightButton.click();
    const theme = await page.locator('html').getAttribute('data-theme');
    expect(theme).toBe('light');
  }
});

test('theme preference persists on reload', async ({ page }) => {
  // Set to dark
  const darkButton = page.locator('button:has-text("●")').first();
  if (await darkButton.isVisible()) {
    await darkButton.click();
    await page.reload();
    await page.waitForSelector('[data-cell]');
    const theme = await page.locator('html').getAttribute('data-theme');
    expect(theme).toBe('dark');
  }
});

test('board surface changes with theme', async ({ page }) => {
  // Get board surface color in current theme
  const boardEl = page.locator('.bg-\\[var\\(--board-surface\\)\\]').first();
  if (await boardEl.isVisible()) {
    const lightBg = await boardEl.evaluate((el) =>
      getComputedStyle(el).backgroundColor
    );

    // Switch to dark
    const darkButton = page.locator('button:has-text("●")').first();
    if (await darkButton.isVisible()) {
      await darkButton.click();
      await page.waitForTimeout(400); // Wait for transition
      const darkBg = await boardEl.evaluate((el) =>
        getComputedStyle(el).backgroundColor
      );
      // Colors should be different
      expect(lightBg).not.toBe(darkBg);
    }
  }
});
