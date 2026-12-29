import { expect, test, type Page } from '@playwright/test';
import { HomePage } from './pages/home';
import {
  expectAccessible,
  expectApiTable,
  expectAutomationHistory,
  expectCaseHeading,
  expectFilterTables,
  expectReleaseTable,
  expectSalesTable,
  stories,
} from './pages/portfolio';

// Keep the action trace and DOM snapshots without recording each scroll frame.
test.use({
  trace: { mode: 'retain-on-failure', screenshots: false },
  screenshot: 'only-on-failure',
});

const dialog = (page: Page) => page.getByRole('dialog');
const entry = (page: Page) => page.locator('#cases .slide.on .open-case');

async function expectArticle(page: Page, index: number) {
  const story = stories[index];
  const sheet = dialog(page);
  await expect(sheet).toBeVisible();
  await expect(page).toHaveURL(story.path);
  await expect(page).toHaveTitle(story.heading + ' | 김정연');
  await expect(sheet).toHaveAccessibleName(
    new RegExp(`^대표 사례 ${index + 1}\\s*: ${story.heading}$`),
  );
  await expectCaseHeading(sheet.getByRole('heading', { level: 1 }), index);
  await expect(sheet.locator('.sheet-bar b')).toHaveText(
    `대표 사례 ${index + 1}/${stories.length}`,
  );
  await expect(sheet.locator('.sheet-bar span')).toHaveText(story.short);
  const next = (index + 1) % stories.length;
  await expect(sheet.locator('.next a')).toHaveText(`대표 사례 ${next + 1}`);
  await expect(sheet.locator('.next .nx')).toHaveText(stories[next].short);
  await expect(sheet.getByRole('link', { name: '페이지로 보기' })).toHaveAttribute(
    'href',
    story.path,
  );
  await expect(sheet.locator('.sheet-body')).toBeFocused();
  await expect(entry(page)).toHaveAttribute('href', story.path);
}

async function openArticle(page: Page) {
  await new HomePage(page).openCases();
  await entry(page).click();
  await expectArticle(page, 0);
}

