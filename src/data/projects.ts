export const featuredApp = {
  title: '그냥 챙겨요',
  body: '직접 기획하고 만들고 있는 복약 앱입니다. 알림과 기록 외에, 약에 대해 AI에게 물어보거나 AI와 상담할 수 있습니다. 만들면서 자정을 넘긴 체크, 시간대 변경, 알림 권한 거부처럼 놓치기 쉬운 상황을 테스트로 정리했습니다.',
  resume: '직접 만드는 복약 알림과 AI 상담 앱',
};

const forFun = {
  title: '그냥 뭐하지?',
  body: "'오늘 뭐 먹지' 같은 사소한 고민을 AI로 골라주는 Svelte 웹 서비스.",
  demo: 'https://just-forfun.vercel.app/',
  repo: 'https://github.com/yunassbl/just_forfun',
};

const templates = [
  {
    title: 'Just Admin',
    body: '누구나 쓸 수 있는 React 관리자 화면 템플릿.',
    demo: 'https://yunassbl.github.io/just_admin/',
    repo: 'https://github.com/yunassbl/just_admin',
  },
  {
    title: 'Just Portfolio',
    body: 'Flutter Web으로 만든 포트폴리오 템플릿.',
    demo: 'https://yunassbl.github.io/just_portfolio/',
    repo: 'https://github.com/yunassbl/just_portfolio',
  },
];

export const projects = [forFun, ...templates];

// 인쇄할 때 두 쪽에 들어가도록 공개 템플릿은 한 줄로 소개한다.
export const publishedProjectLines = [
  `${forFun.title}: Svelte와 AI로 만든 추천 웹 서비스 공개`,
  `${templates.map((project) => project.title).join(', ')}: React·Flutter Web 템플릿 공개`,
];
