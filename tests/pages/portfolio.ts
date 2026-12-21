import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

// The public navigation contract is independent of the site's content arrays.
const testExample =
  '이 페이지의 코드는 회사 테스트 코드가 아니라, 같은 방식을 보여주려고 새로 쓴 예시입니다.';
const appExample = '회사 앱의 소스가 아니라, 고친 방식을 보여주려고 새로 쓴 예시입니다.';

export const stories = [
  {
    path: '/cases/filter-api/',
    short: '검색 필터',
    facts: ['14개', '445개', '111개'],
    heading: '화면과 API를 함께 대조한 검색 필터 검증',
    sections: [
      '상황',
      '기준이 되는 데이터',
      '조건별 비교',
      '없어진 값으로 저장한 필터',
      '찾은 것',
      'API로 따로 확인한 것',
    ],
    blocks: 4,
    attribution: testExample,
    notesAfter: [1],
  },
  {
    path: '/cases/sales-stats/',
    short: '매출 통계',
    facts: ['58개', '2배', '4가지'],
    heading: '매출 통계를 수납 내역으로 다시 계산한 검증',
    sections: ['상황', '기준 정하기', '대조한 방법', '실패 원인 나누기', '결과'],
    blocks: 3,
    attribution: testExample,
    notesAfter: [1],
  },
  {
    path: '/cases/pen-stroke/',
    short: '차트 필기',
    facts: ['2가지', '직접 수정', 'iOS · Android'],
    heading: '빠르게 쓰면 획이 점으로 바뀌던 필기',
    sections: ['상황', '원인', '한 일', '확대하면 엉뚱한 곳으로 가던 문제', '확인', '결과'],
    blocks: 2,
    attribution: appExample,
    notesAfter: [1, 2],
  },
  {
    path: '/cases/one-suite/',
    short: '자동화 구조',
    facts: ['32개 × 3', '49 → 156개', '4곳'],
    heading: '서버마다 따로 짜던 테스트를 하나로 합친 자동화 구조',
    sections: ['처음 구조', '한계', '다시 설계', '서버마다 다른 부분 맞추기', '결과'],
    blocks: 2,
    attribution: testExample,
    notesAfter: [2],
  },
  {
    path: '/cases/camera-state/',
    short: '카메라',
    facts: ['3단계', '직접 수정', '병원 확인'],
    heading: '다시 열리지 않던 카메라',
    sections: ['배경', '문제', '원인', '직접 수정하겠다고 제안', '수정', '확인과 배포', '결과'],
    blocks: 1,
    attribution: appExample,
    notesAfter: [1],
  },
];

export const routes = ['/', ...stories.map(({ path }) => path), '/resume/', '/404.html'];

export async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const failures = violations
    .filter(({ impact }) => impact === 'critical' || impact === 'serious')
    .map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }));
  expect(failures).toEqual([]);
}

export class PortfolioPage {
  constructor(readonly page: Page) {}

  get main() {
    return this.page.getByRole('main');
  }
  get navigation() {
    return this.page.getByRole('navigation');
  }
  get current() {
    return this.navigation.locator('a[aria-current]');
  }
  get heading() {
    return this.main.getByRole('heading', { level: 1 });
  }

  async focusNext() {
    // On macOS, WebKit uses Option+Tab to include links and buttons in the tab order.
    const webkit = this.page.context().browser()?.browserType().name() === 'webkit';
    const key = process.platform === 'darwin' && webkit ? 'Alt+Tab' : 'Tab';
    await this.page.keyboard.press(key);
  }

  async open(path: string) {
    const response = await this.page.goto(path);
    expect(response?.status(), path).toBe(200);
    await this.page.evaluate(async () => {
      await document.fonts.ready;
    });
    await expect(this.heading).toBeVisible();
  }

