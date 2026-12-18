export const career = [
  {
    name: 'GC메디아이',
    period: '2025.01 – 2026.10',
    summary: '병원용 CRM의 유일한 QA로 테스트부터 배포 확인까지 책임졌습니다.',
    scope: [
      {
        title: '웹 자동화',
        body: 'Playwright 테스트 911개를 서버별 사본 없이 하나의 구조로 구축. 조회와 통계 값까지 비교',
      },
      {
        title: '앱 자동화',
        body: 'Appium으로 Galaxy Tab 실기기에서 고객, 예약, 문진, 차트 필기 흐름을 확인',
      },
      {
        title: 'API 테스트',
        body: '응답 상태와 값을 확인하고, 조회 제한과 비정상 접근 차단을 정상, 경계, 오류 값으로 검증',
      },
      {
        title: '부하 테스트',
        body: 'k6로 WebSocket 동시 연결을 3,000개까지 늘리고, 접수 1,000건 이상에서 화면 속도를 확인',
      },
      {
        title: '핫픽스 배포',
        body: '배포할 이슈와 부작용 확인, 야간 백엔드 배포 진행, 종료 보고와 CS팀 안내까지 담당',
      },
      {
        title: '장애와 CS',
        body: 'Sentry와 로그로 발생 지점을 찾아 개발자와 소스를 추적하고, 핫픽스와 정기 배포로 나눠 처리',
      },
      {
        title: '전화 연동',
        body: 'CTI 로그 분석과 대응을 전담. 통신 3사의 수신, 부재, 리콜과 동시 수신을 확인',
      },
      {
        title: '업무 알림',
        body: '핫픽스, CS, 이관 이슈의 Jira와 Slack 알림을 관리하고, 끊긴 알림을 복구',
      },
    ],
  },
  {
    name: '파인테크소프트',
    period: '2023.08 – 2024.05',
    summary: '필리핀 구인구직 플랫폼 LAHAT Jobs와 동물병원 예약 플랫폼 Zootopia를 테스트했습니다.',
    projects: [
      {
        name: 'LAHAT Jobs',
        period: '2023.08 – 2024.05',
        tasks: [
          '앱의 모든 기능과 UI 테스트',
          '전체 테스트 시나리오 작성과 관리',
          'Selenium IDE로 PC 웹과 모바일 웹 자동화 시나리오 작성, 수정, 실행',
        ],
      },
      {
        name: 'Zootopia',
        period: '2023.10 – 2024.05',
        tasks: ['앱, 모바일 웹, PC 웹 전체 테스트', 'Jira로 이슈와 버그 관리'],
      },
    ],
    tools: 'Selenium IDE, Jira',
  },
  {
    name: '케이씨에이',
    period: '2020.06 – 2022.09',
    summary: '카드사 앱을 테스트하며 QA를 시작했습니다.',
    projects: [
      {
        name: 'KB국민카드 QA',
        period: '2021.01 – 2022.09',
        tasks: [
          'KB국민카드(개인, 기업), KB Pay, Liiv Mate, 국카mall 테스트',
          'ATAM 자동화 시나리오 작성, 추가, 삭제',
          'Grafana로 자동화 결과를 확인하고 테스트 케이스에 반영',
        ],
      },
      {
        name: '휴대폰 메시지 채널 구축',
        period: '2020.09 – 2020.12',
        tasks: [
          'KB국민카드 앱의 알림 기능 개발과 업데이트 테스트',
          '프로젝트 전체 테스트 케이스 작성과 관리',
        ],
      },
    ],
    tools: 'ATAM, Grafana, Jira, Redmine, Orchestra',
  },
];
