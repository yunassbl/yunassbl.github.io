---
title: 매출 통계를 수납 내역으로 다시 계산한 검증
short: 매출 통계
description: 통계 화면의 합계가 그럴듯해 보여도 맞다는 보장은 없습니다. 원본인 수납 내역으로 다시 계산해 비교했고, 할인 전 금액을 매출로 잡던 예전 계산식을 찾아 정기 배포 전에 수정을 요청했습니다.
cardSituation: "통계 API가 Flask에서 FastAPI로 바뀌면서 통계 전체를 다시 확인해야 했습니다. 같은 돈을 여러 화면이 서로 다른 기준으로 보여주기 때문에, 숫자가 어긋나도 한 화면만 봐서는 알기 어렵습니다."
tag: Playwright, 프론트엔드·백엔드 코드 대조
role: 비교 기준 설계, 계산식 확인, 실패 원인 판정. 테스트 코드는 Codex와 작성
environment: 병원용 CRM 웹, 운영 서버까지 확인
story:
  - - 기준 정하기
    - 프론트엔드와 백엔드 코드에서 계산 방식을 확인하고, 어떤 값을 더하고 빼는 게 맞는지 백엔드 개발자와 맞췄습니다.
  - - 대조한 것
    - 카드 매출이 카드 수납액에서 카드 환불액을 뺀 값과 같은지 보는 식으로, 결제 수단과 기간별로 하나씩 비교했습니다.
  - - 찾은 것
    - 일부 통계 화면은 할인 전 청구액을 매출로 잡고 있었습니다. 남아 있던 예전 계산식을 찾아 수정을 요청했고, 고친 뒤 58개가 스테이징과 운영 서버에서 모두 통과했습니다.
situation: 병원은 통계 화면에서 매출과 환불, 할인, 상담사별 실적을 확인합니다. 통계 API가 Flask에서 FastAPI로 바뀌면서 통계 전체를 다시 확인해야 했습니다. 같은 돈을 여러 화면이 서로 다른 기준으로 보여주기 때문에, 숫자가 어긋나도 한 화면만 봐서는 알기 어렵습니다.
---

## 기준 정하기

먼저 프론트엔드와 백엔드 코드를 보며 각 숫자가 어떤 값으로 계산되는지 확인했습니다. 그다음 이 값과 이 값을 더하거나 뺀 결과가 나오는 게 맞는지 백엔드 개발자에게 물어보고 계산식을 정했습니다.

결제 내역이 없는 날짜에 새 고객을 만들고, 시술, 과세·비과세 제품, 멤버십 결제를 서버마다 같은 금액으로 미리 등록해 두었습니다. 이 기준을 AI에게 설명하고 MCP로 브라우저에 연결해, 통계 화면의 값과 수납 내역의 금액을 비교하는 테스트를 함께 짰습니다.

<ul class="pairs">
  <li class="h"><span>통계 화면의 값</span><span>수납 내역으로 다시 계산한 값</span></li>
  <li><span>카드, 계좌이체, 현금, 간편결제 매출</span><span>결제 수단별 수납액에서 환불액을 뺀 값</span></li>
  <li><span>전체 매출액, 수납액, 환불액, 할인액</span><span>같은 조건으로 검색한 수납 내역의 합계</span></li>
  <li><span>건당 매출</span><span>매출액을 매출 건수로 나눈 값</span></li>
</ul>

<pre tabindex="0"><code><span class="c">// 같은 조건으로 검색한 수납 내역에서 결제 수단별 기대값 계산</span>
const expected = {};
for (const method of ['카드', '계좌이체', '현금', '간편결제']) {
  const paid = await payments.total(method, '수납액');
  const refunded = await payments.total(method, '환불액');
  expected[`${method} 매출`] = paid - refunded;
}</code></pre>
<p class="dim small">이 페이지의 코드는 회사 테스트 코드가 아니라, 같은 방식을 보여주려고 새로 쓴 예시입니다.</p>

## 대조한 방법

<ol class="steps">
  <li>수납 내역을 날짜, 의사, 상담사 같은 조건으로 검색해 합계를 가져옴</li>
  <li>통계 화면에 같은 조건을 적용</li>
  <li>일간, 주간, 월간으로 바꿔가며 항목별로 비교</li>
  <li>표에 나온 값과 상세 창의 값이 서로 같은지 확인</li>
