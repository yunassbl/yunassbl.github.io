import { expect, test } from '@playwright/test';
import { PortfolioPage, routes, stories } from './pages/portfolio';

for (const path of routes) {
  test(`${path} has local, usable preview metadata`, async ({ page }) => {
    const portfolio = new PortfolioPage(page);
    await portfolio.open(path);
    await portfolio.verifyPreview();
  });
}

test('all internal links and fragments resolve, including cross-page links', async ({ page }) => {
  const portfolio = new PortfolioPage(page);
  const ids = new Map<string, string[]>();
  const links = [];
  for (const path of routes) {
    await portfolio.open(path);
    const inventory = await portfolio.linkInventory();
    expect(new Set(inventory.ids).size, `Duplicate IDs on ${path}`).toBe(inventory.ids.length);
    ids.set(path, inventory.ids);
    links.push(...inventory.local.map((link) => ({ ...link, from: path })));
  }
  expect(links.length).toBeGreaterThan(0);
  // Include non-HTML destinations such as the locally generated test report.
  for (const path of new Set(links.map((link) => link.path))) {
    const response = await page.request.get(path);
    expect(response.status(), path).toBe(200);
  }
  const fragments = links.filter((link) => link.fragment);
  expect(fragments.length).toBeGreaterThan(0);
  for (const { from, path, fragment } of fragments) {
    expect(ids.get(path), `${from} → ${path}#${fragment}`).toContain(fragment);
  }
});

test('the next link visits all five stories and returns to the first', async ({ page }) => {
  const portfolio = new PortfolioPage(page);
  await portfolio.open('/');
  await portfolio.main.locator(`a[href="${stories[0].path}"]`).click();
  for (const story of stories) {
    await portfolio.verifyStory(story);
    await portfolio.followNext();
  }
  await portfolio.verifyStory(stories[0]);
  await page.getByRole('link', { name: '메인으로' }).click();
  await expect(page).toHaveURL('/#cases');
  await expect(portfolio.main.getByRole('heading', { name: stories[0].heading })).toBeInViewport();
});

test('the story menu lands on the selected article', async ({ page }) => {
  const portfolio = new PortfolioPage(page);
  await portfolio.open(stories[0].path);
  for (const story of [...stories.slice(1), stories[0]]) {
    await portfolio.navigation.getByRole('link', { name: new RegExp(story.heading) }).click();
    await portfolio.verifyStory(story);
  }
});

test('unknown paths have status 404 and a working way home', async ({ page }) => {
  const response = await page.goto('/no-such-story/example/');
  expect(response?.status()).toBe(404);
  await page.locator('main a[href="/"]').click();
  await expect(page).toHaveURL('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('김정연');
});

for (const width of [320, 375, 768, 1440]) {
  test(`no horizontal overflow or clipped copy at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const portfolio = new PortfolioPage(page);
    for (const path of routes) {
      await portfolio.open(path);
      await portfolio.verifyLayout();
    }
  });
}

test('home has the right destinations for every story and contact action', async ({ page }) => {
  const portfolio = new PortfolioPage(page);
  await portfolio.open('/');
  for (const { path, heading } of stories) {
    const link = portfolio.main.getByRole('link', { name: new RegExp(heading) });
    await expect(link).toHaveAttribute('href', path);
  }
  const contact = portfolio.main.locator('#contact');
  await expect(contact.getByRole('link', { name: 'jjjyyun@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:jjjyyun@gmail.com',
  );
  await expect(contact.getByRole('link', { name: 'GitHub' })).toHaveAttribute(
    'href',
    'https://github.com/yunassbl',
  );
});

test('pages load local assets without script or network errors', async ({ page, baseURL }) => {
  const failures: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('requestfailed', (request) => failures.push(request.url()));
  page.on('response', (response) => {
    const asset = new URL(response.url());
    if (asset.origin !== baseURL || response.status() >= 400) {
      failures.push(`${response.status()} ${asset}`);
    }
  });
  const portfolio = new PortfolioPage(page);
  for (const path of routes) {
    await portfolio.open(path);
  }
  expect(failures).toEqual([]);
});
