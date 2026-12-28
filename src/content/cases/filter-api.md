---
title: 조회 화면 14개를 고정 데이터로 대조한 검색 필터 검증
short: 검색 필터
description: 필터가 화면에 보이는 것만으로는 제대로 동작한다고 볼 수 없었습니다. 결과를 아는 데이터를 만들어 비교하고, 실제 요청과 서버 값까지 대조했습니다.
cardSituation: "조회 화면 14개를 모두 새로 만드는 리뉴얼이 정기 배포에 들어갔습니다. 병원 직원은 부서, 담당 의사, 시술 같은 조건으로 환자 기록을 찾는데, 조건 하나가 잘못 적용되면 있어야 할 기록이 빠지거나 다른 기록이 섞입니다."
tag: Playwright, 실행 기록(trace) 분석, API 재조회
role: 시나리오 설계, 테스트 데이터 준비, 결과 대조와 판정. 테스트 코드는 Codex와 작성
environment: 병원용 CRM 웹
story:
  - - 준비한 데이터
    - 결과를 미리 알 수 있도록 고정 데이터를 만들어 기준으로 썼습니다. 데이터를 등록하는 과정도 자동화했습니다.
  - - 대조한 것
    - 조건마다 검색 결과를 고정 데이터와 비교했습니다. 화면에서 끝내지 않고 실제 요청에 담긴 조건과 서버에 저장된 값까지 맞춰봤습니다.
  - - 찾은 것
    - 화면에서는 선택돼 있지만 실제 요청에서는 빠진 조건을 찾았습니다. 화면만 봤다면 놓쳤을 문제입니다.
situation: 조회 화면 14개를 모두 새로 만드는 리뉴얼이 정기 배포에 들어갔습니다. 병원 직원은 부서, 담당 의사, 시술 같은 조건으로 환자 기록을 찾고, 자주 쓰는 조건은 필터로 저장해 둡니다. 화면마다 기간 같은 기본 필터, 고객 정보 필터, 메뉴별 상세 필터가 있고, 필터는 저장·수정·삭제할 수 있으며 만들 수 있는 개수에도 제한이 있습니다.
---

조건 하나가 잘못 적용되면 있어야 할 기록이 빠지거나 다른 기록이 섞입니다.

## 기준이 되는 데이터

검색 결과가 맞는지 판단하려면 정답을 미리 알아야 합니다. 실제 데이터와 섞이지 않는 고정 데이터를 만들어 기준으로 썼고, 등록 과정도 자동화했습니다. 화면의 조건이 요청에 어떻게 담기는지는 프론트엔드와 백엔드 코드를 보며 확인했습니다.

## 조건별 비교

화면마다 조건을 하나씩 바꿔가며 같은 순서로 확인했습니다.

<ol class="steps">
  <li>조건을 골라 필터로 저장</li>
  <li>저장한 필터가 실제로 적용됐는지 확인</li>
  <li>검색해서 고정 데이터가 나오는지 비교</li>
  <li>다음 테스트에 영향이 없도록 필터 삭제</li>
</ol>

<pre tabindex="0"><code><span class="c">// 예시 데이터: 검색하면 반드시 나와야 하는 고객</span>
const fixture = { customer: '기준 고객 A', doctor: '의사 B' };
const filter = '의사 B만 보기';

try {
  await list.chooseDoctor(fixture.doctor);
  await list.saveFilter(filter);
  await list.expectFilterApplied(filter);                  <span class="c">// 저장한 필터가 적용됐는지</span>
  await list.search();
  await expect(list.row(fixture.customer)).toBeVisible();  <span class="c">// 고정 데이터가 나오는지</span>
} finally {
  await list.deleteFilter(filter);                         <span class="c">// 실패해도 필터 정리</span>
}</code></pre>
<p class="dim small">이 페이지의 코드는 회사 테스트 코드가 아니라, 같은 방식을 보여주려고 새로 쓴 예시입니다.</p>

