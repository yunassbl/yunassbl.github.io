import { expect, test } from '@playwright/test';
import { HomePage } from './pages/home';
import { expectApiTable, expectReleaseTable, PortfolioPage, stories } from './pages/portfolio';

test.use({ reducedMotion: 'reduce' });

test('five featured stories precede the short cases', async ({ page }) => {
  const home = new HomePage(page);
  await home.openCases();
  await home.verifyCaseOrder();
});

for (const width of [320, 1440]) {
  test(`pen stroke diagrams line up on the home and article pages at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    const home = new HomePage(page);
    await home.open('/#cases');
    if (width >= 1000) await home.cases.getByRole('tab', { name: '차트 필기' }).click();
    await home.verifyStrokeComparison();
    const portfolio = new PortfolioPage(page);
    await portfolio.open('/cases/pen-stroke/');
    await portfolio.verifyStrokeComparison();
  });
}

test('release and API tables identify every result and fit a 320px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  const portfolio = new PortfolioPage(page);
  await portfolio.open(stories[0].path);
  await expectReleaseTable(portfolio.main);
  await expectApiTable(portfolio.main);
  for (const table of await portfolio.main.getByRole('table').all()) {
    expect(await table.evaluate((el) => el.getBoundingClientRect().right)).toBeLessThanOrEqual(320);
  }
  await portfolio.verifyLayout();
});

for (const [width, height] of [
  [1440, 900],
  [1280, 700],
  [375, 812],
]) {
  test(`each situation uses the same typography as the supporting details at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    const home = new HomePage(page);
    await home.open('/#cases');
    for (const index of stories.keys()) {
      if (width >= 1000) await home.tabs.nth(index).click();
      const card = home.cards.nth(index);
      await expect(card.locator('.sit')).toBeVisible();
      const [situation, ...details] = await card.locator('.sit, .story dd').evaluateAll((nodes) =>
        nodes.map((node) => {
          const { fontSize, lineHeight, fontFamily, fontWeight } = getComputedStyle(node);
          return { fontSize, lineHeight, fontFamily, fontWeight };
        }),
      );
      expect(situation.fontSize).toBe('16px');
      expect(parseFloat(situation.lineHeight)).toBeCloseTo(16 * 1.7);
      expect(details).toEqual([situation, situation, situation]);
    }
  });
}

for (const story of stories) {
  test(`${story.path} labels the code source and scrolls each sample by keyboard at 320px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 812 });
    const portfolio = new PortfolioPage(page);
    await portfolio.open(story.path);
    await portfolio.verifyCodeSamples(story);
  });
}
