// Cucina Pasticcio: what the player sees and touches. The rules are in rules.js, the sounds in audio.js.
// Everything is saved in this browser only (name, stars, language): nothing is sent anywhere.
(function () {
  'use strict';
  const R = window.CucinaRules;
  const A = window.CucinaAudio;
  const Art = window.CucinaArt;
  const SAVE_KEY = 'cucina-pasticcio-save';
  const NAME_KEY = 'cucina-pasticcio-name';
  const LANG_KEY = 'killsta-lang'; // the same choice as the KillSta Games site
  const NAME_MAX = 12;

  const TEXT = {
    it: {
      title: 'Cucina Pasticcio',
      askName: 'Come ti chiami, chef?',
      nameHint: 'Puoi usare un soprannome. Il nome resta solo su questo dispositivo.',
      nameOk: 'Avanti',
      nameSkip: 'Salta',
      defaultName: 'Chef',
      hello: 'Ciao, chef {name}!',
      chooseDay: 'Scegli il giorno:',
      how1: 'Arriva un cliente e chiede un piatto.',
      how2: 'Acchiappa gli ingredienti che volano e portali al cliente, nell\'ordine giusto.',
      how3: 'Se tre clienti se ne vanno arrabbiati, la giornata finisce.',
      changeName: 'Cambia nome',
      langButton: 'English',
      soundOn: 'Suoni: sì',
      soundOff: 'Suoni: no',
      day: 'Giorno {n}',
      newRecipe: 'Nuova ricetta di oggi:',
      tipOne: 'Acchiappa un ingrediente col dito e trascinalo sul cliente. Segui l\'ordine da sinistra a destra.',
      tipTwo: 'Adesso arrivano due clienti insieme: porta ogni ingrediente al cliente giusto.',
      tipThree: 'Adesso arrivano tre clienti insieme! Guarda chi ha meno pazienza.',
      tipJoke: 'Attenzione agli scherzi: nel piatto non ci va tutto!',
      start: 'Via!',
      menu: 'Menu',
      paused: 'Pausa',
      resume: 'Continua',
      nextDay: 'Giorno dopo',
      retry: 'Riprova',
      pauseLabel: 'Pausa',
      winTitle: 'Giornata finita!',
      loseTitle: 'Troppi clienti arrabbiati!',
      finalTitle: 'Che chef, {name}!',
      resWin: 'Bravo, {name}! Piatti serviti: {served} · Punti: {score}',
      resLose: 'Coraggio, {name}: riprova! Piatti serviti: {served}',
      resFinal: 'Hai finito tutti i giorni! Piatti serviti: {served} · Punti: {score}',
      best: 'Il tuo record in questo giorno: {best} punti',
      moreStars: 'Per {n} stelle servi {dishes} piatti.',
      hi: ['Ho fame!', 'Buongiorno!', 'Presto, presto!', 'Che profumino!'],
      wrong: ['Ma no!', 'Non così!', 'Ops!'],
      joke: ['Bleah!', 'Che schifo!', 'Ma è uno scherzo?'],
    },
    en: {
      title: 'Kitchen Rebelot',
      askName: 'What is your name, chef?',
      nameHint: 'A nickname is fine. The name stays on this device only.',
      nameOk: 'Next',
      nameSkip: 'Skip',
      defaultName: 'Chef',
      hello: 'Hello, chef {name}!',
      chooseDay: 'Choose the day:',
      how1: 'A customer comes in and asks for a dish.',
      how2: 'Catch the flying ingredients and carry them to the customer, in the right order.',
      how3: 'If three customers leave angry, the day is over.',
      changeName: 'Change name',
      langButton: 'Italiano',
      soundOn: 'Sound: on',
      soundOff: 'Sound: off',
      day: 'Day {n}',
      newRecipe: 'Today\'s new recipe:',
      tipOne: 'Catch an ingredient with your finger and drag it onto the customer. Follow the order from left to right.',
      tipTwo: 'Now two customers come at once: carry each ingredient to the right customer.',
      tipThree: 'Now three customers come at once! Watch who is running out of patience.',
      tipJoke: 'Watch out for jokes: not everything belongs on a plate!',
      start: 'Go!',
      menu: 'Menu',
      paused: 'Paused',
      resume: 'Resume',
      nextDay: 'Next day',
      retry: 'Try again',
      pauseLabel: 'Pause',
      winTitle: 'Day done!',
      loseTitle: 'Too many angry customers!',
      finalTitle: 'What a chef, {name}!',
      resWin: 'Well done, {name}! Dishes served: {served} · Points: {score}',
      resLose: 'Come on, {name}: try again! Dishes served: {served}',
      resFinal: 'You finished every day! Dishes served: {served} · Points: {score}',
      best: 'Your record for this day: {best} points',
      moreStars: 'For {n} stars serve {dishes} dishes.',
      hi: ['I\'m hungry!', 'Good morning!', 'Quick, quick!', 'Smells good!'],
      wrong: ['Oh no!', 'Not like that!', 'Oops!'],
      joke: ['Yuck!', 'Gross!', 'Is this a joke?'],
    },
  };

  // ---- small helpers -------------------------------------------------------------------------
  const $ = (id) => document.getElementById(id);
  const read = (key) => { try { return localStorage.getItem(key); } catch (e) { return null; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch (e) { /* storage blocked */ } };
  const anyOf = (list) => list[Math.floor(Math.random() * list.length)];
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const art = (kind, id, className) => Art.node(kind, id, className);
  const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const centre = (node) => { const box = node.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2 }; };

  // Stars and coloured confetti bursting out of a point of the screen.
  const CONFETTI = ['#ffc93c', '#e5484d', '#4a90e2', '#6cc04a', '#ff9ec4'];
  function burst(x, y, count) {
    if (calm || !document.body.animate) return;
    for (let i = 0; i < count; i++) {
      const bit = i % 3 === 0 ? art('symbol', 'star', 'bit') : el('span', 'bit dot');
      if (i % 3 !== 0) bit.style.background = CONFETTI[i % CONFETTI.length];
      bit.style.left = x + 'px';
      bit.style.top = y + 'px';
      document.body.appendChild(bit);
      const angle = Math.random() * Math.PI * 2;
      const far = 50 + Math.random() * 80;
      bit.animate([
        { transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + Math.cos(angle) * far + 'px), calc(-50% + ' + (Math.sin(angle) * far + 40) + 'px)) scale(1) rotate(' + (Math.random() * 540 - 270) + 'deg)', opacity: 0 },
      ], { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => bit.remove();
    }
  }

  // Plays a short CSS animation again even if it has just been played.
  function flash(node, className) {
    node.classList.remove(className);
    void node.offsetWidth;
    node.classList.add(className);
  }

  // ---- what is remembered --------------------------------------------------------------------
  let lang = read(LANG_KEY);
  if (lang !== 'it' && lang !== 'en') lang = (navigator.language || 'it').toLowerCase().startsWith('it') ? 'it' : 'en';
  let playerName = (read(NAME_KEY) || '').slice(0, NAME_MAX);
  const save = { stars: {}, best: {} };
  try {
    const stored = JSON.parse(read(SAVE_KEY));
    if (stored && typeof stored === 'object') {
      Object.assign(save.stars, stored.stars);
      Object.assign(save.best, stored.best);
    }
  } catch (e) { /* no save yet, or unreadable: start fresh */ }

  const starsOf = (day) => Number(save.stars[day]) || 0;
  const unlocked = (day) => day === 1 || starsOf(day - 1) > 0;

  function t(key, values) {
    let text = TEXT[lang][key];
    Object.keys(values || {}).forEach((name) => { text = text.replace('{' + name + '}', values[name]); });
    return text;
  }
  const chef = () => playerName || t('defaultName');
  const nameOf = (thing) => thing[lang];

  // ---- screens -------------------------------------------------------------------------------
  const SCREENS = ['name', 'menu', 'intro', 'play', 'pause', 'result'];
  // The kitchen stays visible behind the pause and result panels.
  function show(screen) {
    const keepPlay = screen === 'pause' || screen === 'result';
    SCREENS.forEach((id) => { $(id).hidden = id !== screen && !(id === 'play' && keepPlay); });
    if (screen !== 'play' && screen !== 'name') {
      const panel = $(screen);
      panel.tabIndex = -1;
      panel.focus({ preventScroll: true });
    }
  }

  function applyLanguage() {
    document.documentElement.lang = lang;
    document.title = t('title');
    document.querySelectorAll('[data-t]').forEach((node) => { node.textContent = t(node.dataset.t); });
    $('btnLang').textContent = t('langButton');
    $('btnMute').textContent = t(A.isMuted() ? 'soundOff' : 'soundOn');
    $('btnMute').setAttribute('aria-pressed', String(!A.isMuted()));
    $('btnPause').setAttribute('aria-label', t('pauseLabel'));
  }

  // A row of three stars, gold for the ones earned.
  function starRow(earned, className, starClass) {
    const row = el('span', className);
    for (let i = 0; i < 3; i++) {
      const star = art('symbol', i < earned ? 'star' : 'starOff', starClass + (i < earned ? ' won' : ''));
      star.style.animationDelay = (0.25 + i * 0.3) + 's';
      row.appendChild(star);
    }
    return row;
  }

  function showMenu() {
    stopLoop();
    $('hello').textContent = t('hello', { name: chef() });
    const grid = $('days');
    grid.textContent = '';
    for (let day = 1; day <= R.DAYS; day++) {
      const open = unlocked(day);
      const button = el('button', 'day');
      button.type = 'button';
      button.disabled = !open;
      button.setAttribute('aria-label', t('day', { n: day }));
      button.appendChild(open ? el('b', '', String(day)) : art('symbol', 'lock', 'lockart'));
      button.appendChild(open ? starRow(starsOf(day), 'mini', '') : el('span', 'mini'));
      button.onclick = () => showIntro(day);
      grid.appendChild(button);
    }
    show('menu');
  }

  function askName() {
    $('nameInput').value = playerName;
    show('name');
  }

  function keepName(value) {
    playerName = value.trim().slice(0, NAME_MAX);
    write(NAME_KEY, playerName);
    showMenu();
  }

  let chosenDay = 1;
  function showIntro(day) {
    A.unlock();
    A.sfx('ui');
    chosenDay = day;
    const plan = R.dayPlan(day);
    const recipe = R.RECIPES[day - 1];
    $('introTitle').textContent = t('day', { n: day });
    $('introDish').replaceChildren(art('dish', recipe.id), el('span', '', nameOf(recipe)));
    const steps = $('introSteps');
    steps.textContent = '';
    recipe.steps.forEach((id, index) => {
      if (index) steps.appendChild(el('i', 'sep', '+'));
      const step = el('span', 'introstep');
      step.style.animationDelay = (0.15 + index * 0.12) + 's';
      step.append(art('ingredient', id), el('span', '', nameOf(R.INGREDIENTS[id])));
      steps.appendChild(step);
    });
    const tip = day === 1 ? 'tipOne' : day === 2 ? 'tipJoke'
      : plan.maxOrders > R.dayPlan(day - 1).maxOrders ? (plan.maxOrders === 2 ? 'tipTwo' : 'tipThree') : '';
    $('introTip').textContent = tip ? t(tip) : '';
    show('intro');
  }

  // ---- the kitchen ---------------------------------------------------------------------------
  let game = null;
  let running = false;
  let frameId = 0;
  let lastTime = 0;
  let lastSecond = 0;
  const cards = new Map(); // order id -> { card, steps, fill, say }
  const shown = {}; // what the top bar shows now, so it is redrawn only when it changes

  function startDay(day) {
    A.unlock();
    game = R.createGame(day);
    lastSecond = R.DAY_SECONDS;
    shown.score = shown.strikes = null;
    cards.clear();
    $('orders').textContent = '';
    held = null;
    flyers.length = 0;
    $('sky').textContent = '';
    game.plan.shelf.forEach(addFlyer);
    show('play');
    measureSky();
    flyers.forEach((flyer) => { launch(flyer); place(flyer); });
    draw();
    startLoop();
  }

  function startLoop() {
    running = true;
    lastTime = performance.now();
    cancelAnimationFrame(frameId);
    frameId = requestAnimationFrame(frame);
  }

  function stopLoop() {
    running = false;
    cancelAnimationFrame(frameId);
  }

  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    handle(R.tick(game, dt));
    moveFlyers(dt);
    draw();
    if (running) frameId = requestAnimationFrame(frame);
  }

  // ---- flying ingredients ----------------------------------------------------------------------
  // Every ingredient of the day floats around the space under the counter (the "sky").
  // The player catches one with a finger or the mouse, carries it and lets it go on a customer.
  const flyers = []; // { id, node, x, y, vx, vy, spin, turn, held }: x and y are measured inside the sky
  let sky = { left: 0, top: 0, w: 0, h: 0 };
  let held = null; // what is in the player's hand: { flyer, dx, dy, target }
  const PULL_BACK = 520; // pixels a second: how fast a lost ingredient comes back into the sky

  function measureSky() {
    const box = $('sky').getBoundingClientRect();
    sky = { left: box.left, top: box.top, w: box.width, h: box.height };
  }

  function place(flyer) {
    flyer.node.style.transform = 'translate3d(' + flyer.x + 'px,' + flyer.y + 'px,0) rotate(' + flyer.spin + 'deg)';
  }

  // A new random place, direction and speed. Later days are a little faster.
  function launch(flyer) {
    const speed = (38 + game.plan.day * 6) * (0.75 + Math.random() * 0.5);
    const angle = Math.random() * Math.PI * 2;
    flyer.vx = Math.cos(angle) * speed;
    flyer.vy = Math.sin(angle) * speed;
    flyer.turn = (Math.random() - 0.5) * 50;
    flyer.spin = (Math.random() - 0.5) * 30;
    flyer.x = Math.random() * Math.max(0, sky.w - flyer.node.offsetWidth);
    flyer.y = Math.random() * Math.max(0, sky.h - flyer.node.offsetHeight);
  }

  // Bounces off one pair of walls; an ingredient left outside is pulled back in.
  function bounce(position, speed, max, dt) {
    if (position < 0) return [Math.min(0, position + PULL_BACK * dt), Math.abs(speed)];
    if (position > max) return [Math.max(max, position - PULL_BACK * dt), -Math.abs(speed)];
    return [position, speed];
  }

  function moveFlyers(dt) {
    measureSky(); // the sky shrinks and grows as customers come and go
    flyers.forEach((flyer) => {
      if (flyer.held) return;
      [flyer.x, flyer.vx] = bounce(flyer.x + flyer.vx * dt, flyer.vx, Math.max(0, sky.w - flyer.node.offsetWidth), dt);
      [flyer.y, flyer.vy] = bounce(flyer.y + flyer.vy * dt, flyer.vy, Math.max(0, sky.h - flyer.node.offsetHeight), dt);
      flyer.spin += flyer.turn * dt;
      if (Math.abs(flyer.spin) > 18) flyer.turn = -Math.sign(flyer.spin) * Math.abs(flyer.turn);
      place(flyer);
    });
  }

  // The customer under the finger, if any, lights up.
  function aim(x, y) {
    let target = null;
    cards.forEach((view, id) => {
      const box = view.card.getBoundingClientRect();
      const over = x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
      view.card.classList.toggle('over', over);
      if (over) target = id;
    });
    held.target = target;
  }

  // The player opens the hand: on a customer the ingredient goes on the plate, anywhere else it flies again.
  function letGo(give) {
    if (!held) return;
    const flyer = held.flyer;
    const target = held.target;
    held = null;
    flyer.held = false;
    flyer.node.classList.remove('held');
    cards.forEach((view) => view.card.classList.remove('over'));
    if (!give || target === null || !R.select(game, target)) return;
    const events = R.tap(game, flyer.id);
    const good = events.some((event) => event.type === 'good');
    handle(events);
    if (good) launch(flyer); // it is on the plate: a new one appears somewhere in the sky
    flash(flyer.node, good ? 'fresh' : 'no');
    place(flyer);
    draw();
  }

  function addFlyer(id) {
    const ingredient = R.INGREDIENTS[id];
    const node = el('button', 'ing');
    node.type = 'button';
    node.setAttribute('aria-label', nameOf(ingredient));
    node.append(art('ingredient', id), el('small', '', nameOf(ingredient)));
    const flyer = { id, node, x: 0, y: 0, vx: 0, vy: 0, spin: 0, turn: 0, held: false };
    node.addEventListener('pointerdown', (event) => {
      if (!running || held) return;
      event.preventDefault();
      A.unlock();
      A.sfx('ui');
      measureSky();
      held = { flyer, dx: event.clientX - sky.left - flyer.x, dy: event.clientY - sky.top - flyer.y, target: null };
      flyer.held = true;
      node.classList.add('held');
      try { node.setPointerCapture(event.pointerId); } catch (e) { /* the finger is already gone */ }
    });
    node.addEventListener('pointermove', (event) => {
      if (!held || held.flyer !== flyer) return;
      flyer.x = event.clientX - sky.left - held.dx;
      flyer.y = event.clientY - sky.top - held.dy;
      place(flyer);
      aim(event.clientX, event.clientY);
    });
    node.addEventListener('pointerup', () => { if (held && held.flyer === flyer) letGo(true); });
    node.addEventListener('pointercancel', () => { if (held && held.flyer === flyer) letGo(false); });
    // From the keyboard (no finger to drag with): Enter gives the ingredient to the chosen customer.
    node.onclick = (event) => { if (event.detail === 0 && running) { handle(R.tap(game, id)); draw(); } };
    flyers.push(flyer);
    $('sky').appendChild(node);
  }

  function addCard(order) {
    const card = el('button', 'order');
    card.type = 'button';
    const names = order.recipe.steps.map((id) => nameOf(R.INGREDIENTS[id])).join(', ');
    card.setAttribute('aria-label', nameOf(order.recipe) + ': ' + names);
    card.dataset.mood = 'happy';
    const dish = el('span', 'dishrow');
    dish.append(art('dish', order.recipe.id), el('span', '', nameOf(order.recipe)));
    const steps = el('span', 'steps');
    order.recipe.steps.forEach((id) => {
      const step = el('span', 'step');
      step.appendChild(art('ingredient', id));
      steps.appendChild(step);
    });
    const bar = el('span', 'patience');
    const fill = el('i');
    bar.appendChild(fill);
    const say = el('span', 'say', anyOf(TEXT[lang].hi));
    say.setAttribute('aria-live', 'polite'); // what the customer says is read aloud too
    const ticket = el('span', 'ticket');
    ticket.append(dish, steps, bar, say);
    card.append(ticket, art('customer', order.customer, 'guest'));
    card.onclick = () => { if (R.select(game, order.id)) { A.sfx('ui'); draw(); } };
    cards.set(order.id, { card, steps, fill, say });
    $('orders').appendChild(card);
  }

  // The card stays for a moment while its goodbye animation plays.
  function dropCard(order, className) {
    const view = cards.get(order.id);
    if (!view) return;
    cards.delete(order.id);
    view.card.disabled = true;
    view.card.classList.remove('sel');
    view.card.classList.add('gone', className);
    setTimeout(() => view.card.remove(), 700);
    return view;
  }

  function handle(events) {
    events.forEach((event) => {
      const view = event.order && cards.get(event.order.id);
      if (event.type === 'spawn') {
        addCard(event.order);
        A.sfx('bell');
      } else if (event.type === 'good') {
        A.sfx('good');
        if (view) flash(view.steps.children[event.order.done - 1], 'pop');
      } else if (event.type === 'bad') {
        A.sfx(event.joke ? 'yuck' : 'bad');
        if (view) {
          view.say.textContent = anyOf(TEXT[lang][event.joke ? 'joke' : 'wrong']);
          flash(view.card, 'shake');
        }
      } else if (event.type === 'served') {
        A.sfx('served');
        const gone = dropCard(event.order, 'happy');
        if (gone) {
          gone.card.dataset.mood = 'yum';
          const points = el('span', 'float', '+' + event.points);
          points.appendChild(art('symbol', 'star'));
          gone.card.appendChild(points);
          const spot = centre(gone.card);
          burst(spot.x, spot.y, 12);
        }
      } else if (event.type === 'left') {
        A.sfx('left');
        const gone = dropCard(event.order, 'angry');
        if (gone) gone.card.dataset.mood = 'angry';
      } else if (event.type === 'over') {
        finish();
      }
    });
  }

  function draw() {
    $('hudDay').textContent = t('day', { n: game.plan.day });
    if (shown.score !== game.score) {
      if (shown.score !== null) flash($('hudScore'), 'pop');
      shown.score = game.score;
      $('hudScoreText').textContent = game.score;
    }
    if (shown.strikes !== game.strikes) {
      const hearts = $('hudHearts');
      const firstLost = R.MAX_STRIKES - game.strikes;
      hearts.textContent = '';
      for (let i = 0; i < R.MAX_STRIKES; i++) {
        // Only the heart just lost gets the little jump.
        const jump = i === firstLost && shown.strikes !== null ? 'lost' : '';
        hearts.appendChild(art('symbol', i < firstLost ? 'heart' : 'heartOff', jump));
      }
      shown.strikes = game.strikes;
    }
    const seconds = Math.ceil(game.timeLeft);
    $('hudTimeText').textContent = seconds;
    $('hudTimeFill').style.width = (100 * game.timeLeft / R.DAY_SECONDS) + '%';
    $('hudTime').classList.toggle('low', seconds <= 10);
    if (seconds !== lastSecond) {
      lastSecond = seconds;
      if (seconds <= 10 && seconds > 0 && !game.over) A.sfx('tick');
    }

    game.orders.forEach((order) => {
      const view = cards.get(order.id);
      if (!view) return;
      const selected = order.id === game.selected;
      const left = order.patience / order.maxPatience;
      view.card.classList.toggle('sel', selected);
      view.card.setAttribute('aria-pressed', String(selected));
      Array.from(view.steps.children).forEach((step, index) => {
        step.classList.toggle('done', index < order.done);
        step.classList.toggle('next', index === order.done);
      });
      view.fill.style.width = Math.max(0, 100 * left) + '%';
      const mood = left > 0.6 ? 'happy' : left > 0.3 ? 'neutral' : 'angry';
      if (view.card.dataset.mood !== mood) view.card.dataset.mood = mood;
    });
  }

  function pause() {
    if (!running) return;
    letGo(false);
    stopLoop();
    show('pause');
  }

  function resume() {
    show('play');
    startLoop();
  }

  function finish() {
    letGo(false);
    stopLoop();
    const day = game.plan.day;
    const stars = R.starsFor(game);
    const won = stars > 0;
    if (stars > starsOf(day)) save.stars[day] = stars;
    if (won && game.score > (Number(save.best[day]) || 0)) save.best[day] = game.score;
    write(SAVE_KEY, JSON.stringify(save));

    const last = day === R.DAYS;
    const values = { name: chef(), served: game.served, score: game.score };
    $('resTitle').textContent = t(!won ? 'loseTitle' : last ? 'finalTitle' : 'winTitle', values);
    $('resStars').replaceChildren(...starRow(stars, '', 'bigstar').children);
    const guest = $('resGuest');
    guest.dataset.mood = won ? 'yum' : 'angry';
    guest.replaceChildren(art('customer', anyOf(R.CUSTOMERS)));
    let text = t(!won ? 'resLose' : last ? 'resFinal' : 'resWin', values);
    if (won && stars < 3) text += ' ' + t('moreStars', { n: stars + 1, dishes: game.plan.stars[stars] });
    $('resText').textContent = text;
    const best = Number(save.best[day]) || 0;
    $('resBest').textContent = best ? t('best', { best }) : '';
    $('resNext').hidden = !won || last;
    A.sfx(won ? 'win' : 'lose');
    // A short wait, so the last customer's goodbye is seen before the panel covers it.
    setTimeout(() => {
      show('result');
      if (stars === 3) [0.2, 0.5, 0.8].forEach((part, i) => setTimeout(() => burst(window.innerWidth * part, window.innerHeight * 0.3, 14), 900 + i * 180));
    }, 800);
  }

  // ---- buttons -------------------------------------------------------------------------------
  $('nameForm').onsubmit = (event) => { event.preventDefault(); A.unlock(); keepName($('nameInput').value); };
  $('nameSkip').onclick = () => { A.unlock(); keepName(''); };
  $('btnName').onclick = askName;
  $('btnLang').onclick = () => {
    lang = lang === 'it' ? 'en' : 'it';
    write(LANG_KEY, lang);
    applyLanguage();
    showMenu();
  };
  $('btnMute').onclick = () => {
    A.unlock();
    A.toggleMute();
    $('btnMute').textContent = t(A.isMuted() ? 'soundOff' : 'soundOn');
    $('btnMute').setAttribute('aria-pressed', String(!A.isMuted()));
    A.sfx('ui');
  };
  $('introGo').onclick = () => startDay(chosenDay);
  $('introBack').onclick = showMenu;
  $('btnPause').onclick = pause;
  $('pauseGo').onclick = resume;
  $('pauseMenu').onclick = showMenu;
  $('resNext').onclick = () => showIntro(game.plan.day + 1);
  $('resRetry').onclick = () => startDay(game.plan.day);
  $('resMenu').onclick = showMenu;

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' && event.key.toLowerCase() !== 'p') return;
    if (event.target === $('nameInput')) return;
    if (running) pause();
    else if (!$('pause').hidden) resume();
  });
  // The green frame around the chosen customer is only for who plays from the keyboard.
  document.addEventListener('keydown', (event) => { if (event.key === 'Tab') document.body.classList.add('keys'); });
  // The clock stops when the player leaves the page or locks the phone.
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  document.querySelectorAll('[data-art]').forEach((node) => {
    const parts = node.dataset.art.split(':');
    node.innerHTML = Art.html(parts[0], parts[1]);
  });
  applyLanguage();
  if (read(NAME_KEY) === null) askName(); else showMenu();
})();
