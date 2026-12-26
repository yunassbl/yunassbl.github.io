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
    '백엔드 API를 Flask에서 FastAPI로 옮기는 대규모 배포 전, 스테이징에서 하루 동안 자동화 약 570건을 혼자 다시 확인해 최종 실패 0건(기준 데이터가 없는 1건 제외)',
    '조회 화면 14개의 검색 필터를 고정 데이터, 실제 요청과 대조해 화면에서만 선택되고 요청에서는 빠진 조건을 발견. 대규모 배포 전 하루에 445개를 실행해 최종 모두 통과',
    '매출 통계를 수납 내역으로 다시 계산해 비교. 할인 전 청구액을 매출로 잡던 통계 화면 4~5곳의 계산식을 찾아 정기 배포 전에 수정 요청, 통계 테스트 58개가 스테이징과 운영 서버에서 최종 모두 통과',
    '수정이 반영되지 않던 카드 수납 문의를 로그와 요청 값으로 추적해 카드사 값이 저장되지 않던 원인을 찾고, 야간 핫픽스 뒤 다시 확인',
    '대량 조회 장애 뒤 들어간 방어 로직을 API 요청 테스트 226개로 검증',
    '서버별로 나뉘어 있던 자동화 테스트를 하나의 구조로 통합. 시나리오 파일이 49개에서 156개로 늘어나는 동안 서버별 사본 없이 운영',
    '태블릿 앱의 필기와 카메라 문제를 직접 수정해 배포에 반영',
  ],
  tools: [
    ['웹 자동화', 'Playwright, Selenium IDE, ATAM'],
    ['앱 자동화', 'Appium, ATAM'],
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
