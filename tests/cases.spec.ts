import { test } from '@playwright/test';
import { HomePage } from './pages/home';
import { PortfolioPage, stories } from './pages/portfolio';

test.use({ reducedMotion: 'reduce' });

test('five featured stories precede the short cases', async ({ page }) => {
  const home = new HomePage(page);
  await home.start();
  await home.verifyCaseOrder();
});

for (const width of [320, 1440]) {
  test(`pen stroke diagrams line up on the home and article pages at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const portfolio = new PortfolioPage(page);
    for (const path of ['/', '/cases/pen-stroke/']) {
      await portfolio.open(path);
      await portfolio.verifyStrokeComparison();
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
