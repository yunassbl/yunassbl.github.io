import { expect, test } from '@playwright/test';
import { HomePage } from './pages/home';

test('continuous wheel rotation advances at least three screens', async ({ page }) => {
  const home = new HomePage(page);
  await home.start();
  await home.expectScreen(0);
  await page.mouse.move(720, 450);

  // Exercise the real browser event path. Precise gesture timing is tested in wheel.unit.ts.
  for (let i = 0; i < 30; i++) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(100);
  }
  await expect.poll(() => page.evaluate(() => scrollY / innerHeight)).toBeGreaterThanOrEqual(3);
});
