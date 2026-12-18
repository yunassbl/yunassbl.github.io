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
