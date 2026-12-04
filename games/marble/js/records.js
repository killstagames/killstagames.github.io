// Record per schema (miglior tempo e stelle) e percorso del record (fantasma), salvati nel browser di chi gioca.
// Se il browser non permette di salvare (finestra privata, file bloccati) il gioco funziona lo stesso.
const RECORDS_KEY = 'marble.records';
const REPLAYS_KEY = 'marble.replays';
const REPLAY_STEP = 0.1; // secondi tra due punti del percorso registrato
const CUSTOM_KEY = 'marble.custom';
const ORDER_KEY = 'marble.order';
const SAVED_KEY = 'marble.saved';
const VEHICLE_KEY = 'marble.vehicle';

// Oggetto salvato sotto key ({} se manca, e' rovinato o il browser non lo permette)
function readStore(key) {
  try {
    const raw = window.localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : {};
    return data && typeof data === 'object' ? data : {};
  } catch (err) {
    return {};
  }
}

function writeStore(key, data) {
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    // salvataggio non disponibile (o pieno): vale solo per questa partita
  }
}

const Records = {
  // mm:ss.d
  formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const tenths = Math.floor((seconds % 1) * 10);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${tenths}`;
  },

  // ★ arrivato, ★★ entro 1.5 volte il tempo di riferimento, ★★★ entro il riferimento senza vite perse
  starsFor(time, parTime, livesLost) {
    if (time <= parTime && livesLost === 0) return 3;
    if (time <= parTime * 1.5) return 2;
    return 1;
  },

  starsText(stars) {
    return '★'.repeat(stars) + '☆'.repeat(3 - stars);
  },

  loadAll() {
    return readStore(RECORDS_KEY);
  },

  // { time, stars } oppure null. all = record gia' letti (per piu' schemi con una sola lettura)
  get(levelId, all = this.loadAll()) {
    const rec = all[levelId];
    return rec && Number.isFinite(rec.time) && Number.isFinite(rec.stars) ? rec : null;
  },

  // Registra un arrivo: tiene il tempo migliore e il massimo di stelle. Ritorna { record, newBest }.
  submit(levelId, time, stars) {
    const all = this.loadAll();
    const prev = this.get(levelId, all);
    const newBest = !prev || time < prev.time;
    const record = {
      time: newBest ? time : prev.time,
      stars: Math.max(stars, prev ? prev.stars : 0)
    };
    all[levelId] = record;
    writeStore(RECORDS_KEY, all);
    return { record, newBest };
  }
};

// Fantasma del record: posizione 3D del centro della biglia ogni REPLAY_STEP secondi, [x, h, y, x, h, y, ...]
// (h = altezza a schermo, gia' piegata sui tratti capovolti), arrotondata al pixel per stare nel browser.
const Replays = {
  // Array di punti o null
  get(levelId) {
    const pts = readStore(REPLAYS_KEY)[levelId];
    return Array.isArray(pts) && pts.length >= 6 && pts.every(Number.isFinite) ? pts : null;
  },

  save(levelId, pts) {
    const all = readStore(REPLAYS_KEY);
    all[levelId] = pts.map(Math.round);
    writeStore(REPLAYS_KEY, all);
  },

  // Posizione al tempo t (interpolata tra due punti), null dopo l'arrivo
  at(pts, t) {
    const k = t / REPLAY_STEP, i = Math.floor(k), f = k - i;
    if (i < 0 || (i + 1) * 3 >= pts.length) return null;
    const lerp = j => pts[i * 3 + j] + (pts[i * 3 + 3 + j] - pts[i * 3 + j]) * f;
    return { x: lerp(0), h: lerp(1), y: lerp(2) };
  }
};

// Schema disegnato con l'editor (editor.html), giocato aprendo index.html?custom
const CustomLevel = {
  get() {
    const lvl = readStore(CUSTOM_KEY);
    return CustomLevel.isValid(lvl) ? lvl : null;
  },

  save(level) {
    writeStore(CUSTOM_KEY, level);
  },

  // Il minimo per giocarlo: partenza, arrivo e almeno un tratto
  isValid(lvl) {
    return !!lvl && !!lvl.startPad && !!lvl.finishPad && Array.isArray(lvl.segments) && lvl.segments.length > 0;
  },

  // Pista costruita dallo schema, o null se incompleto o rovinato (serve Track caricata prima)
  build(lvl) {
    if (!CustomLevel.isValid(lvl)) return null;
    try {
      return new Track(lvl);
    } catch (err) {
      return null;
    }
  },

  // Schema pronto per GAME_LEVELS (gli schemi dell'editor possono non avere nemici o nodi)
  toGameLevel(lvl, id) {
    return { enemies: [], nodes: [], ...lvl, id };
  }
};

// Schemi salvati con "Salva" dell'editor: entrano nel gioco in fondo alla lista, come quelli di levels.js
const SavedLevels = {
  // Solo quelli giocabili: uno rovinato si salta invece di bloccare il gioco
  list() {
    const levels = readStore(SAVED_KEY).levels;
    return Array.isArray(levels) ? levels.filter(lvl => CustomLevel.build(lvl)) : [];
  },

  // Aggiunge lo schema in fondo, o lo aggiorna se era gia' stato salvato (stesso savedId); restituisce l'id
  save(level) {
    const stored = readStore(SAVED_KEY).levels;
    const levels = Array.isArray(stored) ? stored : [];
    let stamp = Date.now();
    while (levels.some(l => l.id === `saved-${stamp}`)) stamp++; // due salvataggi nello stesso millisecondo
    const id = level.savedId || `saved-${stamp}`;
    const entry = { ...level, id, savedId: id };
    const i = levels.findIndex(l => l.id === id);
    if (i >= 0) levels[i] = entry;
    else levels.push(entry);
    writeStore(SAVED_KEY, { levels });
    return id;
  }
};

// Ordine degli schemi scelto da chi gioca (lista di id salvata nel browser)
const LevelOrder = {
  // Schemi nell'ordine di ids: quelli non in lista (nuovi, o lo schema dell'editor) restano in fondo
  // nell'ordine originale, gli id che non esistono piu' si ignorano
  sort(levels, ids) {
    const rank = new Map(ids.map((id, i) => [String(id), i]));
    const known = levels.filter(l => rank.has(String(l.id)));
    known.sort((a, b) => rank.get(String(a.id)) - rank.get(String(b.id)));
    return [...known, ...levels.filter(l => !rank.has(String(l.id)))];
  },

  load() {
    const ids = readStore(ORDER_KEY).ids;
    return Array.isArray(ids) ? ids : [];
  },

  save(levels) {
    writeStore(ORDER_KEY, { ids: levels.filter(l => l.id !== 'custom').map(l => String(l.id)) });
  },

  reset() {
    writeStore(ORDER_KEY, {});
  },

  // Riordina levels sul posto secondo l'ordine salvato
  apply(levels) {
    levels.splice(0, levels.length, ...LevelOrder.sort(levels, LevelOrder.load()));
  }
};

// Veicolo scelto da chi gioca ('marble' o 'car'), ricordato alla prossima apertura
const VehiclePref = {
  load() {
    return readStore(VEHICLE_KEY).vehicle === 'car' ? 'car' : 'marble';
  },

  save(vehicle) {
    writeStore(VEHICLE_KEY, { vehicle });
  }
};

if (typeof window !== 'undefined') {
  window.Records = Records;
  window.VehiclePref = VehiclePref;
  window.LevelOrder = LevelOrder;
  window.Replays = Replays;
  window.CustomLevel = CustomLevel;
}
if (typeof module !== 'undefined') {
  module.exports = { Records, Replays, CustomLevel, LevelOrder, VehiclePref };
}
