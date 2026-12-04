// Differenza di quota oltre la quale due tratti sovrapposti sono piani separati (ponte / sottopasso)
const LAYER_TOLERANCE = 25;
// Quota dell'asse attorno a cui si capovolge la pista: il centro della biglia (raggio 17)
const FLIP_AXIS = 17;
const PAR_SPEED = 200;  // px/s medi attesi per il tempo di riferimento
const PAR_EXTRA = 3;    // secondi aggiunti (partenza, curve)
const GATE_HALF_THICK = 6;
const GATE_COLORS = { A: '#ff5e13', B: '#a55eea', C: '#1dd1a1' };
const PORTAL_RADIUS = 26; // entrata del portale: il centro della biglia entro questo raggio
const PORTAL_COLORS = { in: '#00a8ff', out: '#ff9f1a' }; // entrata blu, uscita arancio (3D, minimappa, scintille)
const BUMPER_RADIUS = 22;  // fungo respingente
const BUMPER_KICK = 330;   // velocita' minima con cui il respingente rilancia la biglia
// Colori dei trucchi (texture, minimappa e 3D); le strisce hanno il nome della loro lista nella pista
const TRICK_COLORS = { ice: '#c8f0ff', conveyors: '#ffa502', mud: '#7a5230', bumper: '#ff4dc4', magnet: '#e84118' };
const STRIP_KINDS = ['ice', 'conveyors', 'mud'];
const PIVOT_RADIUS = 70;      // blocco girevole: raggio del disco
const PIVOT_GAP = 46;         // meta' larghezza dell'apertura nella sponda
const PIVOT_COLOR = '#7bed9f';
const PIVOT_ANGLES = { E: 0, S: Math.PI / 2, W: Math.PI, N: -Math.PI / 2 }; // y della pista verso il basso
const CUP_COLOR = '#ffd32a';
const HOLE_RADIUS = 34;   // buco nel pavimento: la biglia cade col centro entro HOLE_RADIUS - HOLE_RIM
const HOLE_RIM = 6;
const LIFT_RADIUS = 60;   // ascensore: disco con sponda che sale e scende tra z1 e z2
const LIFT_SPEED = 70;    // px/s in verticale
const LIFT_WAIT = 1.5;    // a tempo: secondi di sosta a ogni piano
const LIFT_COLORS = { timed: '#18dcff', weight: '#ff9ff3' };
const LOOP_RADIUS = 70;    // giro della morte: raggio del cerchio verticale
const LOOP_CATCH = 14;     // la biglia entra nel giro passando entro questa distanza dal suo piede
const LOOP_COLOR = '#ffa502';
const HELIX_PIECE = 24;    // elica: lunghezza dei pezzi dritti che approssimano la spirale
const RAIL_COLOR = '#dfe4ea';

/**
 * Track - Geometria della pista, collisioni con le barriere, raccordi perfetti tra i pezzi,
 * superficie 2D (texture ad alta definizione), checkpoint numerati e pedane turbo.
 */
class Track {
  constructor(config) {
    this.name = config.name || 'Pista';
    this.theme = config.theme || 'grass';
    // Segmenti [{x1, y1, x2, y2, width}] e nodi [{x, y, radius}]: gli spigoli diventano curve ad arco.
    // Elica {type: 'helix', cx, cy, r, a1, a2 (gradi), z1, z2, width}: rampa a spirale attorno a una colonna,
    // divisa in pezzi dritti (servono ~25 di quota tra un giro e quello sotto). rails: true = doppio binario
    // senza fondo ne' sponde: fuori dai binari si cade. tube: true = tubo chiuso (sponde e tetto trasparente).
    // Spirale, gobbe e serpentina: vedi helixPieces e wavePieces.
    const authored = config.segments || [];
    this.columns = authored.filter(s => s.type === 'helix').map(Track.helixColumn);
    const rounded = Track.roundCorners(Track.expandPieces(authored), config.nodes || []);
    this.segments = rounded.segments;
    this.nodes = rounded.nodes;
    this.startPad = config.startPad || { x: 100, y: 100, radius: 60 };
    this.finishPad = config.finishPad || { x: 800, y: 800, radius: 60 };
    this.speedPads = config.speedPads || []; // Zone di accelerazione turbo
    this.checkpoints = config.checkpoints || []; // Tappe numerate
    this.setPivots([]); // blocchi girevoli, creati sotto (le quote dei trucchi interrogano gia' la pista)

    // Calcolo lunghezza totale per la percentuale di avanzamento
    this.totalLength = 0;
    this.segmentLengths = [];
    this.computeLengths();
    this.jumpRamp = this.findJumpRamp();
    // Tempo di riferimento per le stelle: dichiarato nello schema o stimato dalla lunghezza
    this.parTime = config.parTime || Math.round(this.totalLength / PAR_SPEED + PAR_EXTRA);

    // Interruttori e cancelli: il cancello con lo stesso id resta chiuso finche' la biglia non passa
    // sull'interruttore; con duration si richiude dopo quei secondi. Solo su tratti dritti (non capovolti).
    this.switches = (config.switches || []).map(sw => ({ ...sw, z: this.getTrackElevation(sw.x, sw.y), pressed: false }));
    this.gates = (config.gates || []).map(cfg => {
      const surf = this.getSurfaceAt(cfg.x, cfg.y);
      const seg = surf.seg;
      const { ux, uy } = Track.segAxis(seg);
      return {
        ...cfg, cx: surf.px, cy: surf.py, z: surf.z, ux, uy, nx: -uy, ny: ux,
        half: seg.width / 2, open: false, closeAt: null
      };
    });

    // Trucchi a zone (solo per la biglia del giocatore, solo su tratti dritti e non capovolti):
    // nastri trasportatori e ghiaccio sono strisce {x1, y1, x2, y2} larghe quanto la carreggiata,
    // il nastro spinge da (x1, y1) verso (x2, y2) con accelerazione push; i portali sono a senso unico
    // da from a to e la biglia esce lungo (dirX, dirY) con la velocita' che aveva.
    this.conveyors = (config.conveyors || []).map(c => this.makeStrip(c));
    this.ice = (config.ice || []).map(c => this.makeStrip(c));
    this.mud = (config.mud || []).map(c => this.makeStrip(c));
    this.portals = (config.portals || []).map(p => ({ ...p, z: this.getTrackElevation(p.from.x, p.from.y) }));
    // Respingenti {x, y}: funghi che rilanciano la biglia; calamite {x, y, range, pull}: tirano la biglia
    // verso il proprio centro, piu' forte da vicino (pull = accelerazione al centro)
    this.bumpers = (config.bumpers || []).map(b => ({ ...b, z: this.getTrackElevation(b.x, b.y), flash: 0 }));
    this.magnets = (config.magnets || []).map(m => ({ ...m, z: this.getTrackElevation(m.x, m.y) }));
    // Blocchi girevoli {x, y, open}: disco con la sponda tutto attorno tranne un'apertura (open = 'N'|'E'|'S'|'W',
    // verso il tratto da cui si entra). I tratti collegati finiscono sul bordo del disco; dove l'apertura
    // non porta a un tratto c'e' il vuoto. Il blocco gira solo con la biglia ferma dentro (MarbleGame.updatePivot).
    // Coppa = blocco girevole con cup: 'L' | 'R': ferma la biglia, si ribalta da sola di 90° da quel lato e la
    // versa fuori dall'apertura; vuota torna com'era.
    // Buchi {x, y, r}: sopra il buco la biglia cade (sul piano sotto, se c'e').
    // Ascensori {x, y, z1, z2, mode}: disco con sponda tra le quote z1 (partenza) e z2. mode 'timed' (pistone):
    // sale e scende da solo con soste di wait secondi; 'weight' (gondola): scende/sale verso z2 solo con la
    // biglia sopra, vuoto torna a z1. I tratti ai due piani finiscono sul bordo del disco.
    this.holes = (config.holes || []).map(h => ({ ...h, r: h.r || HOLE_RADIUS, z: h.z ?? this.getTrackElevation(h.x, h.y) }));
    this.lifts = (config.lifts || []).map(lf => ({
      ...lf, radius: lf.radius || LIFT_RADIUS, mode: lf.mode || 'timed', speed: lf.speed || LIFT_SPEED, wait: lf.wait ?? LIFT_WAIT
    }));
    this.setPivots((config.pivots || []).map(pv => ({ ...pv, radius: pv.radius || PIVOT_RADIUS, z: pv.z ?? this.getTrackElevation(pv.x, pv.y) })));
    // Giri della morte {x, y, r}: cerchio verticale piantato sul tratto dritto in (x, y), percorso nel verso del tratto.
    // Serve rincorsa (MarbleGame.updateLoop): troppo piano la biglia sale un po' e torna indietro.
    this.loops = (config.loops || []).map(lp => {
      const surf = this.getSurfaceAt(lp.x, lp.y);
      const { ux, uy } = Track.segAxis(surf.seg);
      return { ...lp, x: surf.px, y: surf.py, z: surf.z, r: lp.r || LOOP_RADIUS, ux, uy, width: surf.seg.width };
    });
    this.resetMechanisms();

    // Pavimento identico in tutti gli schemi (quello dello schema 1): il tema colora solo i cordoli
    const themeColors = this.getThemeStyles(this.theme);
    this.themeStyles = {
      ...this.getThemeStyles('grass'),
      curbColor1: themeColors.curbColor1,
      curbColor2: themeColors.curbColor2
    };
  }

