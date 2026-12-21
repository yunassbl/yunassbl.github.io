import { expect } from '@playwright/test';
import { companies } from './home';
import { PortfolioPage, stories } from './portfolio';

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

  async verifyContents() {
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
    await expect(this.achievements).toHaveText([
      /^조회 화면 14개의 검색 필터.*요청에서는 빠진 조건.*445개/,
      /^매출 통계.*청구액이 두 배.*테스트 데이터 중복.*58개/,
      /^잘못된 조회 요청을 막는 API/,
      /^서버별로 나뉘어 있던 자동화 테스트/,
      /^태블릿 앱의 필기와 카메라/,
      /^k6로 WebSocket/,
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
    }
    const links = this.main.locator('a[href^="/cases/"]');
    await expect(links).toHaveText(stories.map((story) => story.heading));
    for (const [index, story] of stories.entries()) {
      await expect(links.nth(index)).toHaveAttribute('href', story.path);
    }
    await expect(this.main.getByText('Playwright, Selenium IDE, ATAM')).toBeVisible();
    const projects = this.main.locator('.dots').last().locator('li');
    await expect(projects).toHaveText([
      '그냥 챙겨요: 복약 알림과 기록 앱. Flutter 자동 테스트 264개 (출시 준비 중)',
      'Just Admin: React 관리자 화면 템플릿 공개',
      'Just Portfolio: Flutter Web 포트폴리오 템플릿 공개',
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
    await this.verifyContents();
    const bullets = await this.achievements.evaluateAll((items) =>
      items.map((item) => getComputedStyle(item, '::before').content),
    );
    for (const bullet of bullets) {
      expect(bullet).toContain('•');
    }
  }
}
