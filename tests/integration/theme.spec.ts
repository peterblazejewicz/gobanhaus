import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('[data-cell]');
});

test('defaults to system theme', async ({ page }) => {
  const theme = await page.locator('html').getAttribute('data-theme');
  expect(theme).toBeTruthy();
});

test('toggles to dark theme', async ({ page }) => {
  const darkButton = page.locator('button[title="Dark theme"]').first();
  await expect(darkButton).toBeVisible();
  await darkButton.click();
  const theme = await page.locator('html').getAttribute('data-theme');
  expect(theme).toBe('dark');
});

test('toggles to light theme', async ({ page }) => {
  const lightButton = page.locator('button[title="Light theme"]').first();
  await expect(lightButton).toBeVisible();
  await lightButton.click();
  const theme = await page.locator('html').getAttribute('data-theme');
  expect(theme).toBe('light');
});

test('theme preference persists on reload', async ({ page }) => {
  const darkButton = page.locator('button[title="Dark theme"]').first();
  await expect(darkButton).toBeVisible();
  await darkButton.click();
  await page.reload();
  await page.waitForSelector('[data-cell]');
  const theme = await page.locator('html').getAttribute('data-theme');
  expect(theme).toBe('dark');
});

test('board surface changes with theme', async ({ page }) => {
  const boardEl = page.locator('.bg-\\[var\\(--board-surface\\)\\]').first();
  await expect(boardEl).toBeVisible();

  const lightBg = await boardEl.evaluate((el) =>
    getComputedStyle(el).backgroundColor
  );

  const darkButton = page.locator('button[title="Dark theme"]').first();
  await expect(darkButton).toBeVisible();
  await darkButton.click();
  await page.waitForTimeout(400);

  const darkBg = await boardEl.evaluate((el) =>
    getComputedStyle(el).backgroundColor
  );
  expect(lightBg).not.toBe(darkBg);
});