  // Sostituisce ogni spigolo tra due segmenti consecutivi con un arco di pezzi corti (raccordo).
  // Il raggio resta abbastanza grande da non ripiegare bordo interno e cordolo, e abbastanza
  // piccolo da non consumare piu' del 45% di ciascun segmento. I nodi sugli spigoli raccordati
  // vengono rimossi: lascerebbero un angolo quadrato invisibile nella fisica.
  // Tratti capovolti: side 'under' = la biglia corre sotto la pista (flip 1). Un tratto 'twist'
  // (diritto, allineato ai vicini) ruota la pista di mezzo giro dal lato del tratto precedente
  // a quello del successivo: viene diviso in pezzi con flip1/flip2 intermedi. Con turns (mezzi giri)
  // la pista continua a ruotare: turns 2 = spirale di 360°, turns 3 = 540° (finisce capovolta).
  // Un tratto con width2 si stringe (o allarga) da width a width2: diviso in pezzi di larghezza intermedia.
  static roundCorners(segments, nodes) {
    const NO_FILLET = ['stairs', 'seesaw', 'twist'];
    const TWIST_PIECES = 12; // per mezzo giro
    const TAPER_PIECES = 16;
    const sideFlip = s => (s && s.side === 'under' ? 1 : 0);
    const CORNER_CLEARANCE = 20; // margine oltre meta' carreggiata (letto 6 + cordolo 6 + extra)
    const ARC_STEP = 16;         // lunghezza dei pezzi d'arco
    const n = segments.length;
    const geo = segments.map(Track.segAxis);
    // cuts[i] = quanto si accorcia la fine del segmento i (e l'inizio del segmento i+1)
    const cuts = new Array(n).fill(0);
    const arcs = new Array(n).fill(null);

    for (let i = 0; i < n - 1; i++) {
      const a = segments[i], b = segments[i + 1];
      if (!Track.isJoined(a, b)) continue;
      if (NO_FILLET.includes(a.type) || NO_FILLET.includes(b.type) || a.width2 || b.width2) continue;
      const ga = geo[i], gb = geo[i + 1];
      const cross = ga.ux * gb.uy - ga.uy * gb.ux;
      const theta = Math.atan2(Math.abs(cross), ga.ux * gb.ux + ga.uy * gb.uy);
      if (theta < 0.05 || theta > Math.PI * 0.9) continue;

      const halfW = Math.max(a.width, b.width) / 2;
      const tanHalf = Math.tan(theta / 2);
      const rMin = halfW + CORNER_CLEARANCE;
      const rMax = (0.45 * Math.min(ga.len, gb.len)) / tanHalf;
      if (rMax < rMin) continue;
      const radius = Math.min(rMax, Math.max(rMin, halfW * 1.6));
      cuts[i] = radius * tanHalf;
      arcs[i] = { radius, theta, sign: Math.sign(cross) };
    }

    const zAt = (s, frac) => (s.z1 || 0) + ((s.z2 || 0) - (s.z1 || 0)) * frac;

    const out = [];
    for (let i = 0; i < n; i++) {
      const s = segments[i], g = geo[i];
      const startCut = i > 0 ? cuts[i - 1] : 0, endCut = cuts[i];
      const flip = sideFlip(s);
      const piece = {
        ...s,
        x1: s.x1 + g.ux * startCut, y1: s.y1 + g.uy * startCut,
        x2: s.x2 - g.ux * endCut, y2: s.y2 - g.uy * endCut,
        z1: zAt(s, startCut / g.len), z2: zAt(s, 1 - endCut / g.len),
        flip1: flip, flip2: flip
      };
      if (s.type === 'twist' || s.width2) {
        const f1 = s.type === 'twist' ? sideFlip(segments[i - 1]) : flip;
        const f2 = s.type !== 'twist' ? flip : s.turns ? f1 + s.turns : sideFlip(segments[i + 1]);
        const count = s.type === 'twist' ? TWIST_PIECES * Math.max(1, Math.abs(f2 - f1)) : TAPER_PIECES;
        const at = (a, b, k) => a + (b - a) * k / count;
        const w2 = s.width2 || s.width;
        for (let k = 0; k < count; k++) {
          out.push({
            ...piece,
            x1: at(piece.x1, piece.x2, k), y1: at(piece.y1, piece.y2, k),
            x2: at(piece.x1, piece.x2, k + 1), y2: at(piece.y1, piece.y2, k + 1),
            z1: at(piece.z1, piece.z2, k), z2: at(piece.z1, piece.z2, k + 1),
            flip1: at(f1, f2, k), flip2: at(f1, f2, k + 1),
            width: at(s.width, w2, k + 0.5)
          });
        }
      } else {
        out.push(piece);
      }

      const arc = arcs[i];
      if (!arc) continue;
      const next = segments[i + 1];
      const prevPiece = out[out.length - 1];
      // Centro dell'arco sul lato verso cui gira la pista
      const cx = prevPiece.x2 - g.uy * arc.sign * arc.radius;
      const cy = prevPiece.y2 + g.ux * arc.sign * arc.radius;
      const a0 = Math.atan2(prevPiece.y2 - cy, prevPiece.x2 - cx);
      const count = Math.max(3, Math.ceil((arc.theta * arc.radius) / ARC_STEP));
      const zStart = prevPiece.z2;
      const zEnd = zAt(next, cuts[i] / geo[i + 1].len);
      let px = prevPiece.x2, py = prevPiece.y2;
      for (let k = 1; k <= count; k++) {
        const f = k / count;
        const ang = a0 + arc.sign * arc.theta * f;
        const qx = cx + Math.cos(ang) * arc.radius;
        const qy = cy + Math.sin(ang) * arc.radius;
        out.push({
          x1: px, y1: py, x2: qx, y2: qy,
          open: s.open === next.open ? s.open : undefined, // curva senza sponde solo tra due tratti aperti
          rails: s.rails && next.rails ? true : undefined,
          width: s.width + (next.width - s.width) * f,
          z1: zStart + (zEnd - zStart) * (k - 1) / count, z2: zStart + (zEnd - zStart) * f,
          flip1: flip, flip2: flip
        });
        px = qx; py = qy;
      }
    }

    const corners = segments.filter((s, i) => arcs[i]).map(s => ({ x: s.x2, y: s.y2 }));
    const keptNodes = nodes.filter(node => !corners.some(c => Math.hypot(node.x - c.x, node.y - c.y) < 4));
    return { segments: out, nodes: keptNodes };
  }

  // Due segmenti consecutivi formano un unico percorso (fine del primo = inizio del secondo).
  // Dopo un giro sul bordo (wrap) si riparte dall'altra faccia: non e' lo stesso percorso.
  static isJoined(a, b) {
    return !a.wrap && Math.hypot(a.x2 - b.x1, a.y2 - b.y1) < 4;
  }

  // Proiezione del punto sul segmento: t in [0,1] lungo l'asse, punto proiettato e distanza dall'asse
  static projectOnSegment(seg, x, y) {
    const vx = seg.x2 - seg.x1, vy = seg.y2 - seg.y1;
    const lenSq = vx * vx + vy * vy;
    const t = lenSq > 0 ? Math.max(0, Math.min(1, ((x - seg.x1) * vx + (y - seg.y1) * vy) / lenSq)) : 0;
    const px = seg.x1 + vx * t, py = seg.y1 + vy * t;
    return { t, px, py, dist: Math.hypot(x - px, y - py) };
  }

  computeLengths() {
    this.totalLength = 0;
    this.segmentLengths = [];
    for (let seg of this.segments) {
      // Rami laterali (spur, es. nicchia di un interruttore) fuori dal percorso: non contano
      const len = seg.spur ? 0 : Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
      this.segmentLengths.push(len);
      this.totalLength += len;
    }
  }

