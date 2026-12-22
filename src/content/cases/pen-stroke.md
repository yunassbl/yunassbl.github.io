---
title: 빠르게 쓰면 획이 점으로 바뀌던 필기
short: 차트 필기
description: 확대 제스처인지 판단하는 동안 첫 좌표가 버려지고 있었습니다. 터치를 시작한 순간부터 좌표를 처리하도록 구조를 바꿨습니다.
cardSituation: "웹에서 동작하던 차트 필기 기능을 React Native Skia 기반 앱으로 옮기던 중이었습니다. 빠르게 글씨를 쓰면 짧은 획이 선으로 이어지지 않고 점으로 찍혔습니다."
tag: React Native Skia, Gesture Handler
role: 문제 파악, AI를 활용한 코드 분석과 수정, 개발자와 함께 검증
environment: 병원용 CRM 태블릿 앱
facts:
  - - 2가지
    - 고친 문제
    - 점으로 찍히던 짧은 획, 확대하면 어긋나던 위치
  - - 직접 수정
    - AI로 분석
    - 터치를 처리하는 순서를 AI로 분석하고 코드를 고침
  - - iOS · Android
    - 실기기 확인
    - 개발자와 두 기기에서 필기, 이동, 확대를 함께 확인
story:
  - - 원인
    - 글씨를 쓰는지 화면을 확대하는지 판단하는 동안 첫 좌표를 보류했습니다. 짧은 획은 판단이 끝나기 전에 손을 떼서 이을 좌표가 남지 않았습니다.
  - - 직접 수정한 것
    - 터치를 시작한 순간부터 좌표를 받도록 바꿨습니다. 확대와 축소 위치가 어긋나던 문제도 좌표 기준을 하나로 합쳐 고쳤습니다.
  - - 다시 확인한 것
    - 개발자와 iOS, Android 실기기에서 필기, 이동, 확대를 함께 확인했고 앱 배포에 반영됐습니다.
situation: 웹에서 Fabric.js로 동작하던 차트 필기 기능을 React Native Skia 기반 앱으로 옮기던 중이었습니다. 빠르게 글씨를 쓰면 짧은 획이 선으로 이어지지 않고 점으로 찍혔습니다.
---

## 원인

앱은 화면에 손이 닿으면 글씨를 쓰는지, 두 손가락으로 확대하는지 먼저 판단했습니다. 그동안 들어온 좌표는 보류했습니다. 짧은 획은 판단이 끝나기 전에 손을 떼기 때문에 선으로 이을 좌표가 남지 않았습니다.

<div class="time stroke-time">
  <div>짧은 획: 판단하는 사이에 끝남<div class="track short"><i class="lost"></i></div></div>
  <div>긴 획: 앞부분만 사라짐<div class="track long"><i class="lost"></i><i class="kept">그려진 부분</i></div></div>
  <div class="dim small">빗금은 보류되어 사라진 좌표입니다. 길이는 이해를 돕기 위한 예시입니다.</div>
</div>

## 한 일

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

## 확대하면 엉뚱한 곳으로 가던 문제

같은 편집기에서 확대하거나 축소하면 손을 댄 곳이 아닌 다른 위치로 움직일 때가 있었습니다. 차트 이미지는 세로로 길어서 양옆에 빈 배경이 생깁니다. 기존 코드는 배경 좌표와 이미지 좌표를 따로 두고 계속 계산했고, 확대와 축소를 거치면 두 좌표가 어긋났습니다.

수정하기 전에, 다른 필기 차트를 새로 개발한 팀장에게 이 부분을 어떻게 처리했는지 물어봤습니다. 배경까지 하나의 이미지로 보고 좌표를 계산한 다음, 저장할 때 이미지 부분만 남긴다는 설명을 들었습니다. 이 방식을 적용해 좌표 기준을 하나로 합쳤습니다.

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

수정한 소스가 앱 배포에 반영됐습니다.
