# 김정연 QA 포트폴리오

김정연의 QA 사례와 경력을 담은 Astro 정적 사이트입니다. 검색 필터와 매출 통계를 검증한 과정, 차트 필기 오류 수정, 서버별 자동화 테스트 통합, 카메라 오류 수정을 소개합니다. 사례의 코드는 검증과 수정 방식을 설명하기 위해 새로 쓴 예시입니다. 이 저장소의 테스트는 포트폴리오 사이트 자체를 검증합니다.

[사이트](https://yunassbl.github.io/) · [경력기술서](https://yunassbl.github.io/resume/) · [최근 테스트 결과](https://yunassbl.github.io/test-report.txt)

## 로컬에서 보기

Node.js 버전은 `.nvmrc`에 지정했습니다. nvm을 쓴다면 프로젝트 폴더에서 다음 명령을 실행하세요.

```sh
nvm install
npm ci
npm run dev
```

## 글과 순서 관리

- `src/content/cases/*.md`의 머리말에서 메인 요약과 상세 페이지 정보를 수정합니다. 본문에는 Markdown과 도식용 HTML을 씁니다.
- `src/data/cases.ts`의 두 배열이 대표 사례와 다른 사례의 순서를 결정합니다. 핫픽스와 정기 배포를 나눈 기준, Appium 자동화, 중복 요청 분석은 `src/data/site.ts`에 작성하고 메인의 ‘다른 사례’에 표시합니다.
- `src/data/site.ts`에서 섹션 순서와 소개, 연락처를 관리합니다. 회사별 업무, 일하는 방식, 프로젝트는 각각 `career.ts`, `way.ts`, `projects.ts`에 있습니다.
- 경력기술서(`/resume/`)는 메인과 같은 회사·프로젝트 데이터를 씁니다. 주요 성과와 도구는 `src/data/resume.ts`에서 수정합니다. 인쇄 버튼을 누르면 브라우저에서 인쇄하거나 PDF로 저장할 수 있습니다.
- `public/fonts/`에는 IBM Plex Sans KR의 400·600·700 굵기에서 필요한 글자만 추려 QA Sans로 이름을 바꾼 WOFF2 파일과 [OFL 라이선스](public/fonts/OFL.txt)가 있습니다. 새로 쓴 글자 중 파일에 없는 글자는 시스템 서체로 표시됩니다.

## 품질 검사

Chrome이 설치된 환경에서 실행합니다. 브라우저 테스트용 미리보기는 4322 포트를 사용합니다.

```sh
npx playwright install chromium webkit
npm run check
npm run build
npm test
npm run test:links
npm run test:lighthouse
npm run report
npm run test:report
npm run preview
```

Playwright의 `unit` 프로젝트는 브라우저를 열지 않고 `tests/*.unit.ts`를 한 번 실행합니다. 휠 판정 함수에 입력 시각과 스크롤 양을 직접 전달해 연속 입력, 관성 중 다시 쓸기, 방향 반전, 지연된 입력을 검증합니다. 한 번 쓸기의 세기·간격·감쇠율·흔들림을 달리한 72가지 조합도 고정된 난수 시드로 재현합니다.

Chromium과 WebKit에서는 `tests/*.spec.ts`를 실행합니다. 실제 휠 입력과 키보드로 화면 이동을 확인하고, 1280×700에서도 한 화면씩 넘기는 모드가 유지되는지 검사합니다.

휠 입력에 따라 화면이 바뀌는 두 가지 동작은 이동 직후와 500ms 뒤에 각각 확인합니다. 실행 환경에 따라 입력이 늦어지는 것을 줄이기 위해 다음과 같이 검사합니다.

- 한 번 쓸면 한 화면만 넘어가는지 확인합니다. 브라우저 안에서 크기가 점점 줄어드는 `WheelEvent` 9개를 연달아 보냅니다.
- 이동 도중 반대로 굴리면 첫 화면으로 돌아오는지 확인합니다. Playwright로 휠을 한 칸 굴린 뒤, 브라우저에서 처음으로 `scrollY > 0`인 스크롤 이벤트를 받는 순간 반대 방향의 `WheelEvent`를 보냅니다.

`tests/pagination.spec.ts`에서는 여러 브라우저가 동시에 화면을 넘길 때 캡처 부하를 줄이기 위해 연속 스크린샷을 끕니다. 실패하면 해당 시점의 스크린샷과 동작 기록, DOM 스냅샷을 저장합니다.

axe로 심각한 접근성 위반을 검사합니다. 내부 링크는 로컬 빌드에서 확인하고 외부 링크는 실제 주소에 요청합니다. 인쇄 스타일은 두 브라우저에서 확인하며, Chromium에서는 경력기술서를 배경 그래픽 없이 PDF로 출력해 A4 두 쪽 이내인지도 확인합니다. 페이지별 동작과 검증은 `tests/pages/`에 있습니다.

빌드 후 휠 판정만 확인하려면 `npx playwright test --project=unit`을 실행합니다. 실행 속도에 따라 결과가 달라지는지 확인할 때는 `npx playwright test --repeat-each=3 --workers=10`으로 전체 검사를 세 번 반복합니다. 휠과 페이지 이동만 반복할 때는 `npx playwright test tests/wheel.spec.ts tests/pagination.spec.ts --repeat-each=10 --workers=12`를 실행합니다. 리포트를 만들 때는 위의 일반 검사 순서대로 다시 실행합니다.

Lighthouse CI는 메인, 사례 5개, 경력기술서까지 7페이지를 모바일 설정으로 각각 3회 측정합니다. 페이지마다 성능, 접근성, SEO 각 항목의 최고점으로 통과 여부를 판단합니다(`optimistic`). 최소 기준은 성능 90점, 접근성 95점, SEO 95점입니다. 검색에서 제외한 404 페이지는 Playwright와 axe로 검사합니다.

## 테스트 결과와 배포

빌드 직후에는 실행 결과를 기다린다는 문구가 표시됩니다. `npm run report`는 같은 빌드에서 통과한 Playwright 테스트 수와 한국 시간 기준 실행일을 푸터에 표시하고 `dist/test-report.txt`를 만듭니다. 단위 테스트와 두 브라우저의 실행 건수를 합산하며, 로컬과 배포 사이트 모두 푸터의 ‘리포트 보기’에서 `/test-report.txt`를 엽니다.

GitHub Actions에서는 리포트 상단에 해당 실행 주소를 추가하고 실행 요약에도 같은 결과를 남깁니다. `npm run test:report`는 README 상단 링크 세 개의 경로를 로컬에서 열어 빌드한 파일과 대조합니다. 두 브라우저에서는 푸터 링크를 직접 열어 날짜, 통과 수와 목록을 대조합니다. 이 검사들은 리포트를 만든 뒤 별도로 실행하므로 푸터의 통과 수에 포함되지 않습니다. 상세 HTML 리포트는 `npx playwright show-report`로 확인할 수 있습니다.

GitHub Actions는 push와 pull request마다 검사합니다. 모든 검사를 통과한 main 브랜치의 push만 GitHub Pages에 배포합니다. 게시 대상은 `dist/`입니다.

`verify` 작업이 실패하면 그때까지 생성된 Lighthouse CI와 Playwright 리포트를 `verification-reports` 아티팩트로 14일간 보관합니다. GitHub Actions의 해당 실행 화면에서 내려받아 회차별 측정값과 테스트 실패 내역을 확인할 수 있습니다.
