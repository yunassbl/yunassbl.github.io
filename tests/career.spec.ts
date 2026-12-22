import { expect, test } from '@playwright/test';
import { HomePage, companies, expectJobDetails } from './pages/home';

test.use({ reducedMotion: 'reduce' });

test('each company lists the services, responsibilities and tools for its projects', async ({
  page,
}) => {
  const home = new HomePage(page);
  await home.open('/#career');
  for (const index of companies.keys()) {
    await home.company(index).click();
    const panel = await home.panel(index);
    await expect(panel).toBeVisible();
    await expectJobDetails(panel, index);
  }
});

test('desktop selection is exclusive, unchanged by hover, and keeps the same height', async ({
  page,
}) => {
  const home = new HomePage(page);
  await home.open('/#career');
  await home.expectCompanies(0);
  const height = await home.careerHeight();
  await home.company(1).hover();
  await home.expectCompanies(0);
  for (const index of [1, 2, 2, 0]) {
    await home.company(index).click();
    await home.expectCompanies(index);
    expect(await home.careerHeight()).toBe(height);
  }
});

test('Tab and Enter or Space activate each company with visible focus', async ({ page }) => {
  const home = new HomePage(page);
  await home.open('/#career');
  await home.company(0).focus();
  await home.focusNext();
  await expect(home.company(1)).toBeFocused();
  await expect(home.company(1)).toHaveCSS('outline-style', 'solid');
  await page.keyboard.press('Enter');
  await home.expectCompanies(1);
  await home.focusNext();
  await expect(home.company(2)).toBeFocused();
  await page.keyboard.press('Space');
  await home.expectCompanies(2);
});

test('narrow layouts allow independent disclosure and recover after resizing', async ({ page }) => {
  const home = new HomePage(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await home.open('/#career');
  await home.expectCompanies(0);
  await home.company(1).click();
  await home.expectCompanies(0, 1);
  await home.company(2).click();
  await home.expectCompanies(0, 1, 2);
  await home.verifyLayout();
  for (const index of [0, 1, 2]) {
    await home.company(index).click();
  }
  await home.expectCompanies();
  await page.setViewportSize({ width: 1440, height: 900 });
  await home.expectCompanies(0);
  await home.company(2).click();
  await home.expectCompanies(2);
  await page.setViewportSize({ width: 768, height: 1024 });
  await home.company(1).click();
  await home.expectCompanies(1, 2);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expect(home.companies.and(page.locator('[aria-expanded=true]'))).toHaveCount(1);
  await home.company(0).click();
  await home.expectCompanies(0);
});
