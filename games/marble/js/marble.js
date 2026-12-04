/**
 * Marble & EnemyMarble - Fisica, input e comportamento delle biglie (la resa grafica e' in Renderer3D)
 */
const AIR_GRAVITY = 360; // gravita' verticale durante il volo dopo il trampolino
// Macchinina (opzione Veicolo): spinta del motore, sterzata piena oltre CAR_STEER_SPEED,
// presa laterale delle gomme (1/s: quanto in fretta sparisce lo scivolamento di lato) e col freno a mano
const CAR_ACC = 480;
const CAR_TURN_RATE = 3; // rad/s
// Pedale e volante si muovono per gradi: gas da CAR_THROTTLE_START al pieno in ~1,2 s, rilascio rapido;
// volante da dritto a tutto sterzo in ~0,12 s
const CAR_THROTTLE_START = 0.3;
const CAR_THROTTLE_RISE = 0.6;   // 1/s
const CAR_THROTTLE_FALL = 3;     // 1/s
const CAR_STEER_RISE = 8;        // 1/s
const CAR_STEER_SPEED = 100;
const CAR_GRIP = 5;             // bassa: in curva il retro scivola un po' (derapata ~25° a tutto sterzo)
const CAR_HANDBRAKE_GRIP = 0.8;
// Raggio della biglia del giocatore e della macchinina (4 volte piu' piccola, stile Micro Machines)
const PLAYER_RADIUS = 17;
const CAR_RADIUS = PLAYER_RADIUS / 4;
class Marble {
  constructor(x, y, radius = 18, colorScheme = {}) {
    this.x = x;
    this.y = y;
    this.z = 0;
    this.radius = radius;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.ax = 0;
    this.ay = 0;
    this.isAirborne = false;
    this.lastStepIndex = -1;
    this.grip = 1; // frazione della spinta dei comandi diretti (meno di 1 sul ghiaccio)

    // Palette cromatica
    this.baseColor = colorScheme.base || '#00d2ff';
    this.secondaryColor = colorScheme.secondary || '#0048ba';
    this.swirlColor = colorScheme.swirl || '#ffffff';

    // Stato caduta
    this.isFalling = false;
    this.fallProgress = 0; // da 0 a 1
    this.fallScale = 1.0;
    this.fallAlpha = 1.0;

    // Stato collisione
    this.isHit = false;
    this.hitTimer = 0;
  }

  // Resetta la biglia ad una posizione specifica
  reset(x, y, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.ax = 0;
    this.ay = 0;
    this.isAirborne = false;
    this.wrap = null; // giro sul bordo in corso (vedi MarbleGame.updateWrap)
    this.pivot = null; // ferma in un blocco girevole (MarbleGame.updatePivot)
    this.pivotLeft = null; // blocco appena lasciato: non la riprende finche' non esce
    this.grip = 1;
    this.lastStepIndex = -1;
    this.isFalling = false;
    this.fallProgress = 0;
    this.fallScale = 1.0;
    this.fallAlpha = 1.0;
    this.isHit = false;
    this.hitTimer = 0;
  }

  // Aggiorna posizione, velocità e rotazione
  update(dt, friction = 0.985) {
    if (this.isFalling) {
      // Animazione di caduta nel vuoto
      this.fallProgress += dt * 1.6;
      this.fallScale = Math.max(0.01, 1.0 - this.fallProgress);
      this.fallAlpha = Math.max(0, 1.0 - this.fallProgress * 1.2);
      this.x += this.vx * dt * 0.4;
      this.y += this.vy * dt * 0.4;
      this.z -= 200 * dt;
      return;
    }

    if (this.isAirborne) {
      // Traiettoria balistica parabolica durante il salto nel vuoto
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.z += this.vz * dt;
      this.vz -= AIR_GRAVITY * dt;
      this.vx *= 0.996;
      this.vy *= 0.996;
      return;
    }

    // Fisica normale
    this.vx += this.ax * dt;
    this.vy += this.ay * dt;

    // Applicazione attrito
    const frictionFactor = Math.pow(friction, dt * 60);
    this.vx *= frictionFactor;
    this.vy *= frictionFactor;

    // Limita velocità massima per evitare tunneling
    const maxSpeed = 700;
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > maxSpeed) {
      this.vx = (this.vx / speed) * maxSpeed;
      this.vy = (this.vy / speed) * maxSpeed;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Gestione temporizzatore urto
    if (this.isHit) {
      this.hitTimer -= dt;
      if (this.hitTimer <= 0) {
        this.isHit = false;
      }
    }
  }
}

/**
 * PlayerMarble - Biglia guidata dal giocatore
 */
