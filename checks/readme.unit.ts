import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('the README links to the home page, résumé and latest test report', async ({ request }) => {
  const readme = await readFile('README.md', 'utf8');
  const intro = readme.split(/^## /m)[0];
  const links = [...intro.matchAll(/\[([^\]\n]+)\]\(([^)\n]+)\)/g)].map(([, label, url]) => [
    label,
    url,
  ]);
  expect(links).toEqual([
    ['사이트', 'https://yunassbl.github.io/'],
    ['경력기술서', 'https://yunassbl.github.io/resume/'],
    ['최근 테스트 결과', 'https://yunassbl.github.io/test-report.txt'],
  ]);

  for (const [, url] of links) {
    const { pathname } = new URL(url);
    const response = await request.get(pathname, { maxRedirects: 0 });
    expect(response.status(), pathname).toBe(200);
    const file = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
    expect(await response.body(), pathname).toEqual(await readFile('dist' + file));
  }
});
