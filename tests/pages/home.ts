import { expect, type Locator } from '@playwright/test';
import { accent, PortfolioPage, stories } from './portfolio';

export const screens = ['intro', 'skills', 'cases', 'career', 'projects', 'contact'] as const;
type Screen = (typeof screens)[number];
export const cardNames = [...stories.map(({ short }) => short), '다른 사례'];
export const companies = [
  {
    name: 'GC메디아이',
    work: 'Playwright 테스트 1,162개',
    projects: [
      {
        name: 'UNOCARE CRM',
        period: '2025.01 – 2026.10',
        description:
          '병원용 CRM 서비스. 웹, 모바일 웹, 앱, 어드민의 유일한 QA로 테스트부터 배포 확인까지 담당',
        tasks: [
          'Playwright 테스트 1,162개를 서버별 사본 없이 하나의 구조로 구축. 조회와 통계 값까지 비교',
          /Appium.*Galaxy Tab/,
          /API 응답 상태와 값.*잘못된 조회 요청과 비정상 접근은 막히고 정상 요청은 통과/,
          /k6.*3,000개.*1,000건/,
          /핫픽스.*야간.*CS팀/,
          /Sentry.*소스/,
          /CTI.*통신 3사/,
          /Jira.*Slack/,
        ],
      },
    ],
    tools: 'Playwright, Selenium IDE, Appium, Postman, k6, Sentry, Jira, Slack',
  },
  {
    name: '파인테크소프트',
    work: '필리핀 구인구직 플랫폼',
    projects: [
      {
        name: 'LAHAT Jobs',
        period: '2023.08 – 2024.05',
        description: '필리핀 구인구직 플랫폼',
        tasks: [/앱의 모든 기능과 UI/, /전체 테스트 시나리오/, /Selenium IDE.*모바일 웹/],
      },
      {
        name: 'Zootopia',
        period: '2023.10 – 2024.05',
        description: '필리핀 동물병원 예약 플랫폼',
        tasks: [/모바일 웹, PC 웹/, /Selenium IDE로 자동화 시나리오 작성/, /Jira로 이슈/],
      },
    ],
    tools: 'Selenium IDE, Jira, Microsoft Teams',
  },
  {
    name: '케이씨에이',
    work: 'ATAM 자동화 시나리오',
    projects: [
      {
        name: 'KB국민카드 QA',
        period: '2021.01 – 2022.09',
        description: 'KB국민카드 SI 프로젝트. 카드·결제 앱 QA',
        tasks: [
          /KB Pay.*Liiv Mate/,
          /ATAM 자동화 시나리오/,
          /Grafana.*Liiv Mate.*실행·실패.*실패 사유.*DB 쿼리.*대시보드/,
        ],
      },
      {
        name: '휴대폰 메시지 채널 구축',
        period: '2020.09 – 2020.12',
        description: 'KB국민카드 앱의 알림 메시지 채널 구축',
        tasks: [
          /알림 기능 개발/,
          /알림이 제대로 도착.*자동화 시나리오 작성과 유지보수/,
          /전체 테스트 케이스/,
        ],
      },
    ],
    tools: 'ATAM, Grafana, Jira, Redmine, Orchestra',
  },
];

const postmanTask =
  '외부 업체 연동 때 화면이 나오기 전 Postman으로 요청을 보내 연동 상태와 전달 값을 확인';
export const printAccent = 'rgb(179, 71, 0)';

export async function expectJobDetails(
  panel: Locator,
  index: number,
  view: 'card' | 'resume' | 'print' = 'card',
) {
  const color = view === 'print' ? printAccent : accent;
  const { projects, tools } = companies[index];
  await expect(panel.locator(':scope > p:not(.tools)')).toHaveCount(0);
  const groups = panel.locator(':scope > .proj');
  await expect(groups).toHaveCount(projects.length);
  await expect(panel.locator('h4')).toHaveCount(projects.length);
  if (view !== 'print') await expect(panel.locator('h4').first()).toHaveCSS('margin-top', '4px');
  for (const [i, project] of projects.entries()) {
    const group = groups.nth(i);
    const heading = group.locator('h4');
    await expect(heading).toContainText(project.name);
    await expect(heading.locator('span')).toHaveText(project.period);
    await expect(heading).toHaveCSS('color', color);
    await expect(group.locator('h4 + .desc')).toHaveText(project.description);
    const tasks = group.locator('.desc + ul > li');
    const expected: (RegExp | string)[] = [...project.tasks];
    if (project.name === 'UNOCARE CRM') {
      if (view !== 'card') {
        expected.splice(3, 0, postmanTask);
        await expect(tasks.nth(3)).toBeVisible();
      } else {
        await expect(tasks).toHaveCount(8);
        await expect(group).not.toContainText('Postman');
      }
    }
    await expect(tasks).toHaveText(expected);
  }
  await expect(panel.locator('.tools b')).toHaveText('사용한 도구');
  await expect(panel.locator('.tools')).toContainText(tools);
}

