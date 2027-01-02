export const profile = {
  name: '김정연',
  copyrightYears: '2026–2027',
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
      { bold: 'Playwright 웹 자동화 테스트 1,162개' },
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
      ['API·부하', 'Playwright, k6'],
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
      '무엇을 검증할지, 어떤 값이 맞는지, 실패가 버그인지는 직접 판단합니다. 최근 회사에서 맡았던 역할을 토대로 핵심 역량을 정리했습니다.',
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

export const cardPayment = {
  title: '완료 알림만 뜨고 반영되지 않던 카드 수납 수정',
  paragraphs: [
    '병원에서 수납 내역을 수정하면 완료 알림은 뜨는데 실제로는 바뀌지 않는다는 문의가 들어왔습니다. 로그와 화면에서 보낸 요청 값을 확인해 보니, 카드사와 은행 이름을 제대로 저장하지 않던 백엔드 로직 때문에 카드사 값이 비어 있는 수납은 수정이 저장되지 않았습니다.',
    '원인을 개발자에게 전달하고 Postman으로 상태별 요청을 보내 응답을 확인했습니다. 수정은 야간 핫픽스로 배포했고, 배포 뒤 자동화 시나리오와 Chrome DevTools로 화면에서 넘어가는 값까지 확인했습니다.',
  ],
};

export const hotfix = {
  title: '병원 문의를 핫픽스와 정기 배포로 나눈 기준',
  paragraphs: [
    'CS팀으로 들어온 문의는 먼저 재현했습니다. 데이터 문제는 백엔드 개발자와 로그를 보며 DB에서 어떤 순서로 처리됐는지 추적했고, 화면 문제는 병원이 쓴 메뉴에서 같은 가격과 조건으로 다시 해보며 브라우저 같은 환경 차이도 확인했습니다.',
    '핫픽스 여부는 개발자와 상황을 판단한 뒤 팀장, 기획팀장과 상의해 정했습니다. 바로 고칠 수 있어도 부작용이 걱정되면 임시 수정을 먼저 배포하고, 정확한 수정은 2차 핫픽스나 정기 배포로 나누자고 제안했습니다. 개발 팀장이 다른 방법을 내면 함께 비교해 정했고, 자주 쓰지 않는 메뉴이거나 병원도 급하지 않은 건은 수정 기간을 정해 다음 정기 배포에 넣었습니다.',
  ],
};
