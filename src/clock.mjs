// Wall-clock manipulation detection for offline field records.
// A guard can change the phone's date/time before filing a report;
// the monotonic clock cannot be changed. Comparing how much each
// clock advanced between stamps exposes manual time changes.

export function createClockGuard({
  wallNow = () => Date.now(),
  monoNow = () => performance.now(),
  toleranceMs = 5000,
} = {}) {
  let last = null;

  return {
    // Take a stamp. `manipulated` is true when wall time advanced
    // materially more or less than monotonic time since the last
    // stamp (or ran backwards), beyond the tolerance.
    stamp() {
      const wall = wallNow();
      const mono = monoNow();
      let driftMs = 0;
      let manipulated = false;
      if (last !== null) {
        driftMs = wall - last.wall - (mono - last.mono);
        manipulated = Math.abs(driftMs) > toleranceMs;
      }
      last = { wall, mono };
      return { wall, mono, driftMs, manipulated };
    },
  };
}