class PlayerMarble extends Marble {
  constructor(x, y) {
    super(x, y, PLAYER_RADIUS, {
      base: '#00d2ff',
      secondary: '#0061ff',
      swirl: '#e0f7fa'
    });
    this.controlAcc = 420; // Accelerazione applicata dai comandi
    this.brakingFactor = 0.92;
    this.skin = 'chrome'; // 'chrome' (acciaio), 'glass', 'ruby', 'neon'
  }

  setSkin(skinName) {
    this.skin = skinName;
  }

  // Impulso pedana turbo acceleratrice
  applySpeedBoost(dirX, dirY, power = 300) {
    if (this.isFalling) return;
    this.vx += dirX * power;
    this.vy += dirY * power;
  }

  // Biglia o macchinina: urti, sponde e traguardi usano il raggio del veicolo
  setVehicleSize(isCar) {
    this.radius = isCar ? CAR_RADIUS : PLAYER_RADIUS;
  }

  // Macchinina vista da dietro: su/giu' = gas/freno-retro lungo il muso, destra/sinistra = sterzo
  // (gira muso e telecamera insieme). Le gomme tolgono la velocita' di lato (sul ghiaccio poco,
  // col freno a mano quasi niente: derapata). Restituisce la variazione di yaw da applicare alla vista.
  applyCarInput(input, dt, yaw = 0, mirror = false) {
    if (this.isFalling) {
      this.carSteer = this.carThrottle = 0;
      return 0;
    }
    const b = ViewFrame.basis(yaw);
    const fwd = this.vx * b.fx + this.vy * b.fy;
    let lat = this.vx * b.rx + this.vy * b.ry;

    // A vista capovolta la destra dello schermo e' la sinistra della pista
    const steerWanted = ((input.right ? 1 : 0) - (input.left ? 1 : 0)) * (mirror ? -1 : 1);
    this.carSteer = Track.approach(this.carSteer || 0, steerWanted, CAR_STEER_RISE * dt);
    // Ferma non gira; in retromarcia lo sterzo si inverte come in auto
    const steerGain = Math.min(1, Math.abs(fwd) / CAR_STEER_SPEED) * (fwd < 0 ? -1 : 1);
    const yawDelta = -this.carSteer * CAR_TURN_RATE * steerGain * dt;

    // Indietro: frena se sta andando avanti, poi retromarcia piu' lenta
    let thrust = 0;
    this.carThrottle = input.up
      ? Math.min(1, Math.max(CAR_THROTTLE_START, (this.carThrottle || 0) + CAR_THROTTLE_RISE * dt))
      : Math.max(0, (this.carThrottle || 0) - CAR_THROTTLE_FALL * dt);
    if (input.up) thrust = CAR_ACC * this.carThrottle;
    else if (input.down) thrust = fwd > 20 ? -CAR_ACC * 1.6 : -CAR_ACC * 0.55;
    thrust *= this.grip;
    this.ax = b.fx * thrust;
    this.ay = b.fy * thrust;

    const gripRate = (input.brake ? CAR_HANDBRAKE_GRIP : CAR_GRIP) * this.grip;
    lat *= Math.exp(-gripRate * dt);
    this.vx = b.fx * fwd + b.rx * lat;
    this.vy = b.fy * fwd + b.ry * lat;
    return yawDelta;
  }

  applyInput(input, dt, yaw = 0, mirror = false) {
    if (this.isFalling) return;

    let ax = 0;
    let ay = 0;
    const acc = this.controlAcc * this.grip;

    if (input.up) ay -= acc;
    if (input.down) ay += acc;
    if (input.left) ax -= acc;
    if (input.right) ax += acc;

    // Normalizzazione per movimento diagonale
    if (ax !== 0 && ay !== 0) {
      const invNorm = 1 / Math.SQRT2;
      ax *= invNorm;
      ay *= invNorm;
    }

    // Telefono inclinato (giroscopio): spinta proporzionale, solo se nessun tasto e' premuto
    if (ax === 0 && ay === 0 && (input.stickX || input.stickY)) {
      ax = (input.stickX || 0) * acc;
      ay = (input.stickY || 0) * acc;
    }

    // Input riferito allo schermo: ruotalo secondo la vista
    ({ x: ax, y: ay } = ViewFrame.screenToTrack(ax, ay, yaw, mirror));

    // Freno manuale (barra spaziatrice o tocco freno)
    if (input.brake) {
      this.vx *= Math.pow(this.brakingFactor, dt * 60);
      this.vy *= Math.pow(this.brakingFactor, dt * 60);
    }

    this.ax = ax;
    this.ay = ay;
  }
}

/**
 * EnemyMarble - Biglie avversarie / ostacolo presenti sulla pista.
 * Se toccate, il giocatore perde 1 vita e ricomincia lo schema in corso.
 */
