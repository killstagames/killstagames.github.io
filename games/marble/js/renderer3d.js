/**
 * Renderer3D - Resa WebGL (Three.js) del mondo di gioco.
 * La pista ha spessore reale, raccordi miterati perfetti (zero buchi e zero scalini),
 * barriere continue a cordoli bicolore, e biglie riflettenti.
 */
const TRACK_THICKNESS = 22;   // spessore del basamento della pista
const WALL_HEIGHT = 15;       // altezza barriere
const WALL_THICKNESS = 6;     // spessore barriere
const GATE_HEIGHT = 40;       // altezza sbarra dei cancelli (piu' alta della biglia)
const BELT_ARROW_GAP = 60;    // distanza tra le frecce che scorrono sui nastri
const SURFACE_TEXTURE_SCALE = 1.5;
const MAX_POINT_PARTICLES = 1200;
const RING_POOL_SIZE = 12;
const PLAYER_LIGHT_INTENSITY = 0.95;
// Risoluzione adattiva: se il frame mediano supera SLOW_FRAME la scala dei pixel scende di un gradino
const MAX_PIXEL_RATIO = 1.5;
const MIN_PIXEL_RATIO = 0.75;
const PIXEL_RATIO_STEP = 0.25;
const SLOW_FRAME = 1 / 45;
const FRAME_SAMPLES = 60;
// Visuali della telecamera (tasto V le scorre): altezza, distanza dietro, punto guardato davanti e prontezza
// nel seguire. top = vista dall'alto. La macchinina ha anche le visuali da gioco di guida (rally, cofano, spoiler);
// near = piano di taglio vicino per le visuali a ridosso della carrozzeria.
const CAMERA_VIEWS = {
  marble: [
    { label: '🎥 3D', name: 'Camera inseguimento 3D', up: 340, back: 390, ahead: 60, follow: 5 },
    { label: '🚁 Elicottero', name: 'Visuale elicottero', up: 700, back: 320, ahead: 40, follow: 5 },
    { label: '📷 Alto', name: "Vista dall'alto", top: true }
  ],
  car: [
    { label: '🎥 Rally', name: 'Visuale rally, dietro la macchinina', up: 45, back: 80, ahead: 70, follow: 6 },
    { label: '🎥 Lontana', name: 'Visuale da dietro, lontana', up: 120, back: 200, ahead: 60, follow: 5 },
    { label: '🎥 Cofano', name: 'Visuale dal cofano', up: 7, back: -1, ahead: 160, follow: 40 },
    { label: '🎥 Spoiler', name: "Visuale appena sopra l'alettone", up: 4, back: 7, ahead: 110, follow: 30, near: 2 },
    { label: '🚁 Elicottero', name: 'Visuale elicottero, stile Micro Machines', up: 200, back: 90, ahead: 20, follow: 5 },
    { label: '📷 Alto', name: "Vista dall'alto", top: true }
  ]
};
const CAR_PAINT = { chrome: 0xd3121b, ruby: 0x8e0b1e, neon: 0x14c95a, glass: 0x1e88e5 }; // vernice della macchinina per skin
const SKIN_LIGHT_COLORS = { chrome: 0xffffff, ruby: 0xff1744, neon: 0x00f2fe, glass: 0x00d2ff }; // luce che segue il giocatore

// Quadrilatero del tratto (costruito "dritto") portato sul lato capovolto: punti e normale
// passano per Track.bendPoint (pista x,y,h ↔ mondo x,z,y). fr = Track.flipFrame(tratto) o null.
function bentQuad(fr, p1, p2, p3, p4, nx, ny, nz) {
  if (!fr) return { tri: orientQuad(p1, p2, p3, p4, nx, ny, nz), n: [nx, ny, nz] };
  const toWorld = b => ({ x: b.x, y: b.h, z: b.y });
  const [q1, q2, q3, q4] = [p1, p2, p3, p4].map(p => toWorld(Track.bendPoint(fr, p.x, p.z, p.y)));
  const mid = { x: (p1.x + p3.x) / 2, y: (p1.z + p3.z) / 2 };
  const n = toWorld(Track.bendPoint(fr, nx, nz, ny, true, mid));
  return { tri: orientQuad(q1, q2, q3, q4, n.x, n.y, n.z), n: [n.x, n.y, n.z] };
}

// Ordine dei 6 vertici (2 triangoli) di un quadrilatero rivolto verso la normale (nx, ny, nz):
// la scheda grafica disegna solo le facce in senso antiorario, cosi' l'ordine di input non conta
function orientQuad(p1, p2, p3, p4, nx, ny, nz) {
  const ax = p2.x - p1.x, ay = p2.y - p1.y, az = p2.z - p1.z;
  const bx = p3.x - p1.x, by = p3.y - p1.y, bz = p3.z - p1.z;
  const facing = (ay * bz - az * by) * nx + (az * bx - ax * bz) * ny + (ax * by - ay * bx) * nz;
  return facing >= 0 ? [p1, p2, p3, p1, p3, p4] : [p1, p3, p2, p1, p4, p3];
}

class Renderer3D {
  constructor(canvas) {
    THREE.ColorManagement.legacyMode = false;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.frameSamples = [];
    this.renderer.outputEncoding = THREE.sRGBEncoding;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, 1, 10, 6000);
    this.mode = '3D';
    this.camPos = new THREE.Vector3(0, 400, 400);
    this.camLook = new THREE.Vector3(0, 0, 0);
    this.camInitialized = false;

    // Rotazione 3D della vista (Yaw / Pitch)
    this.sphereYaw = 0;
    this.targetSphereYaw = 0;
    this.spherePitch = 0;
    this.targetSpherePitch = 0;

    // Opzioni visive
    this.selectedSkin = 'chrome'; // 'chrome', 'glass', 'ruby', 'neon'
    this.vehicle = 'marble'; // 'marble' o 'car': modello del giocatore e telecamera da rally
    this.viewIndex = 0; // visuale in CAMERA_VIEWS[vehicle]

    // Root di trasformazione per l'intero mondo di gioco 3D (tracciato, biglie)
    this.worldRoot = new THREE.Group();
    this.scene.add(this.worldRoot);

    this.levelGroup = null;
    this.levelDisposables = [];
    this.staleDisposables = []; // risorse del livello precedente, liberate dopo il primo frame nuovo
    this.finishRing = null;
    this.checkpointMeshes = [];
    this.switchMeshes = [];
    this.gateMeshes = [];
    this.portalMeshes = [];
    this.beltArrows = [];
    this.bumperMeshes = [];
    this.magnetMeshes = [];
    this.pivotMeshes = [];
    this.liftMeshes = [];
    this.seesaw = null;
    this.trackRef = null;

    this.marbleEntries = new Map(); // Marble -> { mesh, ring, prevX, prevY }
    this.marbleGroup = new THREE.Group();
    this.worldRoot.add(this.marbleGroup);

    this.colorCache = new Map();
    this._rollAxis = new THREE.Vector3();
    this._rollQuat = new THREE.Quaternion();
    this._playerWorldPos = new THREE.Vector3();
    this._carFwd = new THREE.Vector3();
    this._carUp = new THREE.Vector3();
    this._carRight = new THREE.Vector3();
    this._carBasis = new THREE.Matrix4();
    this._camTargetPos = new THREE.Vector3();
    this._camTargetLook = new THREE.Vector3();

