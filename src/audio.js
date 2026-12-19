/**
 * Shady Office Tycoon — Phase 5 Web Audio API Sound Engine (SFX + Low-Volume Noir BGM)
 * Zero external MP3s, localStorage prefs, auto-suspends cleanly on visibilitychange.
 */

const AUDIO_PREFS_KEY = 'shady_office_tycoon_audio_v1';

// BGM is intentionally balanced well below SFX so sound effects always stay crisp
const SFX_GAIN = 0.20;
const BGM_GAIN = 0.045;

// Cheeky shady-office noir bassline + muted triangle groove (Hz, 0 = rest)
const BGM_BASS_NOTES = [
  110.0, 0, 130.81, 0, 146.83, 0, 138.59, 130.81,
  98.0, 0, 123.47, 0, 130.81, 0, 110.0, 0
];
const BGM_CHIME_NOTES = [
  0, 0, 329.63, 0, 0, 293.66, 0, 0,
  0, 0, 246.94, 0, 0, 261.63, 0, 220.0
];

function loadPrefs() {
  try {
    const raw = localStorage.getItem(AUDIO_PREFS_KEY);
    if (!raw) return { sfx: true, bgm: true };
    const p = JSON.parse(raw);
    return {
      sfx: p.sfx !== false,
      bgm: p.bgm !== false
    };
  } catch {
    return { sfx: true, bgm: true };
  }
}

function savePrefs(prefs) {
  try {
    localStorage.setItem(AUDIO_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function createAudioController() {
  let ctx = null;
  let prefs = loadPrefs();
  let bgmTimer = null;
  let stepIdx = 0;
  let isHidden = false;
  let unlocked = false;

  function ensureContext() {
    if (typeof window === 'undefined') return null;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    if (!ctx) {
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended' && !isHidden) {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'triangle', volume = SFX_GAIN, delay = 0) {
    const ac = ensureContext();
    if (!ac || isHidden || ac.state !== 'running') return;
    const now = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0005, volume), now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function tickBgm() {
    if (!prefs.bgm || isHidden || !unlocked) return;
    const ac = ensureContext();
    if (!ac || ac.state !== 'running') return;

    const bass = BGM_BASS_NOTES[stepIdx % BGM_BASS_NOTES.length];
    const chime = BGM_CHIME_NOTES[stepIdx % BGM_CHIME_NOTES.length];

    if (bass > 0) {
      tone(bass, 0.22, 'triangle', BGM_GAIN, 0);
    }
    if (chime > 0) {
      tone(chime, 0.16, 'sine', BGM_GAIN * 0.65, 0.02);
    }
    stepIdx = (stepIdx + 1) % BGM_BASS_NOTES.length;
  }

  function startBgmLoop() {
    if (bgmTimer || !prefs.bgm || isHidden || !unlocked) return;
    bgmTimer = window.setInterval(tickBgm, 275); // ~109 BPM eighth-note pulse
  }

  function stopBgmLoop() {
    if (bgmTimer) {
      window.clearInterval(bgmTimer);
      bgmTimer = null;
    }
  }

  return {
    unlock() {
      unlocked = true;
      ensureContext();
      if (prefs.bgm && !isHidden) {
        startBgmLoop();
      }
    },

    getPrefs() {
      return { ...prefs };
    },

    toggleSfx() {
      prefs.sfx = !prefs.sfx;
      savePrefs(prefs);
      if (prefs.sfx) this.playSfx('click');
      return { ...prefs };
    },

    toggleBgm() {
      prefs.bgm = !prefs.bgm;
      savePrefs(prefs);
      if (prefs.bgm) {
        unlocked = true;
        ensureContext();
        startBgmLoop();
      } else {
        stopBgmLoop();
      }
      return { ...prefs };
    },

    setHidden(hidden) {
      isHidden = Boolean(hidden);
      if (isHidden) {
        stopBgmLoop();
        if (ctx && ctx.state === 'running') {
          ctx.suspend().catch(() => {});
        }
      } else {
        if (ctx && ctx.state === 'suspended' && unlocked) {
          ctx.resume().catch(() => {});
        }
        if (prefs.bgm && unlocked) {
          startBgmLoop();
        }
      }
    },

    playSfx(kind) {
      if (!prefs.sfx || isHidden) return;
      ensureContext();
      if (kind === 'click') {
        tone(520, 0.055, 'triangle', SFX_GAIN * 0.7, 0);
        return;
      }
      if (kind === 'cash') {
        tone(784, 0.08, 'sine', SFX_GAIN * 0.85, 0);
        tone(1046.5, 0.14, 'sine', SFX_GAIN * 0.9, 0.06);
        return;
      }
      if (kind === 'build') {
        tone(220, 0.07, 'square', SFX_GAIN * 0.55, 0);
        tone(330, 0.09, 'triangle', SFX_GAIN * 0.8, 0.06);
        return;
      }
      if (kind === 'warn') {
        tone(440, 0.11, 'sawtooth', SFX_GAIN * 0.55, 0);
        tone(370, 0.13, 'sawtooth', SFX_GAIN * 0.55, 0.12);
        return;
      }
      if (kind === 'raid') {
        // Satirical short 2-tone police siren
        tone(660, 0.15, 'sawtooth', SFX_GAIN * 0.65, 0);
        tone(520, 0.15, 'sawtooth', SFX_GAIN * 0.65, 0.15);
        tone(660, 0.15, 'sawtooth', SFX_GAIN * 0.65, 0.30);
        tone(520, 0.18, 'sawtooth', SFX_GAIN * 0.65, 0.45);
        return;
      }
      if (kind === 'unlock') {
        tone(523.25, 0.09, 'triangle', SFX_GAIN * 0.85, 0);
        tone(659.25, 0.09, 'triangle', SFX_GAIN * 0.85, 0.08);
        tone(783.99, 0.18, 'triangle', SFX_GAIN * 0.95, 0.16);
      }
    }
  };
}
