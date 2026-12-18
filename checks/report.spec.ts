import { expect, test } from '@playwright/test';

test('the footer opens a readable report with the same date and pass count', async ({ page }) => {
  await page.goto('/#contact');
  const footer = page.locator('footer.run');
  const link = footer.getByRole('link', { name: '리포트 보기' });
  await expect(link).toHaveAttribute('href', '/test-report.txt');
  const count = Number.parseInt(await footer.locator('b').innerText(), 10);
  expect(count).toBeGreaterThan(0);
  const date = await footer.locator('time').getAttribute('datetime');
  expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);

  const response = page.waitForResponse(
    (res) => new URL(res.url()).pathname === '/test-report.txt',
  );
  await link.click();
  expect((await response).status()).toBe(200);
  await expect(page).toHaveURL('/test-report.txt');
  const lines = (await page.locator('body').innerText()).trimEnd().split(/\r?\n/);
  const { GITHUB_ACTIONS, GITHUB_SERVER_URL, GITHUB_REPOSITORY, GITHUB_RUN_ID } = process.env;
  const source =
    GITHUB_ACTIONS === 'true'
      ? [`${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}`]
      : [];
  const header = [`Playwright · ${date} KST · ${count} passed`, ...source, ''];
  expect(lines.slice(0, header.length)).toEqual(header);
  const results = lines.slice(header.length);
  expect(results).toHaveLength(count);
  const projects = new Set(results.map((line) => /^✓ (\w+) \/ .+/.exec(line)?.[1]));
  expect(projects).toEqual(new Set(['unit', 'chromium', 'webkit']));
});
