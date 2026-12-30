// What firefighters do besides spraying: climb ladders, slide down the pole, break doors with the axe,
// fill up at the hydrant, wear the mask in the smoke, carry people to safety, hold the sheet, follow the dog,
// and drive the fire engine, the helicopter and the snowcat. game.js lends its tools through G.
window.PompiereRescue = function (G) {
  'use strict';
  const { S, Art, Snd, tile, move, overlap, burst, clamp, rnd, toast, hint } = G;
  const GRAVITY = 1800;
  // Everyone who can be saved: width, height.
  const FOLK = { kitten: [26, 24], kid: [22, 40], granny: [26, 48], man: [26, 50], doctor: [26, 50], sailor: [26, 50], miner: [26, 50], hiker: [26, 50], skier: [26, 50] };
  const TOOLS = ['tent', 'hydrant', 'sheet', 'dog', 'car', 'park'];
  const RIDES = { engine: { w: 150, h: 84, max: 300, acc: 430 }, heli: { w: 100, h: 60, max: 270, acc: 520 }, snow: { w: 124, h: 76, max: 215, acc: 480 } };
  const SEATS = 3, SHEET_HALF = 46, SHEET_TOP = 30, CAR_COLORS = ['#3fa9f5', '#ffd23f', '#8be36b', '#ff9ab0'];

  let climbs, folk, tents, hydrants, doors, smoke, cars, sheet, dog, park, tank, ride, basket, aboard, unloadIn;

  function load(kind) {
    const L = G.level;
    climbs = L.climbs.map((c) => Object.assign({}, c, { x: (c.x + 0.5) * S, top: c.top * S, base: c.base * S, click: 0 }));
    smoke = L.smoke.map((z) => ({ x0: z.x * S, y0: z.y * S, x1: (z.x + z.w) * S, y1: (z.y + z.h) * S, thick: 1 }));
    doors = [...L.special].filter(([, b]) => b.kind === 'door' && b.low).map(([k]) => ({ x: (k % L.cols + 0.5) * S, y: (Math.floor(k / L.cols) + 1) * S }));
    folk = []; tents = []; hydrants = []; cars = []; aboard = []; sheet = dog = park = basket = null; unloadIn = 0;
    for (const t of L.things) {
      const x = (t.x + 0.5) * S, y = (t.y + 1) * S;
      if (FOLK[t.kind]) folk.push({ kind: t.kind, x, y, vx: 0, vy: 0, w: FOLK[t.kind][0], h: FOLK[t.kind][1], state: t.hidden ? 'hidden' : 'wait', jumper: !!t.jumper, rest: 0, dig: 0, bounces: 0, seed: t.x });
      else if (t.kind === 'tent') tents.push({ x, y, guests: 0 });
      else if (t.kind === 'hydrant') hydrants.push({ x, y, on: 0 });
      else if (t.kind === 'sheet') sheet = { x, from: x, y, goal: (t.goal + 0.5) * S, dip: 0 };
      else if (t.kind === 'dog') dog = { x, y, vx: 0, vy: 0, w: 36, h: 28, dir: -1, walk: 0, joined: false, bark: 0 };
      else if (t.kind === 'car') cars.push({ x, y, stop: 8 * S + cars.length * 120, aside: 0, color: CAR_COLORS[cars.length % CAR_COLORS.length] });
      else if (t.kind === 'park') park = { x, y };
    }
    tank = hydrants.length > 0 || kind === 'heli';
    ride = kind ? { kind, siren: 0, lift: 0, tilt: 0, roll: 0 } : null;
  }
  const seat = (h) => { if (ride && h === G.heroes[0]) Object.assign(h, { w: RIDES[ride.kind].w, h: RIDES[ride.kind].h, x: 5 * S, y: h.y - (ride.kind === 'heli' ? 3 * S : 0) }); else if (ride) h.rider = true; };
  const left = () => folk.filter((f) => f.state !== 'safe').length;
  const near = (h, o, dx, dy) => Math.abs(h.x - o.x) < dx && Math.abs(h.y - o.y) < dy;

  // --- ladders and poles ---------------------------------------------------------
  // True while the firefighter is holding on: the usual walking is skipped.
  function climb(h, dt) {
    const k = h.keys, way = (k.down ? 1 : 0) - (k.up ? 1 : 0), side = (k.right ? 1 : 0) - (k.left ? 1 : 0);
    h.crank = false;
    if (!h.on) {
      if (h.stun > 0) return false;
      for (const c of climbs) {
        if (Math.abs(h.x - c.x) > (c.pole ? 17 : c.truck ? 60 : 32) || h.y < c.top - 4 || h.y > c.base + 4) {
          if (c.truck && c.grow < 1 && near(h, { x: c.x, y: c.base }, 80, 5)) crank(h, c, way, dt);
          continue;
        }
        if (c.pole) { if (h.y < c.base - 30 && !h.ground && h.vy > 0) { h.on = c; Snd.sfx('pole'); } }
        else if (c.grow < 1) crank(h, c, way, dt);
        else if (way < 0 && h.y > c.top + 2) h.on = c;
        else if (way > 0 && h.ground && Math.abs(h.y - c.top) < 4) { h.on = c; h.y += 4; }
        if (h.on) break;
      }
      if (!h.on) return false;
    }
    const c = h.on;
    if (h.buffer > 0) { h.on = null; h.buffer = 0; h.vy = -430; h.vx = side * 200; h.ground = false; Snd.sfx('jump'); return false; }
    if (side && !way && !c.pole && h.y > c.top + 8) { h.on = null; h.vy = 0; return false; }
    const v = c.pole ? 330 : way * 175;
    h.x += clamp(c.x - h.x, -220 * dt, 220 * dt); h.vx = h.vy = 0; h.ground = false;
    const from = h.y;
    h.y = clamp(h.y + v * dt, c.top, c.base); h.walk += Math.abs(v) * dt * 0.06;
    if (v && !c.pole && Math.floor(from / 24) !== Math.floor(h.y / 24)) Snd.sfx('step');
    if ((v < 0 && h.y === c.top) || (v > 0 && h.y === c.base)) { h.on = null; h.ground = true; h.solid = { x: h.x, y: h.y }; }
    return true;
  }
  function crank(h, c, way, dt) { // the ladder of the parked fire engine
    if (way >= 0) return;
    h.crank = true; c.grow = Math.min(1, c.grow + dt * 0.75); c.click -= dt;
    if (c.click < 0) { c.click = 0.13; Snd.sfx('step'); }
    if (c.grow === 1) Snd.sfx('kit');
  }

  // --- what the hands are doing: true when they are free for the hose ---------------
  function hands(h, dt) {
    const x = h.x + h.dir * 34, door = [12, 46].some((d) => { const b = cell(x, h.y - d); return b && b.kind === 'door'; });
    if (door) { h.chop = (h.chop || 0) + dt; if (h.chop > 0.3) { h.chop = 0; chop(x, h.y - 12); } h.axe = 0.25; return false; }
    return useWater(h, dt);
  }
  function rest(h) { h.chop = 0; }
  const cell = (x, y) => G.level.special.get(Math.floor(y / S) * G.level.cols + Math.floor(x / S));
  function chop(x, y) {
    const c = Math.floor(x / S), L = G.level; let gone = false;
    for (let r = Math.floor(y / S) + 1; r >= Math.floor(y / S) - 2; r--) {
      const key = r * L.cols + c, b = L.special.get(key);
      if (!b || b.kind !== 'door' || --b.hp > 0) continue;
      L.special.delete(key); L.grid[r][c] = '.'; gone = true;
      burst((c + 0.5) * S, (r + 0.5) * S, 9, ['#b9792f', '#8f5a1e', '#ffd23f'], 230, 'chip');
    }
    if (gone) doors = doors.filter((d) => Math.floor(d.x / S) !== c || Math.abs(d.y - y) > 90);
    Snd.sfx(gone ? 'crash' : 'chop'); G.shake(gone ? 0.5 : 0.25);
    burst(x, y - 14, 5, ['#b9792f', '#ffe2b0'], 150, 'chip');
  }
  function useWater(h, dt) {
    if (!tank) return true;
    if (h.dry) return false;
    h.water -= dt * (ride ? 15 : G.easy() ? 6.5 : 9.5);
    if (h.water <= 0) { h.water = 0; h.dry = true; Snd.sfx('empty'); toast(ride ? G.T().dryHeli : G.T().dry, 4); }
    return true;
  }

  // --- people to rescue --------------------------------------------------------------
  function putDown(h) {
    const f = h.load;
    if (!f) return;
    h.load = null; f.state = 'wait'; f.rest = 1; f.x = h.ground ? h.x : h.solid.x; f.y = h.ground ? h.y : h.solid.y; f.vy = 0;
  }
  function arrive(f, tent) {
    f.state = 'safe'; f.vy = 0;
    f.x = tent.x + (tent.guests % 2 ? 1 : -1) * (48 + Math.floor(tent.guests / 2) * 26); f.y = tent.y; tent.guests++;
    Snd.sfx(f.kind === 'kitten' ? 'meow' : 'saved'); burst(f.x, f.y - 40, 18, ['#ff5d73', '#ffd23f', '#ffffff'], 230);
    toast(G.T().saved.replace('{n}', folk.length - left()).replace('{m}', folk.length), 3); G.hud();
  }

  function stepFolk(dt) {
    const up = G.standing();
    for (const f of folk) {
      if (f.state === 'wait') {
        f.vy = Math.min(600, f.vy + GRAVITY * dt); move(f, dt);
        const touching = !ride && up.find((h) => !h.load && overlap(h, f, -8));
        f.rest = Math.max(0, f.rest - dt);
        if (f.jumper) {
          if (up.some((h) => near(h, f, 330, 400))) hint('sheet');
          if (sheet && Math.abs(sheet.x - f.x) < 26 && up.some((h) => Math.abs(h.x - f.x) < 260)) { f.state = 'leap'; f.vy = -260; Snd.sfx('jump'); }
        }
        if (f.state === 'wait' && touching && f.rest <= 0 && G.ending() >= 0) {
          touching.load = f; f.state = 'carried'; Snd.sfx(f.kind === 'kitten' ? 'meow' : 'heart'); toast(G.T().carry, 4);
        } else if (!ride && f.y < 9 * S && up.some((h) => near(h, f, 260, 400) && h.y - f.y > 60)) hint(climbs.some((c) => c.truck && c.grow < 1 && Math.abs(c.x - f.x) < 200) ? 'truck' : 'ladder');
        if (ride) board(f);
      } else if (f.state === 'leap') {
        f.vy += 1300 * dt; f.y += f.vy * dt; f.x += clamp(sheet.x - f.x, -80 * dt, 80 * dt);
        if (f.vy > 0 && f.y > sheet.y - SHEET_TOP) {
          f.y = sheet.y - SHEET_TOP; sheet.dip = 1; Snd.sfx('boing');
          if (++f.bounces > 2) arrive(f, { x: sheet.x, y: sheet.y, guests: 1 }); else f.vy = -460 / f.bounces;
        }
      } else if (f.state === 'rope') { // up the rope of the helicopter
        const v = G.heroes[0];
        f.x += clamp(v.x - f.x, -300 * dt, 300 * dt); f.y -= 150 * dt;
        if (Math.abs(v.x - f.x) > 130) f.state = 'wait';
        else if (f.y < v.y + 10) getIn(f);
      } else if (f.state === 'safe') { f.vy += 900 * dt; f.hop = Math.min(0, (f.hop || 0) + f.vy * dt); if (f.hop === 0) f.vy = Math.random() < 0.02 ? -190 : 0; }
    }
    for (const h of up) {
      if (!h.load) continue;
      h.load.x = h.x; h.load.y = h.y;
      const tent = tents.find((t) => near(h, t, 58, 130));
      if (tent) { const f = h.load; h.load = null; arrive(f, tent); }
    }
  }

  // The dog follows whoever says hello, and runs ahead to the people nobody can see.
  function stepDog(dt) {
    const d = dog;
    d.bark = Math.max(0, d.bark - dt);
    if (!d.joined) {
      if (G.standing().some((h) => near(h, d, 200, 90))) hint('dog');
      if (G.standing().some((h) => overlap(h, d))) { d.joined = true; d.bark = 1; d.vy = -300; Snd.sfx('bark'); toast(G.T().dogJoins, 4); }
      d.vx = 0;
    } else {
      const h = G.standing()[0] || G.heroes[0], lost = folk.find((f) => f.state === 'hidden' && Math.abs(f.x - h.x) < 720);
      if (Math.abs(d.x - h.x) > 760 || d.y > G.level.rows * S) { d.x = h.solid.x; d.y = h.solid.y; d.vy = 0; }
      const to = lost ? lost.x : h.x - h.dir * 52, dx = to - d.x;
      if (lost && Math.abs(dx) < 14 && d.ground) {
        d.vx = 0; lost.dig += dt; d.walk += dt * 20;
        if (Math.random() < 0.3) burst(d.x + 14, d.y, 1, ['#9a6437', '#7f502a'], 150, 'chip');
        if (d.bark <= 0) { d.bark = 0.6; Snd.sfx('bark'); }
        if (lost.dig > 1.3) { lost.state = 'wait'; lost.rest = 0; burst(lost.x, lost.y - 16, 20, ['#9a6437', '#b9b19a', '#ffd23f'], 280, 'chip'); toast(G.T().found, 4); G.hud(); }
      } else {
        const v = Math.abs(dx) < 12 ? 0 : Math.sign(dx) * Math.min(270, Math.abs(dx) * 4);
        d.vx = v; if (v) { d.dir = Math.sign(v); d.walk += Math.abs(v) * dt * 0.09; } else d.dir = h.dir;
        const wet = tile(d.x, d.y - 8) === 'w';
        if (wet) d.vy = Math.min(d.vy, d.wall ? -520 : -90);
        else if (d.ground && v && (d.wall || 'wl'.includes(tile(d.x + d.dir * 26, d.y + 6)))) d.vy = -640;
        if (tile(d.x, d.y - 4) === 'l') { d.x = h.solid.x; d.y = h.solid.y; d.vy = 0; }
      }
    }
    d.vy = Math.min(700, d.vy + GRAVITY * dt); move(d, dt);
  }

  // The sheet: push it under the window; it is also good for a big bounce.
  function stepSheet(dt) {
    const s = sheet, lo = Math.min(s.from, s.goal), hi = Math.max(s.from, s.goal);
    s.dip = Math.max(0, s.dip - dt * 3);
    for (const h of G.standing()) {
      const dx = h.x - s.x, reach = SHEET_HALF + h.w / 2;
      if (Math.abs(dx) >= reach || h.y < s.y - SHEET_TOP - 2 || h.y > s.y + 2 || h.on) continue;
      if (h.vy > 60 && Math.abs(dx) < SHEET_HALF && h.y < s.y - 4) { h.y = s.y - SHEET_TOP; h.vy = -930; h.sprung = true; h.ground = false; s.dip = 1; Snd.sfx('boing'); }
      else if (h.ground && h.vx * -dx > 0) { s.x = clamp(h.x - Math.sign(dx) * reach, lo, hi); h.x = s.x + Math.sign(dx) * reach; h.vx *= 0.8; }
    }
  }

  function stepSmoke(dt) {
    for (const z of smoke) {
      const burns = G.foes.some((e) => G.isFire(e) && e.x > z.x0 && e.x < z.x1 && e.y > z.y0 - 4 && e.y <= z.y1 + 4);
      z.thick = clamp(z.thick + (burns ? dt * 0.3 : -dt * 0.35), 0, 1);
    }
    for (const h of G.standing()) {
      const inside = smoke.some((z) => z.thick > 0.35 && h.x > z.x0 && h.x < z.x1 && h.y - 10 > z.y0 && h.y <= z.y1 + 4);
      const limit = G.easy() ? 6 : 4;
      h.cough = inside && !h.mask ? (h.cough || 0) + dt : Math.max(0, (h.cough || 0) - dt * 2);
      if (inside && !h.mask) { hint('smoke'); if (h.cough > limit) { h.cough = limit * 0.4; G.hurt(h, h.x + h.dir); Snd.sfx('cough'); } }
    }
  }

  function stepHydrants(dt) {
    const users = ride ? [] : G.standing();
    for (const y of hydrants) {
      y.on = Math.max(0, y.on - dt);
      for (const h of users) {
        if (!near(h, y, 38, 24)) continue;
        if (h.water < 60) hint('hydrant');
        if (h.water < 100 && !h.spraying) { if (y.on <= 0) Snd.sfx('fill'); y.on = Math.max(y.on, 0.3); h.water = Math.min(100, h.water + 75 * dt); if (Math.random() < 0.4) burst(y.x, y.y - 26, 1, ['#8fdcff'], 110); }
      }
    }
    if (!tank) return;
    for (const h of G.heroes) {
      if (!ride && !h.spraying) h.water = Math.min(100, h.water + dt * (tile(h.x, h.y - 14) === 'w' ? 60 : G.easy() ? 9 : 6));
      if (h.water > 18) h.dry = false;
    }
  }

  function step(dt) {
    for (const h of G.heroes) { h.axe = Math.max(0, (h.axe || 0) - dt); if (!h.keys.spray) rest(h); }
    if (sheet) stepSheet(dt);
    stepFolk(dt); stepSmoke(dt); stepHydrants(dt);
    if (dog) stepDog(dt);
    if (ride) { stepCars(dt); deliver(dt); }
    else for (const h of G.standing()) {
      if (doors.some((d) => near(h, d, 110, 30))) hint('door');
      if (climbs.some((c) => c.pole && near(h, { x: c.x, y: c.top }, 230, 20))) hint('pole');
    }
  }

  // --- vehicles -------------------------------------------------------------------------
  const roomy = () => aboard.length < SEATS;
  function getIn(f) { f.state = 'aboard'; aboard.push(f); Snd.sfx('heart'); toast(basket ? G.T().inBasket : G.T().aboard, 3); }
  function board(f) {
    const v = G.heroes[0];
    if (!roomy()) return;
    if (basket) { if (Math.hypot(f.x - basket.x, f.y - 22 - basket.y) < 58) getIn(f); }
    else if (ride.kind === 'heli') { if (Math.abs(f.x - v.x) < 44 && f.y - v.y > 0 && f.y - v.y < 200) { f.state = 'rope'; Snd.sfx('throw'); } else if (Math.abs(f.x - v.x) < 260) hint('rope'); }
    else if (Math.abs(f.x - v.x) < v.w / 2 + 24 && Math.abs(f.y - v.y) < 50) getIn(f);
  }
  function deliver(dt) {
    const v = G.heroes[0];
    unloadIn -= dt;
    if (!aboard.length || unloadIn > 0) return;
    let tent = null;
    if (basket) { if (basket.y > park.y - 100) tent = tents[0]; }
    else tent = tents.find((t) => Math.abs(t.x - v.x) < v.w / 2 + 50 && t.y - v.y < 190 && t.y - v.y > -50);
    if (tent) { unloadIn = 0.4; arrive(aboard.shift(), tent); }
  }

  function stepCars(dt) {
    const v = G.heroes[0];
    for (const c of cars) {
      const dx = c.x - v.x;
      if (Math.abs(dx) < 800 && c.x < park.x - c.stop && c.aside < 0.3) c.x += 80 * dt;
      if (ride.siren > 0 && dx > -120 && dx < 520) c.aside = Math.min(1, c.aside + dt * 2.4); else if (Math.abs(dx) > 170) c.aside = Math.max(0, c.aside - dt);
      if (dx > 0 && dx < 560 && c.aside < 0.2) hint('siren');
      const reach = v.w / 2 + 36;
      if (c.aside > 0.45 || Math.abs(dx) > reach || v.y < c.y - 34) continue;
      v.x = c.x - Math.sign(dx || 1) * reach; Snd.sfx('horn'); G.shake(0.4);
      if (!G.easy()) G.hurt(v, c.x);
      v.vx = -Math.sign(dx || 1) * 170; v.stun = 0.2;
    }
  }

  function gun(h) { // where the water comes out, and which way
    const v = G.heroes[0], solo = G.heroes.length < 2;
    if (basket) return { x: basket.x, y: basket.y - 6, dir: solo ? basket.dir : h.dir, aim: solo ? -0.1 : h.aim };
    if (ride.kind === 'heli') return h === v ? { x: v.x, y: v.y + 44, dir: v.dir, aim: Math.PI / 2 } : { x: v.x + v.dir * 16, y: v.y - 10, dir: v.dir, aim: h.aim };
    return ride.kind === 'engine' ? { x: v.x - v.dir * 34, y: v.y - 108, dir: v.dir, aim: h.aim } : { x: v.x - v.dir * 30, y: v.y - 92, dir: v.dir, aim: h.aim };
  }

  function drive(dt) {
    const v = G.heroes[0], k = v.keys, spec = RIDES[ride.kind], mate = G.heroes[1], free = G.ending() >= 0;
    const side = free ? (k.right ? 1 : 0) - (k.left ? 1 : 0) : 0, way = free ? (k.down ? 1 : 0) - (k.up ? 1 : 0) : 0;
    v.stun = Math.max(0, (v.stun || 0) - dt); v.buffer -= dt; ride.siren = Math.max(0, ride.siren - dt);
    if (mate && mate.buffer > 0) mate.buffer = 0;
    if (side && !basket) v.dir = side;
    if (basket) {
      if (side) basket.dir = side;
      basket.x = clamp(basket.x + side * 200 * dt, park.x - 60, G.level.cols * S - 60); basket.y = clamp(basket.y + way * 170 * dt, 70, park.y - 70);
      if ((side || way) && (ride.roll += dt) > 0.16) { ride.roll = 0; Snd.sfx('step'); }
      v.vx = 0; v.vy += GRAVITY * dt; move(v, dt);
      if (v.buffer > 0) { v.buffer = 0; while (aboard.length) arrive(aboard.shift(), tents[0]); basket = null; Snd.sfx('kit'); }
    } else if (ride.kind === 'heli') {
      if (!v.stun) { v.vx += clamp(side * spec.max - v.vx, -spec.acc * dt, spec.acc * dt); v.vy += clamp(way * 200 + Math.sin(G.clock() * 2.4) * 12 - v.vy, -spec.acc * dt, spec.acc * dt); }
      move(v, dt); v.y = Math.max(v.y, 124);
      if (tile(v.x, v.y + 8) === 'w') { v.y = 10 * S - 9; v.vy = Math.min(0, v.vy); }
      ride.tilt = v.vx / 1500; ride.fill = tile(v.x, v.y + 48) === 'w' && v.water < 100;
      if (ride.fill) { v.water = Math.min(100, v.water + 60 * dt); if (Math.random() < 0.3) burst(v.x, 10 * S, 1, ['#8fdcff', '#ffffff'], 150); if ((ride.roll += dt) > 0.3) { ride.roll = 0; Snd.sfx('fill'); } if (mate) mate.water = v.water; }
      else if (v.water < 35) hint('lake');
    } else {
      const wasUp = !v.ground;
      if (!v.stun) v.vx += clamp(side * spec.max - v.vx, -spec.acc * dt, spec.acc * dt);
      const parked = park && Math.abs(v.x - park.x) < 130;
      if (parked && Math.abs(v.vx) < 200) hint('park');
      if (v.buffer > 0 && v.ground) {
        v.buffer = 0;
        if (parked) { basket = { x: v.x, y: v.y - 120, dir: 1 }; v.vx = 0; v.dir = 1; Snd.sfx('kit'); toast(G.T().basket, 5); } else { v.vy = -560; Snd.sfx('jump'); }
      }
      if (side) for (const d of [12, 52]) { const x = v.x + side * (v.w / 2 + 12), b = cell(x, v.y - d); if (b && b.kind === 'snow') { G.dig(x, v.y - d, 99); v.vx *= 0.75; } } // the blade clears the drifts
      v.vy = Math.min(900, v.vy + GRAVITY * dt); move(v, dt);
      const ahead = v.x + side * (v.w / 2 + 6);
      if (side && v.wall && v.ground && tile(ahead, v.y - 10) === '#' && tile(ahead, v.y - S - 10) !== '#' && tile(ahead, v.y - 2 * S - 10) !== '#') { v.y = Math.floor((v.y - 10) / S) * S; v.x += side * 7; ride.lift += S; v.vx *= 0.7; }
      if (park) v.x = Math.min(v.x, park.x + 90);
      if (v.ground && wasUp) burst(v.x, v.y, 5, ['#ffffff'], 60, 'steam');
      ride.lift *= 1 - Math.min(1, dt * 9); ride.tilt += (-v.dir * ride.lift / S * 0.14 - ride.tilt) * Math.min(1, dt * 10); ride.roll += v.vx * dt * v.dir * 0.06;
    }
    v.solid = { x: v.x, y: v.y }; v.walk = 0;

    // water: the driver sprays when alone, the second firefighter when there is one; the bucket is always the pilot's
    for (const h of G.heroes) {
      if (h !== v) { h.x = v.x; h.y = v.y; if (!basket) h.dir = v.dir; else if (h.keys.left !== h.keys.right) h.dir = h.keys.left ? -1 : 1; }
      const shooter = mate ? h === mate || (ride.kind === 'heli' && !basket) : true;
      const own = h === mate || !(basket || ride.kind === 'heli');
      if (own) G.turnHose(h, dt);
      if (h !== v) h.water = v.water, h.dry = v.dry;
      h.spraying = shooter && h.keys.spray && free && useWater(h, dt);
      if (h !== v) { v.water = h.water; v.dry = h.dry; }
      if (h.spraying) { const g = gun(h); G.pour(h, g.x, g.y, g.dir, g.aim, dt); }
      h.reload -= dt;
      if (h.keys.bomb && h.reload <= 0 && free) {
        if (ride.kind === 'engine' && !basket) { h.keys.bomb = false; h.reload = 0.5; ride.siren = 4; Snd.sfx('siren'); }
        else { const g = gun(h); G.lob(h, g.x, g.y, g.dir, ride.kind === 'heli' ? 1.2 : g.aim - 0.35); }
      }
    }
  }

  // --- where to go next: the arrow at the edge of the screen ---------------------------------
  function target() {
    const h = G.standing()[0] || G.heroes[0], closest = (all) => all.reduce((a, b) => (!a || Math.abs(b.x - h.x) < Math.abs(a.x - h.x) ? b : a), null);
    if (basket) return null;
    if (G.heroes.some((q) => q.load) || aboard.length >= SEATS || (aboard.length && !folk.some((f) => f.state === 'wait'))) return { x: closest(tents).x, icon: 'tent', first: true };
    const f = closest(folk.filter((q) => q.state === 'wait' || q.state === 'hidden'));
    if (!f) return null;
    return f.state === 'hidden' && dog && !dog.joined ? { x: dog.x, icon: 'dog' } : { x: f.x, icon: f.state === 'hidden' ? 'dog' : f.kind };
  }
  const eye = () => (basket ? basket.x + 40 : G.heroes[0].x + G.heroes[0].dir * 120);

  // --- picture ---------------------------------------------------------------------------------
  const seen = (x, pad) => x > G.cam() - pad && x < G.cam() + G.view().w + pad;
  const put = (c, x, y, dir, fn) => { c.save(); c.translate(x, y); if (dir < 0) c.scale(-1, 1); fn(); c.restore(); };

  function decor(c, t) { for (const d of G.level.decor) if (Art.decor[d.kind]) Art.decor[d.kind](c, d, S, t); }

  function back(c, t) {
    if (park) put(c, park.x, park.y, 1, () => Art.park(c));
    for (const q of climbs) {
      if (!seen(q.x, 300)) continue;
      if (q.pole) Art.pole(c, q.x, q.top - 60, q.base);
      else {
        if (q.truck) put(c, q.x - 34, q.base, 1, () => Art.engine(c, { roll: 0, parked: true }, t));
        Art.ladder(c, q.x, q.truck ? q.base - 84 - (q.base - 84 - q.top) * q.grow : q.top, q.base);
      }
    }
    for (const z of tents) if (seen(z.x, 120)) put(c, z.x, z.y, 1, () => Art.tent(c, t));
    for (const y of hydrants) if (seen(y.x, 60)) put(c, y.x, y.y, 1, () => Art.hydrant(c, y.on > 0));
    for (const q of cars) if (seen(q.x, 120)) put(c, q.x, q.y - q.aside * 34, 1, () => { const k = 1 - q.aside * 0.22; c.scale(k, k); Art.car(c, q.color, G.clock() * 8); });
  }
  function front(c, t) { // people, sheet and dog stand before the tiles and the animals
    if (sheet) put(c, sheet.x, sheet.y, 1, () => Art.sheet(c, sheet.dip));
    for (const f of folk) {
      if (!seen(f.x, 80) || f.state === 'aboard' || f.state === 'carried') continue;
      if (f.state === 'hidden') { put(c, f.x, f.y, 1, () => Art.rubble(c, dog && dog.joined ? Math.sin(t * 20) * f.dig * 2 : 0)); continue; }
      if (f.state === 'rope') { const v = G.heroes[0]; Art.rope(c, v.x, v.y, f.x, f.y - f.h); }
      put(c, f.x, f.y + (f.hop || 0), f.seed % 2 ? 1 : -1, () => Art.folk(c, f.kind, t + f.seed, f.state === 'safe' ? 'glad' : 'help'));
      if (f.state === 'wait') put(c, f.x, f.y - f.h - 24 + Math.sin(t * 4 + f.seed) * 3, 1, () => Art.help(c));
    }
    if (dog) { put(c, dog.x, dog.y, dog.dir, () => Art.dog(c, dog.walk, t)); if (dog.bark > 0 || !dog.joined) put(c, dog.x, dog.y - 48, 1, () => Art.help(c, true)); }
  }
  function over(c, t, x0, x1) { // smoke and snow hide a little of everything
    for (const z of smoke) if (z.thick > 0.02) Art.smoke(c, z, t, G.standing().some((h) => h.mask) ? 0.5 : 0.8);
    if (ride && ride.kind === 'snow') Art.snowfall(c, x0, x1, G.level.rows * S, t);
  }
  // Small bars over the head: water left, and breath in the smoke.
  function bars(c, h) {
    let y = h.y - h.h - 14 - (ride && ride.kind !== 'heli' ? 72 : 0);
    if (tank && h.water < 99) { Art.box(c, h.x - 22, y, 44, 9, '#fff', 2, 4); Art.box(c, h.x - 20, y + 2, 40 * h.water / 100, 5, h.dry ? '#d62839' : '#1769e0', 0, 2); y -= 12; }
    if (h.cough > 0.3) { const k = 1 - h.cough / (G.easy() ? 6 : 4); Art.box(c, h.x - 22, y, 44, 9, '#fff', 2, 4); Art.box(c, h.x - 20, y + 2, 40 * clamp(k, 0, 1), 5, '#6b7280', 0, 2); }
  }
  function drawRide(c, t, power) {
    const v = G.heroes[0], mate = G.heroes[1], shooter = mate || v, g = gun(shooter), look = { walk: 0, aim: g.aim, spray: shooter.spraying, second: !!mate, power };
    const riders = aboard.map((f) => f.kind);
    if (basket) Art.boom(c, v.x - 26, v.y - 84, basket.x, basket.y + 26);
    put(c, v.x, v.y + ride.lift, v.dir, () => {
      c.rotate(ride.tilt * v.dir);
      Art[ride.kind](c, { roll: ride.roll, siren: ride.siren > 0, riders: basket ? [] : riders, driver: !!mate || basket ? (mate ? 'hero' : 'dog') : ride.kind === 'heli' ? 'hero' : 'dog', ladder: !basket, water: v.water / 100, fill: ride.fill, calm: G.calm() }, t);
      if (!basket && ride.kind !== 'heli') put(c, ride.kind === 'engine' ? -46 : -42, ride.kind === 'engine' ? -80 : -64, 1, () => Art.hero(c, look));
    });
    if (!basket && ride.kind === 'heli' && mate) put(c, v.x + v.dir * 4, v.y - 8, v.dir, () => { c.scale(0.7, 0.7); Art.hero(c, look); });
    if (basket) {
      riders.forEach((r, i) => put(c, basket.x - 22 + i * 18, basket.y + 20, 1, () => { c.scale(0.8, 0.8); Art.folk(c, r, t, 'glad'); }));
      put(c, basket.x, basket.y + 22, g.dir, () => Art.hero(c, look));
      Art.basket(c, basket.x, basket.y + 26);
    }
    bars(c, v);
  }

  return { FOLK, TOOLS, load, seat, climb, hands, rest, putDown, step, drive, target, eye, left, decor, back, front, over, bars, drawRide,
    get total() { return folk.length; }, get ride() { return ride; }, get basket() { return basket; }, get folk() { return folk; }, get tents() { return tents; }, get sheet() { return sheet; }, get dog() { return dog; }, get climbs() { return climbs; }, get aboard() { return aboard; }, get cars() { return cars; }, get smoke() { return smoke; }, get park() { return park; } };
};
