// Merate Christmas Race (folder merate-cup): one stretch of street in the centre of Merate.
// The buildings are drawn by code in js/facades.js, traced from our own photos.
// Axes at the start line: the car drives towards -z, the right side of the street is +x.
// From there the street follows the real middle line of the road (see STREET_LINE).
import * as THREE from '../vendor/three.module.js';
import { BUILDING_HEIGHT, END, LEFT, RIGHT, drawBuilding, fillerBuilding } from './facades.js';
import { createDuel, readLink, passReplyToWaitingTab, listenForReply } from './duel.js';
import { drawQr } from './qr.js';
import { t, applyTexts, onLangChange, toggleLang } from './i18n.js';
import { createSound } from './sound.js';

const sound = createSound();

const HALF_STREET = 3;        // metres from the middle of the road to each wall
const SETBACK = 7;            // how far back the little square goes
const RUN_IN = 10;            // generic street before the start line
const RUN_OUT = 14;           // generic street after the finish line
const CAR_HALF_WIDTH = 0.62;
const CAR_SCALE = 0.78;       // the car is a bit smaller than real, so the narrow street feels roomier
const MAX_SPEED = 22;         // m/s, about 80 km/h
const ACCEL = 5;              // m/s², about 4.4 s from standstill to top speed
const BRAKE = 14;
const DRAG = 2.5;
const TURN_RATE = 1.5;      // rad/s at full lock
// Phones and tablets (touch screens) have less power and memory than a computer.
const PHONE = matchMedia('(pointer: coarse)').matches;

const renderer = new THREE.WebGLRenderer({ antialias: true });
// A phone draws at most 1.5 pixels per screen dot: on a 6-inch screen the difference from 2-3
// cannot be seen, and it is about half the pixels to draw each frame.
renderer.setPixelRatio(Math.min(window.devicePixelRatio, PHONE ? 1.5 : 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#9fd3f2');
scene.fog = new THREE.Fog('#d6e6ee', 40, 140);
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 400);
scene.add(new THREE.HemisphereLight('#d8ecff', '#6a5a50', 0.55));
// Afternoon sun from the front left: the left-hand houses shade half of the street, the right ones are in full sun.
const SUN_OFFSET = new THREE.Vector3(-6, 18, -14);
const sun = new THREE.DirectionalLight('#ffe2b8', 5.5);
sun.castShadow = true;
sun.shadow.mapSize.set(PHONE ? 1024 : 2048, PHONE ? 1024 : 2048);
// Drawing the shadows means drawing the whole street a second time. A phone redraws them every
// other frame: the houses do not move, so nothing changes to the eye, and it is half that work.
renderer.shadowMap.autoUpdate = !PHONE;
let shadowTurn = 0;
Object.assign(sun.shadow.camera, { left: -28, right: 28, top: 28, bottom: -28, near: 1, far: 90 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);

// Soft reflections of the sky, so that paint and glass shine a little.
scene.environment = (() => {
  const room = new THREE.Scene();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 24, 12), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying float h; void main() { h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying float h; void main() { vec3 sky = mix(vec3(0.75, 0.85, 0.95), vec3(0.35, 0.6, 0.9), max(h, 0.0)); gl_FragColor = vec4(h < 0.0 ? vec3(0.42, 0.38, 0.35) : sky, 1.0); }',
  }));
  room.add(dome);
  return new THREE.PMREMGenerator(renderer).fromScene(room, 0.02).texture;
})();

// Everything that changes between the sunny afternoon and the Christmas evening.
const evening = { on: false, halos: [], star: null, sky: null };
const lampSpots = [];                     // distances of light strings and trees: the street lamps follow the car among them
const hemi = scene.children.find((child) => child.isHemisphereLight);

// Matt material that takes light and shadow: plaster, stone, asphalt.
function lit(options) {
  return new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0, ...options });
}

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

function canvasTexture(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'), width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

// Road like the real one: red-brown porphyry cubes at the sides, two pale granite tracks
// for the wheels and a band of round river pebbles between them.
function roadTexture() {
  const metre = 128;
  const width = HALF_STREET * 2 * metre;
  const trackCentre = 0.85;
  const trackWidth = 0.55;
  return canvasTexture(width, 4 * metre, (ctx, w, h) => {
    ctx.fillStyle = '#4f4340';
    ctx.fillRect(0, 0, w, h);
    const cube = 16;
    const porphyry = ['#8a6258', '#7b5a55', '#94706a', '#6f5a5c', '#85685c'];
    for (let y = 0; y < h; y += cube) {
      for (let x = (y / cube) % 2 ? -cube / 2 : 0; x < w; x += cube) {
        ctx.fillStyle = porphyry[Math.floor(Math.random() * porphyry.length)];
        ctx.beginPath();
        ctx.roundRect(x + 1.5, y + 1.5, cube - 3, cube - 3, 3);
        ctx.fill();
      }
    }
    const inner = (trackCentre - trackWidth / 2) * metre;
    ctx.fillStyle = '#5a534c';
    ctx.fillRect(w / 2 - inner, 0, inner * 2, h);
    const pebbles = ['#a39a8c', '#8f877b', '#b3aa9a', '#7f786e'];
    for (let i = 0; i < 1500; i++) {
      ctx.fillStyle = pebbles[i % pebbles.length];
      ctx.beginPath();
      ctx.ellipse(w / 2 - inner + 6 + Math.random() * (inner * 2 - 12), Math.random() * h, 5.5, 4, Math.random() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const side of [-1, 1]) {
      const x = w / 2 + side * trackCentre * metre - trackWidth * metre / 2;
      ctx.fillStyle = '#cfd0cc';
      ctx.fillRect(x, 0, trackWidth * metre, h);
      ctx.strokeStyle = '#85857f';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, -5, trackWidth * metre, h + 10);
      for (let y = 0; y < h; y += metre * 1.33) ctx.strokeRect(x, y, trackWidth * metre, metre * 1.33);
    }
  });
}

// The cubes stand out: the dark joints between them sink into the road and catch the light.
function cobbles() {
  const map = roadTexture();
  return lit({ map, bumpMap: map, bumpScale: 3, roughness: 0.8 });
}

// Darker band where the road meets a wall: the corner gets less light than the open street.
function wallShadow() {
  const map = canvasTexture(64, 4, (ctx, w, h) => {
    const fade = ctx.createLinearGradient(0, 0, w, 0);
    fade.addColorStop(0, 'rgba(20,14,10,0.55)');
    fade.addColorStop(1, 'rgba(20,14,10,0)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, h);
  });
  return new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
}

// Asphalt of the second street, with the red cycle lane on the left.
function asphaltTexture() {
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5f5e63';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {                       // fine grit of the stones in the asphalt
      const light = Math.random();
      ctx.fillStyle = light < 0.5 ? `rgba(255,255,255,${0.04 + light * 0.1})` : `rgba(0,0,0,${0.05 + (light - 0.5) * 0.15})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    for (const x of [0.42, 0.78]) {                         // darker bands polished by the tyres
      ctx.fillStyle = 'rgba(30,28,32,0.12)';
      ctx.fillRect(w * x, 0, w * 0.1, h);
    }
    ctx.strokeStyle = 'rgba(25,25,28,0.5)';                 // an old repaired crack
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.55, 0);
    for (let y = 0; y <= h; y += 32) ctx.lineTo(w * 0.55 + (Math.random() - 0.5) * 24, y);
    ctx.stroke();
    ctx.fillStyle = '#b4483e';
    ctx.fillRect(0, 0, w * 0.2, h);
    for (let i = 0; i < 1500; i++) {                        // the red paint is worn too
      ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`;
      ctx.fillRect(Math.random() * w * 0.2, Math.random() * h, 2, 2);
    }
    ctx.fillStyle = '#efefe9';
    ctx.fillRect(w * 0.2, 0, w * 0.02, h);
  });
}

function chequerTexture() {
  return canvasTexture(256, 64, (ctx, w, h) => {
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 8; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#fff' : '#1f2a44';
        ctx.fillRect(x * 32, y * 32, 32, 32);
      }
    }
  });
}

