// Te'l seet - Merate. Everything stays on this device: no account, nothing sent anywhere.
(function () {
  'use strict';

  // Each category is a monument of Merate to win. The drawings are ours: simple line art, 48x48.
  const ART = {
    torre: '<path d="M17 44V16h14v28M15 16h18M17 16v-4h3v4m3 0v-4h2v4m3 0v-4h3v4M24 3l-8 9h16zM22 44v-7a2 2 0 0 1 4 0v7M22 22h4M22 28h4M10 44h28"/>',
    convento: '<path d="M6 44V26l10-8 10 8v18M12 44v-8a4 4 0 0 1 8 0v8M16 22v4M14 24h4M30 44V10l5-6 5 6v34M33 16h4v6h-4zM33 28h4M4 44h40"/>',
    collegio: '<path d="M5 44V20h38v24M3 20l21-12 21 12M10 44V32a4 4 0 0 1 8 0v12M20 44V32a4 4 0 0 1 8 0v12M30 44V32a4 4 0 0 1 8 0v12M11 25h4M22 25h4M33 25h4M3 44h42"/>',
    osservatorio: '<path d="M8 44V28h32v16M10 28a14 14 0 0 1 28 0M24 14v14M28 15v13M20 44v-8h8v8M12 34h4M32 34h4M38 5v6M35 8h6M4 44h40"/>',
    chiesa: '<path d="M8 44V22l12-10 12 10v22M20 6v6M17 8h6M16 44v-9a4 4 0 0 1 8 0v9M20 20a3 3 0 1 0 .01 0M36 44V14l3-5 3 5v30M38 20h2M38 27h2M4 44h40"/>',
    villa: '<path d="M10 44V24h28v20M7 24l17-11 17 11M20 13V7h8v6M22 7l2-4 2 4M21 44v-9h6v9M14 29h4v5h-4zM30 29h4v5h-4zM14 38h4M30 38h4M4 44h40"/>',
  };
  // The three steps of the start screen have their own drawings, in the same style.
  const ICONS = {
    giocatori: '<path d="M18 15a6 6 0 1 0 12 0a6 6 0 1 0-12 0M13 41v-4a11 11 0 0 1 22 0v4M5 20a4 4 0 1 0 8 0a4 4 0 1 0-8 0M43 20a4 4 0 1 0-8 0a4 4 0 1 0 8 0M3 37v-2a6 6 0 0 1 9.5-4.9M45 37v-2a6 6 0 0 0-9.5-4.9M4 44h40"/>',
    domande: '<path d="M9 6h30a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H24l-10 9v-9H9a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5zM19 16a5 5 0 1 1 6.5 4.8c-1 .3-1.5 1.1-1.5 2.2v1.5M24 29.5v.5"/>',
    tempo: '<path d="M12 4h24M12 44h24M15 4v6c0 7 8 9 8 14s-8 7-8 14v6M33 4v6c0 7-8 9-8 14s8 7 8 14v6M19 12h10M24 30v3M18 40c2-3 4-4 6-4s4 1 6 4z"/>',
    lingua: '<path d="M4 24a20 20 0 1 0 40 0a20 20 0 1 0-40 0M4 24h40M24 4c-6 5-9 12-9 20s3 15 9 20M24 4c6 5 9 12 9 20s-3 15-9 20M8 13h32M8 35h32"/>',
  };
  // The words of the game, in the language on screen (js/i18n.js). Monument names stay in Italian: they are proper names.
  const I18N = window.I18N;
  const t = I18N.t;
  const catName = (c) => t('cat')[c.id] || c.name;
  // A question in the language on screen, when it has that translation; options in the same order, the first is right.
  const inLang = (q) => (I18N.lang !== 'it' && q[I18N.lang]) || q;
  const CATS = [
    { id: 'storia', name: 'Storia', place: 'Torre di Palazzo Prinetti', art: 'torre', color: '#a8452c' },
    { id: 'geografia', name: 'Territorio', place: 'Convento di Sabbioncello', art: 'convento', color: '#2f7a5b' },
    { id: 'personaggi', name: 'Personaggi', place: 'Collegio Manzoni', art: 'collegio', color: '#6a4c9c' },
    { id: 'arte-scienza', name: 'Arte e scienza', place: 'Osservatorio astronomico', art: 'osservatorio', color: '#1f6f9c' },
    { id: 'tradizioni-sport', name: 'Tradizioni e sport', place: 'Chiesa di Sant\'Ambrogio', art: 'chiesa', color: '#b8791a' },
    { id: 'oggi', name: 'Merate oggi', place: 'Villa Confalonieri', art: 'villa', color: '#b03a63' },
  ];
  const NEED = 3;        // right answers that win a monument
  const MAX_STREAK = 3;  // questions in one turn when several people play
  const SECONDS = 20;    // time to answer, when the clock is on
  const KEY = { save: 'tel-seet-merate-save-2', used: 'tel-seet-merate-used', prefs: 'tel-seet-merate-prefs', best: 'tel-seet-merate-best-2' };
  const QUESTIONS = window.QUIZ_QUESTIONS || {};

  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  };
  const art = (name, from) => {
    const span = el('span', 'art');
    // Fixed drawings from ART or ICONS above, never text typed by a player.
    span.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (from || ART)[name] + '</svg>';
    return span;
  };
  const load = (key, fallback) => {
    try { const value = JSON.parse(localStorage.getItem(key)); return value == null ? fallback : value; } catch { return fallback; }
  };
  const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: play without saving */ } };
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const shuffle = (list) => {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  };
  const cat = (id) => CATS.find((c) => c.id === id);

  // ---- movement: confetti, banners, replayed animations. Nothing moves when the device asks for less motion. ----
  const calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const layer = () => $('fx') || document.body.appendChild(Object.assign(el('div'), { id: 'fx' }));
  const wait = (ms) => new Promise((done) => setTimeout(done, calm.matches ? 0 : ms));
  function replay(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }
  function bit(x, y, dx, dy, color, cls, delay) {
    const one = el('i', 'bit ' + (cls || ''));
    one.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--dx:' + dx + 'px;--dy:' + dy + 'px;--r:'
      + Math.round(Math.random() * 900 - 450) + 'deg;background:' + color + ';animation-delay:' + Math.round(delay || Math.random() * 120) + 'ms';
    one.addEventListener('animationend', () => one.remove());
    layer().appendChild(one);
  }
  // A burst of paper bits from the middle of a node.
  function burst(node, colors, count) {
    if (calm.matches || !node) return;
    const box = node.getBoundingClientRect();
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 50 + Math.random() * 130;
      bit(box.left + box.width / 2, box.top + box.height / 2, Math.cos(angle) * dist, Math.sin(angle) * dist - 60, pick(colors));
    }
  }
  // Confetti falling over the whole screen.
  function rain(colors, count) {
    if (calm.matches) return;
    for (let i = 0; i < count; i++) {
      bit(Math.random() * innerWidth, -20, Math.random() * 160 - 80, innerHeight + 60, pick(colors), 'fall', Math.random() * 1800);
    }
  }
  // A big line across the screen for a moment: whose turn it is, a monument won.
  function banner(text, small, color) {
    if (calm.matches) return;
    const box = el('div', 'banner');
    box.style.setProperty('--c', color || '#7fd8ff');
    box.append(el('strong', '', text));
    if (small) box.append(el('small', '', small));
    box.addEventListener('animationend', (e) => { if (e.target === box) box.remove(); });
    layer().appendChild(box);
  }
  // A red flash over the whole screen, for a wrong answer.
  function flash() {
    if (calm.matches) return;
    const box = el('div', 'flash');
    box.addEventListener('animationend', () => box.remove());
    layer().appendChild(box);
  }
  // Fireworks: bursts of stars at random points of the screen.
  function fireworks(colors, shots) {
    if (calm.matches) return;
    for (let s = 0; s < shots; s++) {
      setTimeout(() => {
        const x = innerWidth * (0.15 + Math.random() * 0.7);
        const y = innerHeight * (0.12 + Math.random() * 0.45);
        const color = pick(colors);
        for (let i = 0; i < 26; i++) {
          const angle = (i / 26) * Math.PI * 2;
          const dist = 70 + Math.random() * 50;
          bit(x, y, Math.cos(angle) * dist, Math.sin(angle) * dist + 30, color, '', 1);
        }
        beep([[180 + Math.random() * 120, 0, 0.15]]);
      }, s * 380);
    }
  }
  // A monument won: it lights up in the middle of the screen, with rays turning behind it.
  function stamp(c) {
    if (calm.matches) return;
    const box = el('div', 'stamp');
    box.style.setProperty('--c', c.color);
    box.append(art(c.art), el('strong', '', t('conquered')), el('small', '', c.place));
    box.addEventListener('animationend', (e) => { if (e.target === box) box.remove(); });
    layer().appendChild(box);
    setTimeout(() => { beep(SOUND.stamp); burst(box, [c.color, '#ffd54f', '#ffffff'], 36); }, 380);
  }

  let prefs = Object.assign({ count: 2, names: [], level: 'tutte', clock: true, mute: false }, load(KEY.prefs, {}));
  // The language: the one chosen last time, otherwise the device's (Italian or English).
  prefs.lang = I18N.valid(prefs.lang) || I18N.device();
  // The sky behind the game: snow (the first one), night or day; the button in the top bar goes round them.
  const THEMES = ['night', 'day', 'snow'];
  const THEME_ICON = { night: '🌙', day: '☀️', snow: '❄️' };
  const THEME_WORD = { night: 'themeNight', day: 'themeDay', snow: 'themeSnow' };
  if (!THEMES.includes(prefs.theme)) prefs.theme = 'snow';
  function paintTheme() {
    THEMES.forEach((name) => document.documentElement.classList.toggle('theme-' + name, name === prefs.theme));
    $('btnTheme').textContent = THEME_ICON[prefs.theme];
    $('btnTheme').setAttribute('aria-label', t('theme') + ': ' + t(THEME_WORD[prefs.theme]));
    $('btnTheme').title = $('btnTheme').getAttribute('aria-label');
  }
  paintTheme();
  let state = null;      // the running game
  let current = null;    // the question on screen
  let fresh = null;      // category that just moved forward, to animate it once
  let freshWho = null;   // the player it moved forward for
  let ticking = null;    // the countdown of the question on screen
  let dealing = false;   // the two cards were just drawn: deal them with a flip
  let shownTurn = null;  // whose turn the banner last announced

  // ---- sound: a few tiny beeps, made on the spot ----
  let audio = null;
  function beep(notes) {
    if (prefs.mute) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      notes.forEach(([freq, at, len]) => {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.frequency.value = freq;
        osc.type = 'triangle';
        gain.gain.setValueAtTime(0.15, audio.currentTime + at);
        gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + at + len);
        osc.connect(gain).connect(audio.destination);
        osc.start(audio.currentTime + at);
        osc.stop(audio.currentTime + at + len);
      });
    } catch { /* no sound on this device */ }
  }
  const SOUND = {
    right: [[660, 0, 0.12], [880, 0.12, 0.2]],
    wrong: [[220, 0, 0.3]],
    win: [[523, 0, 0.15], [659, 0.15, 0.15], [784, 0.3, 0.15], [1047, 0.45, 0.4]],
    tick: [[1200, 0, 0.04]],
    stamp: [[196, 0, 0.12], [523, 0.1, 0.12], [784, 0.22, 0.3]],
  };

  // ---- screens ----
  // Moving to another screen scrolls to the top and plays its entrance; drawing the same screen again does neither.
  let screen = null;
  function show(id) {
    ['setup', 'table', 'question', 'win'].forEach((name) => { $(name).hidden = name !== id; });
    $('btnQuit').hidden = id === 'setup' || id === 'win';
    $('lang').hidden = id !== 'setup';  // a game goes on in the language it was started in
    if (screen === id) return;
    screen = id;
    window.scrollTo(0, 0);
    replay($(id), 'enter');
  }
  // For people who play by ear: the hidden status line (#live) is read aloud by a screen reader.
  // It is filled a moment later, so the reader first names the button the focus landed on, then says this.
  let sayTimer = null;
  function say(text) {
    clearTimeout(sayTimer);
    $('live').textContent = '';
    sayTimer = setTimeout(() => { $('live').textContent = text; }, 250);
  }
  const endDot = (text) => (/[.!?]$/.test(text) ? text : text + '.');
  const press = (selector, isOn) => document.querySelectorAll(selector).forEach((button) => {
    button.setAttribute('aria-pressed', String(isOn(button)));
  });

  // The start screen is a wizard: step 0 chooses the language, then three numbered steps.
  // It opens on step 0 every time it is shown.
  const STEPS = 3;
  let step = 0;
  let stepTimer = null;  // the short beat before moving on by itself, after a choice
  function paintSteps() {
    document.querySelectorAll('#setup .step').forEach((pane) => { pane.hidden = Number(pane.dataset.step) !== step; });
    document.querySelectorAll('#steps button').forEach((button) => {
      const n = Number(button.dataset.step);
      button.classList.toggle('done', n < step);
      if (n === step) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
    });
    $('steps').hidden = step === 0;
    $('steps').style.setProperty('--k', String(Math.max(0, step - 1) / (STEPS - 1)));
    $('btnBack').hidden = step === 0;
    // On the first screen the playing card in the middle of the star takes the place of "Avanti".
    $('btnForward').hidden = step === 0 || step === STEPS;
    $('btnStart').hidden = step !== STEPS;
    $('monuments').hidden = step !== 0;
    if (step === STEPS) {
      const label = (selector) => { const on = document.querySelector(selector + ' [aria-pressed="true"] strong'); return on ? on.textContent : ''; };
      const who = Array.from({ length: prefs.count }, (_, i) => prefs.names[i] || t('player', i + 1)).join(', ');
      $('recap').textContent = who + ' · ' + label('#level') + ' · ' + label('#clock');
    }
  }

  // Changes the words on screen in place: same screen, same step, same names typed, no animation started again.
  function setLanguage(code) {
    I18N.apply(code);
    press('#lang button', (button) => button.dataset.lang === I18N.lang);
    document.querySelectorAll('#names input').forEach((input, i) => {
      input.placeholder = t('player', i + 1);
      input.setAttribute('aria-label', t('playerName', i + 1));
    });
    document.querySelectorAll('#legend li').forEach((item, i) => { item.querySelector('small').textContent = catName(CATS[i]); });
    paintTheme();
    const total = CATS.reduce((sum, c) => sum + (QUESTIONS[c.id] || []).length, 0);
    $('total').textContent = t('total', total);
    // A saved game goes on in the language it was started in: the button says so when that is another one.
    const saved = load(KEY.save, null);
    const savedLang = saved ? I18N.valid(saved.lang) || 'it' : I18N.lang;
    $('btnResume').textContent = savedLang === I18N.lang ? t('resume') : t('resumeIn')[savedLang];
    if (screen === 'setup' && step === STEPS) paintSteps();
  }
  // Another step: it slides in from the side it comes from, and the focus goes to its title.
  function goStep(n) {
    clearTimeout(stepTimer);
    n = Math.max(0, Math.min(STEPS, n));
    if (n === step) return;
    keepNames();
    const way = n > step ? 'in-fwd' : 'in-back';
    step = n;
    paintSteps();
    const pane = document.querySelector('#setup .step[data-step="' + n + '"]');
    pane.classList.remove('in-fwd', 'in-back');
    if (!calm.matches) replay(pane, way);
    (pane.querySelector('h2') || $('btnPlay')).focus({ preventScroll: true });
    const top = $('wizard').getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * 0.6) $('wizard').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' });
  }
  const stepLater = (n) => { clearTimeout(stepTimer); stepTimer = setTimeout(() => goStep(n), 450); };

  function renderSetup() {
    stopClock();
    if (screen !== 'setup') { clearTimeout(stepTimer); step = 0; }
    // The start screen is changed in place, never rebuilt: a tap must not restart its animations or move the focus.
    const count = $('count');
    if (!count.children.length) {
      for (let n = 1; n <= 6; n++) {
        const button = el('button', '', String(n));
        button.type = 'button';
        button.onclick = () => { keepNames(); prefs.count = n; renderSetup(); };
        count.appendChild(button);
      }
    }
    press('#count button', (button) => Number(button.textContent) === prefs.count);
    const names = $('names');
    while (names.children.length > prefs.count) names.lastElementChild.remove();
    for (let i = names.children.length; i < prefs.count; i++) {
      const input = el('input');
      input.type = 'text';
      input.maxLength = 14;
      input.autocomplete = 'off';
      input.placeholder = t('player', i + 1);
      input.setAttribute('aria-label', t('playerName', i + 1));
      input.value = prefs.names[i] || '';
      names.appendChild(input);
    }
    press('#level button', (button) => button.dataset.level === prefs.level);
    press('#clock button', (button) => (button.dataset.clock === '1') === prefs.clock);
    $('btnResume').hidden = !load(KEY.save, null);
    $('btnMute').textContent = prefs.mute ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(!prefs.mute));
    const legend = $('legend');
    if (!legend.children.length) legend.replaceChildren(...CATS.map((c) => {
      const item = el('li');
      item.style.setProperty('--c', c.color);
      const text = el('span');
      text.append(el('strong', '', c.place), el('small', '', catName(c)));
      item.append(art(c.art), text);
      return item;
    }));
    setLanguage(prefs.lang);
    paintSteps();
    const back = screen && screen !== 'setup';  // back from a game: the focus would be lost with the screen it was on
    show('setup');
    if (back) { say(''); $('title').focus({ preventScroll: true }); }
  }
  function keepNames() {
    // Names past the current count are kept too, so going from 3 players to 2 and back loses nobody.
    const typed = Array.from(document.querySelectorAll('#names input')).map((input) => input.value.trim());
    prefs.names = typed.concat(prefs.names.slice(typed.length));
  }

  // ---- the map of Merate (js/map.js): the monuments sit in their places and light up once won ----
  const MAP = window.MERATE_MAP;
  // p = the player whose Merate it is; null on the start screen, where the monuments are only shown.
  function flagStage(p) { return p && p.won ? 'won' : p && atFinal(p) ? 'open' : 'wait'; }
  function townMap(p, mode, title) {
    const box = el('div', 'map map-' + mode);
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', t('mapAria'));
    if (title) {
      const head = el('div', 'maphead');
      head.append(el('strong', '', title), el('small', '', p.won ? t('arrived') : t('monumentsOf', owned(p))));
      box.append(head);
    }
    const stage = el('div', 'stage');
    stage.innerHTML = MAP.GROUND; // a fixed drawing from js/map.js, never text typed by a player
    const at = (spot, node) => { node.style.left = (spot[0] / MAP.W * 100) + '%'; node.style.top = (spot[1] / MAP.H * 100) + '%'; };
    CATS.forEach((c, k) => {
      const got = p ? points(p, c.id) : 0;
      const mark = el('button', 'mark' + (!p ? ' preview' : got >= NEED ? ' got' : got ? ' some' : ''));
      mark.type = 'button';
      mark.dataset.cat = c.id;
      mark.style.setProperty('--c', c.color);
      mark.style.setProperty('--k', k);
      at(MAP.SPOTS[c.art], mark);
      const disc = el('span', 'disc');
      disc.append(art(c.art));
      mark.append(el('span', 'beam'), disc);
      if (p) {
        const pips = el('span', 'pips');
        for (let i = 0; i < NEED; i++) pips.appendChild(el('i', i < got ? 'on' : ''));
        mark.append(pips);
      }
      stage.appendChild(mark);
    });
    const flag = el('button', 'mark flag ' + flagStage(p));
    flag.type = 'button';
    flag.append(el('span', 'beam'), el('span', 'disc', '🏁'));
    at(MAP.SPOTS.flag, flag);
    stage.appendChild(flag);
    const info = el('p', 'mapinfo');  // not a live region: a screen reader already reads the monument's own label
    box.append(stage, info);
    box.player = p;
    box.mode = mode;
    // Tapping or focusing a monument writes its name, category and progress under the map.
    const tell = (e) => {
      const mark = e.target.closest('.mark');
      if (!mark) return;
      stage.querySelectorAll('.mark.sel').forEach((one) => one.classList.remove('sel'));
      mark.classList.add('sel');
      info.textContent = mark.getAttribute('aria-label');
      info.classList.add('on');
    };
    stage.addEventListener('click', tell);
    stage.addEventListener('focusin', tell);
    labelMap(box);
    return box;
  }
  // The words of a map, in the language on screen: changed in place, the map is not drawn again.
  function labelMap(box) {
    const p = box.player;
    box.setAttribute('aria-label', t('mapAria'));
    box.querySelectorAll('.ground [data-i18n]').forEach((node) => { node.textContent = t(node.dataset.i18n); });
    box.querySelectorAll('.mark[data-cat]').forEach((mark) => {
      const c = cat(mark.dataset.cat);
      const label = p ? t('markLabel', c.place, catName(c), points(p, c.id), NEED) : t('markPreview', c.place, catName(c));
      mark.setAttribute('aria-label', label);
      mark.title = label;
    });
    const flag = box.querySelector('.mark.flag');
    flag.setAttribute('aria-label', t('flagLabel', flagStage(p)));
    flag.title = flag.getAttribute('aria-label');
    const info = box.querySelector('.mapinfo');
    const sel = box.querySelector('.mark.sel');
    info.textContent = sel ? sel.getAttribute('aria-label')
      : t(box.mode === 'setup' ? 'mapHintSetup' : box.mode === 'win' ? 'mapHintWin' : 'mapHint');
  }
  // A monument just won: a beam of light and rings on its place on the map, then a burst of stars. Only once.
  function lightUp(box, id, won) {
    const mark = box.querySelector('.mark[data-cat="' + id + '"]');
    if (!mark) return;
    if (!won) { const pip = mark.querySelectorAll('.pips i.on'); if (pip.length) pip[pip.length - 1].classList.add('pop'); return; }
    if (calm.matches) return;
    mark.classList.add('new');
    setTimeout(() => {
      const c = cat(id);
      beep(SOUND.stamp);
      burst(mark.querySelector('.disc'), [c.color, '#ffd54f', '#ffffff'], 22);
    }, 650);
  }

  function startGame() {
    keepNames();
    store(KEY.prefs, prefs);
    state = {
      lang: I18N.lang,
      level: prefs.level,
      clock: prefs.clock,
      turn: 0,
      streak: 0,
      offer: null,
      players: Array.from({ length: prefs.count }, (_, i) => ({
        name: prefs.names[i] || t('player', i + 1), points: {}, free: false, asked: 0, right: 0, won: false,
      })),
    };
    shownTurn = null;
    save();
    renderTable();
  }
  const save = () => store(KEY.save, state);
  const solo = () => state.players.length === 1;
  const player = () => state.players[state.turn];
  const points = (p, id) => p.points[id] || 0;
  const owns = (p, id) => points(p, id) >= NEED;
  const owned = (p) => CATS.filter((c) => owns(p, c.id)).length;
  const atFinal = (p) => owned(p) === CATS.length;

  // The route of one player: six monuments, three steps each, then the finish.
  // animate = this player just moved forward: the new star pops in.
  function route(p, isNow, animate) {
    const box = el('div', 'player' + (isNow ? ' now' : ''));
    const who = el('div', 'who');
    who.append(el('span', '', p.name), el('small', '', p.won ? t('arrived') : t('monumentsOf', owned(p))));
    const path = el('div', 'route');
    CATS.forEach((c) => {
      const got = points(p, c.id);
      const stop = el('div', 'stop' + (got >= NEED ? ' got' : '') + (animate && fresh === c.id && got >= NEED ? ' new' : ''));
      stop.style.setProperty('--c', c.color);
      const label = t('stopLabel', c.place, got, NEED);
      stop.title = label;
      stop.setAttribute('role', 'img');
      stop.setAttribute('aria-label', label);
      const pips = el('span', 'pips');
      for (let i = 0; i < NEED; i++) pips.appendChild(el('i', (i < got ? 'on' : '') + (animate && fresh === c.id && i === got - 1 ? ' pop' : '')));
      stop.append(art(c.art), pips);
      path.appendChild(stop);
    });
    const end = el('div', 'stop end' + (p.won ? ' got' : atFinal(p) ? ' ready' : ''), '🏁');
    end.title = t('finalQuestion');
    path.appendChild(end);
    box.append(who, path);
    return box;
  }

  function renderTable() {
    stopClock();
    const p = player();
    let line = solo() ? t('asked', p.asked) : t('turnOf', p.name);
    if (!solo() && state.streak) line += t('streak', state.streak + 1, MAX_STREAK);
    if (atFinal(p)) { const all = t('allWon'); line = solo() ? all.charAt(0).toUpperCase() + all.slice(1) : p.name + ': ' + all; }
    $('turnLine').textContent = line;
    // The map shows the current player's Merate; below it, only that player's route (the others' come back on their turn).
    const map = townMap(p, 'table', solo() ? t('mapYours') : t('mapOf', p.name));
    $('mapCard').replaceChildren(map);
    $('board').replaceChildren(route(p, true, freshWho === state.turn));
    renderOffer();
    show('table');
    // The focus goes where the player acts next, and the turn is said aloud.
    ($('btnDraw').hidden ? $('choice').querySelector('button') : $('btnDraw')).focus({ preventScroll: true });
    say(atFinal(p) ? endDot(line) : t('sayTable', endDot(line), owned(p)));
    if (fresh && freshWho === state.turn) lightUp(map, fresh, owns(p, fresh));
    fresh = null;
    freshWho = null;
    if (atFinal(p)) {
      if (shownTurn !== 'final' + state.turn) banner(t('finalQuestionBang'), solo() ? '' : p.name, '#ffd54f');
      shownTurn = 'final' + state.turn;
    } else if (!solo() && shownTurn !== state.turn) {
      banner(t('turnOf', p.name), t('turnBanner', state.players.length, owned(p)));
      shownTurn = state.turn;
    }
  }

  // The draw: one card is always a monument the player still needs, the other is any other one.
  function draw() {
    const p = player();
    if (atFinal(p)) return ask(pick(CATS).id, true);
    if (p.free) {
      state.offer = CATS.map((c) => c.id);
    } else {
      const missing = CATS.filter((c) => !owns(p, c.id)).map((c) => c.id);
      const first = pick(missing);
      const second = pick(CATS.filter((c) => c.id !== first).map((c) => c.id));
      state.offer = shuffle([first, second]);
    }
    save();
    dealing = !calm.matches;
    renderOffer();
    say(p.free ? t('sayFree') : t('sayCards', cat(state.offer[0]).place, cat(state.offer[1]).place));
  }
  function renderOffer() {
    const p = player();
    const choice = $('choice');
    choice.replaceChildren();
    const waiting = !state.offer;
    $('btnDraw').hidden = !waiting;
    $('btnDraw').textContent = atFinal(p) ? t('drawFinal') : p.free ? t('drawFree') : t('drawTwo');
    if (waiting) return;
    // When just drawn, each card spins like a slot machine through the six monuments and stops on its own.
    state.offer.forEach((id, index) => {
      const c = cat(id);
      const button = el('button', 'card');
      button.type = 'button';
      button.style.setProperty('--c', c.color);
      button.style.setProperty('--i', index);
      const got = points(p, id);
      const pips = el('span', 'pips');
      for (let i = 0; i < NEED; i++) pips.appendChild(el('i', i < got ? 'on' : ''));
      const front = el('span', 'front');
      front.append(art(c.art), el('span', 'place', c.place), el('small', '', catName(c)), pips,
        el('small', '', got >= NEED ? t('alreadyWon') : t('pointsOf', got, NEED)));
      button.append(front);
      // Read aloud with pauses between the three lines of the card.
      button.setAttribute('aria-label', c.place + ', ' + catName(c) + ', ' + (got >= NEED ? t('alreadyWon') : t('pointsOf', got, NEED)));
      button.onclick = () => pickCard(button, id);
      choice.appendChild(button);
      if (dealing) spin(button, index, c);
    });
    if (!dealing) choice.querySelector('button').focus();
    dealing = false;
  }
  function spin(button, index, c) {
    button.classList.add('spin');
    button.disabled = true;
    const reel = el('span', 'reel');
    reel.setAttribute('aria-hidden', 'true');
    button.appendChild(reel);
    let k = Math.floor(Math.random() * CATS.length);
    let step = 0;
    const stopAt = 12 + index * 6;
    const roll = () => {
      const one = CATS[k++ % CATS.length];
      reel.style.setProperty('--c', one.color);
      reel.replaceChildren(art(one.art));
      replay(reel, 'roll');
      if (++step < stopAt) { beep([[300 + step * 25, 0, 0.03]]); setTimeout(roll, 45 + step * step * 1.1); return; }
      reel.remove();
      button.classList.remove('spin');
      button.classList.add('land');
      button.disabled = false;
      beep([[880, 0, 0.08], [1320, 0.06, 0.12]]);
      burst(button, [c.color, '#ffd54f', '#ffffff'], 14);
      if (index === 0) button.focus();
    };
    roll();
  }

  // The chosen card jumps up, the other one falls away, then the question.
  async function pickCard(button, id) {
    if (document.body.classList.contains('busy')) return;
    document.body.classList.add('busy');
    document.querySelectorAll('#choice .card').forEach((one) => one.classList.add(one === button ? 'chosen' : 'gone'));
    await wait(420);
    document.body.classList.remove('busy');
    ask(id, false);
  }

  // ---- questions ----
  function nextQuestion(catId, hardest) {
    const all = QUESTIONS[catId] || [];
    if (!all.length) return null;
    const fits = (q) => (hardest ? q.d === 3 : state.level === 'tutte' || (state.level === 'facile' ? q.d <= 2 : q.d >= 2));
    let pool = all.map((q, index) => ({ q, index })).filter((item) => fits(item.q));
    if (!pool.length) pool = all.map((q, index) => ({ q, index }));
    const used = load(KEY.used, {});
    let seen = used[catId] || [];
    let unseen = pool.filter((item) => !seen.includes(item.index));
    if (!unseen.length) { seen = seen.filter((index) => !pool.some((item) => item.index === index)); unseen = pool; }
    const chosen = pick(unseen);
    used[catId] = seen.concat(chosen.index);
    store(KEY.used, used);
    return chosen.q;
  }

  function ask(catId, isFinal) {
    const c = cat(catId);
    // The final question is a hard one, unless the players chose the easy questions.
    const q = nextQuestion(catId, isFinal && state.level !== 'facile');
    if (!q) { $('turnLine').textContent = t('notReady', catName(c)); say(t('notReady', catName(c))); return; }
    const p = player();
    if (p.free) p.free = false;
    state.offer = null;
    save();
    current = { catId, q, isFinal, answered: false };
    const shown = inLang(q);
    const chip = $('qCat');
    chip.replaceChildren(art(c.art), el('span', '', (isFinal ? t('chipFinal') : '') + c.place + ' · ' + catName(c)));
    chip.style.setProperty('--c', c.color);
    $('question').style.setProperty('--c', c.color);
    // Before the question, for a screen reader only: which monument it is about and how long there is to answer.
    const intro = (isFinal ? t('chipFinal') : '') + c.place + ', ' + catName(c) + '. ' + (state.clock ? t('sayClock', SECONDS) + ' ' : '');
    $('qText').replaceChildren(el('span', 'sr', intro), shown.q);
    $('qResult').hidden = true;
    say('');
    const options = $('qOptions');
    options.setAttribute('aria-label', t('answers', shown.o.length));
    options.replaceChildren();
    shuffle(shown.o.map((text, index) => ({ text, correct: index === 0 }))).forEach((option) => {
      const button = el('button', '', option.text);
      button.type = 'button';
      button.dataset.correct = option.correct ? '1' : '';
      button.style.setProperty('--i', options.children.length);
      button.onclick = () => answer(button);
      options.appendChild(button);
    });
    show('question');
    $('qText').setAttribute('tabindex', '-1');
    $('qText').focus();
    startClock();
  }

  function startClock() {
    stopClock();
    const bar = $('qClock');
    bar.hidden = !state.clock;
    if (!state.clock) return;
    const end = Date.now() + SECONDS * 1000;
    let lastSecond = SECONDS;
    const tick = () => {
      const left = Math.max(0, end - Date.now());
      const second = Math.ceil(left / 1000);
      bar.style.setProperty('--p', (left / (SECONDS * 10)) + '%');
      $('qSeconds').textContent = String(second);
      if (second !== lastSecond && second <= 5 && second > 0) { beep(SOUND.tick); replay(bar, 'beat'); }
      lastSecond = second;
      bar.classList.toggle('late', left < 5000);
      bar.setAttribute('aria-valuenow', String(Math.ceil(left / 1000)));
      if (!left) answer(null);
    };
    tick();
    ticking = setInterval(tick, 100);
  }
  function stopClock() { clearInterval(ticking); ticking = null; }

  // button = the option chosen, or null when the time ran out.
  function answer(button) {
    if (!current || current.answered) return;
    current.answered = true;
    stopClock();
    const ok = !!button && button.dataset.correct === '1';
    document.querySelectorAll('#qOptions button').forEach((one) => {
      one.disabled = true;
      if (one.dataset.correct === '1') one.classList.add('right');
    });
    if (button && !ok) button.classList.add('wrong');
    // Right and wrong are told by a sign too, not by colour alone.
    const rightOne = document.querySelector('#qOptions button.right');
    const rightText = rightOne ? rightOne.textContent : '';
    if (rightOne) rightOne.append(el('span', 'sign', ' ✓'));
    if (button && !ok) button.append(el('span', 'sign', ' ✗'));

    const p = player();
    const c = cat(current.catId);
    p.asked++;
    let verdict = button ? t('wrong') : t('timeUp');
    let pass = !ok;
    if (ok) {
      p.right++;
      state.streak++;
      if (current.isFinal) {
        p.won = true;
        verdict = t('rightWin');
      } else if (owns(p, c.id)) {
        p.free = true;
        verdict = t('rightFree');
      } else {
        p.points[c.id] = points(p, c.id) + 1;
        fresh = c.id;
        freshWho = state.turn;
        verdict = owns(p, c.id)
          ? t('rightConquered', c.place)
          : t('rightPoint', c.place, points(p, c.id), NEED);
        if (atFinal(p)) verdict += t('nowFinal');
      }
      if (!solo() && state.streak >= MAX_STREAK) pass = true;
    } else if (current.isFinal) {
      verdict += t('finalNextTurn');
    }
    beep(p.won ? SOUND.win : ok ? SOUND.right : SOUND.wrong);
    if (ok) {
      burst(button, [c.color, '#ffd54f', '#ffffff', '#7fd8ff'], p.won ? 60 : 30);
      replay(button, 'yes');
    } else {
      replay($('question'), 'shake');
      flash();
    }
    if (ok && !current.isFinal && fresh === c.id && owns(p, c.id)) {
      stamp(c);
    }

    $('qVerdict').textContent = verdict;
    $('qVerdict').className = 'verdict ' + (ok ? 'ok' : 'ko');
    $('qExplain').textContent = inLang(current.q).e || current.q.e || '';
    $('btnNext').textContent = p.won ? t('seeRoute') : t('next');
    $('qResult').hidden = false;
    $('btnNext').focus();
    // Said aloud: how it went, the right answer when it was missed, and the explanation.
    say([verdict, ok ? '' : t('rightWas', rightText.replace(/[.]$/, '')), $('qExplain').textContent].filter(Boolean).join(' '));
    // The save already moves on, so a closed tab never lets the same question be answered twice.
    if (!p.won && pass && !solo()) { state.turn = (state.turn + 1) % state.players.length; state.streak = 0; }
    if (solo()) state.streak = 0;
    save();
  }

  function next() {
    if (state.players.some((p) => p.won)) return renderWin();
    renderTable();
  }

  function renderWin() {
    stopClock();
    const winner = state.players.find((p) => p.won);
    $('winTitle').textContent = solo() ? t('soloWin') : t('winner', winner.name);
    let line = t('winLine', winner.asked);
    if (solo()) {
      const best = load(KEY.best, {});
      const before = best[state.level];
      if (!before || winner.asked < before) { best[state.level] = winner.asked; store(KEY.best, best); line += t('newRecord'); }
      else line += t('yourRecord', before);
    }
    $('winLine').textContent = line;
    const ranked = state.players.slice().sort((a, b) => (b.won - a.won) || owned(b) - owned(a) || b.right - a.right);
    $('winMap').replaceChildren(townMap(winner, 'win', solo() ? t('mapYours') : t('mapOf', winner.name)));
    $('winBoard').replaceChildren(...ranked.map((p) => route(p, p === winner)));
    try { localStorage.removeItem(KEY.save); } catch { /* nothing to clear */ }
    state = null;
    show('win');
    $('winTitle').focus({ preventScroll: true });
    say(line);
    fireworks(['#ffd54f', '#ff8fb1', '#7fd8ff', '#9dffb0', '#c9a7ff', '#ffffff'], 9);
    rain(['#ffd54f', '#ffffff'], 60);
  }

  // ---- buttons ----
  $('btnStart').onclick = startGame;
  $('btnResume').onclick = () => {
    state = load(KEY.save, null);
    if (!state) return renderSetup();
    // A saved game goes on in the language it was started in (Italian for games saved before there was a choice).
    state.lang = I18N.valid(state.lang) || 'it';
    I18N.apply(state.lang);
    if (state.players.some((p) => p.won)) return renderWin(); // closed right after the final answer
    shownTurn = null;
    renderTable();
  };
  $('btnDraw').onclick = draw;
  $('btnNext').onclick = next;
  $('btnAgain').onclick = renderSetup;
  $('btnQuit').onclick = () => { if (confirm(t('quitConfirm'))) renderSetup(); };
  $('btnTheme').onclick = () => {
    prefs.theme = THEMES[(THEMES.indexOf(prefs.theme) + 1) % THEMES.length];
    store(KEY.prefs, prefs);
    paintTheme();
  };
  $('btnMute').onclick = () => { prefs.mute = !prefs.mute; store(KEY.prefs, prefs); $('btnMute').textContent = prefs.mute ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(!prefs.mute)); };
  document.querySelectorAll('#level button').forEach((button) => {
    button.onclick = () => { keepNames(); prefs.level = button.dataset.level; renderSetup(); stepLater(3); };
  });
  document.querySelectorAll('#clock button').forEach((button) => {
    button.onclick = () => { keepNames(); prefs.clock = button.dataset.clock === '1'; renderSetup(); replay($('btnStart'), 'nudge'); };
  });
  // The language buttons: the words change at once, in place; the choice is kept for next time.
  document.querySelectorAll('#lang button').forEach((button) => {
    button.onclick = () => {
      if (button.dataset.lang === I18N.lang) return;
      keepNames();
      prefs.lang = button.dataset.lang;
      store(KEY.prefs, prefs);
      setLanguage(prefs.lang);
    };
  });
  document.querySelectorAll('#setup [data-icon]').forEach((spot) => spot.replaceChildren(art(spot.dataset.icon, ICONS)));
  document.querySelectorAll('#steps button').forEach((button) => { button.onclick = () => goStep(Number(button.dataset.step)); });
  $('btnBack').onclick = () => goStep(step - 1);
  $('btnForward').onclick = () => goStep(step + 1);
  $('btnPlay').onclick = () => goStep(1);
  // Enter in a name goes to the next name, then to the next step.
  $('names').addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
    e.preventDefault();
    const after = e.target.nextElementSibling;
    if (after) after.focus(); else goStep(2);
  });

  renderSetup();
})();
