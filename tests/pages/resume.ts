import { expect } from '@playwright/test';
import { companies, expectJobDetails, printAccent } from './home';
import { accent, PortfolioPage, stories } from './portfolio';

export class ResumePage extends PortfolioPage {
  get sidebar() {
    return this.page.locator('.side');
  }

  get printButton() {
    return this.main.getByRole('button', { name: '인쇄하거나 PDF로 저장' });
  }

  get achievements() {
    return this.main.locator('.dots').first().locator('li');
  }

  async followResumeLink(area: '.side' | '#contact') {
    const link = this.page.locator(area).getByRole('link', { name: '경력기술서' });
    await expect(link).toHaveAttribute('href', '/resume/');
    await link.click();
    await expect(this.page).toHaveURL('/resume/');
    await expect(this.heading).toHaveText('김정연 경력기술서');
  }

  async verifyContents(view: 'resume' | 'print' = 'resume') {
    const color = view === 'print' ? printAccent : accent;
    await expect(this.page).toHaveTitle('김정연 경력기술서');
    await expect(this.heading).toHaveText('김정연 경력기술서');
    await expect(this.main.getByRole('link', { name: 'jjjyyun@gmail.com' })).toHaveAttribute(
      'href',
      'mailto:jjjyyun@gmail.com',
    );
    await expect(this.main.getByText(/QA로 5년 일했고/)).toBeVisible();
    await expect(this.main.getByRole('heading', { level: 2 })).toHaveText([
      '주요 성과',
      '경력',
      '대표 사례',
      '사용한 도구',
      '개인 프로젝트',
    ]);
    for (const heading of await this.main.getByRole('heading', { level: 2 }).all()) {
      await expect(heading).toHaveCSS('color', color);
      await expect(heading).toHaveCSS('border-top-width', '0px');
    }
    await expect(this.achievements).toHaveText([
      /^백엔드 API를 Flask에서 FastAPI로.*스테이징.*하루 동안.*약 570건.*혼자.*최종 실패 0건\(기준 데이터가 없는 1건 제외\)/,
      /^조회 화면 14개의 검색 필터.*요청에서는 빠진 조건.*445개/,
      /^매출 통계.*할인 전 청구액을 매출로.*4~5곳의 계산식.*정기 배포 전에 수정 요청.*58개.*스테이징과 운영 서버.*모두 통과/,
      /^수정이 반영되지 않던 카드 수납.*로그와 요청 값.*카드사 값이 저장되지 않던 원인.*야간 핫픽스 뒤 다시 확인/,
      '병원의 AI 대량 조회 시도에 맞춰 추가된 API 방어 로직을 테스트 280개로 검증',
      /^서버별로 나뉘어 있던 자동화 테스트.*시나리오 파일이 49개에서 215개로.*서버별 사본 없이 운영/,
      /^태블릿 앱의 필기와 카메라/,
    ]);
    for (const item of await this.achievements.all()) {
      await expect(item).toBeVisible();
    }
    const jobs = this.main.locator('.job');
    await expect(jobs).toHaveCount(companies.length);
    for (const [index, { name, work }] of companies.entries()) {
      const job = jobs.nth(index);
      await expect(job.getByRole('heading', { level: 3 })).toContainText(name);
      await expect(job.getByText(work)).toBeVisible();
      await expectJobDetails(job, index, view);
    }
    const links = this.main.locator('a[href^="/cases/"]');
    const list = this.main.locator('.cases-list');
    await expect(list).toHaveCSS('display', view === 'print' ? 'block' : 'grid');
    await expect(list).toHaveCSS('column-count', view === 'print' ? '2' : 'auto');
    const numbers = list.locator('li b');
    await expect(numbers).toHaveText(stories.map((_, index) => `대표 사례 ${index + 1}`));
    await expect(numbers.first()).toHaveCSS('color', color);
    await expect(links).toHaveText(stories.map((story) => story.short));
    for (const [index, story] of stories.entries()) {
      await expect(links.nth(index)).toHaveAttribute('href', story.path);
    }
    await expect(this.main.locator('dt')).toHaveText([
      '웹 자동화',
      '앱 자동화',
      'API 테스트',
      '부하 테스트',
      '분석',
      '협업',
      'AI',
    ]);
    await expect(this.main.locator('dd')).toHaveText([
      'Playwright, Selenium IDE',
      'Appium',
      'Playwright, Postman',
      'k6, Playwright',
      'Sentry, Chrome DevTools, Grafana',
      'Jira, Slack, Microsoft Teams, Redmine, Orchestra',
      'Claude, Codex, MCP',
    ]);
    const projects = this.main.locator('.dots').last().locator('li');
    await expect(projects).toHaveText([
      '그냥 챙겨요: 직접 만드는 복약 알림과 AI 상담 앱 (출시 준비 중)',
      '그냥 뭐하지?: Svelte와 AI로 만든 추천 웹 서비스 공개',
      'Just Admin, Just Portfolio: React·Flutter Web 템플릿 공개',
    ]);
    for (const project of await projects.all()) {
      await expect(project).toBeVisible();
    }
  }

  async verifyPrintLayout() {
    await expect(this.sidebar).toBeVisible();
    await expect(this.printButton).toBeVisible();
    await this.page.emulateMedia({ media: 'print' });
    await expect(this.sidebar).toBeHidden();
    await expect(this.printButton).toBeHidden();
    await expect(this.page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    await expect(this.main.getByText('yunassbl.github.io')).toBeVisible();
    await this.verifyContents('print');
    for (const job of await this.main.locator('.job').all()) {
      await expect(job).toHaveCSS('break-inside', 'auto');
      await expect(job.locator('h3')).toHaveCSS('break-after', 'avoid');
      await expect(job.locator('h3 + .proj')).toHaveCount(1);
      for (const project of await job.locator('.proj').all()) {
        await expect(project).toHaveCSS('break-inside', 'avoid');
      }
      await expect(job.locator('.proj + .tools')).toHaveCSS('break-before', 'avoid');
    }
    const links = this.main.locator('.portfolio-links');
    await expect(links.locator('h2')).toHaveCount(3);
    await expect(links).toHaveCSS('break-inside', 'avoid');
    const sizes = await this.main
      .locator('.job .desc')
      .evaluateAll((nodes) => nodes.map((n) => parseFloat(getComputedStyle(n).fontSize)));
    expect(sizes).toHaveLength(5);
    for (const size of sizes) expect(size).toBeCloseTo((10 * 96) / 72, 2);
    const bullets = await this.achievements.evaluateAll((items) =>
      items.map((item) => getComputedStyle(item, '::before').content),
    );
    for (const bullet of bullets) {
      expect(bullet).toContain('•');
    }
  }
}