class EnemyMarble extends Marble {
  constructor(config) {
    // Configurazione visiva e di comportamento
    super(config.x, config.y, config.radius || 18, {
      base: config.baseColor || '#ff4757',
      secondary: config.secondaryColor || '#b33939',
      swirl: config.swirlColor || '#ffa8a8'
    });

    this.initialX = config.x;
    this.initialY = config.y;
    this.behavior = config.behavior || 'patrol'; // 'patrol', 'circle', 'bounce', 'linear'
    this.points = config.points || [{ x: config.x, y: config.y }];
    this.speed = config.speed || 120;
    this.radiusOrbit = config.orbitRadius || 80;
    this.orbitSpeed = config.orbitSpeed || 1.5;
    this.orbitAngle = config.orbitAngle || 0;
    this.initialOrbitAngle = this.orbitAngle;
    this.loop = !!config.loop;         // patrol: percorso chiuso (dopo l'ultimo punto torna al primo)
    this.pivot = config.pivot || null; // pendulum: perno del braccio oscillante
    this.swing = config.swing || 0.8;  // pendulum: ampiezza dell'oscillazione (rad)
    this.targetIndex = 0;
    this.patrolDir = 1;
    this.cycleTime = 0;

    // Identificatore univoco
    this.id = config.id || Math.random().toString(36).substr(2, 9);
    this.name = config.name || 'Biglia Ostacolo';
  }

  resetToInitial() {
    this.reset(this.initialX, this.initialY);
    this.orbitAngle = this.initialOrbitAngle;
    this.targetIndex = 0;
    this.patrolDir = 1;
    this.cycleTime = 0;
  }

  updateAI(dt) {
    if (this.isFalling) {
      super.update(dt);
      return;
    }

    this.cycleTime += dt;

    if (this.behavior === 'patrol' && this.points.length >= 2) {
      // Movimento di pattugliamento continuo tra una sequenza di punti
      const target = this.points[this.targetIndex];
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 8) {
        // Raggiunto il target, procedi al successivo o inverti
        this.targetIndex += this.patrolDir;
        if (this.loop) {
          this.targetIndex %= this.points.length;
        } else if (this.targetIndex >= this.points.length) {
          this.targetIndex = this.points.length - 2;
          this.patrolDir = -1;
        } else if (this.targetIndex < 0) {
          this.targetIndex = 1;
          this.patrolDir = 1;
        }
      } else {
        const nx = dx / dist;
        const ny = dy / dist;
        this.vx = nx * this.speed;
        this.vy = ny * this.speed;
      }
    } else if (this.behavior === 'circle') {
      // Orbita circolare attorno al punto base (initialX, initialY)
      this.orbitAngle += this.orbitSpeed * dt;
      this.moveTo(this.initialX + Math.cos(this.orbitAngle) * this.radiusOrbit, this.initialY + Math.sin(this.orbitAngle) * this.radiusOrbit, dt);
      return;
    } else if (this.behavior === 'pendulum' && this.pivot) {
      // Braccio oscillante: la biglia descrive un arco attorno al perno, avanti e indietro
      const a = this.orbitAngle + this.swing * Math.sin(this.cycleTime * this.orbitSpeed);
      this.moveTo(this.pivot.x + Math.cos(a) * this.radiusOrbit, this.pivot.y + Math.sin(a) * this.radiusOrbit, dt);
      return;
    } else if (this.behavior === 'figure8') {
      // Otto orizzontale (lemniscata) attorno al punto base
      const w = this.cycleTime * this.orbitSpeed;
      this.moveTo(this.initialX + Math.sin(w) * this.radiusOrbit, this.initialY + Math.sin(2 * w) * this.radiusOrbit / 2, dt);
      return;
    } else if (this.behavior === 'pingpong-x') {
      // Oscillazione orizzontale sinusoidale precisa
      const range = this.radiusOrbit || 100;
      this.moveTo(this.initialX + Math.sin(this.cycleTime * (this.speed / 50)) * range, this.y, dt);
      return;
    } else if (this.behavior === 'pingpong-y') {
      // Oscillazione verticale sinusoidale precisa
      const range = this.radiusOrbit || 100;
      this.moveTo(this.x, this.initialY + Math.sin(this.cycleTime * (this.speed / 50)) * range, dt);
      return;
    }

    super.update(dt, 0.999);
  }

  // Movimento imposto: nuova posizione e velocita' corrispondente (per urti e rotolamento)
  moveTo(x, y, dt) {
    this.vx = (x - this.x) / dt;
    this.vy = (y - this.y) / dt;
    this.x = x;
    this.y = y;
  }
}
