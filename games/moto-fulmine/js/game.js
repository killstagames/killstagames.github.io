// Moto Fulmine: a top-down motorbike race against the computer, eight tracks and a podium at the end.
// Everything is drawn in code on one canvas; nothing is loaded from or sent to the internet.
(function () {
  'use strict';

  const W = 480, H = 720;
  const PLAYER_Y = H * 0.74;
  const TOP_SPEED = 520; // pixels per second
  const C = { red: '#e63946', blue: '#2a6fdb', yellow: '#ffd166', dark: '#1d2433', white: '#f8f9fa' };

  // --- texts -------------------------------------------------------------
  const TEXTS = {
    it: {
      title: 'Moto Fulmine', intro: 'Schiva gli ostacoli e arriva al traguardo prima della moto blu!',
      howKeys: 'Tasti freccia: ← → per sterzare, ↑ per accelerare, ↓ per frenare.',
      howTouch: 'Tocca ◀ ▶ per sterzare e ▼ per frenare: la moto accelera da sola.',
      levels: ['Campagna', 'Deserto', 'Neve', 'Spiaggia', 'Bosco', 'Città', 'Vulcano', 'Luna'], best: 'Record', locked: 'Bloccata', toMenu: 'Piste',
      win: 'Hai vinto!', lose: 'Ha vinto il computer', champion: 'Campione!',
      winText: 'Tempo: {t}. Pronto per la prossima pista?', loseText: 'Ci sei quasi: riprova!',
      championText: 'Hai vinto tutte e otto le piste!', lastTime: 'Ultima pista: {t}',
      next: 'Prossima pista', retry: 'Riprova', again: 'Gioca ancora', go: 'VIA!', first: '1°', second: '2°',
      howPause: ' P o Esc: pausa. M: audio.', paused: 'Pausa', pausedHint: 'Premi P o tocca ⏸ per ripartire', pause: 'Pausa', resume: 'Riprendi', sound: 'Audio', left: 'Sinistra', right: 'Destra', brake: 'Frena',
      canvas: 'Pista di Moto Fulmine: gioco di corsa da guardare; menu e risultati sono letti a parte.',
      liveStart: 'Pista {n}: pronti, via!', livePaused: 'Gioco in pausa', liveResumed: 'Si riparte',
    },
    en: {
      title: 'Lightning Bike', intro: 'Dodge the obstacles and reach the finish line before the blue bike!',
      howKeys: 'Arrow keys: ← → to steer, ↑ to speed up, ↓ to brake.',
      howTouch: 'Tap ◀ ▶ to steer and ▼ to brake: the bike speeds up by itself.',
      levels: ['Countryside', 'Desert', 'Snow', 'Beach', 'Forest', 'City', 'Volcano', 'Moon'], best: 'Best', locked: 'Locked', toMenu: 'Tracks',
      win: 'You won!', lose: 'The computer won', champion: 'Champion!',
      winText: 'Time: {t}. Ready for the next track?', loseText: 'So close: try again!',
      championText: 'You won all eight tracks!', lastTime: 'Last track: {t}',
      next: 'Next track', retry: 'Try again', again: 'Play again', go: 'GO!', first: '1st', second: '2nd',
      howPause: ' P or Esc: pause. M: sound.', paused: 'Paused', pausedHint: 'Press P or tap ⏸ to go on', pause: 'Pause', resume: 'Resume', sound: 'Sound', left: 'Left', right: 'Right', brake: 'Brake',
      canvas: 'Lightning Bike track: a racing game to watch; menus and results are read out separately.',
      liveStart: 'Track {n}: ready, go!', livePaused: 'Game paused', liveResumed: 'Off again',
    },
  };
  const T = TEXTS[(navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en'];

  // --- tracks ------------------------------------------------------------
  // slip = puddle / oil / ice (the bike skids); block = hay bale / rock / snowman (the bike crashes).
  // scene = what stands beside the road; slip = [fill, edge] colours; fx = what falls or rises over the picture.
  // New tracks are added at the end: saved records are kept by position.
  const LEVELS = [
    { icon: '🌳', length: 14000, halfWidth: 150, curve: 30, spacing: 310, pairs: 0.2, rival: 0.80, skill: 0.72,
      ground: '#6fbf5f', ground2: '#63b054', road: '#4a5163', kerb: [C.white, C.red], seed: 11,
      scene: 'tree', block: 'hay', slip: ['#5aa9e6', '#3a7fb5'] },
    { icon: '🌵', length: 18000, halfWidth: 135, curve: 60, spacing: 250, pairs: 0.38, rival: 0.88, skill: 0.84,
      ground: '#e9c46a', ground2: '#ddb659', road: '#5b5247', kerb: [C.white, '#f4a261'], seed: 23,
      scene: 'cactus', block: 'rock', slip: ['#22252e', '#000'] },
    { icon: '❄️', length: 22000, halfWidth: 120, curve: 80, spacing: 205, pairs: 0.5, rival: 0.95, skill: 0.92,
      ground: '#e8f1f8', ground2: '#d6e4ef', road: '#566074', kerb: [C.white, C.blue], seed: 37,
      scene: 'pine', block: 'snowman', slip: ['#bfe6ff', '#3a7fb5'], fx: 'snow' },
    { icon: '🏖️', length: 20000, halfWidth: 140, curve: 95, spacing: 235, pairs: 0.4, rival: 0.93, skill: 0.88,
      ground: '#f3dfa2', ground2: '#ead08a', road: '#5a6072', kerb: [C.white, '#2ec4b6'], seed: 41,
      scene: 'palm', block: 'castle', slip: ['#5aa9e6', '#3a7fb5'] },
    { icon: '🍂', length: 22000, halfWidth: 128, curve: 70, spacing: 215, pairs: 0.48, rival: 0.95, skill: 0.90,
      ground: '#c98b3c', ground2: '#b97a2e', road: '#4d4a45', kerb: [C.white, '#d1495b'], seed: 53,
      scene: 'autumn', block: 'log', slip: ['#e3b23c', '#9c6b12'], fx: 'leaves' },
    { icon: '🌃', length: 24000, halfWidth: 122, curve: 55, spacing: 195, pairs: 0.55, rival: 0.96, skill: 0.92,
      ground: '#2b3045', ground2: '#252a3d', road: '#3b4054', kerb: [C.white, C.yellow], seed: 67,
      scene: 'tower', block: 'barrier', slip: ['#14161d', '#000'] },
    { icon: '🌋', length: 25000, halfWidth: 116, curve: 100, spacing: 190, pairs: 0.58, rival: 0.97, skill: 0.94,
      ground: '#3a2a2a', ground2: '#4a3030', road: '#2b2b33', kerb: ['#ff7b00', C.yellow], seed: 79,
      scene: 'lava', block: 'boulder', slip: ['#ff6b00', C.yellow], fx: 'embers' },
    { icon: '🌙', length: 26000, halfWidth: 112, curve: 110, spacing: 182, pairs: 0.6, rival: 0.98, skill: 0.95,
      ground: '#9aa0ad', ground2: '#8d93a1', road: '#5d6272', kerb: [C.white, '#9b5de5'], seed: 97,
      scene: 'crater', block: 'meteor', slip: ['#c9f0ff', '#5d8fb0'] },
  ];
  const LAST = LEVELS.length - 1;

  // --- small helpers -----------------------------------------------------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  function seeded(seed) { // repeatable random numbers, so a track is always the same
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const fmtTime = (s) => s.toFixed(1).replace('.', ',') + ' s';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- saved progress (this device only) ----------------------------------
  const SAVE_KEY = 'moto-fulmine';
  let save = { unlocked: 1, best: LEVELS.map(() => 0) };
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && Array.isArray(s.best)) save = { unlocked: clamp(s.unlocked | 0, 1, LEVELS.length), best: LEVELS.map((_, i) => Number(s.best[i]) || 0) }; } catch (e) { /* no saved game */ }
  const store = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } };

  // --- sound (made in code) -------------------------------------------------
  let audio = null, engine = null, muted = false;
  function startAudio() {
    if (audio) { if (audio.state === 'suspended') audio.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio = new AC();
    const osc = audio.createOscillator(), filter = audio.createBiquadFilter(), gain = audio.createGain();
    osc.type = 'sawtooth'; filter.type = 'lowpass'; filter.frequency.value = 500; gain.gain.value = 0;
    osc.connect(filter).connect(gain).connect(audio.destination); osc.start();
    engine = { osc, gain };
  }
  function beep(freq, dur, type, vol) {
    if (!audio || muted) return;
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = type || 'square'; o.frequency.value = freq * (0.95 + Math.random() * 0.1);
    g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
  }
  function thud() {
    if (!audio || muted) return;
    const len = audio.sampleRate * 0.25, buf = audio.createBuffer(1, len, audio.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
    const src = audio.createBufferSource(), g = audio.createGain();
    src.buffer = buf; g.gain.value = 0.3; src.connect(g).connect(audio.destination); src.start();
  }
  function engineSound(speed, on) {
    if (!engine) return;
    engine.osc.frequency.value = 55 + speed * 0.22;
    engine.gain.gain.value = on && !muted ? 0.035 : 0;
  }

  // --- input ----------------------------------------------------------------
  const keys = { left: false, right: false, gas: false, brake: false };
  let touchMode = false;
  const KEYMAP = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'gas', ArrowDown: 'brake', a: 'left', d: 'right', w: 'gas', s: 'brake' };
  addEventListener('keydown', (e) => { const k = KEYMAP[e.key]; if (k) { keys[k] = true; touchMode = false; if (e.key.startsWith('Arrow')) e.preventDefault(); } });
  addEventListener('keyup', (e) => { const k = KEYMAP[e.key]; if (k) keys[k] = false; });
  addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if ((k === 'p' || k === 'escape') && racing()) { setPaused(!paused); e.preventDefault(); }
    else if (k === 'm') muteBtn.click();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });
  addEventListener('blur', () => { keys.left = keys.right = keys.gas = keys.brake = false; });
  const pad = document.getElementById('pad');
  pad.querySelectorAll('button').forEach((b) => {
    const set = (v) => (e) => { e.preventDefault(); keys[b.dataset.key] = v; touchMode = true; };
    b.addEventListener('pointerdown', set(true));
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => b.addEventListener(n, set(false)));
  });
  const coarse = matchMedia('(pointer: coarse)').matches;

  // --- game state -----------------------------------------------------------
  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d');
  let level = null, levelIndex = 0, obstacles = [], particles = [];
  let player = null, rival = null;
  let mode = 'menu'; // menu | countdown | race | finish | result | podium
  let clock = 0, countdown = 0, raceTime = 0, finishTimer = 0, winner = null, shake = 0, lastBeep = 0;

  const centre = (d) => W / 2 + level.curve * Math.sin(d / 700) * clamp((d - 300) / 600, 0, 1);

  function newBike(color, x) {
    return { color, x, d: 0, v: 0, vx: 0, stun: 0, slip: 0, slipDir: 1, boost: 0, ghost: 0, max: TOP_SPEED, done: false, lane: 0, laneTimer: 0 };
  }

  function buildTrack() {
    const rnd = seeded(level.seed), hw = level.halfWidth;
    obstacles = [];
    let d = 700, n = 0;
    while (d < level.length - 500) {
      n++;
      if (n % 7 === 0) {
        obstacles.push({ kind: 'boost', d, x: (rnd() - 0.5) * hw, r: 26 });
      } else {
        const t = rnd(), kind = t < 0.4 ? 'cone' : t < 0.7 ? 'slip' : 'block';
        const x = (rnd() * 2 - 1) * (hw - 26);
        const add = (k, dd, xx) => obstacles.push({ kind: k, d: dd, x: clamp(xx, -hw + 16, hw - 16), r: k === 'cone' ? 11 : k === 'slip' ? 26 : 19 });
        add(kind, d, x);
        if (kind === 'cone' && rnd() < 0.5) { const dir = x > 0 ? -1 : 1; add('cone', d + 40, x + dir * 34); add('cone', d + 80, x + dir * 68); }
        if (rnd() < level.pairs) {
          const x2 = (rnd() * 2 - 1) * (hw - 26);
          if (Math.abs(x2 - x) > 110) add(rnd() < 0.5 ? 'block' : 'slip', d + (rnd() - 0.5) * 60, x2);
        }
      }
      d += level.spacing * (0.7 + rnd() * 0.6);
    }
  }

  function startLevel(i) {
    levelIndex = i; level = LEVELS[i];
    live.textContent = T.liveStart.replace('{n}', (i + 1) + ', ' + T.levels[i]);
    buildTrack();
    particles = [];
    player = newBike(C.red, W / 2 - 45);
    rival = newBike(C.blue, W / 2 + 45);
    mode = 'countdown'; countdown = 3.2; raceTime = 0; winner = null; shake = 0; lastBeep = 4;
    show(null);
    startAudio();
  }

  // --- simulation -----------------------------------------------------------
  function puff(x, d, color, count, power) {
    for (let i = 0; i < count; i++) {
      particles.push({ x, d, vx: (Math.random() - 0.5) * power, vd: (Math.random() - 0.3) * power, life: 0.3 + Math.random() * 0.4, age: 0, color, size: 3 + Math.random() * 4 });
    }
  }

  function rivalInput() {
    const hw = level.halfWidth, cNow = centre(rival.d);
    let nearest = null;
    for (const ob of obstacles) {
      if (ob.gone || ob.kind === 'boost') continue;
      const ahead = ob.d - rival.d;
      if (ahead < -10 || ahead > 250) continue;
      if (Math.abs(centre(ob.d) + ob.x - rival.x) > ob.r + 28) continue;
      if (!nearest || ob.d < nearest.d) nearest = ob;
    }
    rival.laneTimer -= 1 / 60;
    if (rival.laneTimer <= 0) { rival.laneTimer = 1.5 + Math.random() * 2.5; rival.lane = (Math.random() - 0.5) * hw; }
    let want = rival.lane;
    if (nearest) {
      if (nearest.seen === undefined) nearest.seen = Math.random() < level.skill; // sometimes the computer notices too late
      if (nearest.seen) {
        const side = rival.x - cNow >= nearest.x ? 1 : -1;
        want = nearest.x + side * (nearest.r + 46);
        if (Math.abs(want) > hw - 14) want = nearest.x - side * (nearest.r + 46);
      }
    }
    const target = centre(rival.d + 100) + want;
    // The computer waits a little when far ahead and pushes when far behind, so the race stays close.
    const gap = rival.d - player.d;
    rival.max = TOP_SPEED * level.rival * (gap > 800 ? 0.92 : gap < -800 ? 1.06 : 1);
    return { steer: clamp((target - rival.x) / 30, -1, 1), gas: true, brake: false };
  }

  function updateBike(b, input, dt, isPlayer) {
    const hw = level.halfWidth, c = centre(b.d);
    const offRoad = Math.abs(b.x - c) > hw;
    b.stun = Math.max(0, b.stun - dt); b.slip = Math.max(0, b.slip - dt);
    b.boost = Math.max(0, b.boost - dt); b.ghost = Math.max(0, b.ghost - dt);

    let top = b.max * (b.boost > 0 ? 1.3 : 1) * (offRoad ? 0.45 : 1);
    if (b.done) top = 0;
    if (input.gas && b.stun <= 0 && !b.done) b.v += 420 * dt; else b.v -= 170 * dt;
    if (input.brake) b.v -= 700 * dt;
    if (b.v > top) b.v = Math.max(top, b.v - 900 * dt);
    b.v = Math.max(0, b.v);

    const grip = 0.35 + 0.65 * Math.min(1, b.v / 200);
    const wantVx = b.slip > 0 ? b.slipDir * 230 + input.steer * 70 : input.steer * 300 * grip;
    b.vx += (wantVx - b.vx) * Math.min(1, dt * 10);
    b.x = clamp(b.x + b.vx * dt, c - hw - 45, c + hw + 45);
    b.d += b.v * dt;

    if (offRoad && b.v > 80 && Math.random() < 0.4) puff(b.x, b.d - 20, level.ground2, 1, 60);

    for (const ob of obstacles) {
      if (ob.gone) continue;
      if (Math.abs(ob.d - b.d) > ob.r + 14) continue;
      const ox = centre(ob.d) + ob.x;
      if (Math.abs(ox - b.x) > ob.r + 9) continue;
      if (ob.kind === 'cone') {
        ob.gone = true; b.v *= 0.6; puff(ox, ob.d, '#f77f00', 8, 220);
        if (isPlayer) { beep(220, 0.12, 'square'); shake = Math.max(shake, 0.3); }
      } else if (ob.kind === 'slip') {
        if (b.slip <= 0 && b.ghost <= 0) { b.slip = 0.8; b.slipDir = Math.random() < 0.5 ? -1 : 1; if (isPlayer) beep(600, 0.3, 'sine', 0.06); }
      } else if (ob.kind === 'block') {
        if (b.ghost <= 0) {
          b.v = 40; b.stun = 0.6; b.ghost = 1.5; puff(ox, ob.d, C.white, 14, 260);
          if (isPlayer) { thud(); shake = 1; }
        }
      } else if (ob.kind === 'boost') {
        if (b.boost <= 0.2) { b.boost = 1.3; b.v = Math.max(b.v, b.max * 1.15); if (isPlayer) { beep(520, 0.1, 'triangle'); beep(780, 0.2, 'triangle'); } }
      }
    }
    if (b.boost > 0 && Math.random() < 0.6) puff(b.x, b.d - 24, C.yellow, 1, 50);
    if (!b.done && b.d >= level.length) { b.done = true; if (!winner) { winner = b; finishTimer = 1.4; } }
  }

  let paused = false;
  const racing = () => mode === 'countdown' || mode === 'race';
  function setPaused(on) {
    const was = paused;
    paused = on && racing();
    pauseBtn.textContent = paused ? '▶' : '⏸';
    pauseBtn.setAttribute('aria-label', paused ? T.resume : T.pause);
    pauseBtn.setAttribute('aria-pressed', String(paused));
    if (paused) { keys.left = keys.right = keys.gas = keys.brake = false; engineSound(0, false); }
    if (paused !== was) live.textContent = paused ? T.livePaused : T.liveResumed;
  }

  function update(dt) {
    pauseBtn.hidden = !racing();
    if (paused) { if (!racing()) setPaused(false); else return; }
    clock += dt;
    if (mode === 'podium') updatePodium(dt);
    if (mode === 'countdown') {
      countdown -= dt;
      const n = Math.ceil(countdown);
      if (n !== lastBeep && n >= 1 && n <= 3) { lastBeep = n; beep(440, 0.15, 'square'); }
      if (countdown <= 0) { mode = 'race'; beep(880, 0.4, 'square'); }
    }
    if (mode === 'race' || mode === 'finish') {
      if (!player.done) raceTime += dt;
      const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      updateBike(player, { steer, gas: keys.gas || touchMode, brake: keys.brake }, dt, true);
      updateBike(rival, rivalInput(), dt, false);
      // bikes bump into each other
      if (Math.abs(player.d - rival.d) < 44 && Math.abs(player.x - rival.x) < 24) {
        const dir = player.x >= rival.x ? 1 : -1;
        player.vx += dir * 260; rival.vx -= dir * 260;
        (player.d < rival.d ? player : rival).v *= 0.92;
      }
      if (winner) {
        mode = 'finish'; finishTimer -= dt;
        if (finishTimer <= 0) endRace();
      }
    }
    for (const p of particles) { p.age += dt; p.x += p.vx * dt; p.d += p.vd * dt; }
    particles = particles.filter((p) => p.age < p.life);
    shake = Math.max(0, shake - dt * 2.5);
    engineSound(player ? player.v : 0, mode === 'race' || mode === 'finish' || mode === 'countdown');
  }

  function endRace() {
    mode = 'result';
    const won = winner === player, time = fmtTime(raceTime);
    const title = document.getElementById('resultTitle'), text = document.getElementById('resultText'), main = document.getElementById('resultMain');
    if (won) {
      if (!save.best[levelIndex] || raceTime < save.best[levelIndex]) save.best[levelIndex] = Math.round(raceTime * 10) / 10;
      save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, levelIndex + 2));
      store();
      if (levelIndex === LAST) { startPodium(); return; }
      title.textContent = '🏁 ' + T.win;
      text.textContent = T.winText.replace('{t}', time);
      main.textContent = T.next;
      main.onclick = () => startLevel(levelIndex + 1);
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.25, 'triangle'), i * 130));
    } else {
      title.textContent = T.lose; text.textContent = T.loseText; main.textContent = T.retry;
      main.onclick = () => startLevel(levelIndex);
      beep(200, 0.5, 'sawtooth', 0.05);
    }
    panels.result.classList.remove('podium');
    show('result');
    main.focus();
  }

  // --- podium: the ending after the last track, drawn with big square pixels like an old arcade game ---
  let podiumTime = 0, podiumPanel = false, confetti = [];
  function startPodium() {
    mode = 'podium'; podiumTime = 0; podiumPanel = false;
    const colours = [C.red, C.blue, C.yellow, C.white, '#2ec4b6'];
    confetti = Array.from({ length: 70 }, (_, i) => ({ x: Math.random() * W, y: -Math.random() * H, v: 70 + Math.random() * 90, sway: Math.random() * 7, c: colours[i % 5], s: 5 + (i % 3) * 5 }));
    show(null); pad.classList.remove('on');
    [392, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, i === 7 ? 0.6 : 0.2, 'square', 0.07), i * 170));
  }
  function updatePodium(dt) {
    podiumTime += dt;
    for (const c of confetti) { c.y += c.v * dt; if (c.y > H) { c.y = -10; c.x = Math.random() * W; } }
    if (!podiumPanel && podiumTime > 2.6) { // the button comes after the scene has been seen
      podiumPanel = true;
      const main = document.getElementById('resultMain');
      main.textContent = T.again; main.onclick = toMenu;
      panels.result.classList.add('podium');
      show('result'); main.focus();
    }
  }
  function drawPodium() {
    const P = 5, t = podiumTime;
    const box = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    // sky in flat bands, a striped sun, a chequered floor
    ['#1b1464', '#2d1b8a', '#5a2ca0', '#a83279', '#e6504b', '#f79a3e'].forEach((c, i) => box(0, i * 75, W, 76, c));
    for (let y = 300; y < 450; y += P) {
      if (y > 380 && Math.floor((y - 380) / P) % 4 === 3) continue;
      const half = Math.round(Math.sqrt(130 * 130 - (450 - y) * (450 - y)) / P) * P;
      box(W / 2 - half, y, half * 2, P, y > 400 ? '#ff5fa2' : '#ff8fc0');
    }
    for (let j = 0; j < 9; j++) for (let i = 0; i < 12; i++) box(i * 40, 450 + j * 30, 40, 30, (i + j) % 2 ? '#2a3147' : C.dark);
    // the three steps
    const step = (x, top, face, side, n) => {
      box(x, top, 120, 640 - top, face); box(x, top, 120, 10, C.white); box(x + 105, top + 10, 15, 630 - top, side);
      ctx.font = '900 54px "Courier New", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = side; ctx.fillText(n, x + 56, top + 58); ctx.fillStyle = C.dark; ctx.fillText(n, x + 53, top + 55);
    };
    step(60, 520, '#c0c6d4', '#8c93a5', '2'); step(300, 550, '#cd7f32', '#955a1f', '3'); step(180, 470, C.yellow, '#b8860b', '1');
    // riders made of squares: legs, jacket, arms, helmet with visor
    const rider = (cx, foot, colour, cheer) => {
      const u = (ux, uy, uw, uh, c) => box(cx + ux * P, foot + uy * P, uw * P, uh * P, c);
      u(-3, -4, 2, 4, '#11151f'); u(1, -4, 2, 4, '#11151f');
      u(-3, -10, 6, 6, colour);
      if (cheer) { u(-5, -16, 2, 8, colour); u(3, -16, 2, 8, colour); } else { u(-5, -10, 2, 5, colour); u(3, -10, 2, 5, colour); }
      u(-3, -15, 6, 5, C.white); u(-2, -13, 4, 2, '#11151f'); u(-1, -15, 2, 1, colour);
      if (cheer) { // the gold cup above the head
        u(-2, -18, 4, 1, '#b8860b'); u(-1, -19, 2, 1, C.yellow); u(-3, -23, 6, 4, C.yellow); u(-4, -23, 1, 2, C.yellow); u(3, -23, 1, 2, C.yellow); u(-2, -22, 1, 2, C.white);
      }
    };
    const hop = reduceMotion ? 0 : Math.round(Math.abs(Math.sin(t * 5)) * 3) * P;
    rider(120, 520, C.blue, false); rider(360, 550, '#2ec4b6', false); rider(240, 470 - hop, C.red, true);
    for (const c of confetti) box(Math.round((c.x + Math.sin(t * 3 + c.sway) * 12) / P) * P, Math.round(c.y / P) * P, c.s, c.s, c.c);
    // big title with a hard shadow, changing colour once a second
    const word = T.champion.toUpperCase();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 58px "Courier New", monospace';
    box(0, 62, W, 6, C.yellow); box(0, 152, W, 6, C.yellow);
    ctx.fillStyle = C.dark; ctx.fillText(word, W / 2 + 6, 116); ctx.fillStyle = C.red; ctx.fillText(word, W / 2 + 3, 113);
    ctx.fillStyle = Math.floor(t) % 2 ? C.white : C.yellow; ctx.fillText(word, W / 2, 110);
    ctx.font = '700 20px "Courier New", monospace';
    const line = (text, y) => { ctx.fillStyle = C.dark; ctx.fillText(text, W / 2 + 2, y + 2); ctx.fillStyle = C.white; ctx.fillText(text, W / 2, y); };
    line(T.championText, 196); line(T.lastTime.replace('{t}', fmtTime(raceTime)), 226);
  }

  // --- drawing --------------------------------------------------------------
  const sy = (d) => PLAYER_Y - (d - player.d);
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function shape(fill, stroke) { ctx.fillStyle = fill; ctx.fill(); if (stroke !== false) { ctx.strokeStyle = stroke || C.dark; ctx.lineWidth = 2; ctx.stroke(); } }
  function circle(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); }
  function ellipse(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); }

  function drawRoad() {
    const hw = level.halfWidth, STEP = 6;
    ctx.fillStyle = level.ground; ctx.fillRect(0, 0, W, H);
    for (let y = -STEP; y < H + STEP; y += STEP) { // ground stripes give the feeling of speed
      const d = player.d + PLAYER_Y - y;
      if (Math.floor(d / 120) % 2 === 0) { ctx.fillStyle = level.ground2; ctx.fillRect(0, y, W, STEP + 1); }
    }
    for (let y = -STEP; y < H + STEP; y += STEP) {
      const d = player.d + PLAYER_Y - y, c = centre(d);
      ctx.fillStyle = level.kerb[Math.floor(d / 40) & 1]; ctx.fillRect(c - hw - 8, y - 1, hw * 2 + 16, STEP + 2);
    }
    ctx.beginPath(); // the asphalt as one shape, so no thin lines show between the strips
    for (let y = -STEP; y <= H + STEP; y += STEP) ctx.lineTo(centre(player.d + PLAYER_Y - y) - hw, y);
    for (let y = H + STEP; y >= -STEP; y -= STEP) ctx.lineTo(centre(player.d + PLAYER_Y - y) + hw, y);
    ctx.fillStyle = level.road; ctx.fill();
    for (let y = -STEP; y < H + STEP; y += STEP) {
      const d = player.d + PLAYER_Y - y, c = centre(d);
      if (Math.floor(d / 50) % 2 === 0) { ctx.fillStyle = '#d9dce3'; ctx.fillRect(c - 3, y - 1, 6, STEP + 2); }
    }
    for (const line of [0, level.length]) { // start and finish: chequered strip
      const y = sy(line);
      if (y < -30 || y > H + 30) continue;
      const c = centre(line);
      for (let i = 0; i < Math.ceil(hw * 2 / 15); i++) for (let j = 0; j < 2; j++) {
        ctx.fillStyle = (i + j) % 2 ? C.dark : C.white;
        ctx.fillRect(c - hw + i * 15, y - 15 + j * 15, Math.min(15, hw * 2 - i * 15), 15);
      }
    }
  }

  function drawScenery() {
    const hw = level.halfWidth, from = Math.floor((player.d - (H - PLAYER_Y) - 60) / 110), to = Math.floor((player.d + PLAYER_Y + 60) / 110);
    for (let k = to; k >= from; k--) for (const side of [-1, 1]) {
      const h = hash(k * 2 + side + levelIndex * 1000);
      if (h > 0.8) continue;
      const d = k * 110 + hash(k + side * 7) * 60, x = centre(d) + side * (hw + 55 + h * 110), y = sy(d);
      const scene = level.scene;
      if (scene !== 'lava' && scene !== 'crater') { ctx.fillStyle = 'rgba(0,0,0,.18)'; ellipse(x + 5, y + 8, 20, 12); ctx.fill(); }
      if (scene === 'tree') {
        circle(x, y, 20); shape('#2d8a4e', '#1e5c35'); circle(x - 6, y - 6, 8); shape('#48b06a', false);
      } else if (scene === 'cactus') {
        rr(x - 6, y - 20, 12, 36, 6); shape('#3a9d5d', '#236b3d'); rr(x - 18, y - 6, 12, 8, 4); shape('#3a9d5d', '#236b3d'); rr(x + 6, y - 12, 12, 8, 4); shape('#3a9d5d', '#236b3d');
      } else if (scene === 'pine') { // snowy pine
        ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 11 : 22; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath();
        shape('#2f6f5e', '#1c463b'); circle(x, y, 7); shape(C.white, false);
      } else if (scene === 'palm') { // six leaves around a trunk
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + h; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 13, 5, a, 0, 7); shape('#2fa866', '#1b6b3f'); }
        circle(x, y, 5); shape('#8a5a2b', false);
      } else if (scene === 'autumn') { // tree with orange, red or yellow leaves
        circle(x, y, 20); shape(['#e07a1f', '#c8402a', '#e3b23c'][Math.floor(h * 30) % 3], '#7a3b12'); circle(x - 6, y - 6, 8); shape('rgba(255,255,255,.25)', false);
      } else if (scene === 'tower') { // roof of a building with lit windows
        rr(x - 22, y - 22, 44, 44, 4); shape('#3d4463', '#1a1d2b');
        for (let i = 0; i < 4; i++) { ctx.fillStyle = hash(k * 4 + i + side) > 0.4 ? C.yellow : '#252a3d'; ctx.fillRect(x - 14 + (i % 2) * 16, y - 14 + (i >> 1) * 16, 12, 12); }
      } else if (scene === 'lava') { // glowing pool
        circle(x, y, 19); shape('#ff6b00', '#7a1e00'); circle(x, y, 9 + Math.sin(clock * 3 + k) * 2); shape(C.yellow, false);
      } else { // crater
        ellipse(x, y, 22, 16); shape('#7b8190', '#6a707e'); ellipse(x + 3, y + 3, 13, 9); shape('#6f7584', false);
      }
    }
  }

  function drawObstacle(ob) {
    const x = centre(ob.d) + ob.x, y = sy(ob.d);
    if (y < -50 || y > H + 50 || ob.gone) return;
    if (ob.kind === 'cone') {
      rr(x - 11, y - 11, 22, 22, 3); shape('#f77f00'); circle(x, y, 7); shape(C.white, false); circle(x, y, 4); shape('#f77f00', false);
    } else if (ob.kind === 'slip') {
      ellipse(x, y, 28, 19); shape(level.slip[0], level.slip[1]);
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 14, y - 6); ctx.lineTo(x - 2, y - 10); ctx.moveTo(x + 4, y + 6); ctx.lineTo(x + 15, y + 2); ctx.stroke();
    } else if (ob.kind === 'block') {
      ctx.fillStyle = 'rgba(0,0,0,.22)'; ellipse(x + 4, y + 6, 22, 16); ctx.fill();
      const block = level.block;
      if (block === 'hay') { // hay bale
        rr(x - 20, y - 15, 40, 30, 6); shape('#f2c14e', '#9c6b12');
        ctx.strokeStyle = '#9c6b12'; ctx.beginPath(); ctx.moveTo(x - 7, y - 15); ctx.lineTo(x - 7, y + 15); ctx.moveTo(x + 7, y - 15); ctx.lineTo(x + 7, y + 15); ctx.stroke();
      } else if (block === 'rock' || block === 'boulder') { // rock; on the volcano it is dark with a glowing crack
        const hot = block === 'boulder';
        ctx.beginPath(); [[-19, 4], [-12, -14], [4, -18], [18, -8], [19, 9], [6, 17], [-10, 15]].forEach(([px, py]) => ctx.lineTo(x + px, y + py)); ctx.closePath();
        shape(hot ? '#2a2226' : '#8d8d99', hot ? '#ff7b00' : '#4a4a55');
        if (hot) { ctx.strokeStyle = '#ff7b00'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 9, y - 6); ctx.lineTo(x - 1, y + 1); ctx.lineTo(x + 8, y - 2); ctx.stroke(); }
        else { circle(x - 4, y - 5, 5); shape('#b4b4c0', false); }
      } else if (block === 'castle') { // sandcastle with four towers and a flag
        rr(x - 17, y - 14, 34, 28, 4); shape('#e6c275', '#a07a2c');
        for (const [px, py] of [[-15, -12], [15, -12], [-15, 12], [15, 12]]) { circle(x + px, y + py, 6); shape('#f0d28c', '#a07a2c'); }
        ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 10, y - 2); ctx.lineTo(x, y + 2); ctx.closePath(); shape(C.red, false);
      } else if (block === 'log') { // fallen trunk
        rr(x - 22, y - 11, 44, 22, 10); shape('#8a5a2b', '#4f3214'); circle(x + 12, y, 8); shape('#c99a5b', '#4f3214'); circle(x + 12, y, 3); shape('#8a5a2b', false);
      } else if (block === 'barrier') { // red and white road barrier
        rr(x - 22, y - 9, 44, 18, 3); shape(C.white);
        ctx.fillStyle = C.red; for (let i = 0; i < 3; i++) ctx.fillRect(x - 18 + i * 14, y - 8, 7, 16);
      } else if (block === 'meteor') { // rock fallen from space
        circle(x, y, 17); shape('#6d5a8c', '#3b2d55'); circle(x - 6, y - 4, 4); shape('#52426d', false); circle(x + 6, y + 5, 3); shape('#52426d', false); circle(x + 5, y - 7, 2); shape('#52426d', false);
      } else { // snowman
        circle(x, y + 3, 17); shape(C.white, '#7d93a8'); circle(x, y - 6, 11); shape(C.white, '#7d93a8');
        ctx.fillStyle = C.dark; circle(x - 4, y - 8, 1.8); ctx.fill(); circle(x + 4, y - 8, 1.8); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - 2, y - 5); ctx.lineTo(x + 2, y - 5); ctx.lineTo(x, y + 3); ctx.closePath(); shape('#f77f00', false);
      }
    } else { // boost pad: arrows that move forward
      rr(x - 26, y - 26, 52, 52, 10); shape('rgba(255,209,102,.35)', C.yellow);
      ctx.strokeStyle = C.yellow; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const slide = (clock * 40) % 16;
      for (let i = 0; i < 2; i++) { const yy = y + 12 - i * 16 - slide * 0.4; ctx.beginPath(); ctx.moveTo(x - 13, yy); ctx.lineTo(x, yy - 12); ctx.lineTo(x + 13, yy); ctx.stroke(); }
    }
  }

  function drawBike(b) {
    const y = sy(b.d);
    if (y < -60 || y > H + 60) return;
    ctx.save();
    ctx.translate(b.x, y);
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ellipse(4, 6, 12, 24); ctx.fill();
    if (b.ghost > 0 && Math.floor(clock * 14) % 2) ctx.globalAlpha = 0.4; // blinking after a crash
    ctx.rotate(clamp(b.vx / 300, -1, 1) * 0.3 + (b.slip > 0 ? Math.sin(clock * 30) * 0.25 : 0) + (b.stun > 0 ? b.stun * 6 : 0));
    rr(-4, -27, 8, 15, 3); shape('#11151f'); rr(-5, 12, 10, 16, 3); shape('#11151f'); // wheels
    rr(-6, -18, 12, 36, 6); shape('#3a4257');                                           // body
    rr(-14, -15, 28, 5, 2); shape('#11151f', false);                                    // handlebar
    ellipse(0, 5, 9, 11); shape(b.color);                                               // rider's jacket
    circle(0, -3, 8); shape(C.white); ctx.fillStyle = b.color; ctx.fillRect(-2, -11, 4, 16); // helmet with a stripe
    ctx.restore();
  }

  function drawHud() {
    // progress bar: both bikes between start and finish
    const x0 = 70, x1 = W - 120;
    ctx.fillStyle = 'rgba(29,36,51,.75)'; rr(10, 10, W - 70, 40, 12); ctx.fill();
    ctx.strokeStyle = C.white; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, 30); ctx.lineTo(x1, 30); ctx.stroke();
    ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🏁', x1 + 14, 30);
    for (const b of [rival, player]) { circle(x0 + (x1 - x0) * clamp(b.d / level.length, 0, 1), 30, 7); shape(b.color, C.white); }
    const ahead = player.d >= rival.d;
    ctx.font = '800 24px "Segoe UI", Arial, sans-serif'; ctx.fillStyle = ahead ? C.yellow : C.white; ctx.fillText(ahead ? T.first : T.second, 38, 31);
    // time and speed
    ctx.font = '700 16px "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = C.white;
    ctx.strokeStyle = C.dark; ctx.lineWidth = 4; ctx.lineJoin = 'round';
    const info = fmtTime(raceTime) + '   ' + Math.round(player.v * 0.3) + ' km/h';
    ctx.strokeText(info, 14, 68); ctx.fillText(info, 14, 68);
    // where the rival is when out of sight
    const ry = sy(rival.d);
    if (ry < 60 || ry > H) {
      const up = ry < 60, ay = up ? 96 : H - 26, ax = clamp(rival.x, 30, W - 30);
      ctx.fillStyle = C.blue; ctx.strokeStyle = C.white; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ax, ay + (up ? -12 : 12)); ctx.lineTo(ax - 11, ay + (up ? 6 : -6)); ctx.lineTo(ax + 11, ay + (up ? 6 : -6)); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.font = '700 13px "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = C.white; ctx.strokeStyle = C.dark; ctx.lineWidth = 3;
      const m = Math.round(Math.abs(rival.d - player.d) / 10) + ' m';
      ctx.strokeText(m, ax, ay + (up ? 20 : -18)); ctx.fillText(m, ax, ay + (up ? 20 : -18));
    }
    if (mode === 'countdown' || (mode === 'race' && raceTime < 0.8)) {
      const text = mode === 'countdown' ? String(Math.min(3, Math.ceil(countdown))) : T.go;
      ctx.font = '900 110px "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = C.yellow; ctx.strokeStyle = C.dark; ctx.lineWidth = 10;
      ctx.strokeText(text, W / 2, H * 0.38); ctx.fillText(text, W / 2, H * 0.38);
    }
    if (paused) {
      ctx.fillStyle = 'rgba(29, 36, 51, .72)'; ctx.fillRect(0, 0, W, H);
      ctx.textAlign = 'center'; ctx.fillStyle = C.yellow;
      ctx.font = '900 64px "Segoe UI", Arial, sans-serif'; ctx.fillText(T.paused, W / 2, H * 0.42);
      ctx.fillStyle = C.white; ctx.font = '700 20px "Segoe UI", Arial, sans-serif'; ctx.fillText(T.pausedHint, W / 2, H * 0.5);
    }
  }

  function draw() {
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    if (!player) { ctx.fillStyle = C.dark; ctx.fillRect(0, 0, W, H); return; }
    if (mode === 'podium') { drawPodium(); return; }
    ctx.save();
    const s = shake * shake * (reduceMotion ? 2 : 9);
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    drawRoad();
    for (const ob of obstacles) drawObstacle(ob);
    for (const p of particles) { ctx.globalAlpha = 1 - p.age / p.life; ctx.fillStyle = p.color; circle(p.x, sy(p.d), p.size); ctx.fill(); }
    ctx.globalAlpha = 1;
    drawBike(rival); drawBike(player);
    drawScenery();
    if (level.fx) { // falling snow or leaves, rising embers
      const up = level.fx === 'embers';
      for (let i = 0; i < 40; i++) {
        const x = (hash(i) * W + Math.sin(clock + i) * 20 + W) % W;
        const fall = (hash(i + 99) * H + clock * (60 + hash(i + 5) * 80) + player.d * 0.5) % H, y = up ? H - fall : fall;
        ctx.fillStyle = level.fx === 'snow' ? 'rgba(255,255,255,.85)' : level.fx === 'leaves' ? ['#e07a1f', '#c8402a', '#e3b23c'][i % 3] : i % 2 ? '#ff7b00' : C.yellow;
        if (level.fx === 'leaves') { ctx.save(); ctx.translate(x, y); ctx.rotate(clock * 2 + i); ctx.fillRect(-4, -2, 8, 4); ctx.restore(); }
        else { circle(x, y, 1.5 + hash(i + 3) * 2); ctx.fill(); }
      }
    }
    ctx.restore();
    if (mode !== 'menu') drawHud();
  }

  // --- panels ---------------------------------------------------------------
  const panels = { menu: document.getElementById('menu'), result: document.getElementById('result') };
  function show(name) {
    for (const k in panels) panels[k].hidden = k !== name;
    pad.classList.toggle('on', !name && (coarse || touchMode));
  }
  function buildMenu() {
    const box = document.getElementById('levels');
    box.textContent = '';
    LEVELS.forEach((lv, i) => {
      const b = document.createElement('button'), open = i < save.unlocked;
      b.type = 'button'; b.className = 'level'; b.disabled = !open;
      const icon = document.createElement('span'); icon.className = 'icon'; icon.textContent = open ? lv.icon : '🔒';
      const name = document.createElement('span'); name.className = 'name'; name.textContent = (i + 1) + '. ' + T.levels[i];
      const small = document.createElement('small');
      small.textContent = open ? (save.best[i] ? T.best + ': ' + fmtTime(save.best[i]) : '') : T.locked;
      name.appendChild(small); b.append(icon, name);
      b.onclick = () => startLevel(i);
      box.appendChild(b);
    });
  }
  function toMenu() { mode = 'menu'; buildMenu(); show('menu'); }

  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = T[el.dataset.t]; });
  document.title = T.title;
  document.documentElement.lang = T === TEXTS.it ? 'it' : 'en';
  document.getElementById('how').textContent = coarse ? T.howTouch : T.howKeys + T.howPause;
  canvas.setAttribute('aria-label', T.canvas);
  pad.querySelectorAll('button').forEach((b) => b.setAttribute('aria-label', T[b.dataset.key]));
  // The live line tells screen-reader users what a sighted player sees change on the canvas.
  const live = document.getElementById('live');
  const pauseBtn = document.getElementById('pause');
  pauseBtn.onclick = () => { setPaused(!paused); pauseBtn.blur(); };
  pauseBtn.setAttribute('aria-label', T.pause);
  document.getElementById('resultMenu').onclick = toMenu;
  const muteBtn = document.getElementById('mute');
  muteBtn.setAttribute('aria-label', T.sound); muteBtn.setAttribute('aria-pressed', 'true');
  muteBtn.onclick = () => { muted = !muted; muteBtn.textContent = muted ? '🔇' : '🔊'; muteBtn.setAttribute('aria-pressed', String(!muted)); if (muted) engineSound(0, false); muteBtn.blur(); };
  addEventListener('pointerdown', () => { if (mode !== 'menu' && mode !== 'podium') pad.classList.toggle('on', panels.result.hidden && (coarse || touchMode)); }, true);

  function fit() { // sharp picture on any screen
    const r = canvas.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.max(240, Math.round(r.width * dpr)); canvas.height = Math.round(canvas.width * H / W);
  }
  addEventListener('resize', fit); fit();

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (mode !== 'menu' && mode !== 'result') update(dt); else engineSound(0, false);
    draw();
    requestAnimationFrame(frame);
  }
  // A demo track behind the menu, so the first screen already shows the game.
  level = LEVELS[0]; buildTrack(); player = newBike(C.red, W / 2 - 45); rival = newBike(C.blue, W / 2 + 45);
  toMenu();
  requestAnimationFrame(frame);

  window.motoFulmine = { get state() { return { mode, levelIndex, raceTime, player, rival, winner: winner ? (winner === player ? 'player' : 'rival') : null, length: level.length, obstacles: obstacles.length }; } };
})();