  async verifyPreview() {
    await expect(this.page).toHaveTitle(/\S/);
    await expect(this.page.locator('meta[name=description]')).toHaveAttribute('content', /\S/);
    for (const property of ['og:title', 'og:description', 'og:image']) {
      await expect(this.page.locator(`meta[property="${property}"]`)).toHaveAttribute(
        'content',
        /\S/,
      );
    }
    const preview = this.page.locator('meta[property="og:image"]');
    const image = new URL((await preview.getAttribute('content'))!);
    expect(image.origin).toBe('https://yunassbl.github.io');
    // Verify the local build, without contacting the production site.
    const response = await this.page.request.get(image.pathname);
    expect(response.status(), image.pathname).toBe(200);
    expect(response.headers()['content-type']).toMatch(/^image\//);
    expect((await response.body()).length).toBeGreaterThan(0);
  }

  async verifyStory({ path, heading, sections }: (typeof stories)[number]) {
    await expect(this.page).toHaveURL(path);
    await expect(this.heading).toHaveText(heading);
    // The article menu is hidden on phones, but the static markup still marks its current link.
    const active = this.page
      .getByRole('navigation', { includeHidden: true })
      .locator('a[aria-current]');
    await expect(active).toHaveAttribute('href', path);
    await expect(active).toHaveAttribute('aria-current', 'page');
    await expect(this.main.getByRole('heading', { level: 2 })).toHaveText(sections);
    await expect(this.main.locator('.next a')).toBeVisible();
  }

  async verifyStrokeComparison() {
    const comparison = this.main.locator('.trio');
    await comparison.scrollIntoViewIfNeeded();
    await expect(comparison.locator(':scope > div')).toHaveText([
      '입력한 글씨',
      '수정 전',
      '수정 후',
    ]);
    const drawings = comparison.locator('svg');
    await expect(drawings).toHaveCount(3);
    const positions = await drawings.evaluateAll((nodes) =>
      nodes.map((svg) => {
        const { left, right, top, width, height } = svg.getBoundingClientRect();
        return { left, right, top, width, height };
      }),
    );
    for (const rect of positions) {
      expect(rect.width).toBeGreaterThan(0);
      expect(rect.height).toBeGreaterThan(0);
      expect(Math.abs(rect.top - positions[0].top)).toBeLessThanOrEqual(1);
    }
    expect(positions[0].right).toBeLessThanOrEqual(positions[1].left);
    expect(positions[1].right).toBeLessThanOrEqual(positions[2].left);
  }

  async verifyCodeSamples({ blocks, attribution, notesAfter }: (typeof stories)[number]) {
    const samples = this.main.locator('pre');
    await expect(samples).toHaveCount(blocks);
    const notes = this.main.getByText(attribution, { exact: true });
    await expect(notes).toHaveCount(notesAfter.length);
    for (const position of notesAfter) {
      const note = this.main.locator(`pre:nth-of-type(${position}) + p`).and(notes);
      await expect(note).toBeVisible();
    }
    for (let i = 0; i < blocks; i++) {
      const sample = samples.nth(i);
      await expect(sample).toHaveAttribute('tabindex', '0');
      await expect(sample.locator('code')).toHaveText(/\S/);
      if (i === 0) await sample.focus();
      else await this.focusNext();
      await expect(sample).toBeFocused();
      expect(await sample.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeGreaterThan(
        0,
      );
      const start = await sample.evaluate((node) => node.scrollLeft);
      await this.page.keyboard.press('ArrowRight');
      await expect.poll(() => sample.evaluate((node) => node.scrollLeft)).toBeGreaterThan(start);
      await this.page.keyboard.press('ArrowLeft');
      await expect.poll(() => sample.evaluate((node) => node.scrollLeft)).toBe(start);
      expect(await this.page.evaluate(() => scrollX)).toBe(0);
    }
    await this.verifyLayout();
  }

  async followNext() {
    await this.main.locator('.next a').click();
  }

  async linkInventory() {
    await expect(this.page.locator('a[href]').first()).toBeAttached();
    return this.page.evaluate(() => ({
      ids: Array.from(document.querySelectorAll('[id]'), (node) => node.id),
      local: Array.from(document.links)
        .filter((link) => link.origin === location.origin)
        .map((link) => ({ path: link.pathname, fragment: decodeURIComponent(link.hash.slice(1)) })),
    }));
  }

  async verifyLayout() {
    const issues = await this.page.evaluate(() => {
      const problems: string[] = [];
      const root = document.documentElement;
      if (root.scrollWidth > root.clientWidth) problems.push('horizontal page scroll');
      for (const node of document.querySelectorAll<HTMLElement>('main *, header *, .top *')) {
        const css = getComputedStyle(node);
        if (css.visibility === 'hidden' || css.clipPath !== 'none' || !node.clientWidth) continue;
        const clippedX =
          /hidden|clip/.test(css.overflowX) && node.scrollWidth > node.clientWidth + 1;
        const clippedY =
          /hidden|clip/.test(css.overflowY) && node.scrollHeight > node.clientHeight + 1;
        if (clippedX || clippedY) problems.push(node.outerHTML.slice(0, 120));
      }
      return problems;
    });
    expect(issues, this.page.url()).toEqual([]);
  }
}