test.describe('case dialog', () => {
  test.use({ reducedMotion: 'reduce' });

  test('loads on demand, scrolls independently and returns focus on Escape', async ({ page }) => {
    const home = new HomePage(page);
    const requests: string[] = [];
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/cases/'))
        requests.push(request.resourceType());
    });
    await home.openCases();
    const homeTitle = await page.title();
    const y = await page.evaluate(() => scrollY);
    await expect(page.locator('.sheet article')).toHaveCount(0);
    expect(requests).toEqual([]);
    await entry(page).click();
    await expectArticle(page, 0);
    expect(requests).toEqual(['fetch']);
    const body = dialog(page).locator('.sheet-body');
    await expect(body).toHaveCSS('overscroll-behavior-y', 'contain');
    expect(await dialog(page).evaluate((el) => el.getAnimations().length)).toBe(0);
    await body.hover();
    await page.mouse.wheel(0, 320);
    // Finish the full wheel movement before measuring the keyboard movement separately.
    await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBe(320);
    await page.keyboard.press('ArrowRight');
    await expect(body).toBeFocused();
    await page.keyboard.press('PageDown');
    await expect.poll(() => body.evaluate((el) => el.scrollTop)).toBeGreaterThan(320);
    await expect(entry(page)).toHaveAttribute('href', stories[0].path);
    expect(await page.evaluate(() => scrollY)).toBe(y);
    await page.keyboard.press('Escape');
    await expect(dialog(page)).toHaveCount(0);
    await expect(page).toHaveURL('/#cases');
    await expect(page).toHaveTitle(homeTitle);
    await expect(entry(page)).toBeFocused();
    await home.expectScreen('cases');
    await home.expectCard(0);
  });

  test('next updates the same history entry and Back and Forward restore the case', async ({
    page,
  }) => {
    await openArticle(page);
    const sheet = dialog(page);
    const length = await page.evaluate(() => history.length);
    await sheet.locator('.next a').click();
    await expectArticle(page, 1);
    expect(await sheet.locator('.sheet-body').evaluate((el) => el.scrollTop)).toBe(0);
    expect(await page.evaluate(() => history.length)).toBe(length);
    await page.goBack();
    await expect(page).toHaveURL('/#cases');
    await expect(sheet).toHaveCount(0);
    await expect(entry(page)).toBeFocused();
    await new HomePage(page).expectCard(1);
    await page.goForward();
    await expectArticle(page, 1);
    await page.mouse.click(8, 8);
    await expect(sheet).toHaveCount(0);
    await expect(page).toHaveURL('/#cases');
    await expect(entry(page)).toBeFocused();
  });

  test('closing preserves the cases screen when the address still names the career section', async ({
    page,
  }) => {
    const home = new HomePage(page);
    await home.open('/#career');
    await home.expectScreen('career');
    await home.singleWheel(-100);
    await home.expectScreen('cases');
    await home.expectCard(stories.length);
    await home.tabs.nth(3).click();
    await expect(page).toHaveURL('/#career');
    await entry(page).click();
    await expectArticle(page, 3);
    await dialog(page).getByRole('button', { name: '닫기' }).click();
    await expect(dialog(page)).toHaveCount(0);
    await expect(page).toHaveURL('/#career');
    await expect(entry(page)).toBeFocused();
    await home.expectScreen('cases');
    await home.expectCard(3);
  });

  test('modified clicks stay available to the browser', async ({ page }) => {
    await new HomePage(page).openCases();
    const ordinary = await entry(page).evaluate((link) => {
      const prevented: boolean[] = [];
      // Check the result of the deck listener before the browser opens a new tab.
      document.addEventListener('click', (event) => {
        prevented.push(event.defaultPrevented);
        event.preventDefault();
      });
      for (const options of [
        { ctrlKey: true },
        { metaKey: true },
        { shiftKey: true },
        { button: 1 },
      ]) {
        link.dispatchEvent(
          new MouseEvent('click', { bubbles: true, cancelable: true, ...options }),
        );
      }
      return prevented;
    });
    expect(ordinary).toEqual([false, false, false, false]);
    await expect(dialog(page)).toHaveCount(0);
    await expect(page).toHaveURL('/#cases');
  });

  test('the page link opens the standalone article', async ({ page }) => {
    await openArticle(page);
    await dialog(page).getByRole('link', { name: '페이지로 보기' }).click();
    await expectCaseHeading(page.locator('main article.case h1'), 0);
    await expect(page.locator('dialog')).toHaveCount(0);
  });

  test('reloading a shared address opens the standalone article', async ({ page }) => {
    await openArticle(page);
    await page.reload();
    await expectCaseHeading(page.locator('main article.case h1'), 0);
    await expect(page.locator('dialog')).toHaveCount(0);
  });

  async function returnFromArticle(page: Page, index: number, homePath = '/#cases') {
    await expectCaseHeading(page.locator('main article.case h1'), index);
    await expect(page.locator('dialog')).toHaveCount(0);
    await page.goBack();
    const home = new HomePage(page);
    await expect(home.cases).toBeVisible();
    await home.expectScreen('cases');
    await home.expectCard(index);
    await expect(page).toHaveURL(homePath);
    await expect(dialog(page)).toHaveCount(0);
  }

  test('Back from the page link restores the cases and Forward reopens the dialog', async ({
    page,
  }) => {
    await openArticle(page);
    await dialog(page).getByRole('link', { name: '페이지로 보기' }).click();
    await returnFromArticle(page, 0);
    await page.goForward();
    await expectArticle(page, 0);
    await page.keyboard.press('Escape');
    await expect(page).toHaveURL('/#cases');
    await expect(entry(page)).toBeFocused();
    await new HomePage(page).expectScreen('cases');
  });

  test('Back after reloading the first or next article restores the cases', async ({ page }) => {
    await openArticle(page);
    await page.reload();
    await returnFromArticle(page, 0);

    // Scrolling from career leaves its fragment in the address bar.
    const home = new HomePage(page);
    await home.selectSection('career');
    await expect(page).toHaveURL('/#career');
    await home.expectScreen('career');
    await home.singleWheel(-100);
    await home.expectScreen('cases');
    await home.tabs.first().click();
    await entry(page).click();
    await expectArticle(page, 0);
    await dialog(page).locator('.next a').click();
    await expectArticle(page, 1);
    await page.reload();
    await returnFromArticle(page, 1, '/#career');
  });

  test('repeated close requests go back exactly one entry', async ({ page }) => {
    await page.goto('/resume/');
    const home = new HomePage(page);
    await home.openCases();
    for (const input of ['button', 'backdrop', 'Escape']) {
      await entry(page).click();
      await expectArticle(page, 0);
      // Send both requests in one task, before the browser can dispatch popstate.
      const calls = await dialog(page).evaluate((sheet: HTMLDialogElement, source) => {
        const original = history.back;
        let count = 0;
        history.back = () => {
          count++;
          original.call(history);
        };
        try {
          for (let i = 0; i < 2; i++) {
            if (source === 'button') sheet.querySelector<HTMLButtonElement>('.sheet-x')!.click();
            else if (source === 'backdrop') sheet.click();
            else sheet.dispatchEvent(new Event('cancel', { cancelable: true }));
          }
        } finally {
          history.back = original;
        }
        return count;
      }, input);
      expect(calls, input).toBe(1);
      await expect(page).toHaveURL('/#cases');
      await expect(dialog(page)).toHaveCount(0);
      await expect(entry(page)).toBeFocused();
      await home.expectScreen('cases');
    }
  });

  test('closing after a height change restores the cases at the new viewport size', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 1080 });
    await openArticle(page);
    await page.setViewportSize({ width: 1440, height: 700 });
    await dialog(page).getByRole('button', { name: '닫기' }).click();
    await expect(entry(page)).toBeFocused();
    await expect(page).toHaveURL('/#cases');
    await new HomePage(page).expectScreen('cases');
  });

  test('arrow keys scroll the focused code sample inside a 1000px dialog layout', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1000, height: 900 });
    await new HomePage(page).open('/#cases');
    await entry(page).click();
    await expectArticle(page, 0);
    const sample = dialog(page).locator('pre').first();
    await sample.focus();
    await expect(sample).toBeFocused();
    expect(await sample.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeGreaterThan(0);
    const offset = () => sample.evaluate((el) => el.scrollLeft);
    expect(await offset()).toBe(0);
    await page.keyboard.press('ArrowRight');
    await expect.poll(offset).toBeGreaterThan(0);
    await page.keyboard.press('ArrowLeft');
    await expect.poll(offset).toBe(0);
    await expect(entry(page)).toHaveAttribute('href', stories[0].path);
  });

  test('a failed article request falls back to a document navigation', async ({ page }) => {
    const requests: string[] = [];
    await page.route('**' + stories[0].path, (route) => {
      const type = route.request().resourceType();
      requests.push(type);
      return type === 'fetch' ? route.abort() : route.continue();
    });
    await new HomePage(page).openCases();
    await entry(page).click();
    await expectCaseHeading(page.locator('main article.case h1'), 0);
    await expect(page).toHaveURL(stories[0].path);
    expect(requests).toEqual(['fetch', 'document']);
  });

  test('a narrow layout follows the article link directly', async ({ page }) => {
    await page.setViewportSize({ width: 999, height: 820 });
    const home = new HomePage(page);
    await home.open('/#cases');
    const document = page.waitForRequest(
      (req) => req.resourceType() === 'document' && new URL(req.url()).pathname === stories[2].path,
    );
    await home.cards.nth(2).locator('.open-case').click();
    await document;
    await expectCaseHeading(page.locator('main article.case h1'), 2);
    await expect(page.locator('dialog')).toHaveCount(0);
  });

  test('the dialog cycles through seven cases with the tables for each case', async ({ page }) => {
    await openArticle(page);
    const sheet = dialog(page);
    const checks = [
      expectFilterTables,
      expectSalesTable,
      expectApiTable,
      expectReleaseTable,
      expectAutomationHistory,
    ];
    for (const [index] of stories.entries()) {
      if (index < checks.length) await checks[index](sheet);
      await sheet.locator('.next a').click();
      await expectArticle(page, (index + 1) % stories.length);
    }
  });

  test('the open dialog keeps its actions and results readable after narrowing to 320px', async ({
    page,
  }) => {
    await openArticle(page);
    await page.setViewportSize({ width: 320, height: 812 });
    const sheet = dialog(page);
    const viewPage = sheet.getByRole('link', { name: '페이지로 보기' });
    const close = sheet.getByRole('button', { name: '닫기' });
    await expect(viewPage).toBeInViewport();
    await expect(close).toBeInViewport();
    // An overflowing link can cover the close button without widening the dialog itself.
    expect(await viewPage.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    const tables = sheet.getByRole('table');
    await expect(tables).toHaveCount(2);
    for (const table of await tables.all()) await table.scrollIntoViewIfNeeded();
    const body = sheet.locator('.sheet-body');
    expect(await body.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    await close.click();
    await expect(sheet).toHaveCount(0);
  });

  test('the open dialog has no serious or critical axe violations', async ({ page }) => {
    await openArticle(page);
    await expectAccessible(page);
  });
});

test('the dialog enters with a short animation when motion is enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openArticle(page);
  await expect(dialog(page)).toHaveCSS('animation-duration', '0.34s');
});