  getThemeStyles(theme) {
    switch (theme) {
      case 'canyon':
        return {
          bg: '#18100b',
          trackBed: '#362115',
          trackSurface: '#543420',
          curbColor1: '#e67e22',
          curbColor2: '#f39c12',
          shadowColor: 'rgba(0, 0, 0, 0.7)',
          gridColor: 'rgba(230, 126, 34, 0.1)'
        };
      case 'space':
        return {
          bg: '#070716',
          trackBed: '#12122d',
          trackSurface: '#1f1f48',
          curbColor1: '#00d2ff',
          curbColor2: '#9b59b6',
          shadowColor: 'rgba(0, 0, 0, 0.85)',
          gridColor: 'rgba(0, 210, 255, 0.14)'
        };
      case 'volcano':
        return {
          bg: '#140603',
          trackBed: '#280f08',
          trackSurface: '#3e170d',
          curbColor1: '#ff4757',
          curbColor2: '#ffa502',
          shadowColor: 'rgba(0, 0, 0, 0.85)',
          gridColor: 'rgba(255, 71, 87, 0.15)'
        };
      case 'ice':
        return {
          bg: '#040d18',
          trackBed: '#0b2038',
          trackSurface: '#15385a',
          curbColor1: '#00f2fe',
          curbColor2: '#ffffff',
          shadowColor: 'rgba(0, 0, 0, 0.7)',
          gridColor: 'rgba(0, 242, 254, 0.16)'
        };
      case 'sphere':
        return {
          bg: '#080a14',
          trackBed: '#15192d',
          trackSurface: '#ffd32a', // Giallo vivace
          curbColor1: '#ff5e57',   // Arancione/Rosso vivo
          curbColor2: '#0fbcf9',   // Ciano elettrico
          shadowColor: 'rgba(0, 0, 0, 0.75)',
          gridColor: 'rgba(255, 211, 42, 0.14)'
        };
      case 'sphere-master':
        return {
          bg: '#050711',
          trackBed: '#1a1d36',
          trackSurface: '#ff9f1a', // Arancione ambrato
          curbColor1: '#00d2d3',   // Ciano turchese elettrico
          curbColor2: '#ff3838',   // Rosso neon vivo
          shadowColor: 'rgba(0, 0, 0, 0.85)',
          gridColor: 'rgba(0, 210, 211, 0.16)'
        };
      case 'grass':
      default:
        return {
          bg: '#0a1610',
          trackBed: '#183021',
          trackSurface: '#22422e',
          curbColor1: '#ffffff',
          curbColor2: '#ff4757',
          shadowColor: 'rgba(0, 0, 0, 0.65)',
          gridColor: 'rgba(46, 213, 115, 0.1)'
        };
    }
  }

  // Quota della pista lungo un segmento (le scale scendono a gradini, come nel rendering 3D)
  segmentElevation(seg, t) {
    const z1 = Number.isFinite(seg.z1) ? seg.z1 : 0;
    const z2 = Number.isFinite(seg.z2) ? seg.z2 : 0;
    if (seg.type === 'stairs' && seg.steps > 0) {
      const stepIndex = Math.min(seg.steps - 1, Math.floor(t * seg.steps));
      return z1 + (z2 - z1) * (stepIndex / seg.steps);
    }
    return z1 + (z2 - z1) * t;
  }

  // Dove due tratti si incrociano a quote diverse (ponte sopra, imbuto sotto) conta solo il piano
  // su cui si trova la biglia. refZ = quota attuale della biglia; undefined = tutti i piani.
  onLayer(z, refZ) {
    return refZ === undefined || Math.abs(z - refZ) <= LAYER_TOLERANCE;
  }

  // Verifica se un punto (x, y) si trova sopra la pista o è uscito
  // Ritorna { isInside: boolean, margin: number }
  checkContainment(x, y, refZ) {
    // 1. Controllo piattaforma di partenza
    const dStart = Math.hypot(x - this.startPad.x, y - this.startPad.y);
    if (dStart <= this.startPad.radius && this.onLayer(this.startPad.z || 0, refZ)) {
      return { isInside: true, margin: this.startPad.radius - dStart };
    }

    // 2. Controllo piattaforma di arrivo
    const dFinish = Math.hypot(x - this.finishPad.x, y - this.finishPad.y);
    if (dFinish <= this.finishPad.radius && this.onLayer(this.finishPad.z || 0, refZ)) {
      return { isInside: true, margin: this.finishPad.radius - dFinish };
    }

    let isInside = false;
    let maxMargin = -Infinity;

    // 3. Controllo nodi di raccordo
    for (let node of this.roundPads) {
      if (!this.onLayer(node.z || 0, refZ)) continue;
      const d = Math.hypot(x - node.x, y - node.y);
      if (d <= node.radius) {
        isInside = true;
        const margin = node.radius - d;
        if (margin > maxMargin) maxMargin = margin;
      }
    }

    // 4. Controllo segmenti della pista (capsule con raccordo continuo)
    for (let seg of this.segments) {
      const { t, dist } = Track.projectOnSegment(seg, x, y);
      const halfWidth = seg.width / 2;

      if (dist <= halfWidth && this.onLayer(this.segmentElevation(seg, t), refZ)) {
        isInside = true;
        const margin = halfWidth - dist;
        if (margin > maxMargin) maxMargin = margin;
      }
    }

    return {
      isInside: isInside,
      margin: maxMargin
    };
  }

  // Risolve la collisione con le barriere della pista:
  // Se la biglia tocca i bordi, non perde vita ma rimbalza verso l'interno della carreggiata.
  resolveBarrierCollision(marble, restitution = 0.42) {
    if (!marble || marble.isFalling) return null;

    let bestMargin = -Infinity;
    let bestCenterX = marble.x;
    let bestCenterY = marble.y;
    let bestDist = 0;
    let bestOpen = false;
    const refZ = marble.z;

    const testElement = (cx, cy, radius, z, open = false) => {
      if (!this.onLayer(z, refZ)) return;
      const d = Math.hypot(marble.x - cx, marble.y - cy);
      const allowedRadius = radius - marble.radius;
      const margin = allowedRadius - d;
      if (margin > bestMargin) {
        bestMargin = margin;
        bestCenterX = cx;
        bestCenterY = cy;
        bestDist = d;
        bestOpen = open;
      }
    };

    // 1. Piattaforma di partenza
    testElement(this.startPad.x, this.startPad.y, this.startPad.radius, this.startPad.z || 0);

    // 2. Piattaforma di arrivo
    testElement(this.finishPad.x, this.finishPad.y, this.finishPad.radius, this.finishPad.z || 0);

    // 3. Nodi di raccordo
    for (let node of this.nodes) {
      testElement(node.x, node.y, node.radius, node.z || 0);
    }
    // Ascensori: sponda tutto attorno (si esce solo sui tratti allo stesso piano)
    for (let lf of this.lifts) {
      testElement(lf.x, lf.y, lf.radius, lf.z);
    }
    // Blocchi girevoli: niente sponda fissa (quella vera gira, resolvePivotWalls); oltre il bordo si cade
    for (let pv of this.pivots) {
      testElement(pv.x, pv.y, pv.radius, pv.z, true);
    }

    // 4. Segmenti della pista (capsule)
    for (let seg of this.segments) {
      const { t, px, py } = Track.projectOnSegment(seg, marble.x, marble.y);
      testElement(px, py, seg.width / 2, this.segmentElevation(seg, t), Track.isOpenEdge(seg, marble.x, marble.y));
    }

    // Nessun pezzo di pista sul piano della biglia: niente barriere (es. quota non ancora aggiornata)
    if (bestMargin === -Infinity) {
      return null;
    }

    // Se bestMargin >= 0, la biglia è completamente dentro la carreggiata (nessun tocco)
    if (bestMargin >= 0) {
      return null;
    }

    // Bordo senza sponda: nessun rimbalzo; col centro oltre il bordo la biglia cade
    if (bestOpen) {
      return bestMargin < -marble.radius ? { hit: false, fell: true } : null;
    }

    // La biglia tocca la barriera:
    // Calcoliamo la normale verso l'interno della pista
    const penetration = -bestMargin;
    let nx = 0;
    let ny = 0;

    if (bestDist > 0.0001) {
      nx = (bestCenterX - marble.x) / bestDist;
      ny = (bestCenterY - marble.y) / bestDist;
    } else {
      nx = 1;
      ny = 0;
    }

    // Riposiziona la biglia esattamente contro la barriera interna
    marble.x += nx * penetration;
    marble.y += ny * penetration;

    // Calcola il rimbalzo elastico
    const vn = marble.vx * nx + marble.vy * ny;
    let bounced = false;
    let impactSpeed = Math.abs(vn);

    if (vn < 0) {
      bounced = true;
      const impulse = -(1 + restitution) * vn;
      marble.vx += nx * impulse;
      marble.vy += ny * impulse;

      // Leggero attrito tangenziale lungo la barriera
      const tx = -ny;
      const ty = nx;
      const vt = marble.vx * tx + marble.vy * ty;
      marble.vx -= tx * vt * 0.12;
      marble.vy -= ty * vt * 0.12;
    }

    const contactX = marble.x - nx * marble.radius;
    const contactY = marble.y - ny * marble.radius;

    return {
      hit: true,
      bounced: bounced,
      contactX: contactX,
      contactY: contactY,
      impactSpeed: impactSpeed
    };
  }

