import { expect, test } from '@playwright/test';
import { cardNames, HomePage } from './pages/home';
import { expectAccessible } from './pages/portfolio';

test.use({ reducedMotion: 'reduce' });

test('eight case tabs fit below the title until 1280px and beside it from 1280px', async ({
  page,
}) => {
  const home = new HomePage(page);
  await home.openCases();
  await expect(home.tabs).toHaveCount(8);
  for (const width of [1000, 1024, 1100, 1200, 1279, 1280, 1366, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await home.cases.locator('.deck-head').evaluate((head) => {
      const bar = head.querySelector('.tabbar')!;
      const title = head.querySelector('h2')!.getBoundingClientRect();
      const arrows = head.querySelector('.arrows')!.getBoundingClientRect();
      const tabs = bar.getBoundingClientRect();
      return {
        overflow: bar.scrollWidth - bar.clientWidth,
        rightGap: head.getBoundingClientRect().right - arrows.right,
        besideTitle:
          tabs.left >= title.right && tabs.right <= arrows.left && tabs.top < title.bottom,
        belowTitle: tabs.top >= Math.max(title.bottom, arrows.bottom),
        titleWithArrows:
          title.left < arrows.left && title.top < arrows.bottom && title.bottom > arrows.top,
      };
    });
    expect(layout.overflow, width + 'px').toBeLessThanOrEqual(0);
    expect(Math.abs(layout.rightGap)).toBeLessThanOrEqual(1);
    expect(layout.titleWithArrows).toBe(true);
    expect(width < 1280 ? layout.belowTitle : layout.besideTitle, width + 'px').toBe(true);
  }
});

test('each tab shows its own panel and keeps the deck at a fixed height', async ({ page }) => {
  const home = new HomePage(page);
  await home.openCases();
  await expect(home.cases.getByRole('tablist')).toHaveAccessibleName('대표 사례');
  await expect(home.tabs).toHaveText(cardNames);
  const height = await home.stage.evaluate((stage) => stage.getBoundingClientRect().height);
  const last = cardNames.length - 1;
  const previous = home.cases.getByRole('button', { name: '이전 사례' });
  const next = home.cases.getByRole('button', { name: '다음 사례' });
  for (const [index, name] of cardNames.entries()) {
    const tab = home.tabs.nth(index);
    await tab.click();
    await home.expectCard(index);
    await expect(home.cases.getByRole('tabpanel')).toHaveAccessibleName(name);
    await expect(home.stage.locator('.slide:visible')).toHaveCount(1);
    const panelId = await home.cards.nth(index).getAttribute('id');
    await expect(tab).toHaveAttribute('aria-controls', panelId!);
    expect(await home.tabs.evaluateAll((tabs) => tabs.map((t) => t.tabIndex))).toEqual(
      cardNames.map((_, i) => (i === index ? 0 : -1)),
    );
    await expect(previous).toHaveAttribute('aria-disabled', String(index === 0));
    await expect(next).toHaveAttribute('aria-disabled', String(index === last));
    expect(await home.stage.evaluate((stage) => stage.getBoundingClientRect().height)).toBe(height);
    await home.expectScreen('cases');
    await expect(page).toHaveURL('/#cases');
  }

  // aria-disabled controls still receive clicks, so exercise the boundaries explicitly.
  await next.evaluate((button: HTMLButtonElement) => button.click());
  await home.expectCard(last);
  await previous.click();
  await home.expectCard(last - 1);
  await home.tabs.first().click();
  await previous.evaluate((button: HTMLButtonElement) => button.click());
  await home.expectCard(0);
  await next.click();
  await home.expectCard(1);
  expect(await home.stage.evaluate((stage) => stage.getAnimations({ subtree: true }).length)).toBe(
    0,
  );
});

test('keyboard navigation moves focus with the selected tab and respects both ends', async ({
  page,
}) => {
  const home = new HomePage(page);
  await home.openCases();
  await home.tabs.first().focus();
  const last = cardNames.length - 1;
  const steps: [string, number][] = [
    ['ArrowLeft', 0],
    ['ArrowRight', 1],
    ['End', last],
    ['ArrowRight', last],
    ['ArrowLeft', last - 1],
    ['Home', 0],
  ];
  for (const [key, index] of steps) {
    await page.keyboard.press(key);
    await home.expectCard(index);
    await expect(home.tabs.nth(index)).toBeFocused();
  }
  await home.cases.getByRole('button', { name: '다음 사례' }).focus();
  await page.keyboard.press('ArrowRight');
  await home.expectCard(1);
  await page.keyboard.press('ArrowLeft');
  await home.expectCard(0);
  await home.expectScreen('cases');
});

test('a selected case has no serious or critical axe violations', async ({ page }) => {
  const home = new HomePage(page);
  await home.openCases();
  await home.tabs.nth(2).click();
  await home.expectCard(2);
  await expectAccessible(page);
});

test('horizontal wheel gestures belong to the card area where they start', async ({ page }) => {
  const home = new HomePage(page);
  await home.openCases();
  // Keep both events in a single browser task so the pointer can cross the edge mid-swipe.
  const handled = await home.cases.evaluate((section) => {
    const stage = section.querySelector('.deck-stage')!;
    return [section, stage].map((target, index) => {
      const wheel = new WheelEvent('wheel', {
        deltaX: index ? -80 : 80,
        cancelable: true,
        bubbles: true,
      });
      target.dispatchEvent(wheel);
      return wheel.defaultPrevented;
    });
  });
  expect(handled).toEqual([false, false]);
  await home.expectCard(0);
  await home.expectScreen('cases');
});

test('horizontal wheel input on the deck changes the card without leaving the section', async ({
  page,
}) => {
  const home = new HomePage(page);
  await home.openCases();
  await home.stage.hover();
  await page.mouse.wheel(100, 0);
  await home.expectCard(1);
  await home.expectScreen('cases');
  await page.mouse.wheel(-100, 0);
  await home.expectCard(0);
  await home.expectScreen('cases');
});

const swipes: { name: string; inputs: [number, number][] }[] = [
  {
    name: 'vertical swipe ending in horizontal drift',
    inputs: [
      [0, 92],
      [0, 70],
      [1, 40],
      [-2, 16],
      [1, 5],
      [2, 1],
      [-2, 0],
      [1, 0],
      [0, 1],
    ],
  },
  {
    name: 'horizontal swipe with vertical drift',
    inputs: [
      [96, 1],
      [72, -2],
      [48, 1],
      [26, -1],
      [13, 2],
      [2, 3],
      [1, -2],
      [0, 1],
    ],
  },
  {
    name: 'horizontal swipe with an uneven start',
    inputs: [
      [2, -3],
      [5, 2],
      [10, -1],
      [18, 2],
      [26, 3],
      [30, -2],
      [26, 2],
      [20, -1],
    ],
  },
];

for (const { name, inputs } of swipes) {
  test(`a ${name} advances exactly one card`, async ({ page }) => {
    const home = new HomePage(page);
    await home.openCases();
    await home.tabs.nth(2).click();
    const changes = await home.stage.evaluate((stage, deltas) => {
      const positions: number[] = [];
      for (const [deltaX, deltaY] of deltas) {
        const event = new WheelEvent('wheel', { deltaX, deltaY, cancelable: true, bubbles: true });
        stage.dispatchEvent(event);
        const index = Array.from(stage.children).findIndex((card) => card.classList.contains('on'));
        if (positions.at(-1) !== index) positions.push(index);
      }
      return positions;
    }, inputs);
    expect(changes.filter((index) => index !== 2)).toEqual([3]);
    await home.expectCard(3);
    await home.expectScreen('cases');
  });
}

test('the deck clips transitions without widening the page on any frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const home = new HomePage(page);
  await home.openCases();
  await expect(home.stage).toHaveCSS('overflow-x', 'clip');
  const transition = await home.cases.evaluate(async (section) => {
    const root = document.documentElement;
    const cards = section.querySelectorAll<HTMLElement>('.slide');
    const tabs = section.querySelectorAll<HTMLButtonElement>('[role=tab]');
    tabs[1].click();
    const effects = [...cards[0].getAnimations(), ...cards[1].getAnimations()];
    const widths = [root.scrollWidth - root.clientWidth];
    while (effects.some((a) => a.playState === 'running' || a.pending)) {
      await new Promise(requestAnimationFrame);
      widths.push(root.scrollWidth - root.clientWidth);
    }
    return { animations: effects.length, maxOverflow: Math.max(...widths) };
  });
  expect(transition).toEqual({ animations: 2, maxOverflow: 0 });
  await home.expectCard(1);
  await expect(home.cards.first()).toBeHidden();
});

for (const width of [320, 390]) {
  test(`all eight cards stack vertically at ${width}px without horizontal overflow`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    const home = new HomePage(page);
    await home.start();
    await home.expectStackedCards();
    await home.verifyLayout();
  });
}
