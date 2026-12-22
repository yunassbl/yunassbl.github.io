export const career = [
  {
    name: 'GC메디아이',
    period: '2025.01 – 2026.10',
    projects: [
      {
        name: 'UNOCARE CRM',
        period: '2025.01 – 2026.10',
        description:
          '병원용 CRM 서비스. 웹, 모바일 웹, 앱, 어드민의 유일한 QA로 테스트부터 배포 확인까지 담당',
        tasks: [
          'Playwright 웹 자동화 테스트 911개를 서버별 사본 없이 하나의 구조로 구축. 조회와 통계 값까지 비교',
          'Appium으로 Galaxy Tab 실기기에서 고객, 예약, 문진, 차트 필기 흐름을 자동으로 확인',
          'API 응답 상태와 값을 확인하고, 잘못된 조회 요청과 비정상 접근은 막히고 정상 요청은 통과하는지 검증',
          {
            resumeOnly:
              'Postman으로 수정 배포 뒤 API 응답과 외부 업체 연동 응답을 직접 확인. 예: 완료 알림은 나오지만 카드사 값이 빠져 실제로는 반영되지 않던 카드 수납 수정',
          },
          'k6로 WebSocket 동시 연결을 3,000개까지 늘리고, 접수 1,000건 이상에서 화면 속도를 확인',
          '핫픽스 배포 담당: 배포할 이슈와 부작용 확인, 야간 백엔드 배포 진행, 종료 보고와 CS팀 안내',
          'Sentry와 로그로 장애 발생 지점을 찾아 개발자와 소스를 추적하고, 핫픽스와 정기 배포로 나눠 처리',
          'CTI(전화 연동) 로그 분석과 대응 전담. 통신 3사의 수신, 부재, 리콜과 동시 수신을 확인',
          '핫픽스, CS, 이관 이슈의 Jira와 Slack 알림을 관리하고, 끊긴 알림을 복구',
        ],
      },
    ],
    tools: 'Playwright, Selenium IDE, Appium, Postman, k6, Sentry, Jira, Slack',
  },
  {
    name: '파인테크소프트',
    period: '2023.08 – 2024.05',
    projects: [
      {
        name: 'LAHAT Jobs',
        period: '2023.08 – 2024.05',
        description: '필리핀 구인구직 플랫폼',
        tasks: [
          '앱의 모든 기능과 UI 테스트',
          '전체 테스트 시나리오 작성과 관리',
          'Selenium IDE로 PC 웹과 모바일 웹 자동화 시나리오 작성, 수정, 실행',
        ],
      },
      {
        name: 'Zootopia',
        period: '2023.10 – 2024.05',
        description: '필리핀 동물병원 예약 플랫폼',
        tasks: [
          '앱, 모바일 웹, PC 웹 전체 테스트',
          'Selenium IDE로 자동화 시나리오 작성',
          'Jira로 이슈와 버그 관리',
        ],
      },
    ],
    tools: 'Selenium IDE, Jira, Microsoft Teams',
  },
  {
    name: '케이씨에이',
    period: '2020.06 – 2022.09',
    projects: [
      {
        name: 'KB국민카드 QA',
        period: '2021.01 – 2022.09',
        description: 'KB국민카드 SI 프로젝트. 카드·결제 앱 QA',
        tasks: [
          'KB국민카드(개인, 기업), KB Pay, Liiv Mate, 국카mall 테스트',
          'ATAM 자동화 시나리오 작성, 추가, 삭제',
          'Grafana로 자동화 결과를 확인해 테스트 케이스에 반영하고, 고객사가 요청한 지표(예: Liiv Mate 메뉴별 시나리오 실행·실패 수와 실패 사유)를 DB 쿼리로 찾아 대시보드에 추가',
        ],
      },
      {
        name: '휴대폰 메시지 채널 구축',
        period: '2020.09 – 2020.12',
        description: 'KB국민카드 앱의 알림 메시지 채널 구축',
        tasks: [
          '알림 기능 개발과 업데이트 테스트',
          '알림이 제대로 도착하는지 확인하는 자동화 시나리오 작성과 유지보수',
          '프로젝트 전체 테스트 케이스 작성과 관리',
        ],
      },
    ],
    tools: 'ATAM, Grafana, Jira, Redmine, Orchestra',
  },
];
