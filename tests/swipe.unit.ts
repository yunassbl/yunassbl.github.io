import { test } from '@playwright/test';
import { deepStrictEqual, strictEqual } from 'node:assert';
import { initialSwipe, initialWheelState, readSwipe, readWheel } from '../src/scripts/wheel';

type Sample = [dx: number, dy: number, intervalToNext?: number];

function replay(...samples: Sample[]) {
  let state = initialSwipe;
  let lastMove = -Infinity;
  let time = 0;
  const moves: string[] = [];
  for (const [dx, dy, interval = 16] of samples) {
    const result = readSwipe(state, dx, dy, time, lastMove);
    state = result.state;
    if (result.direction) {
      moves.push(result.axis + (result.direction > 0 ? '+' : '-'));
      lastMove = time;
    }
    time += interval;
  }
  return moves;
}

function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

for (const axis of ['y', 'x']) {
  const name = axis === 'y' ? 'vertical' : 'horizontal';
  test(`72 ${name} swipe profiles keep their direction through cross-axis jitter`, () => {
    const random = randomSource(43);
    for (const peak of [40, 80, 140, 200]) {
      for (const interval of [8, 12, 16]) {
        for (const decay of [0.9, 0.94, 0.97]) {
          for (const jitter of [0.1, 0.22]) {
            const profile: number[] = [];
            for (let i = -3; i * interval < 1400; i++) {
              const strength = i < 0 ? (i + 4) / 4 : decay ** i;
              profile.push(peak * strength * (1 + jitter * (random() * 2 - 1)));
            }
            for (const sign of [1, -1]) {
              const samples = profile.map<Sample>((delta, i) => {
                const wobble = [1, -2, -1, 2][i % 4];
                const value = sign * delta;
                return axis === 'y' ? [wobble, value, interval] : [value, wobble, interval];
              });
              const inputs = JSON.stringify({ peak, interval, decay, jitter, sign });
              deepStrictEqual(replay(...samples), [axis + (sign > 0 ? '+' : '-')], inputs);
            }
          }
        }
      }
    }
  });
}

test('a horizontal swipe with a diagonal start moves exactly one card through delayed momentum', () => {
  const swipe = [2, 5, 10, 18, 26, 30, 26, 20];
  for (const sign of [1, -1]) {
    for (const wobble of [1, 2, 3]) {
      for (let pause = 0; pause <= 400; pause++) {
        const samples = swipe.map<Sample>((dx, i) => [
          sign * dx,
          i % 2 ? -wobble : wobble,
          i === swipe.length - 1 ? pause : 16,
        ]);
        samples.push([14 * sign, 1], [9 * sign, -2], [4 * sign, 2], [1 * sign, -3]);
        deepStrictEqual(
          replay(...samples),
          [sign > 0 ? 'x+' : 'x-'],
          `pause ${pause}, wobble ${wobble}`,
        );
      }
    }
  }
});

test('horizontal jitter keeps vertical momentum connected for more than 160 ms', () => {
  const tail = Array.from<unknown, Sample>({ length: 12 }, (_, i) => [i % 2 ? -2 : 2, 1]);
  deepStrictEqual(replay([0, 48], [0, 9], [0, 1], ...tail, [0, 1]), ['y+']);
});

test('off-axis motion cannot reverse an active swipe', () => {
  deepStrictEqual(replay([0, 48], [12, -5], [-11, 5], [0, 1]), ['y+']);
  deepStrictEqual(replay([48, 0], [-5, 12], [5, -11], [1, 0]), ['x+']);
});

test('a deliberate turn during or after vertical momentum moves one card', () => {
  for (const pause of [16, 200]) {
    deepStrictEqual(replay([0, 60], [1, 8, pause], [-16, 7], [-30, 4]), ['y+', 'x-']);
  }
});

test('a horizontal swipe needs a clear lead and at least 16 units of motion', () => {
  deepStrictEqual(replay([2, 1], [5, -1], [10, 1], [6, 0], [1, 0]), []);
  deepStrictEqual(replay([15, 0], [16, 8]), []);
  deepStrictEqual(replay([16, 7]), ['x+']);
});

test('the active axis expires after 450 ms and can change sooner on a clear turn', () => {
  const { state } = readSwipe(initialSwipe, 30, 0, 0, -Infinity);
  strictEqual(readSwipe(state, 0, 15, 449, 0).axis, 'x');
  strictEqual(readSwipe(state, 0, 15, 450, 0).axis, 'y');
  strictEqual(readSwipe(state, 8, 16, 100, 0).axis, 'x');
  strictEqual(readSwipe(state, 7, 16, 100, 0).axis, 'y');
});

test('small opposite deltas are ignored during a swipe but can start a new swipe', () => {
  deepStrictEqual(replay([0, 24], [0, -3], [0, 1], [0, -4]), ['y+', 'y-']);
  deepStrictEqual(replay([0, 24, 450], [0, -3]), ['y+', 'y-']);
});

test('5,000 seeded vertical sequences agree with the wheel detector without small reversals', () => {
  const random = randomSource(16);
  for (let sequence = 0; sequence < 5000; sequence++) {
    let swipe = initialSwipe;
    let wheel = initialWheelState;
    let lastMove = -Infinity;
    let time = 0;
    for (let event = 0; event < 24; event++) {
      const sign = random() < 0.5 ? 1 : -1;
      const min = wheel.lastDelta * sign < 0 ? 4 : 1;
      const delta = sign * (min + Math.floor(random() * 120));
      const expected = readWheel(wheel, delta, time, lastMove);
      const actual = readSwipe(swipe, 0, delta, time, lastMove);
      strictEqual(actual.axis, 'y');
      strictEqual(actual.direction, expected.direction, `sequence ${sequence}, event ${event}`);
      wheel = expected.state;
      swipe = actual.state;
      if (expected.direction) lastMove = time;
      time += Math.floor(random() * 600);
    }
  }
});
