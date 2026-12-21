export const initialWheelState = {
  lastWheel: -Infinity,
  lastDelta: 0,
  average: 0,
  rising: 0,
};

// lastMove belongs to the caller. A keyboard move also counts, a blocked move does not.
export function readWheel(
  state: Readonly<typeof initialWheelState>,
  delta: number,
  time: number,
  lastMove: number,
) {
  const { lastWheel, lastDelta } = state;
  const size = Math.abs(delta);
  const gap = time - lastWheel;
  const since = time - lastMove;
  const reversed = delta * lastDelta < 0;
  const previousSize = Math.abs(lastDelta);
  const decelerating = !reversed && size < previousSize;
  // A busy browser can delay the second event of a swipe that starts with a small delta.
  const accelerating = previousSize < 40 && size > previousSize && since < 450;
  const separate = gap >= (decelerating || accelerating ? 450 : 160);

  // An isolated spike can be momentum. Sustained acceleration indicates a new swipe.
  const resetAverage = gap >= 160 || reversed;
  const rising = !resetAverage && size > state.average * 1.25 ? state.rising + 1 : 0;
  const average = resetAverage ? size : state.average * 0.7 + size * 0.3;

  const swipedAgain = rising >= 3 && since > 500;
  // A wheel produces spaced, large notches even without a pause between gestures.
  const rolling = gap >= 40 && size >= 40 && !decelerating && since > 850;

  return {
    state: { lastWheel: time, lastDelta: delta, average, rising },
    direction: separate || reversed || swipedAgain || rolling ? Math.sign(delta) : 0,
  };
}

interface SwipeState {
  lastEvent: number;
  axis: '' | 'x' | 'y';
  x: typeof initialWheelState;
  y: typeof initialWheelState;
}

export const initialSwipe: SwipeState = {
  lastEvent: -Infinity,
  axis: '',
  x: initialWheelState,
  y: initialWheelState,
};

export function readSwipe(
  state: Readonly<SwipeState>,
  dx: number,
  dy: number,
  time: number,
  lastMove: number,
) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const clearX = ax >= 16 && ax > ay * 2;
  const mostlyY = ay > 0 && (ax === 0 || ay > ax * 2 || (ay >= 4 && ay >= ax));

  // Wait for a clear direction. A horizontal swipe often begins with vertical jitter.
  let axis: SwipeState['axis'] = time - state.lastEvent < 450 ? state.axis : '';
  if (clearX) axis = 'x';
  else if (axis === 'x' && ay >= 16 && ay > ax * 2) axis = 'y';
  else if (!axis && mostlyY) axis = 'y';
  const next = { ...state, lastEvent: time, axis };
  if (!axis) return { state: next, axis, direction: 0 };

  const wheel = state[axis];
  let value = axis === 'x' ? (ax > ay ? dx : 0) : mostlyY ? dy : 0;
  if (value * wheel.lastDelta < 0 && Math.abs(value) < 4 && time - wheel.lastWheel < 450) value = 0;
  // Keep the gesture alive through jitter without feeding it into the wheel detector.
  if (!value) {
    next[axis] = { ...wheel, lastWheel: time };
    return { state: next, axis, direction: 0 };
  }
  const r = readWheel(wheel, value, time, lastMove);
  next[axis] = r.state;
  return { state: next, axis, direction: r.direction };
}
