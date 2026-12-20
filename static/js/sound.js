/* ChaosOS 11 — Web Audio API Synthesizer (No external audio files required) */

window.ChaosSound = (() => {
  let ctx = null;
  let volume = 0.7;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function tone(freq, duration = 0.14, type = 'sine', gainVal = 0.16, when = 0) {
    if (muted || volume <= 0.01) return;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime + when;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, gainVal * volume), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  return {
    setVolume(v) { volume = Math.max(0, Math.min(1, v)); },
    setMuted(m) { muted = !!m; },
    isMuted() { return muted; },
    startup() {
      tone(330, 0.35, 'triangle', 0.12, 0.0);
      tone(440, 0.35, 'triangle', 0.12, 0.14);
      tone(554, 0.42, 'sine', 0.14, 0.28);
      tone(659, 0.65, 'sine', 0.13, 0.44);
    },
    notify() {
      tone(587, 0.12, 'sine', 0.12, 0);
      tone(880, 0.2, 'sine', 0.1, 0.08);
    },
    error() {
      tone(210, 0.18, 'sawtooth', 0.11, 0);
      tone(145, 0.28, 'sawtooth', 0.11, 0.12);
    },
    glitch() {
      [780, 190, 920, 140, 610].forEach((f, i) => {
        tone(f, 0.07, 'square', 0.07, i * 0.055);
      });
    },
    click() { tone(720, 0.04, 'sine', 0.04, 0); },
    alarm() {
      for (let i = 0; i < 4; i++) {
        tone(880, 0.14, 'square', 0.1, i * 0.26);
        tone(660, 0.14, 'square', 0.1, i * 0.26 + 0.13);
      }
    },
    ctx: ensure,
  };
})();
