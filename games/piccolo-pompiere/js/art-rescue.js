// Pictures for the rescues and the firefighter's tools. Same look as art.js: flat colours, thick dark outline.
(function () {
  'use strict';
  const A = window.PompiereArt, { box, oval, poly, shape, INK } = A;
  const line = (c, col, w, ...p) => { shape(c, null, 0, () => {}); c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); };
  const PEOPLE = {
    kid: { s: 0.8, top: '#ff8a3c', legs: '#3f6fc4', hair: '#7a4a22' }, granny: { s: 0.95, top: '#b58ad6', legs: '#7a5a9e', hair: '#e8e8ee', bun: true }, man: { s: 1, top: '#4fae6a', legs: '#4a5261', hair: '#2d2320' },
    doctor: { s: 1, top: '#f4f8fb', legs: '#8fb4c9', hair: '#8a5a2c' }, sailor: { s: 1, top: '#f4f8fb', legs: '#2458b8', hair: '#d9a441', hat: '#2458b8' }, miner: { s: 1, top: '#c9853a', legs: '#5d6675', hair: '#2d2320', hat: '#ffd23f' }, hiker: { s: 1, top: '#d64f5e', legs: '#7a5a3a', hair: '#c4622d', hat: '#4fae6a' }, skier: { s: 1, top: '#3fa9f5', legs: '#1b3f7a', hair: '#2d2320', hat: '#d62839' },
  };
  function kitten(c, t) {
    line(c, INK, 7, [-11, -8], [-17, -20 + Math.sin(t * 4) * 3]); line(c, '#f2a03c', 4, [-11, -8], [-17, -20 + Math.sin(t * 4) * 3]);
    box(c, -12, -15, 20, 13, '#f2a03c', 2.5, 5); box(c, -10, -4, 5, 5, '#f2a03c', 2); box(c, 2, -4, 5, 5, '#f2a03c', 2);
    poly(c, [[-1, -24], [2, -32], [6, -25]], '#f2a03c', 2); poly(c, [[8, -25], [13, -32], [15, -23]], '#f2a03c', 2);
    box(c, -2, -27, 18, 15, '#f2a03c', 2.5, 5); oval(c, 4, -20, 2, 2.6, INK); oval(c, 11, -20, 2, 2.6, INK); oval(c, 7.5, -16, 1.8, 1.4, '#ff8fa6');
  }
  function folk(c, kind, t, mood) {
    if (kind === 'kitten') return kitten(c, t);
    const p = PEOPLE[kind] || PEOPLE.man, wave = mood === 'ride' ? 0 : Math.sin(t * (mood === 'glad' ? 9 : 6)) * 6;
    c.save(); c.scale(p.s, p.s);
    box(c, -8, -14, 7, 14, p.legs, 2); box(c, 1, -14, 7, 14, p.legs, 2);
    for (const s of [-1, 1]) { line(c, INK, 8, [s * 9, -28], [s * 17, -42 + wave * s]); line(c, p.top, 5, [s * 9, -28], [s * 17, -42 + wave * s]); }
    box(c, -10, -32, 20, 19, p.top, 2.5, 4);
    if (p.bun) oval(c, 0, -54, 6, 5, p.hair, 2);
    box(c, -9, -50, 18, 18, '#ffd2a8', 2.5, 5); box(c, -9, -51, 18, 6, p.hair, 2, 3);
    if (p.hat) box(c, -11, -54, 22, 8, p.hat, 2.5, 4);
    oval(c, -4, -41, 1.8, 2.4, INK); oval(c, 4, -41, 1.8, 2.4, INK);
    if (mood === 'help') oval(c, 0, -36, 2.6, 2, '#8a2f3c'); else shape(c, null, 2, () => c.arc(0, -38, 3.4, 0.3, 2.8));
    c.restore();
  }
  function help(c, bark) { box(c, -15, -13, 30, 22, '#fff', 2.5, 8); poly(c, [[-4, 8], [4, 8], [0, 15]], '#fff'); c.fillStyle = bark ? '#8a5a2c' : '#d62839'; c.font = '700 17px "Trebuchet MS", sans-serif'; c.textAlign = 'center'; c.fillText(bark ? '♥' : '!', 0, 4); }
  function dog(c, walk, t) { // a caramel mutt with a blue scarf and a yellow helmet
    const k = Math.sin(walk) * 5, coat = '#d9924e', dark = '#a8652e';
    line(c, INK, 8, [-15, -20], [-25, -30 + Math.sin(t * 12) * 4]); line(c, coat, 5, [-15, -20], [-25, -30 + Math.sin(t * 12) * 4]);
    box(c, -13 + k, -10, 6, 10, dark, 2, 3); box(c, 7 - k, -10, 6, 10, dark, 2, 3); oval(c, 0, -17, 18, 10, coat, 2.5); oval(c, 0, -12, 10, 4, '#ffe6c4');
    poly(c, [[5, -26], [19, -22], [10, -11]], '#1f6bff', 2);
    oval(c, 17, -30, 11, 10, coat, 2.5); oval(c, 25, -27, 7, 5.5, '#ffe6c4', 2); oval(c, 31, -29, 2.6, 2.2, INK); oval(c, 19, -32, 1.8, 2.4, INK); oval(c, 8, -28, 4.5, 8, dark, 2, 0.3);
    shape(c, '#ffd23f', 2.5, () => { c.arc(16, -36, 10, Math.PI, 0); c.closePath(); });
  }
  function tent(c) {
    poly(c, [[-46, 0], [-34, -54], [34, -54], [46, 0]], '#3fae6a', 3); poly(c, [[-18, 0], [0, -38], [18, 0]], '#1f6b41', 2.5);
    box(c, -36, -62, 72, 12, '#f4f8fb', 2.5, 3); c.save(); c.translate(0, -56); c.scale(0.45, 0.45); A.heart(c, 0, true); c.restore();
  }
  function hydrant(c, on) {
    box(c, -13, -6, 26, 6, '#a51d2c', 2.5); box(c, -9, -30, 18, 25, '#d62839', 2.5, 3); shape(c, '#d62839', 2.5, () => { c.arc(0, -29, 10, Math.PI, 0); c.closePath(); });
    box(c, -15, -23, 6, 9, '#ffd23f', 2); box(c, 9, -23, 6, 9, '#ffd23f', 2); if (on) oval(c, 0, -46, 6, 7, '#3fa9f5', 2);
  }
  function ladder(c, x, top, base) {
    for (const s of [-12, 12]) { line(c, INK, 8, [x + s, top - 8], [x + s, base]); line(c, '#d5dbe2', 4, [x + s, top - 8], [x + s, base]); }
    for (let y = base - 10; y > top - 4; y -= 16) { line(c, INK, 7, [x - 11, y], [x + 11, y]); line(c, '#d5dbe2', 3, [x - 11, y], [x + 11, y]); }
  }
  function pole(c, x, top, base) { line(c, INK, 13, [x, top], [x, base]); line(c, '#ffd23f', 8, [x, top], [x, base]); line(c, '#fff3b0', 2, [x - 2, top], [x - 2, base]); }
  const wheel = (c, x, r, roll) => { oval(c, x, -r, r, r, '#2b2f3a', 3); oval(c, x, -r, r * 0.45, r * 0.45, '#c3d0d6', 2); oval(c, x + Math.cos(roll) * r * 0.68, -r + Math.sin(roll) * r * 0.68, 2, 2, '#c3d0d6'); };
  const face = (c, kind, x, y, k, t) => { c.save(); c.translate(x, y); c.scale(k, k); if (kind === 'dog') dog(c, 0, t); else if (kind === 'hero') A.hero(c, { walk: 0, aim: 0.2 }); else folk(c, kind, t, 'ride'); c.restore(); };
  const inside = (c, x, y, w, h, fn) => { box(c, x, y, w, h, '#bfe6f7', 0, 3); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); fn(); c.restore(); box(c, x, y, w, h, null, 2.5, 3); };
  function engine(c, o, t) {
    if (o.ladder) { box(c, -72, -78, 98, 5, '#d5dbe2', 2); box(c, -72, -67, 98, 5, '#d5dbe2', 2); for (let x = -64; x < 24; x += 14) box(c, x, -77, 4, 12, '#d5dbe2', 1.5); }
    box(c, -74, -62, 148, 46, '#d62839', 3, 6); box(c, 28, -84, 46, 40, '#d62839', 3, 6); box(c, -74, -36, 148, 8, '#fff', 2);
    if (o.parked) box(c, 42, -76, 26, 24, '#bfe6f7', 2.5, 3); else inside(c, 40, -79, 29, 28, () => face(c, o.driver, 50, -42, 0.72, t));
    const on = o.siren && (o.calm || Math.floor(t * 4) % 2); // two changes a second
    box(c, 34, -93, 13, 9, on ? '#ff2b3c' : '#1f6bff', 2.5, 3); box(c, 47, -93, 13, 9, on ? '#1f6bff' : o.siren ? '#ff2b3c' : '#1f6bff', 2.5, 3);
    for (const x of [-64, -38, -12]) box(c, x, -57, 20, 17, '#a51d2c', 2, 2); box(c, 68, -30, 8, 9, '#ffd23f', 2, 2);
    wheel(c, -44, 15, o.roll); wheel(c, 44, 15, o.roll);
  }
  function heli(c, o, t) {
    const w = o.calm ? 60 : 30 + Math.abs(Math.sin(t * 9)) * 50; // slow blades: no flicker
    line(c, '#6b7280', 3, [0, -2], [0, 28]); // the bucket on its rope
    poly(c, [[-15, 26], [15, 26], [11, 50], [-11, 50]], '#ff8a3c', 3); box(c, -12, 29 + (1 - o.water) * 17, 24, Math.max(1, 18 * o.water), '#3fa9f5');
    box(c, -76, -40, 50, 10, '#d62839', 3, 4); box(c, -84, -56, 13, 30, '#ffd23f', 3, 4);
    line(c, INK, 5, [-20, 0], [-20, 8]); line(c, INK, 5, [22, 0], [22, 8]); line(c, INK, 6, [-34, 9], [40, 9]);
    shape(c, '#d62839', 3, () => { c.moveTo(-36, -44); c.lineTo(14, -54); c.quadraticCurveTo(50, -50, 50, -20); c.quadraticCurveTo(48, 0, 26, 0); c.lineTo(-26, 0); c.quadraticCurveTo(-40, -8, -36, -44); c.closePath(); });
    inside(c, 14, -44, 30, 28, () => face(c, o.driver, 27, -8, 0.68, t)); inside(c, -28, -40, 36, 24, () => o.riders.forEach((r, i) => face(c, r, -21 + i * 12, -8, 0.62, t)));
    box(c, -30, -10, 72, 5, '#fff', 1.5); box(c, -4, -66, 8, 14, '#6b7280', 2.5); box(c, -w, -70, w * 2, 6, '#c3d0d6', 2.5, 3);
  }
  function snow(c, o, t) { // the snowcat
    box(c, -60, -62, 74, 40, '#d62839', 3, 5); box(c, 8, -76, 40, 52, '#d62839', 3, 6); inside(c, 16, -70, 27, 28, () => face(c, o.driver, 25, -32, 0.72, t));
    inside(c, -54, -56, 56, 22, () => o.riders.forEach((r, i) => face(c, r, -42 + i * 18, -26, 0.62, t)));
    box(c, 26, -84, 12, 8, '#ffb400', 2.5, 3);
    box(c, -62, -24, 116, 24, '#2b2f3a', 3, 12); for (let i = 0; i < 5; i++) oval(c, -47 + i * 22, -12, 7, 7, '#c3d0d6', 2);
    for (let i = 0; i < 9; i++) box(c, -56 + ((i * 13 + o.roll * 13) % 106 + 106) % 106, -26, 5, 4, '#6b7280');
    line(c, INK, 6, [50, -16], [60, -16]); poly(c, [[58, -40], [66, -36], [64, -8], [72, 0], [56, 0]], '#ffd23f', 3);
  }
  function car(c, col, roll) { shape(c, col, 3, () => { c.moveTo(-36, -10); c.lineTo(-36, -26); c.lineTo(-24, -28); c.lineTo(-14, -44); c.lineTo(14, -44); c.lineTo(24, -28); c.lineTo(38, -24); c.lineTo(38, -10); c.closePath(); }); box(c, -13, -40, 12, 12, '#bfe6f7', 2, 2); box(c, 3, -40, 11, 12, '#bfe6f7', 2, 2); box(c, 32, -23, 6, 6, '#ffe9a8', 1.5); wheel(c, -21, 9, roll); wheel(c, 22, 9, roll); }
  function park(c) { for (let x = -84; x < 84; x += 28) box(c, x, -2, 16, 5, '#ffd23f', 1.5); line(c, INK, 7, [96, 0], [96, -70]); line(c, '#d5dbe2', 4, [96, 0], [96, -70]); poly(c, [[80, -100], [112, -100], [112, -76], [96, -62], [80, -76]], '#1769e0', 3); poly(c, [[91, -95], [101, -95], [101, -84], [107, -84], [96, -70], [85, -84], [91, -84]], '#fff'); }
  const steps = (c, x0, y0, x1, y1) => { const n = Math.max(1, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 16)), a = Math.atan2(y1 - y0, x1 - x0), sx = Math.sin(a) * 9, sy = -Math.cos(a) * 9; for (const s of [-1, 1]) { line(c, INK, 8, [x0 + sx * s, y0 + sy * s], [x1 + sx * s, y1 + sy * s]); line(c, '#d5dbe2', 4, [x0 + sx * s, y0 + sy * s], [x1 + sx * s, y1 + sy * s]); } for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; line(c, INK, 3, [x - sx, y - sy], [x + sx, y + sy]); } };
  function basket(c, x, y) { box(c, x - 36, y - 24, 72, 26, '#ffd23f', 3, 4); for (let i = -1; i < 2; i++) box(c, x + i * 20 - 6, y - 19, 12, 16, '#e0a800', 2, 2); }
  function rope(c, x0, y0, x1, y1) { line(c, INK, 5, [x0, y0], [x1, y1]); line(c, '#e0c48a', 2.5, [x0, y0], [x1, y1]); }
  function blaze(c, e, t) {
    const out = e.hp <= 0, k = out ? 0 : e.hp / e.max;
    box(c, -9, -52, 18, 52, '#8a5a2c', 3); [[0, 40, 40], [1, 32, 66], [2, 22, 90]].forEach(([i, w, y]) => poly(c, [[-w, -y], [0, -y - 40], [w, -y]], out ? ['#3f8f3c', '#4a9a3c', '#58b048'][i] : ['#6b5a2c', '#7a6430', '#8a6a34'][i], 3));
    if (!out) for (const [x, y, w, h] of [[-20, -38, 26, 40], [20, -44, 26, 42], [0, -80, 32, 54]]) A.flame(c, x, y, w * (0.55 + k * 0.45), h * (0.55 + k * 0.45), t, x, A.FIRE);
  }
  function hut(c, e, t) {
    box(c, -46, -56, 92, 56, '#a9773f', 3); for (const y of [-42, -28, -14]) box(c, -46, y, 92, 2, '#7f5427'); box(c, -12, -38, 24, 38, '#5b3a1c', 2.5); poly(c, [[-58, -54], [0, -98], [58, -54]], '#b5583f', 3); poly(c, [[-40, -68], [0, -98], [40, -68], [18, -74], [0, -68], [-18, -74]], '#fff', 2.5);
    if (e.hp > 0) for (const [x, y, w, h] of [[-32, -56, 32, 46], [32, -56, 32, 46], [0, -84, 36, 50]]) A.flame(c, x, y, w, h, t, x, A.FIRE);
  }
  function ball(c, e) { c.translate(0, -21); c.rotate(e.walk * (e.dir || 1)); oval(c, 0, 0, 21, 21, '#f4faff', 3); oval(c, -7, -6, 5, 4, '#cfe4f2'); oval(c, 8, 5, 6, 4, '#cfe4f2'); oval(c, -4, 10, 4, 3, '#cfe4f2'); }
  function snowfall(c, x0, x1, h, t) { c.fillStyle = '#fff'; c.globalAlpha = 0.85; for (let i = 0; i < 80; i++) { const x = x0 + ((i * 197 + Math.sin(t * 0.7 + i) * 22 + t * 14) % (x1 - x0)), y = (i * 83 + t * (34 + i % 5 * 9)) % (h - 110); c.beginPath(); c.arc(x, y, 2 + i % 3, 0, 7); c.fill(); } c.globalAlpha = 1; }
  function peaks(c, vw, cam, g, th) { // the mountains behind the snow
    const each = (gap, speed, fn) => { const off = cam * speed; for (let i = Math.floor(off / gap) - 1; i * gap - off < vw + gap; i++) fn(i * gap - off, Math.abs(Math.sin(i * 91.7))); };
    each(330, 0.15, (x, r) => { const h = 190 + r * 90; poly(c, [[x - 210, g], [x, g - h], [x + 210, g]], '#9db8cb'); poly(c, [[x - 62, g - h * 0.7], [x, g - h], [x + 62, g - h * 0.7], [x + 26, g - h * 0.76], [x, g - h * 0.66], [x - 28, g - h * 0.76]], '#fff'); });
    each(150, 0.4, (x, r) => { const h = 70 + r * 50; for (let i = 0; i < 3; i++) poly(c, [[x - 34 + i * 7, g - 16 - i * h * 0.26], [x, g - h * 0.55 - i * h * 0.26], [x + 34 - i * 7, g - 16 - i * h * 0.26]], i % 2 ? '#7fa593' : '#6d9684'); });
    box(c, 0, g - 18, vw, 40, th.far);
  }
  function sheet(c, dip) {
    for (const s of [-1, 1]) { line(c, INK, 7, [s * 44, -32], [s * 38, 0]); line(c, '#9aa1ad', 4, [s * 44, -32], [s * 38, 0]); }
    shape(c, '#ff8a3c', 3, () => { c.moveTo(-48, -36); c.quadraticCurveTo(0, -30 + dip * 24, 48, -36); c.lineTo(48, -28); c.quadraticCurveTo(0, -20 + dip * 26, -48, -28); c.closePath(); });
    oval(c, 0, -29 + dip * 12, 10, 3.5, '#fff', 1.5);
  }
  function rubble(c, wob) { c.save(); c.translate(wob, 0); box(c, -22, -16, 18, 16, '#b9b19a', 2.5); box(c, -3, -20, 21, 20, '#9a6437', 2.5); box(c, -13, -30, 17, 15, '#c98d4b', 2.5); c.restore(); }
  function smoke(c, z, t, alpha) {
    c.save(); c.beginPath(); c.rect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0); c.clip(); c.globalAlpha = alpha * 0.55 * z.thick; c.fillStyle = '#59606d'; c.fillRect(z.x0, z.y0, z.x1 - z.x0, z.y1 - z.y0);
    c.globalAlpha = alpha * 0.5 * z.thick;
    for (let x = z.x0, i = 0; x < z.x1 + 40; x += 46, i++) for (let y = z.y0; y < z.y1 + 30; y += 42) oval(c, x + Math.sin(t * 0.6 + i + y) * 16, y + Math.cos(t * 0.5 + i * 2) * 8, 34, 24, i % 2 ? '#7b828e' : '#8f96a3');
    c.restore();
  }
  function mask(c, t, still) { c.save(); c.translate(0, -16 + (still ? 0 : Math.sin(t * 3) * 3)); box(c, -13, -12, 26, 20, '#2b2f3a', 2.5, 7); box(c, -9, -8, 18, 8, '#8fdcff', 2, 3); oval(c, 0, 8, 6, 5, '#ffd23f', 2.5); c.restore(); }
  function maskOn(c) { box(c, 2, -58, 15, 10, '#8fdcff', 2, 3); oval(c, 12, -44, 5.5, 5, '#ffd23f', 2); }
  function axe(c, swing) { c.save(); c.translate(10, -28); c.rotate(-1.1 + swing * 1.7); line(c, INK, 7, [0, 0], [30, 0]); line(c, '#b9792f', 4, [0, 0], [30, 0]); poly(c, [[24, -3], [22, 14], [36, 14], [34, -3]], '#d62839', 2.5); box(c, 21, 11, 16, 5, '#e6edf3', 1.5); c.restore(); }
  function mini(c, icon, t) { c.save(); c.scale(0.6, 0.6); if (icon === 'tent') tent(c); else if (icon === 'dog') dog(c, 0, t); else folk(c, icon, t, 'help'); c.restore(); }
  function door(c, X, Y, S, b) {
    box(c, X + 3, Y, S - 6, S, '#b9792f'); box(c, X + 3, Y, 3, S, INK); box(c, X + S - 6, Y, 3, S, INK); box(c, X + 18.5, Y, 2, S, '#8f5a1e');
    if (b.low) { box(c, X + 27, Y + 1, 6, 6, '#ffd23f', 1.5); } else box(c, X + 3, Y, S - 6, 4, INK);
    if (b.hp < 3) line(c, INK, 3, [X + 10, Y + 6], [X + 22, Y + 20], [X + 14, Y + 34]); if (b.hp < 2) line(c, INK, 3, [X + 30, Y + 4], [X + 20, Y + 18], [X + 30, Y + 36]);
  }
  const windows = (c, x, y, w, h, gap) => { for (let a = x + 24; a + 34 < x + w; a += gap) for (let b = y + 40; b + 60 < y + h; b += 120) { box(c, a, b, 34, 36, '#ffe9a8', 2.5); box(c, a + 16, b, 2, 36, INK); } };
  const wall = (col, glass) => (c, d, S) => { box(c, d.x * S, d.y * S, d.w * S, d.h * S, col, 3); if (glass) windows(c, d.x * S, d.y * S, d.w * S, d.h * S, 150); };
  const decor = {
    tree(c, d, S) { const x = (d.x + (d.w || 1) / 2) * S, y = d.y * S; box(c, x - 11, y + 6, 22, 10 * S - y - 6, '#8a5a2c', 3); for (const s of [-1, 1]) box(c, x + s * 34 - 24, y - 46, 48, 40, '#4a9a3c', 3, 8); box(c, x - 32, y - 78, 64, 52, '#58b048', 3, 8); },
    room: wall('#9fb0bb'), station: wall('#d98276', true), tower: wall('#c7b59c', true), facade: wall('#c7b59c', true),
    house(c, d, S) { const x = (d.x - 0.5) * S, y = d.y * S, w = ((d.w || 2) + 1) * S; box(c, x, y - 96, w, 10 * S - y + 96, '#e0b48a', 3); poly(c, [[x - 12, y - 96], [x + w / 2, y - 140], [x + w + 12, y - 96]], '#b5583f', 3); box(c, x + w / 2 - 22, y - 66, 44, 66, '#4a5261', 2.5); },
  };
  Object.assign(A, { folk, help, dog, tent, hydrant, ladder, pole, engine, heli, snow, car, park, boom: steps, basket, rope, blaze, hut, ball, snowfall, peaks, sheet, rubble, smoke, mask, maskOn, axe, mini, door, decor });
})();