export class HomePage extends PortfolioPage {
  get slides() {
    return this.main.locator('[data-k]');
  }
  get mobileBar() {
    return this.page.locator('.top');
  }
  get cases() {
    return this.main.locator('#cases');
  }
  get stage() {
    return this.cases.locator('.deck-stage');
  }
  get cards() {
    return this.stage.locator('.slide');
  }
  get tabs() {
    return this.cases.getByRole('tab');
  }
  get career() {
    return this.page.locator('#career');
  }
  get companies() {
    return this.career.getByRole('button');
  }

  async start() {
    await this.open('/');
    await expect(this.slides).toHaveCount(screens.length);
    expect(await this.slides.evaluateAll((nodes) => nodes.map((node) => node.dataset.k))).toEqual(
      screens,
    );
  }

  async selectSection(id: Screen) {
    await this.navigation.locator(`a[href="#${id}"]`).click();
  }

  async openCases() {
    await this.open('/#cases');
    await this.expectScreen('cases');
    await this.expectCard(0);
  }

  async expectCard(index: number) {
    await expect(this.cases.getByRole('tab', { selected: true })).toHaveText(cardNames[index]);
    await expect(this.cards.nth(index)).toBeVisible();
  }

  async expectStackedCards() {
    await expect(this.cases.locator('.tabbar')).toBeHidden();
    await expect(this.cases.locator('.arrows')).toBeHidden();
    await expect(this.cards).toHaveCount(cardNames.length);
    for (const card of await this.cards.all()) await expect(card).toBeVisible();
    const boxes = await this.cards.evaluateAll((cards) =>
      cards.map((card) => {
        const { top, bottom } = card.getBoundingClientRect();
        return { top, bottom };
      }),
    );
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom);
    }
    await expect(this.cases.getByRole('link')).toHaveCount(stories.length);
  }

  async verifyCaseOrder() {
    await expect(this.cards).toHaveCount(cardNames.length);
    await expect(this.tabs).toHaveText(cardNames);
    for (const [index, story] of stories.entries()) {
      await this.tabs.nth(index).click();
      await this.expectCard(index);
      const card = this.cards.nth(index);
      await expect(card).toContainText(`대표 사례 ${index + 1}/${stories.length}`);
      const heading = card.getByRole('heading', { name: story.heading, exact: true });
      await expect(heading).toHaveCount(1);
      await expect(heading).toHaveCSS('clip-path', 'inset(50%)');
      await expect(heading).toHaveCSS('width', '1px');
      await expect(card).toHaveAccessibleName(story.short);
      await expect(card.getByRole('link')).toHaveAccessibleName('자세히 보기 ' + story.heading);
      await expect(card.locator('.sit-label')).toBeVisible();
      await expect(card.locator('.sit-label')).toHaveText('상황');
      await expect(card.locator('.sit-label')).toHaveCSS('color', accent);
      await expect(card.locator('.sit')).toBeVisible();
      await expect(card.locator('.sit')).toHaveText(story.situation);
      await expect(card.locator('.own dt')).toHaveText('맡은 일');
      await expect(card.locator('.own dd')).toHaveText(/\S/);
      await expect(card.locator('.sl-main .small')).toHaveText(/\S/);
      await expect(card.locator('.story dd')).toHaveCount(3);
      await expect(card.getByRole('link')).toHaveAttribute('href', story.path);
    }
    const sales = this.cards.nth(1).locator('.story');
    await expect(sales.locator('dt').nth(2)).toHaveText('찾은 것');
    await expect(sales.locator('dd').nth(2)).toHaveText(
      /할인 전 청구액을 매출로.*예전 계산식.*수정을 요청.*58개.*스테이징과 운영 서버.*모두 통과/,
    );
    const api = this.cards.nth(2);
    await expect(api.locator('.own dd')).toHaveText(
      '방어 기준에 맞춘 테스트 설계, 결과 판정. 테스트 코드는 Codex와 작성',
    );
    await expect(api.locator('.sl-main .small')).toHaveText('Playwright API 테스트');
    await expect(api.locator('.story dt')).toHaveText(['한 일', '확인한 범위', '결과']);
    await expect(api.locator('.story dd')).toHaveText([
      /전달받은 방어 기준.*막혀야 할 요청과 통과해야 할 요청.*직접 보내는 테스트/,
      /조회 조건 111개.*API 17개.*가져갈 개수 104개.*목록 14곳.*접근 차단 11개.*요청 횟수 제한 54개.*280개/,
      /막혀야 할 요청 20개가 통과.*고쳐 배포한 뒤.*기대한 대로/,
    ]);
    const release = this.cards.nth(3);
    await expect(release.locator('.own dd')).toHaveText(
      'E2E 시나리오 설계, 서버별 실행, 실패 재현과 원인 구분(데이터·코드)',
    );
    await expect(release.locator('.sl-main .small')).toHaveText('Playwright E2E, 서버별 환경 파일');
    await expect(release.locator('.story dt')).toHaveText(['배포마다', '대규모 배포 전', '결과']);
    await expect(release.locator('.story dd')).toHaveText([
      /테스트 서버에서 이번 배포 내용을 시나리오로.*배포 전 스테이징에서 전체.*배포 후 운영 서버/,
      /백엔드를 FastAPI로.*스테이징에서 조회, 권한, 통계, 엑셀까지 약 570건.*하루 동안/,
      /800건 이상.*1건을 제외.*최종 실패는 0건/,
    ]);
    const automation = this.cards.nth(4).locator('.story');
    await expect(automation.locator('dt')).toHaveText(['문제', '한 일', '결과']);
    await expect(automation.locator('dd')).toHaveText([
      /같은 시나리오 32개.*서버별로 세 벌씩/,
      /시나리오는 하나만.*서버별 환경 파일.*조건 분기와 반복/,
      /서버 이름만 바꿔 같은 시나리오.*로케이터와 설정값/,
    ]);
    const pen = this.cards.nth(5).locator('.story');
    await expect(pen.locator('dt')).toHaveText(['문제 1. 필기', '문제 2. 확대', '결과']);
    await expect(pen.locator('dd')).toHaveText([
      /첫 좌표를 보류.*점으로.*터치를 시작한 순간부터/,
      /배경과 이미지의 좌표.*확대.*좌표 기준을 하나로/,
      /iOS, Android 실기기.*앱 배포.*관련 문의는 들어오지/,
    ]);
    await this.tabs.last().click();
    await this.expectCard(cardNames.length - 1);
    const others = this.cards.last();
    await expect(others.getByRole('heading')).toHaveText([
      '다른 사례',
      '완료 알림만 뜨고 반영되지 않던 카드 수납 수정',
      '병원 문의를 핫픽스와 정기 배포로 나눈 기준',
    ]);
    await expect(others.getByRole('link')).toHaveCount(0);
    for (const title of await others.locator('li h3').all()) {
      await expect(title).toHaveCSS('color', accent);
    }
    const items = others.getByRole('listitem');
    await expect(items).toHaveCount(2);
    await expect(items.first().locator('p')).toHaveText([
      /병원.*완료 알림.*로그.*요청 값.*카드사와 은행 이름.*백엔드.*카드사 값이 비어.*수정이 저장되지/,
      /Postman.*상태별 요청.*응답.*야간 핫픽스.*자동화 시나리오.*Chrome DevTools.*넘어가는 값/,
    ]);
    await expect(items.last().locator('p')).toHaveText([
      /먼저 재현.*로그를 보며 DB.*같은 가격과 조건.*브라우저/,
      /개발자와 상황을 판단.*팀장, 기획팀장과 상의.*부작용.*임시 수정.*2차 핫픽스나 정기 배포.*개발 팀장.*비교.*다음 정기 배포/,
    ]);
    const [payment, hotfix] = await items.evaluateAll((nodes) =>
      nodes.map((node) => {
        const { left, top, right } = node.getBoundingClientRect();
        return { left, top, right };
      }),
    );
    expect(payment.top).toBe(hotfix.top);
    expect(payment.right).toBeLessThanOrEqual(hotfix.left);
  }

  async expectScreen(screen: Screen | number) {
    const index = typeof screen === 'number' ? screen : screens.indexOf(screen);
    const slide = this.slides.nth(index);
    await expect(this.current).toHaveAttribute('href', '#' + screens[index]);
    await expect
      .poll(
        () =>
          slide.evaluate((node) => {
            const rect = node.getBoundingClientRect();
            return Math.max(Math.abs(rect.top), Math.abs(rect.bottom - innerHeight));
          }),
        { message: `screen ${index + 1} should align with viewport` },
      )
      .toBeLessThanOrEqual(1);
  }

  async singleWheel(delta: number) {
    // Isolate one wheel gesture from the trailing events of the preceding gesture.
    await this.page.waitForTimeout(250);
    await this.page.mouse.wheel(0, delta);
  }

  company(index: number) {
    return this.career.getByRole('button', { name: new RegExp(companies[index].name) });
  }

  async panel(index: number) {
    const button = this.company(index);
    await expect(button).toHaveAttribute('aria-controls', /\S/);
    return this.career.locator('#' + (await button.getAttribute('aria-controls')));
  }

  async expectCompanies(...expanded: number[]) {
    await expect(this.companies).toHaveCount(companies.length);
    for (const [index, { work }] of companies.entries()) {
      const open = expanded.includes(index);
      const panel = await this.panel(index);
      await expect(this.company(index)).toHaveAttribute('aria-expanded', String(open));
      await expect(panel).toContainText(work);
      await expect(panel).toBeVisible({ visible: open });
    }
  }

  async careerHeight() {
    return this.career.evaluate((node) => node.getBoundingClientRect().height);
  }
}
