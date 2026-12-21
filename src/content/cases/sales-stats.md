---
title: 매출 통계를 수납 내역으로 다시 계산한 검증
short: 매출 통계
description: 통계 화면의 합계가 그럴듯해 보여도 맞다는 보장은 없습니다. 원본인 수납 내역으로 다시 계산해 비교했고, 청구액이 두 배로 나온 실패가 통계 버그가 아니라 테스트 데이터 문제라는 것을 가려냈습니다.
summary: 통계 화면의 합계를 그대로 믿지 않고, 원본인 수납 내역에서 값을 가져와 다시 계산했습니다.
tag: Playwright, 프론트엔드·백엔드 코드 대조
role: 비교 기준 설계, 계산식 확인, 실패 원인 판정. 테스트 코드는 Codex와 작성
environment: 병원용 CRM 웹, 운영 서버까지 확인
facts:
  - - 58개
    - 통계 테스트, 스테이징과 운영 서버 모두 통과
  - - 2배
    - 청구액이 두 배로 나온 실패, 원인은 테스트 데이터 중복
  - - 4가지
    - 결제 수단마다 수납액에서 환불액을 빼서 대조
story:
  - - 기준 정하기
    - 프론트엔드와 백엔드 코드에서 계산 방식을 확인하고, 어떤 값을 더하고 빼는 게 맞는지 백엔드 개발자와 맞췄습니다.
  - - 대조한 것
    - 카드 매출이 카드 수납액에서 카드 환불액을 뺀 값과 같은지 보는 식으로, 결제 수단과 기간별로 하나씩 비교했습니다.
  - - 가려낸 것
    - 청구액이 정확히 두 배로 나온 실패는 통계 버그가 아니라 테스트 데이터 중복이었습니다. 데이터를 바로잡은 뒤 58개가 스테이징과 운영 서버에서 모두 통과했습니다.
situation: 병원은 통계 화면에서 매출과 환불, 할인, 상담사별 실적을 확인합니다. 같은 돈을 여러 화면이 서로 다른 기준으로 보여주기 때문에, 숫자가 어긋나도 한 화면만 봐서는 알기 어렵습니다.
---

## 기준 정하기

먼저 프론트엔드와 백엔드 코드를 보며 각 숫자가 어떤 값으로 계산되는지 확인했습니다. 그다음 이 값과 이 값을 더하거나 뺀 결과가 나오는 게 맞는지 백엔드 개발자에게 물어보고 계산식을 정했습니다.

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

## 실패 원인 나누기

스테이징에서 처음 돌렸을 때 58개 중 5개가 실패했습니다. 그중에는 청구액이 정확히 두 배로 나온 항목도 있었습니다. 통계 계산이 잘못된 것이 아니라 테스트용 수납 데이터가 중복으로 쌓인 것이 원인이었습니다.

## 결과

데이터를 바로잡고 다시 돌려 스테이징과 운영 서버에서 58개가 모두 통과했습니다. 매출 외에 내원 경로, 상담사, 의사, 고객, 지역별 통계도 포함한 결과입니다.
