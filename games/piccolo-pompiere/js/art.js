// All the pictures, drawn in code. Look: flat colours, thick dark outline, one highlight.
// Every figure is drawn with its feet at (0,0), looking to the right.
window.PompiereArt = (function () {
  'use strict';
  const INK = '#1b1f2a', TAU = Math.PI * 2;
  const FIRE = ['#e8401c', '#ff9320', '#ffe25a'];
  const GHOST = ['#1f6fb8', '#4fd0ff', '#d6fff4']; // will-o'-the-wisps: never red
  let burning = FIRE;
  const HOTFIRE = ['#b3122a', '#ff4a26', '#ffb02e'];
  const SEAFIRE = ['#d4337f', '#ff7a3c', '#ffe25a'];

  const THEMES = {
    farm: { sky: ['#7cc8f2', '#e4f6ff'], far: '#a5d68c', near: '#7fbf68', top: '#58a83e', soil: '#9a6437', dark: '#7f502a', plat: '#c98d4b' },
    village: { sky: ['#f7a26c', '#ffe6bd'], far: '#d98b74', near: '#b56a63', top: '#7d8a99', soil: '#5d6675', dark: '#4a5261', plat: '#b5583f' },
    lab: { sky: ['#8fb4c9', '#dcebf0'], far: '#a9c3cf', near: '#89a9b8', top: '#e8b730', soil: '#647784', dark: '#52636f', plat: '#c3d0d6' },
    harbour: { sky: ['#5cc0dd', '#d9f6f5'], far: '#7fcbd6', near: '#58adc0', top: '#d8b06a', soil: '#a87b48', dark: '#8c6337', plat: '#b98450' },
    mine: { sky: ['#6f7f9e', '#b9c4d6'], far: '#7d8aa5', near: '#66728d', top: '#8b929e', soil: '#666d7a', dark: '#545a66', plat: '#a9773f' },
    graveyard: { sky: ['#141a3a', '#4b4f86'], far: '#2f3364', near: '#262950', top: '#4f7a5e', soil: '#4a3d52', dark: '#392f42', plat: '#8d8aa0' },
    snow: { sky: ['#8fc3e8', '#f2f9ff'], far: '#cfe0ec', near: '#b3cfe0', top: '#ffffff', soil: '#9fb6c6', dark: '#839cad', plat: '#a9773f' },
    volcano: { sky: ['#8a3f52', '#f0a064'], far: '#7a3b4a', near: '#5e2f40', top: '#6d4a50', soil: '#4a333c', dark: '#3a2730', plat: '#8a6a62' },
  };

  function shape(c, fill, lw, path) {
    c.beginPath(); path();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = c.lineCap = 'round'; c.stroke(); }
  }
  const oval = (c, x, y, rx, ry, fill, lw, rot) => shape(c, fill, lw, () => c.ellipse(x, y, rx, ry, rot || 0, 0, TAU));
  const box = (c, x, y, w, h, fill, lw, r) => shape(c, fill, lw, () => (r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h)));
  const poly = (c, pts, fill, lw) => shape(c, fill, lw, () => { pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); });

  function flamePath(c, w, h, t, s) {
    const a = Math.sin(t * 7 + s) * w * 0.09, b = Math.sin(t * 9 + s * 2) * w * 0.07, d = Math.sin(t * 8 + s * 3) * w * 0.07;
    c.moveTo(0, 0);
    c.bezierCurveTo(-w * 0.4, 0, -w * 0.56, -h * 0.26, -w * 0.47, -h * 0.48);
    c.quadraticCurveTo(-w * 0.43 + b, -h * 0.64, -w * 0.37 + b, -h * 0.76);
    c.quadraticCurveTo(-w * 0.24, -h * 0.64, -w * 0.21, -h * 0.55);
    c.quadraticCurveTo(-w * 0.15, -h * 0.84, a, -h);
    c.quadraticCurveTo(w * 0.19, -h * 0.8, w * 0.2, -h * 0.55);
    c.quadraticCurveTo(w * 0.27, -h * 0.63, w * 0.39 + d, -h * 0.79);
    c.quadraticCurveTo(w * 0.43, -h * 0.62, w * 0.47, -h * 0.46);
    c.bezierCurveTo(w * 0.56, -h * 0.24, w * 0.4, 0, 0, 0);
    c.closePath();
  }
  function flame(c, x, y, w, h, t, s, cols) {
    c.save(); c.translate(x, y);
    shape(c, cols[0], 3, () => flamePath(c, w, h, t, s));
    shape(c, cols[1], 0, () => flamePath(c, w * 0.76, h * 0.74, t, s + 1));
    shape(c, cols[2], 0, () => flamePath(c, w * 0.5, h * 0.46, t, s + 2));
    c.restore();
  }
  function eyes(c, x, y, gap, r, look, angry, white, pupil) {
    for (const k of [-1, 1]) {
      oval(c, x + k * gap, y, r, r * 1.15, white || '#fff', 2);
      oval(c, x + k * gap + (look || 0) * r * 0.35, y + r * 0.1, r * 0.48, r * 0.55, pupil || INK);
      if (angry) shape(c, null, 3, () => { c.moveTo(x + k * (gap + r * 1.1), y - r * 1.7); c.lineTo(x + k * (gap - r * 0.7), y - r * 0.8); });
    }
  }

  // --- the firefighter -------------------------------------------------------
  // o: walk (phase), air, aim (angle in the looking direction), spray, power (0 none, 1 blue, 2 red, 3 half and half), second (player 2, blue helmet)
  function hero(c, o) {
    const suit = o.power === 1 ? '#1f6bff' : o.power === 2 ? '#ff2b3c' : '#16181f';
    const legs = o.air ? 0.7 : Math.sin(o.walk) * 0.75;
    const bob = o.air ? 0 : Math.abs(Math.sin(o.walk)) * -2;
    const band = '#ffe14a';
    // A pale rim keeps the black suit readable on dark backgrounds.
    c.scale(1.12, 1.12);
    const limb = (x, y, rot, len, w, tip) => {
      c.save(); c.translate(x, y); c.rotate(rot);
      box(c, -w / 2 - 2, -2, w + 4, len + 4, '#eef2f7', 0, 5);
      box(c, -w / 2, 0, w, len, suit, 0, 4);
      box(c, -w / 2, len * 0.55, w, 2.5, band);
      if (tip) box(c, -w / 2, len - 4, w + 4, 6, tip, 0, 2);
      c.restore();
    };
    limb(-4, -17, -legs, 16, 9, '#5b4632');
    limb(4, -17, legs, 16, 9, '#5b4632');
    c.save(); c.translate(0, bob);
    box(c, -18, -38, 10, 20, '#eef2f7', 0, 5); box(c, -17, -37, 9, 18, '#ffb400', 0, 4); // air tank
    box(c, -13, -39, 26, 26, '#eef2f7', 0, 8);
    box(c, -11, -37, 22, 22, suit, 0, 6);
    if (o.armor) { box(c, -12, -38, 24, 23, '#cfd6df', 2, 6); box(c, -8, -35, 4, 16, '#fff', 0, 2); }
    if (o.power === 3) box(c, 0, -37, 11, 22, '#ff2b3c', 0, 6);
    box(c, -11, -23, 22, 3.5, band);
    // head and helmet
    oval(c, 2, -47, 13, 12, '#eef2f7'); oval(c, 2, -47, 11, 10, '#ffd2ac');
    oval(c, 4, -46, 1.8, 2.4, INK); oval(c, 10, -46, 1.8, 2.4, INK);
    oval(c, 3, -42, 2.4, 1.5, '#f59f84');
    shape(c, null, 1.8, () => c.arc(7.5, -42.5, 2.6, 0.2, Math.PI - 0.4));
    shape(c, '#eef2f7', 0, () => { c.arc(1, -50, 15, Math.PI, 0); c.closePath(); });
    shape(c, o.second ? '#1f5fd6' : '#d62839', 0, () => { c.arc(1, -50, 13, Math.PI, 0); c.closePath(); });
    box(c, -15, -52, 34, 5, '#eef2f7', 0, 3); box(c, -14, -51, 32, 3.5, o.second ? '#153f94' : '#a81c2b', 0, 2);
    box(c, 5, -61, 7, 9, '#ffd23f', 0, 2);
    // arm and nozzle point where the water goes
    c.translate(1, -29); c.rotate(o.aim);
    box(c, -3, -6, 20, 11, '#eef2f7', 0, 5); box(c, -1, -4, 16, 7, suit, 0, 3); box(c, 9, -4, 2.5, 7, band);
    box(c, 13, -5, 13, 8, '#cfd6df', 1.5, 2); box(c, 24, -6, 5, 10, '#d62839', 1.5, 2);
    if (o.spray) oval(c, 32, -1, 5, 4, '#d8f4ff');
    c.restore();
  }

  // --- fires -------------------------------------------------------------------
  function puddle(c, e, t) {
    const k = 0.55 + 0.45 * e.hp / e.max;
    oval(c, 0, -2, 25 * k, 5, burning[0], 2.5); oval(c, 0, -3, 17 * k, 2.5, burning[2]);
    flame(c, -13 * k, -2, 17 * k, 22 * k, t, e.seed + 2, burning);
    flame(c, 13 * k, -2, 17 * k, 20 * k, t, e.seed + 4, burning);
    flame(c, 0, -1, 27 * k, 38 * k, t, e.seed, burning);
    eyes(c, 0, -13 * k, 5 * k, 3.6 * k, e.look, true);
  }
  function fly(c, e, t) {
    const flap = Math.sin(t * 11 + e.seed) * 0.55, k = 0.7 + 0.3 * e.hp / e.max;
    c.scale(k, k);
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * 24, -46); c.scale(s, 1); c.rotate(-0.35 + flap);
      shape(c, '#ffb02e', 3, () => { c.moveTo(-4, 8); c.quadraticCurveTo(16, -34, 58, -26); c.quadraticCurveTo(50, -12, 53, -3); c.quadraticCurveTo(40, -4, 37, 10); c.quadraticCurveTo(24, 6, 18, 18); c.closePath(); });
      shape(c, null, 2.5, () => { c.moveTo(6, 4); c.quadraticCurveTo(24, -14, 46, -17); c.moveTo(12, 9); c.quadraticCurveTo(26, -2, 38, -4); });
      c.restore();
    }
    flame(c, 0, 0, 74, 92, t, e.seed, burning);
    eyes(c, 0, -34, 13, 9, e.look, true);
    shape(c, '#7a1408', 2.5, () => { c.moveTo(-14, -17); c.quadraticCurveTo(0, -4, 14, -17); c.quadraticCurveTo(0, -12, -14, -17); });
  }
  function wisp(c, e, t) {
    const k = 0.7 + 0.3 * e.hp / e.max;
    c.scale(k, k);
    c.globalAlpha = 0.25; oval(c, 0, -20, 38, 38, burning[1]); c.globalAlpha = 1;
    flame(c, 0, 0, 38, 52, t, e.seed, burning);
    eyes(c, 0, -18, 7, 5, e.look, false);
    oval(c, 0, -8, 3, 4, INK);
  }
  // The sensor fire: eyes go from white to red while it charges its laser.
  function eye(c, e, t) {
    const hot = e.charge > 0 || e.beam > 0, k = 0.7 + 0.3 * e.hp / e.max;
    c.scale(k, k);
    for (const s of [-1, 1]) {
      shape(c, null, 3, () => { c.moveTo(s * 9, -46); c.lineTo(s * 17, -64); });
      oval(c, s * 17, -66, 5, 5, hot ? (Math.floor(t * 5) % 2 ? '#ff1f2d' : '#8f0e18') : '#4ee06a', 2);
    }
    flame(c, 0, 0, 48, 60, t, e.seed, burning === FIRE ? HOTFIRE : GHOST);
    if (hot) { c.globalAlpha = 0.35; oval(c, 0, -23, 27, 17, '#ff1f2d'); c.globalAlpha = 1; }
    eyes(c, 0, -23, 10, 9, e.look, hot, hot ? '#ff1f2d' : '#fff', hot ? '#fff3c4' : INK);
    if (e.charge > 0) { // how long before the laser
      box(c, -24, -84, 48, 9, '#fff', 2, 4); box(c, -22, -82, 44 * e.charge, 5, '#ff1f2d', 0, 2);
    }
  }
  function fin(c, e, t) {
    const wag = Math.sin(t * 9 + e.seed) * 0.4, k = 0.7 + 0.3 * e.hp / e.max;
    c.translate(0, -18); c.scale(k, k); c.rotate(e.tilt || 0);
    c.save(); c.translate(-20, 0); c.rotate(wag); poly(c, [[4, 0], [-18, -15], [-12, 0], [-18, 15]], '#2fc4c0', 2.5); c.restore();
    c.save(); c.translate(0, 18); flame(c, 0, 0, 46, 46, t, e.seed, SEAFIRE); c.restore();
    poly(c, [[-9, -14], [2, -34], [9, -13]], '#2fc4c0', 2.5);
    c.save(); c.translate(4, 8); c.rotate(0.5 + wag); poly(c, [[-5, 0], [-3, 17], [8, 3]], '#2fc4c0', 2.5); c.restore();
    eyes(c, 6, -1, 8, 6, 1, true);
    oval(c, 9, 10, 4, 2.5, '#7a1408', 1.5);
  }

  // --- pigs --------------------------------------------------------------------
  function pig(c, e, t, king) {
    const clean = e.hp <= 0, puff = e.puff || 0, skin = clean ? '#ffb3c7' : '#f0788f', dark = clean ? '#f58da8' : '#cf4d68';
    if (king) c.scale(2.1, 2.1);
    const step = Math.sin(e.walk || 0) * 4;
    for (const [x, d] of [[-13, step], [-4, -step], [7, step], [14, -step]]) box(c, x - 3, -9 + Math.min(0, d), 7, 9, dark, 2, 2);
    shape(c, null, 3, () => { c.moveTo(-21, -22); c.bezierCurveTo(-31, -24, -28, -34, -24, -29); });
    oval(c, -2, -21, 21, 15, skin, 2.5);
    if (!clean) { oval(c, -9, -25, 4, 3, '#4a3230'); oval(c, -13, -17, 3, 2.5, '#4a3230'); oval(c, -1, -30, 3, 2, '#4a3230'); } // soot
    c.translate(14, -27); c.rotate(-puff * 0.35);
    poly(c, [[-9, -9], [-10, -20], [0, -12]], dark, 2.5); poly(c, [[3, -11], [9, -20], [11, -8]], dark, 2.5);
    oval(c, 0, 0, 13 + puff * 4, 12 + puff * 2, puff > 0.1 ? '#ff6a4a' : skin, 2.5);
    oval(c, 10 + puff * 4, 3, 5, 6, dark, 2);
    oval(c, 9 + puff * 4, 2, 1, 1.8, INK); oval(c, 12 + puff * 4, 2, 1, 1.8, INK);
    if (clean) shape(c, null, 2.5, () => { c.arc(-1, -3, 3, Math.PI, 0); c.moveTo(9, -3); c.arc(6, -3, 3, Math.PI, 0); });
    else { oval(c, -1, -4, 3, 3.6, '#fff', 1.5); oval(c, 0, -3.5, 1.4, 1.8, INK); oval(c, 6, -4, 3, 3.6, '#fff', 1.5); oval(c, 7, -3.5, 1.4, 1.8, INK); shape(c, null, 2.5, () => { c.moveTo(-5, -10); c.lineTo(1, -7.5); c.moveTo(10, -10); c.lineTo(5, -7.5); }); }
    if (king) { poly(c, [[-10, -10], [-12, -25], [-5, -18], [0, -28], [5, -18], [12, -25], [10, -10]], '#ffd23f', 2); oval(c, 0, -14, 2, 2, '#d62839'); }
    if (!clean && puff > 0.1) flame(c, 18 + puff * 4, 9, 10 * puff + 4, 14 * puff + 4, t, 1, burning);
  }

  // --- the other creatures: sleepy zombies in pyjamas, and things of fire, coal and smoke ---------
  const NIGHTWEAR = '#e8dcc0', STRIPE = '#c96f4a', PALE = '#b9b3d6', PALE_DARK = '#8f88b5';
  // A body with stripes, always inside its own outline.
  function striped(c, x, y, w, h, r) {
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip();
    box(c, x, y, w, h, NIGHTWEAR); for (let k = x + 3; k < x + w; k += 9) box(c, k, y, 4, h, STRIPE);
    c.restore(); box(c, x, y, w, h, null, 2.5, r);
  }
  function nightcap(c, x, y, r, t) {
    const sway = Math.sin(t * 3) * 3;
    shape(c, STRIPE, 2.5, () => { c.moveTo(x - r, y); c.quadraticCurveTo(x - r * 0.6, y - r * 1.5, x - r * 1.5 + sway, y - r * 1.25); c.quadraticCurveTo(x + r * 0.7, y - r * 2.1, x + r, y); c.closePath(); });
    box(c, x - r - 2, y - 4, r * 2 + 4, 7, '#fff6e3', 2, 3.5); oval(c, x - r * 1.5 + sway, y - r * 1.2, 5, 5, '#fff6e3', 2);
  }
  function zombie(c, e, t) {
    if (e.ghost) { c.globalAlpha = 0.25; oval(c, 0, -82, 34, 34, burning[1]); c.globalAlpha = 1; flame(c, 0, -62, 30, 40, t, e.seed, burning); }
    const s = Math.sin(e.walk || 0) * 4;
    oval(c, -5 + s, -4, 8, 5, STRIPE, 2.5); oval(c, 7 - s, -4, 8, 5, STRIPE, 2.5); // slippers
    striped(c, -12, -37, 24, 32, 10);
    for (const y of [-31, -24]) { box(c, 4, y + s * 0.4, 22, 8, NIGHTWEAR, 2.5, 4); oval(c, 27, y + 4 + s * 0.4, 5, 4.5, PALE, 2); }
    oval(c, 0, -49, 15, 15, PALE, 2.5); oval(c, -14, -48, 4, 5, PALE_DARK, 2);
    oval(c, 3, -51, 5, 5.5, '#fff', 2); oval(c, 12, -51, 3.4, 4, '#fff', 2); oval(c, 4.5, -50, 2, 2.4, INK); oval(c, 12.5, -50, 1.5, 2, INK);
    shape(c, null, 2.5, () => { c.moveTo(-3, -56); c.lineTo(8, -56); }); // heavy eyelid
    oval(c, 6, -41, 4, 3, '#5a4a6e', 2);
    if (!e.ghost) nightcap(c, -1, -60, 12, t);
  }
  function zombieKing(c, e, t) {
    const clean = e.hp <= 0, s = Math.sin(e.walk || 0) * 3, puff = e.puff || 0, skin = clean ? '#f6d2c0' : puff > 0.1 ? '#d8a6d8' : PALE;
    c.scale(1.35, 1.35);
    oval(c, -13 + s, -5, 13, 6, STRIPE, 2.5); oval(c, 14 - s, -5, 13, 6, STRIPE, 2.5);
    striped(c, -28, -42, 56, 38, 17);
    oval(c, 0, -52, 26 + puff * 4, 22 + puff * 2, skin, 2.5);
    if (clean) shape(c, null, 3, () => { c.arc(2, -56, 4, Math.PI, 0); c.moveTo(20, -56); c.arc(16, -56, 4, Math.PI, 0); c.moveTo(16, -46); c.arc(9, -46, 7, 0, Math.PI); });
    else { oval(c, 2, -57, 7, 7.5, '#fff', 2); oval(c, 16, -57, 5.5, 6.5, '#fff', 2); oval(c, 4, -56, 3, 3.5, INK); oval(c, 17, -56, 2.5, 3, INK); shape(c, null, 3, () => { c.moveTo(-7, -65); c.lineTo(9, -62); c.moveTo(23, -65); c.lineTo(13, -62); }); oval(c, 9, -42, 8, 3 + puff * 6, '#5a4a6e', 2.5); }
    box(c, 10, -34 + s, 26, 11, NIGHTWEAR, 2.5, 5); oval(c, 37, -28 + s, 7, 6, skin, 2.5);
    poly(c, [[-20, -70], [-22, -86], [-10, -78], [0, -90], [10, -78], [22, -86], [20, -70]], '#ffd23f', 2.5);
    if (!clean) flame(c, 0, -84, 26, 34, t, 1, burning);
  }
  // A pressure cooker on two feet: it whistles, then it blows its lid.
  function pot(c, e, t) {
    const lit = e.fuse > 0, swell = lit ? 1 + (1 - e.fuse) * 0.25 : 1, s = Math.sin(e.walk || 0) * 3, hop = lit ? Math.abs(Math.sin(t * 14)) * 5 : 0;
    c.scale(swell, swell);
    oval(c, -8, -4 + Math.min(0, s), 7, 5, '#3b4252', 2.5); oval(c, 9, -4 + Math.min(0, -s), 7, 5, '#3b4252', 2.5);
    box(c, -28, -27, 12, 7, '#3b4252', 2.5, 3); box(c, 16, -27, 12, 7, '#3b4252', 2.5, 3);
    box(c, -19, -33, 38, 28, lit ? '#ff8a5c' : '#c3ccd8', 2.5, 9); box(c, -14, -29, 5, 18, '#eef3f8', 0, 2.5);
    c.save(); c.translate(0, -hop);
    shape(c, lit ? '#ffb27d' : '#9fabbb', 2.5, () => { c.moveTo(-21, -32); c.quadraticCurveTo(-18, -44, 0, -44); c.quadraticCurveTo(18, -44, 21, -32); c.closePath(); });
    box(c, -4, -51, 8, 8, '#d62839', 2.5, 3);
    if (lit) { c.globalAlpha = 0.8; for (let i = 0; i < 3; i++) oval(c, 4 + i * 6, -58 - i * 8 - (t * 30) % 8, 5 + i * 2, 4 + i * 2, '#fff'); c.globalAlpha = 1; }
    c.restore();
    oval(c, 1, -23, 4, 5, '#fff', 2); oval(c, 12, -23, 3.5, 4.5, '#fff', 2); oval(c, 2, -22, 1.8, 2.4, INK); oval(c, 12.5, -22, 1.6, 2.2, INK);
    if (lit) oval(c, 7, -12, 5, 4, INK); else shape(c, null, 2.5, () => { c.moveTo(3, -13); c.quadraticCurveTo(8, -10, 12, -14); });
  }
  // A hopping drop of lava. The big one splits into two small ones.
  function slime(c, e) {
    const k = e.big ? 1 : 0.6, q = Math.max(-0.2, Math.min(0.2, (e.vy || 0) / 1800));
    c.scale(k * (1 - q), k * (1 + q));
    const drip = (w, h) => () => { c.moveTo(-w, -4); c.bezierCurveTo(-w * 1.1, -h * 0.7, -w * 0.5, -h * 0.75, -w * 0.25, -h); c.bezierCurveTo(w * 0.1, -h * 0.8, w * 1.1, -h * 0.8, w, -4); c.quadraticCurveTo(w * 0.7, 2, w * 0.45, -2); c.quadraticCurveTo(0, 3, -w * 0.45, -2); c.quadraticCurveTo(-w * 0.7, 2, -w, -4); c.closePath(); };
    shape(c, '#e8401c', 3, drip(23, 44)); shape(c, '#ff9320', 0, drip(16, 30));
    oval(c, 7, -20, 9, 9, '#fff', 2.5); oval(c, 10, -19, 4, 5, INK); // one big eye
    shape(c, null, 2.5, () => { c.arc(6, -10, 5, 0.3, Math.PI - 0.3); });
    oval(c, -12, -14, 3, 2.5, '#ffe25a'); oval(c, -8, -26, 2.5, 2.5, '#ffe25a');
  }
  // A walking match that throws small burning matches.
  function match(c, e, t) {
    const s = Math.sin(e.walk || 0) * 4, up = (e.charge || 0), wood = '#e9c98f';
    shape(c, null, 6, () => { c.moveTo(-3, -16); c.lineTo(-5 + s, -2); c.moveTo(4, -16); c.lineTo(6 - s, -2); });
    oval(c, -3 + s, -3, 6, 4, '#8a5a2b', 2); oval(c, 8 - s, -3, 6, 4, '#8a5a2b', 2);
    box(c, -7, -46, 14, 33, wood, 2.5, 2); box(c, -4, -42, 2, 24, '#c79f60'); box(c, 2, -36, 2, 18, '#c79f60');
    oval(c, 0, -53, 13, 14, '#c5283d', 2.5); oval(c, -5, -60, 3.5, 3, '#ff8fa0');
    oval(c, 2, -53, 3.6, 4.4, '#fff', 1.5); oval(c, 9, -53, 3, 4, '#fff', 1.5); oval(c, 3, -52, 1.6, 2.2, INK); oval(c, 9.5, -52, 1.4, 2, INK);
    shape(c, null, 2.5, () => { c.moveTo(-2, -60); c.lineTo(5, -57.5); c.moveTo(12, -59); c.lineTo(8, -57.5); });
    const hx = 17 - up * 24, hy = -30 - up * 24; // the arm goes back before the throw
    shape(c, null, 5, () => { c.moveTo(4, -34); c.lineTo(hx, hy); }); oval(c, hx, hy, 4.5, 4.5, wood, 2);
    if (up > 0) { c.save(); c.translate(hx + 6, hy - 4); c.rotate(-0.6); spark(c, t); c.restore(); }
  }
  function spark(c, t) { box(c, -16, -2, 18, 4, '#e9c98f', 1.5, 1); oval(c, 4, 0, 4.5, 4.5, '#c5283d', 1.5); c.save(); c.translate(6, 0); c.rotate(-Math.PI / 2); flame(c, 0, 6, 11, 14, t || 0, 2, burning); c.restore(); }
  // A round spider of hot coal, with boots.
  function spider(c, e) {
    for (let i = 0; i < 4; i++) { const w = Math.sin((e.walk || 0) + i * 1.7) * 4, a = i - 1.5; shape(c, null, 3.5, () => { c.moveTo(a * 6, -14); c.quadraticCurveTo(a * 15, -32 + w, a * 17 + w * 0.5, -4); }); oval(c, a * 17 + 2 + w * 0.5, -3, 5, 3.5, '#ffd23f', 2); }
    oval(c, 0, -17, 18, 13, '#4a4450', 2.5);
    c.beginPath(); c.moveTo(-13, -20); c.lineTo(-7, -14); c.lineTo(-9, -8); c.moveTo(-7, -14); c.lineTo(-1, -17); c.lineWidth = 2.5; c.strokeStyle = '#ff9320'; c.stroke(); // glowing cracks
    oval(c, 6, -20, 5.5, 6, '#fff', 2); oval(c, 15, -19, 4, 5, '#fff', 2); oval(c, 7.5, -19, 2.4, 3, INK); oval(c, 15.5, -18, 1.8, 2.4, INK);
  }
  // A ghost of smoke, from the ground up: thin tail, big head. Water blows it somewhere else.
  function haze(c, e) {
    const s = Math.sin(e.walk || 0) * 3, puffs = [[0, -8, 9], [-6, -24, 12], [7, -40, 15], [-5, -56, 17], [2, -72, 20]];
    c.globalAlpha = 0.95;
    puffs.forEach(([x, y, r], i) => oval(c, x + s * (i % 2 ? 1 : -1), y, r, r * 0.85, '#f4f1ea', 4));
    puffs.forEach(([x, y, r], i) => oval(c, x + s * (i % 2 ? 1 : -1), y, r, r * 0.85, i % 2 ? '#a8a3ad' : '#bdb8c1'));
    c.globalAlpha = 1;
    oval(c, 4, -75, 5, 6, INK); oval(c, 15, -75, 4, 5.5, INK); oval(c, 5.5, -77, 1.6, 2, '#fff'); oval(c, 16, -77, 1.4, 1.8, '#fff');
    oval(c, 10, -63, 4.5, 5, INK);
  }

  // --- friendly farm animals ---------------------------------------------------------
  function beast(c, e, body, face, legs, detail) {
    const s = Math.sin(e.walk) * 4;
    for (const [x, d] of [[-16, s], [-7, -s], [4, s], [12, -s]]) box(c, x, -13, 7, 13 - Math.max(0, d), legs, 2.5, 3);
    body(); oval(c, 21, -36, 11, 10, face, 2.5); detail();
    oval(c, 20, -39, 1.8, 2.4, INK); oval(c, 27, -39, 1.8, 2.4, INK);
  }
  function cow(c, e) {
    beast(c, e, () => { oval(c, -2, -23, 23, 14, '#fff6e8', 2.5); oval(c, -11, -26, 7, 6, '#c7764a'); oval(c, 6, -20, 6, 5, '#c7764a'); }, '#fff6e8', '#c7764a', () => {
      shape(c, '#ffe2a8', 2, () => { c.moveTo(13, -44); c.quadraticCurveTo(10, -51, 15, -53); c.quadraticCurveTo(15, -48, 18, -45); c.closePath(); }); shape(c, '#ffe2a8', 2, () => { c.moveTo(24, -45); c.quadraticCurveTo(28, -48, 28, -53); c.quadraticCurveTo(33, -50, 29, -43); c.closePath(); });
      oval(c, 25, -31, 8, 5.5, '#f5a9a0', 2); oval(c, 23, -31, 1.2, 1.6, INK); oval(c, 28, -31, 1.2, 1.6, INK); oval(c, 9, -39, 5, 3, '#c7764a', 2, 0.4);
    });
  }
  function sheep(c, e) {
    beast(c, e, () => { for (const [x, y] of [[-17, -20], [-10, -31], [2, -33], [11, -24], [4, -16], [-9, -15]]) oval(c, x, y, 9, 8, '#fbf8f0', 3); oval(c, -3, -24, 16, 11, '#fbf8f0'); }, '#6b5a66', '#6b5a66', () => {
      for (const x of [14, 21, 28]) oval(c, x, -46, 5.5, 4.5, '#fbf8f0', 2); oval(c, 10, -38, 5, 3, '#6b5a66', 2, 0.5); oval(c, 20, -39, 3, 3.4, '#fff'); oval(c, 27, -39, 3, 3.4, '#fff');
    });
  }

  // --- things to collect -----------------------------------------------------------
  function siren(c, t, still) {
    const y = still ? 0 : Math.sin(t * 3) * 3, on = still ? 0 : Math.floor(t * 2) % 2;
    c.translate(0, y - 6);
    box(c, -17, -8, 34, 9, '#cfd6df', 2.5, 3);
    shape(c, on ? '#1f6bff' : '#8db4ff', 2.5, () => { c.moveTo(0, -8); c.lineTo(-14, -8); c.arc(-1, -8, 13, Math.PI, Math.PI * 1.5); c.closePath(); });
    shape(c, on ? '#ff9aa3' : '#ff2b3c', 2.5, () => { c.moveTo(0, -8); c.lineTo(0, -21); c.arc(1, -8, 13, Math.PI * 1.5, 0); c.closePath(); });
  }
  function heartPath(c, r) { c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.8, -r * 1.2, 0, -r * 0.4); c.bezierCurveTo(r * 0.8, -r * 1.2, r * 1.5, -r * 0.1, 0, r * 0.9); }
  const heart = (c, t, still) => { c.translate(0, -16 + (still ? 0 : Math.sin(t * 3) * 3)); shape(c, '#ff3b5c', 2.5, () => heartPath(c, 14)); oval(c, -5, -5, 2.5, 2, '#fff'); };

  // A firefighter's badge: five of them earn the silver heat suit.
  function badge(c, t, still) {
    c.translate(0, -14 + (still ? 0 : Math.sin(t * 3) * 3));
    shape(c, '#ffd23f', 2.5, () => { c.moveTo(0, -13); c.quadraticCurveTo(6, -9, 12, -10); c.quadraticCurveTo(13, 5, 0, 13); c.quadraticCurveTo(-13, 5, -12, -10); c.quadraticCurveTo(-6, -9, 0, -13); c.closePath(); });
    flame(c, 0, 8, 11, 15, 0, 1, FIRE);
  }
  // A water bomb: a blue balloon with a knot.
  function balloon(c, t, still) {
    c.translate(0, -16 + (still ? 0 : Math.sin(t * 3) * 3));
    poly(c, [[-5, -16], [5, -16], [0, -9]], '#1f6bff', 2.5);
    oval(c, 0, 1, 13, 13, '#3fa9f5', 2.5); oval(c, -5, -4, 3.5, 4.5, '#d8f4ff');
  }
  // The red toolbox of the fire crew.
  function kit(c, t, still, open) {
    if (open) { c.save(); c.translate(-20, -21); c.rotate(-1.1); box(c, 0, -9, 40, 9, '#a51d2c', 2.5, 4); c.restore(); box(c, -17, -25, 34, 8, INK, 0, 2); }
    else { shape(c, null, 4, () => { c.moveTo(-9, -29); c.lineTo(-9, -37); c.lineTo(9, -37); c.lineTo(9, -29); }); box(c, -21, -30, 42, 11, '#ef4a5a', 2.5, 4); }
    box(c, -20, -21, 40, 21, '#d62839', 2.5, 4); box(c, -20, -13, 40, 4, '#fff6e3');
    if (!open) box(c, -5, -23, 10, 8, '#cfd6df', 2, 2);
  }
  // What can break: a crate, a crate with a badge on it, packed snow; or lava that has turned to rock.
  function block(c, b, X, Y, S, x) {
    if (b.kind === 'door') { api.door(c, X, Y, S, b); return; }
    if (b.kind === 'snow') { box(c, X + 1, Y + 1, S - 2, S - 2, '#f4faff', 2.5, 12); oval(c, X + 13, Y + 14, 6, 4, '#fff'); oval(c, X + 27, Y + 29, 7, 4, '#d5e7f4'); oval(c, X + 11, Y + 30, 3, 2, '#d5e7f4'); return; }
    if (b.kind === 'rock') { box(c, X, Y, S, S, '#57505f', 2.5, 7); oval(c, X + 12, Y + 13, 6, 4, '#756d7e'); oval(c, X + 27, Y + 27, 8, 5, '#443e4b'); return; }
    const special = b.kind === 'badge', wood = special ? '#e0564a' : '#d9a25c', dark = special ? '#a93a35' : '#a8733a';
    box(c, X + 1, Y + 1, S - 2, S - 2, wood, 2.5, 4);
    for (const y of [13, 26]) box(c, X + 3, Y + y, S - 6, 2, dark);
    if (special) { c.save(); c.translate(X + S / 2, Y + S / 2 + 14); c.scale(0.95, 0.95); badge(c, 0, true); c.restore(); }
    else shape(c, dark, 0, () => { c.moveTo(X + 4, Y + 29); c.lineTo(X + 29, Y + 4); c.lineTo(X + 36, Y + 4); c.lineTo(X + 36, Y + 11); c.lineTo(X + 11, Y + 36); c.lineTo(X + 4, Y + 36); c.closePath(); });
    for (const [i, j] of [[6, 6], [34, 6], [6, 34], [34, 34]]) oval(c, X + i, Y + j, 1.8, 1.8, INK);
    const f = 1 - b.hp / b.max;
    if (f > 0.1) { c.beginPath(); c.moveTo(X + 20, Y + 18); c.lineTo(X + 8, Y + 8); if (f > 0.35) { c.moveTo(X + 20, Y + 18); c.lineTo(X + 33, Y + 12); c.lineTo(X + 36, Y + 5); } if (f > 0.6) { c.moveTo(X + 20, Y + 18); c.lineTo(X + 16, Y + 29); c.lineTo(X + 24, Y + 37); } c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  }

  // --- the world -------------------------------------------------------------------
  function tomb(c, x, g, r, i) {
    const h = 40 + r * 18;
    if (i % 3) shape(c, '#6f7393', 2.5, () => { c.moveTo(x, g + 2); c.lineTo(x, g - h + 16); c.arc(x + 17, g - h + 16, 17, Math.PI, 0); c.lineTo(x + 34, g + 2); c.closePath(); });
    else { box(c, x + 2, g - h, 30, h + 2, '#7d81a3', 2.5); box(c, x - 3, g - h - 6, 40, 9, '#6f7393', 2.5); }
    box(c, x + 9, g - h + 16, 16, 3, '#474b6b'); box(c, x + 9, g - h + 23, 16, 3, '#474b6b');
    box(c, x - 4, g - 5, 42, 7, '#3f6350');
  }
  function fog(c, x0, x1, g, t) {
    c.fillStyle = '#c9d4ff'; c.globalAlpha = 0.13;
    for (let i = Math.floor(x0 / 150) - 1; i * 150 < x1 + 150; i++) { c.beginPath(); c.ellipse(i * 150 + Math.sin(t * 0.4 + i) * 40, g - 8 + Math.sin(i * 5) * 8, 130, 20, 0, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  }
  function tree(c, x, g, r) {
    const h = 50 + Math.floor(r * 3) * 14;
    box(c, x - 7, g - h, 14, h + 2, '#7a5230');
    for (const [i, j, w, k] of [[-24, -12, 24, 19], [24, -12, 24, 19], [0, -32, 30, 26]]) oval(c, x + i, g - h + j, w, k, '#4f9440');
    for (const [i, j] of [[-26, -18], [16, -20], [-8, -42]]) oval(c, x + i, g - h + j, 9, 6, '#64ab50');
  }
  function background(c, id, vw, vh, cam, t, ground) {
    const th = THEMES[id], g = c.createLinearGradient(0, 0, 0, ground);
    g.addColorStop(0, th.sky[0]); g.addColorStop(1, th.sky[1]);
    c.fillStyle = g; c.fillRect(0, 0, vw, vh);
    if (id === 'snow') { api.peaks(c, vw, cam, ground, th); return; }
    const each = (gap, speed, fn) => { const off = cam * speed; for (let i = Math.floor(off / gap) - 1; i * gap - off < vw + gap; i++) fn(i * gap - off, Math.abs(Math.sin(i * 91.7)), i); };
    if (id === 'farm' || id === 'village' || id === 'harbour') { const sx = vw * 0.78, sy = ground * 0.24; oval(c, sx, sy, 38, 38, '#fff3b0'); oval(c, sx, sy, 28, 28, '#ffd84a'); }
    if (id !== 'mine' && id !== 'graveyard') { // clouds, or smoke over the volcano
      c.globalAlpha = id === 'volcano' ? 0.35 : 0.8;
      each(330, 0.12, (x, r) => { const y = ground * (0.12 + r * 0.2), col = id === 'volcano' ? '#3a2730' : '#fff'; shape(c, col, 0, () => { for (const [i, j, p, q] of [[-30, 4, 26, 13], [0, -5, 30, 20], [32, 4, 28, 14]]) { c.moveTo(x + i + p, y + j); c.ellipse(x + i, y + j, p, q, 0, 0, TAU); } }); });
      c.globalAlpha = 1;
    }
    if (id === 'graveyard') {
      for (let i = 0; i < 40; i++) { const r = Math.abs(Math.sin(i * 91.7)); box(c, (i * 97 + r * 60) % vw, r * ground * 0.6, 3, 3, '#cfd6ff'); }
      const mx = vw * 0.76, my = ground * 0.24;
      oval(c, mx, my, 54, 54, 'rgba(230,238,255,.15)'); oval(c, mx, my, 38, 38, '#eef2ff'); oval(c, mx - 13, my - 11, 8, 7, '#cbd3ee'); oval(c, mx + 14, my + 12, 11, 10, '#cbd3ee');
      each(520, 0.25, (x, r) => { oval(c, x, ground + 70, 320, 170 + r * 50, th.far); const y = ground - 92 - r * 40; box(c, x - 26, y - 30, 52, 60, '#232650'); poly(c, [[x - 34, y - 28], [x, y - 66], [x + 34, y - 28]], '#1b1d40'); box(c, x - 7, y - 14, 14, 18, '#ffd98a'); });
      each(360, 0.45, (x, r) => { const y = ground, b = '#171935'; box(c, x, y - 120, 14, 130, b); for (const [a, h, w] of [[1, 100, 46], [-1, 84, 40], [1, 66, 28]]) { box(c, a > 0 ? x + 8 : x - w + 6, y - h, w, 8, b); box(c, a > 0 ? x + w : x - w + 6, y - h - 22 - r * 8, 8, 26, b); } });
      each(46, 0.6, (x) => { box(c, x, ground - 38, 5, 40, '#1c1e40'); poly(c, [[x - 2, ground - 38], [x + 2.5, ground - 48], [x + 7, ground - 38]], '#1c1e40'); box(c, x, ground - 28, 46, 4, '#1c1e40'); });
      each(190, 0.8, (x, r, i) => tomb(c, x + r * 60, ground, r, i));
      each(700, 0.3, (x, r) => { const y = ground * (0.25 + r * 0.25), f = Math.sin(t * 6 + r * 9) * 7; poly(c, [[x, y], [x - 20, y - 8 - f], [x - 12, y + 2], [x, y + 8], [x + 12, y + 2], [x + 20, y - 8 - f]], '#0e1028'); });
    } else if (id === 'farm') {
      each(420, 0.25, (x, r) => oval(c, x, ground + 60, 300, 170 + r * 60, th.far));
      each(520, 0.45, (x, r) => { oval(c, x, ground + 60, 330, 110 + r * 30, th.near); const y = ground - 40 - r * 24; box(c, x - 34, y - 46, 68, 56, '#c2574c'); poly(c, [[x - 42, y - 44], [x, y - 78], [x + 42, y - 44]], '#8f3d36'); box(c, x - 13, y - 22, 26, 32, '#f3dcc0'); });
      each(310, 0.6, (x, r) => tree(c, x + r * 90, ground, r));
    } else if (id === 'village') {
      each(120, 0.25, (x, r) => { const h = 110 + r * 90; box(c, x, ground - h, 92, h, th.far); poly(c, [[x - 8, ground - h], [x + 46, ground - h - 40], [x + 100, ground - h]], '#c4705f'); });
      each(170, 0.45, (x, r) => { const h = 80 + r * 70; box(c, x, ground - h, 130, h, th.near); poly(c, [[x - 8, ground - h], [x + 65, ground - h - 44], [x + 138, ground - h]], '#94504e'); for (let k = 0; k < 3; k++) box(c, x + 16 + k * 38, ground - h + 18, 20, 24, '#ffdf94'); });
      each(430, 0.6, (x, r) => tree(c, x + r * 90, ground, r));
    } else if (id === 'lab') {
      each(210, 0.25, (x, r) => { const h = 150 + r * 110; box(c, x, ground - h, 46, h, th.far); box(c, x + 60, ground - h * 0.6, 110, h * 0.6, th.far); });
      each(280, 0.45, (x, r) => { const h = 100 + r * 60; box(c, x, ground - h, 170, h, th.near, 0, 12); for (let k = 0; k < 4; k++) oval(c, x + 28 + k * 38, ground - h + 34, 12, 12, '#d3e8ee'); box(c, x + 170, ground - 60, 110, 14, th.near); });
    } else if (id === 'harbour') {
      box(c, 0, ground - 90, vw, 200, '#3fa3ba');
      each(560, 0.25, (x) => { box(c, x, ground - 220, 34, 134, '#f4f0e6'); box(c, x, ground - 190, 34, 24, '#d9574c'); box(c, x, ground - 140, 34, 24, '#d9574c'); poly(c, [[x - 6, ground - 220], [x + 17, ground - 246], [x + 40, ground - 220]], '#d9574c'); });
      each(430, 0.45, (x, r) => { const y = ground - 56 + Math.sin(t + r * 9) * 3; poly(c, [[x, y], [x + 130, y], [x + 106, y + 34], [x + 22, y + 34]], '#a8503f'); box(c, x + 60, y - 74, 5, 74, '#6b4a33'); poly(c, [[x + 68, y - 72], [x + 68, y - 10], [x + 112, y - 10]], '#fff6e3'); });
      box(c, 0, ground - 30, vw, 60, th.near);
    } else if (id === 'mine') {
      each(160, 0.25, (x, r) => { const h = 110 + r * 130, d = 40 + r * 70; poly(c, [[x - 30, ground + 2], [x + 30, ground - h * 0.7], [x + 80, ground - h], [x + 140, ground - h * 0.6], [x + 200, ground + 2]], th.far); poly(c, [[x + 40, 0], [x + 78, d], [x + 122, 0]], th.far); });
      each(200, 0.45, (x, r, i) => { box(c, x + 10, ground - 210, 13, 212, '#7a5a3c'); box(c, x + 127, ground - 210, 13, 212, '#7a5a3c'); box(c, x, ground - 222, 150, 15, '#8d6946'); // mine props with a lamp
        c.globalAlpha = 0.25; oval(c, x + 75, ground - 178, 34, 34, '#ffe25a'); c.globalAlpha = 1; box(c, x + 73, ground - 207, 4, 18, INK); oval(c, x + 75, ground - 180, 9, 10, i % 2 ? '#ffd23f' : '#ffe9a8'); });
    } else {
      each(620, 0.25, (x, r) => { const h = 230 + r * 60; poly(c, [[x - 250, ground], [x - 44, ground - h], [x + 44, ground - h], [x + 250, ground]], th.far); poly(c, [[x - 44, ground - h], [x + 44, ground - h], [x + 24, ground - h + 60], [x + 6, ground - h + 34], [x - 14, ground - h + 84]], '#ff7a2e'); });
      each(300, 0.45, (x, r) => poly(c, [[x - 130, ground], [x - 20, ground - 80 - r * 70], [x + 30, ground - 60 - r * 60], [x + 160, ground]], th.near));
    }
  }

  function tiles(c, id, level, S, x0, x1, t, bottom) {
    const th = THEMES[id], g = level.grid, H = level.rows * S;
    const at = (x, y) => (y < 0 ? '.' : (g[y] || g[level.rows - 1])[Math.max(0, Math.min(level.cols - 1, x))]);
    for (let y = 0; y < level.rows; y++) for (let x = x0; x <= x1; x++) {
      const k = at(x, y), X = x * S, Y = y * S;
      const own = k === '#' && level.special.get(y * level.cols + x);
      if (own) block(c, own, X, Y, S, x);
      else if (k === '#') {
        box(c, X, Y, S + 0.6, S + 0.6, th.soil);
        const r = Math.abs(Math.sin(x * 12.9 + y * 78.2));
        oval(c, X + 9 + r * 21, Y + 18 + r * 11, 6, 3.5, th.dark); oval(c, X + 28 - r * 18, Y + 31 - r * 6, 3.5, 2.5, th.dark);
        if (at(x, y - 1) === '.') { box(c, X, Y, S + 0.6, 10, th.top); box(c, X, Y, S + 0.6, 3, 'rgba(255,255,255,.35)'); }
        c.fillStyle = INK;
        if (at(x, y - 1) !== '#') c.fillRect(X, Y - 1.5, S + 0.6, 3);
        if (at(x - 1, y) !== '#') c.fillRect(X - 1.5, Y, 3, S);
        if (at(x + 1, y) !== '#') c.fillRect(X + S - 1.5, Y, 3, S);
      } else if (k === '=') {
        box(c, X, Y, S + 0.6, 13, th.plat); box(c, X, Y + 2, S + 0.6, 3, 'rgba(255,255,255,.35)');
        c.fillStyle = INK; c.fillRect(X, Y - 1.5, S + 0.6, 3); c.fillRect(X, Y + 12, S + 0.6, 3); c.fillRect(X + S / 2, Y, 1.5, 13);
        if (at(x - 1, y) !== '=') c.fillRect(X - 1.5, Y, 3, 14);
        if (at(x + 1, y) !== '=') c.fillRect(X + S - 1.5, Y, 3, 14);
      }
    }
    if (bottom > H) box(c, x0 * S, H, (x1 - x0 + 1) * S, bottom - H, th.dark);
  }
  // Water and lava go over the figures, so whoever is inside looks wet.
  function liquids(c, level, S, x0, x1, t) {
    for (let x = Math.max(0, x0); x <= Math.min(level.cols - 1, x1); x++) for (let y = 0; y < level.rows; y++) {
      const k = level.grid[y][x];
      if (k !== 'w' && k !== 'l') continue;
      const X = x * S, Y = y * S, top = level.grid[y - 1][x] !== k, lava = k === 'l';
      const wave = (a) => (top ? 5 + Math.sin(t * (lava ? 1.5 : 2.6) + a * 0.09) * 3 : 0);
      shape(c, lava ? '#ff5a1f' : 'rgba(38,132,214,.55)', 0, () => { c.moveTo(X, Y + wave(X)); c.lineTo(X + S / 2, Y + wave(X + S / 2)); c.lineTo(X + S, Y + wave(X + S)); c.lineTo(X + S, Y + S); c.lineTo(X, Y + S); c.closePath(); });
      if (top) { c.beginPath(); c.moveTo(X, Y + wave(X)); c.lineTo(X + S / 2, Y + wave(X + S / 2)); c.lineTo(X + S, Y + wave(X + S)); c.lineWidth = 4; c.strokeStyle = lava ? '#ffe25a' : '#e4f8ff'; c.stroke(); }
    }
  }

  const api = { night: (on) => { burning = on ? GHOST : FIRE; }, fire: () => burning, wisp, zombieKing, fog, hero, puddle, fly, eye, fin, pig, zombie, pot, slime, match, spark, spider, haze, cow, sheep, badge, balloon, kit, siren, heart, flame, background, tiles, liquids, oval, box, poly, FIRE, INK, shape };
  return api;
})();
