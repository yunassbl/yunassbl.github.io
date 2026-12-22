import { expect, test } from '@playwright/test';
import { PortfolioPage, routes, stories } from './pages/portfolio';

for (const path of routes) {
  test(`${path} has local, usable preview metadata`, async ({ page }) => {
    const portfolio = new PortfolioPage(page);
    await portfolio.open(path);
    await portfolio.verifyPreview();
    if (path === '/') {
      const title = '김정연 | QA Engineer';
      await expect(page).toHaveTitle(title);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', title);
    }
    if (path === '/cases/sales-stats/') {
      const lead = portfolio.main.locator('.lead');
      await expect(lead).toHaveText(/청구액이 두 배.*테스트 데이터 문제/);
      const description = await lead.innerText();
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        description,
      );
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
        'content',
        description,
      );
    }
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
  await portfolio.open(stories[0].path);
  for (const story of stories) {
    await portfolio.verifyStory(story);
    await portfolio.followNext();
  }
  await portfolio.verifyStory(stories[0]);
  await page.getByRole('link', { name: '메인으로' }).click();
  await expect(page).toHaveURL('/#cases');
  await expect(
    portfolio.main.getByRole('tab', { name: stories[0].short, selected: true }),
  ).toBeInViewport();
  await expect(portfolio.main.getByRole('tabpanel').locator('.sit')).toBeInViewport();
});

test('the story menu lands on the selected article', async ({ page }) => {
  const portfolio = new PortfolioPage(page);
  await portfolio.open(stories[0].path);
  const links = portfolio.navigation.getByRole('link');
  expect(
    await links.evaluateAll((items) => items.map((link) => link.getAttribute('href'))),
  ).toEqual(stories.map((story) => story.path));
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

test('main navigation and headings show section names without numbering', async ({ page }) => {
  const home = new PortfolioPage(page);
  await home.open('/');
  const names = ['소개', '대표 사례', '경력', '일하는 방식', '개인 프로젝트', '연락처'];
  await expect(home.navigation.getByRole('link')).toHaveText(names);
  await expect(home.main.getByRole('heading', { level: 2 })).toHaveText(names.slice(1));
  await expect(home.main.locator('section .in > .no')).toHaveCount(0);
});

test('home has the right destinations for every story and contact action', async ({ page }) => {
  const portfolio = new PortfolioPage(page);
  await portfolio.open('/');
  const intro = portfolio.main.locator('#intro').getByRole('link');
  await expect(intro).toHaveText(['대표 사례 보기', '경력기술서']);
  await expect(intro.nth(0)).toHaveAttribute('href', '#cases');
  await expect(intro.nth(1)).toHaveAttribute('href', '/resume/');
  for (const { path, heading } of stories) {
    const link = portfolio.main.getByRole('link', {
      name: new RegExp(heading),
      includeHidden: true,
    });
    await expect(link).toHaveAttribute('href', path);
  }
  await expect(portfolio.main.locator('#projects').getByRole('heading', { level: 3 })).toHaveText([
    '그냥 챙겨요 출시 준비 중',
    'Just Admin',
    'Just Portfolio',
  ]);
  const app = portfolio.main.locator('#projects .app');
  await expect(app).not.toContainText('264개');
  await expect(app.locator('p')).toHaveCount(1);
  await expect(app.locator('p')).toHaveText(/^복약 알림과 기록 앱입니다/);
  const contact = portfolio.main.locator('#contact');
  await expect(contact.locator('.in')).toHaveCSS('text-align', 'center');
  const buttons = contact.locator('.pills a');
  await expect(buttons).toHaveText(['GitHub', '경력기술서', '이 사이트의 코드와 테스트']);
  expect(
    await buttons.evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
  ).toEqual([
    'https://github.com/yunassbl',
    '/resume/',
    'https://github.com/yunassbl/yunassbl.github.io',
  ]);
  await expect(contact.locator('.copy')).toHaveText('© 2026 김정연');
  await expect(contact.locator('footer.run')).toContainText('이 사이트의 최근 테스트');
  await expect(contact.getByRole('link', { name: 'jjjyyun@gmail.com' })).toHaveAttribute(
    'href',
    'mailto:jjjyyun@gmail.com',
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
