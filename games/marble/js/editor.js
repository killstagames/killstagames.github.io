// Editor degli schemi: si disegna la pista vista dall'alto su una griglia, "Prova" la salva nel browser
// (CustomLevel) e apre il gioco con index.html?custom; "Salva" lo aggiunge in fondo agli schemi del gioco
// (SavedLevels); "Esporta"/"Importa" passano lo schema come testo JSON.
// L'anteprima e' disegnata dalla stessa Track del gioco (drawSurface), quindi si vede come in partita.
const EDITOR_SCALE = 0.5;            // pixel dello schermo per unita' della pista
const EDITOR_WORLD = { w: 2600, h: 1800 };
const EDITOR_GRID = 20;              // passo di aggancio dei clic
const PICK_RADIUS = 25;              // distanza entro cui "Cancella" prende un oggetto
const POINT_LISTS = ['checkpoints', 'speedPads', 'enemies', 'holes', 'bumpers', 'magnets', 'loops'];

const blankLevel = name => ({
  id: 'custom', name, subtitle: 'Schema disegnato con l\'editor', theme: 'grass',
  startPad: null, finishPad: null, segments: [], nodes: [],
  ...Object.fromEntries(POINT_LISTS.map(key => [key, []]))
});

class LevelEditor {
  constructor() {
    this.canvas = document.getElementById('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.canvas.width = EDITOR_WORLD.w * EDITOR_SCALE;
    this.canvas.height = EDITOR_WORLD.h * EDITOR_SCALE;
    this.hint = document.getElementById('hint');
    this.help = document.getElementById('help');
    this.json = document.getElementById('json');
    this.opt = id => document.getElementById(id);
    this.level = CustomLevel.get() || blankLevel(this.opt('opt-name').value);
    this.opt('opt-name').value = this.level.name;
    this.history = [];
    this.tool = 'segment';
    this.anchor = null; // inizio del prossimo tratto {x, y, z}
    this.mouse = null;
    this.bindUI();
    this.draw();
  }

  bindUI() {
    for (const btn of document.querySelectorAll('[data-tool]')) {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('active', b === btn));
        this.tool = btn.dataset.tool;
        this.anchor = null;
        this.draw();
      });
    }
    this.canvas.addEventListener('mousemove', e => {
      this.mouse = this.toWorld(e);
      this.draw();
    });
    this.canvas.addEventListener('click', e => this.place(this.toWorld(e)));
    this.canvas.addEventListener('contextmenu', e => {
      e.preventDefault();
      this.anchor = null; // tasto destro: chiude la catena di tratti
      this.draw();
    });
    window.addEventListener('keydown', e => {
      if (e.code === 'Escape') { this.anchor = null; this.draw(); }
      if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) this.undo();
    });
    this.opt('opt-name').addEventListener('input', e => { this.level.name = e.target.value; });
    this.opt('btn-undo').addEventListener('click', () => this.undo());
    this.opt('btn-new').addEventListener('click', () => {
      this.remember();
      this.level = blankLevel(this.opt('opt-name').value);
      this.anchor = null;
      this.draw();
    });
    this.opt('btn-export').addEventListener('click', () => {
      this.json.value = JSON.stringify(this.level, null, 1);
      this.json.select();
    });
    this.opt('btn-import').addEventListener('click', () => this.importJson());
    this.opt('btn-play').addEventListener('click', () => this.play());
    this.opt('btn-save').addEventListener('click', () => this.saveToGame());
  }

  toWorld(e) {
    const rect = this.canvas.getBoundingClientRect();
    const snap = v => Math.round(v / EDITOR_SCALE / EDITOR_GRID) * EDITOR_GRID;
    return { x: snap(e.clientX - rect.left), y: snap(e.clientY - rect.top) };
  }

  // Pista costruita dallo schema attuale (null finche' manca qualcosa per costruirla); ricostruita solo
  // quando lo schema cambia, non a ogni movimento del mouse
  buildTrack() {
    const json = JSON.stringify(this.level);
    if (json !== this.trackJson) {
      this.trackJson = json;
      this.track = CustomLevel.build(this.level);
    }
    return this.track;
  }

  remember() {
    this.history.push(JSON.stringify(this.level));
    if (this.history.length > 100) this.history.shift();
  }

  undo() {
    if (!this.history.length) return;
    this.level = JSON.parse(this.history.pop());
    this.anchor = null;
    this.draw();
  }

  // Fine di un tratto esistente vicino al punto (per continuare la pista da li')
  nearEnd(p) {
    return this.level.segments.find(s => Math.hypot(s.x2 - p.x, s.y2 - p.y) < PICK_RADIUS) || null;
  }

  place(p) {
    const z = Number(this.opt('opt-z').value) || 0;
    const L = this.level;
    if (this.tool === 'segment') {
      if (!this.anchor) {
        const end = this.nearEnd(p);
        this.anchor = end ? { x: end.x2, y: end.y2, z: end.z2 ?? 0 } : { ...p, z };
        this.draw();
        return;
      }
      if (p.x === this.anchor.x && p.y === this.anchor.y) return;
      this.remember();
      const seg = { x1: this.anchor.x, y1: this.anchor.y, x2: p.x, y2: p.y, width: Number(this.opt('opt-width').value) || 120, z1: this.anchor.z, z2: z };
      if (this.opt('opt-rails').checked) seg.rails = true;
      else if (this.opt('opt-open').checked) seg.open = true;
      L.segments.push(seg);
      this.anchor = { ...p, z };
      this.draw();
      return;
    }
    if (this.tool === 'erase') {
      this.erase(p);
      return;
    }
    // Oggetti a punto: posati sul tratto sotto il clic
    const track = this.buildTrack();
    const onTrack = track && track.checkContainment(p.x, p.y).isInside;
    if (!['start', 'finish'].includes(this.tool) && !onTrack) {
      this.say('Posa gli oggetti sulla pista (servono partenza, arrivo e almeno un tratto).');
      return;
    }
    this.remember();
    const at = { x: p.x, y: p.y };
    if (this.tool === 'start' || this.tool === 'finish') {
      L[this.tool === 'start' ? 'startPad' : 'finishPad'] = { ...at, radius: 60, z: track ? track.getTrackElevation(p.x, p.y) : 0 };
    } else if (this.tool === 'checkpoint') {
      L.checkpoints.push({ id: L.checkpoints.length + 1, ...at, label: String(L.checkpoints.length + 1) });
    } else if (this.tool === 'speedPad') {
      const { ux, uy } = Track.segAxis(track.getSurfaceAt(p.x, p.y).seg);
      L.speedPads.push({ ...at, dirX: ux, dirY: uy, boost: 280 });
    } else if (this.tool === 'enemy') {
      L.enemies.push({
        id: `custom_${Date.now() % 100000}`, name: 'Sentinella', ...at, radius: 17, behavior: 'pingpong-x',
        speed: 80, orbitRadius: 60, baseColor: '#ff4757', secondaryColor: '#b33939'
      });
    } else if (this.tool === 'magnet') {
      L.magnets.push({ ...at, range: 140, pull: 600 });
    } else {
      L[{ hole: 'holes', bumper: 'bumpers', loop: 'loops' }[this.tool]].push(at);
    }
    this.draw();
  }

  // Toglie l'oggetto piu' vicino al clic, altrimenti il tratto sotto il clic
  erase(p) {
    const L = this.level;
    let best = null;
    for (const key of POINT_LISTS) {
      L[key].forEach((o, i) => {
        const d = Math.hypot(o.x - p.x, o.y - p.y);
        if (d < PICK_RADIUS && (!best || d < best.d)) best = { key, i, d };
      });
    }
    const segIdx = L.segments.findIndex(s => Track.projectOnSegment(s, p.x, p.y).dist < s.width / 2);
    if (!best && segIdx < 0) return;
    this.remember();
    if (best) L[best.key].splice(best.i, 1);
    else L.segments.splice(segIdx, 1);
    L.checkpoints.forEach((cp, i) => { cp.id = i + 1; cp.label = String(i + 1); });
    this.anchor = null;
    this.draw();
  }

  importJson() {
    try {
      const lvl = JSON.parse(this.json.value);
      if (!lvl || !Array.isArray(lvl.segments)) throw new Error('manca la lista dei tratti');
      this.remember();
      this.level = { ...blankLevel(lvl.name || 'Schema importato'), ...lvl };
      this.opt('opt-name').value = this.level.name;
      this.anchor = null;
      this.draw();
      this.say('Schema importato.');
    } catch (err) {
      this.say(`Testo non valido: ${err.message}`);
    }
  }

  play() {
    if (!this.buildTrack()) {
      this.say('Per provarlo servono partenza, arrivo e almeno un tratto.');
      return;
    }
    CustomLevel.save(this.level);
    window.location.href = 'index.html?custom';
  }

  // Mette lo schema nel gioco come ultimo; salvarlo di nuovo aggiorna lo stesso schema invece di duplicarlo
  saveToGame() {
    if (!this.buildTrack()) {
      this.say('Per salvarlo servono partenza, arrivo e almeno un tratto.');
      return;
    }
    const isNew = !this.level.savedId;
    this.level.savedId = SavedLevels.save(this.level);
    CustomLevel.save(this.level); // riaprendo l'editor si continua da qui (e i salvataggi aggiornano lo stesso)
    this.say(isNew ? 'Salvato: e\' l\'ultimo schema del gioco.' : 'Schema salvato aggiornato.');
  }

  say(text) {
    this.hint.textContent = text;
  }

  draw() {
    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0f1418';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.scale(EDITOR_SCALE, EDITOR_SCALE);
    ctx.strokeStyle = '#1e272e';
    ctx.lineWidth = 2;
    for (let x = 0; x <= EDITOR_WORLD.w; x += EDITOR_GRID * 5) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, EDITOR_WORLD.h); ctx.stroke(); }
    for (let y = 0; y <= EDITOR_WORLD.h; y += EDITOR_GRID * 5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(EDITOR_WORLD.w, y); ctx.stroke(); }

    const track = this.buildTrack();
    const L = this.level;
    if (track) {
      track.drawSurface(ctx);
    } else {
      // Senza partenza/arrivo la Track non si costruisce: tratti disegnati semplici
      ctx.strokeStyle = '#57606f';
      ctx.lineCap = 'round';
      for (const s of L.segments) { ctx.lineWidth = s.width; ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke(); }
      for (const [pad, color] of [[L.startPad, '#2ed573'], [L.finishPad, '#ffd32a']]) {
        if (!pad) continue;
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(pad.x, pad.y, pad.radius, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Oggetti che la superficie non disegna
    const dot = (o, r, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, Math.PI * 2); ctx.fill(); };
    L.enemies.forEach(e => dot(e, e.radius, e.baseColor));
    L.holes.forEach(h => dot(h, HOLE_RADIUS, '#05060a'));
    L.bumpers.forEach(b => dot(b, BUMPER_RADIUS, TRICK_COLORS.bumper));
    L.loops.forEach(lp => dot(lp, 16, LOOP_COLOR));
    // Quote degli estremi dei tratti
    ctx.fillStyle = '#f1f2f6';
    ctx.font = '22px system-ui';
    for (const s of L.segments) if (s.z2) ctx.fillText(`z${s.z2}`, s.x2 + 8, s.y2 - 8);

    // Tratto in costruzione
    if (this.tool === 'segment' && this.anchor && this.mouse) {
      ctx.strokeStyle = 'rgba(30, 144, 255, 0.6)';
      ctx.lineWidth = Number(this.opt('opt-width').value) || 120;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(this.anchor.x, this.anchor.y); ctx.lineTo(this.mouse.x, this.mouse.y); ctx.stroke();
    }
    if (this.mouse) dot(this.mouse, 6, '#1e90ff');
    this.help.textContent = this.tool === 'segment'
      ? (this.anchor ? 'Clic: fine del tratto (la catena continua). Tasto destro o Esc: stacca.' : 'Clic: inizio del tratto (vicino alla fine di un tratto lo continua).')
      : this.tool === 'erase' ? 'Clic su un oggetto o su un tratto per toglierlo. Ctrl+Z annulla.' : 'Clic sulla pista per posare l\'oggetto.';
  }
}

window.addEventListener('DOMContentLoaded', () => { window.editor = new LevelEditor(); });
