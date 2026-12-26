import { expect, test } from '@playwright/test';
import { HomePage } from './pages/home';
import { expectApiTable, expectReleaseTable, PortfolioPage, stories } from './pages/portfolio';

test.use({ reducedMotion: 'reduce' });

test('five featured stories precede the short cases', async ({ page }) => {
  const home = new HomePage(page);
  await home.openCases();
  await home.verifyCaseOrder();
});

for (const [width, height] of [
  [1000, 900],
  [1280, 700],
]) {
  test(`case metrics keep each value and label intact at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const home = new HomePage(page);
    await home.open('/#cases');
    for (const [index, story] of stories.entries()) {
      await home.tabs.nth(index).click();
      await home.expectCard(index);
      const metrics = home.cards.nth(index).locator('.nums > li');
      await expect(metrics).toHaveCount(3);
      const issues = await metrics.evaluateAll((cells) => {
        const problems: string[] = [];
        for (const cell of cells) {
          const bounds = cell.getBoundingClientRect();
          const measure = (tag: 'b' | 'em') => {
            const node = cell.querySelector(tag)!;
            const range = document.createRange();
            range.selectNodeContents(node);
            const box = range.getBoundingClientRect();
            // Glyph boxes may overlap across lines. Compare their centers, not their edges.
            const centers = Array.from(range.getClientRects())
              .filter((r) => r.width && r.height)
              .map((r) => r.top + r.height / 2);
            const lineHeight = parseFloat(getComputedStyle(node).lineHeight);
            if (!centers.length || Math.max(...centers) - Math.min(...centers) > lineHeight / 2) {
              problems.push(`${node.textContent} must occupy one line`);
            }
            if (box.left < bounds.left - 1 || box.right > bounds.right + 1) {
              problems.push(`${node.textContent} exceeds its column`);
            }
            return box;
          };
          const value = measure('b');
          const label = measure('em');
          if (label.top > value.top + value.height / 2 && Math.abs(label.left - bounds.left) > 1) {
            problems.push(`${cell.querySelector('em')!.textContent} is indented on its own line`);
          }
        }
        return problems;
      });
      expect(issues, story.short).toEqual([]);
    }
  });
}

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
