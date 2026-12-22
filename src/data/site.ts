export const profile = {
  name: '김정연',
  role: 'QA 엔지니어',
  title: '김정연 | QA Engineer',
  email: 'jjjyyun@gmail.com',
  github: 'https://github.com/yunassbl',
  repository: 'https://github.com/yunassbl/yunassbl.github.io',
  headline: '원인은 코드에서 찾고, 해결은 테스트로 증명합니다.',
  intro: [
    'QA로 5년 일했고, 최근에는 병원용 CRM의 유일한 QA였습니다.',
    '검색 필터와 매출 통계 검증, API와 앱 테스트, 핫픽스 배포 확인을 직접 책임졌습니다.',
  ],
  biography: [
    [
      'QA로 5년 일했습니다. 최근에는 GC메디아이에서 ',
      { bold: '병원용 CRM의 유일한 QA' },
      '로 웹, 모바일 웹, 앱, 어드민의 테스트부터 배포 확인까지 맡았습니다.',
    ],
    [
      { bold: 'Playwright 웹 자동화 테스트 911개' },
      '를 서버별 사본 없이 하나의 구조로 만들고, 화면에 보이는 값만 보지 않고 ',
      { bold: '요청과 저장된 값, 통계 값까지' },
      ' 맞춰봤습니다. 장애가 나면 Sentry와 로그로 발생 지점을 찾아 개발자와 함께 소스를 추적했습니다.',
    ],
  ],
  brief: {
    product: '최근 맡은 제품',
    description: '병원용 CRM',
    platforms: ['웹', '모바일 웹', '앱', '어드민'],
    company: '최근 회사',
    toolLabel: '주로 쓰는 도구',
    tools: [
      ['자동화', 'Playwright, Appium'],
      ['API·부하', 'Postman, k6'],
      ['분석', 'Sentry, Chrome DevTools'],
      ['협업', 'Jira, Slack'],
      ['AI', 'Claude, Codex'],
    ],
  },
  contact: ['함께 일할 QA를 찾고 계신다면', '편하게 연락해 주세요.'],
};

export const sections = [
  { id: 'intro', label: '소개' },
  {
    id: 'skills',
    label: '핵심 역량',
    subtitle:
      '무엇을 검증할지, 어떤 값이 맞는지, 실패가 버그인지는 직접 판단합니다. 기술을 선택하면 맡은 일과 그 일로 얻은 결과를 볼 수 있습니다.',
  },
  { id: 'cases', label: '대표 사례' },
  {
    id: 'career',
    label: '경력',
    subtitle: 'QA 경력은 모두 5년입니다. 회사를 선택하면 맡았던 일을 볼 수 있습니다.',
  },
  {
    id: 'projects',
    label: '개인 프로젝트',
    subtitle:
      "문제를 전할 때 '안 돼요, 왜 그런지는 모르겠지만 파라미터가 이래요'에서 멈추지 않고 원인을 함께 좁히려면, 저도 어느 정도 개발을 알아야 한다고 생각했습니다. 그래서 웹과 앱을 직접 만들어 보기 시작했고, 여러 개인 프로젝트로 이어졌습니다.",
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
  repository: '이 사이트의 코드와 테스트',
  resume: '경력기술서',
  back: '메인으로',
  viewCases: '대표 사례 보기',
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

export const hotfix = {
  title: '병원 문의를 핫픽스와 정기 배포로 나눈 기준',
  paragraphs: [
    'CS팀으로 들어온 문의는 먼저 재현하고 우선순위를 정했습니다. 데이터 문제는 백엔드 개발자와 함께 로그를 보며 DB에서 어떤 순서로 처리됐는지 추적했습니다. 화면 문제는 백엔드에 데이터 문제가 없는지 확인을 요청해 두고, 병원이 쓴 메뉴에서 최대한 같은 가격과 조건으로 같은 동작을 해봤습니다. 재현되지 않으면 브라우저 같은 환경 차이도 확인했습니다.',
    '심각한 건은 개발자와 수정 방향을 정하고, 기획이 바뀌면 기획팀 확인을 받아 핫픽스로 배포한 뒤 운영 서버에서 다시 재현해 봤습니다. 자주 쓰지 않는 메뉴이거나 병원도 급하지 않다고 한 건은 원인을 찾은 뒤 수정 기간을 정해 다음 정기 배포에 넣었습니다.',
  ],
  tag: null,
};

export const appium = {
  title: '태블릿 앱의 주요 업무 흐름 자동화',
  paragraphs: [
    '웹앱을 React Native 앱으로 옮긴 뒤, 고객 등록부터 예약, 문진, 차트 필기까지 Galaxy Tab 실기기에서 자동으로 확인했습니다. 버튼을 전부 누르기보다 업무가 끝까지 되는지를 먼저 봤습니다.',
  ],
  tag: 'Appium, WebdriverIO',
};

export const duplicateRequest = {
  title: '같은 목록을 두 번씩 불러오던 조회 화면',
  paragraphs: [
    '백엔드 팀장이 발견한 문제를 함께 분석했습니다. 소스에서 같은 목록을 다시 요청하는 위치를 확인했고, 수정된 뒤에는 Chrome DevTools로 중복 요청이 사라졌는지 확인했습니다.',
  ],
  tag: null,
};
