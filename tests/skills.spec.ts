import { expect, test, type Locator } from '@playwright/test';
import { HomePage } from './pages/home';
import { accent, expectAccessible } from './pages/portfolio';

const skills = [
  {
    name: 'Playwright',
    work: [
      /^화면 시나리오 E2E 882개/,
      /^API 요청 테스트 280개: AI 대량 조회 방어 로직 검증/,
      /시나리오 하나.*4개 서버/,
      /테스트 데이터.*요청과 저장된 값.*다시 계산한 값/,
    ],
  },
  {
    name: 'Appium',
    work: [/펜차트.*15개 파일/, /API 결과값.*데이터/, /내국인과 외국인/],
  },
  {
    name: 'k6',
    work: [
      /500 → 1,000 → 2,000 → 3,000개/,
      /접수 1,000건/,
      /폴링.*300~400건.*WebSocket으로 바뀐 뒤.*사라진/,
    ],
  },
  {
    name: 'Chrome DevTools · Postman',
    description: '화면에 나온 알림만 믿지 않고, 실제로 오간 요청과 응답으로 확인',
    work: [
      /Chrome DevTools.*요청 값과 응답.*카드 수납 수정 핫픽스 뒤 저장 값.*같은 목록.*사라졌는지/,
      /Postman.*카드사 값이 비어.*상태별 응답 확인/,
      /외부 업체 연동.*화면이 나오기 전 Postman.*연동 상태와 전달 값/,
    ],
  },
  {
    name: 'Sentry · 로그',
    work: [
      /Sentry.*소스 추적/,
      /간헐적.*브라우저.*클라이언트/,
      /핫픽스 여부.*개발자와 판단.*팀장, 기획팀장과 결정.*부작용.*임시 수정.*2차 핫픽스나 정기 배포/,
      /핫픽스 배포.*야간.*CS팀 안내/,
    ],
  },
  {
    name: 'Jira · Slack',
    work: [/등록·진행·종료/, /복구/, /이관 프로젝트/],
  },
  {
    name: 'Claude · Codex · MCP',
    work: [/Chrome DevTools MCP.*Claude/, /appium-mcp/, /Codex.*직접 판정/],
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
    const { description, work } = skills[index];
    await expect(panel.locator('.desc')).toBeVisible();
    if (description) await expect(panel.locator('.desc')).toHaveText(description);
    const tasks = panel.locator('.dots > li');
    await expect(tasks).toHaveText(work);
    if (index === 0) {
      await expect(tasks.nth(0).locator('ul > li')).toHaveText([
        '535개: 조회 화면 14개의 필터와 조회 권한',
        '58개: 통계 화면 11개의 금액 비교',
        '108개: 핫픽스 회귀, 엑셀 다운로드, 통합차트',
        '100개: 자동 문자 설정',
        '31개: 모바일 접수',
        '50개: 환경설정, 예약 캘린더, 접수 등',
      ]);
      await expect(tasks.nth(1).locator('ul > li')).toHaveText([
        '111개: API 17개에 조건을 바꿔 보낸 요청',
        '104개: 목록 14곳의 가져갈 개수 제한',
        '11개: 비정상 접근 차단',
        '54개: API 54개의 요청 횟수 제한',
      ]);
    }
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
    await expect(section.locator('p.sub')).toHaveText(
      '무엇을 검증할지, 어떤 값이 맞는지, 실패가 버그인지는 직접 판단합니다. 최근 회사에서 맡았던 역할을 토대로 핵심 역량을 정리했습니다.',
    );
    await expect(buttons).toHaveText(skills.map((s) => s.name));
    await expect(buttons.locator('small')).toHaveCount(0);
    await expect(section).not.toContainText('얻은 것');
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
        const list = card.querySelector('.dots')!;
        const { rowGap, marginTop, lineHeight, fontSize } = getComputedStyle(list);
        const bottom = list.getBoundingClientRect().bottom;
        return {
          rowGap,
          marginTop,
          lineHeight: parseFloat(lineHeight) / parseFloat(fontSize),
          height: picker.getBoundingClientRect().height,
          bottomGap: Math.abs(last.bottom - rect.bottom),
          centerOffset: Math.abs((top + bottom - rect.top - rect.bottom) / 2),
        };
      });
      expect(geometry.rowGap).toBe('7px');
      expect(geometry.marginTop).toBe('8px');
      expect(geometry.lineHeight).toBeCloseTo(1.7);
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
    test(`all skill descriptions and tasks are expanded at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const home = new HomePage(page);
      await home.start();
      const section = home.main.locator('#skills');
      await expectSelection(section, ...skills.keys());
      await expect(section.locator('button:disabled')).toHaveCount(skills.length);
    });
  }
});
