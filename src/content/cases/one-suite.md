---
title: 서버마다 따로 짜던 테스트를 하나로 합친 자동화 구조
short: 자동화 구조
description: 서버마다 시나리오를 따로 두면 화면이 바뀔 때마다 같은 수정을 여러 번 해야 했습니다. 시나리오는 하나만 두고 서버마다 다른 부분만 나눠 처리했습니다.
cardSituation: "처음에는 테스트, 스테이징, 운영 서버용 시나리오를 따로 만들었습니다. 화면 하나가 바뀌면 세 곳을 고쳐야 해서 오래 유지하기 어렵다고 판단했습니다."
tag: Playwright, Page Object Model, 서버별 환경 파일
role: 문제 판단, 기획과 구조 설계, 서버별 실행과 확인. 통합 코드는 스펙에 맞춰 Codex가 작성
environment: 병원용 CRM 웹, 개발·테스트·스테이징·운영 서버
facts:
  - - 32개 × 3
    - 같은 시나리오
    - 서버 세 곳의 폴더에 세 벌씩 따로 있던 시나리오
  - - 49 → 156개
    - 시나리오 파일
    - 하나로 합친 뒤 늘어난 파일 수, 서버별 사본 없음
  - - 4곳
    - 다시 쓰는 서버
    - 개발, 테스트, 스테이징, 운영 서버에서 같은 시나리오를 씀
story:
  - - 문제
    - 같은 시나리오 32개가 서버별로 세 벌씩 있었고, 내용이 똑같은 파일은 하나도 없었습니다. 운영 서버에는 배너가 3~4개까지 떠서 스테이징에서 통과한 코드가 그대로 통하지 않았습니다.
  - - 한 일
    - 시나리오는 하나만 두고 접속 정보는 서버별 환경 파일로 나눴습니다. 배너처럼 서버마다 다른 부분은 조건 분기와 반복으로 처리했습니다.
  - - 결과
    - 서버 이름만 바꿔 같은 시나리오를 실행합니다. 서버를 하나씩 돌며 어디서나 통하는 로케이터와 설정값을 찾아 맞췄습니다.
situationTitle: 처음 구조
situation: 2025년에는 테스트, 스테이징, 운영 서버용 시나리오를 폴더로 나눠 직접 작성했습니다. 서버마다 화면이 조금씩 달라서, 한 서버에서 통과한 코드가 다른 서버에서는 실패했기 때문입니다.
---

## 한계

세 폴더의 시나리오 파일은 모두 122개였습니다. 그중 32개 시나리오는 서버별로 세 벌씩 있었고, 내용이 똑같은 파일은 하나도 없었습니다. 화면 하나가 바뀌면 서로 다른 파일 세 개를 각각 고쳐야 했습니다. 이후 Claude와 Codex도 쓰기 시작했지만, 이 구조로는 시나리오가 늘수록 유지하기 어렵다고 판단했습니다.

## 다시 설계

따로 시간을 잡아 구조부터 다시 정했습니다. Claude와 기획하고 설계한 내용을 스펙으로 정리했고, 코드는 그 스펙에 맞춰 Codex가 작성했습니다.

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

합친 직후 49개였던 시나리오 파일은 156개까지 늘었지만 서버별 사본은 만들지 않았습니다. 새 시나리오는 한 번만 작성하면 여러 서버에서 다시 쓸 수 있습니다. 설정을 바꾸는 테스트처럼 운영 서버에서 실행하면 안 되는 것은 대상에서 제외했습니다.
