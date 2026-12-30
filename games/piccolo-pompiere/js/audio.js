// Sound effects made on the spot with the Web Audio API: the game has no audio files.
window.PompiereAudio = (function () {
  'use strict';
  const MUTE_KEY = 'piccolo-pompiere-muted';
  let ac = null, master = null, hose = null, noise = null, muted = false;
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
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // The hose is one endless hiss, turned up while the water runs.
    const src = ac.createBufferSource(), f = ac.createBiquadFilter();
    hose = ac.createGain();
    src.buffer = noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.6; hose.gain.value = 0;
    src.connect(f).connect(hose).connect(master); src.start();
  }

  function tone(freq, dur, type, vol, slideTo, delay) {
    if (!ac || muted) return;
    const t = ac.currentTime + (delay || 0), k = 0.94 + Math.random() * 0.12;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq * k, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo * k, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }
  function hiss(dur, freq, vol) {
    if (!ac || muted) return;
    const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(120, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 0.4); s.stop(t + dur);
  }
  const jingle = (notes, dur, type, vol, gap) => notes.forEach((f, i) => tone(f, dur, type, vol, 0, i * gap));

  const SOUNDS = {
    horn: () => { tone(392, 0.22, 'square', 0.12); tone(494, 0.22, 'square', 0.1); },
    step: () => tone(240, 0.04, 'square', 0.05),
    chop: () => { tone(150, 0.1, 'square', 0.16, 70); hiss(0.08, 2600, 0.3); },
    crash: () => { hiss(0.35, 2200, 0.5); tone(120, 0.25, 'square', 0.16, 50); },
    empty: () => tone(420, 0.3, 'triangle', 0.16, 120),
    fill: () => tone(320, 0.25, 'sine', 0.14, 640),
    pole: () => tone(900, 0.5, 'triangle', 0.13, 260),
    boing: () => tone(180, 0.28, 'triangle', 0.24, 620),
    saved: () => jingle([523, 659, 784, 1047], 0.14, 'triangle', 0.18, 0.08),
    meow: () => { tone(620, 0.14, 'sawtooth', 0.09, 900); tone(900, 0.22, 'sawtooth', 0.09, 480, 0.14); },
    bark: () => { tone(330, 0.08, 'sawtooth', 0.15, 180); tone(330, 0.09, 'sawtooth', 0.15, 170, 0.16); },
    cough: () => { hiss(0.12, 1500, 0.35); tone(170, 0.1, 'sawtooth', 0.1, 110); },
    ui: () => tone(660, 0.06, 'square', 0.07),
    jump: () => tone(300, 0.14, 'triangle', 0.2, 560),
    out: () => { hiss(0.45, 5000, 0.3); tone(620, 0.12, 'triangle', 0.16, 930, 0.05); },
    hurt: () => tone(320, 0.25, 'sawtooth', 0.16, 110),
    oink: () => { tone(170, 0.12, 'sawtooth', 0.15, 230); tone(210, 0.16, 'sawtooth', 0.15, 120, 0.13); },
    spit: () => { tone(420, 0.2, 'square', 0.08, 140); hiss(0.2, 1800, 0.2); },
    clean: () => jingle([523, 659, 880], 0.12, 'triangle', 0.18, 0.07),
    alert: () => jingle([880, 880], 0.08, 'square', 0.07, 0.12),
    laser: () => tone(1500, 0.32, 'sawtooth', 0.13, 180),
    fuse: () => tone(1100, 0.08, 'square', 0.06),
    boom: () => { hiss(0.6, 1400, 0.7); tone(110, 0.4, 'sine', 0.4, 40); },
    pop: () => tone(260, 0.14, 'square', 0.1, 90),
    heart: () => jingle([784, 1047], 0.12, 'sine', 0.2, 0.08),
    moan: () => { tone(130, 0.7, 'sawtooth', 0.09, 85); tone(196, 0.6, 'sine', 0.12, 120, 0.1); },
    dig: () => { hiss(0.12, 900, 0.4); tone(140, 0.08, 'square', 0.1, 80); },
    badge: () => jingle([1175, 1568], 0.1, 'triangle', 0.14, 0.06),
    throw: () => tone(260, 0.16, 'sine', 0.2, 620),
    splash: () => { hiss(0.5, 2600, 0.6); tone(190, 0.25, 'sine', 0.3, 60); },
    kit: () => { tone(160, 0.25, 'sawtooth', 0.08, 320); jingle([659, 784, 988, 1319], 0.12, 'triangle', 0.16, 0.09); },
    clink: () => jingle([1900, 1400], 0.09, 'triangle', 0.18, 0.04),
    flick: () => tone(700, 0.12, 'triangle', 0.14, 260),
    blink: () => tone(300, 0.22, 'sine', 0.2, 1200),
    cow: () => tone(150, 0.5, 'sawtooth', 0.1, 110),
    sheep: () => [0, 1, 2].forEach((i) => tone(420, 0.1, 'sawtooth', 0.07, 380, i * 0.1)),
    siren: () => [0, 1, 2, 3].forEach((i) => tone(i % 2 ? 740 : 988, 0.24, 'triangle', 0.2, 0, i * 0.24)),
    win: () => jingle([523, 659, 784, 1047, 784, 1047, 1319], 0.16, 'triangle', 0.2, 0.11),
    lose: () => jingle([392, 349, 311, 262], 0.3, 'triangle', 0.18, 0.24),
  };

  function toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) { /* storage blocked */ }
    return muted;
  }

  return {
    unlock, toggleMute, isMuted: () => muted,
    sfx: (name) => { if (SOUNDS[name]) SOUNDS[name](); },
    water: (on) => { if (hose) hose.gain.setTargetAtTime(on ? 0.16 : 0, ac.currentTime, 0.04); },
  };
})();
