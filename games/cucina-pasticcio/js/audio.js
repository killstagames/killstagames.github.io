// Sound effects made on the spot with the Web Audio API: the game has no audio files.
window.CucinaAudio = (function () {
  'use strict';
  const MUTE_KEY = 'cucina-pasticcio-muted';
  let ac = null, master = null, muted = false;
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { /* storage blocked */ }

  // Browsers allow sound only after a tap or a key press: call this from those handlers.
  function unlock() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    ac = new Ctor();
    master = ac.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ac.destination);
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ac || muted) return;
    const t = ac.currentTime + (delay || 0);
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  const jingle = (notes, dur, type, vol, gap) => notes.forEach((f, i) => tone(f, dur, type, vol, 0, i * gap));

  const SOUNDS = {
    ui: () => tone(660, 0.06, 'square', 0.07),
    bell: () => jingle([1319, 1047], 0.25, 'sine', 0.2, 0.12),
    good: () => tone(520, 0.09, 'triangle', 0.2, 780),
    bad: () => tone(200, 0.22, 'sawtooth', 0.14, 110),
    yuck: () => { tone(300, 0.3, 'sawtooth', 0.14, 90); tone(160, 0.3, 'square', 0.07, 70, 0.05); },
    served: () => jingle([659, 784, 1047], 0.12, 'triangle', 0.2, 0.08),
    left: () => jingle([330, 262, 196], 0.2, 'sawtooth', 0.12, 0.14),
    tick: () => tone(900, 0.04, 'square', 0.06),
    win: () => jingle([523, 659, 784, 1047, 784, 1047, 1319], 0.14, 'triangle', 0.18, 0.11),
    lose: () => jingle([392, 349, 311, 262], 0.3, 'triangle', 0.18, 0.26),
  };

  function sfx(name) { if (SOUNDS[name]) SOUNDS[name](); }

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) { /* storage blocked */ }
    return muted;
  }

  return { unlock, sfx, toggleMute, isMuted: () => muted };
})();
