// Piccolo Pompiere: a side-view jumping game. Put out every fire with the hose.
// Everything is drawn in code on one canvas; nothing is loaded from or sent to the internet.
(function () {
  'use strict';
  const Art = window.PompiereArt, Snd = window.PompiereAudio, LEVELS = window.PompiereLevels;
  const $ = (id) => document.getElementById(id);
  const S = 40, GRAVITY = 1800, JUMP = 700, RUN = 235, STEP = 1 / 60;
  const HOSE_SPEED = 640, HOSE_GRAVITY = 420, AIM_UP = -1.35, AIM_DOWN = 1.2;
  const POWER_TIME = 7, BADGES_FOR_SUIT = 5, SPLASH = 125;

  const TEXTS = {
    it: {
      title: 'Piccolo Pompiere', intro: 'I maiali sputano fuoco dappertutto. Prendi la pompa e spegni tutti i fuochi!',
      keys: 'Frecce ◀ ▶: cammina · Frecce ▲ ▼: alza e abbassa lo spruzzo · X: acqua · C: salta · V: bomba d’acqua · P: pausa · M: audio. Con il controller: X acqua, Y salta, B bomba d’acqua, levetta o croce per muoverti e mirare, Start per la pausa. Per salvare qualcuno: toccalo e portalo alla tenda verde. Scale: ▲ ▼.',
      mNames: ['Caserma', 'Palazzo', 'Autopompa', 'Elicottero', 'Neve'], mTips: ['Scendi dal palo, rompi la porta con l’ascia (X) e salva tutti!', 'Tieni premuto ▲ vicino all’autopompa per alzare la scala. Salva chi è nel palazzo!', 'Guida con ◀ ▶ e accendi la sirena con V: le auto si spostano! In fondo, vicino al palazzo, C alza il cestello.', 'Vola con le frecce, X versa l’acqua. Riempi il secchio sopra il lago e fai salire le persone.', 'Il gatto delle nevi sale i gradini e spazza la neve. Carica gli sciatori e portali alla tenda!'],
      saved: 'In salvo! {n} su {m}', folkLeft: 'Persone e animali salvati: {n} su {m}', carry: 'Preso! Portalo alla tenda verde, segui la freccia.', dry: 'Acqua finita! Cerca l’idrante rosso.', dryHeli: 'Secchio vuoto! Abbassati sul lago per riempirlo.', aboard: 'A bordo! Ora alla tenda verde.', inBasket: 'Nel cestello! Ora scendi fino a terra.', basket: 'Cestello: muovilo con le frecce, X acqua, C per tornare a guidare.', dogJoins: 'Il cane pompiere viene con te: trova chi è nascosto!', found: 'Il cane ha trovato qualcuno!', loseFolk: 'C’era ancora qualcuno da salvare. Riprova, ce la fai!',
      hints: { sheet: 'Spingi il telo sotto la finestra: chi è in alto salterà giù!', truck: 'Vicino all’autopompa tieni premuto ▲ per alzare la scala.', ladder: 'Con ▲ e ▼ sali e scendi dalla scala.', dog: 'Tocca il cane pompiere: verrà con te!', smoke: 'Quanto fumo! Prendi la maschera o spegni i fuochi.', hydrant: 'Fermati vicino all’idrante per riempire l’acqua.', door: 'Porta chiusa: premi X per usare l’ascia!', pole: 'Buttati nel buco: scendi dal palo!', siren: 'Un’auto davanti: accendi la sirena con V!', park: 'Sei arrivato: premi C per alzare il cestello!', rope: 'Resta sopra la persona: sale con la corda!', lake: 'Poca acqua: abbassati sul lago per riempire il secchio.' },
      names: ['Fattoria', 'Paese', 'Laboratorio', 'Porto', 'Miniera', 'Vulcano', 'Cimitero'],
      tips: [
        'Alza e abbassa lo spruzzo con ▲ e ▼ per bagnare i fuochi in alto e in basso. Bagna anche i maiali!',
        'Attento ai fuochi volanti: mira in alto! Rompi le casse con l’acqua o con il casco: in quelle rosse c’è un distintivo.',
        'Questi fuochi ti vedono! Quando gli occhi diventano rossi, spegnili in fretta o nasconditi: sparano il laser.',
        'I fuochi con le pinne nuotano e l’acqua del porto non li spegne. Serve la tua pompa!',
        'La pentola a pressione fischia e poi scoppia: raffreddala! Il fantasma di fumo odia l’acqua e scappa da un’altra parte.',
        'Non toccare la lava: bagnala e diventa roccia! In fondo ti aspetta il Re Maiale.',
        'È notte al cimitero… Gli zombi in pigiama portano in testa i fuochi fatui azzurri: spegnili tutti, poi tocca al Re Zombi!',
      ],
      easy: 'Difficoltà: facile', normal: 'Difficoltà: normale', soundOn: 'Audio: sì', soundOff: 'Audio: no', lang: 'English', players: 'Giocatori: {n}', keysTwo: 'Giocatore 1, tasti: frecce ◀ ▶ cammina, ▲ ▼ mira, X acqua, C salta, V bomba d’acqua. Giocatore 2 (casco blu), controller: levetta, X, Y, B. Se uno finisce i cuori, l’altro lo bagna e lo rialza! Per salvare qualcuno: toccalo e portalo alla tenda verde. Scale: ▲ ▼.', noPad: 'Giocatore 2: collega il controller e premi un tasto per entrare!', joined: 'È arrivato il giocatore 2, con il casco blu!', fallen: 'Giocatore {n} a terra: bagnalo con l’acqua per rialzarlo!', back: 'Giocatore {n} è di nuovo in piedi!', player: 'Giocatore {n}',
      paused: 'Pausa', resume: 'Continua', retry: 'Ricomincia', exit: 'Esci', toMenu: 'Livelli', next: 'Prossimo livello', again: 'Riprova',
      win: 'Tutto spento!', winText: 'Bravissimo pompiere, qui non brucia più niente.', champion: 'Hai salvato tutti!', championText: 'Il Re Zombi è pulito e può tornare a dormire. Sei il campione dei pompieri!',
      lose: 'Che scottatura!', loseText: 'Mancavano {n} fuochi. Riprova, ce la fai!', loseOne: 'Mancava un solo fuoco. Riprova, ce la fai!',
      power: 'Sirena! Corri contro i fuochi!', balloon: 'Bombe d’acqua! Lanciale con V (B sul controller): bagnano tutto intorno.', balloons: 'Bombe d’acqua: {n}', armor: 'Tuta d’argento! Ti protegge da due colpi.', badges: 'Distintivi: {n} su 5', shield: 'Tuta d’argento: {n} colpi', left: 'Fuochi rimasti: {n}', hearts: 'Cuori: {n}', stars: 'Stelle: {n} su 3', king: 'Re Maiale', zombieKing: 'Re Zombi',
      canvas: 'Gioco del piccolo pompiere, da guardare. Fuochi rimasti e risultati sono letti a parte.',
      bLeft: 'Sinistra', bRight: 'Destra', bJump: 'Salta', bSpray: 'Acqua', bUp: 'Alza lo spruzzo', bDown: 'Abbassa lo spruzzo', bPause: 'Pausa', bBomb: 'Lancia una bomba d’acqua',
    },
    en: {
      title: 'Little Firefighter', intro: 'The pigs are spitting fire everywhere. Grab the hose and put out every fire!',
      keys: 'Arrows ◀ ▶: walk · Arrows ▲ ▼: raise and lower the hose · X: water · C: jump · V: water bomb · P: pause · M: sound. With a controller: X water, Y jump, B water bomb, stick or D-pad to move and aim, Start to pause. To save someone: touch them and carry them to the green tent. Ladders: ▲ ▼.',
      mNames: ['Fire station', 'Tower block', 'Fire engine', 'Helicopter', 'Snow'], mTips: ['Slide down the pole, break the door with the axe (X) and save everyone!', 'Hold ▲ next to the fire engine to raise the ladder. Save the people in the building!', 'Drive with ◀ ▶ and switch the siren on with V: the cars move aside! At the end, by the building, C raises the basket.', 'Fly with the arrows, X drops the water. Fill the bucket over the lake and take people on board.', 'The snowcat climbs the steps and clears the snow. Pick up the skiers and take them to the tent!'],
      saved: 'Safe! {n} out of {m}', folkLeft: 'People and animals saved: {n} out of {m}', carry: 'Got them! Take them to the green tent, follow the arrow.', dry: 'Out of water! Look for the red hydrant.', dryHeli: 'Empty bucket! Go down to the lake to fill it.', aboard: 'On board! Now to the green tent.', inBasket: 'In the basket! Now go down to the ground.', basket: 'Basket: move it with the arrows, X water, C to drive again.', dogJoins: 'The fire dog is coming with you: it finds hidden people!', found: 'The dog has found someone!', loseFolk: 'Someone still needed saving. Try again, you can do it!',
      hints: { sheet: 'Push the sheet under the window: the person up there will jump!', truck: 'Next to the fire engine, hold ▲ to raise the ladder.', ladder: 'Use ▲ and ▼ to climb the ladder.', dog: 'Touch the fire dog: it will come with you!', smoke: 'So much smoke! Take the mask or put out the fires.', hydrant: 'Stand next to the hydrant to fill up with water.', door: 'Closed door: press X to use the axe!', pole: 'Drop into the hole: slide down the pole!', siren: 'A car ahead: switch the siren on with V!', park: 'You are there: press C to raise the basket!', rope: 'Stay above the person: they climb the rope!', lake: 'Low on water: go down to the lake to fill the bucket.' },
      names: ['Farm', 'Village', 'Laboratory', 'Harbour', 'Mine', 'Volcano', 'Graveyard'],
      tips: [
        'Raise and lower the hose with ▲ and ▼ to reach high and low fires. Soak the pigs too!',
        'Watch out for flying fires: aim high! Break the crates with water or your helmet: the red ones hold a badge.',
        'These fires can see you! When their eyes turn red, put them out fast or hide: they shoot lasers.',
        'Fires with fins can swim, and harbour water does not put them out. You need your hose!',
        'The pressure cooker whistles, then it bursts: cool it down! The smoke ghost hates water and runs off somewhere else.',
        'Do not touch the lava: soak it and it turns to rock! The Pig King is waiting at the end.',
        'Night in the graveyard… Zombies in pyjamas carry blue ghost fires on their heads: put them all out, then face the Zombie King!',
      ],
      easy: 'Difficulty: easy', normal: 'Difficulty: normal', soundOn: 'Sound: on', soundOff: 'Sound: off', lang: 'Italiano', players: 'Players: {n}', keysTwo: 'Player 1, keyboard: arrows ◀ ▶ walk, ▲ ▼ aim, X water, C jump, V water bomb. Player 2 (blue helmet), controller: stick, X, Y, B. If one runs out of hearts, the other sprays water to get them back up! To save someone: touch them and carry them to the green tent. Ladders: ▲ ▼.', noPad: 'Player 2: connect the controller and press a button to join!', joined: 'Player 2 is here, with the blue helmet!', fallen: 'Player {n} is down: spray them with water to help them up!', back: 'Player {n} is back up!', player: 'Player {n}',
      paused: 'Paused', resume: 'Continue', retry: 'Start again', exit: 'Quit', toMenu: 'Levels', next: 'Next level', again: 'Try again',
      win: 'All out!', winText: 'Great work, firefighter: nothing is burning here any more.', champion: 'You saved everyone!', championText: 'The Zombie King is clean and can go back to sleep. You are the firefighting champion!',
      lose: 'Ouch, too hot!', loseText: 'There were {n} fires left. Try again, you can do it!', loseOne: 'There was only one fire left. Try again, you can do it!',
      power: 'Siren! Run into the fires!', balloon: 'Water bombs! Throw them with V (B on the controller): they soak everything around.', balloons: 'Water bombs: {n}', armor: 'Silver suit! It protects you from two hits.', badges: 'Badges: {n} out of 5', shield: 'Silver suit: {n} hits', left: 'Fires left: {n}', hearts: 'Hearts: {n}', stars: 'Stars: {n} out of 3', king: 'Pig King', zombieKing: 'Zombie King',
      canvas: 'Little Firefighter game, to be watched. Fires left and results are read out separately.',
      bLeft: 'Left', bRight: 'Right', bJump: 'Jump', bSpray: 'Water', bUp: 'Raise the hose', bDown: 'Lower the hose', bPause: 'Pause', bBomb: 'Throw a water bomb',
    },
  };

  // counts: must be put out to win. w/h: body size in pixels.
  const KINDS = {
    puddle: { w: 40, h: 26, hp: 12, counts: true, fire: true },
    fly: { w: 62, h: 76, hp: 54, counts: true, fire: true },
    eye: { w: 40, h: 52, hp: 32, counts: true, fire: true },
    fin: { w: 42, h: 34, hp: 22, counts: true, fire: true },
    wisp: { w: 34, h: 42, hp: 18, counts: true, fire: true },
    blaze: { w: 54, h: 112, hp: 40, counts: true, stays: true }, // a tree on fire: saved, it stays green
    hut: { w: 96, h: 92, hp: 70, counts: true, stays: true },
    ball: { w: 42, h: 42, hp: 14, hurts: true },
    pig: { w: 42, h: 38, hp: 34, counts: true },
    king: { w: 92, h: 84, hp: 460, counts: true, hurts: true },
    zombie: { w: 28, h: 64, hp: 30, hurts: true },
    pot: { w: 34, h: 44, hp: 20 },
    slime: { w: 42, h: 38, hp: 18, hurts: true },
    match: { w: 28, h: 62, hp: 22, hurts: true },
    spider: { w: 46, h: 28, hp: 14, hurts: true },
    haze: { w: 26, h: 88, hp: 34, hurts: true },
  };

  const counts = (e) => KINDS[e.kind].counts || e.ghost; // graveyard zombies carry a fire, so they count too
  const night = () => LEVELS[index].id === 'graveyard';
  const fireBits = () => (night() ? ['#4fd0ff', '#d6fff4'] : ['#ff9320', '#ffe25a']);
  const BITS = { zombie: ['#b9b3d6', '#c96f4a'], pot: ['#c3ccd8', '#d62839'], slime: ['#e8401c', '#ff9320'], match: ['#e9c98f', '#c5283d'], spider: ['#4a4450', '#ff9320'], haze: ['#a8a3ad', '#f4f1ea'], ball: ['#ffffff', '#cfe4f2'] };
  const ITEMS = { siren: 34, balloon: 34, heart: 34, badge: 28, kit: 40, mask: 30 }, PETS = { cow: { w: 48, h: 42 }, sheep: { w: 42, h: 38 } };

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // --- saved progress (this device only) ----------------------------------------
  const SAVE_KEY = 'piccolo-pompiere';
  const save = { stars: LEVELS.map(() => 0), easy: true, two: false, lang: (navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en' };
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && Array.isArray(s.stars)) { save.stars = LEVELS.map((_, i) => clamp(Math.floor(Number(s.stars[i])) || 0, 0, 3)); save.easy = s.easy !== false; save.two = s.two === true; if (TEXTS[s.lang]) save.lang = s.lang; }
  } catch (e) { /* no saved game */ }
  const store = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* storage blocked */ } };

  const rnd = (a, b) => a + Math.random() * (b - a);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let T = TEXTS[save.lang];

  // --- game state ------------------------------------------------------------------
  const cv = $('game'), ctx = cv.getContext('2d');
  let view = { w: 960, h: 520, k: 1, bottom: 0 };
  let mode = 'menu', index = 0, level = LEVELS[0].make(), world = { w: level.cols * S, h: level.rows * S };
  // heroes: one or two firefighters. hero: the one being moved, or the one a monster is after.
  let hero, heroes = [], team = { badges: 0, bombs: 0 }, foes = [], drops = [], globs = [], items = [], bits = [], balloons = [], pets = [], cam = 0, clock = 0, shake = 0, freeze = 0, ending = 0, toastTime = 0, remaining = 0;
  const newKeys = () => ({ left: false, right: false, up: false, down: false, jump: false, spray: false, bomb: false });
  const keys = newKeys(), keys2 = newKeys(); // player 1 and player 2
  const letGo = () => { for (const k in keys) keys[k] = keys2[k] = false; };
  const standing = () => heroes.filter((h) => !h.down && !h.rider); // a rider is safe on the vehicle of player 1
  // Runs fn for each firefighter on their feet, with hero pointing at that one.
  function eachHero(fn) { const was = hero; for (const h of standing()) { hero = h; fn(h); } hero = was; }

  const tile = (x, y) => {
    const c = Math.floor(x / S), r = Math.floor(y / S);
    if (c < 0 || c >= level.cols) return '#';
    return r < 0 ? '.' : r >= level.rows ? '#' : level.grid[r][c];
  };
  const overlap = (a, b, pad) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 - (pad || 0) && a.y - a.h < b.y - (pad || 0) && b.y - b.h < a.y - (pad || 0);

  function clearLine(x0, y0, x1, y1) {
    const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 10);
    for (let i = 1; i < n; i++) if (tile(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n) === '#') return false;
    return true;
  }

  // Moves a body through the tiles, one axis at a time.
  function move(e, dt) {
    e.wall = false;
    e.x += e.vx * dt;
    const side = Math.sign(e.vx);
    if (side) {
      const edge = e.x + side * e.w / 2;
      for (let y = e.y - 2; y > e.y - e.h; y -= 18) {
        if (tile(edge, y) === '#') { e.x = side > 0 ? Math.floor(edge / S) * S - e.w / 2 - 0.01 : (Math.floor(edge / S) + 1) * S + e.w / 2 + 0.01; e.wall = true; break; }
      }
    }
    const before = e.y;
    e.y += e.vy * dt;
    e.ground = false;
    for (const x of [e.x - e.w / 2 + 3, e.x, e.x + e.w / 2 - 3]) {
      if (e.vy >= 0) {
        const k = tile(x, e.y), top = Math.floor(e.y / S) * S;
        if (k === '#' || (k === '=' && before <= top + 1)) { e.y = top; e.vy = 0; e.ground = true; break; }
      } else if (tile(x, e.y - e.h) === '#') { e.y = (Math.floor((e.y - e.h) / S) + 1) * S + e.h + 0.01; e.vy = 0; if (e === hero) dig(x, before - e.h - 6, 99); break; }
    }
  }

  function addFoe(kind, x, y, extra) {
    const k = KINDS[kind];
    const e = Object.assign({ kind, x, y, vx: 0, vy: 0, w: k.w, h: k.h, hp: k.hp, max: k.hp, dir: -1, home: x, homeY: y, timer: rnd(0.3, 1), wet: 9, seed: rnd(0, 9), walk: 0, look: 0, big: kind === 'slime', charge: 0, beam: 0, rest: 0, fuse: 0, ghost: night() && (kind === 'zombie' || kind === 'king') }, extra);
    if (e.ghost && kind === 'zombie') e.rise = 0; // still under the ground
    if (kind === 'fin') { // the pool it lives in
      let a = Math.floor(x / S), b = a; const r = Math.floor((y - 1) / S);
      while (level.grid[r][a - 1] === 'w') a--;
      while (level.grid[r][b + 1] === 'w') b++;
      e.min = a * S + 26; e.maxX = (b + 1) * S - 26; e.swim = y = e.y = 11.4 * S;
    }
    foes.push(e);
    return e;
  }

  function burst(x, y, n, colors, power, kind) {
    for (let i = 0; i < n && bits.length < 260; i++) {
      const a = rnd(0, Math.PI * 2), v = rnd(0.2, 1) * power;
      bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.4, life: rnd(0.35, 0.9), age: 0, r: rnd(3, 7), col: colors[i % colors.length], kind });
    }
  }
  const steam = (x, y, n) => burst(x, y, n, ['#ffffff', '#dfe9f2'], 70, 'steam');

  // Crates break under the water jet or a bump of the helmet; lava turns into stone.
  function dig(x, y, n) {
    const c = Math.floor(x / S), r = Math.floor(y / S), key = r * level.cols + c, b = level.special.get(key);
    if (!b || b.kind === 'rock' || b.kind === 'door') return; // doors only give way to the axe
    b.hp -= n;
    if (b.hp > 0) return;
    const mx = (c + 0.5) * S, my = (r + 0.5) * S;
    if (b.kind === 'lava') { level.grid[r][c] = '#'; b.kind = 'rock'; Snd.sfx('out'); steam(mx, r * S, 10); return; }
    level.special.delete(key); level.grid[r][c] = '.';
    Snd.sfx('dig');
    burst(mx, my, 12, b.kind === 'badge' ? ['#e0564a', '#ffd23f'] : b.kind === 'snow' ? ['#ffffff', '#cfe4f2'] : ['#d9a25c', '#a8733a'], 190, 'chip');
    if (b.kind === 'badge') addItem('badge', mx, (r + 1) * S);
  }
  const addItem = (kind, x, y) => items.push({ kind, x, y, w: ITEMS[kind], h: ITEMS[kind], off: 0, vy: 0 });

  function populate() {
    foes = []; items = []; pets = []; rescue.load(LEVELS[index].ride); hinted.clear();
    for (const t of level.things) {
      if (rescue.FOLK[t.kind] || rescue.TOOLS.includes(t.kind)) continue;
      const x = (t.x + 0.5) * S, y = (t.y + 1) * S;
      if (ITEMS[t.kind]) addItem(t.kind, x, y);
      else if (PETS[t.kind]) pets.push({ kind: t.kind, x, y, w: PETS[t.kind].w, h: PETS[t.kind].h, vx: 0, vy: 0, dir: 1, walk: 0, timer: rnd(0, 2), happy: 0, seed: t.x });
      else addFoe(t.kind, x, y);
    }
  }

  function newHero(x, y, held) {
    const full = save.easy ? 8 : 5;
    return { keys: held, x, y, w: 26, h: 50, vx: 0, vy: 0, dir: 1, hearts: full, full, safe: 0, power: 0, coyote: 0, buffer: 0, walk: 0, aim: 0, turning: 0, emit: 0, armor: 0, reload: 0, water: 100, down: false, soaked: 0, ground: true, solid: { x, y } };
  }
  // Player 2 steps in next to player 1 as soon as there is a controller.
  function join() {
    const { x, y } = hero.solid, floor = tile(x, y + 4);
    const room = (nx) => nx > cam + 20 && nx < cam + view.w - 20 && [nx - 14, nx + 14].every((e) => tile(e, y + 4) === floor && tile(e, y - 10) !== '#' && tile(e, y - 46) !== '#');
    const h = newHero([x + 44, x - 44].find(room) || x, y, keys2); // beside player 1 when there is room
    h.safe = 2; heroes.push(h); rescue.seat(h);
    Snd.sfx('kit'); toast(T.joined, 3); hud();
  }

  const hinted = new Set();
  const storyEnd = LEVELS.findIndex((l) => l.id === 'graveyard');
  const nameOf = (i) => T.names[i] || T.mNames[i - T.names.length], tipOf = (i) => T.tips[i] || T.mTips[i - T.tips.length];
  const rescue = window.PompiereRescue({
    S, Art, Snd, tile, move, overlap, burst, clamp, rnd, toast, hud, standing, dig, turnHose, pour, lob,
    get level() { return level; }, get heroes() { return heroes; }, get foes() { return foes; },
    hint: (k) => { if (hinted.has(k) || clock < 1.5 || toastTime > 5) return; hinted.add(k); toast(T.hints[k], 5); },
    hurt: (h, x) => { const was = hero; hero = h; hurt(x); hero = was; },
    isFire: (e) => KINDS[e.kind].fire && e.hp > 0, easy: () => save.easy, T: () => T, ending: () => ending, clock: () => clock, cam: () => cam, view: () => view, calm: () => calm.matches,
    shake: (n) => { shake = Math.max(shake, n); },
  });

  function begin(i) {
    index = i;
    level = LEVELS[i].make();
    world = { w: level.cols * S, h: level.rows * S };
    drops = []; globs = []; bits = []; balloons = [];
    heroes = [newHero((level.start.x + 0.5) * S, (level.start.y + 1) * S, keys)]; hero = heroes[0];
    team = { badges: 0, bombs: save.two ? 2 : 1 };
    populate(); rescue.seat(hero);
    cam = 0; shake = 0; freeze = 0; ending = 0; clock = 0; remaining = -1;
    letGo();
    mode = 'play';
    show(null);
    if (save.two && !pads().length) toast(T.noPad, 8); else toast(tipOf(i), 6);
    hud();
  }

  // --- rules --------------------------------------------------------------------------
  function hurt(fromX) {
    if (hero.safe > 0 || hero.power > 0 || hero.down || ending) return;
    rescue.putDown(hero); hero.on = null;
    const armored = hero.armor > 0;
    if (armored) hero.armor--; else hero.hearts--;
    hero.safe = 1.5;
    hero.vx = (hero.x < fromX ? -1 : 1) * 330; hero.vy = -330; hero.stun = 0.22;
    shake = 0.7; freeze = 0.06;
    Snd.sfx(armored ? 'clink' : 'hurt');
    burst(hero.x, hero.y - 26, 10, armored ? ['#cfd6df', '#ffffff'] : ['#ff9320', '#ffe25a'], 170, armored ? 'chip' : undefined);
    hud();
    if (hero.hearts > 0) return;
    if (standing().length > 1) { hero.down = true; hero.soaked = 0; hero.spraying = false; toast(T.fallen.replace('{n}', heroes.indexOf(hero) + 1), 5); }
    else { ending = -1.1; Snd.sfx('lose'); }
  }
  // Water from the other firefighter gets a fallen one back on their feet.
  const RESCUE = 25;
  function soak(h, n) {
    h.soaked += n;
    if (h.soaked < RESCUE) return;
    h.down = false; h.hearts = 3; h.safe = 2; h.vy = -300;
    Snd.sfx('heart'); burst(h.x, h.y - 26, 16, ['#8fdcff', '#ffffff', '#ff5d73'], 220);
    toast(T.back.replace('{n}', heroes.indexOf(h) + 1), 3); hud();
  }

  function defeat(e) {
    const mid = e.y - e.h / 2;
    e.hp = 0;
    freeze = Math.max(freeze, 0.04);
    if (e.kind === 'pig' || e.kind === 'king') { // pigs are washed, not harmed
      e.vx = 0; e.puff = 0; Snd.sfx('clean');
      burst(e.x, mid, 16, ['#8fdcff', '#ffffff', '#ff9ab0'], 200);
      if (e.kind === 'king') { shake = 1; burst(e.x, mid, 50, ['#ffd23f', '#ff5d73', '#5ee0e6', '#8be36b'], 420); }
      return;
    }
    if (KINDS[e.kind].stays) { Snd.sfx('out'); steam(e.x, mid, 16); burst(e.x, mid, 12, ['#58b048', '#8fdcff', '#ffffff'], 210); return; }
    e.dead = true;
    shake = Math.max(shake, 0.25);
    if (KINDS[e.kind].fire) { Snd.sfx('out'); steam(e.x, mid, 12); burst(e.x, mid, 8, fireBits(), 190); }
    else {
      Snd.sfx(e.ghost ? 'out' : 'pop');
      if (e.ghost) burst(e.x, e.y - e.h, 10, fireBits(), 190);
      burst(e.x, mid, 16, BITS[e.kind], 230, 'chip');
      if (['match', 'spider', 'haze'].includes(e.kind)) addItem('badge', e.x, e.y - 10);
      if (e.kind === 'slime' && e.big) for (const s of [-1, 1]) addFoe('slime', e.x + s * 8, e.y - 6, { big: false, w: 25, h: 23, hp: 6, max: 6, vx: s * 130, vy: -330, dir: s });
    }
  }

  function wash(e, n) {
    if (e.hp <= 0) return;
    e.hp -= n; e.wet = 0;
    if (e.hp <= 0) defeat(e);
  }

  function dropPuddle(x, y) {
    for (const d of [-1, 1]) if (tile(x + d * 44, y - 6) === '#') x -= d * 30; // not squeezed against a step, where the water cannot reach
    if (foes.some((f) => f.kind === 'puddle' && !f.dead && Math.abs(f.x - x) < 26 && Math.abs(f.y - y) < 20)) return;
    addFoe('puddle', x, y);
    burst(x, y - 6, 6, fireBits(), 130);
  }
  const puddles = () => foes.filter((f) => f.kind === 'puddle' && !f.dead).length;

  function spit(e, targetX, height) {
    const x = e.x + e.dir * e.w * 0.5, y = e.y - e.h * 0.6, up = height || 420, g = 1100;
    const air = (up + Math.sqrt(up * up + 2 * g * (e.y - y))) / g;
    globs.push({ x, y, vx: clamp((targetX - x) / air, -340, 340), vy: -up, g, w: 16, h: 16 });
  }

  function stepHero(dt) {
    const keys = hero.keys;
    if (hero.down) { hero.vx = 0; hero.vy = Math.min(600, hero.vy + GRAVITY * dt); move(hero, dt); return; }
    const wet = tile(hero.x, hero.y - 14) === 'w', fast = (hero.power > 0 ? 1.25 : 1) * (hero.load ? 0.8 : 1);
    const want = ending < 0 ? 0 : (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const climbing = ending >= 0 && rescue.climb(hero, dt), busy = climbing || hero.crank;
    if (!climbing) {
    hero.stun = Math.max(0, (hero.stun || 0) - dt);
    if (!hero.stun) {
      if (want) hero.dir = want;
      const goal = want * RUN * fast * (wet ? 0.7 : 1), rate = hero.ground ? 2200 : 1500;
      hero.vx += clamp(goal - hero.vx, -rate * dt, rate * dt);
    }
    hero.coyote = hero.ground ? 0.1 : hero.coyote - dt;
    hero.buffer -= dt;
    if (hero.buffer > 0 && (hero.coyote > 0 || wet) && ending >= 0) {
      hero.vy = wet ? -560 : -JUMP; hero.buffer = 0; hero.coyote = 0; Snd.sfx('jump');
      if (!wet) burst(hero.x, hero.y, 4, ['#ffffff'], 50, 'steam');
    }
    if (!keys.jump && !hero.sprung && hero.vy < -260 && !wet && !hero.stun) hero.vy += 2600 * dt; // short press, short jump
    hero.vy += (wet ? 750 : GRAVITY) * dt;
    if (wet) hero.vy = Math.min(hero.vy, 150);
    hero.vy = Math.min(hero.vy, 900);
    if (heroes.length > 1 && standing().length > 1 && (hero.x - cam - view.w / 2) * hero.vx > 0 && Math.abs(hero.x - cam - view.w / 2) > view.w / 2 - 24) hero.vx = 0; // two players share one screen
    const air = !hero.ground;
    move(hero, dt);
    if (hero.ground) hero.sprung = false;
    if (hero.ground && air) burst(hero.x, hero.y, 3, ['#ffffff'], 45, 'steam');
    if (hero.ground && tile(hero.x, hero.y + 4) !== 'l') hero.solid = { x: hero.x, y: hero.y };
    if (tile(hero.x, hero.y - 4) === 'l') { // lava throws the firefighter back to firm ground
      const p = hero.power; hero.power = 0; hurt(hero.x); hero.power = p;
      hero.x = hero.solid.x; hero.y = hero.solid.y; hero.vx = 0; hero.vy = -200; hero.stun = 0.35; hero.safe = Math.max(hero.safe, 1); // stands still a moment, or a held key would carry him straight back in
    }
    hero.walk = hero.ground && Math.abs(hero.vx) > 20 ? hero.walk + Math.abs(hero.vx) * dt * 0.055 : 0;
    }
    hero.safe = Math.max(0, hero.safe - dt);
    hero.power = Math.max(0, hero.power - dt);

    // water
    const on = keys.spray && ending >= 0 && rescue.hands(hero, dt);
    if (busy) hero.turning = 0; else turnHose(hero, dt);
    hero.spraying = on;
    if (on) pour(hero, hero.x, hero.y - 29, hero.dir, hero.aim, dt);
    hero.reload -= dt;
    if (keys.bomb && hero.reload <= 0 && ending >= 0) lob(hero, hero.x, hero.y - 40, hero.dir, hero.aim - 0.35); // a little above the hose
    pickUp();
  }

  // The player points the hose: it stays where it was left, and turns faster while the button is held.
  function turnHose(h, dt) {
    const turn = (h.keys.down ? 1 : 0) - (h.keys.up ? 1 : 0);
    h.turning = turn ? h.turning + dt : 0;
    h.aim = clamp(h.aim + turn * (1 + Math.min(1.6, h.turning * 4)) * dt, AIM_UP, AIM_DOWN);
  }
  function pour(h, x, y, dir, aim, dt) {
    h.emit += dt * 34;
    while (h.emit > 1) {
      h.emit--;
      const a = aim + rnd(-0.05, 0.05), v = HOSE_SPEED * rnd(0.94, 1.05);
      drops.push({ x: x + dir * Math.cos(a) * 24, y: y + Math.sin(a) * 24, vx: dir * Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.75, r: rnd(3.5, 6) });
    }
  }
  function lob(h, x, y, dir, aim) {
    if (team.bombs < 1) return;
    h.keys.bomb = false; h.reload = 0.35; team.bombs--; Snd.sfx('throw'); hud();
    balloons.push({ x, y, vx: dir * Math.cos(aim) * 560 + h.vx * 0.4, vy: Math.sin(aim) * 560 });
  }
  function pickUp() {
    for (const it of items) {
      if (it.off > 0 || it.open || !overlap(hero, it)) continue;
      if (it.kind === 'siren') { hero.power = POWER_TIME; it.off = 22; Snd.sfx('siren'); toast(T.power, 3); }
      else if (it.kind === 'balloon') { it.off = Infinity; team.bombs += 2; Snd.sfx('badge'); toast(T.balloon, 3); hud(); }
      else if (it.kind === 'badge') { it.off = Infinity; badge(); }
      else if (it.kind === 'mask') { if (hero.mask) continue; hero.mask = true; it.off = save.two ? 3 : Infinity; Snd.sfx('kit'); }
      else if (it.kind === 'kit') { it.open = true; Snd.sfx('kit'); for (let k = 0; k < 3; k++) badge(); team.bombs++; hero.hearts = Math.min(hero.full, hero.hearts + 1); hud(); }
      else { if (hero.hearts >= hero.full) continue; hero.hearts++; it.off = Infinity; Snd.sfx('heart'); hud(); }
      burst(it.x, it.y - 16, 12, ['#ffd23f', '#ffffff'], 190);
    }
  }

  function stepItems(dt) {
    for (const it of items) {
      if (it.off > 0) { it.off -= dt; continue; }
      if (it.kind === 'badge') { // loot falls to the ground
        if (tile(it.x, it.y + 2) === '.') { it.vy = Math.min(500, it.vy + 900 * dt); it.y += it.vy * dt; if (tile(it.x, it.y + 2) !== '.') it.y = Math.floor((it.y + 2) / S) * S; } else it.vy = 0;
      }
    }
  }

  function badge() {
    team.badges++; Snd.sfx('badge');
    if (team.badges >= BADGES_FOR_SUIT) { team.badges -= BADGES_FOR_SUIT; for (const h of standing()) h.armor = 2; Snd.sfx('heart'); toast(T.armor, 3); }
    hud();
  }

  // Friendly farm animals: they stroll about and are happy to meet the firefighter.
  function stepPets(dt) {
    for (const p of pets) {
      p.timer -= dt; p.happy = Math.max(0, p.happy - dt);
      if (p.timer < 0) { p.timer = rnd(1, 3); p.vx = Math.random() < 0.45 ? 0 : (Math.random() < 0.5 ? -1 : 1) * 32; }
      if (p.vx) { p.dir = Math.sign(p.vx); if (blocked(p, p.dir)) p.vx = 0; p.walk += dt * 7; }
      p.vy += GRAVITY * dt; move(p, dt);
      if (!p.happy && standing().some((h) => overlap(h, p))) { p.happy = 5; if (p.ground) p.vy = -260; Snd.sfx(p.kind); }
    }
  }

  function stepDrops(dt) {
    for (const d of drops) {
      d.vy += HOSE_GRAVITY * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.life -= dt;
      const k = tile(d.x, d.y);
      if (k === '#' || k === 'l') { d.life = 0; dig(d.x, d.y, 1); if (k === 'l' && Math.random() < 0.3) steam(d.x, d.y, 1); if (Math.random() < 0.3) burst(d.x, d.y, 1, ['#8fdcff'], 70); continue; }
      const friend = heroes.find((h) => h.down && Math.abs(d.x - h.x) < 34 && d.y > h.y - 40 && d.y < h.y + 8);
      if (friend) { d.life = 0; soak(friend, 1); continue; }
      for (const e of foes) {
        if (e.hp <= 0 || e.rise < 0.6 || Math.abs(d.x - e.x) > e.w / 2 + 9 || d.y > e.y + 6 || d.y < e.y - e.h - 9) continue;
        d.life = 0;
        if (e.kind === 'zombie' || e.kind === 'pot' || e.kind === 'match') e.push = Math.sign(d.vx) * 75;
        if (Math.random() < 0.35) { if (KINDS[e.kind].fire) steam(d.x, d.y, 1); else burst(d.x, d.y, 1, ['#8fdcff'], 90); }
        wash(e, 1);
        if (e.kind === 'haze' && e.hp > 0 && e.rest <= 0) blink(e);
        break;
      }
    }
    drops = drops.filter((d) => d.life > 0);
  }

  // The tall shadow cannot stand water: it vanishes and appears again on the other side.
  function blink(e) {
    e.rest = 0.7;
    for (let i = 0; i < 20; i++) {
      const x = hero.x + (e.x > hero.x ? -1 : 1) * (i % 2 ? -1 : 1) * rnd(130, 230), c = Math.floor(x / S);
      for (let r = 4; r <= 10; r++) {
        if (!'#='.includes(tile(x, r * S + 2)) || [1, 2, 3].some((k) => tile(x, (r - k) * S + 2) !== '.')) continue;
        if (c < 1 || c >= level.cols - 1 || Math.abs(r * S - hero.y) > 130) continue;
        burst(e.x, e.y - 44, 12, BITS.haze, 160, 'chip');
        e.x = (c + 0.5) * S; e.y = r * S; e.vx = e.vy = 0; Snd.sfx('blink');
        burst(e.x, e.y - 44, 12, BITS.haze, 160, 'chip');
        return;
      }
    }
  }

  // Water bombs: thrown in an arc, they soak everything around the place they hit.
  function stepBalloons(dt) {
    for (const b of balloons) {
      b.vy += 1100 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const k = tile(b.x, b.y), hit = foes.some((e) => e.hp > 0 && !(e.rise < 0.6) && overlap(e, { x: b.x, y: b.y + 11, w: 22, h: 22 }));
      if (hit || '#wl'.includes(k) || (k === '=' && b.vy > 0)) { b.dead = true; splash(b.x, b.y); }
    }
    balloons = balloons.filter((b) => !b.dead);
  }
  function splash(x, y) {
    Snd.sfx('splash'); shake = Math.max(shake, 0.5);
    burst(x, y, 36, ['#8fdcff', '#3fa9f5', '#ffffff'], 380);
    for (const e of foes.slice()) if (e.hp > 0 && !(e.rise < 0.6) && Math.hypot(e.x - x, e.y - e.h / 2 - y) < SPLASH + e.w / 2) wash(e, 45);
    for (const h of heroes) if (h.down && Math.hypot(h.x - x, h.y - 20 - y) < SPLASH) soak(h, RESCUE);
    for (const g of globs) if (!g.match && Math.hypot(g.x - x, g.y - y) < SPLASH) { g.dead = true; steam(g.x, g.y, 4); }
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (Math.hypot(dx, dy) < 2.3) dig(x + dx * S, y + dy * S, 99);
  }

  function stepGlobs(dt) {
    for (const g of globs) {
      if (g.match) {
        g.vy += g.g * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.life -= dt;
        if (g.life <= 0 || '#wl'.includes(tile(g.x, g.y))) g.dead = true;
        else eachHero((h) => { if (!g.dead && overlap(h, { x: g.x, y: g.y + 5, w: 14, h: 10 })) { g.dead = true; hurt(g.x - g.vx); } });
        continue;
      }
      const py = g.y;
      g.vy += g.g * dt; g.x += g.vx * dt; g.y += g.vy * dt;
      if (Math.random() < 0.3) burst(g.x, g.y, 1, [fireBits()[0]], 20);
      const k = tile(g.x, g.y + 8), top = Math.floor((g.y + 8) / S) * S;
      if (k === 'w' || k === 'l') { g.dead = true; if (k === 'w') steam(g.x, g.y, 6); }
      else if (k === '#' && py + 8 <= top + 14 && tile(g.x, top - 4) !== '#') { g.dead = true; dropPuddle(g.x, top); }
      else if (k === '#') g.vx *= -0.3, g.x -= Math.sign(g.vx || 1) * -4;
      else if (k === '=' && g.vy > 0 && py + 8 <= top + 1) { g.dead = true; dropPuddle(g.x, top); }
      if (g.y > world.h + 60) g.dead = true;
      eachHero((h) => { if (!g.dead && overlap(h, { x: g.x, y: g.y + 8, w: 16, h: 16 })) { g.dead = true; hurt(g.x); steam(g.x, g.y, 4); } });
    }
    globs = globs.filter((g) => !g.dead);
  }

  // Would walking on take this body over a hole or into a wall?
  const blocked = (e, dir) => { const x = e.x + dir * (e.w / 2 + 6), k = tile(x, e.y + 6); return tile(x, e.y - 8) === '#' || k === 'w' || k === 'l' || k === '.'; };

  const BRAINS = {
    blaze() {}, hut() {},

    ball(e, dt, dx, near) { // a snowball: rolls at whoever comes close, then starts again from the top
      if (!e.rolling) { if (near < 430) { e.rolling = 4; e.dir = Math.sign(dx) || 1; } e.vx = 0; }
      else {
        e.vx = e.dir * (save.easy ? 120 : 170); e.walk += e.vx * dt / 21; e.rolling -= dt;
        if (e.wall || e.rolling <= 0) { burst(e.x, e.y - 20, 14, BITS.ball, 220, 'chip'); e.rolling = 0; e.x = e.home; e.y = e.homeY; e.vx = e.vy = 0; return; }
      }
      e.vy += GRAVITY * dt; move(e, dt);
    },

    puddle(e, dt) { // just burns, and falls if the crate under it breaks
      if (tile(e.x, e.y + 4) === '.') { e.vy += GRAVITY * dt; move(e, dt); } else e.vy = 0;
    },

    pig(e, dt, dx, near) {
      e.vy += GRAVITY * dt;
      if (e.hp <= 0) { e.vx = 0; move(e, dt); return; }
      if (e.puff > 0) {
        e.vx = 0; e.dir = Math.sign(dx) || 1; e.puff = Math.min(1, e.puff + dt * 1.5);
        if (e.puff >= 1) { e.puff = 0; e.timer = rnd(1.6, 2.6) * (save.easy ? 1.4 : 1); Snd.sfx('spit'); spit(e, hero.x + rnd(-60, 60)); }
      } else {
        e.timer -= dt;
        if (blocked(e, e.dir) || Math.abs(e.x + e.dir * 10 - e.home) > 100) e.dir = -e.dir;
        e.vx = blocked(e, e.dir) ? 0 : e.dir * 45; e.walk += dt * 9;
        if (e.timer < 0 && near < 560 && puddles() < (save.easy ? 7 : 11)) { e.puff = 0.01; Snd.sfx('oink'); }
      }
      move(e, dt);
    },

    fly(e, dt, dx, near) {
      const bucket = rescue.ride && rescue.ride.kind === 'heli'; // the bucket only pours down, so there they first go below, then come closer
      const chase = near < 460 && (e.rest <= 0 || bucket) && ending === 0;
      const aside = bucket && (e.rest > 0 || e.y < hero.y + 110); // keeps its distance: just touched the helicopter, or not below it yet
      e.rest -= dt;
      const swoop = Math.sin(clock * 1.1 + e.seed) > 0.55;
      const tx = !chase ? e.home + Math.sin(clock * 0.6 + e.seed) * 90 : aside ? hero.x + (Math.sign(e.x - hero.x) || 1) * 230 : hero.x;
      const ty = chase ? hero.y + (bucket ? (swoop ? 90 : 185) : swoop ? -6 : -95) : e.homeY + Math.sin(clock * 1.7 + e.seed) * 16;
      const v = (save.easy ? 62 : 88) * (e.wet < 0.2 ? 0.45 : 1) * (bucket ? 0.8 : 1);
      e.vx += (clamp((tx - e.x) * 1.6, -v, v) - e.vx) * Math.min(1, dt * 3);
      e.vy += (clamp((ty - e.y) * 1.6, -v, v) - e.vy) * Math.min(1, dt * 3);
      e.x = clamp(e.x + e.vx * dt, 40, world.w - 40); e.y = clamp(e.y + e.vy * dt, 90, 10 * S - 4);
    },

    wisp(e, dt, dx, near) { // a ghost fire: drifts in circles and comes closer and closer
      e.rest -= dt;
      const chase = near < 380 && e.rest <= 0 && ending === 0, a = clock * 1.3 + e.seed;
      const tx = (chase ? hero.x : e.home) + Math.cos(a) * 80, ty = (chase ? hero.y - 40 : e.homeY) + Math.sin(a * 1.7) * 45, v = save.easy ? 70 : 100;
      e.vx += (clamp((tx - e.x) * 1.5, -v, v) - e.vx) * Math.min(1, dt * 3);
      e.vy += (clamp((ty - e.y) * 1.5, -v, v) - e.vy) * Math.min(1, dt * 3);
      e.x = clamp(e.x + e.vx * dt, 40, world.w - 40); e.y = clamp(e.y + e.vy * dt, 90, 10 * S - 4);
    },

    eye(e, dt, dx, near) {
      const y = e.y - 24, need = save.easy ? 4 : 2.8;
      if (e.beam > 0) {
        e.beam -= dt;
        const c = Math.cos(e.angle), s = Math.sin(e.angle);
        eachHero((h) => { const hx = h.x - e.x, hy = h.y - 25 - y, along = hx * c + hy * s; if (along > 0 && along < e.reach && Math.abs(hx * s - hy * c) < 22) hurt(e.x); });
        return;
      }
      e.rest -= dt;
      const sees = near < 470 && e.rest <= 0 && ending === 0 && clearLine(e.x, y, hero.x, hero.y - 25);
      if (sees) {
        if (!e.charge) Snd.sfx('alert');
        e.charge += dt / need;
        if (e.charge < 0.84 || e.angle === undefined) e.angle = Math.atan2(hero.y - 25 - y, hero.x - e.x); // then the aim is fixed: time to dodge
      } else e.charge = Math.max(0, e.charge - dt * 0.8);
      if (e.charge >= 1) {
        e.charge = 0; e.beam = 0.35; e.rest = save.easy ? 2 : 1.2; e.reach = 0;
        while (e.reach < 620 && tile(e.x + Math.cos(e.angle) * e.reach, y + Math.sin(e.angle) * e.reach) !== '#') e.reach += 6;
        Snd.sfx('laser'); shake = Math.max(shake, 0.35);
      }
    },

    fin(e, dt, dx) {
      if (e.leap) {
        e.vy += 900 * dt; e.x = clamp(e.x + e.vx * dt, e.min, e.maxX); e.y += e.vy * dt; e.tilt = clamp(e.vy / 700, -0.9, 0.9);
        if (e.vy > 0 && e.y >= e.swim) { e.leap = false; e.y = e.swim; e.tilt = 0; burst(e.x, 10 * S, 10, ['#8fdcff', '#ffffff'], 190); e.timer = rnd(1.6, 2.8) * (save.easy ? 1.4 : 1); }
        return;
      }
      e.timer -= dt;
      if (e.x <= e.min + 1) e.dir = 1; else if (e.x >= e.maxX - 1) e.dir = -1;
      e.vx = e.dir * 85; e.x = clamp(e.x + e.vx * dt, e.min, e.maxX); e.y = e.swim + Math.sin(clock * 3 + e.seed) * 6;
      if (e.timer < 0 && Math.abs(dx) < 260) { e.leap = true; e.dir = Math.sign(dx) || 1; e.vx = clamp(dx, -170, 170); e.vy = -590; burst(e.x, 10 * S, 10, ['#8fdcff', '#ffffff'], 190); }
    },

    zombie(e, dt, dx, near) {
      if (e.rise < 1) { if (near < 330 || e.rise > 0) { if (!e.rise) Snd.sfx('moan'); e.rise = Math.min(1, e.rise + dt * 0.9 + 0.001); } return; }
      const awake = near < 420;
      if (awake) e.dir = Math.sign(dx) || 1;
      e.push = (e.push || 0) * (1 - Math.min(1, dt * 7));
      e.vx = (awake && !blocked(e, e.dir) ? e.dir * (save.easy ? 38 : 55) : 0) + (blocked(e, Math.sign(e.push)) ? 0 : e.push);
      if (awake) e.walk += dt * 7;
      e.vy += GRAVITY * dt; move(e, dt);
    },

    pot(e, dt, dx, near) {
      e.vy += GRAVITY * dt;
      e.push = (e.push || 0) * (1 - Math.min(1, dt * 7));
      if (e.fuse > 0) {
        e.vx = 0;
        if (e.wet > 0.15) e.fuse -= dt / (save.easy ? 1.4 : 1); // water stops the fuse
        if (e.fuse <= 0) {
          e.dead = true; e.hp = 0; Snd.sfx('boom'); shake = 1;
          burst(e.x, e.y - 20, 30, ['#ff9320', '#ffe25a', '#c3ccd8'], 380, 'chip');
          eachHero((h) => { if (Math.hypot(h.x - e.x, h.y - 25 - (e.y - e.h / 2)) < 95) hurt(e.x); });
          for (const s of [-1, 1]) globs.push({ x: e.x, y: e.y - 24, vx: s * 90, vy: -330, g: 1100 });
        }
      } else {
        const awake = near < 380;
        if (awake) { e.dir = Math.sign(dx) || 1; e.walk += dt * 11; }
        e.vx = (awake && !blocked(e, e.dir) ? e.dir * 75 : 0) + (blocked(e, Math.sign(e.push)) ? 0 : e.push);
        if (near < 70) { e.fuse = 1; Snd.sfx('fuse'); }
      }
      move(e, dt);
    },

    slime(e, dt, dx, near) {
      e.vy += GRAVITY * dt;
      if (e.ground) {
        e.vx = 0; e.timer -= dt;
        if (e.timer < 0 && near < 450) { e.dir = Math.sign(dx) || 1; e.vx = blocked(e, e.dir) ? 0 : e.dir * 115; e.vy = e.big ? -480 : -400; e.timer = rnd(0.7, 1.4); }
      }
      if (e.vx && !e.ground && ['w', 'l'].includes(tile(e.x + Math.sign(e.vx) * 30, 10 * S + 5))) e.vx = 0;
      move(e, dt);
    },

    match(e, dt, dx, near) {
      const y = e.y - 34, sees = near < 460 && ending === 0 && clearLine(e.x, y, hero.x, hero.y - 28);
      e.push = (e.push || 0) * (1 - Math.min(1, dt * 7));
      if (near < 460) e.dir = Math.sign(dx) || 1;
      e.rest -= dt;
      e.vx = blocked(e, Math.sign(e.push)) ? 0 : e.push;
      if (sees && e.rest <= 0) {
        e.charge += dt / (save.easy ? 1.3 : 0.9); // lifts its arm: time to jump
        if (e.charge >= 1) {
          const t = Math.max(0.2, Math.abs(dx) / 330);
          e.charge = 0; e.rest = save.easy ? 2.4 : 1.6; Snd.sfx('flick');
          globs.push({ match: true, x: e.x + e.dir * 22, y, vx: e.dir * 330, vy: clamp((hero.y - 28 - y) / t - 150 * t, -330, 200), g: 300, w: 14, h: 10, life: 2.2 });
        }
      } else {
        e.charge = Math.max(0, e.charge - dt * 2);
        if (near < 130 && !blocked(e, -e.dir)) { e.vx -= e.dir * 45; e.walk += dt * 8; } // keeps its distance
      }
      e.vy += GRAVITY * dt; move(e, dt);
    },

    spider(e, dt, dx, near) {
      const awake = near < 400 && ending === 0;
      e.timer -= dt;
      if (e.ground) {
        if (awake) e.dir = Math.sign(dx) || 1;
        const pit = ['w', 'l'].includes(tile(e.x + e.dir * 34, 10 * S + 5)) && e.y > 9 * S;
        e.vx = awake && !pit ? e.dir * (save.easy ? 70 : 95) : 0;
        if (awake && !pit && near < 150 && e.timer < 0) { e.vy = -430; e.vx = e.dir * 170; e.timer = rnd(1.4, 2.4); }
      }
      if (e.vx) e.walk += dt * 14;
      e.vy += GRAVITY * dt;
      if (awake && e.wall && Math.abs(dx) > 20) { e.vy = -150; e.vx = e.dir * 60; } // climbs up the wall
      const vx = e.vx; move(e, dt); if (e.wall) e.vx = vx;
    },

    haze(e, dt, dx, near) {
      e.rest -= dt;
      const awake = near < 330 && ending === 0;
      if (awake) { e.dir = Math.sign(dx) || 1; e.walk += dt * 8; }
      e.vx = awake && e.rest <= 0 && !blocked(e, e.dir) ? e.dir * (save.easy ? 48 : 68) : 0;
      e.vy += GRAVITY * dt; move(e, dt);
    },

    king(e, dt, dx, near) {
      e.vy += GRAVITY * dt;
      if (e.hp <= 0) { e.vx = 0; move(e, dt); return; }
      if (!e.awake) { if (near < 420) { e.awake = true; e.timer = 1; Snd.sfx(e.ghost ? 'moan' : 'oink'); } move(e, dt); return; }
      if (e.puff > 0) {
        e.vx = 0; e.dir = Math.sign(dx) || 1; e.puff = Math.min(1, e.puff + dt * 1.1);
        if (e.puff >= 1) {
          e.puff = 0; e.timer = save.easy ? 2.8 : 1.9; Snd.sfx('spit'); shake = 0.4;
          if (puddles() < 9) [-120, 0, 120].forEach((o, i) => spit(e, hero.x + o, 400 + i * 90));
        }
      } else if (e.jumping) {
        if (e.ground && e.vy === 0) { e.jumping = false; e.vx = 0; shake = 0.9; Snd.sfx('boom'); steam(e.x - 40, e.y, 6); steam(e.x + 40, e.y, 6); e.timer = save.easy ? 2 : 1.3; }
      } else {
        e.timer -= dt; e.dir = Math.sign(dx) || 1; e.walk += dt * 6;
        const next = e.x + e.dir * 60;
        e.vx = Math.abs(dx) > 120 && next > 57 * S ? e.dir * 40 : 0;
        if (e.timer < 0) {
          e.turn = !e.turn;
          if (e.turn) { e.puff = 0.01; Snd.sfx(e.ghost ? 'moan' : 'oink'); }
          else { e.jumping = true; e.vy = -680; e.vx = clamp((clamp(hero.x, 58 * S, 82 * S) - e.x) / 0.75, -300, 300); }
        }
      }
      move(e, dt);
      e.x = clamp(e.x, 57 * S, 83 * S);
      if (e.jumping && e.ground && e.vy === 0) e.vx = 0;
    },
  };

  function stepFoes(dt) {
    for (const e of foes.slice()) {
      if (e.dead) continue;
      const far = (h) => Math.hypot(h.x - e.x, h.y - e.y), up = standing();
      hero = up.length > 1 && far(up[1]) < far(up[0]) ? up[1] : up[0] || heroes[0]; // it goes for the nearest one
      const dx = hero.x - e.x, near = Math.hypot(dx, hero.y - 25 - (e.y - e.h / 2)), k = KINDS[e.kind];
      e.wet += dt; e.look = Math.sign(dx) * (e.kind === 'fin' ? 1 : e.dir === -1 && e.kind !== 'puddle' && e.kind !== 'fly' && e.kind !== 'eye' ? -1 : 1);
      if (e.hp > 0 && e.wet > 2.5) e.hp = Math.min(e.max, e.hp + dt * (e.kind === 'king' ? 2 : 4)); // it flares up again
      BRAINS[e.kind](e, dt, dx, near);
      eachHero(() => {
        if (e.dead || e.hp <= 0 || e.rise < 0.6 || !overlap(hero, e, 4)) return;
        const side = Math.sign(hero.x - e.x) || 1;
        if (hero.power > 0) {
          if (e.kind !== 'king') defeat(e);
          else if (!(e.bump > clock)) { e.bump = clock + 0.8; hero.vx = side * 380; hero.vy = -300; hero.stun = 0.25; shake = 0.7; burst(hero.x, hero.y - 25, 14, ['#1f6bff', '#ff2b3c'], 260); wash(e, 70); }
        } else if (k.fire || k.hurts) { hurt(e.x); if (e.kind === 'fly' || e.kind === 'wisp') e.rest = rescue.ride ? 4 : 2; }
      });
    }
    hero = heroes[0];
    foes = foes.filter((e) => !e.dead);
  }

  function step(dt) {
    clock += dt;
    if (freeze > 0) { freeze -= dt; return; }
    if (rescue.ride) { hero = heroes[0]; hero.safe = Math.max(0, hero.safe - dt); hero.power = Math.max(0, hero.power - dt); rescue.drive(dt); pickUp(); }
    else for (const h of heroes) { hero = h; stepHero(dt); }
    hero = heroes[0];
    Snd.water(heroes.some((h) => h.spraying));
    stepItems(dt); stepDrops(dt); stepBalloons(dt); stepGlobs(dt); stepFoes(dt); stepPets(dt); rescue.step(dt);
    for (const b of bits) { b.age += dt; b.vy += (b.kind === 'steam' ? -120 : 620) * dt; b.x += b.vx * dt; b.y += b.vy * dt; }
    bits = bits.filter((b) => b.age < b.life);
    shake = Math.max(0, shake - dt * 1.8);
    if (toastTime > 0 && (toastTime -= dt) <= 0) $('toast').hidden = true;

    const n = foes.filter((e) => counts(e) && e.hp > 0).length;
    if (n !== remaining) { remaining = n; hud(); }
    if (ending < 0) { ending += dt; if (ending >= 0) finish(false); }
    else if (n === 0 && !globs.length && !rescue.left()) {
      if (!ending) { Snd.sfx('win'); burst(hero.x, hero.y - 40, 50, ['#ffd23f', '#ff5d73', '#5ee0e6', '#8be36b'], 420); }
      ending += dt; for (const h of heroes) h.safe = 1;
      if (ending > 1.6) finish(true);
    }
    const up = standing(), eye = rescue.ride ? rescue.eye() : up.length > 1 ? (up[0].x + up[1].x) / 2 : (up[0] || hero).x + (up[0] || hero).dir * 60;
    const want = clamp(eye - view.w / 2, 0, Math.max(0, world.w - view.w));
    cam += (want - cam) * Math.min(1, dt * 4.5);
  }

  function finish(won) {
    mode = 'result';
    Snd.water(false);
    const champion = index === storyEnd, last = champion || index === LEVELS.length - 1, least = Math.min(...heroes.map((h) => h.hearts)), stars = won ? (least >= hero.full - 1 ? 3 : least >= hero.full / 2 ? 2 : 1) : 0;
    if (won) { save.stars[index] = Math.max(save.stars[index], stars); store(); }
    $('resTitle').textContent = won ? (champion ? T.champion : T.win) : T.lose;
    $('resStars').textContent = won ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '🔥';
    if (won) { $('resStars').setAttribute('role', 'img'); $('resStars').setAttribute('aria-label', T.stars.replace('{n}', stars)); } else { $('resStars').removeAttribute('role'); $('resStars').removeAttribute('aria-label'); }
    $('resText').textContent = won ? (champion ? T.championText : T.winText) : !remaining ? T.loseFolk : remaining === 1 ? T.loseOne : T.loseText.replace('{n}', remaining);
    $('resMain').textContent = won ? (last ? T.toMenu : T.next) : T.again;
    $('resMain').onclick = () => { Snd.sfx('ui'); if (won && last) menu(); else begin(won ? index + 1 : index); };
    $('resMenu').hidden = won && last;
    $('live').textContent = $('resTitle').textContent + ' ' + $('resText').textContent;
    show('result');
  }

  // --- picture ---------------------------------------------------------------------------
  function resize() {
    const w = innerWidth, h = innerHeight, d = Math.min(2, devicePixelRatio || 1), upright = h > w;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    const k = upright ? w / 430 : h / 520; // an upright phone shows a narrower slice and leaves earth under the thumbs
    view = { w: w / k, h: h / k, k: k * d, bottom: upright ? Math.min(h / k - 520, 190) : 0 };
  }

  function at(x, y, dir, fn) { ctx.save(); ctx.translate(x, y); if (dir < 0) ctx.scale(-1, 1); fn(); ctx.restore(); }

  function drawFoe(e, t) {
    const facing = ['puddle', 'fly', 'eye', 'wisp'].includes(e.kind) ? 1 : e.dir;
    if (e.rise < 1) { // climbing out: only what is above the ground shows
      ctx.save(); ctx.beginPath(); ctx.rect(e.x - 50, e.y - 140, 100, 140); ctx.clip();
      if (e.rise > 0) at(e.x, e.y + (1 - e.rise) * 70, facing, () => Art.zombie(ctx, e, t));
      ctx.restore(); Art.oval(ctx, e.x, e.y, 24, 6, '#4a3d52', 2); return;
    }
    at(e.x, e.y, facing, () => {
      if (e.kind === 'king' && e.ghost) Art.zombieKing(ctx, e, t);
      else if (e.kind === 'king') Art.pig(ctx, e, t, true); else Art[e.kind](ctx, e, t);
    });
    if (e.hp <= 0 && e.y) { at(e.x + 14, e.y - e.h - 14 + Math.sin(t * 3 + e.seed) * 3, 1, () => { ctx.scale(0.6, 0.6); Art.heart(ctx, 0, true); }); return; }
    if (e.hp < e.max && e.kind !== 'king' && e.wet < 2.5) { Art.box(ctx, e.x - 20, e.y + 5, 40, 8, '#fff', 2, 4); Art.box(ctx, e.x - 18, e.y + 7, 36 * e.hp / e.max, 4, '#1769e0', 0, 2); }
  }

  function draw() {
    const t = calm.matches ? clock * 0.35 : clock, id = { station: 'village', tower: 'village', engine: 'village', heli: 'farm' }[LEVELS[index].id] || LEVELS[index].id;
    const wide = Math.max(0, (view.w - world.w) / 2), top = view.h - world.h - view.bottom;
    ctx.setTransform(view.k, 0, 0, view.k, 0, 0);
    Art.night(id === 'graveyard');
    Art.background(ctx, id, view.w, view.h, cam, t, top + 10 * S);
    const s = calm.matches ? 0 : shake * shake * 9;
    ctx.translate(wide - cam + rnd(-s, s), top + rnd(-s, s));
    const x0 = Math.floor((cam - wide) / S) - 1, x1 = Math.ceil((cam + view.w) / S) + 1;
    rescue.decor(ctx, t);
    Art.tiles(ctx, id, level, S, x0, x1, t, view.h - top + 20);

    rescue.back(ctx, t);
    for (const it of items) if (it.off <= 0) at(it.x, it.y, 1, () => Art[it.kind](ctx, t, calm.matches, it.open));
    for (const p of pets) {
      at(p.x, p.y, p.dir, () => Art[p.kind](ctx, p));
      if (p.happy > 3.5) at(p.x, p.y - p.h - 14, 1, () => { ctx.scale(0.6, 0.6); Art.heart(ctx, 0, true); });
    }
    for (const e of foes) if (e.x > cam - 140 && e.x < cam + view.w + 140) drawFoe(e, t);
    for (const g of globs) if (g.match) at(g.x, g.y, 1, () => { ctx.rotate(Math.atan2(g.vy, g.vx)); Art.spark(ctx, t); }); else at(g.x, g.y + 9, 1, () => { Art.flame(ctx, 0, 0, 20, 26, t, g.vx, Art.fire()); });

    rescue.front(ctx, t);
    for (const b of balloons) at(b.x, b.y + 16, 1, () => Art.balloon(ctx, 0, true));
    if (rescue.ride) {
      if (hero.safe > 0 && !ending) ctx.globalAlpha = calm.matches ? 0.6 : 0.65 + 0.35 * Math.sin(clock * 16);
      rescue.drawRide(ctx, t, hero.power > 0 ? (calm.matches ? 3 : 1 + Math.floor(clock * 4) % 2) : 0);
      ctx.globalAlpha = 1;
    } else for (const hero of heroes) {
      const two = heroes.length > 1, n = heroes.indexOf(hero);
      if (hero.down) { // lying down, with a drop to say what is needed
        at(hero.x - 24, hero.y - 8, 1, () => { ctx.rotate(Math.PI / 2 - 0.05); Art.hero(ctx, { walk: 0, aim: 0.6, power: 0, second: n > 0 }); });
        Art.box(ctx, hero.x - 26, hero.y - 48, 52, 11, '#fff', 2, 5); Art.box(ctx, hero.x - 24, hero.y - 46, 48 * Math.min(1, hero.soaked / RESCUE), 7, '#1769e0', 0, 3);
        at(hero.x, hero.y - 64 + (calm.matches ? 0 : Math.sin(clock * 4) * 4), 1, () => { Art.poly(ctx, [[0, -14], [9, 2], [0, 10], [-9, 2]], '#3fa9f5', 2.5); });
        continue;
      }
      const flash = calm.matches ? 3 : 1 + Math.floor(clock * 4) % 2; // two blue-red turns a second, a safe rhythm
      const ending3 = hero.power > 0 && hero.power < 1.5 && Math.floor(clock * 5) % 2;
      if (hero.power > 0) { ctx.globalAlpha = 0.28; Art.oval(ctx, hero.x, hero.y - 28, 44, 48, flash === 2 ? '#ff2b3c' : '#1f6bff'); ctx.globalAlpha = 1; }
      if (hero.safe > 0 && !ending) ctx.globalAlpha = calm.matches ? 0.6 : 0.65 + 0.35 * Math.sin(clock * 16);
      if (hero.load) at(hero.x - hero.dir * 13, hero.y - 24, hero.dir, () => { ctx.scale(0.8, 0.8); Art.folk(ctx, hero.load.kind, t, 'ride'); });
      at(hero.x, hero.y, hero.dir, () => Art.hero(ctx, { walk: hero.walk, air: !hero.ground && !hero.on, aim: hero.aim, spray: hero.spraying, second: n > 0, armor: hero.armor, power: hero.power > 0 && !ending3 ? flash : 0 }));
      if (hero.mask) at(hero.x, hero.y, hero.dir, () => Art.maskOn(ctx));
      if (hero.axe > 0) at(hero.x, hero.y, hero.dir, () => Art.axe(ctx, Math.min(1, (hero.chop || 0) / 0.3)));
      ctx.globalAlpha = 1;
      if (!hero.power) rescue.bars(ctx, hero);
      if (hero.power > 0) { Art.box(ctx, hero.x - 26, hero.y - 80, 52, 9, '#fff', 2, 4); Art.box(ctx, hero.x - 24, hero.y - 78, 48 * hero.power / POWER_TIME, 5, '#1f6bff', 0, 2); }
      if (two) {
        const y = hero.y - (hero.power > 0 ? 96 : 84);
        Art.oval(ctx, hero.x, y, 10, 10, n ? '#1f5fd6' : '#d62839', 2);
        ctx.fillStyle = '#fff'; ctx.font = '700 14px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(n + 1), hero.x, y + 5);
      }
    }
    ctx.lineCap = 'round';
    for (const d of drops) { // short streaks read as one jet
      ctx.beginPath(); ctx.moveTo(d.x - d.vx * 0.028, d.y - d.vy * 0.028); ctx.lineTo(d.x, d.y);
      ctx.lineWidth = d.r * 2; ctx.strokeStyle = 'rgba(64,160,240,.75)'; ctx.stroke(); ctx.lineWidth = d.r; ctx.strokeStyle = '#d8f4ff'; ctx.stroke();
    }
    Art.liquids(ctx, level, S, x0, x1, t);
    rescue.over(ctx, t, x0 * S, x1 * S);
    if (id === 'graveyard') Art.fog(ctx, x0 * S, x1 * S, 10 * S, t);
    for (const e of foes) {
      if (e.kind !== 'eye' || e.angle === undefined || !(e.charge > 0 || e.beam > 0)) continue;
      const y = e.y - 24, c = Math.cos(e.angle), q = Math.sin(e.angle), len = e.beam > 0 ? e.reach : 90 + 380 * e.charge;
      for (const [w, col] of e.beam > 0 ? [[20, 'rgba(255,31,45,.45)'], [10, '#ff1f2d'], [4, '#fff']] : [[e.charge > 0.84 ? 4 : 2, 'rgba(255,31,45,.7)']]) {
        ctx.beginPath(); ctx.setLineDash(e.beam > 0 ? [] : [10, 10]); ctx.moveTo(e.x + c * 16, y + q * 16); ctx.lineTo(e.x + c * len, y + q * len); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    for (const b of bits) {
      const f = 1 - b.age / b.life; ctx.globalAlpha = b.kind === 'steam' ? f * 0.8 : 1;
      if (b.kind === 'chip') { const r = b.r * f * 1.3; Art.poly(ctx, [[b.x - r, b.y + r * 0.6], [b.x + r * 0.2, b.y - r], [b.x + r, b.y + r * 0.8]], b.col); } else Art.oval(ctx, b.x, b.y, b.kind === 'steam' ? b.r * (2 - f) : b.r * f, b.kind === 'steam' ? b.r * (2 - f) : b.r * f, b.col);
    }
    ctx.globalAlpha = 1;

    ctx.setTransform(view.k, 0, 0, view.k, 0, 0);
    if (mode !== 'play' || !hero) return;
    const king = foes.find((e) => e.kind === 'king' && e.awake && e.hp > 0);
    if (king) {
      const w = Math.min(320, view.w - 40), x = (view.w - w) / 2, y = 74 / (view.k / Math.min(2, devicePixelRatio || 1));
      Art.box(ctx, x, y, w, 24, '#fff6e3', 3, 8); Art.box(ctx, x + 3, y + 3, (w - 6) * king.hp / king.max, 18, king.ghost ? '#7fdcf0' : '#ff8fa6', 0, 6);
      ctx.fillStyle = Art.INK; ctx.font = '700 15px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.fillText('👑 ' + (king.ghost ? T.zombieKing : T.king), view.w / 2, y + 17);
    }
    // an arrow shows the way to the nearest fire when none is on the screen
    let best = null, bd = Infinity;
    for (const e of foes) if (counts(e) && e.hp > 0) { const d = Math.abs(e.x - hero.x); if (d < bd) { bd = d; best = e; } }
    const person = rescue.target(); // or to someone who needs help, or to the tent
    if (person && (person.first || !best || Math.abs(person.x - hero.x) < bd)) best = person;
    if (best && (best.x < cam - 10 || best.x > cam + view.w + 10)) {
      const right = best.x > cam, y = top + 6 * S + 0, push = calm.matches ? 0 : Math.sin(clock * 5) * 4;
      at(right ? view.w - 34 + push : 34 - push, y, right ? 1 : -1, () => { Art.poly(ctx, [[-20, -9], [2, -9], [2, -22], [24, 0], [2, 22], [2, 9], [-20, 9]], '#ffd23f', 3); });
      at(right ? view.w - 74 + push : 74 - push, y + 14, 1, () => { if (best.icon) Art.mini(ctx, best.icon, t); else Art.flame(ctx, 0, 0, 24, 32, t, 1, Art.fire()); });
    }
  }

  // --- menus and texts ----------------------------------------------------------------------
  function show(id) {
    shownAt = performance.now();
    for (const p of ['menu', 'pause', 'result']) $(p).hidden = p !== id;
    const playing = id === null;
    $('hud').hidden = id === 'menu'; $('btnPause').hidden = !playing;
    $('pad').hidden = !playing || !touch;
    if (!playing) { $('toast').hidden = true; const b = $(id).querySelector(id === 'menu' ? '.level' : '.go'); if (b) b.focus({ preventScroll: true }); }
    else if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
  function toast(text, seconds) { $('toast').classList.toggle('low', foes.some((e) => e.kind === 'king' && e.awake && e.hp > 0)); $('toast').textContent = text; $('toast').hidden = false; toastTime = seconds; $('live').textContent = text; }
  function hud() {
    if (!hero) return;
    const n = remaining < 0 ? foes.filter((e) => counts(e) && e.hp > 0).length : remaining;
    const set = (id, text, label) => { $(id).innerHTML = ''; const a = document.createElement('span'); a.setAttribute('aria-hidden', 'true'); a.textContent = text; const b = document.createElement('span'); b.className = 'sr-only'; b.textContent = label; $(id).append(a, b); };
    const two = heroes.length > 1 && !rescue.ride; // on a vehicle the hearts are shared
    heroes.forEach((h, i) => {
      if (h.rider) return;
      const left = Math.max(0, h.hearts), who = two ? T.player.replace('{n}', i + 1) + '. ' : '';
      set(i ? 'hudHearts2' : 'hudHearts', (two ? i + 1 + ' ' : '') + '❤️ ' + left + (h.armor > 0 ? ' 🛡️ ' + h.armor : ''), who + T.hearts.replace('{n}', left) + (h.armor > 0 ? '. ' + T.shield.replace('{n}', h.armor) : ''));
    });
    $('hudHearts2').hidden = !two;
    set('hudBadges', '🎖️ ' + team.badges + '/' + BADGES_FOR_SUIT, T.badges.replace('{n}', team.badges));
    set('hudBombs', '💣 ' + team.bombs, T.balloons.replace('{n}', team.bombs));
    const all = rescue.total, safe = all - rescue.left();
    set('hudFolk', '🧍 ' + safe + '/' + all, T.folkLeft.replace('{n}', safe).replace('{m}', all)); $('hudFolk').hidden = !all;
    set('hudFires', '🔥 ' + n, T.left.replace('{n}', n));
    if (mode === 'play' && clock > 1) $('live').textContent = T.left.replace('{n}', n) + '. ' + (all ? T.folkLeft.replace('{n}', safe).replace('{m}', all) + '. ' : '') + heroes.filter((h) => !h.rider).map((h, i) => (two ? T.player.replace('{n}', i + 1) + '. ' : '') + T.hearts.replace('{n}', Math.max(0, h.hearts))).join('. ');
  }
  function texts() {
    T = TEXTS[save.lang];
    document.documentElement.lang = save.lang; document.title = T.title;
    document.querySelectorAll('[data-t]').forEach((e) => { e.textContent = T[e.dataset.t]; });
    cv.setAttribute('aria-label', T.canvas);
    playersText();
    $('btnEasy').textContent = save.easy ? T.easy : T.normal;
    $('btnMute').textContent = Snd.isMuted() ? T.soundOff : T.soundOn;
    $('btnLang').textContent = T.lang; $('btnLang').lang = save.lang === 'it' ? 'en' : 'it';
    $('btnPause').setAttribute('aria-label', T.bPause);
    document.querySelectorAll('#pad button').forEach((b) => b.setAttribute('aria-label', T['b' + b.dataset.key[0].toUpperCase() + b.dataset.key.slice(1)]));
    $('levels').replaceChildren(...LEVELS.map((l, i) => {
      const b = document.createElement('button'), n = save.stars[i]; // every level is open from the start
      b.type = 'button'; b.className = 'level';
      b.setAttribute('aria-label', `${i + 1}. ${nameOf(i)}: ${T.stars.replace('{n}', n)}`);
      for (const [cls, text] of [['icon', l.icon], ['', nameOf(i)], ['stars', '★'.repeat(n) + '☆'.repeat(3 - n)]]) { const s = document.createElement('span'); s.className = cls; s.textContent = text; b.append(s); }
      b.onclick = () => { Snd.unlock(); Snd.sfx('ui'); begin(i); };
      return b;
    }));
  }
  function playersText() { $('btnPlayers').textContent = T.players.replace('{n}', save.two ? 2 : 1); $('keys').textContent = save.two ? T.keysTwo : T.keys; }
  function menu() { mode = 'menu'; Snd.water(false); texts(); show('menu'); }
  function pause(on) {
    if (on && mode === 'play') { mode = 'pause'; Snd.water(false); letGo(); show('pause'); $('live').textContent = T.paused; }
    else if (!on && mode === 'pause') {
      if (heroes.length > 1 && !pads().length) { heroes.pop(); hero = heroes[0]; if (hero.down) soak(hero, RESCUE); hud(); } // the controller is gone: player 1 goes on alone
      mode = 'play'; show(null);
    }
  }
  function mute() { Snd.toggleMute(); $('btnMute').textContent = Snd.isMuted() ? T.soundOff : T.soundOn; }

  // --- controls --------------------------------------------------------------------------------
  let shownAt = 0;
  let touch = matchMedia('(pointer: coarse)').matches;
  // X, Y and V go by the letter printed on the key, the rest by its place on the keyboard.
  const KEYMAP = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', Space: 'spray' };
  const LETTERS = { x: 'spray', c: 'jump', y: 'jump', v: 'bomb' };
  const action = (e) => LETTERS[(e.key || '').toLowerCase()] || KEYMAP[e.code];
  function press(k, on, held = keys) { if (on && k === 'jump' && !held.jump) for (const h of heroes) if (h.keys === held) h.buffer = 0.13; held[k] = on; }
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyM' && !e.repeat) return mute();
    if ((e.code === 'KeyP' || e.code === 'Escape') && !e.repeat) return pause(mode === 'play');
    const k = action(e);
    if (mode !== 'play') { if (e.code.startsWith('Arrow')) { e.preventDefault(); walkMenu(k); } return; }
    if (!k) return;
    if (e.code === 'Space' && document.activeElement && document.activeElement.tagName === 'BUTTON') return; // Space on a focused button presses it
    e.preventDefault(); Snd.unlock();
    if (!e.repeat) press(k, true);
  });
  addEventListener('keyup', (e) => { const k = action(e); if (k) press(k, false); });

  // In the menus the arrows (or the controller) move to the nearest button that way.
  function walkMenu(way) {
    const panel = document.querySelector('.panel:not([hidden])');
    if (!panel) return;
    const all = [...panel.querySelectorAll('button:not(:disabled), a')].filter((b) => b.offsetParent), now = document.activeElement;
    if (!(now instanceof HTMLElement) || !all.includes(now)) { if (all[0]) all[0].focus(); return; }
    const mid = (b) => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [x, y] = mid(now);
    let best = null, bd = Infinity;
    for (const b of all) {
      const [bx, by] = mid(b), flat = way === 'left' || way === 'right', sign = way === 'left' || way === 'up' ? -1 : 1;
      const along = (flat ? bx - x : by - y) * sign, across = Math.abs(flat ? by - y : bx - x);
      if (along > 6 && along + across * (flat ? 4 : 1) < bd) { bd = along + across * (flat ? 4 : 1); best = b; }
    }
    if (best) best.focus();
  }

  // Controller, read once per frame. X: water, Y: jump, B: water bomb; A also jumps and confirms in the menus.
  // With two players the first controller is player 2, and a second one can stand in for the keyboard.
  const pads = () => [...(navigator.getGamepads ? navigator.getGamepads() : [])].filter((p) => p && p.connected);
  const pad1 = {}, pad2 = {};
  let padMode = '';
  function readPads() {
    const all = pads();
    // Whatever is still held when play starts counts at once, except the button that pressed the menu.
    if (mode !== padMode) { padMode = mode; if (mode === 'play') for (const k of ['left', 'right', 'up', 'down', 'spray']) pad1[k] = pad2[k] = false; }
    if (save.two && mode === 'play' && heroes.length < 2 && !ending && all.length) join();
    readPad(save.two ? all.slice(1) : all, pad1, keys);
    readPad(save.two ? all.slice(0, 1) : [], pad2, keys2);
  }
  function readPad(list, pad, held) {
    const now = { left: false, right: false, up: false, down: false, spray: false, jump: false, bomb: false, ok: false, back: false, start: false };
    for (const p of list) {
      const b = (i) => !!p.buttons[i] && p.buttons[i].pressed, ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      now.left ||= b(14) || ax < -0.4; now.right ||= b(15) || ax > 0.4;
      now.up ||= b(12) || ay < -0.55; now.down ||= b(13) || ay > 0.55;
      now.spray ||= b(2) || b(7); now.jump ||= b(3) || b(0); now.bomb ||= b(1) || b(5);
      now.ok ||= b(0); now.back ||= b(1); now.start ||= b(9);
    }
    for (const k in now) {
      if (now[k] === !!pad[k]) continue;
      pad[k] = now[k];
      if (k in held) { if (mode === 'play') press(k, now[k], held); else if (now[k] && !['jump', 'spray', 'bomb'].includes(k)) walkMenu(k); }
      if (!now[k]) continue;
      Snd.unlock();
      if (k === 'start') pause(mode === 'play');
      else if (k === 'back' && mode === 'pause') pause(false);
      else if (k === 'ok' && mode !== 'play' && mode === padMode && performance.now() - shownAt > 500) { const f = document.activeElement; if (f instanceof HTMLElement && f.closest('.panel')) f.click(); else walkMenu('down'); }
    }
  }
  addEventListener('gamepaddisconnected', () => pause(true));

  addEventListener('blur', () => pause(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(true); });
  addEventListener('contextmenu', (e) => { if (mode === 'play') e.preventDefault(); });

  cv.addEventListener('pointerdown', (e) => {
    Snd.unlock();
    if (e.pointerType === 'mouse') { if (mode === 'play') press('spray', true); }
    else if (!touch) { touch = true; $('pad').hidden = mode !== 'play'; }
  });
  addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') press('spray', false); });
  // One finger may slide from one button to the next without lifting.
  const fingers = new Map();
  const under = (e) => { const b = document.elementFromPoint(e.clientX, e.clientY); return b instanceof HTMLElement && b.closest('#pad') && b.dataset.key ? b.dataset.key : null; };
  function finger(id, key) {
    const old = fingers.get(id) || null;
    if (old === key) return;
    if (key) fingers.set(id, key); else fingers.delete(id);
    if (old && ![...fingers.values()].includes(old)) press(old, false);
    if (key) press(key, true);
    document.querySelectorAll('#pad button').forEach((b) => b.classList.toggle('on', [...fingers.values()].includes(b.dataset.key)));
  }
  $('pad').addEventListener('pointerdown', (e) => { e.preventDefault(); Snd.unlock(); if (e.target instanceof Element && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); finger(e.pointerId, under(e)); });
  addEventListener('pointermove', (e) => { if (fingers.has(e.pointerId)) finger(e.pointerId, under(e)); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, (e) => finger(e.pointerId, null));

  const click = (id, fn) => { $(id).onclick = () => { Snd.unlock(); Snd.sfx('ui'); fn(); }; };
  click('btnPause', () => pause(true)); click('pauseGo', () => pause(false)); click('pauseRetry', () => begin(index)); click('pauseMenu', menu); click('resMenu', menu);
  click('btnEasy', () => { save.easy = !save.easy; store(); $('btnEasy').textContent = save.easy ? T.easy : T.normal; });
  click('btnPlayers', () => { save.two = !save.two; store(); playersText(); if (save.two) Object.assign(pad2, pad1); else Object.assign(pad1, pad2); }); // a held button does not press twice
  click('btnMute', mute);
  click('btnLang', () => { save.lang = save.lang === 'it' ? 'en' : 'it'; store(); texts(); $('btnLang').focus(); });

  // --- main loop ----------------------------------------------------------------------------------
  let last = 0, owed = 0;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    readPads();
    if (mode === 'play') { owed += dt; while (owed >= STEP && mode === 'play') { step(STEP); owed -= STEP; } } else if (mode === 'menu') { clock += dt; cam = calm.matches ? 0 : (Math.sin(clock * 0.08) + 1) * Math.max(0, world.w - view.w) / 2; }
    draw();
    requestAnimationFrame(frame);
  }
  addEventListener('resize', resize);
  resize();
  populate(); // the farm behind the menu
  menu();
  requestAnimationFrame(frame);

  // Test door, open only on this computer with #test in the address: lets a script play the levels fast.
  if (location.hash === '#test' && ['localhost', '127.0.0.1'].includes(location.hostname)) {
    window.PompiereTest = { begin, join, keys, press, step, draw, tile, view: () => view, state: () => ({ mode, index, hero, heroes, team, keys2, foes, globs, items, pets, rescue, level, remaining, cam, clock }), setEasy: (v) => { save.easy = v; }, setTwo: (v) => { save.two = v; }, hurt: (h) => { hero = h; hurt(h.x); hero = heroes[0]; } };
  }
})();
