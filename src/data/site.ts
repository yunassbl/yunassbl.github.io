export const profile = {
  name: '김정연',
  role: 'QA 엔지니어',
  title: '김정연 QA 포트폴리오',
  email: 'jjjyyun@gmail.com',
  github: 'https://github.com/yunassbl',
  headline: ['원인은 코드에서 찾고,', '해결은 테스트로 증명합니다.'],
  intro: [
    'QA로 5년 일했고, 최근에는 병원용 CRM의 유일한 QA였습니다.',
    '검색 필터와 매출 통계 검증, API와 앱 테스트, 핫픽스 배포 확인을 직접 책임졌습니다.',
  ],
  facts: [
    { label: '맡은 제품', lines: ['병원용 CRM의 웹, 모바일 웹,', '앱, 어드민'] },
    { label: '최근 회사', lines: ['GC메디아이', '2025.01 – 2026.10'] },
    { label: '주로 쓰는 도구', lines: ['Playwright, Appium, k6, Sentry'] },
  ],
  contact: ['함께 일할 QA를 찾고 계신다면', '편하게 연락해 주세요.'],
};

export const sections = [
  { id: 'intro', label: '소개' },
  { id: 'cases', label: '대표 사례' },
  {
    id: 'career',
    label: '경력',
    subtitle: 'QA 경력은 모두 5년입니다. 회사를 선택하면 맡았던 일을 볼 수 있습니다.',
  },
  {
    id: 'way',
    label: '일하는 방식',
    subtitle:
      '무엇을 검증할지와 실패가 버그인지는 직접 판단합니다. AI는 그 사이의 작업을 돕습니다.',
  },
  {
    id: 'projects',
    label: '개인 프로젝트',
    subtitle: '앱을 더 잘 테스트하려고 직접 만들어보기 시작했습니다.',
  },
  { id: 'contact', label: '연락처' },
] as const;

export const numberLabel = (n: number) => String(n).padStart(2, '0');

export const ui = {
  skip: '본문으로 건너뛰기',
  nav: '섹션',
  cases: '대표 사례',
  contact: '연락처',
  github: 'GitHub',
  resume: '경력기술서',
  back: '메인으로',
  viewCases: '대표 사례 보기',
  reachOut: '연락하기',
  more: '자세히 보기',
  other: '다른 사례',
  tools: '사용한 도구',
  upcoming: '출시 준비 중',
  demo: '데모',
  code: '코드',
  recent: '이 사이트의 최근 테스트',
  pending: '첫 테스트 결과를 기다리고 있습니다.',
  passed: '개 모두 통과',
  report: '리포트 보기',
  missing: '페이지를 찾을 수 없습니다.',
  missingHelp: '주소를 확인하거나 메인에서 다시 시작해 주세요.',
};

export const appium = {
  title: '태블릿 앱의 주요 업무 흐름 자동화',
  summary:
    '웹앱을 React Native 앱으로 옮긴 뒤, 고객 등록부터 예약, 문진, 차트 필기까지 Galaxy Tab 실기기에서 자동으로 확인했습니다. 버튼을 전부 누르기보다 업무가 끝까지 되는지를 먼저 봤습니다.',
  tag: 'Appium, WebdriverIO',
};

export const duplicateRequest = {
  title: '같은 목록을 두 번씩 불러오던 조회 화면',
  summary:
    '백엔드 팀장이 발견한 문제를 함께 분석했습니다. 소스에서 같은 목록을 다시 요청하는 위치를 확인했고, 수정된 뒤에는 Chrome DevTools로 중복 요청이 사라졌는지 확인했습니다.',
  tag: null,
};
