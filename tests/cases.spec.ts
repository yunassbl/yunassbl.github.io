import { expect, test } from '@playwright/test';
import { HomePage } from './pages/home';
import {
  accent,
  expectApiTable,
  expectFilterTables,
  expectReleaseTable,
  expectSalesTable,
  PortfolioPage,
  stories,
} from './pages/portfolio';

test.use({ reducedMotion: 'reduce' });

test('seven featured stories precede the short cases', async ({ page }) => {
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
    if (width >= 1000) await home.cases.getByRole('tab', { name: '펜차트' }).click();
    await home.verifyStrokeComparison();
    const portfolio = new PortfolioPage(page);
    await portfolio.open('/cases/pen-stroke/');
    await portfolio.verifyStrokeComparison();
  });
}

test('pen chart separates the causes and fixes for handwriting and zoom', async ({ page }) => {
  const portfolio = new PortfolioPage(page);
  await portfolio.open('/cases/pen-stroke/');
  const article = portfolio.main;
  await expect(article.locator('h2, h3')).toHaveText([
    '상황',
    '문제 1. 빠르게 쓰면 점으로 바뀌던 획',
    '원인',
    '한 일',
    '문제 2. 확대하면 엉뚱한 곳으로 가던 화면',
    '원인',
    '한 일',
    '확인',
    '결과',
  ]);
  await expect(article.getByRole('heading', { level: 3 })).toHaveText([
    '원인',
    '한 일',
    '원인',
    '한 일',
  ]);
  await expect(
    article.getByText(
      '다른 펜차트를 혼자 개발하셨던 팀장님께 이 부분을 어떻게 처리했는지 여쭤봤습니다.',
    ),
  ).toBeVisible();
  await expect(
    article.getByText(/필기, 화면 이동, 확대와 축소를 iOS와 Android 실기기/),
  ).toBeVisible();
  await expect(
    article.getByText(
      /CS팀에 앱 배포 내용을 안내.*펜차트 필기나 확대 관련 문의.*별다른 문제는 들어오지/,
    ),
  ).toBeVisible();
});

for (const path of ['/cases/filter-api/', '/cases/sales-stats/']) {
  test(`${path} keeps product menu names out of the tables and surrounding copy`, async ({
    page,
  }) => {
    const portfolio = new PortfolioPage(page);
    await portfolio.open(path);
    // Check the entire document, including prose outside the numbered rows.
    await expect(page.locator('html')).not.toContainText(
      /수술\s*간호|피부\s*관리|소개자\s*별|국가\s*[·ㆍ]\s*지역\s*별/,
    );
  });
}

for (const [path, verify] of [
  ['/cases/filter-api/', expectFilterTables],
  ['/cases/sales-stats/', expectSalesTable],
  ['/cases/api-guard/', expectApiTable],
  ['/cases/release-check/', expectReleaseTable],
] as const) {
  test(`${path} lists each result and fits its tables on a 320px screen`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 812 });
    const portfolio = new PortfolioPage(page);
    await portfolio.open(path);
    await verify(portfolio.main);
    for (const table of await portfolio.main.getByRole('table').all()) {
      const { left, right } = await table.evaluate((el) => el.getBoundingClientRect().toJSON());
      expect(left).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(320);
    }
    for (const title of await portfolio.main.getByRole('heading', { level: 2 }).all()) {
      await expect(title).toHaveCSS('color', accent);
      await expect(title).toHaveCSS('border-top-width', '1px');
    }
    if (path === '/cases/filter-api/') {
      const counts = portfolio.main.getByRole('table').first();
      const labels = counts.locator('tbody th');
      const wrapped = await labels.evaluateAll((cells) =>
        cells
          .filter((cell) => {
            const range = document.createRange();
            range.selectNodeContents(cell);
            return range.getClientRects().length > 1;
          })
          .map((cell) => cell.textContent),
      );
      expect(wrapped).toEqual([]);
      const numbers = counts.locator('td');
      const misaligned = await numbers.evaluateAll((cells) =>
        cells
          .filter((cell) => {
            const style = getComputedStyle(cell);
            return style.whiteSpace !== 'nowrap' || style.textAlign !== 'right';
          })
          .map((cell) => cell.outerHTML),
      );
      expect(misaligned).toEqual([]);
    }
    await portfolio.verifyLayout();
  });
}

test('sales statistics distinguish the billed amount from revenue after a discount', async ({
  page,
}) => {
  const portfolio = new PortfolioPage(page);
  await portfolio.open(stories[1].path);
  const article = portfolio.main;
  await expect(
    article.getByText(/결제 내역이 없는 날짜.*멤버십 결제.*서버마다 같은 금액.*AI.*MCP.*수납 내역/),
  ).toBeVisible();
  await expect(
    article.getByText(/같은 결제가 화면마다 다른 매출.*100만 원짜리 시술.*10만 원 할인.*90만 원/),
  ).toBeVisible();
  const example = article.locator('.pairs').filter({ hasText: '나와야 하는 값' });
  await expect(example).toBeVisible();
  await expect(example.locator('li span:first-child')).toHaveText([
    '항목',
    '청구액',
    '할인액',
    '매출액',
    '수납액',
  ]);
  await expect(example.locator('li span:last-child')).toHaveText([
    '나와야 하는 값',
    '100만 원',
    '10만 원',
    '90만 원, 청구액에서 할인액을 뺀 값',
    '90만 원',
  ]);
  await expect(
    article.getByText(
      /매출액을 100만 원으로.*백엔드 개발자.*청구액만 가져오는 예전 계산식.*4~5곳.*수정을 요청.*정기 배포 전.*모두 고쳐/,
    ),
  ).toBeVisible();
  await expect(
    article.getByText(/수정된 뒤 다시 돌려 스테이징과 운영 서버에서 58개가 모두 통과/),
  ).toBeVisible();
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

for (const story of stories.filter(({ blocks }) => blocks > 0)) {
  test(`${story.path} labels the code source and scrolls each sample by keyboard at 320px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 812 });
    const portfolio = new PortfolioPage(page);
    await portfolio.open(story.path);
    await portfolio.verifyCodeSamples(story);
  });
}
