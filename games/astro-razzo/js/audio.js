// Sound effects and music, all synthesised with the Web Audio API (no audio files).
window.AstroAudio = (function () {
  'use strict';
  const MUTE_KEY = 'astrofili-muted';
  let ac = null, master = null, muted = false;
  let musicTimer = null, step = 0, nextT = 0, root = 110;
  const last = {};
  try { muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { /* storage blocked */ }

  // Browsers allow sound only after a key press or click: call this from those handlers.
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
    o.type = type || 'square';
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(dur, vol, cutoff) {
    if (!ac || muted) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    src.buffer = buf; f.type = 'lowpass'; f.frequency.value = cutoff; g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(master);
    src.start();
  }

  const jingle = (notes, dur, type, vol, gap) => notes.forEach((f, i) => tone(f, dur, type, vol, 0, i * gap));

  const SOUNDS = {
    shoot: () => tone(880, 0.07, 'square', 0.04, 440),
    hit: () => tone(220, 0.05, 'square', 0.06, 160),
    pop: () => { tone(520, 0.12, 'triangle', 0.15, 90); noise(0.12, 0.12, 1800); },
    hurt: () => { tone(200, 0.35, 'sawtooth', 0.2, 50); noise(0.3, 0.2, 900); },
    power: () => jingle([523, 659, 784, 1047], 0.1, 'square', 0.1, 0.07),
    star: () => tone(1320, 0.06, 'triangle', 0.07, 1760),
    shield: () => tone(300, 0.25, 'sine', 0.2, 900),
    burp: () => { tone(110, 0.7, 'sawtooth', 0.3, 45); tone(90, 0.7, 'square', 0.15, 38); noise(0.6, 0.15, 400); },
    bossHit: () => tone(140, 0.06, 'square', 0.08, 100),
    boss: () => jingle([196, 185, 175, 165], 0.25, 'sawtooth', 0.18, 0.25),
    boom: () => { noise(0.9, 0.4, 700); tone(120, 0.9, 'sawtooth', 0.25, 30); },
    clear: () => jingle([523, 659, 784, 1047, 784, 1047, 1319], 0.14, 'square', 0.12, 0.11),
    over: () => jingle([392, 349, 311, 262], 0.3, 'triangle', 0.18, 0.28),
    ui: () => tone(660, 0.06, 'square', 0.08),
  };

  function sfx(name) {
    const now = performance.now();
    if (last[name] && now - last[name] < 45) return; // avoid a wall of identical sounds
    last[name] = now;
    if (SOUNDS[name]) SOUNDS[name]();
  }

  // Tiny step sequencer: notes are semitones above the root, null = silence.
  const BASS = [0, null, 0, null, 7, null, 0, null, 5, null, 5, null, 7, null, 10, null];
  const LEAD = [12, null, 15, 12, 19, null, 17, null, 15, null, 12, 15, 10, null, null, null,
                12, null, 15, 17, 19, null, 22, null, 24, null, 19, null, 17, 15, 12, null];
  const STEP = 0.17;
  const semi = (n) => root * Math.pow(2, n / 12);

  function tick() {
    if (!ac) return;
    if (nextT < ac.currentTime) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.25) {
      const delay = nextT - ac.currentTime;
      const b = BASS[step % BASS.length], l = LEAD[step % LEAD.length];
      if (b != null) tone(semi(b), STEP * 1.6, 'triangle', 0.1, 0, delay);
      if (l != null) tone(semi(l) * 2, STEP * 0.9, 'square', 0.025, 0, delay);
      step++; nextT += STEP;
    }
  }

  function music(world) {
    root = { 1: 110, 2: 98, 3: 123.5 }[world] || 110;
    if (!musicTimer) { step = 0; nextT = 0; musicTimer = setInterval(tick, 60); }
  }
  function stopMusic() { clearInterval(musicTimer); musicTimer = null; }

  function toggleMute() {
    muted = !muted;
    try { localStorage.setItem(MUTE_KEY, muted ? '1' : '0'); } catch (e) { /* storage blocked */ }
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  }

  return { unlock, sfx, music, stopMusic, toggleMute, isMuted: () => muted };
})();
