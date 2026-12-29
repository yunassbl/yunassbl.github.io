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
    situation:
      /조회 화면 14개.*리뉴얼.*정기 배포.*병원 직원.*담당 의사.*기록이 빠지거나 다른 기록이 섞입니다/,
    heading: '조회 화면 14개를 고정 데이터로 대조한 검색 필터 검증',
    description:
      '필터가 화면에 보이는 것만으로는 제대로 동작한다고 볼 수 없었습니다. 결과를 아는 데이터를 만들어 비교하고, 실제 요청과 서버 값까지 대조했습니다.',
    sections: [
      '상황',
      '기준이 되는 데이터',
      '조건별 비교',
      '없어진 값으로 저장한 필터',
      '찾은 것',
      '자동화 테스트 수',
    ],
    blocks: 4,
    attribution: testExample,
    notesAfter: [1],
  },
  {
    path: '/cases/sales-stats/',
    short: '매출 통계',
    situation: /통계 API가 Flask에서 FastAPI로 바뀌면서 통계 전체를 다시 확인.*한 화면/,
    heading: '매출 통계를 수납 내역으로 다시 계산한 검증',
    description:
      '통계 화면의 합계가 그럴듯해 보여도 맞다는 보장은 없습니다. 원본인 수납 내역으로 다시 계산해 비교했고, 할인 전 금액을 매출로 잡던 예전 계산식을 찾아 정기 배포 전에 수정을 요청했습니다.',
    sections: ['상황', '기준 정하기', '대조한 방법', '찾은 것', '결과', '자동화 테스트 수'],
    blocks: 3,
    attribution: testExample,
    notesAfter: [1],
  },
  {
    path: '/cases/api-guard/',
    short: 'API 방어',
    situation: /병원에서 AI로.*만 건 단위.*서버가 느려.*예약 변경이 저장되지 않아.*방어 로직/,
    heading: 'AI 대량 조회에 맞춰 추가된 API 방어 로직 검증',
    description:
      '병원에서 AI로 데이터를 대량으로 가져가려는 시도 때문에 서버가 느려진 뒤, 백엔드에 방어 로직이 들어갔습니다. 전달받은 기준에 맞춰 막혀야 할 요청과 통과할 요청을 API에 직접 보내 확인했습니다.',
    sections: ['상황', '테스트 설계', '확인한 범위', '결과', '이후 들어간 요청 횟수 제한'],
    blocks: 0,
  },
  {
    path: '/cases/release-check/',
    short: 'E2E 통합 테스트',
    situation:
      /QA는 저 혼자.*많은 화면을 빠르고 정확하게.*병원 직원이 화면에서 하는 일.*E2E 자동화.*배포마다 서버별로/,
    heading: '화면에서 하는 일을 그대로 따라가는 E2E 통합 테스트',
    description:
      'QA를 혼자 맡으면서, 많은 화면을 빠르고 정확하게 확인하려고 화면 단위 E2E 자동화를 만들었습니다. 배포마다 개발 서버부터 운영 서버까지 차례로 돌렸고, 백엔드를 바꾸는 대규모 배포 전에는 스테이징에서 약 570건을 하루 동안 다시 돌렸습니다.',
    sections: [
      '상황',
      'E2E로 만든 이유',
      '배포마다 돌린 순서',
      '대규모 배포 전',
      '실패를 나눈 방법',
      '결과',
    ],
    blocks: 0,
  },
  {
    path: '/cases/one-suite/',
    short: '자동화 구조',
    situation: /테스트, 스테이징, 운영.*세 곳/,
    heading: '서버마다 따로 짜던 테스트를 하나로 합친 자동화 구조',
    description:
      '서버마다 시나리오를 따로 두면 화면이 바뀔 때마다 같은 수정을 여러 번 해야 했습니다. 시나리오는 하나만 두고 서버마다 다른 부분만 나눠 처리했습니다.',
    sections: ['처음 구조', '한계', '다시 설계', '서버마다 다른 부분 맞추기', '결과'],
    blocks: 2,
    attribution: testExample,
    notesAfter: [2],
  },
  {
    path: '/cases/pen-stroke/',
    short: '펜차트',
    situation: /펜차트를 React Native Skia.*짧은 획이 점으로.*확대하면.*다른 위치/,
    heading: '웹에서 앱으로 옮긴 펜차트의 필기와 확대 문제',
    description:
      '웹앱으로 동작하던 펜차트를 네이티브 앱으로 옮기면서 생긴 문제 두 가지를 해결했습니다. 빠르게 쓴 획이 점으로 바뀌던 필기와, 확대하면 엉뚱한 곳으로 가던 화면입니다.',
    sections: [
      '상황',
      '문제 1. 빠르게 쓰면 점으로 바뀌던 획',
      '문제 2. 확대하면 엉뚱한 곳으로 가던 화면',
      '확인',
      '결과',
    ],
    blocks: 2,
    attribution: appExample,
    notesAfter: [1, 2],
  },
  {
    path: '/cases/camera-state/',
    short: '카메라',
    situation: /카메라로 한 번 촬영.*다른 차트/,
    heading: '다시 열리지 않던 카메라',
    description:
      '카메라로 한 번 촬영하고 돌아오면, 다른 차트에서는 카메라가 다시 열리지 않았습니다. 원인을 찾아 직접 수정하겠다고 제안했고, 배포한 뒤 병원 확인까지 이어졌습니다.',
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
  await expect(heading).toHaveAccessibleName(
    new RegExp(`^${label}\\s*: ${stories[index].heading}$`),
  );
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

async function expectTable(
  table: Locator,
  columns: string[],
  rows: (string | RegExp)[][],
  total?: (string | RegExp)[],
) {
  await expect(table).toBeVisible();
  await expect(table.locator('thead th[scope="col"]')).toHaveText(columns);
  await expect(table.locator('tbody tr')).toHaveCount(rows.length);
  await expect(table.locator('tbody th[scope="row"]')).toHaveText(rows.map(([label]) => label));
  for (let index = 1; index < columns.length; index++) {
    await expect(table.locator(`tbody td:nth-child(${index + 1})`)).toHaveText(
      rows.map((row) => row[index]),
    );
  }
  if (total) {
    await expect(table.locator('tfoot th[scope="row"]')).toHaveText(total[0]);
    await expect(table.locator('tfoot td')).toHaveText(total.slice(1));
  }
}

export async function expectFilterTables(article: Locator) {
  const tables = article.getByRole('table');
  await expect(tables).toHaveCount(2);
  await expect(
    article.getByText(
      /조회 화면 14개.*리뉴얼.*정기 배포.*기본 필터, 고객 정보 필터, 메뉴별 상세 필터.*저장·수정·삭제.*개수에도 제한/,
    ),
  ).toBeVisible();
  await expectTable(
    tables.first(),
    ['조회 화면', '기본 필터', '고객 정보', '메뉴별 상세', '합계'],
    [
      ['조회 화면 1', '3', '18', '16', '37'],
      ['조회 화면 2', '3', '18', '12', '33'],
      ['조회 화면 3', '3', '18', '11', '32'],
      ['조회 화면 4', '3', '18', '10', '31'],
      ['조회 화면 5', '3', '–', '19', '22'],
      ['조회 화면 6', '3', '18', '9', '30'],
      ['조회 화면 7', '3', '18', '9', '30'],
      ['조회 화면 8', '3', '18', '16', '37'],
      ['조회 화면 9', '3', '18', '18', '39'],
      ['조회 화면 10', '3', '18', '10', '31'],
      ['조회 화면 11', '3', '18', '9', '30'],
      ['조회 화면 12', '3', '18', '9', '30'],
      ['조회 화면 13', '3', '18', '11', '32'],
      ['조회 화면 14', '3', '18', '10', '31'],
    ],
    ['14개 화면', '42', '234', '169', '445'],
  );
  await expect(
    article.getByText(
      /기본 흐름.*1개씩\(14개\).*필터 445개.*조회 필터 회귀\(대표 사례 4\).*같은 묶음/,
    ),
  ).toBeVisible();
  await expectTable(
    tables.last(),
    ['함께 확인한 것', '테스트'],
    [
      [/저장한 필터의 값을 미사용·삭제했을 때\s*조회 화면 14개/, '28'],
      [/기간별 조회 권한\s*화면 10개 × 기간 단위 4개/, '40'],
      [/엑셀 다운로드\s*화면 15개/, '22'],
      [/고정한 필터의 중복 요청\s*핫픽스 회귀, 조회 화면 14개/, '14'],
    ],
  );
}

export async function expectSalesTable(article: Locator) {
  await expect(
    article.getByText(
      '통계 API가 Flask에서 FastAPI로 바뀌면서 통계 전체를 다시 확인해야 했습니다.',
    ),
  ).toBeVisible();
  await expect(
    article.getByText('매출 외의 다른 통계 화면에서도 같은 방식으로 테스트한 결과입니다.'),
  ).toBeVisible();
  await expectTable(
    article.getByRole('table'),
    ['통계 화면', '테스트'],
    [
      ['통계 화면 1', '2'],
      ['통계 화면 2', '9'],
      ['통계 화면 3', '4'],
      ['통계 화면 4', '9'],
      ['통계 화면 5', '6'],
      ['통계 화면 6', '2'],
      ['통계 화면 7', '2'],
      ['통계 화면 8', '2'],
      ['통계 화면 9', '2'],
      ['통계 화면 10', '2'],
      ['통계 화면 11', '1'],
      ['조회 기간 제한 경계값', '17'],
    ],
    ['합계', '58'],
  );
}

export async function expectReleaseTable(article: Locator) {
  await expect(article.locator('.facts dt')).toHaveText(['맡은 일', '환경', '기술']);
  await expect(article.locator('.facts dd:visible')).toHaveText([
    'E2E 시나리오 설계, 서버별 실행, 실패 재현과 원인 구분(데이터·코드)',
    '병원용 CRM 웹, 개발·테스트·스테이징·운영 서버',
    'Playwright E2E, 서버별 환경 파일',
  ]);
  await expect(
    article.getByText(
      /QA는 저 혼자.*화면과 기능이 서로 연결.*병원 직원이 화면에서 하는 일.*E2E 자동화.*배포마다 서버별.*대표 사례 5/,
    ),
  ).toBeVisible();
  await expect(
    article.getByRole('heading', { level: 2, name: 'E2E로 만든 이유', exact: true }),
  ).toBeVisible();
  await expect(
    article.getByText(
      /API 응답을 하나씩.*화면에서 직접 고르고 저장하고 결과를 비교하는 E2E.*화면, 요청, 저장된 값.*메뉴가 서로 연결된 부분/,
    ),
  ).toBeVisible();
  await expect(
    article.getByText(/같은 시나리오를 서버 이름만 바꿔\(대표 사례 5\).*개발 서버부터 운영 서버/),
  ).toBeVisible();
  const servers = article.locator('.pairs').first();
  await expect(servers).toBeVisible();
  await expect(servers.locator('li span:first-child')).toHaveText([
    '서버',
    '개발 서버',
    '테스트 서버',
    '스테이징 서버',
    '운영 서버',
  ]);
  await expect(servers.locator('li span:last-child')).toHaveText([
    '한 일',
    '개발 중인 기능을 Playwright로 먼저 확인',
    /이번 배포.*시나리오로 하나씩 더하며 개발.*전체가 문제없이 통과하면 스테이징으로/,
    /배포 2~3일 전에.*전체 테스트와 이번 배포 시나리오를 모두 실행.*보통 하루, 길면 이틀.*실제 데이터.*데이터가 많을 때만/,
    /배포 뒤 이번에 배포된 시나리오를 실행.*설정을 바꾸는 시나리오는 빼고 확인/,
  ]);
  await expect(
    article.getByText(
      /대규모 배포는 여러 번.*그중 하나가.*Flask에서 FastAPI로.*통계 계산.*개발·테스트 서버에서 통과한 E2E 자동화.*스테이징 서버에서 하루 동안/,
    ),
  ).toBeVisible();
  await expectTable(
    article.getByRole('table'),
    ['확인한 영역', '실행', '결과'],
    [
      [/조회 필터 회귀\s*조회 화면 14개/, '445', '모두 통과'],
      [/기간별 조회 권한\s*화면 10개 × 기간 단위 4개/, '40', '모두 통과'],
      ['통계 교차 검증', '58', '모두 통과'],
      ['엑셀 다운로드', '22', '모두 통과'],
      ['통합차트 고정 필터 우선순위', '4', '3건 통과, 1건은 기준 데이터가 없어 제외'],
      [/미사용·삭제 흐름\s*설정값 생성부터 삭제까지/, '2회', '모두 통과'],
    ],
    [
      '합계',
      '약 570건',
      /최종 실패 0건\s*기준 데이터가 없는 1건 제외, 다시 돌린 것까지 800건 이상/,
    ],
  );
  await expect(
    article.getByText(/혼자 다시 돌려 재현.*데이터 문제인지 코드 문제인지/),
  ).toBeVisible();
  await expect(
    article.getByText('조회 필터 445개를 처음 돌렸을 때 14건이 실패했습니다.'),
  ).toBeVisible();
  const failures = article.locator('.pairs').filter({ hasText: '실패 원인' });
  await expect(failures).toBeVisible();
  await expect(failures.locator('li span:first-child')).toHaveText([
    '실패 원인',
    '기준 데이터가 바뀜 (9건)',
    '실행 중에 고친 데이터, 서버 지연 (5건)',
    '코드 문제',
  ]);
  await expect(failures.locator('li span:last-child')).toHaveText([
    '처리',
    '통계 테스트를 위해 기준 고객에 새 값을 넣은 뒤, 값이 없다는 전제로 짠 화면 5개의 테스트가 맞지 않게 됨. 기대값을 새 데이터에 맞춰 고친 뒤 9건 통과',
    '다시 돌려 통과',
    '0건',
  ]);
  await expect(article.getByText(/800건 이상 실행.*1건을 제외.*최종 실패는 0건/)).toBeVisible();
}

export async function expectApiTable(article: Locator) {
  const tables = article.getByRole('table');
  await expect(tables).toHaveCount(2);
  await expect(
    article.getByText(
      /병원에서 AI로 통계와 조회 데이터.*만 건 단위.*서버가 느려.*예약 변경이 저장되지.*방어 로직/,
    ),
  ).toBeVisible();
  await expect(
    article.getByText(/방어 로직.*전달받고.*API에 요청을 직접.*통과해야 할 요청도.*정상 요청/),
  ).toBeVisible();
  await expectTable(
    tables.first(),
    ['보낸 요청', '기대한 결과'],
    [
      ['조건을 제대로 채운 요청', '통과'],
      ['필수 조회 조건이 빠진 요청', '막힘'],
      ['한 번에 가져갈 수 있는 개수를 넘긴 요청', '막힘'],
      [/허용 개수와 딱 같은 요청\s*막는 기준의 바로 그 값/, '통과'],
      ['허용되지 않은 정렬 기준을 넣은 요청', '막힘'],
    ],
  );
  await expectTable(
    tables.last(),
    ['확인한 것', '테스트'],
    [
      [/조회 조건\s*API 17개, 필수 조회 조건·최대 개수·정렬 기준/, '111'],
      [/한 번에 가져갈 개수\s*목록 14곳, 화면에서 고를 수 있는 개수만 통과/, '104'],
      ['비정상 접근 차단', '11'],
      [/요청 횟수 제한\s*조회·통계 API 54개, 한꺼번에 몰린 요청/, '54'],
    ],
    ['합계', '280'],
  );
  // The inline group in a table note must not inherit the note's block layout.
  await expect(tables.last().getByText('조회·통계', { exact: true })).toHaveCSS(
    'display',
    'inline',
  );
  await expect(article.locator('p').getByText('조회·통계', { exact: true })).toHaveCSS(
    'white-space',
    'nowrap',
  );
  await expect(
    article.getByText(
      /막혀야 할 요청 20개가 통과.*배포한 뒤.*111개 모두.*같은 배포.*개수 제한과 접근 차단/,
    ),
  ).toBeVisible();
  await expect(
    article.getByText(
      /백엔드 부팀장님이.*긴급 핫픽스로 스테이징.*조회·통계 API 54개.*잠시 쉰 뒤.*다시 정상으로/,
    ),
  ).toBeVisible();
  await expect(
    article.getByText(
      /예전 통계 API 8개.*더 많이 막혔습니다.*메뉴마다.*안내가 달랐고.*화면 전체가 오류 화면.*두 가지 모두 개발팀에 공유.*수정해 배포한 뒤 다시 확인/,
    ),
  ).toBeVisible();
}

export async function expectAutomationHistory(article: Locator) {
  await expect(
    article.getByText(
      /파인테크소프트에서 Selenium을 TypeScript로.*Selenium IDE.*GC메디아이.*Playwright Inspector.*공통 동작/,
    ),
  ).toBeVisible();
  await expect(
    article.getByText(/기획·설계·검증은 Claude와, 개발은 Codex와.*같은 수정을 세 번씩/),
  ).toBeVisible();
  await expect(
    article.getByText(/프로젝트 전체.*시나리오는 하나로.*서버마다 다른 값만 환경 파일로/),
  ).toBeVisible();
  await expect(
    article.getByText(
      /2026년 6월에 하나로 합친 직후 시나리오 파일은 49개.*업무 틈틈이.*약 6주 만에 156개, 2026년 9월에는 215개/,
    ),
  ).toBeVisible();
  await expect(
    article.getByText(/서버별 사본은 만들지 않았고.*설정을 바꾸는 테스트.*운영 서버.*제외/),
  ).toBeVisible();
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

  async verifyStory({ path, heading, sections, blocks }: (typeof stories)[number]) {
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
    await expect(this.main.locator('pre')).toHaveCount(blocks);
    const next = (index + 1) % stories.length;
    const link = this.main.locator('.next a');
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute('href', stories[next].path);
    await expect(link).toHaveText(`대표 사례 ${next + 1}`);
    await expect(link).toHaveAccessibleName(`대표 사례 ${next + 1}`);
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
    if (!attribution || !notesAfter) throw new Error('Missing expected code attribution');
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