  // Il bordo del tratto dal lato del punto (x, y) e' senza sponda? open: true = entrambi i lati
  // (e le testate), 'left' / 'right' = solo quel lato rispetto al verso del tratto
  static isOpenEdge(seg, x, y) {
    if (!seg.open) return false;
    if (seg.open === true) return true;
    const side = (seg.x2 - seg.x1) * (y - seg.y1) - (seg.y2 - seg.y1) * (x - seg.x1);
    return seg.open === (side < 0 ? 'left' : 'right');
  }

  // Pista sotto un punto in caduta: il tratto (lato superiore) piu' alto non oltre la quota zTop
  // con il centro della biglia sopra la carreggiata. Ritorna la quota o null (vuoto sotto).
  surfaceBelow(x, y, zTop) {
    let best = null;
    const consider = z => { if (z <= zTop && (best === null || z > best) && !this.inHole(x, y, z)) best = z; };
    for (let pads of [this.surfacePads, this.nodes]) {
      for (let pad of pads) if (Math.hypot(x - pad.x, y - pad.y) <= pad.radius) consider(pad.z || 0);
    }
    for (let seg of this.segments) {
      const { t, dist } = Track.projectOnSegment(seg, x, y);
      if (dist <= seg.width / 2 && !Track.isUpsideDown(Track.segmentFlip(seg, t))) consider(this.segmentElevation(seg, t));
    }
    return best;
  }

  // Giro sul bordo ('wrap' sul tratto A): A finisce in E e il tratto successivo B riparte da E nel
  // verso opposto sull'altra faccia della lastra. La biglia che arriva in fondo ad A (o all'inizio
  // di B andando indietro) gira attorno alla testata: ritorna i dati del giro, o null.
  getWrapAt(marble) {
    for (let i = 0; i < this.segments.length - 1; i++) {
      const a = this.segments[i];
      if (!a.wrap) continue;
      const b = this.segments[i + 1];
      for (const [seg, atEnd, other] of [[a, true, b], [b, false, a]]) {
        const { len, ux, uy } = Track.segAxis(seg);
        if ((marble.vx * ux + marble.vy * uy) * (atEnd ? 1 : -1) <= 0) continue; // non va verso la testata
        const along = (marble.x - seg.x1) * ux + (marble.y - seg.y1) * uy;
        if (atEnd ? along < len - 6 : along > 6) continue;
        const lateral = (marble.x - seg.x1) * -uy + (marble.y - seg.y1) * ux;
        if (Math.abs(lateral) > seg.width / 2) continue;
        const t = atEnd ? 1 : 0;
        const z1 = this.segmentElevation(seg, t);
        if (!this.onLayer(z1, marble.z)) continue;
        // Il giro parte dalla testata alla stessa posizione laterale nel mondo e riparte nel verso
        // opposto (si ruota attorno a un asse trasversale: destra e sinistra restano al loro posto)
        const edge = atEnd ? { x: a.x2, y: a.y2 } : { x: b.x1, y: b.y1 };
        const exitT = atEnd ? 0 : 1;
        return {
          base: { x: edge.x - uy * lateral, y: edge.y + ux * lateral },
          out: atEnd ? { x: ux, y: uy } : { x: -ux, y: -uy },
          z1, flip1: Track.segmentFlip(seg, t),
          z2: this.segmentElevation(other, exitT), flip2: Track.segmentFlip(other, exitT)
        };
      }
    }
    return null;
  }

  // Controlla se la biglia ha raggiunto la piattaforma del traguardo
  checkFinish(x, y, radius = 16) {
    const d = Math.hypot(x - this.finishPad.x, y - this.finishPad.y);
    return d <= (this.finishPad.radius - radius * 0.4);
  }

  // Controllo se la biglia tocca una pedana acceleratrice turbo
  checkSpeedPad(x, y, radius = 17) {
    for (let pad of this.speedPads) {
      const d = Math.hypot(x - pad.x, y - pad.y);
      if (d <= radius + 32) {
        return pad;
      }
    }
    return null;
  }

  // Controllo passaggio su una tappa numerata (checkpoint)
  checkCheckpoint(x, y, radius = 17) {
    for (let cp of this.checkpoints) {
      const d = Math.hypot(x - cp.x, y - cp.y);
      if (d <= radius + 30) {
        return cp;
      }
    }
    return null;
  }

  // Biglia sopra un interruttore non ancora premuto: lo preme e apre i cancelli con lo stesso id
  // (time = secondi dello schema, per i cancelli a tempo). Ritorna l'interruttore premuto o null.
  pressSwitchAt(marble, time) {
    for (const sw of this.switches) {
      if (sw.pressed || !this.onLayer(sw.z, marble.z)) continue;
      if (Math.hypot(marble.x - sw.x, marble.y - sw.y) > marble.radius + 22) continue;
      sw.pressed = true;
      for (const gate of this.gates) {
        if (gate.id !== sw.id) continue;
        gate.open = true;
        gate.closeAt = gate.duration ? time + gate.duration : null;
      }
      return sw;
    }
    return null;
  }

  // Richiude i cancelli a tempo scaduti (e rilascia il loro interruttore). Ritorna quelli richiusi.
  updateGates(time) {
    const closed = this.gates.filter(g => g.open && g.closeAt !== null && time >= g.closeAt);
    for (const gate of closed) {
      gate.open = false;
      gate.closeAt = null;
      this.switches.forEach(sw => { if (sw.id === gate.id) sw.pressed = false; });
    }
    return closed;
  }

  // Colore comune di interruttore e cancelli con lo stesso id (minimappa e 3D)
  static gateColor(id) {
    return GATE_COLORS[id] || GATE_COLORS.A;
  }

  // Striscia di un trucco: asse, versore, quota e larghezza (quella della carreggiata se non indicata)
  makeStrip(cfg) {
    const surf = this.getSurfaceAt((cfg.x1 + cfg.x2) / 2, (cfg.y1 + cfg.y2) / 2);
    return { ...cfg, ...Track.segAxis(cfg), z: surf.z, width: cfg.width || surf.seg.width };
  }

  // Striscia (nastro o ghiaccio) sotto la biglia, sul suo stesso piano, o null
  stripAt(strips, marble) {
    return strips.find(st => {
      if (!this.onLayer(st.z, marble.z)) return false;
      const p = Track.projectOnSegment(st, marble.x, marble.y);
      return p.t > 0 && p.t < 1 && p.dist <= st.width / 2;
    }) || null;
  }

  // Portale la cui entrata e' sotto la biglia (stesso piano), o null
  portalAt(marble) {
    return this.portals.find(p => this.onLayer(p.z, marble.z) &&
      Math.hypot(marble.x - p.from.x, marble.y - p.from.y) <= PORTAL_RADIUS) || null;
  }

  // Respingenti: la biglia viene spinta fuori dal fungo e rilanciata via dal centro, almeno a BUMPER_KICK
  // (flash = 1: il 3D lo fa lampeggiare e lo riporta a 0). Ritorna { impactSpeed, x, y } o null.
  resolveBumperCollision(marble) {
    let hit = null;
    for (const b of this.bumpers) {
      if (!this.onLayer(b.z, marble.z)) continue;
      const dx = marble.x - b.x, dy = marble.y - b.y;
      const dist = Math.hypot(dx, dy) || 1;
      const limit = BUMPER_RADIUS + marble.radius;
      if (dist >= limit) continue;
      const nx = dx / dist, ny = dy / dist;
      marble.x = b.x + nx * limit;
      marble.y = b.y + ny * limit;
      const vn = marble.vx * nx + marble.vy * ny;
      const kick = Math.max(BUMPER_KICK, -vn * 1.1);
      marble.vx += nx * (kick - vn);
      marble.vy += ny * (kick - vn);
      b.flash = 1;
      hit = { impactSpeed: kick, x: b.x + nx * BUMPER_RADIUS, y: b.y + ny * BUMPER_RADIUS };
    }
    return hit;
  }

  // Blocchi girevoli e liste di dischi precalcolate (interrogate a ogni fotogramma; la quota degli ascensori cambia)
  setPivots(pivots) {
    const lifts = this.lifts || [];
    this.pivots = pivots;
    this.surfacePads = [this.startPad, this.finishPad, ...pivots, ...lifts];
    this.roundPads = [...this.nodes, ...pivots, ...lifts];
  }

  // Meccanismi allo stato iniziale (inizio schema e ripartenza): blocchi e coppe aperti verso l'ingresso,
  // ascensori fermi al piano di partenza
  resetMechanisms() {
    for (const pv of this.pivots) pv.angle = PIVOT_ANGLES[pv.open];
    for (const lf of this.lifts) Object.assign(lf, { z: lf.z1, clock: 0 });
  }

