---
title: 서버마다 따로 짜던 테스트를 하나로 합친 자동화 구조
short: 자동화 구조
description: 서버마다 시나리오를 따로 두면 화면이 바뀔 때마다 같은 수정을 여러 번 해야 했습니다. 시나리오는 하나만 두고 서버마다 다른 부분만 나눠 처리했습니다.
cardSituation: "처음에는 테스트, 스테이징, 운영 서버용 시나리오를 따로 만들었습니다. 화면 하나가 바뀌면 세 곳을 고쳐야 해서 오래 유지하기 어렵다고 판단했습니다."
tag: Playwright, Page Object Model, 서버별 환경 파일
role: 문제 판단, 기획과 구조 설계, 서버별 실행과 확인. 통합 코드는 스펙에 맞춰 Codex가 작성
environment: 병원용 CRM 웹, 개발·테스트·스테이징·운영 서버
story:
  - - 문제
    - 같은 시나리오 32개가 서버별로 세 벌씩 있었고, 내용이 똑같은 파일은 하나도 없었습니다. 운영 서버에는 배너가 3~4개까지 떠서 스테이징에서 통과한 코드가 그대로 통하지 않았습니다.
  - - 한 일
    - 시나리오는 하나만 두고 접속 정보는 서버별 환경 파일로 나눴습니다. 배너처럼 서버마다 다른 부분은 조건 분기와 반복으로 처리했습니다.
  - - 결과
    - 서버 이름만 바꿔 같은 시나리오를 실행합니다. 서버를 하나씩 돌며 어디서나 통하는 로케이터와 설정값을 찾아 맞췄습니다.
situationTitle: 처음 구조
situation: 자동화 시나리오 개발에는 원래 관심이 많았습니다. 파인테크소프트에서 Selenium을 TypeScript로 조금씩 짜 보다가, 녹화로 로케이터를 쉽게 찾고 필요한 부분에만 조건을 넣을 수 있는 Selenium IDE로 옮겼습니다. GC메디아이에서 QA를 혼자 맡으면서도 처음에는 같은 방식으로 시작했고, Playwright를 알게 된 뒤로는 Playwright를 주로 썼습니다. Playwright Inspector로 로케이터를 직접 찾고 로케이터만 바꿔 넣으면 되는 공통 동작을 만들어 여러 시나리오에서 가져다 쓰며 구조를 조금씩 잡았습니다.
---

서버마다 화면이 조금씩 달라서 한 서버에서 통과한 코드가 다른 서버에서는 실패했습니다. 그래서 2025년에는 테스트, 스테이징, 운영 서버용 시나리오를 폴더로 나눠 작성했습니다.

## 한계

세 폴더의 시나리오 파일은 모두 122개였습니다. 그중 32개 시나리오는 서버별로 세 벌씩 있었고, 내용이 똑같은 파일은 하나도 없었습니다. 화면 하나가 바뀌면 서로 다른 파일 세 개를 각각 고쳐야 했습니다.

이후 Codex를 쓰기 시작하면서 작업 속도가 붙었고, Claude도 써 보면서 기획·설계·검증은 Claude와, 개발은 Codex와 나누는 방식이 가장 잘 맞는다는 걸 알게 됐습니다. 시나리오를 빨리 늘릴 수 있게 된 만큼, 같은 수정을 세 번씩 해야 하는 이 구조로는 오래 유지하기 어렵다고 판단했습니다.

## 다시 설계

따로 시간을 잡아 구조부터 다시 정했습니다. 프로젝트 전체의 로직과 구성을 살펴보니, 시나리오는 하나로 두고 서버마다 다른 값만 환경 파일로 나누면 충분했습니다. Claude와 기획하고 설계한 내용을 스펙으로 정리했고, 코드는 그 스펙에 맞춰 Codex가 작성했습니다.

<div class="ab">
  <div class="b">
    <b>처음 구조</b>
    <ol>
      <li>테스트 서버용 시나리오</li>
      <li>스테이징용 시나리오</li>
      <li>운영 서버용 시나리오</li>
    </ol>
  </div>
  <div class="a">
    <b>바꾼 구조</b>
    <ol>
      <li>시나리오는 하나</li>
      <li>접속 주소와 계정은 서버별 환경 파일</li>
      <li>실행할 때 서버 이름만 지정</li>
    </ol>
  </div>
</div>

<pre tabindex="0"><code><span class="c"># 같은 시나리오를 서버 이름만 바꿔 실행</span>
TEST_SERVER=staging npx playwright test
TEST_SERVER=prod npx playwright test</code></pre>

## 서버마다 다른 부분 맞추기

합친 시나리오를 서버마다 하나씩 실행하면서, 결과가 달라지는 부분을 찾아 맞췄습니다.

<ul class="pairs">
  <li class="h"><span>서버마다 달랐던 것</span><span>맞춘 방법</span></li>
  <li><span>운영 서버에는 안내, 새로고침 배너가 3~4개까지 뜸</span><span>떠 있는 배너를 확인해 닫고, 남아 있으면 다시 시도</span></li>
  <li><span>스테이징은 데이터가 많아 응답이 느림</span><span>화면에 나타날 때까지 기다리고, 이동에 실패하면 다시 시도</span></li>
  <li><span>콤보박스 항목과 내부 ID가 서버마다 다름</span><span>서버마다 같은 이름의 고정 데이터를 두고, ID 대신 화면에 보이는 이름으로 검색해 선택</span></li>
  <li><span>같은 요소가 서버에 따라 다르게 잡힘</span><span>서버를 하나씩 돌며 어디서나 통하는 로케이터를 찾아 교체</span></li>
</ul>

<pre tabindex="0"><code><span class="b">// 수정 전: 서버마다 다른 코드</span>
await expect(banner).toBeVisible();         // 스테이징
await expect(banner.nth(1)).toBeVisible();  // 운영

<span class="a">// 수정 후: 떠 있는 것을 모두 닫고, 남아 있으면 다시 시도</span>
for (let attempt = 1; attempt &lt;= 3; attempt += 1) {
  for (const close of [popupCloseButton, bannerCloseButton]) {
    if (await close.isVisible()) await close.click();
  }
  if (!(await overlay.isVisible())) break;
  await expect(loading).toBeHidden();  <span class="c">// 화면이 다 뜬 뒤 다시 확인</span>
}</code></pre>
<p class="dim small">이 페이지의 코드는 회사 테스트 코드가 아니라, 같은 방식을 보여주려고 새로 쓴 예시입니다.</p>

## 결과

2026년 6월에 하나로 합친 직후 시나리오 파일은 49개였습니다. 그때까지 업무 틈틈이 직접 만들어 온 시나리오입니다. 합친 뒤로는 시나리오를 한 번만 작성하면 되고, 설계는 Claude와, 코드는 Codex와 나눠 맡으면서 약 6주 만에 156개, 2026년 9월에는 215개까지 늘었습니다.

그동안 서버별 사본은 만들지 않았고, 새 시나리오는 여러 서버에서 그대로 다시 씁니다. 설정을 바꾸는 테스트처럼 운영 서버에서 실행하면 안 되는 것은 대상에서 제외했습니다.
