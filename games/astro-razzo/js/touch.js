// On-screen controls for phones and tablets. They press the same keys as the keyboard
// (keydown/keyup events with the same e.code), so the game logic stays in one place.
//   1 player : left stick = move, right = 🔥 fire (hold) and 🥤 Super Burp.
//   2 players: left stick = player 1, right stick = player 2; holding a stick also fires.
//   Two phones (js/net.js): each phone gets the 1-player layout for its own rocket.
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);

  // "The screen does not turn" button: full screen, then ask the phone to lock it sideways.
  $('rotateGo').addEventListener('click', () => {
    const el = document.documentElement;
    const lock = () => { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {}); };
    if (el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().then(lock).catch(lock);
    else lock();
  });

  if (!matchMedia('(pointer: coarse)').matches) return; // keyboard and mouse only: no on-screen controls
  const root = $('touch');
  const astro = window.__astro;
  if (!root || !astro) return;
  const G = astro.G;

  function press(code, down) {
    dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', { code, bubbles: true, cancelable: true }));
  }
  function tap(code) { press(code, true); press(code, false); }

  function el(cls, text) {
    const d = document.createElement('div');
    d.className = 'ctl ' + cls;
    if (text) d.textContent = text;
    root.appendChild(d);
    return d;
  }

  // Follows one finger on an element from touch to release, even if it slides off.
  function track(node, onDown, onMove, onUp) {
    let id = null;
    node.addEventListener('pointerdown', (e) => {
      if (id !== null) return;
      id = e.pointerId;
      try { node.setPointerCapture(id); } catch (err) { /* pointer already gone */ }
      node.classList.add('on');
      onDown(e);
      e.preventDefault();
    });
    node.addEventListener('pointermove', (e) => { if (e.pointerId === id && onMove) onMove(e); });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      node.classList.remove('on');
      onUp(e);
    };
    node.addEventListener('pointerup', end);
    node.addEventListener('pointercancel', end);
    node.addEventListener('lostpointercapture', end);
  }

  // Stick with 8 directions. codes = {l, r, u, d, fire?}
  function stick(side, cls, codes) {
    const base = el('stick ' + side + ' ' + cls);
    const knob = document.createElement('div');
    knob.className = 'knob';
    base.appendChild(knob);
    const held = { l: false, r: false, u: false, d: false };
    function set(dir, on) { if (held[dir] !== on) { held[dir] = on; press(codes[dir], on); } }
    function move(e) {
      const b = base.getBoundingClientRect();
      const r = b.width / 2;
      let dx = (e.clientX - b.left - r) / r, dy = (e.clientY - b.top - r) / r;
      const len = Math.hypot(dx, dy);
      if (len > 1) { dx /= len; dy /= len; }
      knob.style.transform = 'translate(' + dx * r * 0.6 + 'px,' + dy * r * 0.6 + 'px)';
      const dead = 0.3;
      set('l', dx < -dead); set('r', dx > dead); set('u', dy < -dead); set('d', dy > dead);
    }
    track(base, (e) => { if (codes.fire) press(codes.fire, true); move(e); }, move, () => {
      knob.style.transform = '';
      for (const k in held) set(k, false);
      if (codes.fire) press(codes.fire, false);
    });
  }

  function button(cls, text, onDown, onUp) {
    const b = el('btn ' + cls, text);
    track(b, onDown, null, onUp || (() => {}));
    return b;
  }

  let layout = 0;
  function build(n) {
    root.textContent = '';
    if (n === 2) {
      stick('left', 'p1', { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown', fire: 'Space' });
      stick('right', 'p2', { l: 'KeyA', r: 'KeyD', u: 'KeyW', d: 'KeyS', fire: 'Tab' });
      button('burp left p1', '🥤', () => tap('Enter'));
      button('burp right p2', '🥤', () => tap('KeyQ'));
    } else {
      stick('left', 'p1', { l: 'ArrowLeft', r: 'ArrowRight', u: 'ArrowUp', d: 'ArrowDown' });
      button('fire p1', '🔥', () => press('Space', true), () => press('Space', false));
      button('burp right p1', '🥤', () => tap('Enter'));
    }
    button('small pause', '⏸', () => tap('KeyP'));
    button('small menu', '☰', () => tap('Escape'));
    layout = n;
  }

  // Controls are shown only while a level runs; menus and end screens use their own buttons.
  function watch() {
    const show = G.mode === 'play' || G.mode === 'intro';
    const want = G.net ? 1 : G.nPlayers; // with two phones each phone drives one rocket
    if (show && layout !== want) build(want);
    if (root.hidden === show) root.hidden = !show;
    requestAnimationFrame(watch);
  }
  watch();
})();
