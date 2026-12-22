import { profile, ui } from './site';
import { featuredApp, projects } from './projects';

const preparing = projects.filter((project) => !project.demo);
const upcomingLines = preparing.length
  ? [
      `${preparing.map((p) => p.title).join(', ')}: ${preparing.map((p) => p.resume).join(', ')} (${ui.upcoming})`,
    ]
  : [];

export const resume = {
  title: `${profile.name} ${ui.resume}`,
  summary: profile.intro.join(' '),
  print: '인쇄하거나 PDF로 저장',
  highlights: '주요 성과',
  career: '경력',
  projects: '개인 프로젝트',
  achievements: [
    '백엔드 API를 Flask에서 FastAPI로 옮기는 대규모 배포 전, 스테이징에서 하루 동안 자동화 약 570건을 혼자 다시 확인해 남은 회귀 0건',
    '조회 화면 14개의 검색 필터를 고정 데이터, 실제 요청과 대조해 화면에서만 선택되고 요청에서는 빠진 조건을 발견. 대규모 배포 전 하루에 445개를 실행해 최종 모두 통과',
    '매출 통계를 수납 내역으로 다시 계산해 비교. 청구액이 두 배로 나온 실패가 테스트 데이터 중복임을 가려내고, 통계 테스트 58개가 스테이징과 운영 서버에서 최종 모두 통과',
    '잘못된 조회 요청을 막는 API 17개를 테스트 111개로 검증',
    '서버별로 나뉘어 있던 자동화 테스트를 하나의 구조로 통합. 시나리오 파일이 49개에서 156개로 늘어나는 동안 서버별 사본 없이 운영',
    '태블릿 앱의 필기와 카메라 문제를 직접 수정해 배포에 반영',
    'k6로 WebSocket 동시 연결을 3,000개까지 늘려 부하 테스트',
  ],
  tools: [
    ['웹 자동화', 'Playwright, Selenium IDE, ATAM'],
    ['앱 자동화', 'Appium, WebdriverIO, ATAM'],
    ['API 테스트', 'Playwright, Postman'],
    ['부하 테스트', 'k6, Playwright'],
    ['분석', 'Sentry, Chrome DevTools, Grafana'],
    ['협업', 'Jira, Slack, Microsoft Teams, Redmine, Orchestra'],
    ['AI', 'Claude, Codex, MCP'],
  ],
  projectLines: [
    `${featuredApp.title}: ${featuredApp.resume} (${ui.upcoming})`,
    ...projects
      .filter((project) => project.demo)
      .map((project) => `${project.title}: ${project.resume}`),
    ...upcomingLines,
  ],
};