</ol>

<pre tabindex="0"><code>for (const [item, value] of Object.entries(expected)) {
  const shown = await stats.valueOf(period, item);  <span class="c">// 통계 화면의 값</span>
  expect(shown, `${period} ${item}`).toBe(value);   <span class="c">// 다시 계산한 값</span>
}</code></pre>

비교할 때 항목 이름을 함께 남겨서, 실패하면 어떤 기준의 어떤 금액이 다른지 바로 알 수 있습니다.

시술 단가처럼 바뀔 수 있는 값은 테스트 코드에 적어 두지 않았습니다. 실행할 때 설정 화면에서 읽어와 계산해서, 단가가 바뀌어도 항상 최신 값으로 비교합니다.

<pre tabindex="0"><code><span class="c">// 단가는 코드에 적지 않고, 실행할 때 설정 화면에서 읽어온다</span>
const price = await settings.priceOf('시술 A');
const billed = await stats.rowValue('시술 A', '청구액');

expect(billed, '시술 A 청구액').toBe(price * 2);  <span class="c">// 같은 시술을 2건 등록해 둔 경우</span></code></pre>

## 찾은 것

시나리오를 짜면서 같은 결제가 화면마다 다른 매출로 나오는 것을 발견했습니다. 100만 원짜리 시술을 10만 원 할인해 90만 원을 받았다면 값은 이렇게 나와야 합니다.

<ul class="pairs">
  <li class="h"><span>항목</span><span>나와야 하는 값</span></li>
  <li><span>청구액</span><span>100만 원</span></li>
  <li><span>할인액</span><span>10만 원</span></li>
  <li><span>매출액</span><span>90만 원, 청구액에서 할인액을 뺀 값</span></li>
  <li><span>수납액</span><span>90만 원</span></li>
</ul>

그런데 일부 통계 화면은 매출액을 100만 원으로 보여줬습니다. 백엔드 개발자와 확인해 보니, 청구액에서 할인액을 빼야 하는 곳에서 청구액만 가져오는 예전 계산식이 남아 있었습니다. 통계 메뉴 4~5곳에서 이런 계산식을 찾아 수정을 요청했고, 정기 배포 전 테스트 기간에 모두 고쳐졌습니다.

## 결과

수정된 뒤 다시 돌려 스테이징과 운영 서버에서 58개가 모두 통과했습니다. 매출 외에 내원 경로, 상담사, 의사, 고객, 지역별 통계도 포함한 결과입니다.

## 자동화 테스트 수

통계 화면 11개마다 합계와 행의 값을 수납 내역이나 미리 정한 기대값과 비교했고, 조회 기간 제한의 경계값도 따로 확인했습니다.

<table class="tally">
  <thead><tr><th scope="col">통계 화면</th><th scope="col">테스트</th></tr></thead>
  <tbody>
    <tr><th scope="row">매출 통계 (청구일 기준)</th><td>2</td></tr>
    <tr><th scope="row">최초 내원경로별 매출 현황</th><td>9</td></tr>
    <tr><th scope="row">내원경로 전환 현황</th><td>4</td></tr>
    <tr><th scope="row">신규 고객 등록 현황</th><td>9</td></tr>
    <tr><th scope="row">신규 고객 특성 (연령대)</th><td>6</td></tr>
    <tr><th scope="row">고객별 통계</th><td>2</td></tr>
    <tr><th scope="row">국가·지역별 통계</th><td>2</td></tr>
    <tr><th scope="row">상담사별 통계</th><td>2</td></tr>
    <tr><th scope="row">의사별 시/수술 통계</th><td>2</td></tr>
    <tr><th scope="row">시/수술 카테고리별 통계</th><td>2</td></tr>
    <tr><th scope="row">소개자별 통계</th><td>1</td></tr>
    <tr><th scope="row">조회 기간 제한 경계값</th><td>17</td></tr>
  </tbody>
  <tfoot><tr><th scope="row">합계</th><td>58</td></tr></tfoot>
</table>
