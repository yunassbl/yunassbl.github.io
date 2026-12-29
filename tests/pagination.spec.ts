import { test, expect } from '@playwright/test';
import { cardNames, HomePage, screens } from './pages/home';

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

    test('wheel notches move through the introduction, skills and the first two cases', async ({
      page,
    }) => {
      const home = new HomePage(page);
      await home.start();
      await home.expectScreen('intro');
      await home.singleWheel(100);
      await home.expectScreen('skills');
      for (const [delta, card] of [
        [100, 0],
        [100, 1],
        [-100, 0],
      ]) {
        await home.singleWheel(delta);
        await home.expectScreen('cases');
        await home.expectCard(card);
      }
      await home.singleWheel(-100);
      await home.expectScreen('skills');
      await home.singleWheel(-100);
      await home.expectScreen('intro');
    });

    test('PageDown and PageUp traverse all six sections and eight case cards in order', async ({
      page,
    }) => {
      const home = new HomePage(page);
      await home.start();
      await home.expectScreen('intro');
      await page.keyboard.press('PageDown');
      await home.expectScreen('skills');
      for (let i = 0; i < cardNames.length; i++) {
        await page.keyboard.press('PageDown');
        await home.expectScreen('cases');
        await home.expectCard(i);
      }
      const remaining = screens.slice(screens.indexOf('career'));
      for (const section of remaining) {
        await page.keyboard.press('PageDown');
        await home.expectScreen(section);
      }
      for (const section of remaining.slice(0, -1).reverse()) {
        await page.keyboard.press('PageUp');
        await home.expectScreen(section);
      }
      for (let i = cardNames.length - 1; i >= 0; i--) {
        await page.keyboard.press('PageUp');
        await home.expectScreen('cases');
        await home.expectCard(i);
      }
      await page.keyboard.press('PageUp');
      await home.expectScreen('skills');
      await page.keyboard.press('PageUp');
      await home.expectScreen('intro');
    });

    test('entries in the table of contents land on the first screen of each section', async ({
      page,
    }) => {
      const home = new HomePage(page);
      await home.start();
      await expect(home.navigation.getByRole('link')).toHaveCount(screens.length);
      for (const section of [...screens.slice(1), 'intro'] as const) {
        await home.selectSection(section);
        await home.expectScreen(section);
        if (section === 'cases') await home.expectCard(0);
      }
    });
  });
}

for (const [width, height] of [
  [1000, 800],
  [1000, 900],
  [1024, 768],
  [1100, 864],
  [1100, 900],
  [1200, 864],
  [1280, 700],
  [1280, 720],
  [1280, 801],
  [1366, 820],
]) {
  test(`the home page keeps full-screen paging at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const home = new HomePage(page);
    await home.start();
    await expect(page.locator('html')).toHaveClass(/\bpaged\b/);
  });

  // Linux already renders wider text. Keep its native check above without adding spacing twice.
  if (process.platform !== 'linux') {
    test(`paging accommodates wider body text at ${width}×${height}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const home = new HomePage(page);
      await home.start();
      await expect(page.locator('html')).toHaveClass(/\bpaged\b/);
      await home.main.evaluate(async (main) => {
        // Read inherited spacing before changing any parent, so nested text gets just +0.3px.
        const changes = [];
        for (const el of main.querySelectorAll<HTMLElement>('*')) {
          if (
            ![...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim())
          )
            continue;
          const style = getComputedStyle(el);
          if (parseFloat(style.fontSize) <= 18) {
            changes.push({ el, spacing: (parseFloat(style.letterSpacing) || 0) + 0.3 });
          }
        }
        for (const { el, spacing } of changes) el.style.letterSpacing = spacing + 'px';
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      await expect(page.locator('html')).toHaveClass(/\bpaged\b/);
      // The last tab can extend into the arrow controls without changing the section height.
      const tabs = home.cases.getByRole('tablist');
      expect(await tabs.evaluate((bar) => bar.scrollWidth - bar.clientWidth)).toBeLessThanOrEqual(
        0,
      );
    });
  }
}