  // Ascensori: il pistone segue il suo ciclo (sosta, corsa, sosta, ritorno), la gondola va verso z2 con la
  // biglia sopra e torna a z1 vuota. La biglia sopra segue la quota del disco (getSurfaceAt, stesso piano).
  updateLifts(dt, marble) {
    for (const lf of this.lifts) {
      const span = lf.z2 - lf.z1;
      if (lf.mode === 'weight') {
        const riding = this.onLayer(lf.z, marble.z) && Math.hypot(marble.x - lf.x, marble.y - lf.y) < lf.radius;
        const target = riding ? lf.z2 : lf.z1;
        lf.z = Track.approach(lf.z, target, lf.speed * dt);
        continue;
      }
      const travel = Math.abs(span) / lf.speed;
      lf.clock = (lf.clock + dt) % (2 * (travel + lf.wait));
      const t = lf.clock - lf.wait; // 0..travel salita, poi sosta in alto, poi discesa
      const k = t < 0 ? 0 : t < travel ? t / travel : t < travel + lf.wait ? 1 : 1 - (t - travel - lf.wait) / travel;
      lf.z = lf.z1 + span * k;
    }
  }

  // Coppe vuote: tornano piano verso l'apertura iniziale (occupied = coppa con la biglia dentro)
  updateCups(dt, occupied) {
    for (const pv of this.pivots) {
      if (!pv.cup || pv === occupied) continue;
      pv.angle = Track.approach(pv.angle, PIVOT_ANGLES[pv.open], dt * Math.PI);
    }
  }

  // value spostato verso target di al massimo step (senza superarlo)
  static approach(value, target, step) {
    return value + Math.sign(target - value) * Math.min(Math.abs(target - value), step);
  }

  // Buco sotto il centro della biglia (stesso piano), o null
  holeAt(marble) {
    return this.holes.find(h => this.onLayer(h.z, marble.z) && Math.hypot(marble.x - h.x, marble.y - h.y) < h.r - HOLE_RIM) || null;
  }

  // Il pavimento alla quota z ha un buco in (x, y)?
  inHole(x, y, z) {
    return this.holes.some(h => Math.abs(h.z - z) < 1 && Math.hypot(x - h.x, y - h.y) < h.r);
  }

