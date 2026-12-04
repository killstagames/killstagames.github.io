/**
 * Game - Motore di gioco principale, ciclo a 60 FPS, fisica realistica, collisioni,
 * schemi in 3D, tappe numerate e, sul telefono, guida con l'inclinazione del telefono.
 */
// Testo sicuro dentro innerHTML: gli schemi importati dall'editor possono contenere nomi qualsiasi
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const YAW_SPEED = 1.8; // rad/s di rotazione vista con Shift + ←/→
const CAR_AIM_DIRS = 16;  // direzioni provate per orientare la macchinina alla partenza
const CAR_AIM_DIST = 70;  // distanza dei punti provati
const SPIN_SENSITIVITY = 0.006; // rad per pixel di trascinamento col tasto destro (gira la vista)
const AIR_CATCH = 30;        // in caduta la biglia si posa su un tratto fino a questa distanza sopra di lei
const FALL_DEATH_DROP = 160; // caduta nel vuoto (nessuna pista sotto) oltre questa quota = vita persa
const WRAP_MIN_SPEED = 160;  // velocita' minima del giro sul bordo (non si ferma a meta')
const WRAP_EXIT = 10;        // dopo il giro la biglia riappare sull'altra faccia a questa distanza dalla testata
const LOOP_MIN_SPEED = 330;  // giro della morte: rincorsa minima per arrivare in cima e chiudere il cerchio
const LOOP_FAIL_ANGLE = Math.PI * 0.7; // senza rincorsa la biglia si stacca prima di qui e torna indietro
const LOOP_BACK_KEEP = 0.6;  // frazione della velocita' d'ingresso con cui torna indietro
// Superfici speciali (strisce della pista con lo stesso nome): attrito (normale 0.985) e frazione della
// spinta dei comandi diretti. Ghiaccio: scivola quasi senza frenare e risponde poco; fango: arranca
// a circa un quarto della velocita'.
const SURFACES = {
  ice: { friction: 0.997, grip: 0.3 },
  mud: { friction: 0.94, grip: 1 }
};
const PORTAL_MIN_SPEED = 140; // uscita dal portale: almeno questa velocita' (non resta ferma sull'uscita)
// Blocco girevole: la biglia si ferma al centro solo se arriva piano (troppo veloce rimbalza sulla sponda);
// spinta di lato = il blocco gira di 90° in PIVOT_TURN_TIME con la vista, spinta verso l'apertura = riparte
const PIVOT_CATCH = 16;        // distanza dal centro entro cui la biglia viene fermata
const PIVOT_CATCH_SPEED = 240; // oltre questa velocita' non si ferma
const PIVOT_TURN_TIME = 0.5;
const PIVOT_EXIT_SPEED = 190;
const CUP_DELAY = 0.6;         // coppa: sosta prima di ribaltarsi

class MarbleGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.renderer3d = new Renderer3D(this.canvas);

    this.minimapCanvas = document.getElementById('minimap-canvas');
    this.minimapCtx = this.minimapCanvas.getContext('2d');

    // Sistemi di supporto
    this.particles = new ParticleSystem();
    this.audio = window.audioManager;

    // Regole di gioco: 3 vite totali
    this.maxLives = 3;
    this.lives = 3;
    this.currentLevelIndex = 0;
    this.level = null;
    this.track = null;
    this.player = null;
    this.enemies = [];

    // Opzioni di gioco
    this.options = {
      checkpointsEnabled: true,  // Tappe numerate attive con ripartenza da checkpoint
      showReplay: true,          // Fantasma del record (tasto G)
      skin: 'chrome',            // 'chrome' (acciaio), 'glass', 'ruby', 'neon'
      vehicle: 'marble',         // 'marble' oppure 'car' (macchinina guidata da dietro)
      sensitivity: 1.0
    };

    // Tappe numerate raggiunte nello schema corrente
    this.reachedCheckpoints = new Set();
    this.lastCheckpointReached = null;
    this.lastSpeedPad = null;

    // Stato di gioco
    this.state = 'START'; // 'START', 'PLAYING', 'RESPAWNING', 'LEVEL_CLEARED', 'GAMEOVER', 'VICTORY', 'PAUSED'
    this.gameTime = 0;
    this.levelTime = 0;
    this.levelLivesLost = 0; // vite perse nello schema corrente (per le stelle)
    this.lastTime = 0;
    this.respawnTimer = 0;
    this.viewMode = '3D'; // '3D' = camera inseguimento prospettica, '2D' = camera dall'alto

    // Fotocamera con inseguimento fluido (lerp)
    this.camera = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      shake: 0,
      bankAngle: 0,
      flip: 0, // 0 = sopra la pista, 1 = capovolta (telecamera sotto la pista)
      rollSide: 1 // verso del mezzo giro (quello del twist in corso)
    };
    // Controlli specchiati quando la vista e' capovolta; cambia solo a tasti rilasciati
    this.inputMirror = false;

    // Input da tastiera o touch
    this.input = {
      up: false,
      down: false,
      left: false,
      right: false,
      brake: false,
      shift: false,
      stickX: 0, // telefono inclinato: da -1 a 1, come una levetta (0 = fermo)
      stickY: 0
    };
    this.gyro = new TiltSensor();
    // Direzioni effettive di guida (con Shift premuto ←/→ ruotano la vista invece di guidare)

    // Elementi interfaccia DOM
    this.dom = {
      livesContainer: document.getElementById('lives-container'),
      levelBadge: document.getElementById('level-badge'),
      levelPanelBtn: document.getElementById('level-panel-btn'),
      levelTitle: document.getElementById('level-title'),
      levelName: document.getElementById('level-name'),
      progressBar: document.getElementById('progress-bar'),
      timerValue: document.getElementById('timer-value'),
      timerBest: document.getElementById('timer-best'),
      notification: document.getElementById('notification-banner'),
      viewBtn: document.getElementById('btn-view'),
      muteBtn: document.getElementById('btn-mute'),
      pauseBtn: document.getElementById('btn-pause'),
      vehicleBtn: document.getElementById('btn-vehicle'),
      btnRotLeft: document.getElementById('btn-rot-left'),
      btnRotRight: document.getElementById('btn-rot-right'),
      levelsBtn: document.getElementById('btn-levels'),
      optionsBtn: document.getElementById('btn-options'),
      hintDrive: document.getElementById('hint-drive'),
      // Modali
      gameOverModal: document.getElementById('gameover-modal'),
      victoryModal: document.getElementById('victory-modal'),
      levelClearModal: document.getElementById('levelclear-modal'),
      pauseModal: document.getElementById('pause-modal'),
      levelSelectModal: document.getElementById('levelselect-modal'),
      levelsGridContainer: document.getElementById('levels-grid-container'),
      btnCloseLevels: document.getElementById('btn-close-levels'),
      optVehicleMarble: document.getElementById('opt-vehicle-marble'),
      optVehicleCar: document.getElementById('opt-vehicle-car'),
      btnReorderLevels: document.getElementById('btn-reorder-levels'),
      btnResetOrder: document.getElementById('btn-reset-order'),
      optionsModal: document.getElementById('options-modal'),
      btnCloseOptions: document.getElementById('btn-close-options'),
      // Toggles opzioni
      optCpOn: document.getElementById('opt-cp-on'),
      optCpOff: document.getElementById('opt-cp-off'),
      // Pulsanti modali
      btnRestartAll: document.getElementById('btn-restart-all'),
      btnRetryLevel: document.getElementById('btn-retry-level'),
      btnVictoryRestart: document.getElementById('btn-victory-restart'),
      btnNextLevel: document.getElementById('btn-next-level'),
      btnResume: document.getElementById('btn-resume')
    };

    this.init();
  }

  init() {
    // Telefono o tablet con sensore di inclinazione: si gioca in orizzontale inclinando il telefono
    this.phoneMode = !!window.matchMedia?.('(pointer: coarse)').matches && TiltSensor.isSupported();
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());

    this.setupInputs();
    this.setupEvents();
    this.setupOptionsUI();
    GAME_LEVELS.push(...SavedLevels.list().map(lvl => CustomLevel.toGameLevel(lvl, lvl.id))); // salvati dall'editor
    this.defaultLevelIds = GAME_LEVELS.map(l => l.id); // ordine di levels.js, per "Ordine originale"
    LevelOrder.apply(GAME_LEVELS); // prima dello schema dell'editor, che resta sempre in fondo
    this.loadLevel(this.addCustomLevel() ?? 0);
    if (this.phoneMode) {
      // Fermo finche' il giocatore non tocca "Gioca": serve un tocco per chiedere il sensore
      this.state = 'PAUSED';
      document.getElementById('phone-start-modal')?.classList.add('active');
    }
    if (VehiclePref.load() === 'car') this.setVehicle('car', { silent: true });
    this.updateHeartsUI();

    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  handleResize() {
    const dpr = window.devicePixelRatio || 1;
    // Sul telefono il gioco e' sempre in orizzontale: se lo schermo e' in verticale si gira tutto di 90 gradi
    const container = document.getElementById('game-container');
    this.forcedLandscape = !!this.phoneMode && window.innerHeight > window.innerWidth;
    container?.classList.toggle('force-landscape', this.forcedLandscape);
    const width = this.forcedLandscape ? window.innerHeight : window.innerWidth;
    const height = this.forcedLandscape ? window.innerWidth : window.innerHeight;
    if (container) {
      container.style.width = this.forcedLandscape ? width + 'px' : '';
      container.style.height = this.forcedLandscape ? height + 'px' : '';
      container.style.left = this.forcedLandscape ? window.innerWidth + 'px' : '';
    }
    this.gyro.extraAngle = this.forcedLandscape ? 90 : 0;
    this.renderer3d.resize(width, height);

    // Minimappa quadrata ad alta risoluzione
    const mmSize = 140;
    this.minimapCanvas.width = mmSize * dpr;
    this.minimapCanvas.height = mmSize * dpr;
    this.minimapCtx.resetTransform?.();
    this.minimapCtx.scale(dpr, dpr);
  }

  setupInputs() {
    // Gestione tastiera
    window.addEventListener('keydown', (e) => {
      this.audio.ensureContext();
      if (['ArrowUp', 'KeyW'].includes(e.code)) this.input.up = true;
      if (['ArrowDown', 'KeyS'].includes(e.code)) this.input.down = true;
      if (['ArrowLeft', 'KeyA'].includes(e.code)) this.input.left = true;
      if (['ArrowRight', 'KeyD'].includes(e.code)) this.input.right = true;
      if (['ShiftLeft', 'ShiftRight'].includes(e.code)) this.input.shift = true;
      if (['Space'].includes(e.code)) {
        this.input.brake = true;
        e.preventDefault();
      }
      if (['KeyP', 'Escape'].includes(e.code)) {
        this.togglePause();
      }
      if (['KeyR'].includes(e.code) && this.state === 'PLAYING') {
        this.restartCurrentLevel("Riavvio dello schema");
      }
      if (['KeyM'].includes(e.code)) {
        this.toggleMute();
      }
      if (['KeyV'].includes(e.code)) {
        this.toggleViewMode();
      }
      if (['KeyC'].includes(e.code)) {
        this.toggleVehicle();
      }
      if (['KeyG'].includes(e.code)) {
        this.options.showReplay = !this.options.showReplay;
        this.showNotification(this.options.showReplay ? '👻 Fantasma del record: acceso' : '👻 Fantasma del record: spento', 'success', 1500);
      }
    });

    window.addEventListener('keyup', (e) => {
      if (['ArrowUp', 'KeyW'].includes(e.code)) this.input.up = false;
      if (['ArrowDown', 'KeyS'].includes(e.code)) this.input.down = false;
      if (['ArrowLeft', 'KeyA'].includes(e.code)) this.input.left = false;
      if (['ArrowRight', 'KeyD'].includes(e.code)) this.input.right = false;
      if (['ShiftLeft', 'ShiftRight'].includes(e.code)) this.input.shift = false;
      if (['Space'].includes(e.code)) this.input.brake = false;
    });

    // Finestra senza focus: nessun keyup arriverà, rilascia tutto
    window.addEventListener('blur', () => {
      for (const k in this.input) this.input[k] = false;
    });

    // Touch D-Pad a schermo
    const bindTouchBtn = (id, key) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const start = (e) => {
        e.preventDefault();
        this.audio.ensureContext();
        this.input[key] = true;
        btn.classList.add('pressed');
      };
      const end = (e) => {
        e.preventDefault();
        this.input[key] = false;
        btn.classList.remove('pressed');
      };
      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', end, { passive: false });
      btn.addEventListener('mousedown', start);
      btn.addEventListener('mouseup', end);
      btn.addEventListener('mouseleave', end);
    };

    bindTouchBtn('touch-up', 'up');
    bindTouchBtn('touch-down', 'down');
    bindTouchBtn('touch-left', 'left');
    bindTouchBtn('touch-right', 'right');
    bindTouchBtn('touch-brake', 'brake');
    this.setupGyroButtons();

    // Controllo intuitivo tramite trascinamento mouse / touch sul canvas
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    // Col tasto destro (o centrale) trascinato in orizzontale la vista gira attorno alla biglia;
    // col sinistro si guida
    let spinX = null;

    const onPointerDown = (e) => {
      if (this.state !== 'PLAYING') return;
      if (e.target.closest('#hud') || e.target.closest('#touch-controls') || e.target.closest('.modal-card')) return;
      if (e.button === 1 || e.button === 2) {
        if (this.isCar()) return; // la vista la gira lo sterzo
        spinX = e.clientX;
        return;
      }
      isDragging = true;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      this.audio.ensureContext();
    };

    const onPointerMove = (e) => {
      if (spinX !== null && this.state === 'PLAYING') {
        this.renderer3d.rotateSphereYaw((spinX - e.clientX) * SPIN_SENSITIVITY * (this.options.sensitivity || 1.0));
        spinX = e.clientX;
        return;
      }
      if (!isDragging || this.state !== 'PLAYING') return;
      let dx = e.clientX - dragStartX;
      let dy = e.clientY - dragStartY;
      // Telefono in verticale con il gioco girato in orizzontale: il trascinamento va girato anche lui
      if (this.forcedLandscape) [dx, dy] = [dy, -dx];
      const dist = Math.hypot(dx, dy);

      const deadzone = 12;
      if (dist > deadzone) {
        this.input.left = dx < -deadzone;
        this.input.right = dx > deadzone;
        this.input.up = dy < -deadzone;
        this.input.down = dy > deadzone;
      }
    };

    const onPointerUp = () => {
      spinX = null;
      if (!isDragging) return;
      isDragging = false;
      this.input.left = false;
      this.input.right = false;
      this.input.up = false;
      this.input.down = false;
    };

    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('contextmenu', e => {
      if (!e.target.closest('.modal-card')) e.preventDefault(); // tasto destro = gira la vista, niente menu
    });
  }

  setupEvents() {
    // Pulsante Cambio Vista 2D / 3D
    this.dom.viewBtn?.addEventListener('click', () => this.toggleViewMode());

    // Pulsante Biglia / Macchinina
    this.dom.vehicleBtn?.addEventListener('click', () => this.toggleVehicle());

    // Pulsante Mute
    this.dom.muteBtn?.addEventListener('click', () => this.toggleMute());

    // Pulsante Pausa
    this.dom.pauseBtn?.addEventListener('click', () => this.togglePause());

    // Pulsante Selettore Schemi
    this.dom.levelsBtn?.addEventListener('click', () => this.openLevelSelectModal());
    this.dom.levelPanelBtn?.addEventListener('click', () => this.openLevelSelectModal());
    this.dom.btnCloseLevels?.addEventListener('click', () => this.hideModals());
    this.dom.btnReorderLevels?.addEventListener('click', () => {
      this.reorderingLevels = !this.reorderingLevels;
      this.openLevelSelectModal();
    });
    this.dom.btnResetOrder?.addEventListener('click', () => {
      GAME_LEVELS.splice(0, GAME_LEVELS.length, ...LevelOrder.sort(GAME_LEVELS, this.defaultLevelIds));
      LevelOrder.reset();
      this.afterLevelOrderChange();
    });

    // Pulsante Opzioni Pista
    this.dom.optionsBtn?.addEventListener('click', () => this.openOptionsModal());
    this.dom.btnCloseOptions?.addEventListener('click', () => this.hideModals());

    // Modale Game Over: Ricomincia dall'inizio (Schema 1 con 3 vite)
    this.dom.btnRestartAll?.addEventListener('click', () => {
      this.hideModals();
      this.lives = this.maxLives;
      this.updateHeartsUI();
      this.loadLevel(0);
      this.state = 'PLAYING';
    });

    // Modale Game Over: Riprova questo schema (con 3 vite)
    this.dom.btnRetryLevel?.addEventListener('click', () => {
      this.hideModals();
      this.lives = this.maxLives;
      this.updateHeartsUI();
      this.loadLevel(this.currentLevelIndex);
      this.state = 'PLAYING';
    });

    // Modale Livello Completato: Passa allo schema successivo con 3 vite ricaricate
    this.dom.btnNextLevel?.addEventListener('click', () => {
      this.hideModals();
      if (this.currentLevelIndex < GAME_LEVELS.length - 1) {
        this.lives = this.maxLives;
        this.updateHeartsUI();
        this.loadLevel(this.currentLevelIndex + 1);
        this.state = 'PLAYING';
      }
    });

    // Modale Vittoria: Ricomincia partita
    this.dom.btnVictoryRestart?.addEventListener('click', () => {
      this.hideModals();
      this.lives = this.maxLives;
      this.updateHeartsUI();
      this.loadLevel(0);
      this.state = 'PLAYING';
    });

    // Modale Pausa: Riprendi
    this.dom.btnResume?.addEventListener('click', () => {
      this.togglePause();
    });
  }

  setupOptionsUI() {
    // Veicolo: biglia o macchinina
    this.dom.optVehicleMarble?.addEventListener('click', () => this.setVehicle('marble'));
    this.dom.optVehicleCar?.addEventListener('click', () => this.setVehicle('car'));

    // Checkpoints
    this.dom.optCpOn?.addEventListener('click', () => {
      this.options.checkpointsEnabled = true;
      this.dom.optCpOn.classList.add('active');
      this.dom.optCpOff.classList.remove('active');
    });
    this.dom.optCpOff?.addEventListener('click', () => {
      this.options.checkpointsEnabled = false;
      this.dom.optCpOff.classList.add('active');
      this.dom.optCpOn.classList.remove('active');
    });

    // Marble Skins
    const skinButtons = document.querySelectorAll('.skin-btn');
    skinButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const skin = btn.dataset.skin;
        this.options.skin = skin;
        this.renderer3d.setSkin(skin);
        skinButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.showNotification(`Biglia: ${btn.textContent}`, 'success', 1400);
      });
    });
  }

  // Comandi di guida nella barra in basso: macchinina o biglia
  updateDriveHint() {
    if (!this.dom.hintDrive) return;
    const wasd = '<span class="kbd">W</span><span class="kbd">A</span><span class="kbd">S</span><span class="kbd">D</span>';
    if (this.isCar()) this.dom.hintDrive.innerHTML = `Auto: ${wasd}`;
    else this.dom.hintDrive.innerHTML = `Guida: ${wasd} o <span class="kbd">↑</span><span class="kbd">←</span><span class="kbd">↓</span><span class="kbd">→</span>`;
  }

  // Pulsanti "Inclina" e "Centra" sopra le frecce touch: la biglia segue l'inclinazione del telefono.
  // Sul telefono si parte gia' cosi' dal pulsante "Gioca" della schermata iniziale.
  setupGyroButtons() {
    const toggle = document.getElementById('touch-gyro');
    const center = document.getElementById('touch-gyro-center');
    const pad = document.getElementById('touch-controls');
    if (!toggle || !center || !pad) return;
    pad.classList.toggle('phone-mode', !!this.phoneMode);
    document.getElementById('btn-phone-start')?.addEventListener('click', () => this.startPhoneMode());
    if (!TiltSensor.isSupported()) {
      toggle.hidden = true;
      return;
    }
    const show = (on) => {
      pad.classList.toggle('gyro-on', on);
      toggle.classList.toggle('active', on);
      center.hidden = !on;
    };
    // Accende il sensore; se non risponde si torna alle frecce
    this.turnGyroOn = async () => {
      if (!await this.gyro.enable()) {
        this.showNotification('📱 Inclinazione non disponibile: usa le frecce', 'danger', 2600);
        return;
      }
      show(true);
      this.showNotification('📱 Inclina il telefono per muovere la biglia. 🎯 = rimetti in piano', 'success', 3000);
      setTimeout(() => {
        if (this.gyro.active && !this.gyro.hasReading()) {
          this.gyro.disable();
          show(false);
          this.showNotification('📱 Questo dispositivo non ha il sensore di inclinazione: usa le frecce', 'danger', 2600);
        }
      }, 1500);
    };
    toggle.addEventListener('click', async () => {
      this.audio.ensureContext();
      if (this.gyro.active) {
        this.gyro.disable();
        show(false);
        this.showNotification('📱 Inclinazione spenta: usa le frecce', 'success', 1800);
        return;
      }
      await this.turnGyroOn();
    });
    center.addEventListener('click', () => {
      this.gyro.calibrate();
      this.showNotification('🎯 Posizione di riposo salvata', 'success', 1400);
    });
  }

  // Tocco su "Gioca" dal telefono: sensore (su iPhone qui compare la richiesta di permesso),
  // schermo intero e orizzontale bloccato dove il browser lo permette (Android), poi si parte
  async startPhoneMode() {
    this.audio.ensureContext();
    const sensor = this.turnGyroOn?.();
    try {
      await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' });
    } catch { /* non permesso: resta la rotazione del gioco fatta dalla pagina */ }
    try {
      const type = window.screen?.orientation?.type || '';
      await window.screen?.orientation?.lock?.(type.startsWith('landscape') ? type : 'landscape-primary');
    } catch { /* iPhone e browser senza blocco: la pagina gira il gioco da sola */ }
    await sensor;
    document.getElementById('phone-start-modal')?.classList.remove('active');
    this.handleResize();
    this.state = 'PLAYING';
  }

  openLevelSelectModal() {
    const grid = this.dom.levelsGridContainer;
    if (!grid) return;
    grid.innerHTML = '';
    const reordering = !!this.reorderingLevels;
    grid.classList.toggle('reordering', reordering);
    this.dom.btnReorderLevels?.classList.toggle('active', reordering);
    if (this.dom.btnReorderLevels) this.dom.btnReorderLevels.innerHTML = reordering ? '<span>✔️ Fatto</span>' : '<span>↕️ Riordina</span>';
    if (this.dom.btnResetOrder) this.dom.btnResetOrder.hidden = !reordering;

    const records = Records.loadAll();
    const movable = this.movableLevelCount();
    GAME_LEVELS.forEach((lvl, idx) => {
      const rec = Records.get(lvl.id, records);
      const card = document.createElement('div');
      card.className = `level-card ${idx === this.currentLevelIndex ? 'current' : ''}`;
      card.title = `${lvl.name}: ${lvl.subtitle}`; // full text on hover (card clamps it to one line)
      card.innerHTML = `
        <div class="level-card-top">
          <span class="level-card-icon">${escapeHtml(lvl.icon)}</span>
          <span class="level-card-difficulty ${escapeHtml(lvl.tier)}">${escapeHtml(lvl.tag)}</span>
        </div>
        <div class="level-card-title">${idx + 1}. ${escapeHtml(lvl.name)}</div>
        <div class="level-card-subtitle">${escapeHtml(lvl.subtitle)}</div>
        <div class="level-card-record">${rec ? `${Records.starsText(rec.stars)} ${Records.formatTime(rec.time)}` : '☆☆☆ --:--.-'}</div>
        <div class="level-card-move">
          <button data-move="-1" title="Sposta prima" ${idx === 0 || idx >= movable ? 'disabled' : ''}>◀</button>
          <button data-move="1" title="Sposta dopo" ${idx >= movable - 1 ? 'disabled' : ''}>▶</button>
        </div>
      `;

      card.addEventListener('click', (e) => {
        if (reordering) {
          const move = Number(e.target.closest('[data-move]')?.dataset.move);
          if (move) this.moveLevel(idx, idx + move);
          return;
        }
        this.hideModals();
        this.lives = this.maxLives;
        this.updateHeartsUI();
        this.loadLevel(idx);
        this.state = 'PLAYING';
      });

      // Trascinamento col mouse (sul telefono restano le frecce)
      if (reordering && idx < movable) {
        card.draggable = true;
        card.addEventListener('dragstart', (e) => {
          this.dragLevelIndex = idx;
          e.dataTransfer.effectAllowed = 'move';
          card.classList.add('dragging');
        });
        card.addEventListener('dragend', () => card.classList.remove('dragging'));
        card.addEventListener('dragover', (e) => {
          e.preventDefault();
          card.classList.add('drop-target');
        });
        card.addEventListener('dragleave', () => card.classList.remove('drop-target'));
        card.addEventListener('drop', (e) => {
          e.preventDefault();
          this.moveLevel(this.dragLevelIndex, idx);
        });
      }

      grid.appendChild(card);
    });

    this.dom.levelSelectModal?.classList.add('active');
  }

  // Schemi riordinabili: tutti tranne quello dell'editor, che resta in fondo
  movableLevelCount() {
    return GAME_LEVELS.filter(l => l.id !== 'custom').length;
  }

  // Sposta lo schema da from a to (indici in GAME_LEVELS) e salva il nuovo ordine
  moveLevel(from, to) {
    const movable = this.movableLevelCount();
    if (from === to || from < 0 || to < 0 || from >= movable || to >= movable) return;
    const [lvl] = GAME_LEVELS.splice(from, 1);
    GAME_LEVELS.splice(to, 0, lvl);
    LevelOrder.save(GAME_LEVELS);
    this.afterLevelOrderChange();
  }

  // L'ordine e' cambiato: lo schema in corso resta lo stesso ma con un altro numero
  afterLevelOrderChange() {
    this.currentLevelIndex = GAME_LEVELS.indexOf(this.level);
    this.updateLevelBadge();
    this.openLevelSelectModal();
  }

  updateLevelBadge() {
    if (this.dom.levelBadge) this.dom.levelBadge.textContent = `${this.currentLevelIndex + 1}/${GAME_LEVELS.length}`;
  }

  openOptionsModal() {
    this.dom.optionsModal?.classList.add('active');
  }

  // Passa alla visuale successiva della telecamera (tasto V)
  toggleViewMode() {
    const view = this.renderer3d.nextView();
    this.syncViewButton();
    this.audio.playViewSwitch(!view.top);
    this.showNotification(`${view.label} — ${view.name}`, 'success', 1600);
  }

  // Pulsante e modo di gioco allineati alla visuale del renderer
  syncViewButton() {
    const view = this.renderer3d.getView();
    this.viewMode = view.top ? '2D' : '3D';
    if (this.dom.viewBtn) {
      this.dom.viewBtn.innerHTML = view.label;
      this.dom.viewBtn.classList.toggle('active-3d', !view.top);
      this.dom.viewBtn.title = `${view.name} (Premi V per cambiare visuale)`;
    }
  }

  toggleMute() {
    const isMuted = this.audio.toggleMute();
    if (this.dom.muteBtn) {
      this.dom.muteBtn.innerHTML = isMuted ? '🔇' : '🔊';
      this.dom.muteBtn.title = isMuted ? 'Attiva audio (M)' : 'Disattiva audio (M)';
    }
  }

  togglePause() {
    if (document.getElementById('phone-start-modal')?.classList.contains('active')) return;
    if (this.state === 'PLAYING') {
      this.state = 'PAUSED';
      this.audio.stopRoll();
      this.dom.pauseModal?.classList.add('active');
    } else if (this.state === 'PAUSED') {
      this.dom.pauseModal?.classList.remove('active');
      this.state = 'PLAYING';
    }
  }

  hideModals() {
    this.dom.gameOverModal?.classList.remove('active');
    this.dom.victoryModal?.classList.remove('active');
    this.dom.levelClearModal?.classList.remove('active');
    this.dom.pauseModal?.classList.remove('active');
    this.dom.levelSelectModal?.classList.remove('active');
    this.reorderingLevels = false;
    this.dom.optionsModal?.classList.remove('active');
  }

  showNotification(text, type = 'danger', duration = 2400) {
    if (!this.dom.notification) return;
    this.dom.notification.textContent = text;
    this.dom.notification.className = `show ${type}`;

    clearTimeout(this.notificationTimeout);
    this.notificationTimeout = setTimeout(() => {
      if (this.dom.notification) {
        this.dom.notification.className = '';
      }
    }, duration);
  }

  // Carica uno specifico schema (indice 0-based in GAME_LEVELS)
  // index.html?custom: lo schema dell'editor va in fondo alla lista e si parte da li' (indice, o null)
  addCustomLevel() {
    if (!new URLSearchParams(window.location.search).has('custom')) return null;
    const custom = CustomLevel.get();
    if (!CustomLevel.build(custom)) return null; // schema rovinato: meglio partire dal primo che bloccare il gioco
    GAME_LEVELS.push(CustomLevel.toGameLevel(custom, 'custom'));
    return GAME_LEVELS.length - 1;
  }

  loadLevel(index) {
    this.currentLevelIndex = index;
    const levelData = GAME_LEVELS[index];
    this.level = levelData;
    this.track = new Track(levelData);

    this.reachedCheckpoints.clear();
    this.lastCheckpointReached = null;
    this.lastSpeedPad = null;

    // Inizializza o riposiziona la biglia del giocatore
    if (!this.player) {
      this.player = new PlayerMarble(levelData.startPad.x, levelData.startPad.y);
      this.player.setVehicleSize(this.isCar());
    } else {
      this.player.reset(levelData.startPad.x, levelData.startPad.y);
    }
    this.settleOnTrack(this.player);

    // Inizializza le biglie ostacolo di questo schema
    this.enemies = levelData.enemies.map(cfg => new EnemyMarble(cfg));
    this.enemies.forEach(e => this.settleOnTrack(e));

    // Costruisce la scena 3D del nuovo schema
    this.renderer3d.buildLevel(this.track);
    this.renderer3d.resetSphereRotation(); // nuovo schema: vista frontale (lo yaw resta invece dopo una vita persa)
    this.aimCar();
    this.syncRendererMarbles();

    this.snapCamera();

    // Aggiorna interfaccia utente
    this.updateLevelBadge();
    if (this.dom.levelName) this.dom.levelName.textContent = levelData.name;

    this.particles.clear();
    this.levelTime = 0;
    this.replayRec = [];
    this.replayBest = Replays.get(levelData.id);
    this.levelLivesLost = 0;
    this.state = 'PLAYING';
    this.updateBestUI();

    this.showNotification(`🏁 ${levelData.name} - Inizia!`, 'success', 2000);
  }

  // Record dello schema corrente sotto al cronometro
  updateBestUI() {
    if (!this.dom.timerBest) return;
    const rec = Records.get(this.level.id);
    this.dom.timerBest.textContent = rec
      ? `Record ${Records.formatTime(rec.time)} ${Records.starsText(rec.stars)}`
      : `Riferimento ${Records.formatTime(this.track.parTime)}`;
  }

  syncRendererMarbles() {
    this.renderer3d.setMarbles([this.player, ...this.enemies]);
  }

  updateHeartsUI(damagedIndex = -1) {
    if (!this.dom.livesContainer) return;
    this.dom.livesContainer.innerHTML = '';

    for (let i = 0; i < this.maxLives; i++) {
      const heart = document.createElement('span');
      heart.className = 'heart';
      heart.textContent = '❤️';
      if (i >= this.lives) {
        heart.classList.add('lost');
      }
      if (i === damagedIndex) {
        heart.classList.add('damaged');
      }
      this.dom.livesContainer.appendChild(heart);
    }
  }

  loseLife(reason) {
    if (this.state !== 'PLAYING') return;

    this.lives--;
    this.levelLivesLost++;
    const damagedHeartIndex = this.lives;
    this.updateHeartsUI(damagedHeartIndex);
    this.audio.playLifeLost();
    this.camera.shake = 16;

    if (this.lives > 0) {
      this.state = 'RESPAWNING';
      this.respawnTimer = 1.0;
      this.showNotification(`⚠️ ${reason} - Vite rimaste: ${this.lives} di 3`, 'danger', 2200);
    } else {
      this.state = 'GAMEOVER';
      this.audio.stopRoll();
      this.audio.playGameOver();
      this.showNotification(`💀 Tutte le vite perse! Game Over!`, 'danger', 3000);

      setTimeout(() => {
        const statsDesc = document.getElementById('gameover-desc');
        if (statsDesc) {
          statsDesc.textContent = `Sei caduto nello Schema ${this.currentLevelIndex + 1} (${this.level.name}).`;
        }
        this.dom.gameOverModal?.classList.add('active');
      }, 700);
    }
  }

  isCar() {
    return this.options.vehicle === 'car';
  }

  // Macchinina appena (ri)partita: muso verso il tratto di pista che porta avanti (verso l'arrivo)
  aimCar() {
    if (!this.isCar()) return;
    const p = this.player;
    let best = null;
    for (let i = 0; i < CAR_AIM_DIRS; i++) {
      const a = (i / CAR_AIM_DIRS) * Math.PI * 2;
      const dx = Math.cos(a), dy = Math.sin(a);
      const x = p.x + dx * CAR_AIM_DIST, y = p.y + dy * CAR_AIM_DIST;
      if (!this.track.coversPoint(x, y, p.z)) continue;
      const progress = this.track.calculateProgress(x, y);
      if (!best || progress > best.progress) best = { progress, dx, dy };
    }
    if (best) this.renderer3d.setSphereYaw(ViewFrame.yawFor(best.dx, best.dy));
  }

  toggleVehicle() {
    this.setVehicle(this.isCar() ? 'marble' : 'car');
  }

  setVehicle(vehicle, { silent = false } = {}) {
    const isCar = vehicle === 'car';
    this.options.vehicle = vehicle;
    VehiclePref.save(vehicle);
    this.dom.optVehicleMarble?.classList.toggle('active', !isCar);
    this.dom.optVehicleCar?.classList.toggle('active', isCar);
    if (this.dom.vehicleBtn) {
      this.dom.vehicleBtn.innerHTML = isCar ? '🔵 Biglia' : '🏎️ Auto';
      this.dom.vehicleBtn.classList.toggle('active-car', isCar);
      this.dom.vehicleBtn.title = isCar
        ? 'Torna alla biglia (Tasto C)'
        : 'Gioca con la macchinina stile Micro Machines, vista da dietro come nei rally (Tasto C)';
    }
    this.player?.setVehicleSize(isCar);
    this.renderer3d.setVehicle(vehicle);
    this.syncViewButton(); // le visuali cambiano col veicolo
    this.syncRendererMarbles(); // ricrea il modello del giocatore (biglia o macchinina)
    this.aimCar();
    this.updateDriveHint();
    if (silent) return;
    this.showNotification(isCar
      ? '🏎️ Macchinina: W/S gas e freno, A/D sterzo, Spazio freno a mano'
      : '🔵 Biglia', 'success', 2600);
  }

  // Centra istantaneamente le fotocamere (vista dall'alto e 3D) sulla biglia, senza attraversare lo schema
  snapCamera() {
    this.camera.x = this.camera.targetX = this.player.x;
    this.camera.y = this.camera.targetY = this.player.y;
    this.renderer3d.camInitialized = false;
  }

  // Biglia appena (ri)posizionata: prende la quota del tratto piu' vicino, cosi' il filtro per piano
  // parte dal piano giusto (una tappa sotto un ponte non deve agganciare la biglia al ponte)
  settleOnTrack(marble) {
    const surf = this.track.getSurfaceAt(marble.x, marble.y);
    marble.surface = surf;
    marble.z = surf.z;
    if (marble === this.player) {
      // Ripartenza: la vista torna subito dal lato giusto, senza ruotare
      this.camera.flip = surf.flip;
      this.inputMirror = Track.isUpsideDown(surf.flip);
    }
  }

  // Tratti capovolti: la telecamera ruota con la pista; sul twist la biglia resta al centro
  // della carreggiata (binario), cosi' la rotazione non la porta contro le sponde
  followFlip(dt) {
    const p = this.player;
    const surf = p.surface;
    if (p.isAirborne || !surf) return;
    // Via piu' corta modulo 2: in fondo a una spirale (flip 2) il tratto dopo (flip 0) e' gia' dritto
    const gap = Track.flipDelta(surf.flip, this.camera.flip);
    // Resta entro un giro dalla pista (salti di 2 = 360°, vista identica): il giro sul bordo riparte da li'
    this.camera.flip = surf.flip - gap * (1 - Math.min(1, dt * 6));
    if (!surf.seg || surf.seg.type !== 'twist') return;
    const fr = Track.flipFrame(surf.seg);
    // La telecamera ruota dallo stesso verso della pista (resta dal lato della biglia, mai dietro la carreggiata).
    // La normale laterale cambia segno a ogni mezzo giro, il verso di rotazione no: si divide per sin(phi).
    const n = Track.bendPoint(fr, 0, 0, 1, true, p);
    const b = ViewFrame.basis(this.renderer3d.sphereYaw);
    const side = (n.x * b.rx + n.y * b.ry) * Math.sign(Math.sin(Math.PI * surf.flip));
    if (Math.abs(side) > 0.05) this.camera.rollSide = Math.sign(side);
    const { px, py } = surf;
    const nx = -fr.uy, ny = fr.ux;
    const pull = Math.min(1, dt * 8);
    const vLat = p.vx * nx + p.vy * ny;
    p.x += (px - p.x) * pull;
    p.y += (py - p.y) * pull;
    p.vx -= nx * vLat * pull;
    p.vy -= ny * vLat * pull;
  }

  // Resetta la biglia: riparte dall'ultima tappa numerata raggiunta, se attiva
  restartCurrentLevel(reason = '') {
    if (this.options.checkpointsEnabled && this.lastCheckpointReached) {
      this.player.reset(this.lastCheckpointReached.x, this.lastCheckpointReached.y);
      this.showNotification(`🔄 Ripartenza dalla Tappa ${this.lastCheckpointReached.label || this.lastCheckpointReached.id}!`, 'warning', 1800);
    } else {
      this.player.reset(this.level.startPad.x, this.level.startPad.y);
      if (reason) this.showNotification(reason, 'warning', 1800);
    }
    this.settleOnTrack(this.player);
    this.track.resetMechanisms(); // blocchi e coppe aperti verso l'ingresso, ascensori al piano di partenza

    this.enemies.forEach(e => { e.resetToInitial(); this.settleOnTrack(e); });
    this.aimCar();
    this.syncRendererMarbles();
    this.particles.clear();
    this.state = 'PLAYING';
  }

  resolveCollision(m1, m2) {
    if (!m1 || !m2 || m1.isFalling || m2.isFalling) return null;
    // Piani diversi (ponte sopra, faccia capovolta sotto la stessa lastra): nessun contatto
    if (!this.track.onLayer(m1.z || 0, m2.z || 0)) return null;
    const dx = m2.x - m1.x;
    const dy = m2.y - m1.y;
    const dist = Math.hypot(dx, dy);
    const minDist = m1.radius + m2.radius;

    if (dist < minDist && dist > 0.001) {
      const nx = dx / dist;
      const ny = dy / dist;

      const overlap = minDist - dist;
      m1.x -= nx * (overlap * 0.5);
      m1.y -= ny * (overlap * 0.5);
      m2.x += nx * (overlap * 0.5);
      m2.y += ny * (overlap * 0.5);

      const kx = m1.vx - m2.vx;
      const ky = m1.vy - m2.vy;
      const p = 2 * (nx * kx + ny * ky) / 2;

      m1.vx -= p * nx * 1.2;
      m1.vy -= p * ny * 1.2;
      m2.vx += p * nx * 1.2;
      m2.vy += p * ny * 1.2;

      return {
        contactX: m1.x + nx * m1.radius,
        contactY: m1.y + ny * m1.radius,
        intensity: Math.hypot(kx, ky)
      };
    }
    return null;
  }

  update(dt) {
    this.gameTime += dt;

    if (this.state === 'PAUSED') return;

    if (this.state === 'PLAYING') {
      this.levelTime += dt;
      this.recordReplay();

      // 1. GESTIONE INPUT & FISICA 
      // Shift + ←/→ ruota la vista attorno alla biglia (terzo asse)
      const car = this.isCar();
      const turning = this.input.shift && !car;
      const stick = this.gyro.read();
      this.input.stickX = stick.x;
      this.input.stickY = stick.y;
      let move = turning ? { ...this.input, left: false, right: false } : this.input;
      if (car && (stick.x || stick.y)) {
        // La macchinina va a tasti: l'inclinazione oltre un quarto vale come freccia premuta
        const on = 0.25;
        move = {
          ...move,
          left: move.left || stick.x < -on,
          right: move.right || stick.x > on,
          up: move.up || stick.y < -on,
          down: move.down || stick.y > on
        };
      }
      if (turning) {
        this.renderer3d.rotateSphereYaw((this.input.left - this.input.right) * YAW_SPEED * dt);
      }
      const yaw = this.renderer3d.sphereYaw;
      // A vista capovolta destra/sinistra si invertono: aggiornato solo senza direzioni premute,
      // cosi' un tasto tenuto durante il twist continua a spingere dalla stessa parte
      if (!(move.up || move.down || move.left || move.right || Math.hypot(stick.x, stick.y) > 0.25)) {
        this.inputMirror = Track.isUpsideDown(this.camera.flip);
      }
      const mirror = this.inputMirror;

      if (car) {
        // Macchinina: muso e vista seguono lo yaw voluto (non quello addolcito della telecamera)
        this.renderer3d.rotateSphereYaw(this.player.applyCarInput(move, dt, this.renderer3d.targetSphereYaw, mirror));
      } else {
        // Biglia: guida diretta (tasti, trascinamento o inclinazione del telefono)
        this.player.applyInput(move, dt, yaw, mirror);
      }

      this.stepPlayer(dt);

      // Particelle polvere di rotolamento se corre veloce
      this.particles.emitRollDust(this.player.x, this.player.y, this.player.vx, this.player.vy);

      // Aggiorna suono di rotolamento proporzionale alla velocità
      const playerSpeed = Math.hypot(this.player.vx, this.player.vy);
      this.audio.updateRoll(playerSpeed / 400);

      // 2. PEDANE TURBO ACCELERATRICI (SPEED PADS)
      const speedPad = this.track.checkSpeedPad(this.player.x, this.player.y, this.player.radius);
      if (speedPad && (!this.lastSpeedPad || this.lastSpeedPad !== speedPad)) {
        this.lastSpeedPad = speedPad;
        this.player.applySpeedBoost(speedPad.dirX, speedPad.dirY, speedPad.boost || 320);
        this.audio.playSpeedBoost();
        this.particles.emitSparks(this.player.x, this.player.y, 22, '#00d2ff');
        this.showNotification('⚡ TURBO BOOST!', 'success', 1200);
      } else if (!speedPad) {
        this.lastSpeedPad = null;
      }

      // 3. TAPPE NUMERATE (CHECKPOINT)
      if (this.options.checkpointsEnabled) {
        const cp = this.track.checkCheckpoint(this.player.x, this.player.y, this.player.radius);
        if (cp && !this.reachedCheckpoints.has(cp.id)) {
          this.reachedCheckpoints.add(cp.id);
          this.lastCheckpointReached = cp;
          this.audio.playCheckpoint();
          this.particles.emitConfetti(cp.x, cp.y, 30);
          this.showNotification(`📍 Tappa ${cp.label || cp.id} raggiunta!`, 'success', 1600);
        }
      }

      // 3b. INTERRUTTORI E CANCELLI
      const sw = this.track.pressSwitchAt(this.player, this.levelTime);
      if (sw) {
        const timed = this.track.gates.find(g => g.id === sw.id && g.duration);
        this.audio.playGate(true);
        this.particles.emitSparks(sw.x, sw.y, 24, '#2ed573');
        this.showNotification(timed ? `🔓 Cancello aperto per ${timed.duration} secondi: corri!` : '🔓 Cancello aperto!', 'success', 1800);
      }
      if (this.track.updateGates(this.levelTime).length) {
        this.audio.playGate(false);
        this.showNotification('🔒 Il cancello si è richiuso!', 'warning', 1600);
      }

      // 4. Aggiorna biglie ostacolo
      for (let enemy of this.enemies) {
        enemy.updateAI(dt);
        enemy.surface = this.track.getSurfaceAt(enemy.x, enemy.y, enemy.z);
        enemy.z = enemy.surface.z;
      }

      // 5. Collisioni tra biglia del giocatore e biglie nemiche (in volo le sorvola)
      const touchingTrack = !this.player.isAirborne && !this.player.wrap;
      for (let enemy of this.enemies) {
        if (!touchingTrack) break;
        const col = this.resolveCollision(this.player, enemy);
        if (col) {
          this.particles.emitSparks(col.contactX, col.contactY, 26, '#ff4757');
          this.audio.playMarbleClack(1.4);
          this.player.isHit = true;
          this.player.hitTimer = 0.5;
          enemy.isHit = true;
          enemy.hitTimer = 0.5;

          this.loseLife("Hai toccato un'altra biglia!");
          break;
        }
      }

      // 6. Controllo raggiungimento del traguardo
      if (this.state === 'PLAYING') {
        if (this.track.checkFinish(this.player.x, this.player.y, this.player.radius)) {
          this.handleLevelCompleted();
        }
      }

      // 7. Calcolo e aggiornamento percentuale avanzamento
      const progress = this.track.calculateProgress(this.player.x, this.player.y);
      if (this.dom.progressBar) {
        this.dom.progressBar.style.width = `${Math.round(progress * 100)}%`;
      }
    } else if (this.state === 'RESPAWNING') {
      this.player.update(dt);
      this.enemies.forEach(e => e.updateAI(dt));
      this.respawnTimer -= dt;

      if (this.respawnTimer <= 0) {
        this.restartCurrentLevel("Riprova!");
      }
    }

    this.particles.update(dt);

    if (this.camera.shake > 0) {
      this.camera.shake = Math.max(0, this.camera.shake - dt * 25);
    }

    // Inseguimento fotocamera con proiezione in avanti (lead-ahead)
    const leadX = (this.player.vx || 0) * 0.22;
    const leadY = (this.player.vy || 0) * 0.22;

    this.camera.targetX = this.player.x + leadX;
    this.camera.targetY = this.player.y + leadY;

    if (this.viewMode === '3D') {
      // Bank in base alla velocità laterale sullo schermo
      const b = ViewFrame.basis(this.renderer3d.sphereYaw);
      const upright = Math.cos(Math.PI * this.camera.flip); // -1 a vista capovolta
      const lateral = ((this.player.vx || 0) * b.rx + (this.player.vy || 0) * b.ry) * upright;
      const targetBank = Math.max(-0.05, Math.min(0.05, lateral * 0.00015));
      this.camera.bankAngle += (targetBank - this.camera.bankAngle) * Math.min(1, dt * 5.0);
    } else {
      this.camera.bankAngle *= Math.max(0, 1 - dt * 8);
    }

    const cameraSpeed = 6.0;
    this.camera.x += (this.camera.targetX - this.camera.x) * Math.min(1, dt * cameraSpeed);
    this.camera.y += (this.camera.targetY - this.camera.y) * Math.min(1, dt * cameraSpeed);

    if (this.dom.timerValue) {
      this.dom.timerValue.textContent = Records.formatTime(this.levelTime);
    }
  }

  // Un passo della biglia del giocatore: giro sul bordo, oppure moto + quota + capovolgimento,
  // poi sponde (rimbalzo) e bordi aperti (caduta). Stesso ciclo usato dai test di percorso.
  stepPlayer(dt) {
    const p = this.player;
    this.track.updateLifts(dt, p);
    this.track.updateCups(dt, p.pivot ? p.pivot.pv : this.track.pivotAt(p)); // la coppa torna solo dopo che la biglia e' uscita
    if (p.wrap) {
      this.updateWrap(dt);
      return;
    }
    if (p.pivot) {
      this.updatePivot(dt);
      return;
    }
    const prevX = p.x, prevY = p.y;
    // Ghiaccio: niente attrito e poca presa ai comandi diretti dal passo dopo (applyInput; in inclinazione
    // la gravita' tira comunque); fango: attrito forte; nastro: spinta costante lungo la striscia;
    // calamite: tirano verso il proprio centro
    const onTrack = !p.isAirborne && !p.isFalling;
    const surfaceKind = onTrack && Object.keys(SURFACES).find(kind => this.track.stripAt(this.track[kind], p));
    const surface = SURFACES[surfaceKind];
    const belt = onTrack && this.track.stripAt(this.track.conveyors, p);
    p.grip = surface ? surface.grip : 1;
    if (belt) {
      p.ax += belt.ux * belt.push;
      p.ay += belt.uy * belt.push;
    }
    if (onTrack) this.track.applyMagnets(p);
    p.update(dt, surface ? surface.friction : undefined);
    this.updatePlayerHeight();
    this.followFlip(dt);
    if (this.state !== 'PLAYING' || p.isAirborne || p.wrap) return;

    // Cancelli chiusi: la biglia non passa
    const gateHit = this.track.resolveGateCollision(p, prevX, prevY);
    if (gateHit && gateHit.impactSpeed > 25) {
      this.audio.playBarrierBounce(gateHit.impactSpeed / 200);
    }

    // Blocchi girevoli: sponda che gira col blocco, binario lungo l'apertura, fermata al centro
    const pivotHit = this.track.resolvePivotWalls(p, prevX, prevY);
    if (pivotHit && pivotHit.impactSpeed > 25) {
      this.audio.playBarrierBounce(pivotHit.impactSpeed / 200);
    }
    this.catchPivot(dt);

    // Respingenti: rilancio verso l'esterno del fungo
    const bumperHit = this.track.resolveBumperCollision(p);
    if (bumperHit) {
      this.particles.emitSparks(bumperHit.x, bumperHit.y, 14, TRICK_COLORS.bumper);
      this.audio.playBumper();
    }

    // Barriere della pista: rimbalzo elastico ammortizzato
    const barrierHit = this.track.resolveBarrierCollision(p, 0.40);
    if (barrierHit && barrierHit.fell) {
      this.startFall();
    } else if (barrierHit && barrierHit.bounced && barrierHit.impactSpeed > 25) {
      this.particles.emitBarrierHit(barrierHit.contactX, barrierHit.contactY);
      this.audio.playBarrierBounce(barrierHit.impactSpeed / 200);
    }

    if (barrierHit?.fell) return;
    // Buco nel pavimento: la biglia frena e cade dentro (senza scavalcare il bordo del buco in caduta)
    const hole = this.track.holeAt(p);
    if (hole) {
      p.x += (hole.x - p.x) * 0.5;
      p.y += (hole.y - p.y) * 0.5;
      p.vx *= 0.15;
      p.vy *= 0.15;
      this.startFall();
      return;
    }

    // Portale (dopo cancelli e sponde, che usano la posizione prima del passo)
    const portal = this.track.portalAt(p);
    if (portal) this.teleport(portal);
  }

  // Portale: la biglia riappare sull'uscita e riparte lungo la sua direzione con la velocita' che aveva
  teleport(portal) {
    const p = this.player;
    const speed = Math.max(PORTAL_MIN_SPEED, Math.hypot(p.vx, p.vy));
    this.particles.emitSparks(p.x, p.y, 24, PORTAL_COLORS.in);
    p.x = portal.to.x;
    p.y = portal.to.y;
    this.settleOnTrack(p);
    p.vx = portal.dirX * speed;
    p.vy = portal.dirY * speed;
    if (this.isCar()) this.renderer3d.setSphereYaw(ViewFrame.yawFor(portal.dirX, portal.dirY));
    this.snapCamera();
    this.particles.emitSparks(p.x, p.y, 24, PORTAL_COLORS.out);
    this.audio.playPortal();
  }

  // Biglia sul blocco girevole: binario lungo l'asse dell'apertura (resta centrata, come sul twist);
  // al centro, se arriva piano, si ferma e il blocco aspetta i comandi (updatePivot)
  catchPivot(dt) {
    const p = this.player;
    const pv = this.track.pivotAt(p);
    if (!pv) {
      p.pivotLeft = null;
      return;
    }
    const o = Track.pivotDir(pv);
    const nx = -o.y, ny = o.x;
    const lat = (p.x - pv.x) * nx + (p.y - pv.y) * ny;
    const vLat = p.vx * nx + p.vy * ny;
    const pull = Math.min(1, dt * 8);
    p.x -= nx * lat * pull;
    p.y -= ny * lat * pull;
    p.vx -= nx * vLat * pull;
    p.vy -= ny * vLat * pull;
    if (pv === p.pivotLeft) return; // appena ripartita: non la riprende finche' non esce dal disco
    if (Math.hypot(p.x - pv.x, p.y - pv.y) > PIVOT_CATCH || Math.hypot(p.vx, p.vy) > PIVOT_CATCH_SPEED) return;
    p.pivot = { pv, t: 1, from: pv.angle, to: pv.angle, yawTurn: 0, armed: true };
    p.x = pv.x;
    p.y = pv.y;
    p.vx = 0;
    p.vy = 0;
    this.audio.playBarrierBounce(0.6);
  }

  // Biglia ferma nel blocco girevole. Spinta di lato (dopo aver rilasciato i tasti): il blocco gira di 90°
  // da quella parte e la vista gira con lui fino a guardare l'apertura; spinta verso l'apertura: riparte.
  updatePivot(dt) {
    const p = this.player, s = p.pivot, pv = s.pv;
    p.x = pv.x;
    p.y = pv.y;
    p.vx = 0;
    p.vy = 0;
    if (s.t < 1) {
      const k = Math.min(1 - s.t, dt / PIVOT_TURN_TIME);
      s.t += k;
      pv.angle = s.from + (s.to - s.from) * s.t;
      this.renderer3d.rotateSphereYaw(s.yawTurn * k);
      return;
    }
    const o = Track.pivotDir(pv);
    if (pv.cup) {
      // Coppa: dopo una breve sosta si ribalta da sola, poi versa fuori la biglia (i comandi non contano)
      s.wait = (s.wait || 0) + dt;
      if (!s.tipped && s.wait >= CUP_DELAY) {
        this.startPivotTurn(s, pv, pv.cup === 'L' ? -1 : 1);
        s.tipped = true;
      } else if (s.tipped) {
        this.leavePivot(pv, o);
      }
      return;
    }
    const push = Math.hypot(p.ax, p.ay);
    if (push < 1) {
      s.armed = true;
      return;
    }
    const along = (p.ax * o.x + p.ay * o.y) / push;
    const side = (p.ax * -o.y + p.ay * o.x) / push;
    if (along > 0.7) {
      this.leavePivot(pv, o);
    } else if (s.armed && Math.abs(side) > 0.7) {
      this.startPivotTurn(s, pv, Math.sign(side));
    }
  }

  // Il blocco (o la coppa) gira di 90° da quel lato (sign +1 = orario a schermo, y verso il basso)
  startPivotTurn(s, pv, sign) {
    const to = pv.angle + sign * Math.PI / 2;
    // Vista rivolta alla nuova apertura (avanti = (-sin yaw, -cos yaw)), per la via piu' corta
    const yaw = this.renderer3d.targetSphereYaw ?? this.renderer3d.sphereYaw;
    const turn = ViewFrame.yawFor(Math.cos(to), Math.sin(to)) - yaw;
    Object.assign(s, { t: 0, from: pv.angle, to, yawTurn: Math.atan2(Math.sin(turn), Math.cos(turn)), armed: false });
    this.audio.playGate(true);
  }

  // La biglia riparte dall'apertura (o = suo versore)
  leavePivot(pv, o) {
    const p = this.player;
    p.pivot = null;
    p.pivotLeft = pv;
    p.vx = o.x * PIVOT_EXIT_SPEED;
    p.vy = o.y * PIVOT_EXIT_SPEED;
  }

  // Quota della biglia: segue la pista restando sul proprio piano agli incroci,
  // oppure vola dopo il trampolino fino alla pedana d'atterraggio
  updatePlayerHeight() {
    const p = this.player;
    p.surface = null;

    if (p.isAirborne) {
      if (p.vz > 0) return;
      // Atterra sul primo tratto sotto di se' (pedana del salto, piano inferiore dopo una caduta)
      const ground = this.track.surfaceBelow(p.x, p.y, p.z + AIR_CATCH);
      if (ground !== null && p.z <= ground) {
        p.z = ground;
        p.vz = 0;
        p.isAirborne = false;
        this.audio.playLanding();
        this.particles.emitSparks(p.x, p.y, 18, '#2ed573');
      } else if (ground === null && p.z < p.airFromZ - FALL_DEATH_DROP) {
        this.loseLife('Sei caduto nel vuoto!');
      }
      return;
    }

    const wrap = this.track.getWrapAt(p);
    if (wrap) {
      // Mezzo giro attorno alla testata della lastra alla velocita' d'arrivo (minimo garantito)
      p.wrap = {
        ...wrap, phi: 0, speed: Math.max(WRAP_MIN_SPEED, Math.hypot(p.vx, p.vy)), h: p.z + FLIP_AXIS, flip: wrap.flip1,
        yawTurn: ViewFrame.wrapTurn(this.renderer3d.sphereYaw, -wrap.out.y, wrap.out.x)
      };
      p.vx = 0;
      p.vy = 0;
      return;
    }

    const loop = this.track.loopAt(p);
    if (loop) {
      // Giro della morte: stessa guida del giro sul bordo (p.wrap), con la velocita' d'ingresso v0
      p.wrap = { loop, phi: 0, dir: 1, v0: Math.hypot(p.vx, p.vy), h: p.z + p.radius, flip: 0 };
      p.x = loop.x;
      p.y = loop.y;
      p.vx = 0;
      p.vy = 0;
      return;
    }

    const launch = this.track.getJumpLaunch(p);
    if (launch) {
      // Velocita' orizzontale scelta per atterrare sulla pedana, qualunque sia la rincorsa
      const vz = 170;
      const drop = launch.z - launch.target.z;
      const flightTime = (vz + Math.sqrt(vz * vz + 2 * AIR_GRAVITY * drop)) / AIR_GRAVITY;
      const speed = Math.hypot(launch.target.x - p.x, launch.target.y - p.y) / flightTime;
      p.vx = launch.ux * speed;
      p.vy = launch.uy * speed;
      p.z = launch.z;
      p.vz = vz;
      p.airFromZ = launch.z;
      p.isAirborne = true;
      this.audio.playJumpLaunch();
      return;
    }

    p.surface = this.track.getSurfaceAt(p.x, p.y, p.z);
    p.z = p.surface.z;
  }

  // Giro sul bordo in corso: la biglia percorre mezzo cerchio attorno alla testata (rotazione di 180°
  // attorno a un asse trasversale). La vista fa lo stesso giro attorno all'asse del bordo (yaw riflesso +
  // capovolgimento): a schermo la biglia prosegue dalla stessa parte e il tasto tenuto continua a spingerla.
  updateWrap(dt) {
    const p = this.player;
    const w = p.wrap;
    if (w.loop) {
      this.updateLoop(dt);
      return;
    }
    const radius = Math.abs(w.z1 - w.z2) / 2;
    const dPhi = Math.min(Math.PI - w.phi, (w.speed * dt) / radius);
    w.phi += dPhi;
    const k = w.phi / Math.PI;
    const bulge = Math.sin(w.phi) * radius;
    p.x = w.base.x + w.out.x * bulge;
    p.y = w.base.y + w.out.y * bulge;
    p.z = w.z1 + (w.z2 - w.z1) * k;
    w.h = (w.z1 + w.z2) / 2 + FLIP_AXIS + ((w.z1 - w.z2) / 2) * Math.cos(w.phi);
    w.flip = w.flip1 + (w.flip2 - w.flip1) * k;
    this.camera.flip = w.flip;
    this.renderer3d.rotateSphereYaw(w.yawTurn * dPhi / Math.PI);
    if (w.phi < Math.PI) return;

    // Fine giro: riparte sull'altra faccia, verso opposto, con la stessa velocita'
    p.wrap = null;
    p.x = w.base.x - w.out.x * WRAP_EXIT;
    p.y = w.base.y - w.out.y * WRAP_EXIT;
    p.z = w.z2;
    p.vx = -w.out.x * w.speed;
    p.vy = -w.out.y * w.speed;
    this.inputMirror = Track.isUpsideDown(w.flip2);
    p.surface = this.track.getSurfaceAt(p.x, p.y, p.z);
  }

  // Giro della morte in corso: la biglia percorre il cerchio verticale (phi = angolo dal piede) perdendo
  // velocita' in salita come una biglia vera (v² = v0² - 2·g·altezza, g scelta perche' in cima resti
  // proprio la velocita' minima a LOOP_MIN_SPEED). Senza rincorsa si ferma prima della cima e torna indietro.
  // La vista ruota con lei (flip 0 → 2 = un giro intero).
  updateLoop(dt) {
    const p = this.player, w = p.wrap, lp = w.loop;
    const radius = lp.r - p.radius; // cerchio percorso dal centro della biglia
    const g = LOOP_MIN_SPEED ** 2 / (5 * lp.r);
    const v = Math.sqrt(Math.max(0, w.v0 ** 2 - 2 * g * lp.r * (1 - Math.cos(w.phi))));
    if (w.dir > 0 && w.v0 < LOOP_MIN_SPEED && (v < 30 || w.phi > LOOP_FAIL_ANGLE)) w.dir = -1;
    w.phi = Math.min(Math.PI * 2, Math.max(0, w.phi + w.dir * Math.max(v, 30) * dt / radius));
    const along = radius * Math.sin(w.phi);
    p.x = lp.x + lp.ux * along;
    p.y = lp.y + lp.uy * along;
    w.h = lp.z + lp.r - radius * Math.cos(w.phi);
    w.flip = w.phi / Math.PI;
    this.camera.flip = w.flip;
    if (w.phi > 0 && w.phi < Math.PI * 2) return;

    // Uscita: avanti col cerchio chiuso, indietro se e' tornata al piede; fuori dal raggio d'aggancio
    const out = w.phi > 0 ? 1 : -1;
    const speed = w.v0 * (out > 0 ? 1 : LOOP_BACK_KEEP);
    p.wrap = null;
    p.x = lp.x + lp.ux * out * (LOOP_CATCH + 1);
    p.y = lp.y + lp.uy * out * (LOOP_CATCH + 1);
    p.z = lp.z;
    p.vx = lp.ux * out * speed;
    p.vy = lp.uy * out * speed;
    this.camera.flip = 0;
    p.surface = this.track.getSurfaceAt(p.x, p.y, p.z);
  }

  // Biglia oltre un bordo senza sponda: sul lato superiore cade (e puo' atterrare sul piano sotto),
  // a testa in giu' si stacca dalla pista e la vita e' persa
  startFall() {
    const p = this.player;
    if (p.surface && Track.isUpsideDown(p.surface.flip)) {
      p.isFalling = true;
      this.loseLife('Sei caduto nel vuoto!');
      return;
    }
    p.isAirborne = true;
    p.vz = 0;
    p.airFromZ = p.z;
    p.surface = null;
  }

  // Gestione completamento schema
  handleLevelCompleted() {
    this.audio.stopRoll();
    this.particles.emitConfetti(this.track.finishPad.x, this.track.finishPad.y, 80);
    this.showResult(this.currentLevelIndex === GAME_LEVELS.length - 1 ? 'victory' : 'levelclear');

    if (this.currentLevelIndex === GAME_LEVELS.length - 1) {
      // Vittoria finale su tutti gli schemi!
      this.state = 'VICTORY';
      this.audio.playVictory();
      this.showNotification(`🏆 VITTORIA TOTALE! HAI COMPLETATO TUTTI I ${GAME_LEVELS.length} SCHEMI!`, 'success', 4500);

      setTimeout(() => {
        const vicDesc = document.getElementById('victory-desc');
        if (vicDesc) {
          vicDesc.textContent = `Sei un autentico Maestro della Biglia! Hai superato tutti e ${GAME_LEVELS.length} gli schemi con ${this.lives} vite residue!`;
        }
        this.dom.victoryModal?.classList.add('active');
      }, 1000);
    } else {
      // Schema completato, passa al successivo
      this.state = 'LEVEL_CLEARED';
      this.audio.playLevelClear();
      this.showNotification(`🎉 Schema ${this.currentLevelIndex + 1} completato!`, 'success', 2500);

      setTimeout(() => {
        const nextTitle = document.getElementById('levelclear-title');
        const nextDesc = document.getElementById('levelclear-desc');
        const nextLevel = GAME_LEVELS[this.currentLevelIndex + 1];

        if (nextTitle) nextTitle.textContent = `Schema ${this.currentLevelIndex + 1} Superato!`;
        if (nextDesc) nextDesc.textContent = `Prossima sfida: ${nextLevel.name} (${nextLevel.subtitle}).`;

        this.dom.levelClearModal?.classList.add('active');
      }, 900);
    }
  }

  // Tempo, stelle e record dello schema appena finito nel riquadro indicato (prefisso degli id)
  showResult(prefix) {
    const time = this.levelTime;
    const stars = Records.starsFor(time, this.track.parTime, this.levelLivesLost);
    const { record, newBest } = Records.submit(this.level.id, time, stars);
    if (newBest) Replays.save(this.level.id, this.replayRec);
    const starsEl = document.getElementById(`${prefix}-stars`);
    const timeEl = document.getElementById(`${prefix}-time`);
    if (starsEl) starsEl.textContent = Records.starsText(stars);
    if (timeEl) {
      timeEl.textContent = newBest
        ? `⏱️ ${Records.formatTime(time)} — NUOVO RECORD!`
        : `⏱️ ${Records.formatTime(time)} (record ${Records.formatTime(record.time)})`;
    }
    this.updateBestUI();
  }

  // Percorso di questa partita per il fantasma: un punto ogni REPLAY_STEP secondi (centro della biglia a schermo)
  recordReplay() {
    const pos = this.renderer3d.marbleCenter(this.player);
    while (pos && this.replayRec.length / 3 * REPLAY_STEP <= this.levelTime) this.replayRec.push(pos.x, pos.y, pos.z);
  }

  render(dt) {
    const showGhost = this.options.showReplay && this.replayBest && this.state === 'PLAYING';
    this.renderer3d.render({
      camera: this.camera,
      player: this.player,
      particles: this.particles,
      time: this.gameTime,
      dt: dt,
      replay: showGhost ? Replays.at(this.replayBest, this.levelTime) : null
    });

    this.renderMinimap();
  }

  renderMinimap() {
    const mCtx = this.minimapCtx;
    const size = 140;

    mCtx.clearRect(0, 0, size, size);

    const b = this.track.getBounds(40);
    const scale = Math.min((size - 24) / b.width, (size - 24) / b.height);

    mCtx.save();
    mCtx.translate(size / 2, size / 2);
    mCtx.scale(scale, scale);
    mCtx.translate(-(b.minX + b.width / 2), -(b.minY + b.height / 2));

    // Disegna segmenti pista nella minimappa
    mCtx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    mCtx.lineWidth = 36;
    mCtx.lineCap = 'round';
    mCtx.lineJoin = 'round';
    mCtx.beginPath();
    for (let seg of this.track.segments) {
      mCtx.moveTo(seg.x1, seg.y1);
      mCtx.lineTo(seg.x2, seg.y2);
    }
    mCtx.stroke();

    // Checkpoint nella minimappa
    mCtx.fillStyle = '#ffd32a';
    for (let cp of this.track.checkpoints) {
      mCtx.beginPath();
      mCtx.arc(cp.x, cp.y, 9, 0, Math.PI * 2);
      mCtx.fill();
    }

    // Ghiaccio (azzurro), nastri (arancio) e fango (marrone) lungo la carreggiata
    for (const kind of STRIP_KINDS) {
      mCtx.strokeStyle = TRICK_COLORS[kind];
      for (const st of this.track[kind]) {
        mCtx.lineWidth = st.width * 0.6;
        mCtx.beginPath();
        mCtx.moveTo(st.x1, st.y1);
        mCtx.lineTo(st.x2, st.y2);
        mCtx.stroke();
      }
    }

    // Portali: entrata blu e uscita arancio unite da una linea tratteggiata
    mCtx.lineWidth = 6;
    mCtx.setLineDash([16, 14]);
    mCtx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    for (const pt of this.track.portals) {
      mCtx.beginPath();
      mCtx.moveTo(pt.from.x, pt.from.y);
      mCtx.lineTo(pt.to.x, pt.to.y);
      mCtx.stroke();
    }
    mCtx.setLineDash([]);
    for (const pt of this.track.portals) {
      for (const [at, color] of [[pt.from, PORTAL_COLORS.in], [pt.to, PORTAL_COLORS.out]]) {
        mCtx.fillStyle = color;
        mCtx.beginPath();
        mCtx.arc(at.x, at.y, 16, 0, Math.PI * 2);
        mCtx.fill();
      }
    }

    // Calamite (raggio d'azione) e respingenti (pallino rosa)
    mCtx.lineWidth = 5;
    mCtx.strokeStyle = TRICK_COLORS.magnet;
    for (const m of this.track.magnets) {
      mCtx.beginPath();
      mCtx.arc(m.x, m.y, m.range, 0, Math.PI * 2);
      mCtx.stroke();
    }
    mCtx.fillStyle = TRICK_COLORS.bumper;
    for (const b of this.track.bumpers) {
      mCtx.beginPath();
      mCtx.arc(b.x, b.y, BUMPER_RADIUS, 0, Math.PI * 2);
      mCtx.fill();
    }

    // Blocchi girevoli: disco verde con una linea verso l'apertura attuale
    mCtx.strokeStyle = '#1e272e';
    mCtx.lineWidth = 10;
    for (const pv of this.track.pivots) {
      const o = Track.pivotDir(pv);
      mCtx.fillStyle = pv.cup ? CUP_COLOR : PIVOT_COLOR;
      mCtx.beginPath();
      mCtx.arc(pv.x, pv.y, pv.radius, 0, Math.PI * 2);
      mCtx.fill();
      mCtx.beginPath();
      mCtx.moveTo(pv.x, pv.y);
      mCtx.lineTo(pv.x + o.x * pv.radius, pv.y + o.y * pv.radius);
      mCtx.stroke();
    }

    // Buchi (nero bordato di rosso) e ascensori (disco colorato per modo)
    mCtx.lineWidth = 6;
    mCtx.strokeStyle = '#ff6b6b';
    mCtx.fillStyle = '#05060a';
    for (const h of this.track.holes) {
      mCtx.beginPath();
      mCtx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
      mCtx.fill();
      mCtx.stroke();
    }
    for (const lf of this.track.lifts) {
      mCtx.fillStyle = LIFT_COLORS[lf.mode];
      mCtx.beginPath();
      mCtx.arc(lf.x, lf.y, lf.radius, 0, Math.PI * 2);
      mCtx.fill();
    }
    // Colonne delle eliche e giri della morte (barra arancione di traverso, lunga quanto il cerchio)
    mCtx.fillStyle = '#a4b0be';
    for (const c of this.track.columns) {
      mCtx.beginPath();
      mCtx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      mCtx.fill();
    }
    mCtx.fillStyle = LOOP_COLOR;
    for (const lp of this.track.loops) {
      mCtx.save();
      mCtx.translate(lp.x, lp.y);
      mCtx.rotate(Math.atan2(lp.uy, lp.ux));
      mCtx.fillRect(-lp.r, -lp.width / 2, lp.r * 2, lp.width);
      mCtx.restore();
    }

    // Cancelli chiusi (sbarra) e interruttori ancora da premere
    mCtx.lineWidth = 14;
    for (let g of this.track.gates) {
      if (g.open) continue;
      mCtx.strokeStyle = Track.gateColor(g.id);
      mCtx.beginPath();
      mCtx.moveTo(g.cx - g.nx * g.half, g.cy - g.ny * g.half);
      mCtx.lineTo(g.cx + g.nx * g.half, g.cy + g.ny * g.half);
      mCtx.stroke();
    }
    for (let sw of this.track.switches) {
      if (sw.pressed) continue;
      mCtx.fillStyle = Track.gateColor(sw.id);
      mCtx.beginPath();
      mCtx.arc(sw.x, sw.y, 14, 0, Math.PI * 2);
      mCtx.fill();
    }

    // Traguardo (oro)
    mCtx.fillStyle = '#f1c40f';
    mCtx.beginPath();
    mCtx.arc(this.track.finishPad.x, this.track.finishPad.y, 24, 0, Math.PI * 2);
    mCtx.fill();

    // Partenza (verde)
    mCtx.fillStyle = '#2ed573';
    mCtx.beginPath();
    mCtx.arc(this.track.startPad.x, this.track.startPad.y, 20, 0, Math.PI * 2);
    mCtx.fill();

    // Biglie nemiche (rosso)
    mCtx.fillStyle = '#ff4757';
    for (let e of this.enemies) {
      mCtx.beginPath();
      mCtx.arc(e.x, e.y, 16, 0, Math.PI * 2);
      mCtx.fill();
    }

    // Biglia giocatore (ciano pulsante)
    mCtx.fillStyle = '#00d2ff';
    mCtx.beginPath();
    mCtx.arc(this.player.x, this.player.y, 22, 0, Math.PI * 2);
    mCtx.fill();

    mCtx.restore();
  }

  loop(currentTime) {
    const dt = Math.max(0, Math.min((currentTime - this.lastTime) / 1000, 0.1));
    this.lastTime = currentTime;

    this.update(dt);
    this.render(dt);

    requestAnimationFrame((t) => this.loop(t));
  }
}

// Avvio automatico quando la finestra è pronta
window.addEventListener('DOMContentLoaded', () => {
  try {
    window.game = new MarbleGame();
  } catch (err) {
    console.error(err);
    const banner = document.getElementById('notification-banner');
    if (banner) {
      banner.textContent = '⚠️ Impossibile avviare la grafica 3D (WebGL non disponibile nel browser).';
      banner.className = 'show danger';
    }
  }
});
