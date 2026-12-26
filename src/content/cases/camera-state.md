---
title: 다시 열리지 않던 카메라
short: 카메라
description: 카메라로 한 번 촬영하고 돌아오면, 다른 차트에서는 카메라가 다시 열리지 않았습니다. 원인을 찾아 직접 수정하겠다고 제안했고, 배포한 뒤 병원 확인까지 이어졌습니다.
cardSituation: "카메라로 한 번 촬영하고 돌아오면, 다른 차트에서는 카메라가 다시 열리지 않았습니다."
tag: React Native, Expo, 상태 머신
role: 원인 분석, 수정 제안, AI를 활용한 코드 수정, 로컬 테스트, 배포 후 확인
environment: 병원용 CRM 태블릿 앱
story:
  - - 원인
    - AI를 활용해 소스를 분석했습니다. 촬영을 마치고 돌아와도 앱은 카메라가 계속 실행 중이라고 기억하고 있었습니다.
  - - 직접 수정한 것
    - 일정이 촉박해 직접 수정해 보겠다고 제안했습니다. 실행 여부만 기억하던 상태를 세 단계로 나누고, 맥북에 앱을 띄워 확인했습니다.
  - - 결과
    - 개발자와 다시 확인한 뒤 배포했고, 이후 병원에서 문제없이 쓰고 있다는 연락을 전달받았습니다.
situationTitle: 배경
situation: 처음에는 앱 안에 내장된 카메라를 썼습니다. 열고 닫는 데는 문제가 없었지만 촬영할 때 확대와 축소가 되지 않았습니다. 개발자에게 확인해 보니 내장 카메라가 지원하지 않는 기능이었고, 태블릿의 기본 카메라 앱을 연결하는 방식으로 바뀌었습니다.
---

## 문제

방식이 바뀐 뒤 새로운 문제가 생겼습니다. 차트에서 촬영하고 돌아온 다음, 다른 차트에 들어가 카메라 버튼을 누르면 카메라가 열리지 않았습니다.

## 원인

<p>AI를 활용해 소스를 분석했습니다. 카메라 버튼을 누르면 앱은 상태를 "실행 중"으로 바꾸는데, 기본 카메라 앱에서 돌아온 뒤에도 이 상태가 풀리지 않았습니다.</p>

<ol class="steps">
  <li>카메라 버튼을 누르면 상태가 "실행 중"으로 바뀜</li>
  <li>기본 카메라 앱에서 촬영</li>
  <li class="x">차트로 돌아와도 상태는 "실행 중" 그대로 <span>(문제)</span></li>
  <li>다른 차트에서 카메라 버튼을 누름</li>
  <li class="x">이미 실행 중이라고 보고 열지 않음 <span>(문제)</span></li>
</ol>

## 직접 수정하겠다고 제안

분석한 내용을 개발자에게 전달했습니다. 일정이 촉박한 상황이어서 직접 수정해 봐도 되는지 물었고, 동의를 얻은 뒤 원인과 수정 방향을 설명하고 작업했습니다.

## 수정

실행 여부 하나로 관리하던 것을 세 가지 상태로 나눴습니다. 실행을 요청한 단계와 카메라에서 돌아오기를 기다리는 단계를 구분한 것이 핵심입니다.

<figure class="fig">
  <ol class="flow">
    <li><b>Idle</b>열 수 있음</li>
    <li><b>Opening</b>중복 실행 차단</li>
    <li><b>Waiting</b>복귀 대기</li>
  </ol>
  <div class="back">결과를 받거나 앱으로 복귀</div>
  <figcaption class="illustration-note dim small">원리를 설명하기 위해 다시 만든 예시입니다.</figcaption>
</figure>

<pre tabindex="0"><code><span class="b">// 수정 전: 켜짐과 꺼짐만 기억</span>
if (isCameraOpen) return;  <span class="c">// 종료 신호를 놓치면 계속 여기서 막힘</span>
isCameraOpen = true;

<span class="a">// 수정 후: 지금 어느 단계인지 기억</span>
const transitions = {
  idle:    { press: 'opening' },
  opening: { launched: 'waiting' },
  waiting: { result: 'idle', appActive: 'idle' },
};
const next = (state, event) =&gt; transitions[state][event] ?? state;</code></pre>
<p class="dim small">회사 앱의 소스가 아니라, 고친 방식을 보여주려고 새로 쓴 예시입니다.</p>

카메라 결과를 받지 못해도 앱으로 돌아오면 처음 상태가 됩니다. 정해 둔 전환이 아니면 상태가 바뀌지 않아서, 여는 중에 버튼을 다시 눌러도 카메라가 두 번 실행되지 않습니다.

## 확인과 배포

<ol class="steps">
  <li>맥북에 Expo와 필요한 라이브러리를 설치하고, 같은 순서로 정상 동작 확인</li>
  <li>수정한 소스를 개발자에게 전달</li>
  <li>개발자와 함께 다시 확인</li>
  <li>배포한 뒤 CS팀에 상황 전달</li>
</ol>

## 결과

이후 병원에서 문제없이 사용하고 있다는 연락을 전달받았습니다.
