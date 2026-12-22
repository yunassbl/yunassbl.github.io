import { expect, test } from '@playwright/test';
import { HomePage } from './pages/home';

test('continuous wheel rotation advances at least three steps through sections and cards', async ({
  page,
}) => {
  const home = new HomePage(page);
  await home.start();
  await home.expectScreen('intro');
  await page.mouse.move(720, 450);

  // Exercise the real browser event path. Precise gesture timing is tested in wheel.unit.ts.
  for (let i = 0; i < 30; i++) {
    await page.mouse.wheel(0, 100);
    await page.waitForTimeout(100);
  }
  // Each card after the first adds one step without increasing the scroll offset.
  await expect
    .poll(() =>
      home.tabs.evaluateAll((tabs) => {
        const card = tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true');
        return scrollY / innerHeight + card;
      }),
    )
    .toBeGreaterThanOrEqual(3);
});

test('a decelerating swipe advances just one screen', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const home = new HomePage(page);
  await home.start();
  await home.expectScreen('intro');
  // Send one burst in the page so scheduling delays between processes cannot split it.
  const handled = await page.evaluate(() =>
    [120, 100, 80, 60, 45, 30, 20, 10, 5].map((deltaY) => {
      const event = new WheelEvent('wheel', { deltaY, bubbles: true, cancelable: true });
      document.body.dispatchEvent(event);
      return event.defaultPrevented;
    }),
  );
  expect(handled).toEqual(Array(9).fill(true));
  await home.expectScreen('skills');
  await home.expectCard(0);
  await page.waitForTimeout(500);
  await home.expectScreen('skills');
  await home.expectCard(0);
});

test('reversing a wheel movement during the transition returns to the first screen', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const home = new HomePage(page);
  await home.start();
  await home.expectScreen('intro');
  await home.expectCard(0);
  await page.mouse.move(720, 450);
  // Reverse on the first moving frame. Waiting for a round trip to the test runner
  // can let the page pass the midpoint, where rounding also gives the correct target.
  const reversal = await page.evaluateHandle(() => {
    const movement = { started: false, handled: false };
    function reverse() {
      if (window.scrollY <= 0) return;
      window.removeEventListener('scroll', reverse);
      movement.started = true;
      const event = new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true });
      document.body.dispatchEvent(event);
      movement.handled = event.defaultPrevented;
    }
    window.addEventListener('scroll', reverse);
    return movement;
  });
  await page.mouse.wheel(0, 100);
  await page.waitForFunction((movement) => movement.started, reversal);
  expect(await reversal.jsonValue()).toMatchObject({ handled: true });
  await home.expectScreen('intro');
  await page.waitForTimeout(500);
  await home.expectScreen('intro');
  await home.expectCard(0);
});
