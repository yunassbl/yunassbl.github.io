import { test, expect } from '@playwright/test';
import { HomePage, screens, sections } from './pages/home';

// Recording every animation frame can stall Chromium during parallel page transitions.
// Keep the action trace, DOM snapshots and a screenshot of the failure instead.
test.use({
  trace: { mode: 'retain-on-failure', screenshots: false },
  screenshot: 'only-on-failure',
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
]) {
  test.describe(`${viewport.width}×${viewport.height} pagination`, () => {
    test.use({ viewport });

    test('one wheel notch advances one full screen, also in reverse', async ({ page }) => {
      const home = new HomePage(page);
      await home.start();
      await home.expectScreen(0);
      for (let index = 1; index < screens.length; index++) {
        await home.singleWheel(100);
        await home.expectScreen(index);
      }
      await home.singleWheel(-100);
      await home.expectScreen(screens.length - 2);
    });

    test('PageDown traverses all eleven screens and PageUp returns one', async ({ page }) => {
      const home = new HomePage(page);
      await home.start();
      for (let index = 1; index < screens.length; index++) {
        await page.keyboard.press('PageDown');
        await home.expectScreen(index);
      }
      await page.keyboard.press('PageUp');
      await home.expectScreen(screens.length - 2);
    });

    test('entries in the table of contents land on the first screen of each section', async ({
      page,
    }) => {
      const home = new HomePage(page);
      await home.start();
      await expect(home.navigation.getByRole('link')).toHaveCount(sections.length);
      for (const section of [...sections.slice(1), 'intro']) {
        await home.selectSection(section);
        await home.expectScreen(screens.indexOf(section));
      }
    });
  });
}

test('the home page keeps full-screen paging at 1280×700', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 700 });
  const home = new HomePage(page);
  await home.start();
  await expect(page.locator('html')).toHaveClass(/\bpaged\b/);
});

test('spaced wheel notches move forward and back with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const home = new HomePage(page);
  await home.start();
  await home.singleWheel(100);
  await home.expectScreen(1);
  await home.singleWheel(-100);
  await home.expectScreen(0);
});

test('short desktops use continuous scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 600 });
  const home = new HomePage(page);
  await home.start();
  await page.mouse.move(720, 300);
  await page.mouse.wheel(0, 100);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);
  await expect(home.slides.first()).toBeInViewport({ ratio: 0.5 });
  await expect(home.current).toHaveAttribute('href', '#intro');
});

test('mobile section number follows scroll and the top link goes to contact', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const home = new HomePage(page);
  await home.start();
  await expect(home.navigation).toBeHidden();
  await expect(home.mobileBar).toContainText(/01\s*\/\s*06\s*소개/);
  await home.main.getByRole('link', { name: '대표 사례 보기' }).click();
  await expect(home.mobileBar).toContainText(/02\s*\/\s*06\s*대표 사례/);
  await home.mobileBar.getByRole('link', { name: '연락처' }).click();
  await expect(home.mobileBar).toContainText(/06\s*\/\s*06\s*연락처/);
  await expect(home.main.getByRole('link', { name: 'jjjyyun@gmail.com' })).toBeInViewport();
});

test('Back restores both the visible screen and the current section', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const home = new HomePage(page);
  await home.start();
  for (const section of ['career', 'projects', 'contact']) {
    await home.selectSection(section);
    await home.expectScreen(screens.indexOf(section));
  }
  for (const section of ['projects', 'career']) {
    await page.goBack();
    await expect(page).toHaveURL('/#' + section);
    await home.expectScreen(screens.indexOf(section));
  }
});
