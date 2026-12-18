// Two phones on the same Wi-Fi, linked directly with WebRTC. No server of any kind:
//   - no signalling server: phone A shows its "offer" as a QR code, phone B reads it with the camera
//     and shows its "answer" as a QR code, phone A reads that one (or the codes are copied by hand);
//   - no STUN/TURN: iceServers is empty, so only addresses on the local network are used.
// Phone A (host) runs the whole game and plays the red rocket; phone B (guest) sends its controls
// and draws the picture it receives, about 60 times a second. Progress is saved on the host only.
window.AstroNet = (function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const astro = window.__astro, G = astro.G, D = window.AstroData, A = window.AstroAudio;
  const CODE_OFFER = 'AF1O', CODE_ANSWER = 'AF1A';
  const LOST_AFTER_MS = 5000, CONNECT_TIMEOUT_MS = 25000, MAX_CANDIDATES = 4;

  let pc = null, chState = null, chCtl = null, role = null, open = false;
  let lastRx = 0, seqOut = 0, seqIn = 0, sfxQueue = [], lastInput = '', lastInputAt = 0, musicWorld = 0;
  let stream = null, scanTimer = null, connectTimer = null;

  // ---------- pairing code: a compact text instead of the full SDP, so the QR stays small ----------
  // Fields: kind | ice-ufrag | ice-pwd | DTLS fingerprint (base64) | setup | mid | host candidates (addr/port;...)
  function hexToB64(hex) { return btoa(String.fromCharCode.apply(null, hex.split(':').map((h) => parseInt(h, 16)))); }
  function b64ToHex(b64) { return Array.from(atob(b64), (c) => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()).join(':'); }
  function line(sdp, key) { const m = sdp.match(new RegExp('^a=' + key + ':(.*)$', 'm')); return m ? m[1].trim() : ''; }
  function pack(desc) {
    const sdp = desc.sdp;
    const fp = line(sdp, 'fingerprint').split(' ');
    if (fp[0].toLowerCase() !== 'sha-256') throw new Error('fingerprint');
    const cands = [];
    for (const m of sdp.matchAll(/^a=candidate:(.*)$/gm)) {
      const f = m[1].trim().split(/\s+/); // foundation component protocol priority address port typ type ...
      if (f[2].toLowerCase() === 'udp' && f[7] === 'host' && !cands.includes(f[4] + '/' + f[5])) cands.push(f[4] + '/' + f[5]);
    }
    cands.sort((a, b) => (a.includes(':') ? 1 : 0) - (b.includes(':') ? 1 : 0)); // IPv4 and .local first
    return [desc.type === 'offer' ? CODE_OFFER : CODE_ANSWER, line(sdp, 'ice-ufrag'), line(sdp, 'ice-pwd'),
      hexToB64(fp[1]), line(sdp, 'setup') === 'passive' ? 'p' : 'a', line(sdp, 'mid') || '0',
      cands.slice(0, MAX_CANDIDATES).join(';')].join('|');
  }
  function unpack(code, expect, mid) {
    const f = String(code).trim().split('|');
    if (f.length !== 7 || f[0] !== expect || !f[1] || !f[2] || !f[6]) return null;
    const type = expect === CODE_OFFER ? 'offer' : 'answer';
    const lines = ['v=0', 'o=- ' + Date.now() + ' 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE ' + (mid || f[5]),
      'a=msid-semantic: WMS', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0'];
    f[6].split(';').forEach((c, i) => {
      const cut = c.lastIndexOf('/');
      lines.push('a=candidate:' + (i + 1) + ' 1 udp ' + (2122260223 - i) + ' ' + c.slice(0, cut) + ' ' + c.slice(cut + 1) + ' typ host');
    });
    lines.push('a=ice-ufrag:' + f[1], 'a=ice-pwd:' + f[2], 'a=ice-options:trickle', 'a=fingerprint:sha-256 ' + b64ToHex(f[3]),
      'a=setup:' + (type === 'offer' ? 'actpass' : f[4] === 'p' ? 'passive' : 'active'), 'a=mid:' + (mid || f[5]),
      'a=sctp-port:5000', 'a=max-message-size:262144');
    return { type, sdp: lines.join('\r\n') + '\r\n' };
  }

  // ---------- connection ----------
  function newPeer() {
    close();
    pc = new RTCPeerConnection({ iceServers: [] });
    // Both channels are agreed in advance (same id on both phones): no extra messages needed.
    chState = pc.createDataChannel('state', { negotiated: true, id: 0, ordered: false, maxRetransmits: 0 });
    chCtl = pc.createDataChannel('ctl', { negotiated: true, id: 1 });
    chState.onmessage = chCtl.onmessage = (e) => receive(e.data);
    chCtl.onopen = connected;
    chCtl.onclose = () => lost();
    pc.onconnectionstatechange = () => { if (pc && (pc.connectionState === 'failed' || pc.connectionState === 'closed')) lost(); };
  }
  function gathered() {
    return new Promise((resolve) => {
      if (pc.iceGatheringState === 'complete') { resolve(); return; }
      const done = () => { if (pc && pc.iceGatheringState !== 'complete') return; resolve(); };
      pc.addEventListener('icegatheringstatechange', done);
      setTimeout(resolve, 3000); // enough for local addresses
    });
  }
  function close() {
    open = false;
    clearTimeout(connectTimer);
    if (chCtl) chCtl.onclose = chCtl.onopen = null; // an old link must not touch a new one
    if (pc) { const p = pc; pc = null; p.onconnectionstatechange = null; try { p.close(); } catch (e) { /* already closed */ } }
    chState = chCtl = null;
  }
  function send(ch, msg) {
    if (ch && ch.readyState === 'open' && ch.bufferedAmount < 65536) { try { ch.send(JSON.stringify(msg)); } catch (e) { /* closing */ } }
  }

  function connected() {
    open = true; lastRx = performance.now(); seqIn = 0;
    clearTimeout(connectTimer);
    stopCamera();
    $('net').hidden = true;
    if (role === 'host') {
      G.nPlayers = 2;
      astro.toMenu();
    } else {
      G.net = 'guest';
      $('menu').hidden = true; $('overlay').hidden = true;
      showGuestWait();
    }
    A.sfx('power');
  }

  function lost() {
    if (!role) return;
    const wasOpen = open, wasRole = role;
    close();
    role = null;
    stopCamera();
    if (!wasOpen) { if (!$('net').hidden) message('❌ Collegamento non riuscito · Connection failed'); return; }
    if (wasRole === 'host') {
      G.remote = {};
      const inGame = G.mode !== 'menu';
      if (inGame) G.paused = true;
      showPanel('lost');
      message("📵 L'altro telefono si è scollegato · The other phone disconnected");
      $('netCont').hidden = !inGame;
      if (!inGame) { G.net = null; G.nPlayers = 1; astro.toMenu(); $('net').hidden = false; }
    } else {
      leaveGuest();
      showPanel('lost');
      message('📵 Collegamento perso · Connection lost');
    }
  }
  function leaveGuest() {
    G.net = null; G.nPlayers = 1; G.players = []; G.mode = 'menu';
    $('ovBtn').hidden = false;
    A.stopMusic(); musicWorld = 0;
    astro.toMenu();
  }
  function hangUp() {
    send(chCtl, { t: 'bye' });
    const r = role;
    role = null; // no "lost" message: we left on purpose
    setTimeout(close, 100);
    if (r === 'guest') leaveGuest();
    else { G.net = null; G.remote = {}; G.nPlayers = 1; astro.toMenu(); }
  }

  // ---------- messages ----------
  function receive(data) {
    let m;
    try { m = JSON.parse(data); } catch (e) { return; }
    lastRx = performance.now();
    if (m.t === 'bye') { lost(); return; }
    if (role === 'host') {
      if (m.t === 'in') { if (m.q > seqIn) { seqIn = m.q; G.remote = { l: !!m.l, r: !!m.r, u: !!m.u, d: !!m.d, f: !!m.f }; } }
      else if (m.t === 'burp') astro.burp(G.players[1]);
      else if (m.t === 'pause' && G.mode === 'play') G.paused = !G.paused;
    } else if (role === 'guest' && m.t === 's' && m.q > seqIn) {
      seqIn = m.q;
      applySnapshot(m);
    }
  }

  // Host: the whole picture in short arrays (positions rounded to whole pixels).
  const r1 = (v) => Math.round(v * 10) / 10, r0 = Math.round;
  const KINDS = ['stella', 'pizza', 'gelato', 'cioccolato', 'bibita'];
  function snapshot() {
    const ov = ['clear', 'win', 'gameover'].includes(G.mode) ? [$('ovTitle').textContent, $('ovText').textContent] : null;
    const msg = {
      t: 's', q: ++seqOut, m: G.mode, p: G.paused ? 1 : 0, l: G.levelIdx, n: G.nPlayers, sc: G.score, st: G.stars, sh: r1(G.shake), ov,
      P: G.players.map((p) => [p.i, r0(p.x), r0(p.y), p.hp, p.weapon, p.burps, r1(p.shield), r1(p.inv), p.dead ? 1 : 0, r1(p.respawn)]),
      E: G.enemies.map((e) => [e.boss ? e.key : e.type, e.boss ? 1 : 0, r0(e.x), r0(e.y), r1(e.t), r1(e.phase || 0), e.state || 0, e.flash > 0 ? 1 : 0, e.hp, e.maxHp || 0]),
      B: G.bullets.map((b) => [r0(b.x), r0(b.y), r0(b.vx), r0(b.vy), b.color === '#3fa9ff' ? 1 : 0]),
      EB: G.ebullets.map((b) => [r0(b.x), r0(b.y), b.r, b.emoji || '', b.color]),
      K: G.pickups.map((k) => [r0(k.x), r0(k.y), KINDS.indexOf(k.kind), r1(k.t)]),
      T: G.texts.map((t) => [t.text, r0(t.x), r0(t.y), t.color, t.size, r1(t.life)]),
      R: G.rings.map((r) => [r0(r.x), r0(r.y), r0(r.r), r1(r.life)]),
      X: G.parts.slice(-160).map((p) => [r0(p.x), r0(p.y), r0(p.r), p.color, r1(p.life / p.max)]),
      S: sfxQueue.splice(0, 8),
    };
    sfxQueue.length = 0;
    return msg;
  }
  // Guest: rebuild the objects the drawing code expects.
  const PLAYER_LOOK = [astro.newPlayer(0), astro.newPlayer(1)];
  function applySnapshot(m) {
    G.mode = m.m; G.paused = !!m.p; G.levelIdx = m.l; G.nPlayers = m.n; G.score = m.sc; G.stars = m.st; G.shake = m.sh;
    G.players = m.P.map((a) => ({ i: a[0], name: PLAYER_LOOK[a[0]].name, color: PLAYER_LOOK[a[0]].color,
      x: a[1], y: a[2], hp: a[3], weapon: a[4], burps: a[5], shield: a[6], inv: a[7], dead: !!a[8], respawn: a[9] }));
    G.enemies = m.E.map((a) => {
      const def = a[1] ? D.BOSSES[a[0]] : D.ENEMIES[a[0]];
      return def ? { def, boss: !!a[1], x: a[2], y: a[3], r: def.r, t: a[4], phase: a[5], state: a[6], flash: a[7] ? 0.08 : 0, hp: a[8], maxHp: a[9] } : null;
    }).filter(Boolean);
    G.boss = G.enemies.find((e) => e.boss) || null;
    G.bullets = m.B.map((a) => ({ x: a[0], y: a[1], vx: a[2], vy: a[3], color: PLAYER_LOOK[a[4]].color }));
    G.ebullets = m.EB.map((a) => ({ x: a[0], y: a[1], r: a[2], emoji: a[3] || null, color: a[4] }));
    G.pickups = m.K.map((a) => ({ x: a[0], y: a[1], kind: KINDS[a[2]] || 'stella', t: a[3] }));
    G.texts = m.T.map((a) => ({ text: a[0], x: a[1], y: a[2], color: a[3], size: a[4], life: a[5] }));
    G.rings = m.R.map((a) => ({ x: a[0], y: a[1], r: a[2], life: a[3] }));
    G.parts = m.X.map((a) => ({ x: a[0], y: a[1], r: a[2], color: a[3], life: a[4], max: 1 }));
    for (const s of m.S) playSfx(s);
    // Music follows the host: the world's tune during a level, silence in the menu and at the final win.
    const world = (m.m === 'intro' || m.m === 'play') ? D.LEVELS[m.l].world : (m.m === 'menu' || m.m === 'win') ? 0 : musicWorld;
    if (world !== musicWorld) { musicWorld = world; if (world) A.music(world); else A.stopMusic(); }
    // End-of-level screens: same text as the host, but only the host's player presses the button.
    if (m.ov) {
      $('ovTitle').textContent = m.ov[0];
      $('ovText').textContent = m.ov[1] + "\n\nAspetta che l'altro telefono vada avanti.";
      $('ovBtn').hidden = true; $('ovMenu').hidden = true;
    }
    $('overlay').hidden = !m.ov;
    if (m.m === 'menu') showGuestWait(); else hideGuestWait();
  }

  // Sounds: the host also sends every sound it plays, so both phones hear the game.
  const playSfx = A.sfx;
  A.sfx = function (name) { playSfx(name); if (role === 'host' && open) sfxQueue.push(name); };

  // Guest keys: movement is read every frame; a few keys become messages for the host.
  function guestKey(code) {
    if (code === 'Enter' || code === 'KeyQ') send(chCtl, { t: 'burp' });
    else if (code === 'KeyP') send(chCtl, { t: 'pause' });
    else if (code === 'Escape') hangUp();
  }
  function guestInput() {
    const k = astro.keys;
    const s = { l: k.ArrowLeft || k.KeyA, r: k.ArrowRight || k.KeyD, u: k.ArrowUp || k.KeyW, d: k.ArrowDown || k.KeyS, f: k.Space || k.Tab };
    const key = JSON.stringify(s), now = performance.now();
    if (key === lastInput && now - lastInputAt < 100) return; // send on change, and as a heartbeat
    lastInput = key; lastInputAt = now;
    send(chState, Object.assign({ t: 'in', q: ++seqOut }, s));
  }

  // Host: one picture per drawn frame. Guest controls and the "still there?" check run on a timer,
  // which keeps going (slower) even when the page is in the background.
  function tick() {
    if (open && role === 'host' && G.net === 'host') send(chState, snapshot());
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  setInterval(() => {
    if (!open) return;
    if (role === 'guest') guestInput();
    if (performance.now() - lastRx > LOST_AFTER_MS) lost();
  }, 30);
  addEventListener('pagehide', () => { if (open) send(chCtl, { t: 'bye' }); });

  // ---------- screens ----------
  function message(text) { $('netMsg').textContent = text; $('netMsg').hidden = !text; }
  function showPanel(step) {
    $('menu').hidden = true;
    $('net').hidden = false;
    $('netChoose').hidden = step !== 'choose';
    $('netPair').hidden = step !== 'pair';
    $('netCont').hidden = true;
    message('');
  }
  function steps(it, en, scanButton) {
    $('netStep').textContent = it; $('netStepEn').textContent = en; $('netScan').hidden = !scanButton;
  }
  function showCode(code) {
    const qr = qrcode(0, 'L');
    qr.addData(code, 'Byte');
    qr.make();
    const n = qr.getModuleCount(), quiet = 4, cell = 6, cv = $('netQr');
    cv.width = cv.height = (n + quiet * 2) * cell;
    const g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = '#000';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) g.fillRect((c + quiet) * cell, (r + quiet) * cell, cell, cell);
    $('netQrBox').hidden = false; $('netCamBox').hidden = true;
    $('netMine').value = code;
  }
  function showGuestWait() {
    if (G.mode !== 'menu' || G.net !== 'guest') return;
    $('net').hidden = false; $('netChoose').hidden = true; $('netPair').hidden = true; $('netCont').hidden = true;
    message("✅ Collegato! Sei il razzo blu 🔵. L'altro telefono sceglie il livello. · Connected! You are the blue rocket. The other phone picks the level.");
  }
  function hideGuestWait() { if (G.net === 'guest') $('net').hidden = true; }

  // ---------- camera: reads the other phone's QR code ----------
  let jsQRLoading = null;
  function loadJsQR() {
    if (window.jsQR) return Promise.resolve();
    if (!jsQRLoading) {
      jsQRLoading = new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'vendor/jsQR.js'; s.onload = resolve; s.onerror = reject;
        document.head.appendChild(s);
      });
    }
    return jsQRLoading;
  }
  async function scan(onCode) {
    stopCamera();
    const video = $('netVideo');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false });
    } catch (e) {
      message('📷 Fotocamera non disponibile: usa "copia il codice a mano" qui sotto. · Camera not available: use "copy the code by hand" below.');
      $('netManual').open = true;
      return;
    }
    video.srcObject = stream;
    video.play().catch(() => {});
    $('netQrBox').hidden = true; $('netCamBox').hidden = false;
    let detector = null;
    try {
      if ('BarcodeDetector' in window && (await BarcodeDetector.getSupportedFormats()).includes('qr_code')) detector = new BarcodeDetector({ formats: ['qr_code'] });
    } catch (e) { detector = null; }
    if (!detector) await loadJsQR().catch(() => {});
    const cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
    const look = async () => {
      if (!stream) return;
      let text = null;
      if (video.readyState >= 2 && video.videoWidth) {
        try {
          if (detector) {
            const found = await detector.detect(video);
            if (found.length) text = found[0].rawValue;
          } else if (window.jsQR) {
            const k = Math.min(1, 640 / video.videoWidth);
            cv.width = Math.round(video.videoWidth * k); cv.height = Math.round(video.videoHeight * k);
            g.drawImage(video, 0, 0, cv.width, cv.height);
            const img = g.getImageData(0, 0, cv.width, cv.height);
            const hit = window.jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
            if (hit) text = hit.data;
          }
        } catch (e) { /* frame not ready */ }
      }
      if (text && onCode(text)) { stopCamera(); return; }
      scanTimer = setTimeout(look, 180);
    };
    look();
  }
  function stopCamera() {
    clearTimeout(scanTimer);
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    $('netVideo').srcObject = null;
    $('netCamBox').hidden = true;
  }

  // ---------- the two ways in ----------
  let theirCode = null; // what the "use this code" box and the camera hand over
  async function startHost() {
    role = 'host'; G.net = 'host';
    showPanel('pair');
    steps('Preparo il codice...', 'Preparing the code...', false);
    newPeer();
    try {
      await pc.setLocalDescription(await pc.createOffer());
      await gathered();
      showCode(pack(pc.localDescription));
    } catch (e) { fail(); return; }
    steps("1. Con l'altro telefono tocca «Unisciti» e inquadra questo codice. 2. Poi tocca qui sotto e inquadra il codice che compare sull'altro telefono.",
      "1. On the other phone tap «Unisciti» (Join) and point it at this code. 2. Then tap below and point this phone at the code that appears on the other phone.", true);
    theirCode = (text) => {
      const answer = unpack(text, CODE_ANSWER, line(pc.localDescription.sdp, 'mid'));
      if (!answer) { message("Questo non è il codice giusto: serve quello dell'altro telefono dopo «Unisciti». · Wrong code."); return false; }
      stopCamera();
      steps('Mi collego...', 'Connecting...', false);
      pc.setRemoteDescription(answer).catch(fail);
      connectTimer = setTimeout(fail, CONNECT_TIMEOUT_MS);
      return true;
    };
  }
  function startJoin() {
    role = 'guest';
    showPanel('pair');
    newPeer();
    $('netQrBox').hidden = true;
    steps("Inquadra il codice che compare sull'altro telefono dopo «Crea la partita».", 'Point the camera at the code on the other phone (after «Crea la partita», Create).', false);
    theirCode = (text) => {
      const offer = unpack(text, CODE_OFFER);
      if (!offer) { message("Questo non è il codice giusto: serve quello di «Crea la partita». · Wrong code."); return false; }
      stopCamera();
      answer(offer);
      return true;
    };
    scan((t) => theirCode(t));
  }
  async function answer(offer) {
    try {
      steps('Preparo la risposta...', 'Preparing the answer...', false);
      await pc.setRemoteDescription(offer);
      await pc.setLocalDescription(await pc.createAnswer());
      await gathered();
      showCode(pack(pc.localDescription));
    } catch (e) { fail(); return; }
    steps('Ora fai inquadrare questo codice al primo telefono. Il gioco parte da solo appena collegati.',
      'Now let the first phone read this code. The game starts as soon as the phones are linked.', false);
    connectTimer = setTimeout(fail, CONNECT_TIMEOUT_MS);
  }
  function fail() {
    if (open) return;
    const r = role;
    close(); stopCamera();
    role = null;
    if (r === 'host') G.net = null;
    message('❌ Non riesco a collegarmi. I due telefoni sono sulla stessa rete Wi-Fi? Riprova dal menu. · Could not connect. Are both phones on the same Wi-Fi? Try again from the menu.');
  }

  // ---------- buttons ----------
  $('btnNet').addEventListener('click', () => { A.unlock(); showPanel('choose'); });
  $('netHost').addEventListener('click', startHost);
  $('netJoin').addEventListener('click', startJoin);
  $('netScan').addEventListener('click', () => scan((t) => theirCode && theirCode(t)));
  $('netUse').addEventListener('click', () => { if (theirCode && $('netTheirs').value.trim()) theirCode($('netTheirs').value); });
  $('netCopy').addEventListener('click', () => {
    $('netMine').select();
    if (navigator.clipboard) navigator.clipboard.writeText($('netMine').value).catch(() => {});
  });
  $('netCont').addEventListener('click', () => { // host goes on alone: the blue rocket leaves the game
    G.players = G.players.filter((p) => p.i === 0);
    G.nPlayers = 1; G.net = null; G.remote = {}; G.paused = false;
    $('net').hidden = true;
  });
  $('netBack').addEventListener('click', () => {
    if (open) hangUp();
    else { close(); stopCamera(); role = null; if (G.net === 'host') { G.net = null; G.nPlayers = 1; } }
    $('net').hidden = true; message('');
    astro.toMenu();
  });

  // Main menu line while linked (host side).
  function menu() {
    const st = $('netStatus');
    const linked = G.net === 'host' && open;
    st.hidden = !linked;
    $('btn1p').hidden = $('btn2p').hidden = $('btnNet').hidden = linked;
    if (linked) {
      st.textContent = "📱 Collegato all'altro telefono: che guida il razzo blu 🔵 · Linked to the other phone (blue rocket) ";
      const b = document.createElement('button');
      b.textContent = 'Scollega · Unlink';
      b.addEventListener('click', hangUp);
      st.appendChild(b);
    }
  }

  return { menu, guestKey, pack, unpack };
})();