저장한 필터는 같은 계정의 다른 테스트에도 보입니다. 중간에 실패해도 다음 테스트에 영향을 주지 않도록 삭제를 `finally`에 넣었습니다.

필터 버튼이 보인다고 조건이 적용된 것은 아닙니다. 그래서 보이는지와 적용됐는지를 따로 확인했습니다.

<pre tabindex="0"><code>async expectFilterApplied(name) {
  const chip = this.page.getByRole('button', { name, exact: true });

  await expect(chip).toBeVisible();              <span class="c">// 화면에 보이는지</span>
  await expect(chip).toHaveClass(/\bactive\b/);  <span class="c">// 실제로 적용됐는지</span>
}</code></pre>

값을 비교하는 방식은 화면에 따라 두 가지를 썼습니다. 조회 화면은 고정 데이터로 확인했습니다.

<ul class="pairs">
  <li class="h"><span>비교 방식</span><span>확인한 내용</span></li>
  <li><span>조회 화면: 고정 데이터로 비교</span><span>정해 둔 값을 검색해서 선택하고, 미리 만든 데이터가 결과에 나오는지 확인</span></li>
  <li><span>예약, 접수 등 등록 화면: 선택한 값으로 비교</span><span>콤보박스에서 임의의 항목을 고르고 그 값을 저장해 둔 뒤, 등록된 목록에 같은 값이 나오는지 확인</span></li>
</ul>

<pre tabindex="0"><code><span class="c">// 콤보박스에서 아무 항목이나 고르고, 고른 값을 기억해 둔다</span>
const doctor = await form.pickAnyOption('담당 의사');
await form.submit();

<span class="c">// 등록된 목록에 같은 값이 나오는지 확인</span>
await expect(list.cell(doctor)).toBeVisible();</code></pre>

## 없어진 값으로 저장한 필터

필터를 저장한 뒤에 그 부서가 없어지거나 직원이 퇴사할 수도 있습니다. 이 경우를 확인하려고 설정값 13종과 직원 1명을 따로 만들고, 예약부터 수납까지 화면 9개에 데이터를 등록했습니다. 조회 화면 14개에서 필터를 저장한 다음 그 값을 미사용으로 바꾸고, 완전히 삭제한 경우도 한 번 더 확인했습니다.

화면에 보이는 값과 실제로 보낸 값이 다를 수 있어서, 테스트 실행 기록을 열어 세 곳을 서로 맞춰봤습니다.

<ul class="pairs">
  <li class="h"><span>확인한 곳</span><span>확인한 결과</span></li>
  <li><span>화면의 필터</span><span>없어진 값은 비워지고, 검색 결과는 그대로 나옴</span></li>
  <li><span>조회 요청</span><span>없어진 값의 조건이 요청에서 빠짐</span></li>
  <li><span>서버에 저장된 필터</span><span>처음 저장한 값이 그대로 남아 있음</span></li>
</ul>

화면 쪽은 테스트 코드로 확인했습니다. 없어진 값의 칸은 비어 있어야 하고, 검색 결과에는 같은 고객이 그대로 나와야 합니다.

<pre tabindex="0"><code><span class="c">// 의사 B를 미사용으로 바꾼 뒤, 저장해 둔 필터를 다시 적용</span>
await list.applySavedFilter(filter);

await expect(list.doctorSelect).toHaveValue('');         <span class="c">// 없어진 값은 비워짐</span>
await list.search();
await expect(list.row(fixture.customer)).toBeVisible();  <span class="c">// 결과는 그대로</span></code></pre>

저장된 데이터가 망가진 것이 아니라, 화면이 없어진 값을 걸러내는 동작이라는 것을 확인했습니다.

## 찾은 것