test.describe('section alignment at the end of a scroll', () => {
  test.use({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });

  test('an interrupted PageUp keeps the last case as its destination in Chromium', async ({
    page,
    browserName,
  }) => {
    const home = new HomePage(page);
    await home.open('/#career');
    await home.expectScreen('career');
    // Complete the interruption in one task, independent of frame timing on the test runner.
    const offsets = await page.evaluate(() => {
      document.documentElement.style.scrollSnapType = 'none';
      const target = document.getElementById('cases')!;
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageUp', cancelable: true }));
      window.scrollBy({ top: 476, behavior: 'instant' });
      const before = target.getBoundingClientRect().top;
      document.dispatchEvent(new Event('scrollend', { bubbles: true }));
      return [before, target.getBoundingClientRect().top];
    });
    expect(offsets).toEqual([-476, browserName === 'chromium' ? 0 : -476]);
    if (browserName === 'chromium') await home.expectScreen('cases');
    await home.expectCard(cardNames.length - 1);
  });

  test('manual scrolling respects aligned sections and an expired destination', async ({
    page,
    browserName,
  }) => {
    await page.clock.install();
    const home = new HomePage(page);
    await home.start();
    await home.expectScreen('intro');
    const aligned = await page.evaluate(() => {
      document.documentElement.style.scrollSnapType = 'none';
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', cancelable: true }));
      const career = document.getElementById('career')!;
      return [0, 1].map((offset) => {
        window.scrollTo({ top: career.offsetTop + offset, behavior: 'instant' });
        document.dispatchEvent(new Event('scrollend', { bubbles: true }));
        return career.getBoundingClientRect().top;
      });
    });
    expect(aligned).toEqual([0, -1]);
    await page.clock.fastForward(1501);
    const top = await page.evaluate(() => {
      const career = document.getElementById('career')!;
      window.scrollTo({ top: career.offsetTop - 244, behavior: 'instant' });
      document.dispatchEvent(new Event('scrollend', { bubbles: true }));
      return career.getBoundingClientRect().top;
    });
    expect(top).toBe(browserName === 'chromium' ? 0 : 244);
  });

  test('the page stays in place behind a dialog and in continuous layouts', async ({ page }) => {
    const home = new HomePage(page);
    await home.openCases();
    await page.getByRole('tabpanel').getByRole('link').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    const interrupt = () =>
      page.evaluate(() => {
        document.documentElement.style.scrollSnapType = 'none';
        const start = scrollY;
        window.scrollBy({ top: 120, behavior: 'instant' });
        document.dispatchEvent(new Event('scrollend', { bubbles: true }));
        return scrollY - start;
      });
    expect(await interrupt()).toBe(120);
    await page.getByRole('button', { name: '닫기' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.setViewportSize({ width: 1280, height: 600 });
    await expect(page.locator('html')).not.toHaveClass(/\bpaged\b/);
    expect(await interrupt()).toBe(120);
  });
});

test('spaced wheel notches visit every case between the introduction and career in both directions', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const home = new HomePage(page);
  await home.start();
  await home.singleWheel(100);
  await home.expectScreen('skills');
  for (let i = 0; i < cardNames.length; i++) {
    await home.singleWheel(100);
    await home.expectScreen('cases');
    await home.expectCard(i);
  }
  await home.singleWheel(100);
  await home.expectScreen('career');
  for (let i = cardNames.length - 1; i >= 0; i--) {
    await home.singleWheel(-100);
    await home.expectScreen('cases');
    await home.expectCard(i);
  }
  await home.singleWheel(-100);
  await home.expectScreen('skills');
  await home.singleWheel(-100);
  await home.expectScreen('intro');
});

test('entering the cases from a career link starts at the last card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const home = new HomePage(page);
  await home.open('/#career');
  await home.expectScreen('career');
  await home.singleWheel(-100);
  await home.expectScreen('cases');
  await home.expectCard(cardNames.length - 1);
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
  await home.main.locator('#skills').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(home.mobileBar).toContainText(/02\s*\/\s*06\s*핵심 역량/);
  await home.main.locator('#intro').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(home.mobileBar).toContainText(/01\s*\/\s*06\s*소개/);
  await home.main.getByRole('link', { name: '대표 사례 보기' }).click();
  await expect(home.mobileBar).toContainText(/03\s*\/\s*06\s*대표 사례/);
  await home.main.locator('#career').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
  await expect(home.mobileBar).toContainText(/04\s*\/\s*06\s*경력/);
  await home.mobileBar.getByRole('link', { name: '연락처' }).click();
  await expect(home.mobileBar).toContainText(/06\s*\/\s*06\s*연락처/);
  await expect(home.main.getByRole('link', { name: 'jjjyyun@gmail.com' })).toBeInViewport();
});

test('Back restores both the visible screen and the current section', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const home = new HomePage(page);
  await home.start();
  for (const section of ['skills', 'career', 'projects', 'contact'] as const) {
    await home.selectSection(section);
    await home.expectScreen(section);
  }
  for (const section of ['projects', 'career', 'skills'] as const) {
    await page.goBack();
    await expect(page).toHaveURL('/#' + section);
    await home.expectScreen(section);
  }
});
