---
title: 웹에서 앱으로 옮긴 펜차트의 필기와 확대 문제
short: 펜차트
description: 웹앱으로 동작하던 펜차트를 네이티브 앱으로 옮기면서 생긴 문제 두 가지를 해결했습니다. 빠르게 쓴 획이 점으로 바뀌던 필기와, 확대하면 엉뚱한 곳으로 가던 화면입니다.
cardSituation: "웹에서 동작하던 펜차트를 React Native Skia 기반 앱으로 옮기던 중, 빠르게 쓴 짧은 획이 점으로 찍히고 확대하면 손을 댄 곳이 아닌 다른 위치로 움직였습니다."
tag: React Native Skia, Gesture Handler
role: 문제 파악, AI를 활용한 코드 분석과 수정, 개발자와 함께 검증
environment: 병원용 CRM 태블릿 앱
story:
  - - 문제 1. 필기
    - 글씨인지 확대인지 판단하는 동안 첫 좌표를 보류해서 짧은 획이 점으로 남았습니다. 터치를 시작한 순간부터 좌표를 받도록 바꿨습니다.
  - - 문제 2. 확대
    - 배경과 이미지의 좌표를 따로 계산해서 확대할수록 위치가 어긋났습니다. 좌표 기준을 하나로 합쳤습니다.
  - - 결과
    - 개발자와 iOS, Android 실기기에서 확인해 앱 배포에 반영됐고, 이후 관련 문의는 들어오지 않았습니다.
situation: 웹에서 Fabric.js로 동작하던 펜차트를 React Native Skia 기반 앱으로 옮기던 중이었습니다. 이때 필기와 확대에서 문제 두 가지가 생겼습니다.
strokeProblem:
  title: 문제 1. 빠르게 쓰면 점으로 바뀌던 획
  description: 빠르게 글씨를 쓰면 짧은 획이 선으로 이어지지 않고 점으로 찍혔습니다.
---

<h3 class="sub">원인</h3>

앱은 화면에 손이 닿으면 글씨를 쓰는지, 두 손가락으로 확대하는지 먼저 판단했습니다. 그동안 들어온 좌표는 보류했습니다. 짧은 획은 판단이 끝나기 전에 손을 떼기 때문에 선으로 이을 좌표가 남지 않았습니다.

<div class="time stroke-time">
  <div>짧은 획: 판단하는 사이에 끝남<div class="track short"><i class="lost"></i></div></div>
  <div>긴 획: 앞부분만 사라짐<div class="track long"><i class="lost"></i><i class="kept">그려진 부분</i></div></div>
  <div class="dim small">빗금은 보류되어 사라진 좌표입니다. 길이는 이해를 돕기 위한 예시입니다.</div>
</div>

<h3 class="sub">한 일</h3>

AI를 활용해 터치가 처리되는 순서를 분석했습니다. 제스처가 확정된 뒤 좌표를 받던 방식을, 터치 입력을 처음부터 직접 받는 방식으로 바꿨습니다.

<div class="ab">
  <div class="b">
    <b>수정 전</b>
    <ol>
      <li>터치 입력</li>
      <li>Pan Gesture가 판단할 때까지 보류</li>
      <li>초기 좌표 누락</li>
    </ol>
  </div>
  <div class="a">
    <b>수정 후</b>
    <ol>
      <li>터치 입력을 직접 수신</li>
      <li>Gesture.Manual로 상태 제어</li>
      <li>시작부터 끝까지 좌표 처리</li>
    </ol>
  </div>
</div>

<pre tabindex="0"><code><span class="b">// 수정 전: 드래그로 판정된 뒤부터 좌표를 받음</span>
const draw = Gesture.Pan()
  .onStart((e) => startStroke(e.x, e.y))
  .onUpdate((e) => addPoint(e.x, e.y));

<span class="a">// 수정 후: 손이 닿은 순간부터 좌표를 받음</span>
const draw = Gesture.Manual()
  .onTouchesDown((e, state) => {
    state.begin();
    startStroke(e.allTouches[0]);
    state.activate();
  })
  .onTouchesMove((e) => addPoint(e.allTouches[0]))
  .onTouchesUp((e, state) => {
    endStroke();
    state.end();
  });</code></pre>
<p class="dim small">회사 앱의 소스가 아니라, 고친 방식을 보여주려고 새로 쓴 예시입니다.</p>

`Gesture.Pan`은 손가락이 어느 정도 움직여 드래그로 판정된 뒤에 `onStart`를 부릅니다. 짧은 획은 그 전에 끝납니다. `Gesture.Manual`은 판정 시점을 직접 정할 수 있어서 첫 좌표부터 놓치지 않고 이을 수 있습니다.

## 문제 2. 확대하면 엉뚱한 곳으로 가던 화면

같은 편집기에서 확대하거나 축소하면 손을 댄 곳이 아닌 다른 위치로 움직일 때가 있었습니다.

<h3 class="sub">원인</h3>

차트 이미지는 세로로 길어서 양옆에 빈 배경이 생깁니다. 기존 코드는 배경 좌표와 이미지 좌표를 따로 두고 계속 계산했고, 확대와 축소를 거치면 두 좌표가 어긋났습니다.

<h3 class="sub">한 일</h3>

수정하기 전에, 다른 펜차트를 혼자 개발하셨던 팀장님께 이 부분을 어떻게 처리했는지 여쭤봤습니다. 배경까지 하나의 이미지로 보고 좌표를 계산한 다음, 저장할 때 이미지 부분만 남긴다는 설명을 들었습니다. 이 방식을 적용해 좌표 기준을 하나로 합쳤습니다.

<div class="ab">
  <div class="b">
    <b>수정 전</b>
    <ol>
      <li>배경 좌표와 이미지 좌표를 따로 계산</li>
      <li>확대할 때마다 두 좌표를 서로 변환</li>
      <li>위치가 어긋남</li>
    </ol>
  </div>
  <div class="a">
    <b>수정 후</b>
    <ol>
      <li>배경까지 하나의 좌표로 계산</li>
      <li>배율과 이동을 한 번만 적용</li>
      <li>저장할 때 이미지 영역만 남김</li>
    </ol>
  </div>
</div>

<pre tabindex="0"><code><span class="c">// 배경까지 포함한 좌표 하나만 사용</span>
const toCanvas = (touch) =&gt; ({
  x: (touch.x - view.x) / view.scale,
  y: (touch.y - view.y) / view.scale,
});

<span class="c">// 저장할 때만 이미지 영역을 잘라냄</span>
const output = crop(canvas, imageArea);</code></pre>
<p class="dim small">회사 앱의 소스가 아니라, 고친 방식을 보여주려고 새로 쓴 예시입니다.</p>

## 확인

수정한 소스를 개발자에게 전달하고 함께 테스트했습니다. 필기, 화면 이동, 확대와 축소를 iOS와 Android 실기기에서 각각 확인했습니다.

## 결과

수정한 소스가 앱 배포에 반영됐습니다. 배포 뒤에는 CS팀에 앱 배포 내용을 안내하고, 병원에서 펜차트 필기나 확대 관련 문의가 들어오는지 계속 확인했는데 별다른 문제는 들어오지 않았습니다.