<ul class="rows">
  <li>
    <h3>요청에서 빠진 검색 조건</h3>
    <p>한 화면에서 담당자 조건이 화면에도 보이고 필터에도 저장됐지만, 실제 조회 요청에는 빠져 있었습니다. 테스트 코드가 아닌 앱의 문제로 보고 기록했습니다.</p>
  </li>
  <li>
    <h3>한쪽으로만 따라오는 설정</h3>
    <p>부서를 미사용으로 바꾸면 세부 부서도 함께 바뀌지만, 다시 사용으로 바꿀 때는 따라오지 않았습니다.</p>
  </li>
</ul>

## 자동화 테스트 수

조회 화면마다 필터 조건 하나를 저장하고, 적용됐는지 확인하고, 검색 결과를 비교한 뒤 삭제하는 테스트를 하나씩 두었습니다.

<table class="tally count">
  <thead><tr><th scope="col">조회 화면</th><th scope="col">기본 필터</th><th scope="col">고객 정보</th><th scope="col">메뉴별 상세</th><th scope="col">합계</th></tr></thead>
  <tbody>
    <tr><th scope="row">조회 화면 1</th><td>3</td><td>18</td><td>16</td><td>37</td></tr>
    <tr><th scope="row">조회 화면 2</th><td>3</td><td>18</td><td>12</td><td>33</td></tr>
    <tr><th scope="row">조회 화면 3</th><td>3</td><td>18</td><td>11</td><td>32</td></tr>
    <tr><th scope="row">조회 화면 4</th><td>3</td><td>18</td><td>10</td><td>31</td></tr>
    <tr><th scope="row">조회 화면 5</th><td>3</td><td>–</td><td>19</td><td>22</td></tr>
    <tr><th scope="row">조회 화면 6</th><td>3</td><td>18</td><td>9</td><td>30</td></tr>
    <tr><th scope="row">조회 화면 7</th><td>3</td><td>18</td><td>9</td><td>30</td></tr>
    <tr><th scope="row">조회 화면 8</th><td>3</td><td>18</td><td>16</td><td>37</td></tr>
    <tr><th scope="row">조회 화면 9</th><td>3</td><td>18</td><td>18</td><td>39</td></tr>
    <tr><th scope="row">조회 화면 10</th><td>3</td><td>18</td><td>10</td><td>31</td></tr>
    <tr><th scope="row">조회 화면 11</th><td>3</td><td>18</td><td>9</td><td>30</td></tr>
    <tr><th scope="row">조회 화면 12</th><td>3</td><td>18</td><td>9</td><td>30</td></tr>
    <tr><th scope="row">조회 화면 13</th><td>3</td><td>18</td><td>11</td><td>32</td></tr>
    <tr><th scope="row">조회 화면 14</th><td>3</td><td>18</td><td>10</td><td>31</td></tr>
  </tbody>
  <tfoot><tr><th scope="row">14개 화면</th><td>42</td><td>234</td><td>169</td><td>445</td></tr></tfoot>
</table>

<p class="dim small">화면마다 기본 흐름을 확인하는 테스트도 1개씩(14개) 따로 있습니다. 필터 445개는 대규모 배포 전 하루 동안 다시 돌린 조회 필터 회귀(대표 사례 4)와 같은 묶음입니다.</p>

필터와 함께 확인한 것도 있습니다.

<table class="tally">
  <thead><tr><th scope="col">함께 확인한 것</th><th scope="col">테스트</th></tr></thead>
  <tbody>
    <tr><th scope="row">저장한 필터의 값을 미사용·삭제했을 때<span>조회 화면 14개</span></th><td>28</td></tr>
    <tr><th scope="row">기간별 조회 권한<span>화면 10개 × 기간 단위 4개</span></th><td>40</td></tr>
    <tr><th scope="row">엑셀 다운로드<span>화면 15개</span></th><td>22</td></tr>
    <tr><th scope="row">고정한 필터의 중복 요청<span>핫픽스 회귀, 조회 화면 14개</span></th><td>14</td></tr>
  </tbody>
</table>
