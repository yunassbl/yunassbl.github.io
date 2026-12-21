import { test } from '@playwright/test';
import { HomePage } from './pages/home';
import { PortfolioPage, stories } from './pages/portfolio';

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
