import { expect, test } from '@playwright/test';
import { PortfolioPage, routes } from './pages/portfolio';

const widths = [320, 360, 375, 390, 430, 768, 1000, 1024, 1100, 1200, 1280, 1366, 1440, 1536, 1920];

test.use({ reducedMotion: 'reduce', viewport: { width: widths[0], height: 900 } });

for (const path of routes.filter((path) => path !== '/404.html')) {
  test(`${path} keeps middle dots with the preceding character`, async ({ page }) => {
    const portfolio = new PortfolioPage(page);
    await portfolio.open(path);
    if (path === '/') {
      // Expand the phone disclosures. Desktop cards share a grid and retain their layout.
      await portfolio.main.locator('button[aria-expanded="false"]').evaluateAll((buttons) => {
        for (const button of buttons) (button as HTMLButtonElement).click();
      });
    }

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const { measured, breaks } = await portfolio.main.evaluate(async (main) => {
        await new Promise(requestAnimationFrame);
        await document.fonts.ready;
        const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        const breaks: string[] = [];
        let measured = 0;
        while (walker.nextNode()) {
          const node = walker.currentNode;
          const text = node.nodeValue!;
          if (!text.includes('·') || node.parentElement?.closest('pre, code, script, style'))
            continue;
          // Ignore spaced separators such as “Jira · Slack”.
          for (const match of text.matchAll(/(?<=\S)·(?=\S)/g)) {
            const i = match.index;
            range.setStart(node, i - 1);
            range.setEnd(node, i);
            const before = range.getBoundingClientRect();
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const dot = range.getBoundingClientRect();
            if (!before.width || !dot.width) continue;
            measured++;
            if (dot.top > before.top + 1) breaks.push(text.slice(Math.max(0, i - 12), i + 12));
          }
        }
        return { measured, breaks };
      });
      // The pen and camera articles have no joined words yet. Scan them for future additions.
      if (path !== '/cases/pen-stroke/' && path !== '/cases/camera-state/') {
        expect(measured, `${width}px`).toBeGreaterThan(0);
      }
      expect(breaks, `${width}px`).toEqual([]);
    }
  });
}
