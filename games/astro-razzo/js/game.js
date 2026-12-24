// Astro Razzo: main loop, entities, drawing and menus.
(function () {
  'use strict';
  const W = 960, H = 640;
  const D = window.AstroData, A = window.AstroAudio;
  const cv = document.getElementById('game');
  const ctx = cv.getContext('2d');
  const $ = (id) => document.getElementById(id);
  // Two players share one keyboard: on phones and tablets the game is single player only.
  const TOUCH = matchMedia('(pointer: coarse)').matches;
  const EMOJI_FONT = '"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
  const TEXT_FONT = '"Arial Black",Impact,sans-serif';
  const SAVE_KEY = 'astrofili-save';
  const MAX_HP = 5, MAX_WEAPON = 4, MAX_BURPS = 3, STARS_FOR_HEART = 50;

  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  // ---------- save ----------
  function loadSave() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (s && typeof s.unlocked === 'number') {
        return { unlocked: clamp(Math.floor(s.unlocked), 1, D.LEVELS.length), best: Math.max(0, Math.floor(s.best) || 0) };
      }
    } catch (e) { /* no save yet or storage blocked */ }
    return { unlocked: 1, best: 0 };
  }
  function storeSave() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* storage blocked */ }
  }
  const save = loadSave();

  // ---------- state ----------
  const keys = {};
  const G = {
    mode: 'menu', paused: false, nPlayers: 1, levelIdx: 0, time: 0, t: 0,
    score: 0, scoreAtStart: 0, stars: 0, killsSinceDrop: 0, shake: 0, introT: 0, endT: 0, overT: 0,
    players: [], bullets: [], ebullets: [], enemies: [], pickups: [], parts: [], texts: [], rings: [],
    queue: [], bossPending: null, boss: null, onPrimary: null,
    net: null, remote: {}, // two phones: 'host' runs the game, 'guest' only draws it; remote = the guest's controls
  };
  const bgStars = [];
  for (let i = 0; i < 90; i++) bgStars.push({ x: rand(0, W), y: rand(0, H), z: rand(0.3, 1) });

  // ---------- emoji sprites (drawn once, then reused) ----------
  const spriteCache = new Map();
  function sprite(emoji, size) {
    const key = emoji + size;
    let c = spriteCache.get(key);
    if (!c) {
      c = document.createElement('canvas');
      const s = Math.ceil(size * 1.5);
      c.width = c.height = s;
      const g = c.getContext('2d');
      g.font = size + 'px ' + EMOJI_FONT;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(emoji, s / 2, s / 2 + size * 0.05);
      spriteCache.set(key, c);
    }
    return c;
  }
  function drawEmoji(emoji, x, y, size, rot, scale) {
    const c = sprite(emoji, size), k = scale || 1;
    ctx.save();
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.drawImage(c, (-c.width / 2) * k, (-c.height / 2) * k, c.width * k, c.height * k);
    ctx.restore();
  }

  // ---------- helpers ----------
  const level = () => D.LEVELS[G.levelIdx];
  const alive = () => G.players.filter((p) => !p.dead);
  function nearestPlayer(x, y) {
    let best = null, bd = Infinity;
    for (const p of alive()) {
      const d = (p.x - x) ** 2 + (p.y - y) ** 2;
      if (d < bd) { bd = d; best = p; }
    }
    return best || { x: W / 2, y: H };
  }
  const hits = (a, b, dist) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < dist * dist;
  function burst(x, y, color, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), s = rand(0.3, 1) * (speed || 220);
      G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.7), max: 0.7, color, r: rand(2, 5) });
    }
  }
  function say(text, x, y, color, size) {
    G.texts.push({ text, x: clamp(x, 90, W - 90), y, color: color || '#fff', size: size || 22, life: 1.1 });
  }

  // ---------- players ----------
  function newPlayer(i) {
    const offset = G.nPlayers === 2 ? (i ? 90 : -90) : 0;
    return {
      i, name: i ? 'GIOCATORE 2' : 'GIOCATORE 1', color: i ? '#3fa9ff' : '#ff4d4d',
      x: W / 2 + offset, y: H - 70, hp: 3, weapon: 1, burps: 1, shield: 0, inv: 2, cool: 0, dead: false, respawn: 0,
    };
  }
  function controls(p) {
    const solo = G.nPlayers === 1 || G.net === 'host'; // with two phones each rocket has one phone
    if (p.i === 1 && G.net === 'host') return G.remote;
    if (p.i === 0) {
      return {
        l: keys.ArrowLeft || (solo && keys.KeyA), r: keys.ArrowRight || (solo && keys.KeyD),
        u: keys.ArrowUp || (solo && keys.KeyW), d: keys.ArrowDown || (solo && keys.KeyS), f: keys.Space,
      };
    }
    return { l: keys.KeyA, r: keys.KeyD, u: keys.KeyW, d: keys.KeyS, f: keys.Tab };
  }
  function shot(p, angle, dx) {
    G.bullets.push({ x: p.x + (dx || 0), y: p.y - 24, vx: Math.sin(angle) * 600, vy: -Math.cos(angle) * 600, color: p.color });
  }
  function fire(p) {
    if (p.weapon === 1) shot(p, 0);
    else if (p.weapon === 2) { shot(p, 0, -10); shot(p, 0, 10); }
    else {
      shot(p, 0); shot(p, -0.2); shot(p, 0.2);
      if (p.weapon >= 4) { shot(p, -0.42); shot(p, 0.42); }
    }
    p.cool = 0.22;
    A.sfx('shoot');
  }
  function updatePlayers(dt, canShoot) {
    for (const p of G.players) {
      if (p.dead) {
        if (G.nPlayers === 2 && alive().length) {
          p.respawn -= dt;
          if (p.respawn <= 0) { p.dead = false; p.hp = 2; p.inv = 3; p.x = W / 2; p.y = H - 70; say(p.name + ' È TORNATO!', p.x, p.y - 40, p.color); A.sfx('power'); }
        }
        continue;
      }
      const c = controls(p), sp = 340;
      p.x = clamp(p.x + ((c.r ? 1 : 0) - (c.l ? 1 : 0)) * sp * dt, 26, W - 26);
      p.y = clamp(p.y + ((c.d ? 1 : 0) - (c.u ? 1 : 0)) * sp * dt, 70, H - 30);
      p.inv = Math.max(0, p.inv - dt);
      p.shield = Math.max(0, p.shield - dt);
      p.cool -= dt;
      if (canShoot && c.f && p.cool <= 0) fire(p);
    }
  }
  function hurt(p) {
    if (p.inv > 0 || p.dead) return;
    if (p.shield > 0) { p.shield = 0; p.inv = 1; A.sfx('shield'); say('SCUDO!', p.x, p.y - 40, '#7fe8ff'); return; }
    p.hp--; p.weapon = Math.max(1, p.weapon - 1); p.inv = 2;
    G.shake = 0.35;
    A.sfx('hurt');
    burst(p.x, p.y, p.color, 18);
    if (p.hp <= 0) { p.dead = true; p.respawn = 6; burst(p.x, p.y, '#ffd54f', 30, 320); say('OH NO!', p.x, p.y - 40, '#ff5252', 28); }
  }
  function burp(p) {
    if (!p || p.dead || p.burps <= 0 || G.mode !== 'play' || G.paused) return;
    p.burps--;
    G.ebullets.length = 0;
    G.rings.push({ x: p.x, y: p.y, r: 20, life: 0.7 });
    G.shake = 0.5;
    A.sfx('burp');
    say('BUUUURP!', p.x, p.y - 60, '#b6ff5c', 40);
    for (const e of G.enemies.slice()) damage(e, e.boss ? 25 : 6);
  }

  // ---------- enemies ----------
  function spawnEnemy(type, x, y) {
    const def = D.ENEMIES[type];
    const mult = 1 + (level().world - 1) * 0.3;
    G.enemies.push({
      def, type, x, x0: x, y, r: def.r, hp: Math.ceil(def.hp * mult), t: 0, phase: rand(0, 6.28), state: 0, st: 0,
      vx: (Math.random() < 0.5 ? -1 : 1) * def.speed, vy: 0, ty: rand(80, 230),
      cool: def.shoot ? rand(1, def.shoot) : 0, flash: 0,
    });
  }
  function spawnBoss() {
    const def = D.BOSSES[G.bossPending];
    const hp = Math.round(def.hp * (G.nPlayers === 2 ? 1.3 : 1));
    G.boss = { def, key: G.bossPending, boss: true, x: W / 2, y: -90, r: def.r, hp, maxHp: hp, t: 0, bt: 0, cool: 1.5, pi: 0, flash: 0 };
    G.enemies.push(G.boss);
    G.bossPending = null;
    A.sfx('boss');
    say('ARRIVA ' + def.name + '!', W / 2, H / 2, '#ffd54f', 34);
  }
  function eshot(x, y, angle, speed, def) {
    G.ebullets.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: 8, color: def.color, emoji: def.bullet });
  }
  function aimAngle(e) {
    const p = nearestPlayer(e.x, e.y);
    return Math.atan2(p.y - e.y, p.x - e.x);
  }
  function enemyShoot(e) {
    const down = Math.PI / 2, kind = e.def.shot;
    if (kind === 'drop') eshot(e.x, e.y + e.r, down, 190, e.def);
    else if (kind === 'aim') eshot(e.x, e.y + e.r * 0.5, aimAngle(e), 200, e.def);
    else for (const a of [-0.35, 0, 0.35]) eshot(e.x, e.y + e.r, down + a, 180, e.def);
  }
  function bossAttack(b) {
    const pat = b.def.patterns[b.pi++ % b.def.patterns.length];
    if (pat === 'aim3') {
      const a = aimAngle(b);
      for (const o of [-0.2, 0, 0.2]) eshot(b.x, b.y + b.r * 0.6, a + o, 220, b.def);
    } else if (pat === 'ring') {
      const off = rand(0, 1);
      for (let i = 0; i < 12; i++) eshot(b.x, b.y, off + (i * Math.PI) / 6, 150, b.def);
    } else if (pat === 'rain') {
      for (let i = -3; i <= 3; i++) eshot(b.x, b.y + b.r * 0.6, Math.PI / 2 + i * 0.22, 190, b.def);
    } else if (G.enemies.length < 9) {
      for (const dx of [-90, 0, 90]) spawnEnemy(pick(b.def.minions), clamp(b.x + dx, 40, W - 40), b.y + 40);
    }
  }
  function updateEnemy(e, dt) {
    e.t += dt;
    e.flash = Math.max(0, e.flash - dt);
    if (e.boss) {
      if (e.y < 120) { e.y += 60 * dt; return; }
      e.bt += dt;
      e.x = W / 2 + Math.sin(e.bt * 0.6) * 300;
      e.cool -= dt;
      if (e.cool <= 0) { bossAttack(e); e.cool = e.hp < e.maxHp / 2 ? 1.7 : 2.4; }
      return;
    }
    const sp = e.def.speed, move = e.def.move;
    if (move === 'straight') {
      e.y += sp * dt; e.x += Math.sin(e.t * 2 + e.phase) * 20 * dt;
    } else if (move === 'zig') {
      e.y += sp * dt; e.x = clamp(e.x0 + Math.sin(e.t * 2 + e.phase) * 130, 30, W - 30);
    } else if (move === 'hop') {
      e.y += sp * dt * (1 + Math.sin(e.t * 5));
      e.x += Math.sign(nearestPlayer(e.x, e.y).x - e.x) * 45 * dt;
    } else if (move === 'bounce') {
      e.x += e.vx * dt; e.y += sp * 0.45 * dt;
      if ((e.x < 30 && e.vx < 0) || (e.x > W - 30 && e.vx > 0)) e.vx = -e.vx;
    } else if (move === 'hover') {
      if (e.t > 14) e.y += sp * 2 * dt; // bored: leaves the screen
      else if (e.y < e.ty) e.y += sp * 1.5 * dt;
      else { e.x += e.vx * dt; if ((e.x < 40 && e.vx < 0) || (e.x > W - 40 && e.vx > 0)) e.vx = -e.vx; }
    } else if (move === 'dive') {
      if (e.state === 0) { e.y += sp * dt; if (e.y >= e.ty * 0.7) { e.state = 1; e.st = 0.8; } }
      else if (e.state === 1) {
        e.st -= dt;
        if (e.st <= 0) { const a = aimAngle(e); e.vx = Math.cos(a) * 420; e.vy = Math.sin(a) * 420; e.state = 2; }
      } else { e.x += e.vx * dt; e.y += e.vy * dt; }
    }
    if (e.def.shoot && e.y > 20 && e.y < H * 0.62) {
      e.cool -= dt;
      if (e.cool <= 0) { enemyShoot(e); e.cool = e.def.shoot * rand(0.7, 1.3); }
    }
    if (e.y > H + 60 || e.x < -100 || e.x > W + 100) e.gone = true;
  }
  function dropPickup(x, y, kind) {
    G.pickups.push({ x, y, kind, vy: 95, t: 0 });
  }
  const POWERUPS = { pizza: '🍕', gelato: '🍦', cioccolato: '🍫', bibita: '🥤', stella: '⭐' };
  function damage(e, amount) {
    if (e.gone) return;
    e.hp -= amount; e.flash = 0.08;
    if (e.hp > 0) { A.sfx(e.boss ? 'bossHit' : 'hit'); return; }
    e.gone = true;
    G.score += e.def.score;
    burst(e.x, e.y, e.def.color, e.boss ? 80 : 14, e.boss ? 420 : 220);
    if (e.boss) {
      G.boss = null; G.shake = 0.8;
      A.sfx('boom');
      say('SCONFITTO!', e.x, e.y, '#ffd54f', 40);
      for (let i = 0; i < 12; i++) dropPickup(e.x + rand(-90, 90), e.y + rand(-50, 50), 'stella');
      dropPickup(e.x, e.y, 'pizza');
      for (const m of G.enemies) if (!m.boss) damage(m, 99);
      return;
    }
    A.sfx('pop');
    say(pick(['SPLAT!', 'GNAM!', 'POP!', 'CIAO CIAO!', 'SPIACCICATO!']), e.x, e.y - 10, e.def.color, 18);
    dropPickup(e.x, e.y, 'stella');
    G.killsSinceDrop++;
    if (Math.random() < 0.09 || G.killsSinceDrop >= 14) {
      G.killsSinceDrop = 0;
      dropPickup(e.x + 20, e.y, pick(['pizza', 'pizza', 'gelato', 'cioccolato', 'bibita']));
    }
  }
  function collect(p, k) {
    if (k.kind === 'stella') {
      G.score += 5; G.stars++;
      A.sfx('star');
      if (G.stars >= STARS_FOR_HEART) {
        G.stars = 0;
        for (const q of alive()) q.hp = Math.min(MAX_HP, q.hp + 1);
        say('CUORE BONUS!', p.x, p.y - 50, '#ff6b9d', 28);
        A.sfx('power');
      }
      return;
    }
    A.sfx('power');
    if (k.kind === 'pizza') { p.weapon = Math.min(MAX_WEAPON, p.weapon + 1); say('SUPER COLPO!', p.x, p.y - 40, '#ffb74d'); }
    else if (k.kind === 'gelato') { p.shield = 12; say('SCUDO GELATO!', p.x, p.y - 40, '#7fe8ff'); }
    else if (k.kind === 'cioccolato') { p.hp = Math.min(MAX_HP, p.hp + 1); say('+1 CUORE', p.x, p.y - 40, '#ff6b9d'); }
    else { p.burps = Math.min(MAX_BURPS, p.burps + 1); say('RUTTO PRONTO!', p.x, p.y - 40, '#b6ff5c'); }
    G.score += 20;
  }

  // ---------- flow ----------
  function resetField() {
    for (const k of ['bullets', 'ebullets', 'enemies', 'pickups', 'parts', 'texts', 'rings']) G[k].length = 0;
    G.boss = null; G.t = 0; G.endT = 0; G.shake = 0; G.paused = false;
  }
  function startLevel(idx, keepPlayers) {
    G.levelIdx = idx;
    resetField();
    const lv = level();
    G.queue = D.expandLevel(lv, Math.random, W);
    G.bossPending = lv.boss || null;
    if (keepPlayers) {
      for (const p of G.players) { if (p.dead) { p.dead = false; p.hp = 2; } p.inv = 2; p.y = H - 70; }
    } else {
      G.players = [newPlayer(0)];
      if (G.nPlayers === 2) G.players.push(newPlayer(1));
      G.stars = 0;
    }
    G.scoreAtStart = G.score;
    G.mode = 'intro'; G.introT = 2.2;
    $('menu').hidden = true; $('overlay').hidden = true;
    if (document.activeElement) document.activeElement.blur();
    A.music(lv.world);
  }
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function announce(text) { $('live').textContent = text; }
  function setPaused(on) { G.paused = on; announce(on ? 'Gioco in pausa. Premi P per continuare.' : 'Si riparte.'); }
  function showOverlay(mode, title, text, button, action) {
    G.mode = mode; G.overT = 0; G.onPrimary = action;
    announce(title + '. ' + text + ' Premi Invio per: ' + button + '.');
    $('ovTitle').textContent = title; $('ovText').textContent = text; $('ovBtn').textContent = button;
    $('ovMenu').hidden = mode === 'win'; // the main button already goes to the menu
    $('overlay').hidden = false;
  }
  function recordProgress() {
    save.best = Math.max(save.best, G.score);
    storeSave();
  }
  function levelClear() {
    const next = G.levelIdx + 1;
    save.unlocked = Math.max(save.unlocked, Math.min(next + 1, D.LEVELS.length));
    recordProgress();
    A.sfx('clear');
    if (next >= D.LEVELS.length) {
      A.stopMusic();
      showOverlay('win', '🏆 GALASSIA SALVATA! 🏆', 'Le verdure sono tornate nel minestrone. Punti: ' + G.score, 'Torna al menu', toMenu);
    } else {
      showOverlay('clear', 'LIVELLO ' + (G.levelIdx + 1) + ' SUPERATO!', 'Punti: ' + G.score + '   —   Prossimo: ' + D.LEVELS[next].name, 'Avanti ▶', () => startLevel(next, true));
    }
  }
  function gameOver() {
    recordProgress();
    A.sfx('over');
    showOverlay('gameover', 'ACCIDENTI!', 'Le verdure hanno vinto questo giro. Riprova lo stesso livello!', 'Riprova 🔁', () => {
      G.score = G.scoreAtStart;
      startLevel(G.levelIdx, false);
    });
  }
  function toMenu() {
    A.stopMusic();
    resetField();
    G.mode = 'menu';
    $('overlay').hidden = true;
    buildMenu();
    $('menu').hidden = false;
  }
  function buildMenu() {
    $('btn1p').classList.toggle('sel', G.nPlayers === 1);
    $('btn2p').classList.toggle('sel', G.nPlayers === 2);
    $('btn1p').setAttribute('aria-pressed', String(G.nPlayers === 1));
    $('btn2p').setAttribute('aria-pressed', String(G.nPlayers === 2));
    $('best').textContent = 'Record: ' + save.best + ' punti';
    $('mute').textContent = A.isMuted() ? '🔇 Audio spento (M)' : '🔊 Audio acceso (M)';
    const grid = $('levels');
    grid.textContent = '';
    D.LEVELS.forEach((lv, i) => {
      const b = document.createElement('button');
      b.className = 'lv w' + lv.world + (lv.boss ? ' boss' : '');
      b.textContent = lv.boss ? '👑' : String(i + 1);
      b.title = lv.name;
      b.setAttribute('aria-label', 'Livello ' + (i + 1) + (lv.boss ? ', boss' : '') + ': ' + lv.name);
      b.disabled = i + 1 > save.unlocked;
      b.addEventListener('click', () => begin(i));
      grid.appendChild(b);
    });
    if (window.AstroNet) window.AstroNet.menu();
  }
  function begin(idx) {
    A.unlock(); A.sfx('ui');
    if (G.net === 'host') G.nPlayers = 2;
    else if (TOUCH) G.nPlayers = 1;
    G.score = 0;
    startLevel(idx, false);
  }

  // ---------- update ----------
  function updateFx(dt) {
    for (const p of G.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; p.life -= dt; }
    for (const t of G.texts) { t.y -= 40 * dt; t.life -= dt; }
    for (const r of G.rings) { r.r += 1300 * dt; r.life -= dt; }
    G.parts = G.parts.filter((p) => p.life > 0);
    G.texts = G.texts.filter((t) => t.life > 0);
    G.rings = G.rings.filter((r) => r.life > 0);
    G.shake = Math.max(0, G.shake - dt);
  }
  function moveStars(dt) {
    G.time += dt;
    for (const s of bgStars) { s.y += s.z * 90 * dt; if (s.y > H) { s.y = 0; s.x = rand(0, W); } }
  }
  function update(dt) {
    moveStars(dt);
    if (G.mode === 'menu') return;
    updateFx(dt);
    if (G.mode === 'intro') {
      updatePlayers(dt, false);
      G.introT -= dt;
      if (G.introT <= 0) G.mode = 'play';
      return;
    }
    if (G.mode !== 'play') { G.overT += dt; return; }

    G.t += dt;
    if (!G.enemies.length && G.queue.length && G.queue[0].t > G.t + 0.8) G.t = G.queue[0].t - 0.8; // skip empty waits
    while (G.queue.length && G.queue[0].t <= G.t) { const s = G.queue.shift(); spawnEnemy(s.type, s.x, s.y); }
    if (G.bossPending && !G.queue.length && !G.enemies.length) spawnBoss();

    updatePlayers(dt, true);
    for (const e of G.enemies) updateEnemy(e, dt);
    for (const b of G.bullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
    for (const b of G.ebullets) { b.x += b.vx * dt; b.y += b.vy * dt; }
    const living = alive();
    for (const k of G.pickups) {
      k.t += dt; k.y += k.vy * dt;
      for (const p of living) {
        if (hits(k, p, 90)) { k.x += (p.x - k.x) * 6 * dt; k.y += (p.y - k.y) * 6 * dt; } // magnet
        if (!k.got && hits(k, p, 30)) { k.got = true; collect(p, k); }
      }
    }
    for (const b of G.bullets) {
      for (const e of G.enemies) {
        if (!e.gone && !b.gone && hits(b, e, e.r + 6)) { b.gone = true; burst(b.x, b.y, '#fff', 3, 90); damage(e, 1); }
      }
    }
    for (const p of living) {
      for (const e of G.enemies) {
        if (!e.gone && hits(p, e, e.r * 0.75 + 12)) { hurt(p); if (!e.boss) damage(e, 3); }
      }
      for (const b of G.ebullets) {
        if (!b.gone && hits(p, b, b.r + 9)) { b.gone = true; hurt(p); }
      }
    }
    const inside = (b) => !b.gone && b.x > -30 && b.x < W + 30 && b.y > -30 && b.y < H + 30;
    G.bullets = G.bullets.filter(inside);
    G.ebullets = G.ebullets.filter(inside);
    G.enemies = G.enemies.filter((e) => !e.gone);
    G.pickups = G.pickups.filter((k) => !k.got && k.y < H + 40);

    if (!alive().length) { gameOver(); return; }
    if (!G.queue.length && !G.enemies.length && !G.bossPending) {
      G.endT += dt;
      if (G.endT > 1.4) levelClear();
    }
  }

  // ---------- draw ----------
  function drawBackground() {
    const w = D.WORLDS[G.mode === 'menu' ? 1 : level().world];
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, w.top); g.addColorStop(1, w.bottom);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 0.35;
    drawEmoji(w.planet, W - 150, 150 + Math.sin(G.time * 0.3) * 10, 150);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#fff';
    for (const s of bgStars) { ctx.globalAlpha = s.z; ctx.fillRect(s.x, s.y, s.z * 2.5, s.z * 2.5); }
    ctx.globalAlpha = 1;
  }
  function drawShip(p) {
    if (p.dead || (p.inv > 0 && Math.floor(G.time * 14) % 2)) return;
    ctx.save();
    ctx.translate(p.x, p.y);
    const flame = 14 + Math.sin(G.time * 40) * 5;
    ctx.fillStyle = '#ffb300';
    ctx.beginPath(); ctx.moveTo(-8, 20); ctx.lineTo(0, 20 + flame); ctx.lineTo(8, 20); ctx.fill();
    ctx.fillStyle = p.color;                       // fins
    ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(-26, 24); ctx.lineTo(-10, 20); ctx.fill();
    ctx.beginPath(); ctx.moveTo(12, 4); ctx.lineTo(26, 24); ctx.lineTo(10, 20); ctx.fill();
    ctx.fillStyle = '#f5f5f5';                     // body
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(17, -6, 12, 22); ctx.lineTo(-12, 22); ctx.quadraticCurveTo(-17, -6, 0, -30); ctx.fill();
    ctx.fillStyle = p.color;                       // nose
    ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(9, -20, 9, -13); ctx.lineTo(-9, -13); ctx.quadraticCurveTo(-9, -20, 0, -30); ctx.fill();
    ctx.fillStyle = '#4dd0e1'; ctx.strokeStyle = '#37474f'; ctx.lineWidth = 2; // window
    ctx.beginPath(); ctx.arc(0, 0, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (p.shield > 0) {
      ctx.strokeStyle = 'rgba(127,232,255,' + (p.shield < 3 ? 0.4 + 0.4 * Math.sin(G.time * 16) : 0.85) + ')';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
  function drawFace(e) {
    const r = e.r, t = nearestPlayer(e.x, e.y);
    const a = Math.atan2(t.y - e.y, t.x - e.x);
    const ex = r * 0.32, ey = -r * 0.05, er = r * 0.2;
    ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(e.x + s * ex, e.y + ey, er, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.arc(e.x + s * ex + Math.cos(a) * er * 0.45, e.y + ey + Math.sin(a) * er * 0.45, er * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = Math.max(2.5, r * 0.09); // angry eyebrow
      ctx.beginPath(); ctx.moveTo(e.x + s * (ex + er * 1.2), e.y + ey - er * 1.9); ctx.lineTo(e.x + s * (ex - er), e.y + ey - er * 0.8); ctx.stroke();
    }
    if (e.boss) {
      ctx.lineWidth = 5; ctx.strokeStyle = '#111';
      ctx.beginPath(); ctx.arc(e.x, e.y + r * 0.62, r * 0.28, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    }
  }
  function drawEnemy(e) {
    const wobble = e.boss ? Math.sin(e.t * 2) * 0.06 : Math.sin(e.t * 4 + (e.phase || 0)) * 0.14;
    const shaking = e.state === 1 ? rand(-3, 3) : 0;
    drawEmoji(e.def.emoji, e.x + shaking, e.y, Math.round(e.r * 2), wobble, e.flash > 0 ? 1.15 : 1);
    drawFace(e);
  }
  function drawHud() {
    ctx.textBaseline = 'middle';
    for (const p of G.players) {
      const left = p.i === 0, x0 = left ? 14 : W - 14, dir = left ? 1 : -1;
      ctx.textAlign = left ? 'left' : 'right';
      ctx.font = '18px ' + TEXT_FONT;
      ctx.fillStyle = p.color;
      ctx.fillText(p.name, x0, 20);
      if (p.dead) {
        ctx.fillStyle = '#fff'; ctx.font = '14px ' + TEXT_FONT;
        ctx.fillText(G.nPlayers === 2 ? 'torna tra ' + Math.ceil(Math.max(0, p.respawn)) : '', x0, 44);
        continue;
      }
      for (let i = 0; i < p.hp; i++) drawEmoji('❤️', x0 + dir * (12 + i * 24), 46, 20);
      for (let i = 0; i < p.weapon; i++) drawEmoji('🍕', x0 + dir * (12 + i * 22), 72, 18);
      for (let i = 0; i < p.burps; i++) drawEmoji('🥤', x0 + dir * (12 + i * 22), 97, 18);
    }
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff';
    ctx.font = '22px ' + TEXT_FONT;
    ctx.fillText(String(G.score), W / 2, 20);
    ctx.font = '13px ' + TEXT_FONT; ctx.fillStyle = '#cfd8dc';
    ctx.fillText('LIVELLO ' + (G.levelIdx + 1) + ' · ' + level().name + '   ⭐ ' + G.stars + '/' + STARS_FOR_HEART, W / 2, 42);
    if (G.boss && G.boss.y > 0) {
      const bw = 420, x = (W - bw) / 2, y = 60;
      ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x - 3, y - 3, bw + 6, 20);
      ctx.fillStyle = '#e53935'; ctx.fillRect(x, y, bw * clamp(G.boss.hp / G.boss.maxHp, 0, 1), 14);
      ctx.fillStyle = '#fff'; ctx.font = '12px ' + TEXT_FONT;
      ctx.fillText(G.boss.def.name, W / 2, y + 8);
    }
  }
  function banner(title, sub) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, H / 2 - 70, W, 140);
    ctx.fillStyle = '#ffd54f'; ctx.font = '44px ' + TEXT_FONT; ctx.fillText(title, W / 2, H / 2 - 18);
    ctx.fillStyle = '#fff'; ctx.font = '22px ' + TEXT_FONT; ctx.fillText(sub, W / 2, H / 2 + 30);
  }
  function draw() {
    ctx.save();
    if (G.shake > 0 && !reduceMotion) ctx.translate(rand(-1, 1) * G.shake * 14, rand(-1, 1) * G.shake * 14);
    drawBackground();
    if (G.mode !== 'menu') {
      for (const k of G.pickups) drawEmoji(POWERUPS[k.kind], k.x, k.y, k.kind === 'stella' ? 20 : 30, Math.sin(k.t * 4) * 0.3);
      for (const b of G.bullets) {
        ctx.fillStyle = '#fff59d'; ctx.strokeStyle = b.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(b.x, b.y, 4, 9, Math.atan2(b.vx, -b.vy), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      for (const e of G.enemies) drawEnemy(e);
      for (const b of G.ebullets) {
        if (b.emoji) drawEmoji(b.emoji, b.x, b.y, 20);
        else {
          ctx.fillStyle = b.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      for (const p of G.players) drawShip(p);
      for (const p of G.parts) {
        ctx.globalAlpha = clamp(p.life / p.max, 0, 1); ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      for (const r of G.rings) {
        ctx.globalAlpha = clamp(r.life / 0.7, 0, 1); ctx.strokeStyle = '#b6ff5c'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const t of G.texts) {
        ctx.globalAlpha = clamp(t.life * 2, 0, 1);
        ctx.font = t.size + 'px ' + TEXT_FONT;
        ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.strokeText(t.text, t.x, t.y);
        ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y);
      }
      ctx.globalAlpha = 1;
      drawHud();
      if (G.mode === 'intro') banner('MONDO ' + level().world + ' · ' + D.WORLDS[level().world].name, 'Livello ' + (G.levelIdx + 1) + ': ' + level().name);
      if (G.paused) banner('PAUSA', 'Premi P (o tocca ⏸) per continuare');
    }
    ctx.restore();
  }

  // ---------- input ----------
  const GAME_KEYS = ['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'];
  addEventListener('keydown', (e) => {
    A.unlock();
    if (GAME_KEYS.includes(e.code) && G.mode !== 'menu') e.preventDefault();
    const onControl = e.target instanceof Element && e.target.closest('button, a, input, textarea, select, summary');
    const inPanel = !$('menu').hidden || !$('overlay').hidden || !$('net').hidden;
    if (e.code === 'Tab' && !inPanel) e.preventDefault();
    if (onControl && e.target.matches('input, textarea')) return; // typing a code: no game shortcuts
    keys[e.code] = true;
    if (e.repeat) return;
    if (e.code === 'KeyM') { A.toggleMute(); if (G.mode === 'menu') buildMenu(); return; }
    if (e.code === 'KeyF') { toggleFullscreen(); return; }
    if (G.net === 'guest') { window.AstroNet.guestKey(e.code); return; } // the other phone runs the game
    if (G.mode === 'menu') {
      if (e.code === 'Digit1' || e.code === 'Digit2') { G.nPlayers = e.code === 'Digit2' ? 2 : 1; buildMenu(); }
      else if (e.code === 'Enter' && !onControl) { e.preventDefault(); begin(save.unlocked - 1); } // on a button, Enter presses that button
      return;
    }
    if (e.code === 'Escape') { toMenu(); return; }
    if (G.mode === 'play') {
      if (e.code === 'KeyP') setPaused(!G.paused);
      else if (e.code === 'Enter') burp(G.players[0]);
      else if (e.code === 'KeyQ') burp(G.players[G.nPlayers === 2 ? 1 : 0]);
    } else if ((e.code === 'Enter' || e.code === 'Space') && G.overT > 0.7 && G.onPrimary && !onControl) {
      G.onPrimary();
    }
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; });
  // Leaving the page (another tab, the phone's home screen) pauses the level.
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'play') setPaused(true); });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  }
  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    cv.style.width = Math.floor(W * s) + 'px';
    cv.style.height = Math.floor(H * s) + 'px';
  }
  // Phones report the new size a moment after rotating: fit again a little later, and keep checking.
  function fitLater() { fit(); setTimeout(fit, 150); setTimeout(fit, 600); }
  ['resize', 'orientationchange', 'fullscreenchange'].forEach((ev) => addEventListener(ev, fitLater));
  if (window.visualViewport) visualViewport.addEventListener('resize', fitLater);
  setInterval(fit, 500);
  // Sound may start only after a real tap: on phones that is the end of a touch.
  addEventListener('pointerup', () => A.unlock());

  $('btn1p').addEventListener('click', () => { G.nPlayers = 1; buildMenu(); });
  $('btn2p').addEventListener('click', () => { G.nPlayers = 2; buildMenu(); });
  $('btnPlay').addEventListener('click', () => begin(save.unlocked - 1));
  $('mute').addEventListener('click', () => { A.unlock(); A.toggleMute(); buildMenu(); });
  $('ovBtn').addEventListener('click', () => { if (G.onPrimary) G.onPrimary(); });
  $('ovMenu').addEventListener('click', toMenu);

  // ---------- loop ----------
  let lastTs = 0;
  function frame(ts) {
    const dt = Math.min(0.033, (ts - lastTs) / 1000 || 0);
    lastTs = ts;
    if (G.net === 'guest') moveStars(dt); // the picture comes from the other phone
    else if (!G.paused) update(dt);
    draw();
    requestAnimationFrame(frame);
  }
  fit();
  buildMenu();
  requestAnimationFrame(frame);

  // Handle for debugging and automated tests from the browser console.
  window.__astro = { G, keys, save, startLevel, begin, toMenu, burp, newPlayer, step: (dt) => { update(dt); draw(); } };
})();
