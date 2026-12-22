import { expect, test, type Locator } from '@playwright/test';
import { HomePage } from './pages/home';
import { accent, expectAccessible } from './pages/portfolio';

const skills = [
  {
    name: 'Playwright',
    summary: '웹 E2E·API 테스트 911개',
    work: /E2E 796개.*API 테스트 115개.*17개.*4개 서버/,
    result: /49개 → 156개.*570건.*회귀 0건.*20개.*111개/,
  },
  {
    name: 'Appium · WebdriverIO',
    summary: '태블릿 앱 실기기 자동화',
    work: /펜차트.*15개 파일.*API 결과값.*데이터.*내국인과 외국인/,
    result: /웹과 앱을 아우르는 통합 테스트/,
  },
  {
    name: 'k6',
    summary: 'WebSocket 동시 연결 3,000개',
    work: /500 → 1,000 → 2,000 → 3,000개.*접수 1,000건.*폴링.*300~400건/,
    result: /WebSocket.*문제가 사라진 것/,
  },
  {
    name: 'Postman · Chrome DevTools',
    summary: '고친 뒤 응답과 요청 확인',
    work: /Postman.*API 응답.*외부 업체.*Chrome DevTools/,
    result: /카드 수납 수정.*응답 값/,
  },
  {
    name: 'Sentry · 로그',
    summary: '장애 분석과 핫픽스 배포',
    work: /Sentry.*소스 추적.*핫픽스 배포/,
    result: /핫픽스.*정기 배포/,
  },
  {
    name: 'Jira · Slack',
    summary: '업무 알림 자동화',
    work: /등록·진행·종료.*복구.*이관 프로젝트/,
    result: /Slack 알림/,
  },
  {
    name: 'Claude · Codex · MCP',
    summary: 'AI로 원인을 좁히는 테스트',
    work: /Chrome DevTools MCP.*Claude.*appium-mcp.*Codex.*직접 판정/,
    result: /개발자와 수정 방향을 논의/,
  },
];

async function expectSelection(section: Locator, ...open: number[]) {
  const buttons = section.getByRole('button');
  await expect(buttons.and(section.locator('[aria-expanded=true]')).locator('b')).toHaveText(
    open.map((i) => skills[i].name),
  );
  const visible = section.locator('.card:visible');
  await expect(visible).toHaveCount(open.length);
  for (const [position, index] of open.entries()) {
    const panel = visible.nth(position);
    const id = await buttons.nth(index).getAttribute('aria-controls');
    expect(id).toBeTruthy();
    await expect(panel).toHaveAttribute('id', id!);
    await expect(panel.locator('.desc')).toBeVisible();
    await expect(panel.locator('.dots')).toContainText(skills[index].work);
    await expect(panel.locator('.gl')).toHaveText('얻은 것');
    await expect(panel.locator('.gain')).toContainText(skills[index].result);
  }
}

test.use({ reducedMotion: 'reduce' });

for (const viewport of [
  { width: 1100, height: 800 },
  { width: 1280, height: 700 },
  { width: 1440, height: 900 },
]) {
  test(`skill details follow the selection and fill the list height at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    const home = new HomePage(page);
    await home.open('/#skills');
    await home.expectScreen('skills');
    const section = home.main.locator('#skills');
    const buttons = section.getByRole('button');
    await expect(section.locator('.sub')).toContainText(
      '무엇을 검증할지, 어떤 값이 맞는지, 실패가 버그인지는 직접 판단합니다.',
    );
    await expect(buttons.locator('b')).toHaveText(skills.map((s) => s.name));
    await expect(buttons.locator('small')).toHaveText(skills.map((s) => s.summary));
    await buttons.last().hover();
    await expectSelection(section, 0);
    const height = await section
      .locator('.pick')
      .evaluate((el) => el.getBoundingClientRect().height);
    for (const i of skills.keys()) {
      await buttons.nth(i).click();
      await expectSelection(section, i);
      await expect(buttons.nth(i)).toHaveCSS('color', accent);
      const geometry = await section.locator('.card:visible').evaluate((card) => {
        const picker = card.parentElement!;
        const last = picker.querySelector('h3:last-of-type button')!.getBoundingClientRect();
        const rect = card.getBoundingClientRect();
        const first = card.firstElementChild!;
        const top =
          first.getBoundingClientRect().top - parseFloat(getComputedStyle(first).marginTop);
        const bottom = card.lastElementChild!.getBoundingClientRect().bottom;
        return {
          height: picker.getBoundingClientRect().height,
          bottomGap: Math.abs(last.bottom - rect.bottom),
          centerOffset: Math.abs((top + bottom - rect.top - rect.bottom) / 2),
        };
      });
      expect(geometry.height).toBe(height);
      expect(geometry.bottomGap).toBeLessThanOrEqual(1);
      expect(geometry.centerOffset).toBeLessThanOrEqual(1);
    }
    await home.expectScreen('skills');
    await home.expectCompanies(0);
  });
}

test('Tab, Enter and Space select skills with visible focus', async ({ page }) => {
  const home = new HomePage(page);
  await home.open('/#skills');
  const section = home.main.locator('#skills');
  const buttons = section.getByRole('button');
  await buttons.first().focus();
  for (const i of skills.keys()) {
    if (i) await home.focusNext();
    await expect(buttons.nth(i)).toBeFocused();
    await expect(buttons.nth(i)).toHaveCSS('outline-style', 'solid');
    await page.keyboard.press(i % 2 ? 'Enter' : 'Space');
    await expectSelection(section, i);
  }
  await expectAccessible(page);
});

test('mobile skills open independently and return to a single selection on desktop', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const home = new HomePage(page);
  await home.open('/#skills');
  const section = home.main.locator('#skills');
  const buttons = section.getByRole('button');
  await expectSelection(section, 0);
  for (let i = 1; i < skills.length; i++) await buttons.nth(i).click();
  await expectSelection(section, ...skills.keys());
  await expect(section.locator('h3 + .card:visible')).toHaveCount(skills.length);
  await home.verifyLayout();
  await buttons.first().click();
  await expectSelection(section, 1, 2, 3, 4, 5, 6);
  await page.setViewportSize({ width: 1280, height: 720 });
  await expectSelection(section, 1);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const width of [375, 1440]) {
    test(`all skills and outcomes are expanded at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const home = new HomePage(page);
      await home.start();
      const section = home.main.locator('#skills');
      await expectSelection(section, ...skills.keys());
      await expect(section.locator('button:disabled')).toHaveCount(skills.length);
    });
  }
});
