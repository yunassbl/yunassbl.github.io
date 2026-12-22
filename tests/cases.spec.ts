import { expect, test } from '@playwright/test';
import { HomePage } from './pages/home';
import { expectReleaseTable, PortfolioPage, stories } from './pages/portfolio';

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

test('the release table fits a 320px screen and identifies each result', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  const portfolio = new PortfolioPage(page);
  await portfolio.open(stories[0].path);
  await expectReleaseTable(portfolio.main);
  const width = await portfolio.main
    .getByRole('table')
    .evaluate((el) => el.getBoundingClientRect().right);
  expect(width).toBeLessThanOrEqual(320);
  await portfolio.verifyLayout();
});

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
