import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Locator, type Page } from '@playwright/test';

// The public navigation contract is independent of the site's content arrays.
const testExample =
  '이 페이지의 코드는 회사 테스트 코드가 아니라, 같은 방식을 보여주려고 새로 쓴 예시입니다.';
const appExample = '회사 앱의 소스가 아니라, 고친 방식을 보여주려고 새로 쓴 예시입니다.';

export const stories = [
  {
    path: '/cases/filter-api/',
    short: '검색 필터',
    situation: /병원 직원.*담당 의사.*조회 화면이 14개/,
    facts: [
      ['14개', '조회 화면', /검색 조건.*미리 만든 데이터/],
      ['445번', '배포 전 하루 실행', /다시 돌린 검색 필터.*모두 통과/],
      ['111개', 'API 테스트', /API 17개.*막힐 요청과 통과할 요청/],
    ] as const,
    heading: '화면과 API를 함께 대조한 검색 필터 검증',
    sections: [
      '상황',
      '기준이 되는 데이터',
      '조건별 비교',
      '대규모 배포 전, 하루 동안 다시 확인한 것',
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
    situation: /병원은 통계 화면.*할인.*한 화면/,
    facts: [
      ['58개', '통계 테스트', /다시 계산.*스테이징과 운영 서버/],
      ['4~5곳', '계산식 수정', /할인 전 청구액을 매출로 잡던 통계 화면, 정기 배포 전에 수정/],
      ['4가지', '결제 수단', /수납액에서 환불액/],
    ] as const,
    heading: '매출 통계를 수납 내역으로 다시 계산한 검증',
    sections: ['상황', '기준 정하기', '대조한 방법', '찾은 것', '결과'],
    blocks: 3,
    attribution: testExample,
    notesAfter: [1],
  },
  {
    path: '/cases/pen-stroke/',
    short: '차트 필기',
    situation: /React Native Skia.*짧은 획.*점으로/,
    facts: [
      ['2가지', '고친 문제', /짧은 획.*어긋나던 위치/],
      ['직접 수정', 'AI로 분석', /터치.*코드를 고침/],
      ['iOS · Android', '실기기 확인', /두 기기.*필기, 이동, 확대/],
    ] as const,
    heading: '빠르게 쓰면 획이 점으로 바뀌던 필기',
    sections: ['상황', '원인', '한 일', '확대하면 엉뚱한 곳으로 가던 문제', '확인', '결과'],
    blocks: 2,
    attribution: appExample,
    notesAfter: [1, 2],
  },
  {
    path: '/cases/one-suite/',
    short: '자동화 구조',
    situation: /테스트, 스테이징, 운영.*세 곳/,
    facts: [
      ['32개 × 3', '같은 시나리오', /서버 세 곳.*세 벌/],
      ['49 → 156개', '시나리오 파일', /파일 수.*서버별 사본 없음/],
      ['4곳', '다시 쓰는 서버', /개발, 테스트, 스테이징, 운영/],
    ] as const,
    heading: '서버마다 따로 짜던 테스트를 하나로 합친 자동화 구조',
    sections: ['처음 구조', '한계', '다시 설계', '서버마다 다른 부분 맞추기', '결과'],
    blocks: 2,
    attribution: testExample,
    notesAfter: [2],
  },
  {
    path: '/cases/camera-state/',
    short: '카메라',
    situation: /카메라로 한 번 촬영.*다른 차트/,
    facts: [
      ['3단계', '카메라 상태', /열 수 있음, 여는 중, 복귀 대기/],
      ['직접 수정', '수정 제안', /직접 고치겠다고 제안/],
      ['병원 확인', '배포 뒤', /병원에서 문제없이/],
    ] as const,
    heading: '다시 열리지 않던 카메라',
    sections: ['배경', '문제', '원인', '직접 수정하겠다고 제안', '수정', '확인과 배포', '결과'],
    blocks: 1,
    attribution: appExample,
    notesAfter: [1],
  },
];

export const accent = 'rgb(255, 138, 61)';

export async function expectCaseHeading(heading: Locator, index: number) {
  const label = `대표 사례 ${index + 1}`;
  await expect(heading).toBeVisible();
  await expect(heading).toHaveCSS('color', accent);
  await expect(heading).toHaveAccessibleName(new RegExp(`^${label}.*${stories[index].heading}$`));
  const fullTitle = heading.locator('.vh');
  await expect(fullTitle).toContainText(stories[index].heading);
  await expect(fullTitle).toHaveCSS('clip-path', 'inset(50%)');
  const visible = await heading.evaluate((el) => {
    const copy = el.cloneNode(true) as HTMLElement;
    copy.querySelector('.vh')!.remove();
    return copy.textContent?.trim();
  });
  expect(visible).toBe(label);
}

export async function expectApiTable(article: Locator) {
  const table = article.getByRole('table').nth(1);
  await expect(table).toBeVisible();
  await expect(table.locator('thead th[scope="col"]')).toHaveText(['보낸 요청', '기대한 결과']);
  await expect(table.locator('tbody tr')).toHaveCount(5);
  await expect(table.locator('tbody th[scope="row"]')).toHaveText([
    '조건을 제대로 채운 요청',
    '필수 조회 조건이 빠진 요청',
    '한 번에 가져갈 수 있는 개수를 넘긴 요청',
    /허용 개수와 딱 같은 요청.*막는 기준의 바로 그 값/,
    '허용되지 않은 정렬 기준을 넣은 요청',
  ]);
  await expect(table.locator('tbody td')).toHaveText(['통과', '막힘', '막힘', '통과', '막힘']);
  await expect(
    article.getByText(
      /Sentry.*시간 초과 알림.*백엔드 개발자.*만 건 단위.*자동화 요청.*서버가 느려.*티켓에 방어 로직.*테스트를 설계/,
    ),
  ).toBeVisible();
  await expect(article.getByText(/API 17개에 요청을 직접.*통과해야 할 요청/)).toBeVisible();
  await expect(
    article.getByText(
      /막혀야 할 요청 20개가 통과.*배포한 뒤.*111개 모두.*같은 배포.*목록 14곳.*개수 제한\(104개\).*비정상 접근 차단\(11개\)/,
    ),
  ).toBeVisible();
}

export async function expectReleaseTable(article: Locator) {
  await expect(article.getByRole('heading', { level: 2 })).toHaveText(stories[0].sections);
  await expect(article.getByRole('table')).toHaveCount(2);
  const table = article.getByRole('table').first();
  await expect(table).toBeVisible();
  await expect(table.locator('thead th[scope="col"]')).toHaveText(['확인한 영역', '실행', '결과']);
  await expect(table.locator('tbody th[scope="row"]')).toHaveText([
    /조회 필터 회귀.*14개/,
    /기간별 조회 권한.*10개 × 기간 단위 4개/,
    '통계 교차 검증',
    '엑셀 다운로드',
    '통합차트 고정 필터 우선순위',
    /미사용·삭제 흐름.*설정값 생성부터 삭제까지/,
  ]);
  await expect(table.locator('tbody tr')).toHaveCount(6);
  await expect(table.locator('tbody td:nth-child(2)')).toHaveText([
    '445',
    '40',
    '58',
    '22',
    '4',
    '2회',
  ]);
  await expect(table.locator('tbody td:last-child')).toHaveText([
    '모두 통과',
    '모두 통과',
    '모두 통과',
    '모두 통과',
    '3건 통과, 1건은 기준 데이터가 없어 제외',
    '모두 통과',
  ]);
  await expect(table.locator('tfoot th[scope="row"]')).toHaveText('합계');
  await expect(table.locator('tfoot td')).toHaveText([
    '약 570건',
    /최종 실패 0건\s*기준 데이터가 없는 1건 제외, 다시 돌린 것까지 800건 이상/,
  ]);
  await expect(article.getByText(/Flask에서 FastAPI로.*일부 메뉴만.*QA는 저 혼자/)).toBeVisible();
  for (const title of await article.getByRole('heading', { level: 2 }).all()) {
    await expect(title).toHaveCSS('color', accent);
    await expect(title).toHaveCSS('border-top-width', '1px');
  }
}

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
    const index = stories.findIndex((story) => story.path === path);
    await expectCaseHeading(this.heading, index);
    await expect(this.page).toHaveTitle(heading + ' | 김정연');
    await expect(this.page.locator('meta[property="og:title"]')).toHaveAttribute(
      'content',
      heading + ' | 김정연',
    );
    const items = this.page.locator('.side nav li a');
    await expect(items.locator('span')).toHaveText(stories.map((_, i) => `대표 사례 ${i + 1}`));
    await expect(items.locator('small')).toHaveText(stories.map((s) => s.short));
    // The article menu is hidden on phones, but the static markup still marks its current link.
    const active = this.page
      .getByRole('navigation', { includeHidden: true })
      .locator('a[aria-current]');
    await expect(active).toHaveAttribute('href', path);
    await expect(active).toHaveAttribute('aria-current', 'page');
    await expect(active).toHaveCSS('color', accent);
    await expect(this.main.getByRole('heading', { level: 2 })).toHaveText(sections);
    const next = (index + 1) % stories.length;
    const link = this.main.locator('.next a');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', stories[next].path);
    await expect(link).toHaveText(`대표 사례 ${next + 1}`);
    await expect(this.main.locator('.next .nx')).toHaveText(stories[next].short);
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