  // Lunghezza e versore di un tratto (da x1, y1 verso x2, y2)
  static segAxis(seg) {
    const len = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1) || 1;
    return { len, ux: (seg.x2 - seg.x1) / len, uy: (seg.y2 - seg.y1) / len };
  }

  // Pezzi curvi divisi in corde lunghe ~HELIX_PIECE: at(f) da' il punto {x, y, z} per f da 0 a 1
  static curvePieces(s, length, at) {
    const n = Math.max(2, Math.ceil(length / HELIX_PIECE));
    return Array.from({ length: n }, (_, k) => {
      const p = at(k / n), q = at((k + 1) / n);
      return { x1: p.x, y1: p.y, x2: q.x, y2: q.y, z1: p.z, z2: q.z, width: s.width, open: s.open, rails: s.rails, tube: s.tube };
    });
  }

  // Elica: corde dell'arco da a1 ad a2 (gradi) con quota lineare da z1 a z2. Con r2 il raggio va da r a r2
  // (type 'spiral': la "super spirale" piatta, che si avvolge verso il centro)
  static helixPieces(h) {
    const a1 = h.a1 * Math.PI / 180, a2 = h.a2 * Math.PI / 180;
    const r2 = h.r2 ?? h.r;
    return Track.curvePieces(h, Math.abs(a2 - a1) * (h.r + r2) / 2, f => {
      const a = a1 + (a2 - a1) * f, r = h.r + (r2 - h.r) * f;
      return { x: h.cx + r * Math.cos(a), y: h.cy + r * Math.sin(a), z: h.z1 + (h.z2 - h.z1) * f };
    });
  }

  // Gobbe {type: 'wave', x1, y1, x2, y2, z1, z2, humps, amp}: tratto dritto che sale e scende humps volte
  // di amp sopra la quota lineare (ponti a schiena d'asino). Serpentina {type: 'serpentine', ..., waves, amp}:
  // tratto che ondeggia di lato di +-amp per waves onde intere, quota lineare (raggio di curva lambda^2/(4 pi^2 amp)
  // deve superare meta' larghezza).
  static wavePieces(s) {
    const { len, ux, uy } = Track.segAxis(s);
    const sideways = s.type === 'serpentine';
    const waves = sideways ? s.waves || 1 : s.humps || 1;
    return Track.curvePieces(s, len * (sideways ? 1.3 : 1.1), f => {
      const off = sideways ? s.amp * Math.sin(2 * Math.PI * waves * f) : 0;
      const lift = sideways ? 0 : s.amp * Math.sin(Math.PI * waves * f) ** 2;
      return { x: s.x1 + ux * len * f - uy * off, y: s.y1 + uy * len * f + ux * off, z: s.z1 + (s.z2 - s.z1) * f + lift };
    });
  }

  // Tratti scritti nello schema -> pezzi dritti (eliche, spirali, gobbe e serpentine divise in corde);
  // rails: true implica open (fuori dai binari si cade)
  static expandPieces(authored) {
    const curve = { helix: Track.helixPieces, spiral: Track.helixPieces, wave: Track.wavePieces, serpentine: Track.wavePieces };
    return authored.flatMap(s => curve[s.type] ? curve[s.type](s) : [s]).map(s => s.rails ? { ...s, open: true } : s);
  }

  // Colonna al centro dell'elica (solo decoro: la sponda interna tiene la biglia sulla rampa)
  static helixColumn(h) {
    return { x: h.cx, y: h.cy, r: Math.max(12, h.r - h.width / 2 - 14), top: Math.max(h.z1, h.z2) + 40 };
  }

  // Giro della morte sotto la biglia: vicino al piede e diretta nel verso del tratto (null altrimenti)
  loopAt(marble) {
    return this.loops.find(lp => this.onLayer(lp.z, marble.z) && Math.hypot(marble.x - lp.x, marble.y - lp.y) < LOOP_CATCH &&
      marble.vx * lp.ux + marble.vy * lp.uy > 0) || null;
  }

  // Versore dell'apertura del blocco girevole
  static pivotDir(pv) {
    return { x: Math.cos(pv.angle), y: Math.sin(pv.angle) };
  }

  // Blocco girevole sotto la biglia (stesso piano), o null
  pivotAt(marble) {
    return this.pivots.find(pv => this.onLayer(pv.z, marble.z) && Math.hypot(marble.x - pv.x, marble.y - pv.y) < pv.radius) || null;
  }

  // Sponda del blocco girevole: anello sul bordo del disco, aperto solo davanti all'apertura. La biglia resta
  // dal lato (dentro/fuori) in cui era prima del passo e rimbalza. Ritorna { impactSpeed } o null.
  resolvePivotWalls(marble, prevX, prevY, restitution = 0.4) {
    let hit = null;
    for (const pv of this.pivots) {
      if (!this.onLayer(pv.z, marble.z)) continue;
      const dx = marble.x - pv.x, dy = marble.y - pv.y;
      const d = Math.hypot(dx, dy) || 1;
      const o = Track.pivotDir(pv);
      if (dx * o.x + dy * o.y > 0 && Math.abs(dx * -o.y + dy * o.x) < PIVOT_GAP - marble.radius) continue;
      const inside = Math.hypot(prevX - pv.x, prevY - pv.y) < pv.radius;
      const limit = pv.radius + (inside ? -marble.radius : marble.radius);
      if (inside ? d <= limit : d >= limit) continue;
      const nx = dx / d, ny = dy / d;
      marble.x = pv.x + nx * limit;
      marble.y = pv.y + ny * limit;
      const vn = marble.vx * nx + marble.vy * ny;
      if (inside ? vn > 0 : vn < 0) {
        marble.vx -= nx * (1 + restitution) * vn;
        marble.vy -= ny * (1 + restitution) * vn;
      }
      hit = { impactSpeed: Math.abs(vn) };
    }
    return hit;
  }

  // Attrazione delle calamite sulla biglia (stesso piano): somma l'accelerazione a marble.ax/ay
  applyMagnets(marble) {
    for (const m of this.magnets) {
      if (!this.onLayer(m.z, marble.z)) continue;
      const dx = m.x - marble.x, dy = m.y - marble.y;
      const dist = Math.hypot(dx, dy);
      if (dist >= m.range || dist < 1) continue;
      const a = m.pull * (1 - dist / m.range);
      marble.ax += (dx / dist) * a;
      marble.ay += (dy / dist) * a;
    }
  }

  // Cancelli chiusi: la biglia resta dal lato da cui arriva (prevX, prevY = posizione prima del passo,
  // cosi' anche a forte velocita' non attraversa la sbarra) e rimbalza. Ritorna { impactSpeed } o null.
  resolveGateCollision(marble, prevX, prevY, restitution = 0.4) {
    let hit = null;
    for (const g of this.gates) {
      if (g.open || !this.onLayer(g.z, marble.z)) continue;
      const s = (marble.x - g.cx) * g.nx + (marble.y - g.cy) * g.ny;
      if (Math.abs(s) > g.half + marble.radius) continue;
      const a = (marble.x - g.cx) * g.ux + (marble.y - g.cy) * g.uy;
      const aPrev = (prevX - g.cx) * g.ux + (prevY - g.cy) * g.uy;
      const side = Math.sign(aPrev) || Math.sign(a) || 1;
      const limit = GATE_HALF_THICK + marble.radius;
      if (side * a >= limit) continue;
      marble.x += g.ux * (side * limit - a);
      marble.y += g.uy * (side * limit - a);
      const vu = marble.vx * g.ux + marble.vy * g.uy;
      if (vu * side < 0) {
        marble.vx -= g.ux * (1 + restitution) * vu;
        marble.vy -= g.uy * (1 + restitution) * vu;
      }
      hit = { impactSpeed: Math.abs(vu) };
    }
    return hit;
  }

  // Calcola la percentuale di avanzamento della biglia verso il traguardo (0.0 a 1.0)
  calculateProgress(x, y) {
    if (this.checkFinish(x, y)) return 1.0;

    let accumLength = 0;
    let bestDist = Infinity;
    let progressEst = 0;

    for (let i = 0; i < this.segments.length; i++) {
      const len = this.segmentLengths[i];
      if (len === 0) continue;
      const { t, dist: d } = Track.projectOnSegment(this.segments[i], x, y);

      if (d < bestDist) {
        bestDist = d;
        progressEst = (accumLength + t * len) / (this.totalLength || 1);
      }
      accumLength += len;
    }

    return Math.max(0, Math.min(0.99, progressEst));
  }

  // Calcola i vertici raccordati perfetti (miter joints) per ciascun segmento.
  // In questo modo i pezzi adiacenti condividono ESATTAMENTE gli stessi vertici sia interni che esterni:
  // ZERO buchi, ZERO scalini, ZERO fessure e ZERO z-fighting!
  getMiteredSegments(extraWidth = 0, wallWidth = 0) {
    const result = [];
    const n = this.segments.length;

    for (let i = 0; i < n; i++) {
      const seg = this.segments[i];
      const dx = seg.x2 - seg.x1;
      const dy = seg.y2 - seg.y1;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;
      const halfW = (seg.width + extraWidth * 2) / 2;
      const wallHalfW = halfW + wallWidth;

      // Vertici di inizio (P1)
      let startLx = seg.x1 + nx * halfW;
      let startLy = seg.y1 + ny * halfW;
      let startRx = seg.x1 - nx * halfW;
      let startRy = seg.y1 - ny * halfW;

      let wallStartLx = seg.x1 + nx * wallHalfW;
      let wallStartLy = seg.y1 + ny * wallHalfW;
      let wallStartRx = seg.x1 - nx * wallHalfW;
      let wallStartRy = seg.y1 - ny * wallHalfW;

      // Se connesso al segmento precedente, calcola la bisettrice miter
      if (i > 0) {
        const prevSeg = this.segments[i - 1];
        const distJoint = Math.hypot(prevSeg.x2 - seg.x1, prevSeg.y2 - seg.y1);
        if (distJoint < 4) {
          const prevDx = prevSeg.x2 - prevSeg.x1;
          const prevDy = prevSeg.y2 - prevSeg.y1;
          const prevLen = Math.hypot(prevDx, prevDy) || 1;
          const prevNx = -prevDy / prevLen;
          const prevNy = prevDx / prevLen;

          let mx = nx + prevNx;
          let my = ny + prevNy;
          const mLen = Math.hypot(mx, my);
          if (mLen > 0.001) {
            mx /= mLen;
            my /= mLen;
            const dot = mx * nx + my * ny;
            const mScale = Math.min(1.42, Math.max(0.7, 1 / (dot || 1)));
            startLx = seg.x1 + mx * halfW * mScale;
            startLy = seg.y1 + my * halfW * mScale;
            startRx = seg.x1 - mx * halfW * mScale;
            startRy = seg.y1 - my * halfW * mScale;

            wallStartLx = seg.x1 + mx * wallHalfW * mScale;
            wallStartLy = seg.y1 + my * wallHalfW * mScale;
            wallStartRx = seg.x1 - mx * wallHalfW * mScale;
            wallStartRy = seg.y1 - my * wallHalfW * mScale;
          }
        }
      }

      // Vertici di fine (P2)
      let endLx = seg.x2 + nx * halfW;
      let endLy = seg.y2 + ny * halfW;
      let endRx = seg.x2 - nx * halfW;
      let endRy = seg.y2 - ny * halfW;

      let wallEndLx = seg.x2 + nx * wallHalfW;
      let wallEndLy = seg.y2 + ny * wallHalfW;
      let wallEndRx = seg.x2 - nx * wallHalfW;
      let wallEndRy = seg.y2 - ny * wallHalfW;

      // Se connesso al segmento successivo, calcola la bisettrice miter
      if (i < n - 1) {
        const nextSeg = this.segments[i + 1];
        const distJoint = Math.hypot(seg.x2 - nextSeg.x1, seg.y2 - nextSeg.y1);
        if (distJoint < 4) {
          const nextDx = nextSeg.x2 - nextSeg.x1;
          const nextDy = nextSeg.y2 - nextSeg.y1;
          const nextLen = Math.hypot(nextDx, nextDy) || 1;
          const nextNx = -nextDy / nextLen;
          const nextNy = nextDx / nextLen;

          let mx = nx + nextNx;
          let my = ny + nextNy;
          const mLen = Math.hypot(mx, my);
          if (mLen > 0.001) {
            mx /= mLen;
            my /= mLen;
            const dot = mx * nx + my * ny;
            const mScale = Math.min(1.42, Math.max(0.7, 1 / (dot || 1)));
            endLx = seg.x2 + mx * halfW * mScale;
            endLy = seg.y2 + my * halfW * mScale;
            endRx = seg.x2 - mx * halfW * mScale;
            endRy = seg.y2 - my * halfW * mScale;

            wallEndLx = seg.x2 + mx * wallHalfW * mScale;
            wallEndLy = seg.y2 + my * wallHalfW * mScale;
            wallEndRx = seg.x2 - mx * wallHalfW * mScale;
            wallEndRy = seg.y2 - my * wallHalfW * mScale;
          }
        }
      }

      result.push({
        segIndex: i,
        p1: { x: seg.x1, y: seg.y1 },
        p2: { x: seg.x2, y: seg.y2 },
        z1: Number.isFinite(seg.z1) ? seg.z1 : 0,
        z2: Number.isFinite(seg.z2) ? seg.z2 : 0,
        type: seg.type || 'normal',
        steps: seg.steps || 0,
        flip1: seg.flip1 || 0,
        flip2: seg.flip2 || 0,
        width: seg.width,
        // Lati senza sponda (L = lato +normale, R = lato -normale)
        openL: Track.isOpenEdge(seg, seg.x1 + nx, seg.y1 + ny),
        openR: Track.isOpenEdge(seg, seg.x1 - nx, seg.y1 - ny),
        wrap: !!seg.wrap,
        rails: !!seg.rails,
        tube: !!seg.tube,
        ux, uy, nx, ny, len, halfW, wallHalfW,
        startL: { x: startLx, y: startLy },
        startR: { x: startRx, y: startRy },
        endL: { x: endLx, y: endLy },
        endR: { x: endRx, y: endRy },
        wallStartL: { x: wallStartLx, y: wallStartLy },
        wallStartR: { x: wallStartRx, y: wallStartRy },
        wallEndL: { x: wallEndLx, y: wallEndLy },
        wallEndR: { x: wallEndRx, y: wallEndRy }
      });
    }

    return result;
  }

  // Calcola l'elevazione verticale z (3D) per un punto qualsiasi sopra la pista
  // refZ (facoltativo) = quota attuale della biglia: agli incroci sceglie il tratto sul suo piano.
  // Se nessun tratto vicino e' su quel piano, ricade sul tratto piu' vicino in assoluto.
  getTrackElevation(x, y, refZ) {
    return this.getSurfaceAt(x, y, refZ).z;
  }

  // Tratto su cui poggia la biglia: { seg, t, px, py, z, flip } (seg null sulle piattaforme);
  // px, py = proiezione sull'asse del tratto.
  // flip = 0 sopra la pista, 1 sotto (capovolta), intermedio lungo un twist.
  getSurfaceAt(x, y, refZ) {
    for (let pad of this.surfacePads) {
      if (Math.hypot(x - pad.x, y - pad.y) <= pad.radius && this.onLayer(pad.z || 0, refZ)) {
        return { seg: null, t: 0, px: x, py: y, z: pad.z || 0, flip: 0 };
      }
    }

    let bestDist = Infinity, bestSeg = null, bestProj = null, bestZ = 0;
    for (let seg of this.segments) {
      const proj = Track.projectOnSegment(seg, x, y);
      if (proj.dist >= bestDist) continue;
      const elev = this.segmentElevation(seg, proj.t);
      if (refZ !== undefined && (proj.dist > seg.width / 2 + 20 || !this.onLayer(elev, refZ))) continue;
      bestDist = proj.dist;
      bestSeg = seg;
      bestProj = proj;
      bestZ = elev;
    }

    if (!bestSeg) {
      return refZ !== undefined ? this.getSurfaceAt(x, y) : { seg: null, t: 0, px: x, py: y, z: 0, flip: 0 };
    }
    const { t, px, py } = bestProj;
    return { seg: bestSeg, t, px, py, z: bestZ, flip: Track.segmentFlip(bestSeg, t) };
  }

  static segmentFlip(seg, t) {
    const f1 = seg.flip1 || 0;
    return f1 + ((seg.flip2 || 0) - f1) * t;
  }

  // flip conta modulo 2 (dopo una spirale di 360° flip = 2 e' di nuovo dritto): biglia a testa in giu'?
  static isUpsideDown(flip) {
    return Math.cos(Math.PI * flip) < 0;
  }

  // Differenza f1 - f2 riportata entro un giro (in mezzi giri, tra -1 e 1): 360° in piu' o in meno non contano
  static flipDelta(f1, f2) {
    const d = (f1 - f2) / 2;
    return 2 * (d - Math.round(d));
  }

  // Stesso lato della pista (flip uguali a meno di giri interi)
  static sameSide(f1, f2) {
    return Math.abs(Track.flipDelta(f1, f2)) < 1e-6;
  }

  // Geometria dei tratti capovolti. Ogni punto viene costruito "dritto" (h = quota) e poi
  // ruotato di π·flip attorno all'asse dei centri della biglia (quota z + FLIP_AXIS):
  // sotto la pista e' uno specchio verticale (i raccordi d'angolo restano esatti), lungo un
  // twist una rotazione vera (pezzi diritti, quindi senza raccordi). Ritorna null se non serve.
  static flipFrame(seg) {
    if (!seg.flip1 && !seg.flip2) return null;
    const x1 = seg.x1 ?? seg.p1.x, y1 = seg.y1 ?? seg.p1.y;
    const x2 = seg.x2 ?? seg.p2.x, y2 = seg.y2 ?? seg.p2.y;
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    return {
      x1, y1, len, ux: (x2 - x1) / len, uy: (y2 - y1) / len,
      z1: seg.z1 || 0, z2: seg.z2 || 0, f1: seg.flip1 || 0, f2: seg.flip2 || 0,
      twist: seg.flip1 !== seg.flip2
    };
  }

  // Punto (x, y, h) → posizione capovolta. dir = true trasforma una direzione (normale).
  // at = punto di riferimento per la posizione lungo il tratto (default: il punto stesso).
  static bendPoint(fr, x, y, h, dir = false, at = null) {
    const ax = at ? at.x : x, ay = at ? at.y : y;
    const t = Math.max(0, Math.min(1, ((ax - fr.x1) * fr.ux + (ay - fr.y1) * fr.uy) / fr.len));
    const phi = Math.PI * (fr.f1 + (fr.f2 - fr.f1) * t);
    const axisH = dir ? 0 : fr.z1 + (fr.z2 - fr.z1) * t + FLIP_AXIS;
    const v = h - axisH;
    if (!fr.twist) return { x, y, h: axisH + v * Math.cos(phi) };
    // Rotazione attorno all'asse: s = distanza laterale (normale sinistra -uy, ux), v = verticale
    const ox = dir ? 0 : fr.x1, oy = dir ? 0 : fr.y1;
    const along = (x - ox) * fr.ux + (y - oy) * fr.uy;
    const s = (x - ox) * -fr.uy + (y - oy) * fr.ux;
    const c = Math.cos(phi), sn = Math.sin(phi);
    const s2 = s * c - v * sn, v2 = s * sn + v * c;
    return { x: ox + fr.ux * along - fr.uy * s2, y: oy + fr.uy * along + fr.ux * s2, h: axisH + v2 };
  }

  // C'e' un altro tratto di pista sopra la biglia? (es. ponte sopra l'imbuto: la biglia va mostrata in trasparenza)
  hasDeckAbove(x, y, z) {
    return this.segments.some(seg => {
      const { t, dist } = Track.projectOnSegment(seg, x, y);
      return dist <= seg.width / 2 + 6 && this.segmentElevation(seg, t) > z + LAYER_TOLERANCE;
    });
  }

  // Trampolino della pista (primo tratto 'jump' seguito da una pedana 'landing'), calcolato una volta:
  // direzione, quota di decollo e punto d'atterraggio (25% della pedana)
  findJumpRamp() {
    const jumpIdx = this.segments.findIndex(seg => seg.type === 'jump');
    const landing = this.segments.find((seg, i) => i > jumpIdx && seg.type === 'landing');
    if (jumpIdx < 0 || !landing) return null;
    const seg = this.segments[jumpIdx];
    return {
      seg, ...Track.segAxis(seg),
      z: this.segmentElevation(seg, 1),
      target: {
        x: landing.x1 + (landing.x2 - landing.x1) * 0.25,
        y: landing.y1 + (landing.y2 - landing.y1) * 0.25,
        z: this.segmentElevation(landing, 0.25)
      }
    };
  }

  // Se la biglia e' in fondo al trampolino e lo percorre in avanti, ritorna il salto da fare
  getJumpLaunch(marble) {
    const ramp = this.jumpRamp;
    if (!ramp) return null;
    const { seg, ux, uy } = ramp;
    const t = ((marble.x - seg.x1) * ux + (marble.y - seg.y1) * uy) / ramp.len;
    const lateral = Math.abs((marble.x - seg.x1) * -uy + (marble.y - seg.y1) * ux);
    const forward = marble.vx * ux + marble.vy * uy;
    if (t < 0.9 || t > 1.2 || lateral > seg.width / 2 || forward <= 0) return null;
    return ramp;
  }

  // Ritorna il segmento e il parametro t in cui si trova la biglia
  getSegmentAt(x, y) {
    let bestDist = Infinity;
    let bestSeg = null;
    let bestT = 0;

    for (let seg of this.segments) {
      const { t, dist } = Track.projectOnSegment(seg, x, y);
      if (dist <= (seg.width / 2 + 10) && dist < bestDist) {
        bestDist = dist;
        bestSeg = seg;
        bestT = t;
      }
    }

    return bestSeg ? { seg: bestSeg, t: bestT } : null;
  }

  // Cerchi che chiudono il perimetro fisico della pista (per bounding box)
  getBoundaryCircles() {
    const circles = [];
    const seen = new Set();
    const add = (x, y, radius) => {
      const key = `${Math.round(x)},${Math.round(y)},${Math.round(radius)}`;
      if (seen.has(key)) return;
      seen.add(key);
      circles.push({ x, y, radius });
    };
    add(this.startPad.x, this.startPad.y, this.startPad.radius);
    add(this.finishPad.x, this.finishPad.y, this.finishPad.radius);
    for (let node of this.nodes) add(node.x, node.y, node.radius);
    for (let seg of this.segments) {
      add(seg.x1, seg.y1, seg.width / 2);
      add(seg.x2, seg.y2, seg.width / 2);
    }
    return circles;
  }

  // Rettangolo che contiene tutta la pista (con margine), per texture e minimappa
  getBounds(margin = 0) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (let c of this.getBoundaryCircles()) {
      minX = Math.min(minX, c.x - c.radius);
      maxX = Math.max(maxX, c.x + c.radius);
      minY = Math.min(minY, c.y - c.radius);
      maxY = Math.max(maxY, c.y + c.radius);
    }
    return {
      minX: minX - margin,
      minY: minY - margin,
      maxX: maxX + margin,
      maxY: maxY + margin,
      width: (maxX - minX) + margin * 2,
      height: (maxY - minY) + margin * 2
    };
  }

  // Pezzi di barriera lungo il perimetro esterno della pista, per il test runner e Three.js
  // Il punto cade dentro una carreggiata (oltre 1 px dal bordo)? Li' non va una sponda (incroci, rami)
  coversPoint(x, y, refZ) {
    const res = this.checkContainment(x, y, refZ);
    return res.isInside && res.margin > 1;
  }

  computeWallPieces(step = 10, wallOffset = 3) {
    const pieces = [];
    const isInsideTrack = (px, py) => this.coversPoint(px, py);

    // Campionamento lungo i lati dei segmenti miterati
    for (let seg of this.segments) {
      const dx = seg.x2 - seg.x1;
      const dy = seg.y2 - seg.y1;
      const len = Math.hypot(dx, dy);
      if (len === 0) continue;
      const ux = dx / len, uy = dy / len;
      const nx = -uy, ny = ux;
      const offset = seg.width / 2 + wallOffset;
      const count = Math.ceil(len / step);
      const pieceLen = len / count;
      const angle = Math.atan2(uy, ux);

      for (let side of [-1, 1]) {
        for (let i = 0; i < count; i++) {
          const t = (i + 0.5) * pieceLen;
          const px = seg.x1 + ux * t + nx * offset * side;
          const py = seg.y1 + uy * t + ny * offset * side;
          if (isInsideTrack(px, py) || Track.isOpenEdge(seg, px, py)) continue;
          pieces.push({ x: px, y: py, angle, length: pieceLen });
        }
      }
    }

    // Campionamento archi dei nodi e piattaforme
    for (let c of this.getBoundaryCircles()) {
      const r = c.radius + wallOffset;
      const count = Math.max(8, Math.ceil((2 * Math.PI * r) / step));
      const dA = (2 * Math.PI) / count;
      for (let i = 0; i < count; i++) {
        const a = (i + 0.5) * dA;
        const px = c.x + Math.cos(a) * r;
        const py = c.y + Math.sin(a) * r;
        if (isInsideTrack(px, py)) continue;
        pieces.push({ x: px, y: py, angle: a + Math.PI / 2, length: dA * r });
      }
    }

    return pieces;
  }

  // Traccia ogni segmento col tratteggio corrente, facendolo proseguire da un pezzo al successivo
  // (altrimenti sui pezzi corti delle curve il tratteggio ripartirebbe sempre pieno)
  strokeDashedSegments(ctx, styleSegment) {
    let travelled = 0;
    for (let seg of this.segments) {
      if (styleSegment) styleSegment(seg);
      ctx.lineDashOffset = travelled;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
      travelled += Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
    }
  }

  // Disegna la superficie piana della pista (carreggiata, cordoli senza interruzioni, tappe, start/finish)
  drawSurface(ctx) {
    const s = this.themeStyles;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // --- PASSAGGIO 1: CORDOLO ESTERNO UNIFICATO ---
    // Disegna l'intero perimetro dei cordoli senza interruzioni
    for (let seg of this.segments) {
      ctx.strokeStyle = s.curbColor1;
      ctx.lineWidth = seg.width + 12;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }
    for (let node of this.roundPads) {
      ctx.fillStyle = s.curbColor1;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius + 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cordolo bicolore a scacchi sui bordi esterni
    ctx.save();
    ctx.setLineDash([18, 18]);
    this.strokeDashedSegments(ctx, seg => {
      ctx.strokeStyle = s.curbColor2;
      ctx.lineWidth = seg.width + 10;
    });
    ctx.restore();

    // --- PASSAGGIO 2: CARREGGIATA PRINCIPALE ---
    for (let seg of this.segments) {
      ctx.strokeStyle = s.trackSurface;
      ctx.lineWidth = seg.width;
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }

    // Nodi di raccordo interni (raccordati perfettamente alla larghezza)
    for (let node of this.roundPads) {
      ctx.fillStyle = s.trackSurface;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Linea di mezzeria tratteggiata
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 3;
    ctx.setLineDash([20, 20]);
    this.strokeDashedSegments(ctx);
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;

    // --- PASSAGGIO 3: PEDANE ACCELERATRICI TURBO ---
    for (let pad of this.speedPads) {
      ctx.save();
      ctx.translate(pad.x, pad.y);
      const angle = Math.atan2(pad.dirY || 0, pad.dirX || 1);
      ctx.rotate(angle);

      // Sfondo pedana turbo
      ctx.fillStyle = 'rgba(0, 210, 255, 0.25)';
      ctx.strokeStyle = '#00d2ff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-28, -22, 56, 44, 8);
      ctx.fill();
      ctx.stroke();

      // Frecce turbo chevron
      ctx.fillStyle = '#00d2ff';
      for (let offset of [-14, 0, 14]) {
        ctx.beginPath();
        ctx.moveTo(offset - 6, -14);
        ctx.lineTo(offset + 6, 0);
        ctx.lineTo(offset - 6, 14);
        ctx.lineTo(offset - 1, 14);
        ctx.lineTo(offset + 11, 0);
        ctx.lineTo(offset - 1, -14);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // --- PASSAGGIO 3b: GHIACCIO (lastra azzurra con riflessi) E NASTRI (gomma scura a nervature) ---
    const inStripFrame = (st, draw) => {
      ctx.save();
      ctx.translate(st.x1, st.y1);
      ctx.rotate(Math.atan2(st.uy, st.ux));
      draw(st.width / 2);
      ctx.restore();
    };
    for (const st of this.ice) {
      inStripFrame(st, h => {
        ctx.fillStyle = 'rgba(200, 240, 255, 0.85)';
        ctx.fillRect(0, -h, st.len, h * 2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.lineWidth = 3;
        for (let a = 20; a < st.len - 20; a += 46) {
          ctx.beginPath();
          ctx.moveTo(a, -h * 0.5);
          ctx.lineTo(a + 24, h * 0.1);
          ctx.stroke();
        }
      });
    }
    for (const st of this.conveyors) {
      inStripFrame(st, h => {
        ctx.fillStyle = '#2f3542';
        ctx.fillRect(0, -h, st.len, h * 2);
        // Nervature di traverso: le frecce che scorrono nel verso della spinta sono nel 3D
        ctx.fillStyle = '#57606f';
        for (let a = 8; a < st.len - 8; a += 24) ctx.fillRect(a, -h * 0.9, 6, h * 1.8);
      });
    }
    // Fango: marrone con pozzanghere piu' scure (posizioni fisse, niente casuale a ogni ridisegno)
    for (const st of this.mud) {
      inStripFrame(st, h => {
        ctx.fillStyle = TRICK_COLORS.mud;
        ctx.fillRect(0, -h, st.len, h * 2);
        ctx.fillStyle = 'rgba(60, 35, 15, 0.7)';
        for (let a = 25, i = 0; a < st.len - 15; a += 38, i++) {
          ctx.beginPath();
          ctx.ellipse(a, ((i * 37) % 7 - 3) * h * 0.2, 14, 8, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }
    // Calamite: cerchi concentrici rossi sul piano (il magnete a ferro di cavallo e' nel 3D)
    ctx.strokeStyle = 'rgba(232, 65, 24, 0.55)';
    ctx.lineWidth = 3;
    for (const m of this.magnets) {
      for (let r = m.range; r > 10; r -= m.range / 4) {
        ctx.beginPath();
        ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // --- PASSAGGIO 4: TAPPE NUMERATE ---
    for (let cp of this.checkpoints) {
      ctx.save();
      ctx.translate(cp.x, cp.y);

      // Cerchio esterno badge tappa
      ctx.fillStyle = '#1e272e';
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#ffd32a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.stroke();

      // Numero della tappa
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cp.label || String(cp.id), 0, 1);
      ctx.restore();
    }

    // --- PASSAGGIO 5: PIATTAFORMA DI PARTENZA ---
    ctx.save();
    ctx.translate(this.startPad.x, this.startPad.y);

    // Cerchio verde di partenza
    ctx.fillStyle = '#2ed573';
    ctx.beginPath();
    ctx.arc(0, 0, this.startPad.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e824c';
    ctx.beginPath();
    ctx.arc(0, 0, this.startPad.radius - 6, 0, Math.PI * 2);
    ctx.fill();

    // Griglia linea di partenza a scacchi
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('START', 0, 0);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, this.startPad.radius - 12, -Math.PI * 0.7, Math.PI * 0.7);
    ctx.stroke();
    ctx.restore();

    // --- PASSAGGIO 6: PIATTAFORMA DI ARRIVO (TRAGUARDO) ---
    ctx.save();
    ctx.translate(this.finishPad.x, this.finishPad.y);

    // Alone dorato
    const finishGlow = ctx.createRadialGradient(0, 0, this.finishPad.radius * 0.4, 0, 0, this.finishPad.radius + 24);
    finishGlow.addColorStop(0, 'rgba(255, 215, 0, 0.6)');
    finishGlow.addColorStop(1, 'rgba(255, 215, 0, 0)');
    ctx.fillStyle = finishGlow;
    ctx.beginPath();
    ctx.arc(0, 0, this.finishPad.radius + 24, 0, Math.PI * 2);
    ctx.fill();

    // Scacchiera del traguardo
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, this.finishPad.radius, 0, Math.PI * 2);
    ctx.clip();
    const tileSize = 14;
    const tilesCount = Math.ceil(this.finishPad.radius / tileSize) + 2;
    for (let r = -tilesCount; r <= tilesCount; r++) {
      for (let c = -tilesCount; c <= tilesCount; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#ffffff' : '#111111';
        ctx.fillRect(c * tileSize, r * tileSize, tileSize, tileSize);
      }
    }
    ctx.restore();

    // Medaglione dorato centrale
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#f1c40f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#f1c40f';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GOAL', 0, 0);

    ctx.restore();

    ctx.restore();
  }
}

if (typeof window !== 'undefined') {
  window.Track = Track;
}
if (typeof module !== 'undefined') {
  module.exports = Track;
}
