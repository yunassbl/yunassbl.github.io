import { expect, test } from '@playwright/test';
import { stories } from './pages/portfolio';
import { ResumePage } from './pages/resume';

test.use({ reducedMotion: 'reduce' });

test('all three jobs, achievements and projects are readable together', async ({ page }) => {
  const resume = new ResumePage(page);
  await resume.open('/resume/');
  await resume.verifyContents();
});

test('the sidebar, contact section, résumé and case pages link to one another', async ({ page }) => {
  const resume = new ResumePage(page);
  await resume.open('/');
  await resume.followResumeLink('.side');
  await resume.main.getByRole('link', { name: stories[0].short, exact: true }).click();
  await resume.verifyStory(stories[0]);
  await resume.followResumeLink('.side');
  await resume.sidebar.getByRole('link', { name: '메인으로' }).click();
  await expect(page).toHaveURL('/');
  await page.getByRole('navigation').locator('a[href="#contact"]').click();
  await resume.followResumeLink('#contact');
});

test('the print button requests the browser print dialog', async ({ page }) => {
  await page.addInitScript(() => {
    window.print = () => {
      document.documentElement.dataset.printCalled = 'true';
    };
  });
  const resume = new ResumePage(page);
  await resume.open('/resume/');
  await expect(page.locator('html')).not.toHaveAttribute('data-print-called', 'true');
  await resume.printButton.click();
  await expect(page.locator('html')).toHaveAttribute('data-print-called', 'true');
});

test('print layout hides navigation and controls while retaining readable content', async ({ page }) => {
  const resume = new ResumePage(page);
  await resume.open('/resume/');
  await resume.verifyPrintLayout();
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the full résumé is readable and the print action is hidden', async ({ page }) => {
    const resume = new ResumePage(page);
    await resume.open('/resume/');
    await resume.verifyContents();
    await expect(resume.printButton).toBeHidden();
  });
});
