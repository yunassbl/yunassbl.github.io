import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { companies, HomePage, screens } from './pages/home';
import { PortfolioPage, routes, stories } from './pages/portfolio';

for (const path of routes) {
  test(`${path} has no serious or critical axe violations`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await new PortfolioPage(page).open(path);
    const { violations } = await new AxeBuilder({ page }).analyze();
    const failures = violations
      .filter(({ impact }) => impact === 'critical' || impact === 'serious')
      .map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
    expect(failures).toEqual([]);
  });
}

test('reduced motion disables smooth scrolling and reveal animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const home = new HomePage(page);
  await home.start();
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
  await home.selectSection('career');
  await home.expectScreen(screens.indexOf('career'));
  await home.company(1).click();
  await home.expectCompanies(1);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('the skip link and main call to action work with keyboard alone', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const home = new HomePage(page);
  await home.start();
  await home.focusNext();
  const skip = page.getByRole('link', { name: '본문으로 건너뛰기' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await home.focusNext();
  const storiesLink = home.main.getByRole('link', { name: '대표 사례 보기' });
  await expect(storiesLink).toBeFocused();
  await expect(storiesLink).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await home.expectScreen(1);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const width of [375, 1440]) {
    test(`all home sections and company details remain readable at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const home = new HomePage(page);
      await home.start();
      for (const slide of await home.slides.all()) {
        await expect(slide).toBeVisible();
        await expect(slide.locator('.in > *').first()).toHaveCSS('opacity', '1');
      }
      for (const { work } of companies) {
        await expect(home.career.getByText(work, { exact: false })).toBeVisible();
      }
      await home.verifyLayout();
    });
  }

  test('stories include the body and links in the initial HTML', async ({ page }) => {
    const portfolio = new PortfolioPage(page);
    for (const story of stories) {
      await portfolio.open(story.path);
      await portfolio.verifyStory(story);
    }
  });
});