    this.setupLights();
    this.setupEnvironment();
    this.setupParticles();
  }

  // ---------- Setup Luci & Ambiente ----------

  setupLights() {
    this.hemiLight = new THREE.HemisphereLight(0xcfd8ff, 0x1a1a2a, 0.6);
    this.scene.add(this.hemiLight);

    this.sun = new THREE.DirectionalLight(0xffffff, 1.25);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -900; sc.right = 900; sc.top = 900; sc.bottom = -900;
    sc.near = 50; sc.far = 2800;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.6;
    this.sunOffset = new THREE.Vector3(-420, 950, 360);
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    // Luce debole dal basso: illumina la pista vista da sotto (tratti capovolti)
    this.underLight = new THREE.DirectionalLight(0xdfe6ff, 0.45);
    this.underLight.position.set(200, -900, 300);
    this.scene.add(this.underLight);

    // Luce dinamica di accompagnamento della biglia
    this.playerLight = new THREE.PointLight(0x00d2ff, PLAYER_LIGHT_INTENSITY, 260, 2);
    this.scene.add(this.playerLight);
  }

  setupEnvironment() {
    const envScene = new THREE.Scene();
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 4; skyCanvas.height = 128;
    const sctx = skyCanvas.getContext('2d');
    const grad = sctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#e8f0fe');
    grad.addColorStop(0.5, '#7b8ab8');
    grad.addColorStop(1, '#0c0d16');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 4, 128);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.encoding = THREE.sRGBEncoding;

    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(60, 16, 12),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide })
    );
    envScene.add(sky);

    const windowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const win1 = new THREE.Mesh(new THREE.PlaneGeometry(32, 20), windowMat);
    win1.position.set(-25, 35, 25);
    win1.lookAt(0, 0, 0);
    envScene.add(win1);
    const win2 = new THREE.Mesh(new THREE.PlaneGeometry(16, 44), windowMat);
    win2.position.set(40, 20, -20);
    win2.lookAt(0, 0, 0);
    envScene.add(win2);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
    skyTex.dispose();
  }

  setupParticles() {
    const geo = new THREE.BufferGeometry();
    this.pointPositions = new Float32Array(MAX_POINT_PARTICLES * 3);
    this.pointColors = new Float32Array(MAX_POINT_PARTICLES * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(this.pointPositions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(this.pointColors, 3));
    geo.setDrawRange(0, 0);
    const mat = new THREE.PointsMaterial({
      size: 7.5,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true
    });
    this.points = new THREE.Points(geo, mat);
    this.points.frustumCulled = false;
    this.worldRoot.add(this.points);

    // Anelli piatti per onde d'urto e checkpoint
    this.ringPool = [];
    const ringGeo = new THREE.RingGeometry(0.86, 1, 40);
    for (let i = 0; i < RING_POOL_SIZE; i++) {
      const mesh = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
        transparent: true, depthWrite: false, side: THREE.DoubleSide
      }));
      mesh.rotation.x = -Math.PI / 2;
      mesh.visible = false;
      this.worldRoot.add(mesh);
      this.ringPool.push(mesh);
    }
  }

  resize(width, height) {
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  // Scende di risoluzione (mai risale: niente oscillazioni) se la GPU non regge i frame
  adaptResolution(dt) {
    if (this.pixelRatio <= MIN_PIXEL_RATIO) return;
    this.frameSamples.push(dt);
    if (this.frameSamples.length < FRAME_SAMPLES) return;
    const median = this.frameSamples.sort((a, b) => a - b)[FRAME_SAMPLES >> 1];
    this.frameSamples.length = 0;
    if (median <= SLOW_FRAME) return;
    this.pixelRatio = Math.max(MIN_PIXEL_RATIO, this.pixelRatio - PIXEL_RATIO_STEP);
    this.renderer.setPixelRatio(this.pixelRatio); // ridimensiona anche il canvas
  }

  // Visuale attuale, tra quelle del veicolo in uso
  getView() {
    const views = CAMERA_VIEWS[this.vehicle];
    return views[this.viewIndex % views.length];
  }

  // Visuale numero index (si ricomincia dalla prima dopo l'ultima)
  setView(index) {
    this.viewIndex = index % CAMERA_VIEWS[this.vehicle].length;
    this.mode = this.getView().top ? '2D' : '3D';
    return this.getView();
  }

  nextView() {
    return this.setView(this.viewIndex + 1);
  }

  setSkin(skinName) {
    this.selectedSkin = skinName;
    for (let [marble, entry] of this.marbleEntries) {
      if (!(marble instanceof EnemyMarble)) {
        this.updateMarbleSkin(marble, entry);
      }
    }
  }

  // Biglia o macchinina: il modello del giocatore si ricrea al prossimo setMarbles
  setVehicle(vehicle) {
    const wasTop = this.getView().top;
    this.vehicle = vehicle;
    this.setView(wasTop ? CAMERA_VIEWS[vehicle].length - 1 : 0); // dall'alto resta dall'alto
    for (let [marble, entry] of this.marbleEntries) {
      if (!(marble instanceof EnemyMarble)) {
        this.disposeMarbleEntry(entry);
        this.marbleEntries.delete(marble);
      }
    }
  }

  // Rotazione 3D della vista (in radianti)
  rotateSphereYaw(delta) {
    this.targetSphereYaw += delta;
  }

  rotateSpherePitch(delta) {
    this.targetSpherePitch = Math.max(-0.6, Math.min(0.6, this.targetSpherePitch + delta));
  }

  // Vista girata subito (senza la rotazione addolcita), es. macchinina appena partita
  setSphereYaw(yaw) {
    this.targetSphereYaw = this.sphereYaw = yaw;
  }

  resetSphereRotation() {
    this.targetSphereYaw = 0;
    this.targetSpherePitch = 0;
  }

  toColor(css) {
    let c = this.colorCache.get(css);
    if (!c) {
      c = new THREE.Color(css);
      this.colorCache.set(css, c);
    }
    return c;
  }

  track(resource) {
    this.levelDisposables.push(resource);
    return resource;
  }

  // ---------- Costruzione Livello 3D con Raccordi Perfetti ----------

  buildLevel(track) {
    this.disposeLevel();
    this.trackRef = track;
    this.checkpointMeshes = [];
    this.seesaw = null;
    const s = track.themeStyles;
    const group = new THREE.Group();
    this.levelGroup = group;

    this.scene.background = this.toColor(s.bg).clone();
    this.scene.fog = new THREE.Fog(this.scene.background, 1200, 3600);
    this.hemiLight.groundColor.copy(this.scene.background);

    const bedMat = this.track(new THREE.MeshStandardMaterial({
      color: this.toColor(s.trackBed),
      roughness: 0.88,
      metalness: 0.08
    }));
    const bedExtra = WALL_THICKNESS;

    // 1. LETTO DELLA PISTA CONTINUO (MITER JOINTS PERFETTI)
    // I pezzi adiacenti condividono esattamente gli stessi vertici sia interni che esterni:
    // ZERO buchi, ZERO scalini, ZERO fessure e ZERO z-fighting!
    const miteredSegs = track.getMiteredSegments(bedExtra, WALL_THICKNESS);
    const bedGeo = new THREE.BufferGeometry();
    const bedVertices = [];
    const bedNormals = [];

    // Tratto capovolto in costruzione (Track.flipFrame), usato da letto, carreggiata e muri
    let bend = null;
    const addQuad = (p1, p2, p3, p4, nx, ny, nz) => {
      const q = bentQuad(bend, p1, p2, p3, p4, nx, ny, nz);
      for (let p of q.tri) {
        bedVertices.push(p.x, p.y, p.z);
        bedNormals.push(...q.n);
      }
    };

    for (let s of miteredSegs) {
      bend = Track.flipFrame(s);
      if (s.type === 'seesaw' || s.rails) {
        // Il ponte basculante mobile e i binari vengono generati separatamente
        continue;
      }

      if (s.type === 'stairs') {
        // Costruzione reale a 3D delle Scale a gradini discendenti
        const steps = s.steps || 5;
        for (let k = 0; k < steps; k++) {
          const t0 = k / steps;
          const t1 = (k + 1) / steps;
          const zk = s.z1 + (s.z2 - s.z1) * (k / steps);
          const znext = s.z1 + (s.z2 - s.z1) * ((k + 1) / steps);

          const L0 = { x: s.startL.x + (s.endL.x - s.startL.x) * t0, y: s.startL.y + (s.endL.y - s.startL.y) * t0 };
          const R0 = { x: s.startR.x + (s.endR.x - s.startR.x) * t0, y: s.startR.y + (s.endR.y - s.startR.y) * t0 };
          const L1 = { x: s.startL.x + (s.endL.x - s.startL.x) * t1, y: s.startL.y + (s.endL.y - s.startL.y) * t1 };
          const R1 = { x: s.startR.x + (s.endR.x - s.startR.x) * t1, y: s.startR.y + (s.endR.y - s.startR.y) * t1 };

          const pTread1 = { x: L0.x, y: zk, z: L0.y };
          const pTread2 = { x: R0.x, y: zk, z: R0.y };
          const pTread3 = { x: R1.x, y: zk, z: R1.y };
          const pTread4 = { x: L1.x, y: zk, z: L1.y };

          const pBot1 = { x: L0.x, y: zk - TRACK_THICKNESS, z: L0.y };
          const pBot2 = { x: R0.x, y: zk - TRACK_THICKNESS, z: R0.y };
          const pBot3 = { x: R1.x, y: znext - TRACK_THICKNESS, z: R1.y };
          const pBot4 = { x: L1.x, y: znext - TRACK_THICKNESS, z: L1.y };

          // Pedata orizzontale del gradino
          addQuad(pTread1, pTread2, pTread3, pTread4, 0, 1, 0);

          // Alzata verticale (riser)
          const pRiser1 = { x: L1.x, y: zk, z: L1.y };
          const pRiser2 = { x: R1.x, y: zk, z: R1.y };
          const pRiser3 = { x: R1.x, y: znext, z: R1.y };
          const pRiser4 = { x: L1.x, y: znext, z: L1.y };
          addQuad(pRiser1, pRiser2, pRiser3, pRiser4, s.ux, 0, s.uy);

          // Faccia inferiore
          addQuad(pBot1, pBot4, pBot3, pBot2, 0, -1, 0);

          // Costole laterali
          addQuad(pTread1, pTread4, pBot4, pBot1, s.nx, 0, s.ny);
          addQuad(pTread2, pBot2, pBot3, pTread3, -s.nx, 0, -s.ny);
        }
        continue;
      }

      // Segmento standard o rampa inclinata continua
      const topSL = { x: s.startL.x, y: s.z1, z: s.startL.y };
      const topSR = { x: s.startR.x, y: s.z1, z: s.startR.y };
      const topER = { x: s.endR.x, y: s.z2, z: s.endR.y };
      const topEL = { x: s.endL.x, y: s.z2, z: s.endL.y };

      const botSL = { x: s.startL.x, y: s.z1 - TRACK_THICKNESS, z: s.startL.y };
      const botSR = { x: s.startR.x, y: s.z1 - TRACK_THICKNESS, z: s.startR.y };
      const botER = { x: s.endR.x, y: s.z2 - TRACK_THICKNESS, z: s.endR.y };
      const botEL = { x: s.endL.x, y: s.z2 - TRACK_THICKNESS, z: s.endL.y };

      // Faccia superiore (piano d'appoggio della pista)
      addQuad(topSL, topSR, topER, topEL, 0, 1, 0);

      // Faccia inferiore (basamento)
      addQuad(botSL, botEL, botER, botSR, 0, -1, 0);

      // Costola laterale sinistra
      addQuad(topSL, topEL, botEL, botSL, s.nx, 0, s.ny);

      // Costola laterale destra
      addQuad(topSR, botSR, botER, topER, -s.nx, 0, -s.ny);
    }

    bedGeo.setAttribute('position', new THREE.Float32BufferAttribute(bedVertices, 3));
    bedGeo.setAttribute('normal', new THREE.Float32BufferAttribute(bedNormals, 3));
    const bedMesh = new THREE.Mesh(this.track(bedGeo), bedMat);
    bedMesh.castShadow = true;
    bedMesh.receiveShadow = true;
    group.add(bedMesh);

    // Piattaforme di partenza e arrivo cilindriche raccordate con altezza 3D corretta
    const startZ = track.startPad.z || 0;
    const startGeo = this.track(new THREE.CylinderGeometry(track.startPad.radius + bedExtra, track.startPad.radius + bedExtra, TRACK_THICKNESS, 48));
    const startMesh = new THREE.Mesh(startGeo, bedMat);
    startMesh.position.set(track.startPad.x, startZ - TRACK_THICKNESS / 2, track.startPad.y);
    startMesh.castShadow = true;
    startMesh.receiveShadow = true;
    group.add(startMesh);

    const finishZ = track.finishPad.z || 0;
    const finishGeo = this.track(new THREE.CylinderGeometry(track.finishPad.radius + bedExtra, track.finishPad.radius + bedExtra, TRACK_THICKNESS, 48));
    const finishMesh = new THREE.Mesh(finishGeo, bedMat);
    finishMesh.position.set(track.finishPad.x, finishZ - TRACK_THICKNESS / 2, track.finishPad.y);
    finishMesh.castShadow = true;
    finishMesh.receiveShadow = true;
    group.add(finishMesh);

    // 2. SUPERFICIE SUPERIORE (TEXTURE 2D AD ALTA DEFINIZIONE)
    // La stessa texture dello schema piano (carreggiata, mezzeria, START, tappe, turbo) viene
    // "incollata" su ogni pezzo 3D alla sua quota: pavimento identico in tutti gli schemi.
    const bounds = track.getBounds(40);
    const texCanvas = document.createElement('canvas');
    texCanvas.width = Math.ceil(bounds.width * SURFACE_TEXTURE_SCALE);
    texCanvas.height = Math.ceil(bounds.height * SURFACE_TEXTURE_SCALE);
    const tctx = texCanvas.getContext('2d');
    tctx.scale(SURFACE_TEXTURE_SCALE, SURFACE_TEXTURE_SCALE);
    tctx.translate(-bounds.minX, -bounds.minY);
    track.drawSurface(tctx);
    const surfaceTex = this.track(new THREE.CanvasTexture(texCanvas));
    surfaceTex.encoding = THREE.sRGBEncoding;
    surfaceTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const roadMat = this.track(new THREE.MeshStandardMaterial({
      map: surfaceTex, roughness: 0.85, metalness: 0.0
    }));
    const uvOf = (x, y) => [(x - bounds.minX) / bounds.width, 1 - (y - bounds.minY) / bounds.height];

    const roadVerts = [];
    const roadNorms = [];
    const roadUvs = [];
    const ROAD_LIFT = 0.35; // appena sopra il letto: niente z-fighting
    // Quadrilatero orizzontale di carreggiata: corners = punti 2D {x, y}, quote z per ciascun vertice
    const pushRoadQuad = (corners, zs) => {
      const p = corners.map((c, k) => ({ x: c.x, y: zs[k] + ROAD_LIFT, z: c.y }));
      const q = bentQuad(bend, p[0], p[1], p[2], p[3], 0, 1, 0);
      for (let v of q.tri) {
        roadVerts.push(v.x, v.y, v.z);
        roadNorms.push(...q.n);
        roadUvs.push(...uvOf(v.x, v.z));
      }
    };
    const lerp2 = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

    for (let seg of miteredSegs) {
      bend = Track.flipFrame(seg);
      if (seg.type === 'seesaw' || seg.rails) continue;
      if (seg.type === 'stairs') {
        // Una pedata per gradino, alla quota del gradino
        const steps = seg.steps || 5;
        for (let k = 0; k < steps; k++) {
          const t0 = k / steps, t1 = (k + 1) / steps;
          const zk = seg.z1 + (seg.z2 - seg.z1) * t0;
          pushRoadQuad([lerp2(seg.startL, seg.endL, t0), lerp2(seg.startR, seg.endR, t0),
            lerp2(seg.startR, seg.endR, t1), lerp2(seg.startL, seg.endL, t1)], [zk, zk, zk, zk]);
        }
        continue;
      }
      pushRoadQuad([seg.startL, seg.startR, seg.endR, seg.endL], [seg.z1, seg.z1, seg.z2, seg.z2]);
    }

    const roadGeo = new THREE.BufferGeometry();
    roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadVerts, 3));
    roadGeo.setAttribute('normal', new THREE.Float32BufferAttribute(roadNorms, 3));
    roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roadUvs, 2));
    const roadMesh = new THREE.Mesh(this.track(roadGeo), roadMat);
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    // Dischi di partenza, arrivo e nodi con la stessa texture
    for (let disc of [track.startPad, track.finishPad, ...track.nodes]) {
      const discGeo = this.track(new THREE.CircleGeometry(disc.radius, 48));
      const pos = discGeo.attributes.position;
      const uv = discGeo.attributes.uv;
      for (let k = 0; k < pos.count; k++) {
        // Dopo la rotazione di -90 gradi su X la y locale diventa -z del mondo (= -y della pista)
        uv.setXY(k, ...uvOf(disc.x + pos.getX(k), disc.y - pos.getY(k)));
      }
      const discMesh = new THREE.Mesh(discGeo, roadMat);
      discMesh.rotation.x = -Math.PI / 2;
      discMesh.position.set(disc.x, (disc.z || 0) + ROAD_LIFT + 0.05, disc.y);
      discMesh.receiveShadow = true;
      group.add(discMesh);
    }

    // 3. BARRIERE A CORDOLO CONTINUE LUNGO I BORDI
    // Creazione muri 3D continui raccordati con colorazione bicolore senza interruzioni
    const wallGeo = new THREE.BufferGeometry();
    const wallVerts = [];
    const wallNorms = [];
    const wallCols = [];

    const curb1 = this.toColor(s.curbColor1);
    const curb2 = this.toColor(s.curbColor2);

    const addWallPrism = (pStart, pEnd, pWallStart, pWallEnd, z1, z2, colorA, colorB) => {
      const h = WALL_HEIGHT;

      // Punti interni (sul bordo carreggiata)
      const inS0 = { x: pStart.x, y: z1, z: pStart.y };
      const inS1 = { x: pStart.x, y: z1 + h, z: pStart.y };
      const inE0 = { x: pEnd.x, y: z2, z: pEnd.y };
      const inE1 = { x: pEnd.x, y: z2 + h, z: pEnd.y };

      // Punti esterni (miterati perfettamente all'esterno della pista)
      const outS0 = { x: pWallStart.x, y: z1, z: pWallStart.y };
      const outS1 = { x: pWallStart.x, y: z1 + h, z: pWallStart.y };
      const outE0 = { x: pWallEnd.x, y: z2, z: pWallEnd.y };
      const outE1 = { x: pWallEnd.x, y: z2 + h, z: pWallEnd.y };

      const pushWallQuad = (v1, v2, v3, v4, nx, ny, nz, col) => {
        const q = bentQuad(bend, v1, v2, v3, v4, nx, ny, nz);
        for (let p of q.tri) {
          wallVerts.push(p.x, p.y, p.z);
          wallNorms.push(...q.n);
          wallCols.push(col.r, col.g, col.b);
        }
      };

      // Faccia superiore cordolo
      pushWallQuad(inS1, outS1, outE1, inE1, 0, 1, 0, colorA);

      // Faccia interna (verso la carreggiata)
      const dx = pEnd.x - pStart.x;
      const dy = pEnd.y - pStart.y;
      const l = Math.hypot(dx, dy) || 1;
      const nx = -dy / l;
      const nz = dx / l;
      pushWallQuad(inS0, inS1, inE1, inE0, nx, 0, nz, colorA);

      // Faccia esterna
      pushWallQuad(outS0, outE0, outE1, outS1, -nx, 0, -nz, colorB);

      // Faccia inferiore
      pushWallQuad(inS0, inE0, outE0, outS0, 0, -1, 0, colorB);
    };

    // Sponda di un lato a pezzi da ~10 px: salta i pezzi che cadono su un'altra carreggiata dello
    // stesso piano (imbocco di un ramo laterale) e unisce quelli consecutivi in un solo prisma
    const lerpP = (p, q, f) => ({ x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f });
    const addWallSide = (a, b, c, d, z1, z2, colorA, colorB) => {
      const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 10));
      let runStart = null;
      for (let k = 0; k <= n; k++) {
        if (k < n) {
          const f = (k + 0.5) / n;
          const m = lerpP(lerpP(a, b, f), lerpP(c, d, f), 0.5);
          if (!track.coversPoint(m.x, m.y, z1 + (z2 - z1) * f)) {
            if (runStart === null) runStart = k;
            continue;
          }
        }
        if (runStart === null) continue;
        const f0 = runStart / n, f1 = k / n;
        addWallPrism(lerpP(a, b, f0), lerpP(a, b, f1), lerpP(c, d, f0), lerpP(c, d, f1),
          z1 + (z2 - z1) * f0, z1 + (z2 - z1) * f1, colorA, colorB);
        runStart = null;
      }
    };

    miteredSegs.forEach((seg, idx) => {
      bend = Track.flipFrame(seg);
      if (seg.type === 'seesaw') return; // I muri del seesaw sono integrati nel ponte mobile

      const colA = idx % 2 === 0 ? curb1 : curb2;
      const colB = idx % 2 === 0 ? curb2 : curb1;

      // Pareti sinistra e destra (assenti sui lati aperti: travi sospese)
      if (!seg.openL) addWallSide(seg.startL, seg.endL, seg.wallStartL, seg.wallEndL, seg.z1, seg.z2, colA, colB);
      if (!seg.openR) addWallSide(seg.startR, seg.endR, seg.wallStartR, seg.wallEndR, seg.z1, seg.z2, colB, colA);
    });

    wallGeo.setAttribute('position', new THREE.Float32BufferAttribute(wallVerts, 3));
    wallGeo.setAttribute('normal', new THREE.Float32BufferAttribute(wallNorms, 3));
    wallGeo.setAttribute('color', new THREE.Float32BufferAttribute(wallCols, 3));

    const wallMaterial = this.track(new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.42,
      metalness: 0.12
    }));
    const wallsMesh = new THREE.Mesh(this.track(wallGeo), wallMaterial);
    wallsMesh.castShadow = true;
    wallsMesh.receiveShadow = true;
    group.add(wallsMesh);

    // Ponte basculante dinamico (See-Saw)
    const seesawSeg = miteredSegs.find(s => s.type === 'seesaw');
    if (seesawSeg) {
      const s = seesawSeg;
      const seesawGroup = new THREE.Group();
      const midX = (s.p1.x + s.p2.x) / 2;
      const midY = (s.p1.y + s.p2.y) / 2;
      const midZ = (s.z1 + s.z2) / 2;
      seesawGroup.position.set(midX, midZ, midY);

      const dx = s.p2.x - s.p1.x;
      const dy = s.p2.y - s.p1.y;
      const yaw = Math.atan2(dy, dx);
      seesawGroup.rotation.y = -yaw;

      const plankLen = s.len - 8;
      const plankW = s.width - 4;
      const plankGeo = this.track(new THREE.BoxGeometry(plankLen, 8, plankW));
      const plankMat = this.track(new THREE.MeshStandardMaterial({ color: 0xffa801, roughness: 0.35, metalness: 0.2 }));
      const plankMesh = new THREE.Mesh(plankGeo, plankMat);
      plankMesh.castShadow = true;
      plankMesh.receiveShadow = true;
      seesawGroup.add(plankMesh);

      // Spondine laterali del ponte basculante
      const sideWallMat = this.track(new THREE.MeshStandardMaterial({ color: 0xff3f34, roughness: 0.3 }));
      for (let side of [-1, 1]) {
        const sideGeo = this.track(new THREE.BoxGeometry(plankLen, WALL_HEIGHT, 6));
        const sideMesh = new THREE.Mesh(sideGeo, sideWallMat);
        sideMesh.position.set(0, WALL_HEIGHT / 2, side * (plankW / 2 + 3));
        sideMesh.castShadow = true;
        seesawGroup.add(sideMesh);
      }

      // Fulcro centrale
      const fulcrumGeo = this.track(new THREE.CylinderGeometry(10, 10, plankW + 16, 24));
      const fulcrumMat = this.track(new THREE.MeshStandardMaterial({ color: 0x575fcf, metalness: 0.8, roughness: 0.2 }));
      const fulcrumMesh = new THREE.Mesh(fulcrumGeo, fulcrumMat);
      fulcrumMesh.rotation.x = Math.PI / 2;
      fulcrumMesh.position.set(0, -6, 0);
      seesawGroup.add(fulcrumMesh);

      group.add(seesawGroup);
      this.seesaw = {
        group: seesawGroup,
        seg: s,
        tilt: 0.08,
        targetTilt: 0.08,
        lastSoundTime: 0
      };
    }

    // Elementi visivi 3D per Rampa di Salto e Atterraggio
    const jumpSeg = miteredSegs.find(s => s.type === 'jump');
    if (jumpSeg) {
      const lipGeo = this.track(new THREE.BoxGeometry(jumpSeg.width, 4, 12));
      const lipMat = this.track(new THREE.MeshBasicMaterial({ color: 0x00f2fe }));
      const lipMesh = new THREE.Mesh(lipGeo, lipMat);
      lipMesh.position.set(jumpSeg.p2.x, jumpSeg.z2 + 2, jumpSeg.p2.y);
      group.add(lipMesh);
    }

    const landSeg = miteredSegs.find(s => s.type === 'landing');
    if (landSeg) {
      // Pedana a filo della pista (sporge di 0.5): la biglia non ci affonda dentro
      const padGeo = this.track(new THREE.BoxGeometry(40, 6, landSeg.width * 1.15));
      const padMat = this.track(new THREE.MeshStandardMaterial({
        color: 0x2ed573,
        roughness: 0.2,
        emissive: 0x1e824c,
        emissiveIntensity: 0.35
      }));
      const padMesh = new THREE.Mesh(padGeo, padMat);
      padMesh.position.set(landSeg.p1.x, landSeg.z1 - 2.5, landSeg.p1.y);
      padMesh.rotation.y = -Math.atan2(landSeg.uy, landSeg.ux);
      group.add(padMesh);
    }

    // Giro sul bordo: testata arrotondata (mezzo cilindro) tra la faccia sopra e quella sotto
    miteredSegs.forEach((seg, idx) => {
      const next = miteredSegs[idx + 1];
      if (!seg.wrap || !next) return;
      const zTop = Math.max(seg.z2, next.z1), zLow = Math.min(seg.z2, next.z1);
      // Superficie della faccia sotto = quota specchiata attorno all'asse della biglia
      const underSurface = zLow + 2 * FLIP_AXIS;
      const capR = (zTop - underSurface) / 2;
      // Cilindro intero con asse trasversale: la meta' interna resta nascosta nella lastra
      const capGeo = this.track(new THREE.CylinderGeometry(capR, capR, seg.width + bedExtra * 2, 24));
      const cap = new THREE.Mesh(capGeo, bedMat);
      cap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(seg.nx, 0, seg.ny));
      cap.position.set(seg.p2.x, (zTop + underSurface) / 2, seg.p2.y);
      cap.castShadow = true;
      group.add(cap);
    });

    // 4. ANELLO PULSANTE DEL TRAGUARDO
    const ringGeo = this.track(new THREE.RingGeometry(track.finishPad.radius - 4, track.finishPad.radius + 2, 64));
    const ringMat = this.track(new THREE.MeshBasicMaterial({ color: 0xf1c40f, transparent: true, depthWrite: false }));
    this.finishRing = new THREE.Mesh(ringGeo, ringMat);
    this.finishRing.rotation.x = -Math.PI / 2;
    this.finishRing.position.set(track.finishPad.x, finishZ + 0.7, track.finishPad.y);
    group.add(this.finishRing);

    // 5. CHECKPOINT 3D (TAPPE NUMERATE)
    if (track.checkpoints && track.checkpoints.length > 0) {
      const cpRingGeo = this.track(new THREE.RingGeometry(18, 22, 32));
      for (let cp of track.checkpoints) {
        const cpZ = track.getTrackElevation(cp.x, cp.y);
        const cpMat = this.track(new THREE.MeshBasicMaterial({
          color: 0xffd32a,
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide
        }));
        const cpMesh = new THREE.Mesh(cpRingGeo, cpMat);
        cpMesh.rotation.x = -Math.PI / 2;
        cpMesh.position.set(cp.x, cpZ + 0.8, cp.y);
        group.add(cpMesh);
        this.checkpointMeshes.push({ cp, mesh: cpMesh, mat: cpMat });
      }
    }

    // Pedane Turbo 3D
    if (track.speedPads && track.speedPads.length > 0) {
      for (let pad of track.speedPads) {
        const padZ = track.getTrackElevation(pad.x, pad.y);
        const pGeo = this.track(new THREE.PlaneGeometry(36, 26));
        const pMat = this.track(new THREE.MeshBasicMaterial({
          color: 0x00d2ff,
          transparent: true,
          opacity: 0.85,
          side: THREE.DoubleSide
        }));
        const pMesh = new THREE.Mesh(pGeo, pMat);
        pMesh.rotation.x = -Math.PI / 2;
        const angle = Math.atan2(pad.dirY || 0, pad.dirX || 1);
        pMesh.rotation.z = -angle;
        pMesh.position.set(pad.x, padZ + 0.45, pad.y);
        group.add(pMesh);
      }
    }

    // Interruttori (pulsante a terra) e cancelli (sbarra di traverso alla pista), stesso colore per id
    this.switchMeshes = [];
    this.gateMeshes = [];
    const switchGeo = this.track(new THREE.CylinderGeometry(20, 22, 6, 32));
    for (let sw of track.switches) {
      const mat = this.track(new THREE.MeshStandardMaterial({
        color: this.toColor(Track.gateColor(sw.id)), emissive: this.toColor(Track.gateColor(sw.id)), emissiveIntensity: 0.6
      }));
      const mesh = new THREE.Mesh(switchGeo, mat);
      mesh.position.set(sw.x, sw.z + 3, sw.y);
      group.add(mesh);
      this.switchMeshes.push({ sw, mesh, mat });
    }
    for (let gate of track.gates) {
      const mat = this.track(new THREE.MeshStandardMaterial({
        color: this.toColor(Track.gateColor(gate.id)), emissive: this.toColor(Track.gateColor(gate.id)),
        emissiveIntensity: 0.45, transparent: true, opacity: 0.92
      }));
      const mesh = new THREE.Mesh(this.track(new THREE.BoxGeometry(gate.half * 2, GATE_HEIGHT, 12)), mat);
      mesh.rotation.y = -Math.atan2(gate.ny, gate.nx);
      mesh.position.set(gate.cx, gate.z + GATE_HEIGHT / 2, gate.cy);
      mesh.castShadow = true;
      group.add(mesh);
      this.gateMeshes.push({ gate, mesh, lift: 0 });
    }

    // Portali: anello verticale che ruota (entrata blu) e disco a terra (uscita arancio)
    this.portalMeshes = [];
    const portalRingGeo = this.track(new THREE.TorusGeometry(26, 5, 12, 40));
    const portalDiscGeo = this.track(new THREE.CircleGeometry(24, 32));
    const inColor = this.toColor(PORTAL_COLORS.in);
    const portalRingMat = this.track(new THREE.MeshStandardMaterial({ color: inColor, emissive: inColor, emissiveIntensity: 0.8 }));
    this.portalDiscMat = this.track(new THREE.MeshBasicMaterial({
      color: this.toColor(PORTAL_COLORS.out), transparent: true, opacity: 0.8, side: THREE.DoubleSide
    }));
    for (let portal of track.portals) {
      const ring = new THREE.Mesh(portalRingGeo, portalRingMat);
      ring.position.set(portal.from.x, portal.z + 31, portal.from.y);
      group.add(ring);
      const disc = new THREE.Mesh(portalDiscGeo, this.portalDiscMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(portal.to.x, track.getTrackElevation(portal.to.x, portal.to.y) + 0.6, portal.to.y);
      group.add(disc);
      this.portalMeshes.push(ring);
    }

    // Nastri: frecce che scorrono nel verso della spinta (la texture sotto ha solo le nervature)
    this.beltArrows = [];
    const arrowShape = new THREE.Shape();
    arrowShape.moveTo(-8, -14);
    arrowShape.lineTo(10, 0);
    arrowShape.lineTo(-8, 14);
    const arrowGeo = this.track(new THREE.ShapeGeometry(arrowShape));
    const arrowMat = this.track(new THREE.MeshBasicMaterial({ color: 0xffd32a, side: THREE.DoubleSide }));
    for (let belt of track.conveyors) {
      for (let offset = 0; offset < belt.len; offset += BELT_ARROW_GAP) {
        const mesh = new THREE.Mesh(arrowGeo, arrowMat);
        mesh.rotation.x = -Math.PI / 2;
        mesh.rotation.z = -Math.atan2(belt.uy, belt.ux);
        group.add(mesh);
        this.beltArrows.push({ belt, mesh, offset });
      }
    }

    // Respingenti: gambo scuro e cappello rosa luminoso (ognuno col suo materiale, per il lampo)
    this.bumperMeshes = [];
    const stemGeo = this.track(new THREE.CylinderGeometry(BUMPER_RADIUS * 0.7, BUMPER_RADIUS, 18, 24));
    const capGeo = this.track(new THREE.SphereGeometry(BUMPER_RADIUS, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2));
    const stemMat = this.track(new THREE.MeshStandardMaterial({ color: 0x2f3542, metalness: 0.5, roughness: 0.4 }));
    const bumperColor = this.toColor(TRICK_COLORS.bumper);
    for (let bumper of track.bumpers) {
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.set(bumper.x, bumper.z + 9, bumper.y);
      stem.castShadow = true;
      group.add(stem);
      const mat = this.track(new THREE.MeshStandardMaterial({ color: bumperColor, emissive: bumperColor, emissiveIntensity: 0.4 }));
      const cap = new THREE.Mesh(capGeo, mat);
      cap.position.set(bumper.x, bumper.z + 18, bumper.y);
      cap.castShadow = true;
      group.add(cap);
      this.bumperMeshes.push({ bumper, cap, mat });
    }

    // Calamite: ferro di cavallo rosso con le punte argentate, sospeso sopra il centro; gira piano
    this.magnetMeshes = [];
    const horseshoeGeo = this.track(new THREE.TorusGeometry(16, 6, 10, 24, Math.PI));
    const tipGeo = this.track(new THREE.CylinderGeometry(6, 6, 10, 12));
    const magnetMat = this.track(new THREE.MeshStandardMaterial({ color: this.toColor(TRICK_COLORS.magnet), metalness: 0.3, roughness: 0.4 }));
    const tipMat = this.track(new THREE.MeshStandardMaterial({ color: 0xdfe4ea, metalness: 0.9, roughness: 0.2 }));
    for (let magnet of track.magnets) {
      const holder = new THREE.Group();
      holder.add(new THREE.Mesh(horseshoeGeo, magnetMat));
      for (const side of [-16, 16]) {
        const tip = new THREE.Mesh(tipGeo, tipMat);
        tip.position.set(side, -5, 0);
        holder.add(tip);
      }
      holder.position.set(magnet.x, magnet.z + 34, magnet.y);
      group.add(holder);
      this.magnetMeshes.push(holder);
    }

    // Blocchi girevoli: disco verde con la sponda tutto attorno tranne l'apertura e una freccia verso di lei.
    // Il gruppo gira con pv.angle (apertura costruita verso +x della pista, rotation.y = -angle).
    this.pivotMeshes = [];
    const pivotColor = this.toColor(PIVOT_COLOR);
    const pivotFloorMat = this.track(new THREE.MeshStandardMaterial({ color: pivotColor, roughness: 0.6, transparent: true, opacity: 0.55 }));
    const pivotWallMat = this.track(new THREE.MeshStandardMaterial({ color: pivotColor, emissive: pivotColor, emissiveIntensity: 0.25, side: THREE.DoubleSide }));
    // Coppe ribaltabili: stesso disco ma gialle e con la sponda piu' alta
    const cupColor = this.toColor(CUP_COLOR);
    const cupFloorMat = this.track(new THREE.MeshStandardMaterial({ color: cupColor, roughness: 0.6, transparent: true, opacity: 0.55 }));
    const cupWallMat = this.track(new THREE.MeshStandardMaterial({ color: cupColor, emissive: cupColor, emissiveIntensity: 0.25, side: THREE.DoubleSide }));
    for (let pv of track.pivots) {
      const holder = new THREE.Group();
      const wallH = pv.cup ? 26 : 16;
      const floor = new THREE.Mesh(this.track(new THREE.CircleGeometry(pv.radius - 4, 40)), pv.cup ? cupFloorMat : pivotFloorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.9;
      holder.add(floor);
      const gap = Math.asin(Math.min(1, PIVOT_GAP / pv.radius));
      const wall = new THREE.Mesh(this.track(new THREE.CylinderGeometry(pv.radius + 3, pv.radius + 3, wallH, 48, 1, true, Math.PI / 2 + gap, Math.PI * 2 - gap * 2)), pv.cup ? cupWallMat : pivotWallMat);
      wall.position.y = wallH / 2;
      wall.castShadow = true;
      holder.add(wall);
      const arrow = new THREE.Mesh(arrowGeo, pv.cup ? cupWallMat : pivotWallMat);
      arrow.rotation.x = -Math.PI / 2;
      arrow.scale.set(1.6, 1.6, 1);
      arrow.position.set(18, 1.2, 0);
      holder.add(arrow);
      holder.position.set(pv.x, pv.z, pv.y);
      group.add(holder);
      this.pivotMeshes.push({ pv, holder });
    }

    // Buchi nel pavimento: disco scuro con un anello di bordo
    const holeMat = this.track(new THREE.MeshBasicMaterial({ color: 0x05060a }));
    const holeRimMat = this.track(new THREE.MeshStandardMaterial({ color: 0xff6b6b, emissive: 0xff6b6b, emissiveIntensity: 0.3 }));
    for (const h of track.holes) {
      const disc = new THREE.Mesh(this.track(new THREE.CircleGeometry(h.r, 32)), holeMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.set(h.x, h.z + 1, h.y);
      group.add(disc);
      const rim = new THREE.Mesh(this.track(new THREE.RingGeometry(h.r, h.r + 3, 32)), holeRimMat);
      rim.rotation.x = -Math.PI / 2;
      rim.position.set(h.x, h.z + 1.1, h.y);
      group.add(rim);
    }

    // Doppio binario: due tubi ai lati della carreggiata (la biglia vi appoggia sopra) e una traversina ogni 40 px
    const railMat = this.track(new THREE.MeshStandardMaterial({ color: this.toColor(RAIL_COLOR), metalness: 0.7, roughness: 0.3 }));
    const sleeperMat = this.track(new THREE.MeshStandardMaterial({ color: 0x6d4c41, roughness: 0.9 }));
    const railGeo = this.track(new THREE.CylinderGeometry(3, 3, 1, 8));
    const sleeperGeo = this.track(new THREE.BoxGeometry(1, 3, 6));
    const yAxis = new THREE.Vector3(0, 1, 0);
    for (const seg of miteredSegs) {
      if (!seg.rails) continue;
      const off = seg.width / 2 - 4;
      const dir = new THREE.Vector3(seg.p2.x - seg.p1.x, seg.z2 - seg.z1, seg.p2.y - seg.p1.y);
      const length = dir.length();
      dir.normalize();
      for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(railGeo, railMat);
        rail.scale.y = length + 2;
        rail.quaternion.setFromUnitVectors(yAxis, dir);
        rail.position.set((seg.p1.x + seg.p2.x) / 2 + seg.nx * off * side, (seg.z1 + seg.z2) / 2 - 3, (seg.p1.y + seg.p2.y) / 2 + seg.ny * off * side);
        group.add(rail);
      }
      for (let d = 20; d < seg.len; d += 40) {
        const f = d / seg.len;
        const sleeper = new THREE.Mesh(sleeperGeo, sleeperMat);
        sleeper.scale.x = seg.width;
        sleeper.rotation.y = Math.atan2(-seg.ux, -seg.uy); // lato lungo di traverso alla pista
        sleeper.position.set(seg.p1.x + (seg.p2.x - seg.p1.x) * f, seg.z1 + (seg.z2 - seg.z1) * f - 7, seg.p1.y + (seg.p2.y - seg.p1.y) * f);
        group.add(sleeper);
      }
    }

    // Tubi chiusi: mezzo cilindro trasparente sopra la carreggiata
    const tubeMat = this.track(new THREE.MeshStandardMaterial({ color: 0x9b59b6, roughness: 0.2, side: THREE.DoubleSide, transparent: true, opacity: 0.35, depthWrite: false }));
    const tubeBasis = new THREE.Matrix4();
    for (const seg of miteredSegs) {
      if (!seg.tube) continue;
      const along = new THREE.Vector3(seg.p2.x - seg.p1.x, seg.z2 - seg.z1, seg.p2.y - seg.p1.y);
      const length = along.length();
      along.normalize();
      const side = new THREE.Vector3(seg.nx, 0, seg.ny);
      const up = new THREE.Vector3().crossVectors(side, along);
      if (up.y < 0) { side.negate(); up.negate(); }
      const tube = new THREE.Mesh(this.track(new THREE.CylinderGeometry(seg.width / 2 + 4, seg.width / 2 + 4, length + 1, 20, 1, true, -Math.PI / 2, Math.PI)), tubeMat);
      tube.quaternion.setFromRotationMatrix(tubeBasis.makeBasis(side, along, up));
      tube.position.set((seg.p1.x + seg.p2.x) / 2, (seg.z1 + seg.z2) / 2, (seg.p1.y + seg.p2.y) / 2);
      group.add(tube);
    }

    // Giri della morte: anello verticale largo quanto la carreggiata, piantato sul tratto e orientato col suo verso
    const loopColor = this.toColor(LOOP_COLOR);
    const loopMat = this.track(new THREE.MeshStandardMaterial({ color: loopColor, emissive: loopColor, emissiveIntensity: 0.15, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
    for (const lp of track.loops) {
      const ring = new THREE.Mesh(this.track(new THREE.CylinderGeometry(lp.r, lp.r, lp.width, 48, 1, true)), loopMat);
      ring.rotation.x = Math.PI / 2; // asse del cilindro di traverso alla pista
      const holder = new THREE.Group();
      holder.add(ring);
      holder.rotation.y = Math.atan2(-lp.uy, lp.ux);
      holder.position.set(lp.x, lp.z + lp.r, lp.y);
      group.add(holder);
    }

    // Colonne al centro delle eliche
    const columnMat = this.track(new THREE.MeshStandardMaterial({ color: 0xa4b0be, roughness: 0.5, metalness: 0.2 }));
    for (const c of track.columns) {
      const height = c.top + 120; // dal fondale (y -120) alla cima
      const column = new THREE.Mesh(this.track(new THREE.CylinderGeometry(c.r, c.r, height, 32)), columnMat);
      column.position.set(c.x, c.top - height / 2, c.y);
      column.castShadow = true;
      group.add(column);
    }

    // Ascensori (pistone a tempo / gondola a peso): piattaforma con sponda su un pistone; y aggiornata ogni frame
    this.liftMeshes = [];
    for (const lf of track.lifts) {
      const color = this.toColor(LIFT_COLORS[lf.mode]);
      const mat = this.track(new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.2, roughness: 0.5 }));
      const holder = new THREE.Group();
      const deck = new THREE.Mesh(this.track(new THREE.CylinderGeometry(lf.radius, lf.radius, 6, 40)), mat);
      deck.position.y = -3;
      deck.receiveShadow = true;
      holder.add(deck);
      const rim = new THREE.Mesh(this.track(new THREE.TorusGeometry(lf.radius, 2.5, 8, 40)), mat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 2;
      holder.add(rim);
      const piston = new THREE.Mesh(this.track(new THREE.CylinderGeometry(10, 10, 600, 12)), mat);
      piston.position.y = -306;
      holder.add(piston);
      holder.position.set(lf.x, lf.z, lf.y);
      group.add(holder);
      this.liftMeshes.push({ lf, holder });
    }

    // 6. FONDALE: PIANO D'OMBRA E GRIGLIA DI PROFONDITA'
    const groundMat = this.track(new THREE.MeshStandardMaterial({
      color: this.toColor(s.bg).clone().offsetHSL(0, 0, 0.035), roughness: 1
    }));
    const ground = new THREE.Mesh(this.track(new THREE.PlaneGeometry(9000, 9000)), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(bounds.minX + bounds.width / 2, -120, bounds.minY + bounds.height / 2);
    ground.receiveShadow = true;
    group.add(ground);

    const grid = new THREE.GridHelper(9000, 90, this.toColor(s.gridColor), this.toColor(s.gridColor));
    grid.position.copy(ground.position);
    grid.position.y += 0.5;
    grid.material.transparent = true;
    grid.material.opacity = 0.35;
    this.track(grid.material);
    this.track(grid.geometry);
    group.add(grid);

    this.worldRoot.add(group);
    this.camInitialized = false;
    // Compila ora anche gli shader degli oggetti nascosti (anelli, fantasmi): niente scatti a meta' corsa
    this.renderer.compile(this.scene, this.camera);
  }

  disposeLevel() {
    if (this.levelGroup) {
      this.worldRoot.remove(this.levelGroup);
      this.levelGroup = null;
    }
    // Rilascio rimandato a dopo il primo frame del livello nuovo: finche' i vecchi materiali
    // esistono three.js tiene vivi i loro shader e i nuovi li riusano senza ricompilarli
    this.staleDisposables.push(...this.levelDisposables);
    this.levelDisposables = [];
    this.finishRing = null;
    this.checkpointMeshes = [];
    this.switchMeshes = [];
    this.gateMeshes = [];
    this.portalMeshes = [];
    this.beltArrows = [];
    this.bumperMeshes = [];
    this.magnetMeshes = [];
    this.pivotMeshes = [];
    this.liftMeshes = [];
    this.seesaw = null;
    this.trackRef = null;
  }

  // ---------- Gestione Biglie e Skin ----------

  createMarbleTexture(marble) {
    const tex = this.canvasTexture(256, 128, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, marble.baseColor);
      grad.addColorStop(0.5, marble.secondaryColor);
      grad.addColorStop(1, marble.baseColor);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
  
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.strokeStyle = marble.swirlColor;
        ctx.globalAlpha = 0.55 - i * 0.12;
        ctx.lineWidth = 10 - i * 2.5;
        ctx.beginPath();
        for (let x = -20; x <= w + 20; x += 4) {
          const y = h / 2 + Math.sin((x / w) * Math.PI * 2 * (1 + i) + i * 1.7) * (h * 0.28) + (i - 1) * 18;
          if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
    tex.wrapS = THREE.RepeatWrapping;
    return tex;
  }

  // Materiale della skin scelta per la biglia del giocatore
  playerMaterial(tex) {
    if (this.selectedSkin === 'chrome') {
      // Biglia d'acciaio cromata a specchio
      return new THREE.MeshStandardMaterial({ color: 0xe0e6ed, metalness: 0.98, roughness: 0.06, envMapIntensity: 2.8 });
    }
    if (this.selectedSkin === 'ruby') {
      // Biglia Rubino Fiammeggiante
      return new THREE.MeshPhysicalMaterial({ color: 0xff1744, roughness: 0.08, metalness: 0.05, clearcoat: 1.0, emissive: 0x330005, envMapIntensity: 1.8 });
    }
    if (this.selectedSkin === 'neon') {
      // Biglia Cyber Elettrica
      return new THREE.MeshPhysicalMaterial({ color: 0x00f2fe, roughness: 0.06, metalness: 0.12, clearcoat: 1.0, emissive: 0x003344, envMapIntensity: 2.2 });
    }
    // Biglia Classica di Vetro con vortice
    return new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.12, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.4, emissive: 0x000000 });
  }

  updateMarbleSkin(marble, entry) {
    if (marble instanceof EnemyMarble) return;
    if (entry.car) entry.body.material.color.setHex(this.carPaintColor()); // vernice condivisa con l'alettone
    else {
      entry.body.material.dispose();
      entry.body.material = this.playerMaterial(entry.tex);
    }
    this.playerLight.color.setHex(SKIN_LIGHT_COLORS[this.selectedSkin] ?? SKIN_LIGHT_COLORS.glass);
  }

  // Texture disegnata su canvas (w x h) da draw(ctx, w, h)
  canvasTexture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // Adesivi della macchinina: parabrezza scuro, griglia sul muso, doppia striscia col numero sui fianchi.
  // Disegnati una volta e condivisi da tutte le macchinine (non vengono liberati col modello)
  carDecals() {
    if (this._carDecals) return this._carDecals;
    const eyes = this.canvasTexture(512, 256, (ctx, w, h) => {
      // Vetro fume' con un riflesso diagonale e montante centrale
      const glass = ctx.createLinearGradient(0, 0, 0, h);
      glass.addColorStop(0, '#2b3a4a');
      glass.addColorStop(1, '#0d141c');
      ctx.fillStyle = glass;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.beginPath();
      ctx.moveTo(w * 0.12, h); ctx.lineTo(w * 0.32, 0); ctx.lineTo(w * 0.42, 0); ctx.lineTo(w * 0.22, h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1c1c1c';
      ctx.fillRect(w / 2 - 6, 0, 12, h);
      ctx.strokeStyle = '#1c1c1c';
      ctx.lineWidth = 10;
      ctx.strokeRect(0, 0, w, h);
    });
    const mouth = this.canvasTexture(256, 128, (ctx, w, h) => {
      // Griglia del radiatore: barre orizzontali scure
      ctx.fillStyle = '#1a1d21';
      for (let i = 0; i < 4; i++) ctx.fillRect(28, 22 + i * 24, w - 56, 12);
    });
    // Doppia striscia verso il muso con il numero: a sinistra (left) la striscia va specchiata, il numero no
    const bolt = left => this.canvasTexture(512, 160, (ctx, w, h) => {
      ctx.save();
      if (left) { ctx.translate(w, 0); ctx.scale(-1, 1); }
      ctx.fillStyle = '#f5f5f5';
      ctx.fillRect(10, h * 0.22, w - 20, h * 0.14);
      ctx.fillRect(10, h * 0.64, w - 20, h * 0.14);
      ctx.restore();
      ctx.fillStyle = '#f5f5f5';
      ctx.beginPath(); ctx.arc(w * 0.5, h * 0.5, h * 0.42, 0, Math.PI * 2); ctx.fill();
      ctx.font = '900 104px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1c1c1c';
      ctx.fillText('7', w * 0.5, h * 0.54);
    });
    this._carDecals = { eyes, mouth, boltRight: bolt(false), boltLeft: bolt(true) };
    return this._carDecals;
  }

  // Vernice della macchinina: colore della skin scelta (con l'acciaio, rosso da corsa)
  carPaintColor() {
    return CAR_PAINT[this.selectedSkin] ?? CAR_PAINT.chrome;
  }

  // Macchinina (stock car arrotondata) nello spazio della biglia
  // (centro a quota r, ruote sulla pista); muso verso -Z locale. body = carrozzeria (skin e lampo quando colpita)
  createCarMesh(r) {
    const group = new THREE.Group();
    const add = (geo, mat, x, y, z, parent = group) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      parent.add(m);
      return m;
    };
    const wid = r * 1.45, wheelR = r * 0.36, bev = r * 0.1;
    const skin = r * 0.02; // stacco di vetri e adesivi dalla carrozzeria
    const floor = -r + wheelR * 0.9; // fondo della scocca
    const paint = new THREE.MeshPhysicalMaterial({ color: this.carPaintColor(), metalness: 0.3, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });

    // Fiancata (lungo z, in multipli di r): muso basso, cofano, parabrezza, tetto, lunotto, coda
    const profile = [[-1.2, 0.05], [-1.24, 0.3], [-1.1, 0.42], [-0.35, 0.55], [0, 0.86], [0.45, 0.86],
      [0.85, 0.6], [1.18, 0.55], [1.2, 0.1]];
    const shape = new THREE.Shape(profile.map(([u, v]) => new THREE.Vector2(u * r, v * r)));
    const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: wid - 2 * bev, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 4 });
    bodyGeo.translate(0, 0, -(wid - 2 * bev) / 2);
    bodyGeo.rotateY(-Math.PI / 2); // profilo lungo z, estrusione lungo x
    const body = add(bodyGeo, paint, 0, floor, 0);

    // Finestrini laterali scuri (dentro il profilo dell'abitacolo) appena fuori dalle fiancate
    const glass = new THREE.MeshStandardMaterial({ color: 0x0b1626, metalness: 0.6, roughness: 0.15, side: THREE.DoubleSide });
    const win = [[-0.28, 0.6], [-0.02, 0.82], [0.42, 0.82], [0.76, 0.6]];
    const winGeo = new THREE.ShapeGeometry(new THREE.Shape(win.map(([u, v]) => new THREE.Vector2(u * r, v * r))));
    winGeo.rotateY(-Math.PI / 2);
    for (const sx of [-1, 1]) add(winGeo, glass, sx * (wid / 2 + skin), floor, 0).castShadow = false;

    // Lunotto (tra [0.45, 0.86] e [0.85, 0.6]), inclinato verso dietro
    const rearSlope = Math.atan2(0.4, 0.26);
    const rearGeo = new THREE.PlaneGeometry(wid * 0.72, r * Math.hypot(0.4, 0.26) * 0.8);
    rearGeo.rotateX(-rearSlope);
    add(rearGeo, glass, 0, floor + r * 0.73 + Math.sin(rearSlope) * (bev + skin), r * 0.65 + Math.cos(rearSlope) * (bev + skin)).castShadow = false;

    const decals = this.carDecals();
    const decal = map => new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -2 });
    // Occhi sul parabrezza (tra [-0.35, 0.55] e [0, 0.86]), inclinati come il vetro
    const slope = Math.atan2(0.35, 0.31);
    const eyesGeo = new THREE.PlaneGeometry(wid * 0.8, r * Math.hypot(0.35, 0.31));
    eyesGeo.rotateY(Math.PI);
    eyesGeo.rotateX(slope);
    const out = bev + skin;
    add(eyesGeo, decal(decals.eyes), 0, floor + r * 0.705 + Math.sin(slope) * out, -r * 0.175 - Math.cos(slope) * out).castShadow = false;
    // Sorriso sulla griglia
    const mouthGeo = new THREE.PlaneGeometry(wid * 0.72, r * 0.3);
    mouthGeo.rotateY(Math.PI);
    add(mouthGeo, decal(decals.mouth), 0, floor + r * 0.2, -r * 1.24 - bev - skin).castShadow = false;
    // Saetta col numero sulle fiancate
    for (const sx of [-1, 1]) {
      const boltGeo = new THREE.PlaneGeometry(r * 1.9, r * 0.6);
      boltGeo.rotateY(sx * Math.PI / 2);
      add(boltGeo, decal(sx > 0 ? decals.boltRight : decals.boltLeft), sx * (wid / 2 + skin), floor + r * 0.3, r * 0.05).castShadow = false;
    }

    // Alettone posteriore su due supporti, fari e luci posteriori
    add(new THREE.BoxGeometry(wid * 1.02, r * 0.06, r * 0.32), paint, 0, floor + r * 0.82, r * 1.08);
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(r * 0.06, r * 0.26, r * 0.12), paint, sx * wid * 0.32, floor + r * 0.66, r * 1.08);
    const lamp = new THREE.MeshStandardMaterial({ color: 0xfff6c0, emissive: 0xfff2a0, emissiveIntensity: 1.2 });
    for (const sx of [-1, 1]) add(new THREE.SphereGeometry(r * 0.09, 12, 8), lamp, sx * wid * 0.34, floor + r * 0.4, -r * 1.12 - bev);
    const tail = new THREE.MeshStandardMaterial({ color: 0x7a0008, emissive: 0xff1a1a, emissiveIntensity: 0.6 });
    for (const sx of [-1, 1]) add(new THREE.BoxGeometry(wid * 0.22, r * 0.1, r * 0.04), tail, sx * wid * 0.3, floor + r * 0.42, r * 1.2 + bev);

    // Ruote con cerchio rosso: le anteriori sterzano (front)
    const tyre = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.85 });
    const rim = new THREE.MeshStandardMaterial({ color: 0xc0121c, metalness: 0.7, roughness: 0.3 });
    const wheelGeo = new THREE.CylinderGeometry(wheelR, wheelR, r * 0.32, 16);
    wheelGeo.rotateZ(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(wheelR * 0.55, wheelR * 0.55, r * 0.34, 12);
    rimGeo.rotateZ(Math.PI / 2);
    const front = [];
    for (const sz of [-1, 1]) {
      for (const sx of [-1, 1]) {
        const w = new THREE.Group();
        w.position.set(sx * wid * 0.5, -r + wheelR, sz * r * 0.8);
        group.add(w);
        add(wheelGeo, tyre, 0, 0, 0, w);
        add(rimGeo, rim, 0, 0, 0, w);
        if (sz < 0) front.push(w);
      }
    }
    return { group, body, front };
  }

  createMarbleEntry(marble) {
    const tex = this.createMarbleTexture(marble);
    const isEnemy = marble instanceof EnemyMarble;

    if (!isEnemy && this.vehicle === 'car') {
      const car = this.createCarMesh(marble.radius);
      this.marbleGroup.add(car.group);
      return { mesh: car.group, body: car.body, car, ring: null, tex, prevX: marble.x, prevY: marble.y };
    }

    let mat;
    if (!isEnemy) {
      mat = this.playerMaterial(tex);
    } else {
      mat = new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.12,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.3,
        emissive: 0x000000
      });
    }

    const mesh = new THREE.Mesh(new THREE.SphereGeometry(marble.radius, 48, 32), mat);
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    this.marbleGroup.add(mesh);

    let ring = null;
    if (isEnemy) {
      ring = new THREE.Mesh(
        new THREE.RingGeometry(0.9, 1, 48),
        new THREE.MeshBasicMaterial({ color: 0xff4757, transparent: true, depthWrite: false, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      this.marbleGroup.add(ring);
    }
    return { mesh, body: mesh, ring, tex, prevX: marble.x, prevY: marble.y };
  }

  disposeMarbleEntry(entry) {
    // Come per il livello: rilascio dopo il prossimo frame, cosi' gli shader restano in cache
    const stale = this.staleDisposables;
    this.marbleGroup.remove(entry.mesh);
    entry.mesh.traverse(o => { if (o.isMesh) stale.push(o.geometry, o.material); });
    stale.push(entry.tex);
    if (entry.ring) {
      this.marbleGroup.remove(entry.ring);
      stale.push(entry.ring.geometry, entry.ring.material);
    }
    if (entry.ghost) {
      this.marbleGroup.remove(entry.ghost);
      stale.push(entry.ghost.material);
    }
  }

  setMarbles(marbles) {
    const wanted = new Set(marbles);
    for (let [marble, entry] of this.marbleEntries) {
      if (!wanted.has(marble)) {
        this.disposeMarbleEntry(entry);
        this.marbleEntries.delete(marble);
      }
    }
    for (let marble of marbles) {
      if (!this.marbleEntries.has(marble)) {
        this.marbleEntries.set(marble, this.createMarbleEntry(marble));
      } else {
        const entry = this.marbleEntries.get(marble);
        entry.prevX = marble.x;
        entry.prevY = marble.y;
      }
    }
  }

  syncMarble(marble, entry, time) {
    const { mesh, ring } = entry;
    const r = marble.radius * marble.fallScale;
    mesh.visible = r > 0.3;
    if (!mesh.visible) return;

    const dx = marble.x - entry.prevX;
    const dz = marble.y - entry.prevY;
    const dist = Math.hypot(dx, dz);
    if (dist > 0.0001 && !entry.car) {
      this._rollAxis.set(dz, 0, -dx).normalize();
      this._rollQuat.setFromAxisAngle(this._rollAxis, dist / marble.radius);
      mesh.quaternion.premultiply(this._rollQuat);
    }
    entry.prevX = marble.x;
    entry.prevY = marble.y;

    // Quota 3D: la calcola il gioco (marble.z, sul piano giusto agli incroci e durante il salto)
    const elev = (marble.z || 0) + (marble.isAirborne ? 0 : this.seesawLift(marble));

    // Sui tratti capovolti la biglia segue la stessa rotazione della pista (sul twist gira con lei)
    // marble.surface: calcolato dal gioco una volta per frame (null in volo)
    const surf = marble.isAirborne ? null : marble.surface;
    const fr = surf && surf.seg ? Track.flipFrame(surf.seg) : null;
    // Durante il giro sul bordo la quota del centro la calcola il gioco (marble.wrap.h)
    const pos = marble.wrap ? { x: marble.x, y: marble.y, h: marble.wrap.h }
      : fr ? Track.bendPoint(fr, marble.x, marble.y, elev + r) : { x: marble.x, y: marble.y, h: elev + r };
    entry.flipped = marble.wrap ? Track.isUpsideDown(marble.wrap.flip) : !!fr && Track.isUpsideDown(surf.flip);
    if (entry.car) this.orientCar(marble, entry, fr, surf, pos.h, dist);
    mesh.position.set(pos.x, pos.h, pos.y);
    mesh.scale.setScalar(marble.fallScale);

    // Flash bianco quando colpita
    const flash = marble.isHit ? Math.min(1, marble.hitTimer * 2) * 0.8 : 0;
    entry.body.material.emissive?.setScalar?.(flash);

    if (ring) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 5);
      const radius = marble.radius + 6 + pulse * 4;
      ring.position.set(marble.x, elev + 0.8, marble.y);
      ring.scale.setScalar(radius);
      ring.material.opacity = 0.25 + pulse * 0.4;
      ring.visible = mesh.visible && !entry.flipped;
    }
  }

  // Macchinina: muso lungo lo yaw della guida, beccheggio dalla pendenza percorsa,
  // "su" ruotato con la pista sui tratti capovolti e sul twist; ruote anteriori sterzate
  orientCar(marble, entry, fr, surf, h, dist) {
    if (dist > 0.5) entry.slope = (h - (entry.prevH ?? h)) / dist;
    entry.prevH = h;
    const up = this._carUp, fwd = this._carFwd, w = marble.wrap;
    if (w && w.loop) {
      // Giro della morte: dentro il cerchio, "su" verso il centro
      const { ux, uy } = w.loop, c = Math.cos(w.phi), sn = Math.sin(w.phi);
      fwd.set(ux * c, sn, uy * c);
      up.set(-ux * sn, c, -uy * sn);
    } else if (w) {
      // Giro sul bordo: fuori dal mezzo cerchio attorno alla testata (sg = verso del giro, sopra → sotto o viceversa)
      const sg = Math.sign(w.z1 - w.z2) || 1, c = Math.cos(w.phi), sn = Math.sin(w.phi);
      fwd.set(w.out.x * c, -sg * sn, w.out.y * c);
      up.set(w.out.x * sn, sg * c, w.out.y * sn);
    } else {
      if (fr) {
        const n = Track.bendPoint(fr, 0, 0, 1, true, marble);
        up.set(n.x, n.h, n.y).normalize();
      } else up.set(0, 1, 0);
      const b = ViewFrame.basis(this.targetSphereYaw);
      const slope = Math.max(-1.5, Math.min(1.5, entry.slope || 0));
      fwd.set(b.fx, slope * Math.sign(up.y || 1), b.fy);
    }
    fwd.normalize();
    const right = this._carRight.crossVectors(fwd, up).normalize();
    up.crossVectors(right, fwd);
    this._carBasis.makeBasis(right, up, fwd.negate());
    entry.mesh.quaternion.setFromRotationMatrix(this._carBasis);
    for (const w of entry.car.front) w.rotation.y = -(marble.carSteer || 0) * 0.45;
  }

  // Sul ponte basculante la biglia appoggia sull'asse inclinata (spessore 8, perno al centro)
  seesawLift(marble) {
    if (!this.seesaw) return 0;
    const s = this.seesaw.seg;
    const { t, lateral } = this.seesawLocal(marble);
    if (t < 0 || t > 1 || lateral > s.width / 2) return 0;
    const tilt = this.seesaw.tilt;
    return (t - 0.5) * s.len * Math.sin(tilt) + 4 * Math.cos(tilt);
  }

  // Posizione della biglia rispetto all'asse basculante: t lungo l'asse (0..1) e distanza laterale
  seesawLocal(marble) {
    const s = this.seesaw.seg;
    const dx = marble.x - s.p1.x, dy = marble.y - s.p1.y;
    return { t: (dx * s.ux + dy * s.uy) / s.len, lateral: Math.abs(dx * s.nx + dy * s.ny) };
  }

  // Centro della biglia a schermo (posizione dell'ultimo frame disegnato), null se non c'e'
  marbleCenter(marble) {
    const entry = this.marbleEntries.get(marble);
    return entry ? entry.mesh.position : null;
  }

  // Fantasma del record: biglia bianca semitrasparente nella posizione registrata {x, h, y} (null = nascosto)
  syncReplayGhost(pos, radius) {
    if (!this.replayGhost) {
      this.replayGhost = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({
        color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false
      }));
      this.marbleGroup.add(this.replayGhost);
    }
    this.replayGhost.visible = !!pos;
    if (!pos) return;
    this.replayGhost.position.set(pos.x, pos.h, pos.y);
    this.replayGhost.scale.setScalar(radius);
  }

  // Biglia del giocatore vista in trasparenza quando passa sotto un altro tratto di pista
  syncPlayerGhost(player, track) {
    const entry = this.marbleEntries.get(player);
    if (!entry) return;
    if (!entry.ghost) {
      entry.ghost = new THREE.Mesh(entry.body.geometry, new THREE.MeshBasicMaterial({
        color: this.toColor(player.baseColor), transparent: true, opacity: 0.45, depthTest: false, depthWrite: false
      }));
      entry.ghost.renderOrder = 999;
      this.marbleGroup.add(entry.ghost);
    }
    const hidden = entry.mesh.visible && !player.isAirborne && !entry.flipped && track.hasDeckAbove(player.x, player.y, player.z || 0);
    entry.ghost.visible = hidden;
    if (hidden) {
      entry.ghost.position.copy(entry.mesh.position);
      entry.ghost.scale.copy(entry.mesh.scale);
      if (entry.car) {
        // Carrozzeria della macchinina: spostata e girata come il suo modello
        entry.ghost.quaternion.copy(entry.mesh.quaternion);
        entry.ghost.position.add(this._carRight.copy(entry.body.position).multiply(entry.mesh.scale).applyQuaternion(entry.mesh.quaternion));
      }
    }
  }

  // ---------- Particelle ----------

  syncParticles(particleSystem) {
    const list = particleSystem.particles;
    let n = 0;
    let ringIdx = 0;
    const col = new THREE.Color();

    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      if (p.delay && p.delay > 0) continue;
      const alpha = Math.max(0, Math.min(1, p.alpha));

      if (p.type === 'shockwave' || p.type === 'fallRing') {
        if (ringIdx >= RING_POOL_SIZE) continue;
        const ring = this.ringPool[ringIdx++];
        ring.visible = true;
        ring.position.set(p.x, 1.2, p.y);
        ring.scale.setScalar(Math.max(0.1, p.radius));
        ring.material.color.copy(this.toColor(p.color || 'rgba(255, 71, 87, 0.7)'));
        ring.material.opacity = alpha;
        continue;
      }

      if (n >= MAX_POINT_PARTICLES) break;
      col.copy(this.toColor(p.color)).multiplyScalar(alpha);
      const base = n * 3;
      this.pointPositions[base] = p.x;
      this.pointPositions[base + 1] = p.type === 'confetti' ? 40 + (p.life / p.maxLife) * 60 : 3;
      this.pointPositions[base + 2] = p.y;
      this.pointColors[base] = col.r;
      this.pointColors[base + 1] = col.g;
      this.pointColors[base + 2] = col.b;
      n++;
    }

    for (let i = ringIdx; i < RING_POOL_SIZE; i++) this.ringPool[i].visible = false;

    const geo = this.points.geometry;
    geo.setDrawRange(0, n);
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  }

  // ---------- Aggiornamento Telecamera & Inclinazione ----------

  updateCamera(cam, dt, player) {
    let focusX = cam.x;
    let focusY = 0;
    let focusZ = cam.y;

    const playerEntry = player ? this.marbleEntries.get(player) : null;
    if (playerEntry && playerEntry.mesh) {
      playerEntry.mesh.getWorldPosition(this._playerWorldPos);
      focusX = this._playerWorldPos.x;
      focusY = this._playerWorldPos.y;
      focusZ = this._playerWorldPos.z;
    }

    // Yaw della vista: la telecamera orbita attorno alla biglia (il mondo resta fermo)
    this.sphereYaw += (this.targetSphereYaw - this.sphereYaw) * Math.min(1, dt * 7.0);
    const b = ViewFrame.basis(this.sphereYaw);
    // Roll attorno alla direzione di marcia: bank in curva + mezzo giro sui tratti capovolti
    const flipRoll = Math.PI * (cam.flip || 0) * (cam.rollSide || 1);
    const roll = flipRoll + (this.mode === '3D' ? cam.bankAngle || 0 : 0);
    // Pista (x, y) → mondo (x, z): forward/right orizzontali, up ruotato dal roll
    const upX = b.rx * Math.sin(roll), upY = Math.cos(roll), upZ = b.ry * Math.sin(roll);

    const view = this.getView();
    // Le visuali a ridosso della macchinina avvicinano il piano di taglio per non tagliare l'alettone
    const near = view.near || 10;
    if (this.camera.near !== near) {
      this.camera.near = near;
      this.camera.updateProjectionMatrix();
    }
    const targetPos = this.mode === '3D'
      ? this._camTargetPos.set(focusX + upX * view.up - b.fx * view.back, focusY + upY * view.up, focusZ + upZ * view.up - b.fy * view.back)
      : this._camTargetPos.set(focusX + upX * 860 - b.fx, focusY + upY * 860, focusZ + upZ * 860 - b.fy);
    const targetLook = this.mode === '3D'
      ? this._camTargetLook.set(focusX + b.fx * view.ahead, focusY, focusZ + b.fy * view.ahead)
      : this._camTargetLook.set(focusX, focusY, focusZ);

    if (!this.camInitialized) {
      this.camPos.copy(targetPos);
      this.camLook.copy(targetLook);
      this.camInitialized = true;
    } else {
      const k = Math.min(1, dt * (view.follow || 5));
      this.camPos.lerp(targetPos, k);
      this.camLook.lerp(targetLook, k);
    }

    const shakeX = (Math.random() - 0.5) * cam.shake;
    const shakeZ = (Math.random() - 0.5) * cam.shake;
    this.camera.position.set(this.camPos.x + shakeX, this.camPos.y, this.camPos.z + shakeZ);

    if (this.mode === '3D') {
      this.camera.up.set(upX, upY, upZ);
    } else {
      this.camera.up.set(b.fx, 0, b.fy);
    }
    this.camera.lookAt(this.camLook);

    // Movimento dolce del sole per ombre definite
    this.sun.target.position.set(focusX, focusY, focusZ);
    this.sun.position.copy(this.sun.target.position).add(this.sunOffset);

    this.spherePitch += (this.targetSpherePitch - this.spherePitch) * Math.min(1, dt * 7.0);

    if (this.worldRoot) {
      this.worldRoot.rotation.order = 'YXZ';
      this.worldRoot.rotation.x = this.spherePitch;
      this.worldRoot.rotation.z = 0;
    }
  }

  // ---------- Frame ----------

  render({ camera, player, particles, time, dt, track, replay }) {
    this.updateCamera(camera, dt, player);

    const tr = track || this.trackRef;

    for (let [marble, entry] of this.marbleEntries) {
      this.syncMarble(marble, entry, time);
    }
    if (player && tr) this.syncPlayerGhost(player, tr);
    if (player) this.syncReplayGhost(replay, player.radius);

    // Aggiornamento dinamico ponte basculante (See-Saw)
    if (this.seesaw && player) {
      const { t, lateral } = this.seesawLocal(player);
      if (lateral < this.seesaw.seg.width / 2 + 10 && t >= -0.05 && t <= 1.05) {
        const prevTarget = this.seesaw.targetTilt;
        this.seesaw.targetTilt = t < 0.5 ? 0.08 : -0.08;
        if (Math.sign(this.seesaw.targetTilt) !== Math.sign(prevTarget) && Math.abs(this.seesaw.tilt) > 0.04) {
          if (time - this.seesaw.lastSoundTime > 0.6) {
            window.audioManager?.playSeeSaw?.();
            this.seesaw.lastSoundTime = time;
          }
        }
      }
      this.seesaw.tilt += (this.seesaw.targetTilt - this.seesaw.tilt) * Math.min(1, dt * 9);
      this.seesaw.group.rotation.z = this.seesaw.tilt;
    }

    const playerEntry = this.marbleEntries.get(player);
    if (playerEntry && playerEntry.mesh) {
      // Luce dal lato aperto: sopra la biglia, sotto quando corre capovolta (non dentro la soletta)
      const lightSide = playerEntry.flipped ? -1 : 1;
      this.playerLight.position.set(this._playerWorldPos.x, this._playerWorldPos.y + lightSide * player.radius * 2.2, this._playerWorldPos.z);
      // Spenta via intensita', non visible: cambiare il numero di luci ricompila tutti gli shader
      this.playerLight.intensity = playerEntry.mesh.visible ? PLAYER_LIGHT_INTENSITY : 0;
    }

    if (this.finishRing) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 4);
      this.finishRing.scale.setScalar(1 + pulse * 0.12);
      this.finishRing.material.opacity = 0.35 + pulse * 0.55;
    }

    // Animazione checkpoint 3D
    for (let cMesh of this.checkpointMeshes) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 3 + cMesh.cp.id);
      cMesh.mesh.scale.setScalar(1 + pulse * 0.08);
    }

    // Cancelli: scendono sotto la pista quando aperti, risalgono quando si richiudono
    for (let g of this.gateMeshes) {
      g.lift += ((g.gate.open ? 1 : 0) - g.lift) * Math.min(1, dt * 6);
      const h = Math.max(0.02, 1 - g.lift);
      g.mesh.scale.y = h;
      g.mesh.position.y = g.gate.z + (GATE_HEIGHT * h) / 2;
      g.mesh.visible = g.lift < 0.97;
    }
    // Interruttori: premuti = abbassati e spenti; da premere = pulsano
    const switchPulse = 0.5 + 0.5 * Math.sin(time * 5);
    for (let s of this.switchMeshes) {
      s.mesh.scale.y = s.sw.pressed ? 0.3 : 1;
      s.mat.emissiveIntensity = s.sw.pressed ? 0.05 : 0.35 + switchPulse * 0.6;
    }
    // Portali: l'anello d'entrata gira, il disco d'uscita pulsa
    for (let ring of this.portalMeshes) ring.rotation.y = time * 2.2;
    if (this.portalDiscMat) this.portalDiscMat.opacity = 0.45 + switchPulse * 0.45;
    // Nastri: le frecce avanzano lungo la striscia e ricominciano dall'inizio
    for (let a of this.beltArrows) {
      const b = a.belt;
      const s = (a.offset + time * b.push * 0.25) % b.len;
      a.mesh.position.set(b.x1 + b.ux * s, b.z + 0.7, b.y1 + b.uy * s);
    }
    // Respingenti: lampo e rigonfiamento quando colpiti, poi si spengono piano
    for (let m of this.bumperMeshes) {
      m.bumper.flash = Math.max(0, m.bumper.flash - dt * 4);
      m.mat.emissiveIntensity = 0.4 + m.bumper.flash * 1.6;
      m.cap.scale.setScalar(1 + m.bumper.flash * 0.25);
    }
    for (let holder of this.magnetMeshes) holder.rotation.y = time * 0.8;
    for (let { pv, holder } of this.pivotMeshes) holder.rotation.y = -pv.angle;
    for (const { lf, holder } of this.liftMeshes) holder.position.y = lf.z;

    this.syncParticles(particles);
    this.renderer.render(this.scene, this.camera);
    this.adaptResolution(dt);

    for (let r of this.staleDisposables) r.dispose();
    this.staleDisposables.length = 0;
  }
}

if (typeof window !== 'undefined') {
  window.Renderer3D = Renderer3D;
}
if (typeof module !== 'undefined') {
  module.exports = Renderer3D;
}
