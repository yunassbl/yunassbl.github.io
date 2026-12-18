import { expect, test, type Page } from '@playwright/test';
import { HomePage } from './pages/home';

// Pace real wheel events relative to the last input, including the browser dispatch time.
async function gesture(page: Page, deltas: number[], interval: number) {
  for (const delta of deltas) {
    const start = performance.now();
    await page.mouse.wheel(0, delta);
    await page.waitForTimeout(Math.max(0, interval - (performance.now() - start)));
  }
}

const swipe = [9, 24, 48, 62, 44, 35, 31, 28, 25, 21, 18, 16, 13, 11, 9, 7, 6, 5, 4, 3, 2, 1];

test.beforeEach(async ({ page }) => {
  const home = new HomePage(page);
  await home.open('/');
  await home.expectScreen(0);
  await page.mouse.move(720, 450);
});

test('continuous wheel rotation advances at least three screens in three seconds', async ({
  page,
}) => {
  await gesture(page, Array(30).fill(100), 100);
  await expect.poll(() => page.evaluate(() => scrollY / innerHeight)).toBeGreaterThanOrEqual(3);
});

test('a second swipe can start during the first swipe’s momentum', async ({ page }) => {
  const home = new HomePage(page);
  await gesture(page, swipe, 32);
  await gesture(page, swipe, 32);
  await home.expectScreen(2);
});

test('reversing a swipe during the transition returns to the previous screen', async ({ page }) => {
  const home = new HomePage(page);
  await gesture(page, [14, 28, 50, 39, 23, 16, 9], 28);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await gesture(page, [-18, -32, -45, -29, -15, -9, -5, -2], 28);
  await home.expectScreen(0);
});

test('one swipe with irregular deceleration advances only one screen', async ({ page }) => {
  const home = new HomePage(page);
  const tail = [
    89, 97, 75, 68, 74, 54, 62, 44, 48, 36, 42, 32, 25, 34, 20, 16, 21, 13, 15, 11, 7, 11, 6, 8, 5,
    3, 4, 2, 1, 2, 1,
  ];
  await gesture(page, [18, 51, 104, ...tail], 30);
  await home.expectScreen(1);
});

test('a delayed second event during swipe acceleration stays on one screen', async ({ page }) => {
  const home = new HomePage(page);
  await gesture(page, [14], 340);
  await gesture(page, [28, 50, 39, 23, 16, 9], 28);
  await home.expectScreen(1);
});
