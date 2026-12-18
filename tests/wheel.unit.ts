import { expect, test } from '@playwright/test';
import { initialWheelState, readWheel } from '../src/scripts/wheel';

// Each interval is the time until the next event, including across segment boundaries.
function replay(...segments: [deltas: number[], interval: number][]) {
  let time = 0;
  let lastMove = -Infinity;
  let state = initialWheelState;
  const moves: { time: number; direction: number }[] = [];
  for (const [deltas, interval] of segments) {
    for (const delta of deltas) {
      const result = readWheel(state, delta, time, lastMove);
      state = result.state;
      if (result.direction) {
        moves.push({ time, direction: result.direction });
        lastMove = time;
      }
      time += interval;
    }
  }
  return moves;
}

const firstMove = { time: 0, direction: 1 };

test('continuous wheel rotation advances four screens in three seconds', () => {
  expect(replay([Array(30).fill(100), 100])).toEqual([
    firstMove,
    { time: 900, direction: 1 },
    { time: 1800, direction: 1 },
    { time: 2700, direction: 1 },
  ]);
});

test('a second swipe can start during the first swipe’s momentum', () => {
  const swipe = [9, 24, 48, 62, 44, 35, 31, 28, 25, 21, 18, 16, 13, 11, 9, 7, 6, 5, 4, 3, 2, 1];
  expect(replay([swipe, 32], [swipe, 32])).toEqual([firstMove, { time: 768, direction: 1 }]);
});

test('reversing a swipe during the transition requests an immediate return', () => {
  const down = [14, 28, 50, 39, 23, 16, 9];
  const up = [-18, -32, -45, -29, -15, -9, -5, -2];
  expect(replay([down, 28], [up, 28])).toEqual([firstMove, { time: 196, direction: -1 }]);
});

test('one swipe with irregular deceleration advances only one screen', () => {
  const swipe = [
    18, 51, 104, 89, 97, 75, 68, 74, 54, 62, 44, 48, 36, 42, 32, 25, 34, 20, 16, 21, 13, 15, 11, 7,
    11, 6, 8, 5, 3, 4, 2, 1, 2, 1,
  ];
  expect(replay([swipe, 30])).toEqual([firstMove]);
});

test('a 340 ms delay during swipe acceleration stays on one screen', () => {
  expect(replay([[14], 340], [[28, 50, 39, 23, 16, 9], 28])).toEqual([firstMove]);
});

test('a delayed momentum event is ignored and a later wheel notch is accepted', () => {
  const moves = replay(
    [[32, 30, 28, 24, 20, 18, 16, 14], 45],
    [[12], 200],
    [[10, 9, 8, 7, 6, 5, 4, 3, 2], 45],
    [[1], 295],
    [[100], 100],
  );
  expect(moves).toEqual([firstMove, { time: 1260, direction: 1 }]);
});

test('72 single swipes with varying strength, spacing, decay and jitter each advance once', () => {
  let seed = 43;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 2 ** 32) * 2 - 1;
  }
  for (const peak of [40, 80, 140, 200]) {
    for (const interval of [8, 12, 16]) {
      for (const decay of [0.9, 0.94, 0.97]) {
        for (const jitter of [0.1, 0.22]) {
          const swipe = [];
          for (let i = -3; i * interval < 1400; i++) {
            const strength = i < 0 ? (i + 4) / 4 : decay ** i;
            swipe.push(peak * strength * (1 + jitter * noise()));
          }
          const inputs = JSON.stringify({ peak, interval, decay, jitter });
          expect(replay([swipe, interval]), inputs).toEqual([firstMove]);
        }
      }
    }
  }
});
