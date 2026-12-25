import { test, expect } from '@playwright/test';

test('game loads and the car drives forward', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/');
  await page.waitForFunction(() => window.game?.ready);
  const start = await page.evaluate(() => window.game.carZ);
  await page.keyboard.down('KeyW');
  await expect.poll(() => page.evaluate(() => window.game.carZ)).toBeLessThan(start - 1);
  await page.keyboard.up('KeyW');
  expect(errors).toEqual([]);
});

test('on-screen button drives the car', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => window.game?.ready);
  const start = await page.evaluate(() => window.game.carZ);
  const button = page.getByRole('button', { name: 'Drive forward' });
  await button.dispatchEvent('pointerdown', { pointerId: 1 });
  await expect.poll(() => page.evaluate(() => window.game.carZ)).toBeLessThan(start - 1);
  await button.dispatchEvent('pointerup', { pointerId: 1 });
});
