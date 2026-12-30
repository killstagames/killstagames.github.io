// The levels: seven of the story, then the special missions. A level is a grid of 40-pixel tiles, built with a few drawing commands:
// '#' ground, '=' platform you can jump through, 'w' water, 'l' lava.
// brick(kind, column, row): a crate that breaks, 'crate' or 'badge' (with a badge inside).
// put(kind, column, row): row 9 is "standing on the ground".
// Rescue tools: ladder and pole (column, top row), tree and window with someone up there, door, smoke room, sheet.
// ride: the level is played on board a vehicle.
window.PompiereLevels = (function () {
  'use strict';
  const ROWS = 13, FLOOR = 10;

  function build(cols, draw) {
    const grid = Array.from({ length: ROWS }, (_, y) => Array(cols).fill(y >= FLOOR ? '#' : '.'));
    const things = [], special = new Map(); // special: crates that break and lava that cools
    const climbs = [], decor = [], smoke = [];
    const start = { x: 3, y: 9 };
    const ladder = (x, top, o) => climbs.push(Object.assign({ x, top, base: FLOOR, grow: 1 }, o));
    const fill = (x, y, w, h, ch) => { for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) if (grid[r] && c < cols) grid[r][c] = ch; };
    draw({
      block: (x, y, w, h) => fill(x, y, w, h, '#'),
      plat: (x, y, w) => fill(x, y, w, 1, '='),
      pool: (x, w) => fill(x, FLOOR, w, 2, 'w'),
      lava: (x, w) => { fill(x, FLOOR, w, 1, 'l'); for (let c = x; c < x + w; c++) special.set(FLOOR * cols + c, { kind: 'lava', hp: 9, max: 9 }); },
      brick: (kind, ...spots) => spots.forEach(([x, y]) => { grid[y][x] = '#'; special.set(y * cols + x, { kind, hp: 14, max: 14 }); }),
      put: (kind, ...spots) => spots.forEach(([x, y, more]) => things.push(Object.assign({ kind, x, y }, more))),
      ladder,
      truck: (x, top, base) => { ladder(x, top, { grow: 0, truck: true, base: base || FLOOR }); }, // a parked fire engine: hold up and its ladder grows
      pole: (x, top, base) => climbs.push({ x, top, base: base || FLOOR, grow: 1, pole: true }),
      tree: (x, top, who) => { fill(x - 1, top, 3, 1, '='); decor.push({ kind: 'tree', x, y: top }); ladder(x, top); if (who) things.push({ kind: who, x: x + 1, y: top - 1 }); },
      balcony: (x, top, w) => { fill(x, top, w, 1, '='); decor.push({ kind: 'house', x, y: top, w }); },
      door: (x, y) => { for (const r of [y - 1, y]) { grid[r][x] = '#'; special.set(r * cols + x, { kind: 'door', hp: 3, max: 3, low: r === y }); } },
      snow: (...spots) => spots.forEach(([x, y]) => { grid[y][x] = '#'; special.set(y * cols + x, { kind: 'snow', hp: 10, max: 10 }); }),
      smoke: (x, y, w, h) => smoke.push({ x, y, w, h }),
      decor: (kind, x, y, w, h) => decor.push({ kind, x, y, w, h }),
      start: (x, y) => { start.x = x; start.y = y; },
    });
    return { cols, rows: ROWS, grid, things, special, climbs, decor, smoke, start };
  }

  return [
    { id: 'farm', icon: '🐷', make: () => build(58, (b) => {
      b.plat(17, 7, 4); b.block(26, 8, 3, 2); b.plat(31, 6, 4); b.pool(38, 4); b.plat(47, 7, 4);
      b.put('puddle', [9, 9], [13, 9], [19, 6], [33, 5], [45, 9]);
      b.put('pig', [22, 9], [35, 9], [53, 9]);
      b.put('slime', [30, 9]);
      b.put('siren', [43, 9]);
      b.put('heart', [49, 6]);
      b.brick('crate', [11, 6], [13, 6], [23, 5], [44, 6]); b.brick('badge', [12, 6], [24, 5], [45, 6]);
      b.put('cow', [15, 9], [51, 9]); b.put('sheep', [24, 9], [37, 9]); b.put('kit', [56, 9]); b.put('balloon', [18, 6], [42, 9]);
      b.tree(53, 5, 'kitten'); b.put('tent', [50, 9], [36, 9]); b.put('kid', [31, 5]);
    }) },
    { id: 'village', icon: '🪽', make: () => build(64, (b) => {
      b.plat(8, 7, 5); b.block(18, 8, 4, 2); b.plat(23, 6, 5); b.plat(34, 7, 4); b.plat(39, 5, 4); b.block(48, 8, 3, 2); b.plat(52, 6, 5);
      b.put('puddle', [10, 6], [25, 5], [31, 9], [41, 4], [54, 5]);
      b.put('fly', [17, 4], [37, 3], [57, 4]);
      b.put('pig', [29, 9], [46, 9]);
      b.put('zombie', [33, 9], [52, 9]);
      b.put('siren', [35, 6]);
      b.put('heart', [24, 5], [59, 9]);
      b.brick('crate', [14, 6], [16, 6], [45, 6], [60, 6]); b.brick('badge', [15, 6], [44, 6], [61, 6]);
      b.put('match', [44, 9]); b.put('spider', [23, 9]); b.put('cow', [14, 9]); b.put('sheep', [57, 9]); b.put('kit', [62, 9]); b.put('balloon', [20, 7], [40, 4]);
      b.balcony(29, 4, 3); b.truck(30, 4); b.put('granny', [31, 3]); b.put('tent', [26, 9]);
      b.balcony(58, 4, 2); b.put('man', [58, 3, { jumper: true }]); b.put('sheet', [54, 9, { goal: 58 }]);
      b.put('hydrant', [16, 9], [45, 9]);
    }) },
    { id: 'lab', icon: '👁️', make: () => build(82, (b) => {
      b.block(13, 8, 2, 2); b.block(23, 7, 2, 3); b.plat(19, 8, 3); b.plat(28, 6, 4); b.block(35, 8, 2, 2); b.plat(41, 7, 4); b.block(48, 8, 2, 2); b.plat(53, 6, 4);
      b.put('eye', [18, 9], [30, 5], [40, 9], [54, 5], [61, 9]);
      b.put('puddle', [9, 9], [33, 9], [43, 6], [51, 9]);
      b.put('pig', [45, 9]);
      b.put('fly', [47, 3]);
      b.put('pot', [33, 9], [57, 9]);
      b.put('siren', [49, 7]);
      b.put('heart', [24, 6], [42, 6]);
      b.brick('crate', [10, 6], [38, 6], [59, 6]); b.brick('badge', [11, 6], [39, 6], [60, 6]);
      b.put('spider', [38, 9]); b.put('match', [59, 9]); b.put('haze', [46, 9]); b.put('kit', [64, 9]); b.put('balloon', [20, 7], [36, 7]);
      b.block(68, 6, 11, 1); b.block(68, 6, 1, 2); b.block(78, 6, 1, 4); b.door(68, 9); b.smoke(69, 7, 9, 3); b.decor('room', 68, 6, 11, 4);
      b.put('mask', [66, 9]); b.put('puddle', [72, 9], [75, 9]); b.put('doctor', [77, 9]); b.put('tent', [62, 9]);
      b.put('hydrant', [26, 9], [51, 9]);
    }) },
    { id: 'harbour', icon: '🐟', make: () => build(70, (b) => {
      b.pool(10, 7); b.plat(12, 7, 3); b.block(22, 8, 2, 2); b.pool(27, 9); b.plat(29, 7, 2); b.plat(33, 6, 2); b.pool(43, 7); b.plat(45, 7, 3); b.pool(56, 7); b.plat(58, 6, 3);
      b.put('fin', [13, 11], [29, 11], [33, 11], [46, 11], [59, 11]);
      b.put('puddle', [20, 9], [38, 9], [59, 5]);
      b.put('eye', [40, 9]);
      b.put('fly', [52, 3]);
      b.put('pig', [53, 9], [66, 9]);
      b.put('slime', [24, 9]);
      b.put('zombie', [41, 9]);
      b.put('siren', [34, 5]);
      b.put('heart', [22, 7], [51, 9]);
      b.brick('crate', [19, 6], [40, 6], [53, 5]); b.brick('badge', [20, 6], [41, 6], [54, 5]);
      b.put('spider', [19, 9]); b.put('match', [65, 9]); b.put('haze', [39, 9]); b.put('kit', [68, 9]); b.put('balloon', [13, 6], [46, 6]);
      b.put('sailor', [60, 5]); b.put('tent', [64, 9]); b.put('hydrant', [25, 9], [67, 9]);
    }) },
    { id: 'mine', icon: '🧊', make: () => build(74, (b) => {
      b.block(11, 8, 3, 2); b.plat(16, 6, 4); b.block(24, 9, 2, 1); b.block(26, 8, 2, 2); b.pool(31, 6); b.plat(32, 7, 3); b.block(43, 8, 2, 2); b.plat(46, 6, 5); b.block(57, 8, 3, 2); b.plat(62, 6, 4);
      b.brick('crate', [21, 9], [21, 8], [39, 6], [53, 6], [61, 9], [68, 6]); b.brick('badge', [22, 9], [22, 8], [40, 6], [54, 6], [61, 8], [69, 6]);
      b.put('zombie', [17, 9], [54, 9]);
      b.put('pot', [23, 9], [49, 9]);
      b.put('slime', [70, 9]);
      b.put('match', [41, 9], [66, 9]); b.put('spider', [64, 9]); b.put('haze', [52, 9]); b.put('kit', [72, 9]); b.put('balloon', [12, 7], [29, 9], [47, 5]);
      b.put('puddle', [9, 9], [18, 5], [38, 9], [48, 5], [55, 9]);
      b.put('eye', [27, 7], [64, 5]);
      b.put('fin', [34, 11]);
      b.put('fly', [44, 3]);
      b.put('pig', [68, 9]);
      b.put('siren', [44, 7]);
      b.put('heart', [33, 6], [58, 7]);
      b.put('dog', [40, 9]); b.put('miner', [56, 9, { hidden: true }]); b.put('tent', [51, 9]); b.put('hydrant', [14, 9], [53, 9]);
    }) },
    { id: 'volcano', icon: '👑', make: () => build(84, (b) => {
      b.lava(11, 3); b.block(18, 8, 2, 2); b.plat(21, 6, 4); b.lava(26, 5); b.plat(27, 7, 3); b.pool(36, 6); b.block(46, 8, 2, 2); b.lava(50, 3); b.plat(49, 7, 5); b.plat(65, 7, 3); b.plat(76, 7, 3);
      b.put('puddle', [8, 9], [22, 5], [33, 9], [55, 9]);
      b.put('fly', [16, 3], [48, 3]);
      b.put('eye', [24, 9], [47, 7]);
      b.put('fin', [38, 11]);
      b.put('pig', [44, 9]);
      b.put('pot', [34, 9]);
      b.put('zombie', [57, 9]);
      b.put('king', [73, 9]);
      b.put('siren', [28, 6], [66, 6]);
      b.put('heart', [51, 6], [59, 9], [77, 6]);
      b.brick('crate', [15, 6], [43, 6], [61, 6]); b.brick('badge', [16, 6], [44, 6], [62, 6], [71, 5]);
      b.put('spider', [16, 9]); b.put('match', [56, 9]); b.put('haze', [43, 9]); b.put('kit', [32, 9]); b.put('balloon', [19, 7], [46, 7], [61, 9]);
      b.put('hiker', [29, 6]); b.put('tent', [34, 9]); b.put('hydrant', [42, 9], [59, 9], [80, 9]);
    }) },
    { id: 'graveyard', icon: '🪦', make: () => build(84, (b) => {
      b.plat(12, 7, 4); b.block(20, 8, 3, 2); b.plat(25, 6, 4); b.pool(32, 4); b.block(40, 8, 2, 2); b.plat(43, 6, 4); b.plat(50, 7, 3); b.plat(64, 7, 3); b.plat(76, 7, 3);
      b.put('zombie', [10, 9], [17, 9], [27, 9], [46, 9], [53, 9]);
      b.put('wisp', [14, 5], [30, 5], [44, 4], [55, 5]);
      b.put('puddle', [21, 7], [26, 5], [49, 9]);
      b.put('eye', [41, 7]);
      b.put('haze', [30, 9]); b.put('match', [50, 9]); b.put('spider', [24, 9]);
      b.put('king', [73, 9]);
      b.put('siren', [27, 5], [65, 6]);
      b.put('heart', [13, 6], [51, 6], [59, 9], [77, 6]);
      b.brick('crate', [18, 5], [37, 6], [61, 6]); b.brick('badge', [19, 5], [38, 6], [62, 6], [71, 5]);
      b.put('kit', [56, 9]); b.put('balloon', [22, 7], [40, 7], [61, 9]);
      b.tree(58, 5, 'kitten'); b.put('tent', [55, 9]); b.put('hydrant', [39, 9], [60, 9], [81, 9]);
    }) },

    // --- special missions ---------------------------------------------------------
    { id: 'station', icon: '🧯', make: () => build(84, (b) => { // the fire station: one of everything
      b.start(3, 4); b.block(0, 5, 8, 1); b.block(9, 5, 5, 1); b.block(13, 1, 1, 7); b.pole(8, 5); b.decor('station', 0, 0, 14, 10); b.door(13, 9);
      b.put('hydrant', [17, 9], [41, 9], [63, 9]);
      b.put('puddle', [20, 9], [24, 9], [38, 9], [71, 9], [75, 9]);
      b.tree(28, 5, 'kitten'); b.put('tent', [33, 9], [51, 9], [65, 9]);
      b.put('dog', [36, 9]); b.put('kid', [46, 9, { hidden: true }]);
      b.balcony(58, 4, 2); b.put('man', [58, 3, { jumper: true }]); b.put('sheet', [54, 9, { goal: 58 }]);
      b.block(69, 6, 11, 1); b.block(69, 6, 1, 2); b.block(79, 6, 1, 4); b.door(69, 9); b.smoke(70, 7, 9, 3); b.decor('room', 69, 6, 11, 4);
      b.put('mask', [67, 9]); b.put('granny', [77, 9]);
      b.put('pig', [43, 9]); b.put('heart', [61, 9]); b.put('balloon', [26, 9]); b.put('badge', [21, 9], [57, 9], [66, 9]);
    }) },
    { id: 'tower', icon: '🏢', make: () => build(68, (b) => { // three floors, stairs of ladders, smoke and doors
      b.decor('tower', 14, 1, 38, 9);
      b.block(14, 1, 38, 1); b.block(14, 4, 38, 1); b.block(14, 7, 38, 1);
      b.block(14, 5, 1, 3); b.block(51, 1, 1, 7); b.door(14, 9);
      b.plat(12, 4, 2); b.truck(12, 4); // outside: the ladder reaches the top floor
      b.plat(44, 7, 2); b.ladder(44, 7); b.plat(20, 4, 2); b.ladder(20, 4, { base: 7 });
      b.door(26, 9); b.door(36, 6); b.door(32, 3); b.smoke(27, 8, 14, 2); b.smoke(23, 5, 13, 2);
      b.put('hydrant', [9, 9], [17, 6], [48, 9]); b.put('mask', [23, 9], [40, 6], [18, 3]);
      b.put('puddle', [18, 9], [30, 9], [34, 9], [39, 9], [47, 6], [33, 6], [28, 6], [27, 3], [38, 3]);
      b.put('eye', [44, 3]); b.put('slime', [23, 3]); b.put('pot', [48, 6]);
      b.put('kid', [32, 9]); b.put('granny', [25, 6]); b.put('kitten', [30, 3]); b.put('doctor', [48, 3]);
      b.put('tent', [5, 9], [46, 9], [16, 3]);
      b.door(51, 9); b.plat(52, 4, 6); b.put('man', [57, 3, { jumper: true }]); b.put('sheet', [54, 9, { goal: 57 }]);
      b.put('heart', [42, 9], [41, 3]); b.put('badge', [29, 9], [37, 9], [50, 6], [35, 3]); b.put('kit', [64, 9]); b.put('pig', [61, 9]);
    }) },
    { id: 'engine', icon: '🚒', ride: 'engine', make: () => build(128, (b) => { // the road, then the burning building
      b.decor('facade', 112, 0, 13, 10);
      for (const r of [8, 5, 2]) for (const c of [113, 116, 119, 122]) b.plat(c, r, 2);
      b.put('car', [24, 9], [40, 9], [57, 9], [76, 9], [92, 9]);
      b.put('puddle', [15, 9], [31, 9], [48, 9], [66, 9], [84, 9], [113, 7], [119, 7], [116, 4], [122, 4], [113, 1], [119, 1]);
      b.put('blaze', [20, 9], [36, 9], [62, 9], [88, 9]);
      b.put('pig', [52, 9], [80, 9]); b.put('fly', [45, 4], [72, 4]); b.put('eye', [116, 1]);
      b.put('heart', [60, 9], [98, 9]); b.put('badge', [27, 9], [43, 9], [70, 9], [95, 9]);
      b.put('kid', [122, 7]); b.put('granny', [113, 4]); b.put('man', [122, 1]); b.put('park', [108, 9]); b.put('tent', [104, 9]);
    }) },
    { id: 'heli', icon: '🚁', ride: 'heli', make: () => build(112, (b) => { // a wood on fire, two lakes to fill the bucket
      b.pool(30, 9); b.pool(76, 9); b.block(16, 8, 6, 2); b.block(46, 7, 8, 3); b.block(60, 5, 6, 5); b.block(92, 8, 6, 2);
      b.put('blaze', [12, 9], [19, 7], [26, 9], [42, 9], [48, 6], [56, 9], [70, 9], [73, 9], [88, 9], [95, 7], [103, 9]);
      b.put('hiker', [52, 6], [63, 4], [99, 9]); b.put('tent', [4, 9], [108, 9]);
      b.put('fly', [38, 3], [68, 2], [86, 3]);
      b.put('balloon', [24, 4], [82, 4]); b.put('heart', [57, 4], [90, 4]); b.put('badge', [34, 6], [45, 4], [80, 6], [97, 4]);
    }) },
    { id: 'snow', icon: '❄️', ride: 'snow', make: () => build(110, (b) => { // the snowcat climbs the steps and clears the drifts
      b.block(16, 9, 30, 1); b.block(21, 8, 20, 1); b.block(26, 7, 10, 1); b.block(58, 9, 30, 1); b.block(63, 8, 18, 1); b.block(68, 7, 8, 1);
      b.snow([11, 9], [11, 8], [12, 9], [50, 9], [50, 8], [51, 9], [51, 8], [52, 9], [92, 9], [92, 8], [93, 9]);
      b.put('blaze', [19, 8], [24, 7], [48, 9], [61, 8], [84, 8], [100, 9]); b.put('hut', [38, 7], [79, 7]);
      b.put('puddle', [33, 6], [55, 9], [74, 6], [96, 9]); b.put('pig', [43, 8], [87, 8]); b.put('fly', [66, 2], [95, 4]);
      b.put('ball', [35, 6], [75, 6], [78, 7]);
      b.put('skier', [30, 6], [54, 9], [71, 6], [98, 9]); b.put('tent', [5, 9], [57, 9], [104, 9]);
      b.put('siren', [65, 7]); b.put('heart', [46, 9], [82, 8]); b.put('badge', [14, 9], [28, 6], [40, 7], [90, 9]);
    }) },
  ];
})();
