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
    await expect(this.achievements).toHaveCount(6);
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
    await expect(this.main.getByText(/그냥 챙겨요/)).toBeVisible();
    await expect(this.main.getByText(/Just Workout/)).toBeVisible();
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
