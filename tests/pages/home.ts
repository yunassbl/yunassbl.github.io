import { expect } from '@playwright/test';
import { PortfolioPage, stories } from './portfolio';

export const sections = ['intro', 'cases', 'career', 'way', 'projects', 'contact'];
export const screens = [
  'intro',
  'cases',
  'cases',
  'cases',
  'cases',
  'cases',
  'cases',
  'career',
  'way',
  'projects',
  'contact',
];
export const companies = [
  { name: 'GC메디아이', work: 'Playwright 테스트 911개를 서버별 사본 없이' },
  {
    name: '파인테크소프트',
    work: '필리핀 구인구직 플랫폼 LAHAT Jobs와 동물병원 예약 플랫폼 Zootopia를 테스트했습니다.',
  },
  { name: '케이씨에이', work: 'ATAM 자동화 시나리오' },
];

export class HomePage extends PortfolioPage {
  get slides() {
    return this.main.locator('[data-k]');
  }
  get mobileBar() {
    return this.page.locator('.top');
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

  async selectSection(id: string) {
    await this.navigation.locator(`a[href="#${id}"]`).click();
  }

  async verifyCaseOrder() {
    const caseScreens = this.main.locator('[data-k="cases"]');
    await expect(caseScreens).toHaveCount(stories.length + 1);
    for (const [index, story] of stories.entries()) {
      const screen = caseScreens.nth(index);
      await expect(screen).toContainText(`대표 사례 ${index + 1}/${stories.length}`);
      await expect(screen.getByRole('heading', { name: story.heading, exact: true })).toBeVisible();
      await expect(screen.getByRole('link')).toHaveAttribute('href', story.path);
    }
    const sales = caseScreens.nth(1);
    await expect(sales.locator('dt').nth(2)).toHaveText('가려낸 것');
    await expect(sales.locator('dd').nth(2)).toHaveText(
      /청구액이 정확히 두 배.*테스트 데이터 중복.*58개/,
    );
    const others = caseScreens.last();
    await expect(others.getByRole('heading')).toHaveText([
      '다른 사례',
      '병원 문의를 핫픽스와 정기 배포로 나눈 기준',
      '태블릿 앱의 주요 업무 흐름 자동화',
      '같은 목록을 두 번씩 불러오던 조회 화면',
    ]);
    await expect(others.getByRole('link')).toHaveCount(0);
    const hotfix = others.getByRole('listitem').first();
    await expect(hotfix.locator('p')).toHaveText([
      /먼저 재현.*로그를 보며 DB.*같은 가격과 조건.*브라우저/,
      /핫픽스로 배포.*운영 서버.*다음 정기 배포/,
    ]);
    const duplicate = others.getByRole('listitem').filter({ hasText: '같은 목록을 두 번씩' });
    await expect(duplicate.locator('p')).toHaveText(
      '백엔드 팀장이 발견한 문제를 함께 분석했습니다. 소스에서 같은 목록을 다시 요청하는 위치를 확인했고, 수정된 뒤에는 Chrome DevTools로 중복 요청이 사라졌는지 확인했습니다.',
    );
  }

  async expectScreen(index: number) {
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