// Red banner across the street. With holly, a garland of spiky leaves and red berries runs along
// its top and bottom edges, with a big sprig at each corner (the start banner).
const BANNER_HOLLY_SPACE = 0.5;   // extra height, in metres, the garland needs above and below
function bannerTexture(text, holly = false) {
  const margin = holly ? 88 : 0;
  return canvasTexture(holly ? 1024 : 512, holly ? 192 + margin * 2 : 96, (ctx, w, h) => {
    const band = h - margin * 2;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#d6322c';
    ctx.fillRect(0, margin, w, band);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = band / 16;
    ctx.strokeRect(band / 16, margin + band / 16, w - band / 8, band - band / 8);
    ctx.fillStyle = '#fff';
    ctx.font = `800 ${Math.round(band * 0.58)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, margin + band / 2 + band / 32, w - band * 0.4);
    if (!holly) return;
    const leaf = (x, y, angle, size, colour) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(-size, 0);
      for (const sign of [-1, 1]) {                         // three spikes on each side
        for (let i = 1; i <= 4; i++) {
          const along = -size + i * size / 2;
          const bulge = Math.sin(i / 4 * Math.PI) * size * 0.42 + size * 0.06;
          if (i < 4) ctx.lineTo(along - size / 4, sign * bulge * 0.6);
          ctx.lineTo(along, sign * (i < 4 ? bulge : 0));
        }
        if (sign < 0) ctx.moveTo(-size, 0);
      }
      ctx.fillStyle = colour;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#123018';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-size * 0.9, 0);
      ctx.lineTo(size * 0.9, 0);
      ctx.strokeStyle = '#8fc48a';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    };
    const berries = (x, y, r) => {
      for (const [dx, dy] of [[0, -0.9], [-0.9, 0.5], [0.9, 0.5]]) {
        ctx.beginPath();
        ctx.arc(x + dx * r, y + dy * r, r, 0, Math.PI * 2);
        ctx.fillStyle = '#d4141c';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#5a0a0a';
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x + dx * r - r * 0.35, y + dy * r - r * 0.35, r * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = '#ff9a9a';
        ctx.fill();
      }
    };
    const greens = ['#2e7d3a', '#256b31', '#3a8f45'];
    for (const y of [margin, h - margin]) {                 // garland along both edges
      for (let x = 30, i = 0; x < w - 20; x += 46, i++) {
        const tilt = (i % 2 ? 0.5 : -0.5) + (y > h / 2 ? Math.PI : 0);
        leaf(x, y + (i % 2 ? 10 : -10), tilt, 34, greens[i % 3]);
        if (i % 3 === 1) berries(x + 18, y, 9);
      }
    }
    for (const [x, y, flip] of [[70, margin, 1], [w - 70, margin, -1], [70, h - margin, 1], [w - 70, h - margin, -1]]) {
      leaf(x - 40 * flip, y - 26, -0.7 * flip, 58, greens[0]);   // big sprig at each corner
      leaf(x + 40 * flip, y - 26, 0.7 * flip + Math.PI, 58, greens[1]);
      leaf(x, y + 30, Math.PI / 2, 52, greens[2]);
      berries(x, y, 15);
    }
  });
}

// Middle line of the real street in metres east / north, in driving order, taken from the
// local street map that sits next to the photos: the pedestrian street, the right turn, the asphalt street.
// The sharp corner between the two streets is rounded to a 9 m radius so that a car can take it.
const STREET_LINE = [
  [15.6, 17.5], [12.4, 18.1], [5.8, 20.0], [-5.8, 23.3], [-16.6, 26.5], [-23.6, 29.2], [-29.9, 32.6],
  [-37.9, 36.3], [-47.6, 41.5], [-89.0, 59.9], [-104.6, 68.5], [-120.1, 76.7],
  [-126.1, 78.9], [-129.3, 80.9], [-131.3, 84.0], [-132.0, 87.7], [-131.1, 91.4],
  [-126.2, 101.2], [-109.6, 140.2], [-92.9, 179.7], [-90.6, 185.0],
];
const CORNER_POINT = [-126.1, 78.9];   // where the right turn begins on the map
const CORNER_AT = 142;                 // metres from the start line to that point, as on the map
const RISE = 2.5;                      // metres the second street climbs (rough figure from the phone heights)

// Smooths the line and stores one point per metre, turned so that the start looks towards -z.
function buildLine() {
  const curve = new THREE.CatmullRomCurve3(STREET_LINE.map(([east, north]) => new THREE.Vector3(east, 0, -north)), false, 'centripetal');
  const count = Math.round(curve.getLength());
  const points = curve.getSpacedPoints(count);
  const corner = new THREE.Vector3(CORNER_POINT[0], 0, -CORNER_POINT[1]);
  let cornerIndex = 1;
  for (let i = 1; i < count; i++) if (points[i].distanceTo(corner) < points[cornerIndex].distanceTo(corner)) cornerIndex = i;
  const start = Math.max(1, cornerIndex - Math.round(CORNER_AT / (curve.getLength() / count)));
  const turn = Math.atan2(points[start + 1].x - points[start - 1].x, -(points[start + 1].z - points[start - 1].z));
  const x = [];
  const z = [];
  for (const point of points) {
    const dx = point.x - points[start].x;
    const dz = point.z - points[start].z;
    x.push(dx * Math.cos(turn) + dz * Math.sin(turn));
    z.push(-dx * Math.sin(turn) + dz * Math.cos(turn));
  }
  const angle = x.map((_, i) => {
    const a = Math.max(0, i - 1);
    const b = Math.min(count, i + 1);
    return Math.atan2(x[b] - x[a], -(z[b] - z[a]));
  });
  return { x, z, angle, start, step: curve.getLength() / count };
}
const line = buildLine();

// Where the middle of the street is after `distance` metres, and which way it points
// (angle 0 = towards -z, growing when the street turns right).
function at(distance) {
  const exact = distance / line.step + line.start;
  const i = Math.max(0, Math.min(line.x.length - 2, Math.floor(exact)));
  const t = exact - i;   // past the ends this leaves 0..1, which carries the last stretch on straight
  return {
    x: line.x[i] + (line.x[i + 1] - line.x[i]) * t,
    z: line.z[i] + (line.z[i + 1] - line.z[i]) * t,
    angle: line.angle[i] + (line.angle[i + 1] - line.angle[i]) * Math.max(0, Math.min(1, t)),
  };
}

// World position of a point `lateral` metres to the right of the middle line.
function place(distance, lateral, y = 0) {
  const middle = at(distance);
  const climb = Math.max(0, Math.min(1, (distance - CORNER_AT - 17) / 60));
  const height = RISE * climb * climb * (3 - 2 * climb);
  return new THREE.Vector3(middle.x + Math.cos(middle.angle) * lateral, y + height, middle.z + Math.sin(middle.angle) * lateral);
}

// Puts an object on the street, turned the way the street points there.
function putOnStreet(mesh, distance, lateral, y) {
  mesh.position.copy(place(distance, lateral, y));
  mesh.rotation.y = -at(distance).angle;
  scene.add(mesh);
  return mesh;
}

// Flat strip of ground that follows the street between two distances and two side offsets.
function addStrip(from, to, lateralFrom, lateralTo, y, material, tile) {
  const positions = [];
  const uvs = [];
  const index = [];
  const count = Math.ceil(to - from);
  for (let i = 0; i <= count; i++) {
    const distance = from + (to - from) * i / count;
    const a = place(distance, lateralFrom, y);
    const b = place(distance, lateralTo, y);
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    uvs.push(0, (distance - from) / tile, 1, (distance - from) / tile);
    if (i < count) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const strip = new THREE.Mesh(geometry, material);
  strip.receiveShadow = true;
  scene.add(strip);
  return strip;
}

// One vertical wall that follows the street. sign = -1 left wall, +1 right wall.
// Materials whose windows and lamps light up at dusk (see setMode).
const glowing = [];
// Roof materials that turn white in the snow (see setMode).
const snowy = [];
// Every facade is painted once behind the loading screen, so nothing is drawn or sent to the
// graphics card during the race (drawing one in the race made phones jerk). Phones keep the
// pictures at 70% size: half the memory, no visible difference on a small screen.
const FACADE_SHRINK = PHONE ? 0.7 : 1;
const facades = [];
const pixel = (r, g, b) => {
  const texture = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
};
const BLANK = pixel(255, 255, 255);
const UNLIT = pixel(0, 0, 0);
// The browser turns the drawing into pixels in the background (createImageBitmap), so the race
// does not freeze for a moment each time a new facade comes into view.
const facadeTexture = (image, anisotropy) => {
  const texture = new THREE.Texture(image);
  Object.assign(texture, { colorSpace: THREE.SRGBColorSpace, anisotropy, flipY: !(image instanceof ImageBitmap), needsUpdate: true });
  return texture;
};
const toBitmap = (canvas) => {
  if (typeof createImageBitmap !== 'function') return Promise.resolve(canvas);
  const options = { imageOrientation: 'flipY' };
  if (FACADE_SHRINK < 1) {
    Object.assign(options, {
      resizeWidth: Math.max(1, Math.round(canvas.width * FACADE_SHRINK)),
      resizeHeight: Math.max(1, Math.round(canvas.height * FACADE_SHRINK)),
      resizeQuality: 'high',
    });
  }
  return createImageBitmap(canvas, options).catch(() => canvas);
};
const freeTexture = (texture) => {
  texture.dispose();
  texture.image?.close?.();
};
function paintFacade(facade) {
  const drawing = drawBuilding(facade.building, facade.side);
  const job = Symbol('paint');
  facade.painted = job;
  Promise.all([toBitmap(drawing), toBitmap(drawing.glow)]).then(([image, glow]) => {
    if (facade.painted !== job) {                  // wiped again before it was ready
      image.close?.();
      glow.close?.();
      return;
    }
    uploads.push({ facade, job, map: facadeTexture(image, 8), glow: facadeTexture(glow, 1) });
  });
}
// Sending a big picture to the graphics card takes a moment: one picture per frame, never two
// at once, and before the facade comes into view, so the race never misses a frame for it.
const uploads = [];
function uploadOneFacade() {
  if (!uploads.length) return;
  // Nearest facade first: the ones at the start are needed before the far end of the route.
  const index = uploads.reduce((best, item, i) => (Math.abs(item.facade.from - state.distance) < Math.abs(uploads[best].facade.from - state.distance) ? i : best), 0);
  const next = uploads[index];
  if (next.facade.painted !== next.job) {          // wiped while waiting
    uploads.splice(index, 1);
    freeTexture(next.map);
    freeTexture(next.glow);
    return;
  }
  if (!next.sent) {
    renderer.initTexture(next.map);
    next.sent = true;
    return;
  }
  renderer.initTexture(next.glow);
  uploads.splice(index, 1);
  Object.assign(next.facade.material, { map: next.map, bumpMap: next.map, emissiveMap: next.glow });
  next.facade.material.color.set('#ffffff');
}
// Starts painting every facade not painted yet (the drawing turns into pixels in the background).
function paintFacades() {
  for (const facade of facades) if (!facade.painted) paintFacade(facade);
}

function addPanel(material, sign, offset, startDistance, length, bottom, height) {
  const positions = [];
  const uvs = [];
  const index = [];
  const count = Math.ceil(length / 2);
  for (let i = 0; i <= count; i++) {
    const low = place(startDistance + length * i / count, sign * offset, bottom);
    positions.push(low.x, low.y, low.z, low.x, low.y + height, low.z);
    const u = sign < 0 ? i / count : 1 - i / count;   // the drawing reads left to right as seen from the road
    uvs.push(u, 0, u, 1);
    if (i < count) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  const wall = new THREE.Mesh(geometry, material);
  wall.castShadow = wall.receiveShadow = true;
  scene.add(wall);
}

function addBuilding(sign, offset, startDistance, building) {
  // The drawing is also used as relief: dark outlines and window glass sink a little into the wall.
  // It starts blank in the wall colour until paintFacades has painted it, behind the loading screen.
  const material = lit({
    map: BLANK, bumpMap: BLANK, bumpScale: 1.6, side: THREE.DoubleSide, alphaTest: 0.5, color: building.wall,
    emissive: new THREE.Color('#ffffff'), emissiveMap: UNLIT, emissiveIntensity: 0,
  });
  glowing.push(material);
  facades.push({ building, side: sign < 0 ? 'left' : 'right', from: startDistance, to: startDistance + building.length, material, painted: false });
  addPanel(material, sign, offset, startDistance, building.length, 0, BUILDING_HEIGHT);
  if (building.top !== undefined) return;   // low wall or open stretch: no roof
  const roofMaterial = lit({ color: building.roof, roughness: 0.8 });
  snowy.push({ material: roofMaterial, colour: building.roof });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, building.length), roofMaterial);
  roof.castShadow = true;
  putOnStreet(roof, startDistance + building.length / 2, sign * (offset + 0.2), BUILDING_HEIGHT + 0.17);
}

// Flat wall across the street direction: closes the sides of the little square.
function addSideWall(sign, distance, colour) {
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(SETBACK, BUILDING_HEIGHT),
    lit({ color: colour, side: THREE.DoubleSide }),
  );
  wall.castShadow = wall.receiveShadow = true;
  putOnStreet(wall, distance, sign * (HALF_STREET + SETBACK / 2), BUILDING_HEIGHT / 2);
}

// Things that stand in the street: planters with small trees, a bench and bins in the squares,
// cast-iron bollards, manhole covers and drain grates on the road.
function addFurniture(finish, squares) {
  const iron = lit({ color: '#2f3a33', roughness: 0.5, metalness: 0.6 });
  const terracotta = lit({ color: '#a4553a' });
  const leaves = lit({ color: '#4f7d3c', roughness: 1 });
  const wood = lit({ color: '#8a5a36', roughness: 0.8 });
  const solid = (geometry, material, distance, lateral, y) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    return putOnStreet(mesh, distance, lateral, y);
  };
  const bollard = new THREE.CylinderGeometry(0.09, 0.12, 0.9, 10);
  const bollardTop = new THREE.SphereGeometry(0.11, 10, 6);
  const planter = new THREE.BoxGeometry(0.9, 0.6, 0.9);
  const bush = new THREE.IcosahedronGeometry(0.75, 1);
  const trunk = new THREE.CylinderGeometry(0.06, 0.08, 1.3, 6);
  for (const square of squares) {
    const back = HALF_STREET + SETBACK - 0.8;
    for (let d = square.from + 1.5; d < square.to - 1; d += 1.6) {
      solid(bollard, iron, d, back + 0.4, 0.45);
      solid(bollardTop, iron, d, back + 0.4, 0.92);
    }
    for (const d of [square.from + 1.6, square.to - 1.6]) {
      solid(planter, terracotta, d, back - 0.6, 0.3);
      solid(trunk, wood, d, back - 0.6, 1.2);
      solid(bush, leaves, d, back - 0.6, 2.1);
    }
    const middle = (square.from + square.to) / 2;
    solid(new THREE.BoxGeometry(0.45, 0.08, 1.8), wood, middle, back - 0.4, 0.45);
    solid(new THREE.BoxGeometry(0.08, 0.45, 1.8), wood, middle, back - 0.15, 0.72);
    for (const end of [-0.75, 0.75]) solid(new THREE.BoxGeometry(0.4, 0.45, 0.08), iron, middle + end, back - 0.4, 0.22);
    solid(new THREE.CylinderGeometry(0.25, 0.22, 0.85, 12), lit({ color: '#3c5a48', roughness: 0.6, metalness: 0.3 }), middle + 2, back + 0.1, 0.43);
  }
  // Round cast-iron covers in the pebble band of the pedestrian street.
  const cover = canvasTexture(64, 64, (ctx) => {
    ctx.fillStyle = '#3b3938';
    ctx.beginPath();
    ctx.arc(32, 32, 31, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#59554f';
    ctx.lineWidth = 3;
    for (let r = 8; r < 30; r += 7) { ctx.beginPath(); ctx.arc(32, 32, r, 0, Math.PI * 2); ctx.stroke(); }
  });
  for (let d = 18; d < CORNER_AT - 10; d += 31) {
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.35, 20), lit({ map: cover, bumpMap: cover, bumpScale: 2, roughness: 0.55, metalness: 0.4, transparent: true }));
    disc.receiveShadow = true;
    disc.geometry.rotateX(-Math.PI / 2);
    putOnStreet(disc, d, 0, 0.012);
  }
  // Drain grates along the kerb of the asphalt street.
  const grate = canvasTexture(64, 32, (ctx, w, h) => {
    ctx.fillStyle = '#2a2826';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#6a6560';
    for (let x = 4; x < w; x += 8) ctx.fillRect(x, 3, 4, h - 6);
  });
  for (let d = CORNER_AT + 8; d < finish + RUN_OUT - 2; d += 14) {
    const drain = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.8), lit({ map: grate, bumpMap: grate, bumpScale: 2, metalness: 0.4, roughness: 0.6 }));
    drain.geometry.rotateX(-Math.PI / 2);
    drain.receiveShadow = true;
    putOnStreet(drain, d, HALF_STREET - 0.35, 0.012);
  }
}

// Soft round halo used around every bulb at dusk.
function glowTexture() {
  const texture = canvasTexture(64, 64, (ctx) => {
    const fade = ctx.createRadialGradient(32, 32, 2, 32, 32, 32);
    fade.addColorStop(0, 'rgba(255,255,255,1)');
    fade.addColorStop(0.25, 'rgba(255,255,255,0.45)');
    fade.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 64, 64);
  });
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

// Five-pointed star made of little bulbs, hung in the middle of the light strings.
function starTexture() {
  const texture = canvasTexture(128, 128, (ctx) => {
    const corners = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 24 : 58;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      corners.push([64 + Math.cos(a) * r, 66 + Math.sin(a) * r]);
    }
    ctx.strokeStyle = '#ffd96a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    corners.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = '#fff6d0';
    for (let i = 0; i < 10; i++) {
      const [x1, y1] = corners[i];
      const [x2, y2] = corners[(i + 1) % 10];
      for (let t = 0; t < 1; t += 0.34) {
        ctx.beginPath();
        ctx.arc(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
  texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
  return texture;
}

// Big Christmas tree in the little square, with coloured lights and a star on top.
function addChristmasTree(distance, lateral) {
  const green = lit({ color: '#2f5d34', roughness: 1 });
  for (const [radius, height, y] of [[1.6, 2.2, 1.5], [1.25, 1.9, 2.8], [0.85, 1.6, 4.0]]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(radius, height, 14), green);
    cone.castShadow = cone.receiveShadow = true;
    putOnStreet(cone, distance, lateral, y);
  }
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.8, 8), lit({ color: '#5a3b24' }));
  putOnStreet(trunk, distance, lateral, 0.4);
  const bulb = new THREE.SphereGeometry(0.07, 6, 5);
  const colours = ['#ff3b30', '#ffd24a', '#4aa8ff', '#fff1c4'].map((color) => new THREE.MeshBasicMaterial({ color, toneMapped: false }));
  for (let i = 0; i < 70; i++) {
    const t = i / 70;
    const y = 0.7 + t * 4.2;
    const radius = 1.55 * (1 - t) + 0.12;
    const angle = i * 2.4;
    const light = new THREE.Mesh(bulb, colours[i % colours.length]);
    const middle = place(distance, lateral, y);
    light.position.set(middle.x + Math.cos(angle) * radius, middle.y, middle.z + Math.sin(angle) * radius);
    scene.add(light);
  }
  const star = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: starTexture(), transparent: true, side: THREE.DoubleSide, toneMapped: false }));
  putOnStreet(star, distance, lateral, 5.1);
  lampSpots.push(distance);
}

// Holes in the road: they shake the car and take away some speed.
// Small things on the ground: puddles on the cobbles, a zebra crossing and white edge lines on the
// asphalt street, wheelie bins and a parked bicycle in each little square.
function addStreetDetails(finish, squares) {
  const paint = lit({ color: '#e9e6dc', roughness: 0.7 });
  const asphaltFrom = CORNER_AT + 6;
  addStrip(asphaltFrom + 4, finish + RUN_OUT, -HALF_STREET + 0.75, -HALF_STREET + 0.87, 0.006, paint, 1000);
  addStrip(asphaltFrom + 4, finish + RUN_OUT, HALF_STREET - 0.87, HALF_STREET - 0.75, 0.006, paint, 1000);
  const zebra = canvasTexture(256, 16, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ece9df';
    for (let i = 0; i < 9; i++) ctx.fillRect(i * w / 9 + 4, 0, w / 9 - 10, h);
  });
  zebra.wrapS = zebra.wrapT = THREE.ClampToEdgeWrapping;
  addStrip(asphaltFrom, asphaltFrom + 2.6, -HALF_STREET + 0.2, HALF_STREET - 0.2, 0.006, lit({ map: zebra, transparent: true, depthWrite: false, roughness: 0.7 }), 2.6);

  const water = lit({ color: '#4b5866', roughness: 0.04, metalness: 0.6, transparent: true, opacity: 0.85, depthWrite: false });
  for (const [distance, lateral, size] of [[13, 1.6, 1.1], [38, -1.8, 0.8], [66, 0.9, 1.3], [93, -0.6, 0.9], [119, 1.9, 1]]) {
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(size, 18), water);
    puddle.geometry.rotateX(-Math.PI / 2);
    puddle.scale.set(0.7, 1, 1.4);
    putOnStreet(puddle, distance, lateral, 0.007);
  }

  const solid = (geometry, material, distance, lateral, y, group) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    if (!group) return putOnStreet(mesh, distance, lateral, y);
    mesh.position.set(lateral, y, distance);
    group.add(mesh);
    return mesh;
  };
  const binBody = new THREE.BoxGeometry(0.6, 1, 0.7);
  const binLid = new THREE.BoxGeometry(0.66, 0.08, 0.76);
  const binColours = ['#2f6b45', '#3a3f45', '#c9a227'].map((color) => lit({ color, roughness: 0.6 }));
  const black = lit({ color: '#1c1c1e', roughness: 0.5, metalness: 0.4 });
  const frame = lit({ color: '#b3242a', roughness: 0.4, metalness: 0.5 });
  const wheel = new THREE.TorusGeometry(0.33, 0.03, 6, 20).rotateY(Math.PI / 2);
  const tube = (length) => new THREE.CylinderGeometry(0.025, 0.025, length, 6);
  squares.forEach((square, n) => {
    const side = HALF_STREET + SETBACK - 0.5;
    for (let i = 0; i < 2; i++) {
      const d = square.from + 0.6 + i * 0.75;
      solid(binBody, binColours[(n + i) % 3], d, side - 0.2, 0.5);
      solid(binLid, binColours[(n + i) % 3], d, side - 0.2, 1.03);
    }
    const bike = new THREE.Group();
    for (const z of [-0.52, 0.52]) solid(wheel, black, z, 0, 0.35, bike);
    solid(tube(1.05).rotateX(Math.PI / 2), frame, 0, 0, 0.68, bike);
    solid(tube(0.5), frame, -0.25, 0, 0.62, bike);
    solid(tube(0.45), frame, 0.42, 0, 0.62, bike);
    solid(new THREE.BoxGeometry(0.12, 0.05, 0.24), black, -0.28, 0, 0.9, bike);
    solid(tube(0.5).rotateZ(Math.PI / 2), black, 0.45, 0, 0.88, bike);
    bike.rotation.z = 0.12;                                   // leaning on its stand
    putOnStreet(bike, square.to - 2.6, side - 1.4, 0.02);
  });
}

const POTHOLES = [[24, -1.3], [52, 1.2], [77, -0.3], [104, 1.5], [128, -1.6], [168, 0.6], [196, -1.2], [224, 1.3]];
function addPotholes() {
  const hole = canvasTexture(128, 128, (ctx) => {
    ctx.translate(64, 64);
    const edge = (r, wobble) => {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const a = i / 24 * Math.PI * 2;
        const k = r * (1 + wobble * Math.sin(a * 3 + 1) + wobble * 0.6 * Math.cos(a * 5));
        i ? ctx.lineTo(Math.cos(a) * k, Math.sin(a) * k * 0.75) : ctx.moveTo(Math.cos(a) * k, Math.sin(a) * k * 0.75);
      }
      ctx.closePath();
    };
    ctx.fillStyle = '#8a837a';                                // broken edge, lighter
    edge(60, 0.12);
    ctx.fill();
    ctx.fillStyle = '#2b2622';                                // the hole
    edge(50, 0.14);
    ctx.fill();
    ctx.fillStyle = 'rgba(120,140,170,0.55)';                 // a little rain water at the bottom
    edge(26, 0.2);
    ctx.fill();
  });
  hole.wrapS = hole.wrapT = THREE.ClampToEdgeWrapping;
  const material = lit({ map: hole, bumpMap: hole, bumpScale: 4, roughness: 0.35, transparent: true, depthWrite: false });
  for (const [distance, lateral] of POTHOLES) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), material);
    mesh.geometry.rotateX(-Math.PI / 2);
    mesh.receiveShadow = true;
    putOnStreet(mesh, distance, lateral, 0.015);
  }
}

// Places every building in driving order and returns the track data.
function buildStreet() {
  const squares = [];        // open stretches on the right where the car may leave the road
  const ends = {};
  for (const [side, sign, buildings] of [['left', -1, LEFT], ['right', 1, RIGHT]]) {
    let distance = 0;
    let lastColour = '#e8d8b0';
    for (const building of buildings) {
      if (building.setback) {
        addBuilding(sign, HALF_STREET + SETBACK, distance, building);
        addSideWall(sign, distance, lastColour);
        addSideWall(sign, distance + building.length, building.wall);
        squares.push({ from: distance, to: distance + building.length });
      } else {
        addBuilding(sign, HALF_STREET, distance, building);
        lastColour = building.wall;
      }
      distance += building.length;
    }
    ends[side] = distance;
  }
  const finish = Math.min(ends.left, ends.right);

  // Invented buildings before the start and after the last photo, so the street never ends in the sky.
  const fillers = ['#e9c46a', '#e8d8b0', '#d9a07a', '#cfd6c4'];
  for (const [side, sign] of [['left', -1], ['right', 1]]) {
    let index = sign > 0 ? 2 : 0;
    const stretches = [[-RUN_IN, 0], [ends[side], finish + RUN_OUT]];
    for (const [from, to] of stretches) {
      for (let d = from; d < to - 0.01; d += 8) {
        const colour = fillers[index++ % fillers.length];
        const length = Math.min(8, to - d);
        addBuilding(sign, HALF_STREET, d, fillerBuilding(length, colour));
      }
    }
  }

  // Asphalt everywhere under the scene, so the open crossing does not look into the void.
  const plain = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), lit({ color: '#77757a' }));
  plain.receiveShadow = true;
  plain.rotation.x = -Math.PI / 2;
  plain.position.y = -0.03;
  scene.add(plain);
  addStrip(-RUN_IN, CORNER_AT - 2, -HALF_STREET, HALF_STREET, 0, cobbles(), 4);
  addStrip(CORNER_AT - 2, finish + RUN_OUT, -HALF_STREET, HALF_STREET, 0, (() => { const map = asphaltTexture(); return lit({ map, bumpMap: map, bumpScale: 1.5, roughness: 0.85 }); })(), 4);
  for (const square of squares) {
    addStrip(square.from, square.to, HALF_STREET, HALF_STREET + SETBACK, 0.01, lit({ color: '#6f6a66' }), 4);
  }
  // Dark band at the foot of both walls, broken where the right side opens into a square.
  const foot = wallShadow();
  const band = 0.7;
  addStrip(-RUN_IN, finish + RUN_OUT, -HALF_STREET, -HALF_STREET + band, 0.005, foot, 1000);
  let from = -RUN_IN;
  for (const square of [...squares, { from: finish + RUN_OUT, to: finish + RUN_OUT }]) {
    if (square.from > from) addStrip(from, square.from, HALF_STREET, HALF_STREET - band, 0.005, foot, 1000);
    from = square.to;
  }
  addFurniture(finish, squares);
  addStrip(finish - 0.75, finish + 0.75, -HALF_STREET, HALF_STREET, 0.02, lit({ map: chequerTexture(), roughness: 0.6 }), 1.5);
  for (const [text, distance, holly] of [['MERATE CHRISTMAS RACE', 0, true], ['ARRIVO', finish, false]]) {
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(HALF_STREET * 2, 1.1 + (holly ? BANNER_HOLLY_SPACE * 2 : 0)),
      lit({ map: bannerTexture(text, holly), side: THREE.DoubleSide, roughness: 0.7, alphaTest: 0.5 }),
    );
    banner.castShadow = true;
    putOnStreet(banner, distance, 0, 4.6);
  }
  // Strings of lights across the street, as in the centre of Merate in December: coloured bulbs
  // along the whole route and a big star every third string. At dusk every bulb gets a halo.
  const bulb = new THREE.SphereGeometry(0.07, 6, 5);
  const bulbColours = ['#fff1c4', '#ff3b30', '#ffd24a', '#3ddc6a', '#fff1c4', '#4aa8ff'];
  const bulbMaterials = bulbColours.map((color) => new THREE.MeshBasicMaterial({ color, toneMapped: false }));
  const halo = glowTexture();
  const haloMaterials = bulbColours.map((color) => new THREE.SpriteMaterial({ map: halo, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  const starMaterial = new THREE.MeshBasicMaterial({ map: starTexture(), transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false });
  const wire = new THREE.LineBasicMaterial({ color: '#3a3a3e' });
  let count = 0;
  for (let distance = 9; distance < finish + RUN_OUT - 4; distance += 9) {
    if (Math.abs(distance - CORNER_AT) < 8) continue;          // the crossing stays open
    const points = [];
    for (let i = 0; i <= 20; i++) {
      const x = -HALF_STREET + (i / 20) * HALF_STREET * 2;
      const sag = 1 - (x / HALF_STREET) ** 2;
      points.push(place(distance, x, 7.4 - sag * 0.9));
      if (i % 2 === 0 && i > 0 && i < 20) {
        const colour = (i / 2 + count) % bulbColours.length;
        putOnStreet(new THREE.Mesh(bulb, bulbMaterials[colour]), distance, x, 7.3 - sag * 0.9);
        const sprite = new THREE.Sprite(haloMaterials[colour]);
        sprite.scale.setScalar(0.9);
        sprite.position.copy(place(distance, x, 7.3 - sag * 0.9));
        scene.add(sprite);
      }
    }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), wire));
    if (count % 3 === 0) {
      const star = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), starMaterial);
      putOnStreet(star, distance, 0, 6.1);
      const glow = new THREE.Sprite(haloMaterials[2]);
      glow.scale.setScalar(3.2);
      glow.position.copy(place(distance, 0, 6.1));
      scene.add(glow);
    }
    lampSpots.push(distance);
    count++;
  }
  evening.halos = haloMaterials;
  evening.star = starMaterial;

  // The yellow villa across the end of the street.
  const endDrawing = drawBuilding(END, 'left');
  const endMap = new THREE.CanvasTexture(endDrawing);
  endMap.colorSpace = THREE.SRGBColorSpace;
  const endGlow = new THREE.CanvasTexture(endDrawing.glow);
  endGlow.colorSpace = THREE.SRGBColorSpace;
  const endMaterial = lit({ map: endMap, emissive: new THREE.Color('#ffffff'), emissiveMap: endGlow, emissiveIntensity: 0 });
  glowing.push(endMaterial);
  putOnStreet(new THREE.Mesh(new THREE.PlaneGeometry(END.length, BUILDING_HEIGHT), endMaterial), finish + RUN_OUT, 0, BUILDING_HEIGHT / 2);
  addPotholes();
  addStreetDetails(finish, squares);
  addChristmasTree(squares[0] ? (squares[0].from + squares[0].to) / 2 : 30, HALF_STREET + SETBACK / 2 + 0.5);
  buildSky(finish);
  buildSnow(finish, squares);
  return { finish, squares };
}

// Snow mode: a patchy white layer on the street with two darker wheel tracks, white roofs,
// and flakes falling around the camera. All hidden in the other modes.
const snow = { layers: [], flakes: null, sky: null };
function buildSnow(finish, squares) {
  const patchy = (tracks) => {
    const texture = canvasTexture(256, 512, (ctx, w, h) => {
      ctx.fillStyle = '#f4f8ff';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#c9d3e6';
      for (let i = 0; i < 260; i++) {
        ctx.globalAlpha = 0.15 + (i % 5) / 14;
        ctx.beginPath();
        ctx.ellipse((i * 97) % w, (i * 151) % h, 4 + (i % 7) * 3, 3 + (i % 4) * 2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      if (tracks) {
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = '#8e98ab';
        for (const x of [0.3, 0.42, 0.58, 0.7]) ctx.fillRect(x * w - 5, 0, 10, h);
      }
      ctx.globalAlpha = 1;
    });
    return lit({ map: texture, roughness: 0.6, transparent: true, opacity: 0.92 });
  };
  snow.layers.push(addStrip(-RUN_IN, finish + RUN_OUT, -HALF_STREET, HALF_STREET, 0.008, patchy(true), 6));
  for (const square of squares) snow.layers.push(addStrip(square.from, square.to, HALF_STREET, HALF_STREET + SETBACK, 0.018, patchy(false), 6));

  const count = 3000;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 40;
    positions[i * 3 + 1] = Math.random() * 16;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const flake = canvasTexture(32, 32, (ctx, w) => {
    const glow = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    glow.addColorStop(0, '#ffffffff');
    glow.addColorStop(1, '#ffffff00');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, w);
  });
  snow.flakes = new THREE.Points(geometry, new THREE.PointsMaterial({ map: flake, size: 0.2, transparent: true, depthWrite: false, fog: false }));
  snow.flakes.frustumCulled = false;
  scene.add(snow.flakes);
  snow.sky = canvasTexture(8, 256, (ctx, w, h) => {
    const fade = ctx.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, '#4a5878');
    fade.addColorStop(1, '#b8c3d6');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, h);
  });
}

// Flakes fall and drift; the box of flakes moves with the camera so it never runs out.
function moveSnow(dt) {
  const positions = snow.flakes.geometry.attributes.position;
  const centre = camera.position;
  const sway = performance.now() / 900;
  for (let i = 0; i < positions.count; i++) {
    let x = positions.getX(i) + Math.sin(sway + i) * 0.4 * dt;
    let y = positions.getY(i) - (1 + (i % 5) * 0.25) * dt;
    let z = positions.getZ(i);
    if (y < centre.y - 4) y += 16; else if (y > centre.y + 12) y -= 16;
    if (x < centre.x - 20) x += 40; else if (x > centre.x + 20) x -= 40;
    if (z < centre.z - 20) z += 40; else if (z > centre.z + 20) z -= 40;
    positions.setXYZ(i, x, y, z);
  }
  positions.needsUpdate = true;
}

// Sky: colour fading towards the roofs, a sun, drifting clouds, a few birds, and at the end
// of the street the tall block of flats with trees that closes the real view.
const drifting = [];
function buildSky(finish) {
  evening.duskSky = canvasTexture(512, 512, (ctx, w, h) => {
    const fade = ctx.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, '#121838');
    fade.addColorStop(0.45, '#3b2f63');
    fade.addColorStop(0.75, '#a2507a');
    fade.addColorStop(1, '#ff9a5a');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff8e0';
    for (let i = 0; i < 140; i++) {
      const x = (i * 197) % w;
      const y = ((i * 83) % (h * 0.5)) * (0.4 + (i % 7) / 10);
      ctx.globalAlpha = 0.4 + (i % 5) / 8;
      ctx.fillRect(x, y, i % 9 === 0 ? 3 : 2, i % 9 === 0 ? 3 : 2);
    }
    ctx.globalAlpha = 1;
  });
  evening.birds = [];
  evening.clouds = [];
  evening.daySky = scene.background = canvasTexture(8, 256, (ctx, w, h) => {
    const fade = ctx.createLinearGradient(0, 0, 0, h);
    fade.addColorStop(0, '#4f9fe0');
    fade.addColorStop(0.55, '#a9d8f5');
    fade.addColorStop(1, '#eaf6fb');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, h);
  });
  const flat = (texture, width, height) => new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, fog: false, depthWrite: false }),
  );
  const cloud = canvasTexture(256, 128, (ctx) => {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#b9d3e6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (const [x, y, r] of [[70, 80, 34], [112, 60, 44], [160, 66, 38], [196, 84, 28], [130, 90, 36]]) {
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.fill();
  });
  cloud.wrapS = cloud.wrapT = THREE.ClampToEdgeWrapping;
  for (let i = 0; i < 14; i++) {
    const size = 14 + (i % 4) * 5;
    const mesh = flat(cloud, size, size / 2);
    mesh.position.set(-140 + ((i * 67) % 280), 24 + (i % 5) * 4, 20 - i * 13);
    scene.add(mesh);
    evening.clouds.push(mesh);
    drifting.push({ mesh, speed: 0.5 + (i % 3) * 0.25, span: 150 });
  }
  const sun = flat(canvasTexture(128, 128, (ctx) => {
    const glow = ctx.createRadialGradient(64, 64, 18, 64, 64, 64);
    glow.addColorStop(0, '#fff7c2');
    glow.addColorStop(0.3, '#ffe36e');
    glow.addColorStop(0.32, 'rgba(255,227,110,0.45)');
    glow.addColorStop(1, 'rgba(255,227,110,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 128, 128);
  }), 26, 26);
  sun.position.set(40, 60, -260);
  scene.add(sun);
  evening.sunDisc = sun;
  drifting.push({ mesh: sun, speed: 0, span: Infinity });
  const bird = canvasTexture(64, 32, (ctx) => {
    ctx.strokeStyle = '#2e201e';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(6, 20);
    ctx.quadraticCurveTo(20, 4, 32, 18);
    ctx.quadraticCurveTo(44, 4, 58, 20);
    ctx.stroke();
  });
  bird.wrapS = bird.wrapT = THREE.ClampToEdgeWrapping;
  for (let i = 0; i < 7; i++) {
    const mesh = flat(bird, 1.6, 0.8);
    mesh.position.set(-12 + i * 3.5, 15 + (i % 3) * 2.2, -(12 + i * 15));
    scene.add(mesh);
    evening.birds.push(mesh);
    drifting.push({ mesh, speed: 2.2 + (i % 2), span: 16, flap: i });
  }
  // Far view at the end of the street.
  const far = flat(canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#e9e2d2';
    ctx.fillRect(170, 40, 190, h);
    ctx.strokeStyle = '#2e201e';
    ctx.lineWidth = 4;
    ctx.strokeRect(170, 40, 190, h);
    for (let floor = 0; floor < 8; floor++) {
      const y = 70 + floor * 52;
      ctx.fillStyle = '#c9a56a';
      ctx.fillRect(180, y + 26, 170, 12);
      ctx.fillStyle = '#6f8fa6';
      for (const x of [192, 246, 300]) ctx.fillRect(x, y, 34, 26);
    }
    for (const [x, y, r, colour] of [[70, 400, 90, '#5d8f4a'], [150, 440, 70, '#4c7a3c'], [400, 420, 85, '#b9793a'], [470, 450, 70, '#5d8f4a'], [300, 480, 60, '#8a9a4a']]) {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }), 60, 60);
  // It stands beyond the crossing, straight ahead of the pedestrian street.
  const ahead = at(CORNER_AT);
  far.position.set(ahead.x + Math.sin(ahead.angle) * 75, 22, ahead.z - Math.cos(ahead.angle) * 75);
  far.rotation.y = -ahead.angle;
  scene.add(far);
}

// A side outline of a car part with rounded corners, pushed out to its width with soft edges:
// a body without sharp box corners. Corners are [along the car (front = +), height] in metres.
function roundedShape(corners, radius) {
  const shape = new THREE.Shape();
  const toward = (from, to) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const r = Math.min(radius, length / 2);
    return [from[0] + (to[0] - from[0]) / length * r, from[1] + (to[1] - from[1]) / length * r];
  };
  corners.forEach((corner, i) => {
    const start = toward(corner, corners[(i + corners.length - 1) % corners.length]);
    const end = toward(corner, corners[(i + 1) % corners.length]);
    if (i === 0) shape.moveTo(...start);
    else shape.lineTo(...start);
    shape.quadraticCurveTo(corner[0], corner[1], ...end);
  });
  shape.closePath();
  return shape;
}
function carPart(corners, radius, width, edge) {
  const depth = width - 2 * edge;
  const geometry = new THREE.ExtrudeGeometry(roundedShape(corners, radius), {
    depth, bevelEnabled: true, bevelThickness: edge, bevelSize: edge, bevelSegments: 5, curveSegments: 8,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.rotateY(Math.PI / 2);     // the outline's "front" now points down the street (-z)
  return smoothEdges(geometry, 0.6);
}
// Rounded edges shaded as one smooth curve: each corner takes the average direction of the
// faces that meet there, but only of faces within about 50 degrees, so the flat sides stay flat.
function smoothEdges(geometry, minDot) {
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const groups = new Map();
  for (let i = 0; i < position.count; i++) {
    const key = [position.getX(i), position.getY(i), position.getZ(i)].map((v) => v.toFixed(4)).join();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
  }
  const faceNormals = Array.from({ length: normal.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(normal, i));
  const sum = new THREE.Vector3();
  for (const members of groups.values()) {
    for (const i of members) {
      sum.set(0, 0, 0);
      for (const j of members) if (faceNormals[i].dot(faceNormals[j]) > minDot) sum.add(faceNormals[j]);
      sum.normalize();
      normal.setXYZ(i, sum.x, sum.y, sum.z);
    }
  }
  return geometry;
}

function buildCar(colour = '#c41f1a', headlights = true) {
  const car = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.32, metalness: 0.15 });
  const dark = new THREE.MeshStandardMaterial({ color: '#1f2a44', roughness: 0.6 });
  const tyre = new THREE.MeshStandardMaterial({ color: '#1b1b1d', roughness: 0.95 });
  const glass = new THREE.MeshStandardMaterial({ color: '#2a3a48', roughness: 0.05, metalness: 0.9 });
  const chrome = new THREE.MeshStandardMaterial({ color: '#d8d8d8', roughness: 0.15, metalness: 1 });
  const add = (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    car.add(mesh);
    return mesh;
  };
  // Body: low nose, rounded bumpers. Cabin: sloping windscreen and rear window. Roof: a soft cap.
  add(carPart([[-1.36, 0.4], [1.36, 0.4], [1.32, 0.66], [1.0, 0.74], [-1.34, 0.76]], 0.18, 1.5, 0.1), paint, 0, 0, 0);
  add(carPart([[-0.86, 0.8], [0.72, 0.8], [0.32, 1.22], [-0.7, 1.22]], 0.1, 1.3, 0.05), glass, 0, 0, 0);
  add(carPart([[-0.76, 1.24], [0.36, 1.24], [0.3, 1.3], [-0.72, 1.3]], 0.03, 1.36, 0.03), paint, 0, 0, 0);
  add(new THREE.BoxGeometry(1.2, 0.12, 0.1), new THREE.MeshStandardMaterial({ color: '#ffe9a8', emissive: '#ffd56a', emissiveIntensity: 0.8 }), 0, 0.62, -1.46);
  for (const x of [-0.55, 0.55]) add(new THREE.BoxGeometry(0.32, 0.14, 0.06), new THREE.MeshStandardMaterial({ color: '#7a0a0a', emissive: '#ff2a1a', emissiveIntensity: 0.9 }), x, 0.66, 1.46);
  add(new THREE.BoxGeometry(1.52, 0.1, 0.12), chrome, 0, 0.36, 1.47);
  add(new THREE.BoxGeometry(0.4, 0.12, 0.04), dark, 0, 0.5, 1.48);
  const wheel = new THREE.CylinderGeometry(0.34, 0.34, 0.28, 24);
  wheel.rotateZ(Math.PI / 2);
  car.wheels = [[-0.78, -0.95], [0.78, -0.95], [-0.78, 0.95], [0.78, 0.95]].map(([x, z]) => add(wheel, tyre, x, 0.34, z));
  // Soft dark patch under the car, so it sits on the road even where the sun shadow misses it.
  const under = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.3), new THREE.MeshBasicMaterial({
    map: canvasTexture(64, 64, (ctx) => {
      const blob = ctx.createRadialGradient(32, 32, 6, 32, 32, 32);
      blob.addColorStop(0, 'rgba(0,0,0,0.55)');
      blob.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = blob;
      ctx.fillRect(0, 0, 64, 64);
    }),
    transparent: true,
    depthWrite: false,
  }));
  under.rotation.x = -Math.PI / 2;
  under.position.y = 0.02;
  car.add(under);
  // Headlights: switched on in the evening (only on the player's own car, they cost a lot).
  if (headlights) {
    car.headlight = new THREE.SpotLight('#fff1cc', 0, 35, 0.5, 0.6, 1.5);
    car.headlight.position.set(0, 0.7, -1.5);
    car.headlight.target.position.set(0, 0, -14);
    car.add(car.headlight, car.headlight.target);
  }
  car.scale.setScalar(CAR_SCALE);
  scene.add(car);
  return car;
}

const keys = { left: false, right: false, gas: false, brake: false, handbrake: false };
const KEY_MAP = {
  ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right',
  ArrowUp: 'gas', w: 'gas', ArrowDown: 'brake', s: 'brake', ' ': 'handbrake',
};
window.addEventListener('keydown', (event) => {
  const key = KEY_MAP[event.key] || KEY_MAP[event.key.toLowerCase()];
  if (key) { keys[key] = true; event.preventDefault(); }
  if (event.key.toLowerCase() === 'r' && !duel?.open) restart();
  if (event.key.toLowerCase() === 'n' && !event.repeat) setMode(MODES[(MODES.indexOf(mode) + 1) % MODES.length]);
});
window.addEventListener('keyup', (event) => {
  const key = KEY_MAP[event.key] || KEY_MAP[event.key.toLowerCase()];
  if (key) keys[key] = false;
});
for (const button of document.querySelectorAll('.pad button')) {
  const set = (down) => (event) => { keys[button.dataset.key] = down; event.preventDefault(); };
  button.addEventListener('pointerdown', set(true));
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) button.addEventListener(type, set(false));
}

const ui = {
  time: document.getElementById('time'),
  speed: document.getElementById('speed'),
  msg: document.getElementById('msg'),
  title: document.getElementById('msgTitle'),
  text: document.getElementById('msgText'),
  go: document.getElementById('btnGo'),
  best: document.getElementById('best'),
  msgBest: document.getElementById('msgBest'),
  mode: document.getElementById('btnMode'),
  modes: document.getElementById('modes'),
  tilt: document.getElementById('btnTilt'),
  tiltNote: document.getElementById('tiltNote'),
  records: document.getElementById('records'),
  recordList: document.getElementById('recordList'),
  help: document.getElementById('help'),
  brake: document.getElementById('padBrake'),
};

// Three ways to play the same street: sunny day, Christmas evening, snow (slippery).
const MODES = ['day', 'evening', 'snow'];
const MODE_ICON = { day: '☀️', evening: '🌙', snow: '❄️' };
let mode = 'evening';
const modeName = (which) => `${MODE_ICON[which]} ${t(`mode.${which}`)}`;
ui.mode.addEventListener('click', () => setMode(MODES[(MODES.indexOf(mode) + 1) % MODES.length]));
// The start menu asks "when do you want to race?" only after Go: picking a mode starts the race.
for (const button of ui.modes.querySelectorAll('button')) button.addEventListener('click', () => {
  setMode(button.dataset.mode);
  if (!ui.msg.classList.contains('choosing')) return;
  ui.msg.classList.remove('choosing');
  goFullScreen();
  restart();
});
document.getElementById('btnLang').addEventListener('click', toggleLang);
const soundButton = document.getElementById('btnSound');
const showSound = () => { soundButton.textContent = sound.muted ? '🔇' : '🔊'; };
soundButton.addEventListener('click', () => { sound.toggle(); showSound(); });
showSound();
// Sound may only start after a tap or a key; it pauses while the game is in the background.
for (const kind of ['pointerdown', 'keydown']) window.addEventListener(kind, () => sound.start(), true);
document.addEventListener('visibilitychange', () => (document.hidden ? sound.pause() : sound.start()));

// Best time for each mode, kept only in this browser (localStorage): nothing is sent anywhere.
const bestKey = (which) => `merateCup.bestTime.${which}`;
try {   // the first version kept one record, raced in the evening
  const old = localStorage.getItem('merateCup.bestTime');
  if (old && !localStorage.getItem(bestKey('evening'))) localStorage.setItem(bestKey('evening'), old);
  localStorage.removeItem('merateCup.bestTime');
} catch { /* storage blocked */ }
function readBest(which = mode) {
  try {
    const value = Number(localStorage.getItem(bestKey(which)));
    return value > 0 ? value : null;
  } catch { return null; }
}
function saveBest(time) {
  try { localStorage.setItem(bestKey(mode), String(time)); } catch { /* private mode: keep it for this visit only */ }
}
function showBest() {
  const best = readBest();
  ui.best.textContent = best ? `${best.toFixed(1)} s` : '–';
}

// Share: the phone's share menu, or the link copied on computers. Only the player decides where it goes.
async function share(text, button) {
  const url = location.origin + location.pathname;
  try {
    if (navigator.share) { await navigator.share({ title: 'Merate Christmas Race', text, url }); return; }
    await navigator.clipboard.writeText(`${text} ${url}`);
    const label = button.textContent;
    button.textContent = t('share.copied');
    setTimeout(() => { button.textContent = label; }, 2500);
  } catch { /* share window closed by the player */ }
}
document.getElementById('btnShareGame').addEventListener('click', (event) => share(t('share.game'), event.currentTarget));
document.getElementById('btnShareRecords').addEventListener('click', (event) => {
  const list = MODES.map((which) => `${modeName(which)} ${readBest(which)?.toFixed(1) ?? '–'} s`).join(', ');
  share(t('records.share', { list }), event.currentTarget);
});

// Records window: one row per mode; tapping a row picks that mode.
function showRecords() {
  ui.recordList.replaceChildren(...MODES.map((which) => {
    const row = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    const best = readBest(which);
    button.append(modeName(which), Object.assign(document.createElement('b'), { textContent: best ? `${best.toFixed(1)} s` : t('records.none') }));
    button.addEventListener('click', () => { setMode(which); ui.records.hidden = true; });
    row.append(button);
    return row;
  }));
  ui.records.hidden = false;
}
document.getElementById('btnRecords').addEventListener('click', showRecords);
document.getElementById('btnHelp').addEventListener('click', () => { ui.help.hidden = false; });
for (const button of document.querySelectorAll('[data-close]')) button.addEventListener('click', () => { button.closest('.overlay').hidden = true; });

// Phone steering: the phone is a steering wheel. The angle comes from gravity seen in the plane
// of the screen, so it works whether the phone is held upright or tilted back.
const tilt = { on: false, value: 0, smooth: 0, flip: 1, angle: 0, seen: false };
const TILT_FULL = 0.35;    // radians (about 20°) of wheel turn for full lock
const TILT_DEAD = 0.05;
function onMotion(event) {
  const g = event.accelerationIncludingGravity;
  if (!g || g.x === null) return;
  tilt.seen = true;
  const screenAngle = ((screen.orientation?.angle ?? window.orientation ?? 0) + 360) % 360 * Math.PI / 180;
  const across = g.x * Math.cos(screenAngle) - g.y * Math.sin(screenAngle);
  const up = g.x * Math.sin(screenAngle) + g.y * Math.cos(screenAngle);
  // Browsers do not all agree on the sign: gravity must point to the top of the screen.
  if (Math.abs(up) > 3) tilt.flip = Math.sign(up);
  tilt.angle = Math.atan2(-across * tilt.flip, up * tilt.flip);
  const turn = Math.abs(tilt.angle) < TILT_DEAD ? 0 : (Math.abs(tilt.angle) - TILT_DEAD) * Math.sign(tilt.angle);
  tilt.value = Math.max(-1, Math.min(1, turn / TILT_FULL));
}
function setTilt(on) {
  tilt.on = on;
  document.body.classList.toggle('tilt', on);
  // With tilt steering the brake goes under the left thumb, the gas stays under the right one.
  if (on) document.querySelector('.pad.left').append(ui.brake);
  else document.querySelector('.pad.right').insertBefore(ui.brake, document.querySelector('[data-key="gas"]'));
  ui.tilt.textContent = t(on ? 'btn.tiltOff' : 'btn.tiltOn');
  ui.tiltNote.textContent = t(on ? 'tilt.ok' : tilt.denied ? 'tilt.denied' : 'tilt.ask');
}
async function enableTilt() {
  try {
    if (typeof DeviceMotionEvent?.requestPermission === 'function' && await DeviceMotionEvent.requestPermission() !== 'granted') throw new Error('denied');
    window.addEventListener('devicemotion', onMotion);
    await new Promise((resolve) => setTimeout(resolve, 600));
    if (!tilt.seen) throw new Error('no sensor');
    tilt.denied = false;
    setTilt(true);
  } catch {
    tilt.denied = true;
    setTilt(false);
  }
}
const touchPhone = PHONE;
if (touchPhone) {
  ui.tilt.hidden = ui.tiltNote.hidden = false;
  ui.tilt.addEventListener('click', () => (tilt.on ? setTilt(false) : enableTilt()));
  // Android gives the sensor without asking: switch it on straight away. iPhone waits for the button.
  if (typeof DeviceMotionEvent?.requestPermission !== 'function') enableTilt();
  else setTilt(false);
}
// On Android a full-screen game can stay sideways; iPhone ignores this and shows the "turn" hint.
function goFullScreen() {
  if (!touchPhone || document.fullscreenElement || !document.documentElement.requestFullscreen) return;
  document.documentElement.requestFullscreen().then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
}

// x = metres to the right of the middle, distance = metres driven from the start line.
// course = direction the car really moves; it lags behind heading (where the nose points) when the car drifts.
const START = { x: 0, distance: -4, heading: 0, course: 0, speed: 0, time: 0, running: true, done: false, touching: false, lastHole: -1, bounce: 0, shake: 0 };
const state = { ...START, running: false };
let track = null;
let car = null;

function restart(running = true) {
  Object.assign(state, START, { running });
  ui.msg.hidden = true;
  ui.msg.classList.remove('choosing');
  ui.msgBest.hidden = true;
  ui.go.hidden = false;
  skids.count = 0;
  skidNext = 0;
  paintFacades();
}
ui.go.addEventListener('click', () => {
  if (!duel?.open) ui.msg.classList.add('choosing');
  else if (duelHost) { goFullScreen(); startDuelRace(true); }
});

function finishRace() {
  state.done = true;
  const best = readBest();
  const record = !best || state.time < best;
  if (record) saveBest(state.time);
  showBest();
  const name = modeName(mode);
  ui.title.textContent = t(record ? 'finish.record' : 'finish.title');
  ui.text.textContent = t('finish.time', { time: state.time.toFixed(1), metres: Math.round(track.finish), mode: name });
  ui.msgBest.textContent = record ? t('finish.best', { mode: name }) : t('finish.toBeat', { mode: name, best: best.toFixed(1) });
  ui.msgBest.hidden = false;
  ui.go.textContent = t('btn.again');
  ui.msg.hidden = false;
  if (duel?.open) {
    duel.send({ t: 'end', time: state.time });
    showDuelResult();
  }
}

// --- Head-to-head race with a friend's phone (see duel.js) ---------------------------------
const duelUi = {
  box: document.getElementById('duel'),
  title: document.getElementById('duelTitle'),
  text: document.getElementById('duelText'),
  qr: document.getElementById('duelQr'),
  link: document.getElementById('duelLink'),
  paste: document.getElementById('duelPaste'),
  pasteGo: document.getElementById('duelPasteGo'),
  start: document.getElementById('duelStart'),
  close: document.getElementById('duelClose'),
  count: document.getElementById('countdown'),
};
let duel = null;
let duelHost = false;
let duelTimer = 0;
let sendTimer = 0;
const rival = { car: null, d: -4, x: 0, h: 0, target: null, time: null, done: false };

function showDuel(title, text, link) {
  duelUi.title.textContent = title;
  duelUi.text.textContent = text;
  duelUi.qr.hidden = !link;
  duelUi.link.hidden = !link;
  if (link) {
    drawQr(duelUi.qr, link);
    duelUi.link.value = link;
  }
  duelUi.start.hidden = true;
  duelUi.box.hidden = false;
  ui.msg.hidden = true;
}

function newDuel(host) {
  if (duel) duel.close();
  duelHost = host;
  duel = createDuel({
    onOpen() {
      clearTimeout(duelTimer);
      if (!rival.car) rival.car = buildCar('#2a6fd6', false);
      rival.car.visible = true;
      showDuel(t('duel.connected'), t(host ? 'duel.hostReady' : 'duel.guestWait'));
      duelUi.start.hidden = !host;
    },
    onMessage(message) {
      if (message.t === 'go') startDuelRace(false);
      if (message.t === 'pos') rival.target = message;
      if (message.t === 'end') {
        rival.time = message.time;
        rival.done = true;
        if (state.done) showDuelResult();
      }
    },
    onClose(reason) {
      clearTimeout(duelTimer);
      if (rival.car) rival.car.visible = false;
      showDuel(t('duel.lost'), t(reason === 'failed' ? 'duel.lostWifi' : 'duel.friendLeft'));
    },
  });
}

async function inviteFriend() {
  newDuel(true);
  showDuel(t('duel.title'), t('duel.preparing'));
  try {
    const link = await duel.invite();
    showDuel(t('duel.title'), t('duel.invite'), link);
  } catch {
    showDuel(t('duel.unsupported'), t('duel.unsupportedText'));
  }
}

async function acceptInvite(code) {
  newDuel(false);
  showDuel(t('duel.received'), t('duel.replying'));
  try {
    const link = await duel.accept(code);
    showDuel(t('duel.received'), t('duel.replyScan'), link);
  } catch {
    showDuel(t('duel.badCode'), t('duel.badInvite'));
  }
}

async function receiveReply(code) {
  if (!duel || !duelHost) return;
  showDuel(t('duel.connecting'), t('duel.wait'));
  try {
    await duel.finish(code);
  } catch {
    showDuel(t('duel.badCode'), t('duel.badReply'));
    return;
  }
  clearTimeout(duelTimer);
  duelTimer = setTimeout(() => {
    if (!duel.open) showDuel(t('duel.noLink'), t('duel.noLinkText'));
  }, 15000);
}

// Pasted text may be the whole link or just the code after "=".
function usePasted(text) {
  const match = text.trim().match(/(sfida|risposta)=([^\s]+)/);
  if (!match) return;
  if (match[1] === 'sfida') acceptInvite(match[2]);
  else receiveReply(match[2]);
}

function startDuelRace(send) {
  if (send) duel.send({ t: 'go' });
  duelUi.box.hidden = true;
  restart(false);
  Object.assign(rival, { d: -4, x: 0, h: 0, target: null, time: null, done: false });
  let left = 3;
  const tick = () => {
    duelUi.count.hidden = false;
    duelUi.count.textContent = left > 0 ? String(left) : t('duel.go');
    if (left === 0) {
      state.running = true;
      setTimeout(() => { duelUi.count.hidden = true; }, 700);
      return;
    }
    left--;
    setTimeout(tick, 1000);
  };
  tick();
}

function showDuelResult() {
  const mine = state.time;
  let verdict = t('duel.waitFriend');
  if (rival.done) verdict = t(mine <= rival.time ? 'duel.won' : 'duel.lostRace', { time: rival.time.toFixed(1) });
  ui.title.textContent = t(!rival.done ? 'finish.title' : mine <= rival.time ? 'duel.wonTitle' : 'duel.second');
  ui.msgBest.textContent = verdict;
  ui.msgBest.hidden = false;
  ui.go.hidden = !duelHost;
  ui.go.textContent = t('btn.rematch');
}

function updateDuel(dt) {
  if (!duel?.open) return;
  sendTimer += dt;
  if (sendTimer > 0.05) {
    sendTimer = 0;
    duel.send({ t: 'pos', d: state.distance, x: state.x, h: state.heading });
  }
  if (rival.target && rival.car) {
    const k = Math.min(1, dt * 10);
    rival.d += (rival.target.d - rival.d) * k;
    rival.x += (rival.target.x - rival.x) * k;
    rival.h += (rival.target.h - rival.h) * k;
    rival.car.position.copy(place(rival.d, rival.x));
    rival.car.rotation.y = -(at(rival.d).angle + rival.h);
  }
}

duelUi.close.addEventListener('click', () => {
  duelUi.box.hidden = true;
  if (!duel?.open) ui.msg.hidden = state.running;
});
duelUi.start.addEventListener('click', () => startDuelRace(true));
duelUi.pasteGo.addEventListener('click', () => usePasted(duelUi.paste.value));
// "Race a friend" is switched off for now (2026-12-18): no buttons, and invite links are ignored.
listenForReply(receiveReply);
function followLink() {
  const link = readLink();
  if (!link) return;
  if (link.kind === 'sfida') acceptInvite(link.code);
  else if (duel && duelHost) receiveReply(link.code);       // same tab (the phone reused it)
  else {                                                    // new tab: hand the reply over
    passReplyToWaitingTab(link.code);
    showDuel(t('duel.handed'), t('duel.handedText'));
    duelUi.close.hidden = true;
  }
}
window.addEventListener('hashchange', followLink);

// Tyre marks: a ring of dark dashes on the road, the oldest is reused when they run out.
const SKID_MAX = 600;
const skids = new THREE.InstancedMesh(
  new THREE.PlaneGeometry(0.2, 0.45).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: '#111111', transparent: true, opacity: 0.45, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }),
  SKID_MAX,
);
skids.count = 0;
skids.frustumCulled = false;
scene.add(skids);
let skidNext = 0;
const skidLast = new THREE.Vector3(1e9, 0, 0);
const skidMatrix = new THREE.Matrix4();
const skidTurn = new THREE.Quaternion();
const skidSize = new THREE.Vector3(1, 1, 1);
function leaveSkidMarks() {
  if (car.position.distanceTo(skidLast) < 0.35) return;
  skidLast.copy(car.position);
  skidTurn.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, car.rotation.y);
  for (const side of [-0.78, 0.78]) {
    const spot = car.localToWorld(new THREE.Vector3(side, 0, 0.95));
    spot.y = place(state.distance, state.x).y + 0.02;
    skidMatrix.compose(spot, skidTurn, skidSize);
    skids.setMatrixAt(skidNext, skidMatrix);
    skidNext = (skidNext + 1) % SKID_MAX;
    skids.count = Math.min(SKID_MAX, skids.count + 1);
  }
  skids.instanceMatrix.needsUpdate = true;
}

// A few warm lights that jump to the light strings nearest the car: real lights for every
// string would be too heavy for a phone.
let lampPower = 0;
const streetLamps = Array.from({ length: 6 }, (_, i) => {
  const lamp = new THREE.PointLight(i % 2 ? '#ffc27a' : '#ffe2a8', 0, 16, 1.6);
  scene.add(lamp);
  return lamp;
});
function moveStreetLamps() {
  const near = lampSpots.filter((d) => d > state.distance - 10).sort((a, b) => a - b).slice(0, streetLamps.length);
  streetLamps.forEach((lamp, i) => {
    const spot = near[i];
    // Never switch a light off (visible = false): that makes the graphics card rebuild every
    // material, a visible hiccup. A spare lamp just goes dark.
    lamp.intensity = spot === undefined ? 0 : lampPower;
    if (spot !== undefined) lamp.position.copy(place(spot, i % 2 ? 1.4 : -1.4, 6.2));
  });
}

// Sunny afternoon, Christmas evening or snowfall at dusk. Each row: day, evening, snow.
const DAY_SUN = SUN_OFFSET.clone();
const LOOK = {
  fog: ['#d6e6ee', '#3a3456', '#9aa6bd'],
  fogFar: [140, 140, 80],
  env: [1, 0.2, 0.45],
  hemi: ['#d8ecff', '#5a6aa8', '#c8d6ff'],
  ground: ['#6a5a50', '#2a2030', '#d8dde8'],
  hemiPower: [0.55, 0.4, 0.8],
  sun: ['#ffe2b8', '#ff9a5a', '#cfd8ff'],
  sunPower: [5.5, 0.9, 0.6],
  glow: [0, 1.3, 1.1],
  halo: [0, 0.85, 0.8],
  clouds: ['#ffffff', '#9a7aa0', '#8a92a8'],
  lamps: [0, 14, 12],
  headlight: [0, 60, 55],
  page: ['#9fd3f2', '#2a2648', '#5a6a88'],
};
function setMode(next) {
  const changed = next !== mode;
  mode = next;
  const pick = (row) => LOOK[row][MODES.indexOf(mode)];
  const day = mode === 'day';
  const snowing = mode === 'snow';
  evening.on = !day;
  scene.background = day ? evening.daySky : snowing ? snow.sky : evening.duskSky;
  scene.fog.color.set(pick('fog'));
  scene.fog.near = snowing ? 18 : 40;
  scene.fog.far = pick('fogFar');
  scene.environmentIntensity = pick('env');
  hemi.color.set(pick('hemi'));
  hemi.groundColor.set(pick('ground'));
  hemi.intensity = pick('hemiPower');
  sun.color.set(pick('sun'));
  sun.intensity = pick('sunPower');
  SUN_OFFSET.copy(day ? DAY_SUN : new THREE.Vector3(-16, 6, -22));       // low sun, long shadows
  for (const material of glowing) material.emissiveIntensity = pick('glow');
  for (const halo of evening.halos) halo.opacity = pick('halo');
  for (const bird of evening.birds) bird.visible = day;
  for (const cloud of evening.clouds) cloud.material.color.set(pick('clouds'));
  evening.sunDisc.visible = !snowing;
  evening.sunDisc.material.color.set(day ? '#ffffff' : '#ff8a4a');
  evening.sunDisc.position.y = day ? 60 : 10;
  lampPower = pick('lamps');
  for (const lamp of streetLamps) {   // no lamps by day: lighter for the graphics card
    lamp.visible = lampPower > 0;
    lamp.intensity = lampPower;
  }
  car.headlight.intensity = pick('headlight');
  for (const layer of snow.layers) layer.visible = snowing;
  snow.flakes.visible = snowing;
  for (const roof of snowy) roof.material.color.set(snowing ? '#f2f6ff' : roof.colour);
  ui.mode.textContent = MODE_ICON[mode];
  for (const button of ui.modes.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  document.body.style.background = pick('page');
  if (!day) moveStreetLamps();
  showBest();
  // A new mode is a new race (records are per mode), except during a race with a friend.
  if (changed && state.running && !duel?.open) restart();
}

function rightLimit(distance) {
  const inSquare = track.squares.some((sq) => distance > sq.from + CAR_HALF_WIDTH && distance < sq.to - CAR_HALF_WIDTH);
  return (inSquare ? HALF_STREET + SETBACK : HALF_STREET) - CAR_HALF_WIDTH;
}

function step(dt) {
  let slip = 0;
  const icy = mode === 'snow';
  if (state.running) {
    // On snow the tyres push and brake less, and hold the car far less in the bends: the
    // tail swings out and the car keeps sliding sideways much longer than on dry tarmac.
    if (keys.gas) state.speed += ACCEL * (icy ? 0.8 : 1) * dt;
    else if (keys.brake) state.speed -= (state.speed > 0 ? BRAKE * (icy ? 0.55 : 1) : ACCEL) * dt;
    else state.speed -= Math.sign(state.speed) * Math.min(Math.abs(state.speed), DRAG * dt);
    if (keys.handbrake) state.speed -= Math.sign(state.speed) * Math.min(Math.abs(state.speed), 3 * dt);
    state.speed = Math.max(-MAX_SPEED / 6, Math.min(MAX_SPEED, state.speed));

    // The phone's motion sensor trembles a little: follow it smoothly (about a tenth of a
    // second behind), so the picture does not shake with the hand.
    tilt.smooth += (tilt.value - tilt.smooth) * Math.min(1, dt * 14);
    const steer = tilt.on ? tilt.smooth : (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const turn = Math.min(1, Math.abs(state.speed) / 3) * Math.sign(state.speed);
    state.heading += steer * TURN_RATE * turn * (keys.handbrake ? 1.5 : 1) * dt;

    // Drift: the tyres pull the direction of travel towards the nose. Fast, or with the
    // handbrake on, they hold less, so the tail slides out and the car moves sideways.
    const hold = (keys.handbrake ? 1.4 : 3.5 + 12 / (1 + Math.abs(state.speed) * 0.5)) * (icy ? 0.16 : 1);
    if (state.speed < 0) state.course = state.heading;
    else state.course += (state.heading - state.course) * Math.min(1, hold * dt);
    slip = state.heading - state.course;
    state.speed -= Math.sign(state.speed) * Math.min(Math.abs(state.speed), Math.abs(Math.sin(slip)) * (icy ? 2 : 7) * dt);

    const wasInSquare = state.x > HALF_STREET - CAR_HALF_WIDTH;
    state.x += Math.sin(state.course) * state.speed * dt;
    // On a bend the inside lane is shorter: the same speed covers more of the street there.
    const bend = at(state.distance + 0.5).angle - at(state.distance - 0.5).angle;
    let distance = state.distance + Math.cos(state.course) * state.speed * dt / Math.max(0.4, 1 - state.x * bend);
    // Side wall at the end of the little square: the car stops there and slides back into the
    // street along the wall, instead of standing still against it.
    const squareWall = wasInSquare && rightLimit(distance) < state.x;
    if (squareWall) {
      distance = state.distance;
      state.x = Math.max(rightLimit(distance + 1), state.x - Math.max(2, Math.abs(state.speed)) * dt);
    }
    distance = Math.max(-RUN_IN + 2, Math.min(track.finish + RUN_OUT - 4, distance));
    // Where the street bends, a car that does not steer keeps going straight and drifts to the outside.
    const turned = at(distance).angle - at(state.distance).angle;
    state.heading -= turned;
    state.course -= turned;
    state.distance = distance;

    // Walls: the first touch takes away two thirds of the speed, scraping along keeps braking.
    const limitRight = rightLimit(state.distance);
    const limitLeft = -(HALF_STREET - CAR_HALF_WIDTH);
    if (squareWall || state.x > limitRight || state.x < limitLeft) {
      // Pushed 3 cm off the wall, so the car does not stay glued to it frame after frame.
      state.x = Math.max(limitLeft + 0.03, Math.min(limitRight - 0.03, state.x));
      if (!state.touching) {
        sound.hit(Math.abs(state.speed) / MAX_SPEED * 2);
        state.speed *= 0.35;
        state.shake = 0.35;
      } else {
        // Scraping brakes less than the engine pulls, so holding the gas always gets you going again.
        state.speed -= Math.sign(state.speed) * Math.min(Math.abs(state.speed), ACCEL * 0.6 * dt);
      }
      state.heading = Math.abs(state.heading) < 0.02 ? 0 : state.heading * 0.5;
      state.course = state.heading;
      state.touching = true;
    } else if (state.x < limitRight - 0.15 && state.x > limitLeft + 0.15) {
      state.touching = false;   // clearly away from the wall: the next touch is a new hit
    }

    // Potholes: a jolt, a little twist and less speed.
    POTHOLES.forEach(([holeAt, holeX], index) => {
      if (index !== state.lastHole && Math.abs(state.distance - holeAt) < 0.6 && Math.abs(state.x - holeX) < 1.05 && Math.abs(state.speed) > 1) {
        state.lastHole = index;
        sound.hit(0.35, false);
        state.speed *= 0.7;
        state.bounce = 0.3;
        state.shake = Math.max(state.shake, 0.2);
        state.heading += (state.x > holeX ? 1 : -1) * 0.08;
      }
    });

    if (!state.done) {
      if (state.distance > 0) state.time += dt;
      if (state.distance >= track.finish) finishRace();
    }
  }

  car.position.copy(place(state.distance, state.x));
  if (state.bounce > 0) {
    state.bounce = Math.max(0, state.bounce - dt);
    car.position.y += Math.sin((state.bounce / 0.3) * Math.PI) * 0.16;
  }
  car.rotation.y = -(at(state.distance).angle + state.heading);
  car.rotation.z = Math.max(-0.08, Math.min(0.08, slip * 0.15));     // the body leans out in a slide
  const sliding = state.running && Math.abs(state.speed) > 3 && (Math.abs(slip) > 0.12 || keys.handbrake);
  if (sliding) leaveSkidMarks();
  sound.update({
    running: state.running && !state.done,
    speedRatio: Math.abs(state.speed) / MAX_SPEED,
    gas: state.running && keys.gas,
    slide: sliding ? Math.min(1, Math.abs(slip) * 4 + (keys.handbrake ? 0.5 : 0)) : 0,
  });
  for (const wheel of car.wheels) wheel.rotation.x -= state.speed * dt / 0.34;
  sun.target.position.copy(car.position);
  sun.position.copy(car.position).add(SUN_OFFSET);

  const back = 5.5;
  const target = place(
    state.distance - Math.cos(state.heading) * back,
    Math.max(-HALF_STREET + 0.6, Math.min(HALF_STREET - 0.6, state.x - Math.sin(state.heading) * back)),
    2.4,
  );
  camera.position.lerp(target, Math.min(1, dt * 5));
  camera.lookAt(place(state.distance + 3, state.x, 1.2));
  if (state.shake > 0) {
    state.shake = Math.max(0, state.shake - dt);
    camera.position.x += (Math.random() - 0.5) * state.shake * 0.6;
    camera.position.y += (Math.random() - 0.5) * state.shake * 0.6;
  }
  if (evening.on) moveStreetLamps();
  if (icy) moveSnow(dt);
  updateDuel(dt);

  for (const item of drifting) {
    item.mesh.quaternion.copy(camera.quaternion);   // always facing the player, also after the turn
    item.mesh.position.x += item.speed * dt;
    if (item.mesh.position.x > item.span) item.mesh.position.x = -item.span;
    if (item.flap !== undefined) item.mesh.scale.y = 0.55 + 0.45 * Math.sin(performance.now() / 120 + item.flap);
  }

  ui.time.textContent = state.time.toFixed(1);
  ui.speed.textContent = Math.round(Math.abs(state.speed) * 3.6);
}

let last = performance.now();
// Sharp screens (laptops, phones) have up to 4 times the pixels to draw. If the game runs
// slower than about 45 frames a second, draw a little fewer pixels, never below the screen's own size.
const quality = { frames: 0, slow: 0 };
function adaptResolution(seconds) {
  if (!state.running) return;
  quality.frames++;
  if (seconds > 1 / 45) quality.slow++;
  if (quality.frames < 90) return;
  const ratio = renderer.getPixelRatio();
  if (quality.slow > 45 && ratio > 1) {
    renderer.setPixelRatio(Math.max(1, ratio - 0.25));
    resize();
  } else if (quality.slow > 45 && sun.shadow.mapSize.x > 1024) {
    // Still slow at the screen's own size: slightly softer sun shadows, half the work.
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
  }
  quality.frames = 0;
  quality.slow = 0;
}

// Add ?fps to the address to see frames per second, drawing size and graphics card (all local).
const fpsMeter = new URLSearchParams(location.search).has('fps') ? document.createElement('div') : null;
if (fpsMeter) {
  fpsMeter.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:20;padding:4px 8px;border-radius:8px;background:#000a;color:#fff;font:12px monospace;pointer-events:none;white-space:pre';
  document.body.append(fpsMeter);
  const gl = renderer.getContext();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  fpsMeter.gpu = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
  fpsMeter.frames = [];
  Object.assign(fpsMeter, { worst: 0, work: 0, long: 0 });
}
function showFps(now) {
  // Longest gap between two frames, and how many gaps were over 40 ms (a jerk the eye sees), since the start.
  const gap = now - (fpsMeter.frames.at(-1) ?? now);
  fpsMeter.worst = Math.max(fpsMeter.worst, gap);
  if (state.running && gap > 40) fpsMeter.long++;
  fpsMeter.frames.push(now);
  while (fpsMeter.frames[0] < now - 1000) fpsMeter.frames.shift();
  if (fpsMeter.frames.length % 15) return;
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  fpsMeter.textContent = `${fpsMeter.frames.length} fps · ${size.x}×${size.y} · ombre ${sun.shadow.mapSize.x}\n`
    + `scatti ${fpsMeter.long} · peggiore ${Math.round(fpsMeter.worst)} ms · lavoro ${fpsMeter.work.toFixed(1)} ms · oggetti ${renderer.info.render.calls}\n${fpsMeter.gpu}`;
  fpsMeter.worst = 0;
}

// The loading screen stays until every facade the game keeps is painted and on the graphics card
// (the whole route, on computers and phones alike), so the race never jerks
// while pictures are still being sent. The bar fills with the real progress and a countdown
// guesses the seconds left from the speed so far.
const loader = document.getElementById('loader');
const loaderText = document.getElementById('loaderText');
const loaderBar = loader?.querySelector('.bar i');
const loaderStart = performance.now();
// The sun's shadow only covers the stretch around the car, so a kind of object first met further on
// would make the graphics card prepare its shadow program mid-race (a jerk of a tenth of a second).
// One shadow pass over the whole route behind the loading screen prepares them all in advance.
function warmUpShadows() {
  const view = sun.shadow.camera;
  const saved = { left: view.left, right: view.right, top: view.top, bottom: view.bottom, near: view.near, far: view.far };
  Object.assign(view, { left: -400, right: 400, top: 400, bottom: -400, near: -1000, far: 1000 });
  view.updateProjectionMatrix();
  renderer.compile(scene, camera);
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  Object.assign(view, saved);
  view.updateProjectionMatrix();
}
function hideLoaderWhenReady() {
  if (!loader || loader.classList.contains('done')) return;
  const ready = facades.filter((facade) => facade.material.map !== BLANK).length;
  if (ready < facades.length || uploads.length) {
    const share = ready / Math.max(1, facades.length);
    loaderBar.style.animation = 'none';
    loaderBar.style.width = `${Math.round(share * 100)}%`;
    if (ready > 0) {
      const seconds = Math.max(1, Math.ceil((performance.now() - loaderStart) / 1000 * (1 - share) / share));
      loaderText.textContent = t('loading.left', { seconds });
    }
    return;
  }
  warmUpShadows();
  loader.classList.add('done');
  setTimeout(() => loader.remove(), 600);
}

function frame(now) {
  const begun = performance.now();
  if (fpsMeter) showFps(now);
  hideLoaderWhenReady();
  adaptResolution((now - last) / 1000);
  step(Math.min(0.05, (now - last) / 1000));
  // Behind the loading screen or the menu nobody sees a missed frame: send many pictures at once.
  for (let i = state.running ? 1 : 12; i > 0; i--) uploadOneFacade();
  last = now;
  if (PHONE) renderer.shadowMap.needsUpdate = (shadowTurn ^= 1) === 1;
  renderer.render(scene, camera);
  // Time this frame took the game's own code (not the graphics card), smoothed.
  if (fpsMeter) fpsMeter.work += (performance.now() - begun - fpsMeter.work) * 0.1;
  requestAnimationFrame(frame);
}

track = buildStreet();
paintFacades();
car = buildCar();
camera.position.set(0, 2.4, 10);
applyTexts();
onLangChange(() => { if (touchPhone) setTilt(tilt.on); });
setMode('evening');
window.merateCup = { state, track, at, step, paintFacades, keys, scene, sun, renderer, camera, setMode, getMode: () => mode, tilt, onMotion, setTilt, skids, rival, getDuel: () => duel, usePasted };   // lets a test read and drive the game
requestAnimationFrame(frame);
