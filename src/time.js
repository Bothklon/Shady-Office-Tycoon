/**
 * Shady Office Tycoon — Auto-Tick & Smart Auto-Pause Controller (Pure JS, testable in Node)
 * - Speeds: 0 = Paused, 1 = 1x (3500ms/week), 2 = 2x (1750ms/week)
 * - Smart Auto-Pause: freezes progress without losing user speed or elapsed gauge
 *   when modal, event, monthly summary, placement mode, tab hidden, pointer held, or ended.
 */

export const TICK_DURATION_MS = {
  1: 3500,
  2: 1750
};

export const PAUSE_REASONS = [
  'modalOpen',
  'eventPending',
  'monthlyReportOpen',
  'placementMode',
  'hidden',
  'pointerHeld',
  'ended'
];

export function createTimeController(initialSpeed = 1) {
  let speed = initialSpeed === 2 ? 2 : initialSpeed === 1 ? 1 : 0;
  let elapsedMs = 0;

  const pauseFlags = {
    modalOpen: false,
    eventPending: false,
    monthlyReportOpen: false,
    placementMode: false,
    hidden: false,
    pointerHeld: false,
    ended: false
  };

  function isAutoPaused() {
    return Object.values(pauseFlags).some(Boolean);
  }

  function isRunning() {
    return speed > 0 && !isAutoPaused();
  }

  function getDurationMs() {
    return TICK_DURATION_MS[speed] || TICK_DURATION_MS[1];
  }

  function getProgress() {
    const dur = getDurationMs();
    return Math.max(0, Math.min(1, elapsedMs / dur));
  }

  function setSpeed(nextSpeed) {
    const prevDur = getDurationMs();
    const ratio = prevDur > 0 ? Math.min(1, elapsedMs / prevDur) : 0;
    speed = nextSpeed === 2 ? 2 : nextSpeed === 1 ? 1 : 0;
    if (speed > 0) {
      elapsedMs = ratio * getDurationMs();
    }
    return speed;
  }

  function cycleSpeed() {
    const next = speed === 0 ? 1 : speed === 1 ? 2 : 0;
    return setSpeed(next);
  }

  function setPauseFlag(reason, active) {
    if (!(reason in pauseFlags)) return;
    pauseFlags[reason] = Boolean(active);
  }

  function resetProgress() {
    elapsedMs = 0;
  }

  /**
   * Advance timer by dtMs (clamped to <= 250ms per frame to avoid huge tab-switch jumps).
   * Returns number of weeks to tick (0 or 1 per step so events/monthly reports pause cleanly).
   */
  function advance(dtMs) {
    if (!isRunning()) return 0;
    const safeDt = Math.max(0, Math.min(250, Number(dtMs) || 0));
    elapsedMs += safeDt;
    const dur = getDurationMs();
    if (elapsedMs >= dur) {
      elapsedMs -= dur;
      return 1;
    }
    return 0;
  }

  function getSnapshot() {
    return {
      speed,
      running: isRunning(),
      autoPaused: isAutoPaused(),
      progress: getProgress(),
      elapsedMs,
      pauseFlags: { ...pauseFlags }
    };
  }

  return {
    getSnapshot,
    isRunning,
    isAutoPaused,
    getProgress,
    setSpeed,
    cycleSpeed,
    setPauseFlag,
    resetProgress,
    advance
  };
}
