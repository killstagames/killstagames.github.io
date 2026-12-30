// Game data: enemies, bosses, worlds and levels. Loaded by the browser (window.AstroData)
// and by the node tests (module.exports).
(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else root.AstroData = data;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // move: straight | zig | dive | hover | bounce | hop
  // shoot: seconds between shots (0 = never); shot: drop | aim | fan
  const ENEMIES = {
    broccolo:    { emoji: '🥦', color: '#4caf50', hp: 2, r: 24, speed: 75,  score: 10, move: 'straight', shoot: 0 },
    carota:      { emoji: '🥕', color: '#ff8c1a', hp: 1, r: 22, speed: 110, score: 15, move: 'dive',     shoot: 0 },
    pomodoro:    { emoji: '🍅', color: '#e53935', hp: 3, r: 23, speed: 70,  score: 20, move: 'zig',      shoot: 3.2, shot: 'drop' },
    peperoncino: { emoji: '🌶️', color: '#ff3d00', hp: 2, r: 22, speed: 190, score: 20, move: 'bounce',   shoot: 0 },
    melanzana:   { emoji: '🍆', color: '#7e57c2', hp: 7, r: 28, speed: 80,  score: 40, move: 'hover',    shoot: 2.8, shot: 'fan' },
    pannocchia:  { emoji: '🌽', color: '#ffd54f', hp: 5, r: 26, speed: 60,  score: 35, move: 'hover',    shoot: 2.2, shot: 'aim', bullet: '🍿' },
    cipolla:     { emoji: '🧅', color: '#d7a86e', hp: 5, r: 24, speed: 55,  score: 35, move: 'zig',      shoot: 2.6, shot: 'aim', bullet: '💧' },
    fungo:       { emoji: '🍄', color: '#ef5350', hp: 3, r: 23, speed: 80,  score: 25, move: 'hop',      shoot: 3.5, shot: 'drop' },
  };

  // patterns: aim3 | ring | rain | minions
  const BOSSES = {
    broccolone: { emoji: '🥦', color: '#4caf50', name: 'RE BROCCOLONE',        hp: 90,  r: 64, score: 500,  patterns: ['aim3', 'minions', 'ring'],                 minions: ['broccolo'] },
    zucca:      { emoji: '🎃', color: '#ff9800', name: 'ZUCCA BRONTOLONA',     hp: 150, r: 68, score: 1000, patterns: ['ring', 'aim3', 'rain', 'minions'],         minions: ['peperoncino', 'carota'] },
    minestrone: { emoji: '🍲', color: '#8d6e63', name: 'IMPERATORE MINESTRONE', hp: 220, r: 72, score: 2000, patterns: ['minions', 'ring', 'aim3', 'rain', 'ring'], minions: ['broccolo', 'pomodoro', 'fungo', 'carota'] },
  };

  const WORLDS = {
    1: { name: 'Orto Lunare',             top: '#0b1030', bottom: '#1c2a6b', planet: '🌙' },
    2: { name: 'Anelli di Insalata',      top: '#1a0b30', bottom: '#5a1f6b', planet: '🪐' },
    3: { name: 'Nebulosa del Minestrone', top: '#2a0b0b', bottom: '#7a3a12', planet: '☄️' },
  };

  // wave = [time (s), enemy type, count, formation, optional x as fraction of the width]
  // formation: row (side by side) | vee (arrow) | file (one behind the other) | rain (scattered)
  const LEVELS = [
    { world: 1, name: 'Primi broccoli', waves: [
      [0, 'broccolo', 4, 'row'], [4, 'broccolo', 5, 'rain'], [9, 'broccolo', 5, 'vee'], [14, 'carota', 2, 'rain']] },
    { world: 1, name: 'Pioggia di carote', waves: [
      [0, 'broccolo', 5, 'row'], [4, 'carota', 4, 'rain'], [9, 'broccolo', 6, 'vee'], [13, 'carota', 5, 'rain'], [18, 'pomodoro', 3, 'row']] },
    { world: 1, name: 'Pomodori ballerini', waves: [
      [0, 'pomodoro', 4, 'file', 0.3], [4, 'pomodoro', 4, 'file', 0.7], [8, 'broccolo', 6, 'row'], [12, 'carota', 5, 'rain'], [16, 'pomodoro', 5, 'row']] },
    { world: 1, name: 'Insalata mista', waves: [
      [0, 'broccolo', 7, 'vee'], [4, 'pomodoro', 5, 'file', 0.5], [8, 'carota', 6, 'rain'], [13, 'broccolo', 6, 'row'], [13, 'pomodoro', 3, 'row'], [18, 'carota', 6, 'rain']] },
    { world: 1, name: 'Il Re Broccolone', boss: 'broccolone', waves: [
      [0, 'broccolo', 5, 'row'], [4, 'carota', 3, 'rain']] },

    { world: 2, name: 'Peperoncini pazzi', waves: [
      [0, 'peperoncino', 4, 'rain'], [4, 'broccolo', 7, 'vee'], [8, 'peperoncino', 5, 'rain'], [12, 'pomodoro', 5, 'file', 0.5], [16, 'carota', 6, 'rain']] },
    { world: 2, name: 'Melanzane corazzate', waves: [
      [0, 'melanzana', 2, 'row'], [5, 'carota', 5, 'rain'], [9, 'melanzana', 3, 'row'], [14, 'peperoncino', 5, 'rain'], [18, 'pomodoro', 6, 'row']] },
    { world: 2, name: 'Popcorn!', waves: [
      [0, 'pannocchia', 2, 'row'], [4, 'broccolo', 7, 'vee'], [8, 'pannocchia', 3, 'row'], [13, 'carota', 6, 'rain'], [17, 'peperoncino', 5, 'rain']] },
    { world: 2, name: 'Tutti insieme', waves: [
      [0, 'pomodoro', 5, 'file', 0.25], [0, 'pomodoro', 5, 'file', 0.75], [5, 'melanzana', 3, 'row'], [10, 'peperoncino', 6, 'rain'], [14, 'pannocchia', 3, 'row'], [19, 'carota', 8, 'rain']] },
    { world: 2, name: 'La Zucca Brontolona', boss: 'zucca', waves: [
      [0, 'peperoncino', 4, 'rain'], [4, 'melanzana', 2, 'row']] },

    { world: 3, name: 'Cipolle piangenti', waves: [
      [0, 'cipolla', 3, 'row'], [5, 'peperoncino', 5, 'rain'], [9, 'cipolla', 4, 'row'], [14, 'carota', 7, 'rain'], [18, 'melanzana', 3, 'row']] },
    { world: 3, name: 'Funghi saltellanti', waves: [
      [0, 'fungo', 5, 'rain'], [4, 'pannocchia', 3, 'row'], [9, 'fungo', 6, 'rain'], [13, 'cipolla', 4, 'row'], [18, 'pomodoro', 6, 'file', 0.5]] },
    { world: 3, name: 'Zuppa bollente', waves: [
      [0, 'melanzana', 3, 'row'], [0, 'carota', 5, 'rain'], [6, 'fungo', 6, 'rain'], [10, 'pannocchia', 4, 'row'], [15, 'peperoncino', 7, 'rain'], [20, 'cipolla', 4, 'row']] },
    { world: 3, name: 'Ultima difesa', waves: [
      [0, 'broccolo', 9, 'vee'], [4, 'cipolla', 4, 'row'], [8, 'fungo', 6, 'rain'], [8, 'carota', 6, 'rain'], [14, 'melanzana', 4, 'row'], [19, 'pannocchia', 4, 'row'], [24, 'peperoncino', 8, 'rain']] },
    { world: 3, name: "L'Imperatore Minestrone", boss: 'minestrone', waves: [
      [0, 'cipolla', 3, 'row'], [4, 'fungo', 5, 'rain']] },
  ];

  // Turns the waves of a level into a time-sorted list of single spawns {t, type, x, y}.
  function expandLevel(level, rng, width) {
    const out = [];
    for (const [t, type, n, form, xf] of level.waves) {
      const fileX = (xf == null ? 0.2 + rng() * 0.6 : xf) * width;
      const mid = (n - 1) / 2;
      for (let i = 0; i < n; i++) {
        let x, y = -40, delay = 0;
        if (form === 'row') x = (width * (i + 1)) / (n + 1);
        else if (form === 'vee') { x = width / 2 + (i - mid) * 70; y = -40 - Math.abs(i - mid) * 38; }
        else if (form === 'file') { x = fileX; delay = i * 0.5; }
        else { x = (0.08 + rng() * 0.84) * width; delay = i * 0.55; }
        out.push({ t: t + delay, type, x, y });
      }
    }
    out.sort((a, b) => a.t - b.t);
    return out;
  }

  return { ENEMIES, BOSSES, WORLDS, LEVELS, expandLevel };
});
