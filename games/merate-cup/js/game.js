// Merate Christmas Race (folder merate-cup): one stretch of street in the centre of Merate.
// The buildings are drawn by code in js/facades.js, traced from our own photos.
// Axes at the start line: the car drives towards -z, the right side of the street is +x.
// From there the street follows the real middle line of the road (see STREET_LINE).
import * as THREE from '../vendor/three.module.js';
import { BUILDING_HEIGHT, LEFT, RIGHT, drawBuilding, fillerBuilding } from './facades.js';
import { TOWN } from './town.js';
import { createDuel, readLink, passReplyToWaitingTab, listenForReply } from './duel.js';
import { drawQr } from './qr.js';
import { t, applyTexts, onLangChange, toggleLang } from './i18n.js';
import { createSound } from './sound.js';
import { createCelebration } from './finish.js';

const sound = createSound();

const HALF_STREET = 3;        // metres from the middle of the road to each wall
const SETBACK = 7;            // how far back the little square goes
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
renderer.domElement.setAttribute('role', 'img');
renderer.domElement.dataset.i18nLabel = 'canvas';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#9fd3f2');
scene.fog = new THREE.Fog('#d6e6ee', 40, 140);
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 520);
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
// Porphyry cubes in staggered rows, 8 per metre at 128 pixels a metre: the road and the paved squares.
function drawSetts(ctx, w, h) {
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
}

// Plain cobbles for a paved side area, `wide` x `long` metres (one 2 m tile repeated).
let settsTile = null;
function setts(wide, long) {
  settsTile ||= canvasTexture(256, 256, drawSetts);
  const map = settsTile.clone();
  map.repeat.set(wide / 2, long / 2);
  map.needsUpdate = true;
  return lit({ map, bumpMap: map, bumpScale: 3, roughness: 0.8 });
}

function roadTexture() {
  const metre = 128;
  const width = HALF_STREET * 2 * metre;
  const trackCentre = 0.85;
  const trackWidth = 0.55;
  return canvasTexture(width, 4 * metre, (ctx, w, h) => {
    drawSetts(ctx, w, h);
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

// Asphalt. The red cycle lane exists only in Via Parini (wide, on the left) and in Via Trento
// (narrow, on the right): `red` says which side, or nothing for plain asphalt.
function asphaltTexture(red) {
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
    if (!red) return;
    const band = red === 'left' ? 0.2 : 0.13;
    const from = red === 'left' ? 0 : w * (1 - band);
    ctx.fillStyle = '#b4483e';
    ctx.fillRect(from, 0, w * band, h);
    for (let i = 0; i < 1500; i++) {                        // the red paint is worn too
      ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.12})`;
      ctx.fillRect(from + Math.random() * w * band, Math.random() * h, 2, 2);
    }
    ctx.fillStyle = '#efefe9';
    ctx.fillRect(red === 'left' ? w * band : from - w * 0.02, 0, w * 0.02, h);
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

// Middle line of the whole lap in metres east / north, in driving order, taken from the local
// street map: from the middle of Piazza Prinetti west along the pedestrian street (Via Collegio
// Manzoni), right into Via Parini, right into Viale Lombardia, on along Via Viganò, right down
// Via Trento and right again through Piazza Prinetti back to the start. The sharp corners are
// rounded to a 6-9 m radius so that a car can take them.
const STREET_LINE = [
  [0.3, -36.5], [-10.4, -35.8], [-16.0, -35.8], [-21.0, -36.3], [-26.4, -37.3], [-35.8, -39.5], [-39.7, -39.4],
  [-53.3, -39.1], [-56.1, -39.0], [-59.4, -38.6], [-62.1, -38.2], [-65.3, -37.5], [-72.0, -35.6], [-83.5, -32.4],
  [-94.3, -29.2], [-101.4, -26.5], [-107.7, -23.0], [-115.6, -19.4], [-125.3, -14.1], [-166.8, 4.2], [-182.3, 12.8],
  [-197.9, 21.0], [-206.4, 24.1], [-209.9, 26.3], [-211.1, 29.4], [-210.0, 33.3], [-203.9, 45.5], [-187.4, 84.5],
  [-171.1, 122.9], [-169.4, 125.6], [-167.2, 127.5], [-164.5, 128.3], [-161.3, 128.2], [-116.5, 120.6], [-81.4, 114.4],
  [-76.9, 113.8], [-37.6, 107.0], [-30.5, 105.8], [-23.0, 104.5], [-20.4, 104.1], [22.1, 96.6], [27.2, 95.8],
  [32.9, 94.8], [62.1, 89.5], [69.6, 89.2], [73.0, 88.4], [75.0, 86.3], [75.5, 82.8], [73.6, 47.6],
  [68.3, 5.6], [68.2, 2.6], [68.7, -4.6], [70.1, -22.0], [72.0, -30.6], [72.0, -34.6], [70.2, -37.3],
  [66.4, -38.7], [50.0, -41.1], [45.8, -41.5], [41.1, -41.5], [36.5, -41.4], [32.2, -41.2], [27.8, -40.9],
  [23.7, -40.5], [20.5, -40.1], [13.2, -39.1],
];
const CORNER_POINT = [-206.4, 24.1];   // where the right turn into Via Parini begins on the map
const CORNER_AT = 142;                 // metres from the old start of the photo route to that point
// Every distance in the game counts from that old start, so the buildings traced from the first
// photos keep their places; the lap starts and ends before it, in the middle of Piazza Prinetti.
const RISE = 2.5;                      // metres Via Parini climbs (rough figure from the phone heights)
const DESCENT_AT = 520;                // Via Trento goes back down to Piazza Prinetti from here
const DROP = 2;                        // metres Via Collegio drops below Piazza Prinetti (rough figure)
const COLLEGIO_FROM = -31;             // where the pedestrian street leaves Piazza Prinetti
const CLIMB = 3;                       // metres Piazza Prinetti climbs from Via Trento to the tower (Dario: at least 3)
const CLIMB_AT = 632;                  // where that climb starts, past the bottom of Via Trento

// Smooths the closed line and stores one point per metre, turned so that the start looks towards -z.
function buildLine() {
  const curve = new THREE.CatmullRomCurve3(STREET_LINE.map(([east, north]) => new THREE.Vector3(east, 0, -north)), true, 'centripetal');
  const count = Math.round(curve.getLength());
  const points = curve.getSpacedPoints(count);   // count + 1 points, the last one on the first
  const step = curve.getLength() / count;
  const corner = new THREE.Vector3(CORNER_POINT[0], 0, -CORNER_POINT[1]);
  let cornerIndex = 0;
  for (let i = 1; i < count; i++) if (points[i].distanceTo(corner) < points[cornerIndex].distanceTo(corner)) cornerIndex = i;
  const start = cornerIndex - Math.round(CORNER_AT / step);
  // The old start of the photo route stays at the centre of the world, looking towards -z.
  const centre = points[start];
  const turn = Math.atan2(points[start + 1].x - points[start - 1].x, -(points[start + 1].z - points[start - 1].z));
  const x = [];
  const z = [];
  for (const point of points) {
    const dx = point.x - centre.x;
    const dz = point.z - centre.z;
    x.push(dx * Math.cos(turn) + dz * Math.sin(turn));
    z.push(-dx * Math.sin(turn) + dz * Math.cos(turn));
  }
  // Direction at every point, counted on without jumps: a whole lap adds one full turn.
  const angle = [];
  for (let i = 0; i <= count; i++) {
    const a = (i - 1 + count) % count;
    const b = (i + 1) % count;
    let value = Math.atan2(x[b] - x[a], -(z[b] - z[a]));
    if (i > 0) value += Math.round((angle[i - 1] - value) / (Math.PI * 2)) * Math.PI * 2;
    angle.push(value);
  }
  return { x, z, angle, start, step, count, turn: angle[count] - angle[0], origin: centre, spin: turn };
}
const line = buildLine();
const LAP = line.count * line.step;          // metres in one lap
const START_LINE = -line.start * line.step;  // the start and finish line in the middle of Piazza Prinetti
const LAP_END = START_LINE + LAP;
// The crowd stands behind barriers on both sides from just before the line to where the car stops.
const CROWD_FROM = LAP_END - 5;
const CROWD_TO = LAP_END + 19;
let celebration = null;
// Any distance brought back into the first lap, 0 .. LAP (where the buildings are listed).
const onLap = (distance) => ((distance % LAP) + LAP) % LAP;
// Metres between two places on the lap, the short way round.
const lapGap = (a, b) => { const gap = onLap(a - b); return Math.min(gap, LAP - gap); };
// The other bends, after the one into Via Parini (CORNER_AT): into Viale Lombardia, into Via Trento
// and into Piazza Prinetti. Asphalt ends at the last one.
const PRINETTI_CORNER = 621;
const CORNERS = [CORNER_AT, 251, 497, PRINETTI_CORNER];
// Porphyry instead of asphalt: across Piazza degli Eroi, and the last metres of Via Trento.
const EROI_FROM = 384;
const EROI_TO = 450;
const TRENTO_STONE = 604;
// Cobbles start already in front of the bank, before the town hall (photo of 21 December 2026).
const VIGANO_STONE = 348;
// Roadworks on the right of Via Trento, just before the Piazza Prinetti bend: the fence stands
// 1.6 m into the street, so the car has only the rest of it (21 December 2026).
const WORKS_FROM = 611;
const WORKS_TO = 627;
const WORKS_LINE = HALF_STREET - 1.6;

// Where the middle of the street is after `distance` metres, and which way it points
// (angle 0 = towards -z, growing when the street turns right). Past the end of the lap it goes round again.
function at(distance) {
  const exact = distance / line.step + line.start;
  const laps = Math.floor(exact / line.count);
  const inside = exact - laps * line.count;
  const i = Math.min(line.count - 1, Math.floor(inside));
  const t = inside - i;
  return {
    x: line.x[i] + (line.x[i + 1] - line.x[i]) * t,
    z: line.z[i] + (line.z[i + 1] - line.z[i]) * t,
    angle: line.angle[i] + (line.angle[i + 1] - line.angle[i]) * t + laps * line.turn,
  };
}

// Height of the street: down the first 80 m of Via Collegio from Piazza Prinetti (seen on site,
// 21 December 2026), up along Via Parini, flat on the top, down again along Via Trento, then up
// again across Piazza Prinetti towards the tower (Dario, 21 December 2026).
const smooth = (value) => { const k = Math.max(0, Math.min(1, value)); return k * k * (3 - 2 * k); };
function heightAt(distance) {
  const d = onLap(distance - START_LINE) + START_LINE;
  return (DROP + CLIMB) * (1 - smooth((d - COLLEGIO_FROM) / 80)) + CLIMB * smooth((d - CLIMB_AT) / 65) + (RISE + DROP) * smooth((d - CORNER_AT - 17) / 60) - RISE * smooth((d - DESCENT_AT) / 90);
}

// World position of a point `lateral` metres to the right of the middle line.
function place(distance, lateral, y = 0) {
  const middle = at(distance);
  return new THREE.Vector3(middle.x + Math.cos(middle.angle) * lateral, y + heightAt(distance), middle.z + Math.sin(middle.angle) * lateral);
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
  // Always build the triangles from the lower offset to the higher one: a strip given the other
  // way round (every square on the left side) faced the ground and showed the grey base instead.
  const flipped = lateralFrom > lateralTo;
  const [near, far] = flipped ? [lateralTo, lateralFrom] : [lateralFrom, lateralTo];
  for (let i = 0; i <= count; i++) {
    const distance = from + (to - from) * i / count;
    const a = place(distance, near, y);
    const b = place(distance, far, y);
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z);
    const v = (distance - from) / tile;
    uvs.push(flipped ? 1 : 0, v, flipped ? 0 : 1, v);   // the texture still starts at lateralFrom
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
const PRINETTI_OPENING = [661.9, 675.9];   // lap distances of the cobbled opening on the left of Piazza Prinetti
const snowCovers = [];   // white sheets over the side lanes and their pavements, shown only when it snows
let snowSheet = null;
// Every facade is painted once behind the loading screen, so nothing is drawn or sent to the
// graphics card during the race (drawing one in the race made phones jerk). The whole lap has
// about 1.5 km of walls, so the pictures are kept smaller: 60% on computers, 45% on phones
// (a fifth of the memory at full size, which a phone would not have).
const FACADE_SHRINK = PHONE ? 0.45 : 0.6;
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
  const index = uploads.reduce((best, item, i) => (lapGap(item.facade.from, state.distance) < lapGap(uploads[best].facade.from, state.distance) ? i : best), 0);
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

// The house on the inside of the Piazza Prinetti bend (AGENZIA) has a sharp corner, not a round
// front (street view of 21 December 2026): its wall runs straight along Via Trento, then straight
// along the square, and the two meet in one edge just behind the kerb.
const SHARP_FROM = 621;
const SHARP_TO = 636;
const sharpCorners = new Map();
function sharpCorner(lateral) {
  if (!sharpCorners.has(lateral)) {
    const a = place(SHARP_FROM, lateral);
    const b = place(SHARP_TO, lateral);
    const inA = a.clone().sub(place(SHARP_FROM - 6, lateral)).normalize();   // straight along Via Trento
    const inB = place(SHARP_TO + 6, lateral).sub(b).normalize();             // straight along the square
    // a + s * inA = b - u * inB
    const det = inA.x * -inB.z + inA.z * inB.x;
    const s = ((b.x - a.x) * -inB.z + (b.z - a.z) * inB.x) / det;
    const q = a.clone().addScaledVector(inA, s);
    q.y = 0;
    const first = Math.hypot(q.x - a.x, q.z - a.z);
    sharpCorners.set(lateral, { a, b, q, share: first / (first + Math.hypot(b.x - q.x, b.z - q.z)) });
  }
  return sharpCorners.get(lateral);
}
// Where a wall stands: on the street's line, except along that sharp corner.
function wallPoint(distance, lateral, y) {
  if (lateral < HALF_STREET + 0.4 || distance <= SHARP_FROM || distance >= SHARP_TO) return place(distance, lateral, y);
  const { a, b, q, share } = sharpCorner(lateral);
  const f = (distance - SHARP_FROM) / (SHARP_TO - SHARP_FROM);
  const point = f < share ? a.clone().lerp(q, f / share) : q.clone().lerp(b, (f - share) / (1 - share));
  point.y = y + heightAt(distance);
  return point;
}
function addPanel(material, sign, offset, startDistance, length, bottom, height) {
  const positions = [];
  const uvs = [];
  const index = [];
  const count = Math.ceil(length / 2);
  const steps = Array.from({ length: count + 1 }, (_, i) => i / count);
  // a point exactly on the sharp corner, so that its edge stays crisp
  if (sign > 0) {
    const edge = (SHARP_FROM + (SHARP_TO - SHARP_FROM) * sharpCorner(offset).share - startDistance) / length;
    if (edge > 0 && edge < 1 && offset >= HALF_STREET + 0.4) steps.splice(steps.findIndex((t) => t > edge), 0, edge);
  }
  steps.forEach((t, i) => {
    const low = wallPoint(startDistance + length * t, sign * offset, bottom);
    positions.push(low.x, low.y, low.z, low.x, low.y + height, low.z);
    const u = sign < 0 ? t : 1 - t;   // the drawing reads left to right as seen from the road
    uvs.push(u, 0, u, 1);
    if (i < steps.length - 1) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  });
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
  // In short pieces, so that on a bend the eaves follow the street and never cut across it.
  const pieces = Math.max(1, Math.ceil(building.length / 2.5));
  const each = building.length / pieces;
  for (let i = 0; i < pieces; i++) {
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.35, each + 0.2), roofMaterial);
    roof.castShadow = true;
    const middle = startDistance + (i + 0.5) * each;
    putOnStreet(roof, middle, sign * (offset + 0.2), BUILDING_HEIGHT + 0.17);
    roof.position.copy(wallPoint(middle, sign * (offset + 0.2), BUILDING_HEIGHT + 0.17));   // along the sharp corner too
  }
}

// Flat wall across the street direction: closes the side of a square, between two depths
// (metres back from the kerb).
function addSideWall(sign, distance, colour, inner, outer) {
  const wall = new THREE.Mesh(
    new THREE.PlaneGeometry(outer - inner, BUILDING_HEIGHT),
    lit({ color: colour, side: THREE.DoubleSide }),
  );
  wall.castShadow = wall.receiveShadow = true;
  putOnStreet(wall, distance, sign * (HALF_STREET + (inner + outer) / 2), BUILDING_HEIGHT / 2);
}
// How far back from the kerb a building stands: setback true is the usual little square.
const depthOf = (building) => (building.setback === true ? SETBACK : building.setback || 0);
// Distance of the wall from the middle of the street, on one side (sign -1 left, +1 right).
function wallAt(squares, distance, sign) {
  const d = onLap(distance);
  const square = squares.find((sq) => sq.sign === sign && d >= sq.from && d < sq.to);
  return HALF_STREET + (square ? square.depth : 0);
}

// A broad-leaved tree standing on the ground: the trunk goes well into the crown, so it can never
// look as if it floats. `size` 1 is about 6 m tall.
const treeParts = {};
function plantTree(point, size = 1, colour = '#4f7d3c') {
  treeParts.trunk ||= new THREE.CylinderGeometry(0.16, 0.24, 1, 7);
  treeParts.crown ||= new THREE.IcosahedronGeometry(1, 1);
  treeParts.wood ||= lit({ color: '#6f4a30', roughness: 0.9 });
  treeParts[colour] ||= lit({ color: colour, roughness: 1 });
  const trunk = new THREE.Mesh(treeParts.trunk, treeParts.wood);
  trunk.scale.set(size, 3.6 * size, size);
  trunk.position.set(point.x, point.y + 1.8 * size, point.z);
  const crown = new THREE.Mesh(treeParts.crown, treeParts[colour]);
  crown.scale.set(2.2 * size, 2.0 * size, 2.2 * size);
  crown.position.set(point.x, point.y + 4.4 * size, point.z);
  trunk.castShadow = crown.castShadow = true;
  scene.add(trunk, crown);
}
const addTree = (distance, lateral, size, colour) => plantTree(place(distance, lateral), size, colour);
// A big cedar like the one in front of the town hall (photos of 21 December 2026): a bare dark
// trunk, then wide flat layers of blue-green needles, narrower towards the top.
function addCedar(distance, lateral, height = 15) {
  const wood = lit({ color: '#4a3a30', roughness: 0.9 });
  const needles = lit({ color: '#3a5546', roughness: 1 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, height * 0.8, 8), wood);
  trunk.castShadow = true;
  putOnStreet(trunk, distance, lateral, height * 0.4);
  for (let i = 0; i < 6; i++) {
    const tier = new THREE.Mesh(new THREE.ConeGeometry(6.2 - i * 0.85, height * 0.13, 11), needles);
    tier.castShadow = true;
    putOnStreet(tier, distance, lateral, height * (0.34 + i * 0.12)).rotation.y += i;   // turned, so the layers do not line up
  }
}
// A clipped hedge with a top and two sides, following the street.
function addHedge(from, to, lateralA, lateralB, height) {
  const leaves = lit({ color: '#3f6f34', roughness: 1, side: THREE.DoubleSide });
  addStrip(from, to, lateralA, lateralB, height, leaves, 2);
  for (const lateral of [lateralA, lateralB]) addPanel(leaves, 1, lateral, from, to - from, 0, height);
}
// A black iron railing along the kerb of a small park (seen on site, 21 December 2026): a rail on
// top and one low down, thin bars between them, a post every 2 m. Drawn on a see-through panel.
let railingBars = null;
// Grey crowd barriers of race day (21 December 2026).
let barrierBars = null;
function crowdBarrierBars() {
  return barrierBars ||= canvasTexture(128, 64, (ctx, w, h) => {
    ctx.fillStyle = '#a9aeb3';
    ctx.fillRect(0, 4, w, 5);
    ctx.fillRect(0, h - 16, w, 4);
    ctx.fillRect(2, 4, 5, h - 4);
    ctx.fillRect(w - 7, 4, 5, h - 4);
    for (let x = 14; x < w - 8; x += 10) ctx.fillRect(x, 6, 2, h - 20);
  });
}
// A railing along the kerb that follows the curve of the street: black iron by default, or the
// grey crowd barriers that close the side streets at the bends.
// Black iron bars of the park railings and the tower's top floor.
function ironBars() {
  return railingBars ||= canvasTexture(128, 64, (ctx, w, h) => {
    ctx.fillStyle = '#1b1d1c';
    ctx.fillRect(0, 2, w, 5);             // top rail
    ctx.fillRect(0, h - 10, w, 4);        // bottom rail
    for (let x = 4; x < w; x += 9) ctx.fillRect(x, 2, 2, h - 8);
    ctx.fillRect(0, 0, 6, h);             // post
  });
}
function addRailing(from, to, lateral, height, crowd = false) {
  const bars = (crowd ? crowdBarrierBars() : ironBars()).clone();
  bars.repeat.set(Math.max(1, Math.round((to - from) / (crowd ? 2.2 : 2))), 1);
  bars.needsUpdate = true;
  addPanel(lit({ map: bars, alphaTest: 0.5, side: THREE.DoubleSide, metalness: crowd ? 0.4 : 0.5, roughness: 0.5 }), 1, lateral, from, to - from, 0, height);
}
// One street that leaves the lap at a crossing and goes on out of sight. `heading` is the way it
// points (same angle as the lap); houses are {from, to, height, colour, off} in metres along it.
let armWindows = null;
const arms = [];
function addArm(origin, heading, { start = 4, length = 60, width = 7, surface = '#5f5e63', left = [], right = [], end = null, trees = 0, boxes = [], plants = [], hedge = null, barrier = length > 0 }) {
  armWindows ||= canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#b9b2a6';
    ctx.fillRect(0, h - 14, w, 14);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        const x = 34 + col * 128;
        const y = 22 + row * 80;
        ctx.fillStyle = row === 2 ? '#5a4634' : '#3b4650';
        ctx.fillRect(x + 14, y, 32, row === 2 ? 62 : 46);
        if (row < 2) { ctx.fillStyle = '#6d5a48'; ctx.fillRect(x, y, 14, 46); ctx.fillRect(x + 46, y, 14, 46); }
      }
    }
  });
  const o = at(origin);
  const group = new THREE.Group();
  group.position.set(o.x, heightAt(origin), o.z);
  group.rotation.y = -heading;
  const add = (mesh, x, y, z) => { mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true; group.add(mesh); return mesh; };
  if (length > 0) {
    // 'setts': cobbled wall to wall, no separate pavements (a pedestrian lane or square).
    const paved = surface === 'setts';
    const across = paved ? width + 3.6 : width;
    const road = new THREE.Mesh(new THREE.PlaneGeometry(across, length), paved ? setts(across, length) : lit({ color: surface, roughness: 0.9 }));
    road.rotation.x = -Math.PI / 2;
    add(road, 0, 0.004, -(start + length / 2));
    if (!paved) for (const x of [-(width / 2 + 0.9), width / 2 + 0.9]) {   // pavements
      const walk = new THREE.Mesh(new THREE.PlaneGeometry(1.8, length), lit({ color: '#8f8b86' }));
      walk.rotation.x = -Math.PI / 2;
      add(walk, x, 0.006, -(start + length / 2));
    }
    snowSheet ||= lit({ color: '#eef3fb', roughness: 1 });
    const cover = new THREE.Mesh(new THREE.PlaneGeometry(width + 3.6, length), snowSheet);
    cover.rotation.x = -Math.PI / 2;
    add(cover, 0, 0.012, -(start + length / 2)).castShadow = false;
    cover.visible = false;
    snowCovers.push(cover);
  }
  const block = (x, z, wide, long, height, colour) => {
    const material = lit({ color: colour, roughness: 0.9 });
    if (height > 3.5) {
      material.map = armWindows.clone();
      material.map.repeat.set(Math.max(1, Math.round(Math.max(wide, long) / 7)), Math.max(1, Math.round(height / 9)));
      material.map.needsUpdate = true;
    }
    add(new THREE.Mesh(new THREE.BoxGeometry(wide, height, long), material), x, height / 2, z);
    if (height > 3.5) add(new THREE.Mesh(new THREE.BoxGeometry(wide + 0.6, 0.35, long + 0.6), lit({ color: '#8a4b36', roughness: 0.8 })), x, height + 0.17, z);
  };
  if (barrier) {
    // The race is on: grey crowd barriers close the side street across its mouth (21 December 2026).
    const span = width + 3.6;
    const bars = crowdBarrierBars().clone();
    bars.repeat.set(Math.max(1, Math.round(span / 2.2)), 1);
    bars.needsUpdate = true;
    add(new THREE.Mesh(new THREE.PlaneGeometry(span, 1.15), lit({ map: bars, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.4, roughness: 0.5 })), 0, 0.58, -start);
  }
  for (const [sign, houses] of []) {
    for (const house of houses) {
      const deep = house.height > 3.5 ? 9 : 0.5;
      block(sign * (width / 2 + 1.8 + (house.off || 0) + deep / 2), -(house.from + house.to) / 2, deep, house.to - house.from, house.height, house.colour);
    }
  }
  if (false && end) block(end.x || 0, -(start + length + 5), end.width || 26, 10, end.height, end.colour);
  for (const box of []) block(box.x, -box.z, box.wide, box.long, box.height, box.colour);
  scene.add(group);
  const reach = Math.max(0, ...[...left, ...right].map((house) => width / 2 + 11 + (house.off || 0)), ...boxes.map((box) => Math.abs(box.x) + box.wide / 2));
  arms.push({ origin: group.position.clone(), heading, half: Math.max(reach, width / 2 + 3) + 8, far: start + length + 18 });
  // Trees are placed in world space through the group, so that they share addTree.
  const world = (x, z) => new THREE.Vector3(x, 0, -z).applyAxisAngle(new THREE.Vector3(0, 1, 0), -heading).add(group.position);
  const plant = (x, z, size) => plantTree(world(x, z), size);
  if (false) for (let z = start + 6; z < start + length - 2; z += trees) for (const x of [-(width / 2 + 0.9), width / 2 + 0.9]) plant(x, z, 1.25);
  for (const [x, z, size = 1] of []) plant(x, z, size);
  // A tall clipped hedge along one side with a row of big dark trees behind it (seen on site).
  if (hedge) {
    const x = hedge.side * ((surface === 'setts' ? width + 3.6 : width) / 2 + 0.7);
    add(new THREE.Mesh(new THREE.BoxGeometry(1.4, hedge.height, length), lit({ color: '#34552d', roughness: 1 })), x, hedge.height / 2, -(start + length / 2));
    for (let z = start + 5; z < start + length; z += 8) plantTree(world(x + hedge.side * 4, z), 1.6, '#2f4a2c');
  }
}

// The round tower of Piazza Prinetti, at the end of the stone palace (photo of 21 December 2026):
// a grey stone foot, red brick almost to the top with stone bands and small framed windows, a
// jutting crown on corbels, a pale top floor with an iron railing and a wide dark roof.
function addTower() {
  // On the open street map the palace comes out to the edge of the road at its west end: the tower stands there.
  const d = 731.5;
  const lateral = -(HALF_STREET + 0.4 + 3.6);
  const centre = place(d, lateral, 0);
  const street = place(d, 0, 0).sub(centre);
  const facing = Math.atan2(street.z, street.x);   // world angle from the tower towards the street
  const material = (colour, map) => lit({ color: colour, roughness: 0.95, map });
  const part = (geometry, colour, y, map) => {
    const mesh = new THREE.Mesh(geometry, typeof colour === 'string' ? material(colour, map) : colour);
    mesh.castShadow = mesh.receiveShadow = true;
    return putOnStreet(mesh, d, lateral, y);
  };
  // something stuck on the wall at `angle` (world), `radius` from the axis, turned to face out
  const onWall = (geometry, colour, y, angle, radius) => {
    const mesh = part(geometry, colour, y);
    mesh.position.x = centre.x + Math.cos(angle) * radius;
    mesh.position.z = centre.z + Math.sin(angle) * radius;
    mesh.rotation.set(0, -angle, 0);
    return mesh;
  };
  const bricks = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#b0664c';
    ctx.fillRect(0, 0, w, h);
    for (let row = 0; row < 32; row++) {
      for (let col = 0; col < 8; col++) {
        const tone = ['#a85c44', '#b86a4e', '#9c5640', '#c07456', '#ad6248'][(row * 3 + col * 7) % 5];
        ctx.fillStyle = tone;
        ctx.fillRect(col * 32 + (row % 2) * 16 + 1, row * 8 + 1, 30, 6);
      }
    }
  });
  bricks.repeat.set(10, 14);
  bricks.needsUpdate = true;
  part(new THREE.CylinderGeometry(3.75, 4.15, 2.6, 32), '#8c8378', 1.3);                 // stone foot, wider at the ground
  part(new THREE.CylinderGeometry(3.95, 3.95, 0.3, 32), '#a39a8c', 2.7);
  part(new THREE.CylinderGeometry(3.55, 3.7, 23.4, 32), '#ffffff', 14.4, bricks);          // brick shaft
  for (const y of [9.4, 16.6, 22.4]) part(new THREE.CylinderGeometry(3.72, 3.72, 0.28, 32), '#b9a58a', y);   // stone bands
  // the crown: a brick ring jutting out on small corbels
  for (let k = 0; k < 24; k++) onWall(new THREE.BoxGeometry(0.55, 0.9, 0.4), '#9c5640', 26.3, k * Math.PI / 12, 3.7);
  part(new THREE.CylinderGeometry(4.15, 3.85, 1.2, 32), '#a85c44', 27.3);
  part(new THREE.CylinderGeometry(4.2, 4.2, 0.25, 32), '#b9a58a', 28.0);
  part(new THREE.CylinderGeometry(3.85, 3.85, 3.4, 32), '#ddd3c1', 29.8);                 // pale top floor
  const rail = ironBars().clone();
  rail.repeat.set(14, 1);
  rail.needsUpdate = true;
  part(new THREE.CylinderGeometry(4.15, 4.15, 0.9, 32, 1, true), lit({ map: rail, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.5 }), 28.6);
  part(new THREE.CylinderGeometry(4.9, 4.9, 0.4, 32), '#3a2a22', 31.7);                   // wide eave
  part(new THREE.ConeGeometry(4.7, 1.5, 32), '#5a3a2c', 32.65);
  // the top floor: tall windows with pale frames all round
  for (let k = 0; k < 8; k++) {
    const angle = facing + k * Math.PI / 4;
    onWall(new THREE.BoxGeometry(0.2, 1.8, 1.1), '#efe9dc', 29.8, angle, 3.85);
    onWall(new THREE.BoxGeometry(0.22, 1.5, 0.8), '#2a2622', 29.8, angle, 3.86);
  }
  // the shaft: small square windows with stone frames, in loose columns, and a few slits
  const windows = [[4.2, -0.5], [6.8, 0.15], [11.0, -0.25], [13.6, 0.35], [18.8, 0], [21.0, -0.6], [24.4, 0.25],
    [5.4, 1.1], [12.2, 1.4], [19.6, 1.0], [8.2, -1.3], [15.2, -1.1], [23.0, -1.5], [10.0, 2.4], [20.0, -2.4], [14.0, 3.1]];
  for (const [y, turn] of windows) {
    const angle = facing + turn;
    onWall(new THREE.BoxGeometry(0.18, 1.15, 0.95), '#d9cfbd', y, angle, 3.62);
    onWall(new THREE.BoxGeometry(0.2, 0.8, 0.6), '#2a2622', y, angle, 3.63);
  }
  for (const [y, turn] of [[7.6, 0.6], [17.6, -0.8], [25.0, 1.7], [9.0, -2.0], [21.8, 2.0]]) {
    onWall(new THREE.BoxGeometry(0.2, 0.7, 0.2), '#2a2622', y, facing + turn, 3.62);
  }
}

// The far view all round the town: the Brianza hills, a line of trees and distant roofs, painted on
// a wide ring so that the ground never ends in an empty haze.
let horizon = null;
function addHorizon() {
  const map = canvasTexture(4096, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const wave = (x, a, b, c) => Math.sin(x * a) * 0.5 + Math.sin(x * b + 1.7) * 0.3 + Math.sin(x * c + 4.1) * 0.2;
    const ridge = (base, tall, a, b, c, colour) => {
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 4) { const t = x / w * Math.PI * 2; ctx.lineTo(x, h - base - tall * (0.5 + 0.5 * wave(t, a, b, c))); }
      ctx.lineTo(w, h);
      ctx.fill();
    };
    ridge(120, 70, 3, 7, 13, '#a9b9cc');    // mountains
    ridge(95, 40, 2, 5, 11, '#8fa888');     // hills
    ridge(70, 22, 9, 23, 41, '#5f8052');    // trees
    for (let i = 0; i < 150; i++) {          // roofs between the trees
      const x = (i * 197) % w;
      const tall = 26 + (i * 7) % 22;
      const wide = 34 + (i * 13) % 30;
      ctx.fillStyle = ['#e9dcc0', '#e6c88a', '#dcb49a', '#e4e0d6', '#e9b84a'][i % 5];
      ctx.fillRect(x, h - 52 - tall, wide, tall + 52);
      ctx.fillStyle = '#8a4b36';
      ctx.fillRect(x - 3, h - 52 - tall - 7, wide + 6, 8);
      ctx.fillStyle = '#4a5560';
      for (let k = 6; k < wide - 8; k += 12) for (let y = 8; y < tall - 6; y += 14) ctx.fillRect(x + k, h - 52 - tall + y, 5, 8);
    }
    ridge(0, 56, 17, 37, 59, '#527448');    // near tree line hides the feet of the houses
  });
  map.repeat.set(1, 1);
  const centre = place(0, 0, 0).add(place(LAP / 2, 0, 0)).multiplyScalar(0.5);
  horizon = new THREE.Mesh(new THREE.CylinderGeometry(238, 238, 60, 64, 1, true), new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.5, side: THREE.BackSide, fog: false }));
  horizon.position.set(centre.x, 28, centre.z);
  scene.add(horizon);
}

// The real town behind the street fronts: every building of the map that does not already stand on
// the lap as a painted front is raised to its real height on its real outline, and every mapped
// tree is planted where it grows. Data: Regione Lombardia and OpenStreetMap (see town.js).
function addTown(squares) {
  const lapPoints = [];
  for (let d = 0; d < LAP; d += 2) { const m = at(d); lapPoints.push({ d, x: m.x, z: m.z, angle: m.angle }); }
  const locate = (x, z) => {
    let best = lapPoints[0];
    let least = Infinity;
    for (const p of lapPoints) { const k = (p.x - x) ** 2 + (p.z - z) ** 2; if (k < least) { least = k; best = p; } }
    return { d: best.d, lateral: (x - best.x) * Math.cos(best.angle) + (z - best.z) * Math.sin(best.angle), reach: Math.sqrt(least) };
  };
  // map metres (east, north) to the game's world, which is shifted and turned (see buildLine)
  const toWorld = (east, north) => {
    const dx = east - line.origin.x;
    const dz = -north - line.origin.z;
    return [dx * Math.cos(line.spin) + dz * Math.sin(line.spin), -dx * Math.sin(line.spin) + dz * Math.cos(line.spin)];
  };
  const colours = ['#e9dcc0', '#e6c88a', '#ecdcb8', '#dcb49a', '#e4e0d6', '#e9b84a', '#d9a88a', '#cfc8ba'];
  const walls = colours.map((colour) => { const map = armWindows.clone(); map.repeat.set(1 / 7, 1 / 9); map.needsUpdate = true; return lit({ color: colour, roughness: 0.9, map }); });
  const roof = lit({ color: '#8a4b36', roughness: 0.8 });
  // Behind the stone palace of Piazza Prinetti (photo of 21 December 2026) the old stone buildings
  // are no taller than its painted front and have no white plaster: no extra floor above the palace.
  const stoneMap = armWindows.clone();
  stoneMap.repeat.set(1 / 9, 1 / 9.5);
  stoneMap.needsUpdate = true;
  const stone = lit({ color: '#a8987e', roughness: 0.95, map: stoneMap });
  // The yellow corner house past the lane (photo of 22 December 2026): ochre plaster on a grey stone
  // foot, two floors of windows with pale closed shutters, a band under the eave. The doors, signs
  // and lamps of its ground floor are separate pieces (see addYellowCorner). One bay is 4 m wide.
  const yellowFront = canvasTexture(128, 304, (ctx, w, h) => {
    const m = h / BUILDING_HEIGHT;                 // pixels per metre of height
    const y = (metres) => h - metres * m;          // canvas row of a height above the ground
    ctx.fillStyle = '#dcaa42';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#8f8a82';
    ctx.fillRect(0, y(0.5), w, 0.5 * m);           // grey stone foot
    ctx.fillStyle = '#c9983a';
    ctx.fillRect(0, y(9.5), w, 0.4 * m);           // band under the eave
    for (const sill of [4.4, 7.2]) {
      ctx.fillStyle = '#b9b3a6';                   // stone surround and sill
      ctx.fillRect(44, y(sill + 1.62), 40, 1.62 * m);
      ctx.fillRect(41, y(sill), 46, 0.12 * m);
      ctx.fillStyle = '#ddd3b8';                   // closed shutters
      ctx.fillRect(47, y(sill + 1.55), 34, 1.5 * m);
      ctx.fillStyle = '#b5a98a';
      for (let row = y(sill + 1.5); row < y(sill + 0.1); row += 4) ctx.fillRect(49, row, 30, 1);
      ctx.fillRect(63.5, y(sill + 1.55), 1, 1.5 * m);
    }
  });
  yellowFront.flipY = false;                       // the extruded walls count their height the other way up
  yellowFront.repeat.set(1 / 4, 1 / BUILDING_HEIGHT);
  yellowFront.offset.y = -1 / BUILDING_HEIGHT;     // the walls start their picture 1 m up: bring its foot down to the street
  const yellow = lit({ color: '#ffffff', roughness: 0.95, map: yellowFront });
  // A hipped roof on any outline: a jutting eave all round, slopes rising to the middle.
  const roofTiles = lit({ color: '#8a4b36', roughness: 0.8, side: THREE.DoubleSide });
  const roofPoints = [];
  const hippedRoof = (ring, base) => {
    const cx = ring.reduce((sum, [x]) => sum + x, 0) / ring.length;
    const cz = ring.reduce((sum, [, z]) => sum + z, 0) / ring.length;
    const eave = ring.map(([x, z]) => { const len = Math.hypot(x - cx, z - cz) || 1; return [x + (x - cx) / len * 0.6, z + (z - cz) / len * 0.6]; });
    eave.forEach(([x, z], i) => { const [x2, z2] = eave[(i + 1) % eave.length]; roofPoints.push(x, base, z, x2, base, z2, cx, base + 2.2, cz); });
  };
  TOWN.volumes.forEach(([tall, flat], n) => {
    const ring = [];
    for (let i = 0; i < flat.length; i += 2) ring.push(toWorld(flat[i], flat[i + 1]));
    const middle = locate(ring.reduce((sum, [x]) => sum + x, 0) / ring.length, ring.reduce((sum, [, z]) => sum + z, 0) / ring.length);
    const byPalace = middle.lateral < 0 && middle.d > 698 && middle.d < 726;
    // the lane past the tower is open (hedge and trees, see addLandmarks): no block across it
    if (middle.lateral < 0 && middle.lateral > -45 && middle.d > 731 && middle.d < 752) return;
    const byLane = middle.lateral < 0 && middle.d >= 752 && middle.d < 770;
    // the yellow corner house is as tall as its painted front, so its three floors fit the walls
    const height = byLane ? BUILDING_HEIGHT : byPalace ? Math.min(tall, BUILDING_HEIGHT) : tall;
    // A point every 4 m along the outline. The game's street is a little wider than the real one,
    // so any point that would stand in front of the lap's own fronts (or on the road) is moved
    // to just behind them: the painted front becomes the skin of the real building.
    const outline = [];
    ring.forEach((p, i) => {
      const q = ring[(i + 1) % ring.length];
      const steps = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 4));
      for (let k = 0; k < steps; k++) outline.push([p[0] + (q[0] - p[0]) * k / steps, p[1] + (q[1] - p[1]) * k / steps]);
    });
    let nearest = { reach: Infinity, d: 0 };
    let moved = 0;
    const fitted = outline.map(([x, z]) => {
      const here = locate(x, z);
      if (here.reach < nearest.reach) nearest = here;
      const side = Math.sign(here.lateral) || 1;
      const limit = wallAt(squares, here.d, side) + 0.35;
      if (here.reach >= limit) return [x, z];
      moved++;
      const p = place(here.d, side * limit, 0);
      return [p.x, p.z];
    });
    if (moved > fitted.length * 0.7) return;   // it stands almost wholly on the street or in a square: left out
    ring.length = 0;
    ring.push(...fitted);
    const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
    geometry.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geometry, [roof, byPalace ? stone : byLane ? yellow : walls[n % walls.length]]);
    mesh.position.y = heightAt(nearest.d);
    mesh.receiveShadow = true;
    scene.add(mesh);
    hippedRoof(ring, mesh.position.y + height);
  });
  // Every roof of the town is one single mesh: one drawing call for all of them.
  const roofGeometry = new THREE.BufferGeometry();
  roofGeometry.setAttribute('position', new THREE.Float32BufferAttribute(roofPoints, 3));
  roofGeometry.computeVertexNormals();
  const roofs = new THREE.Mesh(roofGeometry, roofTiles);
  roofs.castShadow = roofs.receiveShadow = true;
  snowy.push({ material: roofTiles, colour: '#8a4b36' });
  scene.add(roofs);
  addYellowCorner();
  for (const [east, north] of TOWN.trees) {
    const [x, z] = toWorld(east, north);
    const here = locate(x, z);
    if (here.reach < HALF_STREET + 0.6) continue;
    // In front of the town hall our photos (21 December 2026) show only the cedars, the statue and
    // the newsstand: the map's trees there are left out.
    const spot = new THREE.Vector3(x, heightAt(here.d), z);
    const onLeft = place(here.d, -here.reach).distanceTo(spot) < 1;
    if (onLeft && here.d > 392 && here.d < 446) continue;
    plantTree(spot, 1.15 + ((east * 7 + north * 3) % 5 + 5) % 5 * 0.07, '#557f3a');
  }
}

// What makes each place recognisable, checked on the street views of the map: the streets that go
// on at the four corners, the trees of Viale Lombardia and Via Viganò, the town hall square with
// its car park, cedars and newsstand, the fountain square, and real trees behind the garden walls.
function addLandmarks(squares, greenery) {
  const solid = (geometry, material, distance, lateral, y) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    return putOnStreet(mesh, distance, lateral, y);
  };
  // Trees behind the low walls, on a strip of grass.
  const grass = lit({ color: '#4a6b3a', roughness: 1 });
  for (const row of greenery) {
    addStrip(row.from, row.to, row.sign * (row.wall + 0.1), row.sign * (row.wall + 7), 0.012, grass, 4);
    for (let d = row.from + 1.8; d < row.to - 0.5; d += 4.6) addTree(d, row.sign * (row.wall + 2.6 + ((d * 5) % 3) * 0.5), row.tall ? 1.05 : 0.7, row.tall ? '#3f7234' : '#4f7d3c');
  }
  // Viale Lombardia and Via Viganò: big trees on both pavements.
  const hasWalk = (d, sign) => wallAt(squares, d, sign) >= HALF_STREET + 1.9;
  for (const [from, to, step] of []) {
    for (let d = from; d < to; d += step) for (const sign of [-1, 1]) if (hasWalk(d + (sign > 0 ? 4 : 0), sign)) addTree(d + (sign > 0 ? 4 : 0), sign * (HALF_STREET + 1.1), 1.5, '#557f3a');
  }
  // Stone balls along the kerb of the two big squares, with gaps to drive in.
  const ball = new THREE.SphereGeometry(0.3, 12, 8);
  const granite = lit({ color: '#a9a6a0', roughness: 0.7 });
  for (const square of squares.filter((sq) => sq.depth >= 20 && !sq.garden)) {
    for (let d = square.from + 2; d < square.to - 1; d += 2.6) if (Math.floor((d - square.from) / 13) % 2 === 0) solid(ball, granite, d, square.sign * (HALF_STREET + 0.45), 0.28);
  }
  // Town hall square (left): car park at the start, lawn with cedars and clipped cones, newsstand.
  const body = new THREE.BoxGeometry(1.8, 0.75, 4.2);
  const cabin = new THREE.BoxGeometry(1.6, 0.6, 2.2);
  const glassy = lit({ color: '#2a3440', roughness: 0.3 });
  const carColours = ['#e9e7e1', '#b9bcc0', '#a8302a', '#55585c', '#3a3f45', '#d8d8d4'];   // white, grey and red, as in the photos
  // A parked car, nose to the wall (across the street direction).
  const parkCar = (d, lateral, n) => {
    solid(body, lit({ color: carColours[n % carColours.length], roughness: 0.4, metalness: 0.3 }), d, lateral, 0.6).rotation.y += Math.PI / 2;
    solid(cabin, glassy, d, lateral, 1.25).rotation.y += Math.PI / 2;
  };
  // Roadworks in Via Trento before the Piazza Prinetti bend (photo of 21 December 2026): a row of
  // beige site fence panels on the right narrows the street, with a green portable toilet behind it.
  const fencePanel = canvasTexture(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#b8aa90';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#9c8f76';
    for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 3, h);                 // ribs of the sheet
    ctx.fillStyle = '#5c5a55';
    ctx.fillRect(0, 0, 4, h);                                                  // the post between two panels
    ctx.fillStyle = '#3a3530';                                                 // a small lily stamped near the top
    for (const [x, y, rx, ry] of [[128, 22, 3, 8], [121, 25, 3, 5], [135, 25, 3, 5], [128, 31, 7, 1.5]]) {
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }
  });
  fencePanel.repeat.set((WORKS_TO - WORKS_FROM) / 2.4, 1);
  const fence = lit({ map: fencePanel, side: THREE.DoubleSide, roughness: 0.7, metalness: 0.2 });
  addPanel(fence, 1, WORKS_LINE, WORKS_FROM, WORKS_TO - WORKS_FROM, 0.12, 2.0);
  const endPanel = new THREE.BoxGeometry(HALF_STREET + 0.6 - WORKS_LINE, 2.0, 0.04);
  for (const d of [WORKS_FROM, WORKS_TO]) solid(endPanel, fence, d, (WORKS_LINE + HALF_STREET + 0.6) / 2, 1.12);
  const foot = new THREE.BoxGeometry(0.3, 0.12, 0.6);
  const concrete = lit({ color: '#8d8a84', roughness: 0.9 });
  for (let d = WORKS_FROM; d <= WORKS_TO + 0.01; d += 2.4) solid(foot, concrete, d, WORKS_LINE, 0.06);
  solid(new THREE.BoxGeometry(1.1, 2.2, 1.1), lit({ color: '#2f8a4a', roughness: 0.6 }), WORKS_FROM + 4, WORKS_LINE + 0.75, 1.1);
  solid(new THREE.BoxGeometry(1.2, 0.18, 1.2), lit({ color: '#eef0f0', roughness: 0.5 }), WORKS_FROM + 4, WORKS_LINE + 0.75, 2.29);
  // The bank (photo of 21 December 2026): upper floors standing out 1.8 m over the dark glass ground
  // floor, clad in vertical brown panels; in front two raised grass beds with small red bushes, steps
  // up between them, and a young bare tree in a square of grass at the kerb.
  const bankFrom = 353.9;
  const panelled = canvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7a5a44';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = '#4d4a46';
      ctx.fillRect(i * w / 13 + 8, 18, w / 13 - 22, h - 36);
      ctx.fillStyle = '#5f4636';
      ctx.fillRect(i * w / 13 + w / 13 - 10, 0, 4, h);
    }
  });
  const cladding = lit({ map: panelled, roughness: 0.8 });
  const soffit = lit({ color: '#3a3430', roughness: 1 });
  const wall = -(HALF_STREET + 4);
  solid(new THREE.BoxGeometry(1.8, 6.2, 12), [cladding, cladding, soffit, soffit, cladding, cladding], bankFrom + 6, wall + 0.9, 6.4);
  const bed = lit({ color: '#4a6b3a', roughness: 1 });
  const bush = lit({ color: '#8f2f28', roughness: 1 });
  const kerbStone = lit({ color: '#b9b4aa', roughness: 0.8 });
  for (const middle of [bankFrom + 2.4, bankFrom + 9.6]) {
    solid(new THREE.BoxGeometry(2.0, 0.45, 4.0), bed, middle, wall + 1.7, 0.22);
    for (const k of [-1.4, -0.5, 0.4, 1.3]) solid(new THREE.SphereGeometry(0.32, 10, 8), bush, middle + k, wall + 1.6 + (k > 0 ? 0.3 : -0.2), 0.6);
  }
  for (let k = 0; k < 3; k++) solid(new THREE.BoxGeometry(0.5, 0.15 * (k + 1), 3.2), kerbStone, bankFrom + 6, wall + 2.4 - k * 0.5, 0.075 * (k + 1));
  addStrip(bankFrom - 2.8, bankFrom - 1.4, -(HALF_STREET + 0.4), -(HALF_STREET + 1.8), 0.02, bed, 2);
  const bark = lit({ color: '#5a4a3e', roughness: 1 });
  const youngTree = bankFrom - 2.1;
  solid(new THREE.CylinderGeometry(0.05, 0.08, 3.6, 6), bark, youngTree, -(HALF_STREET + 1.1), 1.8);
  for (const [tilt, turn, y] of [[0.5, 0, 2.6], [-0.5, 1.2, 2.9], [0.4, 2.4, 3.2], [-0.4, 3.6, 2.4]]) {
    const twig = solid(new THREE.CylinderGeometry(0.02, 0.035, 1.3, 5), bark, youngTree, -(HALF_STREET + 1.1), y + 0.5);
    twig.rotation.z += tilt;
    twig.rotation.y += turn;
  }
  // The car park after the bank: bays across the street, white lines between them, cars nose in.
  const bayLine = lit({ color: '#e9e6dc', roughness: 0.7 });
  for (let i = 0; i <= 7; i++) addStrip(367.2 + i * 2.7, 367.3 + i * 2.7, -(HALF_STREET + 2.4), -(HALF_STREET + 7.4), 0.015, bayLine, 1);
  [0, 1, 2, 4, 5, 6].forEach((bay, i) => parkCar(368.55 + bay * 2.7, -(HALF_STREET + 5), i));
  // Piazza Prinetti: the two rows of cars parked in front of the stone palace (no tree there in
  // our photos of 19 December 2026).
  let parked = 0;
  for (const [from, to] of [[688, 703], [716, 732]]) for (let d = from; d < to; d += 2.9) parkCar(d, -(HALF_STREET + 6.4), parked++ + 2);
  // In front of the town hall (photos of 21 December 2026): each cedar on a round bed of clipped
  // hedge, a bronze statue on a stone pedestal behind three brownish cone bushes and a low black
  // railing, the green newsstand at the far corner with a tall cypress behind it.
  const stone = lit({ color: '#b9b4aa', roughness: 0.8 });
  const hedge = lit({ color: '#3f6034', roughness: 1 });
  for (const [d, lateral, radius, height] of [[403, -(HALF_STREET + 19), 5.5, 16], [427, -(HALF_STREET + 12), 5.8, 15]]) {
    solid(new THREE.CylinderGeometry(radius, radius + 0.2, 0.7, 28), hedge, d, lateral, 0.35);
    addCedar(d, lateral, height);
  }
  const statueAt = 415;
  const statueSide = -(HALF_STREET + 11);
  solid(new THREE.BoxGeometry(1.4, 1.8, 1.4), stone, statueAt, statueSide, 0.9);
  const bronze = lit({ color: '#3b3a31', roughness: 0.5, metalness: 0.5 });
  solid(new THREE.CylinderGeometry(0.3, 0.42, 1.8, 10), bronze, statueAt, statueSide, 2.7);
  solid(new THREE.SphereGeometry(0.24, 10, 8), bronze, statueAt, statueSide, 3.8);
  addStrip(statueAt - 4, statueAt + 4, statueSide + 2.6, statueSide - 1.6, 0.03, grass, 4);
  const clipped = lit({ color: '#5f5d2e', roughness: 1 });
  const cone = new THREE.ConeGeometry(1.0, 3.0, 12);
  for (const d of [statueAt - 2.6, statueAt, statueAt + 2.6]) solid(cone, clipped, d, statueSide + 1.6, 1.5);
  for (const lateral of [statueSide + 2.7, statueSide - 1.7]) addRailing(statueAt - 4, statueAt + 4, lateral, 0.6);
  // The newsstand: dark kiosk with its shelves of papers, a green awning all round, EDICOLA on it.
  const kioskAt = 440;
  const kioskSide = -(HALF_STREET + 3.2);
  solid(new THREE.BoxGeometry(3.2, 2.5, 4.6), lit({ color: '#2c3431', roughness: 0.6 }), kioskAt, kioskSide, 1.25);
  const awningColour = '#1f7a68';
  solid(new THREE.BoxGeometry(4.4, 0.5, 5.8), lit({ color: awningColour, roughness: 0.6 }), kioskAt, kioskSide, 2.75);
  const kioskSign = canvasTexture(256, 32, (ctx, w, h) => {
    ctx.fillStyle = awningColour;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f4f1ea';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EDICOLA', w / 2, 25);
  });
  kioskSign.wrapS = THREE.ClampToEdgeWrapping;
  const signPanel = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 0.5).rotateY(Math.PI / 2), lit({ map: kioskSign, roughness: 0.6 }));
  putOnStreet(signPanel, kioskAt, kioskSide + 2.22, 2.75);
  const papers = canvasTexture(64, 32, (ctx, w, h) => {
    for (let x = 0; x < w; x += 8) for (let y = 0; y < h; y += 11) {
      ctx.fillStyle = ['#e9e4d6', '#c94a3a', '#e8c24a', '#7aa0c8'][(x / 8 + y) % 4];
      ctx.fillRect(x + 1, y + 1, 6, 9);
    }
  });
  const shelves = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.5).rotateY(Math.PI / 2), lit({ map: papers, roughness: 0.8 }));
  putOnStreet(shelves, kioskAt, kioskSide + 1.62, 1.2);
  const cypress = new THREE.Mesh(new THREE.ConeGeometry(1.3, 11, 10), lit({ color: '#2c4a2e', roughness: 1 }));
  cypress.castShadow = true;
  putOnStreet(cypress, 445, -(HALF_STREET + 9), 5.5);
  // Across the street, Piazza degli Eroi: in the middle a round stone base with a low hedge, and on
  // it the white wire cone that stands there at Christmas; stone benches in front of the offices.
  const middle = HALF_STREET + 12;
  solid(new THREE.CylinderGeometry(4.2, 4.4, 0.45, 32), stone, 423, middle, 0.22);
  solid(new THREE.CylinderGeometry(3.4, 3.4, 0.5, 32), hedge, 423, middle, 0.7);
  const wire = new THREE.Mesh(new THREE.ConeGeometry(2.4, 8, 14, 6, true), new THREE.MeshBasicMaterial({ color: '#f4f6f8', wireframe: true, toneMapped: false }));
  putOnStreet(wire, 423, middle, 4.95);
  lampSpots.push(423);
  const bench = new THREE.BoxGeometry(0.6, 0.45, 2.2);
  for (const d of [409, 415, 421]) solid(bench, stone, d, HALF_STREET + 26.5, 0.22);

  for (const [d, lateral] of [[401, 6.3], [403, 10.7], [405, 14.1], [410, 18], [413, 21.2], [416, 23.2], [419, 24.8], [427, 27.6], [436, 26.3], [440, 23.5], [443, 20]]) addTree(d, lateral, 1.2);

  // ---- The four corners: the streets really go on there.
  const way = (d) => at(d).angle;
  // 1. Via Collegio Manzoni goes straight on past Via Parini (hedge with garden on the right, a tall
  //    block of flats at the far end); the cross street also goes on to the left.
  addArm(136, way(132), { start: 4, length: 110, width: 7, trees: 0, barrier: false,
    left: [{ from: 13, to: 30, height: 9, colour: '#8a4a3c' }, { from: 34, to: 62, height: 9, colour: '#e9dcc0' }, { from: 66, to: 112, height: 10, colour: '#d9cfb8' }],
    right: [{ from: 16, to: 46, height: 2.4, colour: '#3f6f34' }, { from: 50, to: 74, height: 9, colour: '#e9c88a' }, { from: 78, to: 112, height: 10, colour: '#e6d6b4' }],
    end: { height: 21, colour: '#e4dfd2', width: 24 }, plants: [[9, 22, 1.1], [10, 34, 1.3]] });
  addArm(150, way(158) + Math.PI, { start: 13, length: 75, width: 6, barrier: false,
    left: [{ from: 13, to: 40, height: 9, colour: '#e3d8bb' }, { from: 44, to: 88, height: 9, colour: '#e9c24a' }],
    right: [{ from: 22, to: 50, height: 9, colour: '#f0ece4' }, { from: 54, to: 88, height: 9, colour: '#dc9a7a' }],
    end: { height: 9, colour: '#e6d6b4' } });
  // 2. End of Via Parini: Viale Lombardia also goes left under its trees; straight ahead the brick
  //    villa behind its garden.
  addArm(244, way(240), { start: 4, length: 0,
    boxes: [{ x: 1, z: 30, wide: 13, long: 10, height: 9.5, colour: '#c8926a' }, { x: -19, z: 31, wide: 12, long: 10, height: 9, colour: '#efebe0' }, { x: 17, z: 32, wide: 9, long: 9, height: 7.5, colour: '#f0ece4' }],
    plants: [[-9, 21, 1.5], [10, 22, 1.3], [-22, 20, 1.2]] });
  addArm(259, way(266) + Math.PI, { start: 12, length: 95, width: 7, trees: 10, barrier: false,
    left: [{ from: 14, to: 107, height: 1.8, colour: '#b0aca2' }], right: [{ from: 30, to: 107, height: 1.8, colour: '#b9b2a2' }],
    end: { height: 9, colour: '#e9dcc0' } });
  // 3. End of Via Viganò: the road goes on past Via Trento, a low pink building on the left, a pale
  //    one behind its railings on the right.
  addArm(490, way(486), { start: 4, length: 85, width: 7, barrier: false,
    left: [{ from: 30, to: 60, height: 8, colour: '#d99a86', off: 30 }, { from: 64, to: 89, height: 9, colour: '#e6d6b4' }],
    right: [{ from: 24, to: 46, height: 11, colour: '#ecebe4', off: 8 }, { from: 50, to: 89, height: 9, colour: '#e9c24a' }],
    end: { height: 9, colour: '#ecdcb8' },
    // the park goes on along the left of the road, the big tree stands in the courtyard on the right
    plants: [[9, 30, 1.2], ...[6, 14, 22, 30, 38, 46, 54].flatMap((z) => [[-7 - (z % 3), z, 1.5], [-15 - (z % 4), z + 3, 1.4], [-23, z, 1.3]])] });
  // 5. Piazza Prinetti, north side: the wide pedestrian avenue with trees that leaves between the
  //    brick building and the white one, towards the fountain.
  addArm(703, way(703) + Math.PI / 2, { start: 9, length: 78, width: 12, surface: '#806a62', trees: 9,
    left: [{ from: 15, to: 50, height: 10, colour: '#ece4d2' }, { from: 54, to: 87, height: 9, colour: '#e6d6b4' }],
    right: [{ from: 15, to: 58, height: 12, colour: '#b5644a' }, { from: 62, to: 87, height: 9, colour: '#e9dcc0' }] });
  // The side street that leaves the town hall square to the north, west of the town hall (on the map).
  addArm(394, way(394) - Math.PI / 2, { start: 29, length: 60, width: 7 });
  // 4. The street that leaves Piazza Prinetti to the south, east of the stone palace (on the map).
  // 4. Bottom of Via Trento: straight on at the bend a short lane leads to a small square (21 December 2026).
  // All cobbled, from the kerb of the bend to the back of the square (Dario, 21 December 2026).
  addArm(617, way(612), { start: 3, length: 15, width: 5, surface: 'setts', barrier: false });
  addArm(617, way(612), { start: 18, length: 14, width: 14, surface: 'setts', barrier: false });
  // At the four bends the barriers follow the outer (left) kerb across the opening, from the last
  // house (or park railing) before the bend to the first one after it (21 December 2026).
  for (const [from, to] of [[138.9, 150.9], [246.9, 259.9], [493.7, 500.1], [620.9, 628.9]]) addRailing(from, to, -(HALF_STREET + 0.05), 1.15, true);
  // Between the tower and the yellow house a cobbled lane leaves on the left, a tall hedge and big
  // dark trees along its far side (photo of 21 December 2026). No barrier: it is not a bend.
  addArm(741.5, way(741.5) - Math.PI / 2, { start: 3, length: 45, width: 6, surface: 'setts', barrier: false, hedge: { side: -1, height: 2.4 } });
  addArm(669, way(669) - Math.PI / 2, { start: 12, length: 70, width: 7, surface: '#806a62' });
}

// Ground floor of the yellow corner house past the tower, as on the photo of 22 December 2026.
// Towards the lane: the street-name plaque, a door in a grey stone frame, a wall lamp. Towards the
// street: the stationery shop door under its blue arched sign and a Christmas garland, a wall lamp,
// the pastry shop door with its yellow sign in a cloud of small lights.
function addYellowCorner() {
  const PX = 128;   // pixels per metre
  const piece = (wide, tall, draw) => {
    const map = canvasTexture(wide * PX, tall * PX, (ctx, w, h) => { ctx.clearRect(0, 0, w, h); draw(ctx, w, h); });
    map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping;
    return new THREE.Mesh(new THREE.PlaneGeometry(wide, tall), lit({ map, transparent: true, alphaTest: 0.5, roughness: 0.8 }));
  };
  // Hangs an object on a wall. `from` and `to` are [distance, lateral] of the wall's left and right
  // end as seen from outside; `along` = metres from the left end, `y` = height above the street.
  const onWall = (object, from, to, along, y, out = 0.05) => {
    const a = place(...from);
    const b = place(...to);
    const dir = b.clone().sub(a).setY(0).normalize();
    const normal = new THREE.Vector3(-dir.z, 0, dir.x);
    const share = along / Math.hypot(b.x - a.x, b.z - a.z);
    object.position.set(a.x + dir.x * along + normal.x * out, a.y + (b.y - a.y) * share + y, a.z + dir.z * along + normal.z * out);
    object.lookAt(object.position.clone().add(normal));
    scene.add(object);
  };
  const stoneDoor = (ctx, x, top, wide, bottom, inside) => {   // grey stone frame round a doorway
    ctx.fillStyle = '#9d9a94';
    ctx.fillRect(x, top, wide, bottom - top);
    ctx.fillStyle = '#7d7a75';
    ctx.fillRect(x, top, wide, 3);
    ctx.fillStyle = inside;
    ctx.fillRect(x + 22, top + 24, wide - 44, bottom - top - 24);
  };
  const label = (ctx, text, x, y, size, colour, width) => {
    ctx.fillStyle = colour;
    ctx.font = `bold ${size}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y, width);
  };
  const stationery = piece(2.6, 3.7, (ctx, w, h) => {
    stoneDoor(ctx, w / 2 - 110, h - 2.75 * PX, 220, h, '#1f1b19');
    ctx.fillStyle = '#3a2f2a';                       // things hanging in the dark doorway
    ctx.fillRect(w / 2 - 70, h - 2.3 * PX, 140, 1.4 * PX);
    // blue arched sign
    const signY = h - 2.95 * PX;
    ctx.beginPath();
    ctx.ellipse(w / 2, signY, 150, 62, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#f4f4f0';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w / 2, signY - 5, 142, 51, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fillStyle = '#1f6fc4';
    ctx.fill();
    label(ctx, 'CARTOLERIA', w / 2, signY - 24, 34, '#ffffff', 230);
    // garland of fir with red and gold balls
    for (let x = w / 2 - 150; x <= w / 2 + 150; x += 9) {
      const drop = 12 * Math.sin((x - w / 2 + 150) / 300 * Math.PI);
      ctx.fillStyle = (x / 9) % 2 ? '#2f6b3a' : '#3f8348';
      ctx.beginPath();
      ctx.arc(x, signY + 12 + drop, 11, 0, 7);
      ctx.fill();
    }
    for (let x = w / 2 - 138, n = 0; x <= w / 2 + 138; x += 23, n++) {
      const drop = 12 * Math.sin((x - w / 2 + 150) / 300 * Math.PI);
      ctx.fillStyle = ['#c8372d', '#e8c24a', '#f1e9dc'][n % 3];
      ctx.beginPath();
      ctx.arc(x, signY + 14 + drop, 4.5, 0, 7);
      ctx.fill();
    }
  });
  const pastry = piece(3.4, 3.4, (ctx, w, h) => {
    ctx.fillStyle = '#fff0b8';                       // small warm lights on the wall round the door
    for (let x = 14; x < w; x += 20) for (let y = h - 3.1 * PX + (x / 20 % 2) * 10; y < h - 0.5 * PX; y += 20) {
      if (Math.abs(x - w / 2) < 95 && y > h - 2.45 * PX) continue;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, 7);
      ctx.fill();
    }
    stoneDoor(ctx, w / 2 - 95, h - 2.45 * PX, 190, h, '#4a2f1c');
    ctx.fillStyle = '#e9b868';                       // lit shop behind the glass door
    ctx.fillRect(w / 2 - 55, h - 2.1 * PX, 110, 1.75 * PX);
    ctx.fillStyle = '#4a2f1c';
    ctx.fillRect(w / 2 - 2, h - 2.1 * PX, 4, 1.75 * PX);
    ctx.fillStyle = '#f0b429';                       // yellow sign
    ctx.fillRect(w / 2 - 75, h - 2.98 * PX, 150, 0.42 * PX);
    ctx.font = 'italic bold 24px serif';
    ctx.fillStyle = '#5a2c12';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Pasticceria', w / 2, h - 2.76 * PX, 140);
  });
  const laneDoor = piece(1.8, 2.9, (ctx, w, h) => {
    stoneDoor(ctx, 10, 10, w - 20, h, '#2a2623');
    ctx.fillStyle = '#3b352f';
    ctx.fillRect(w / 2 - 2, 40, 4, h - 40);
  });
  const plaque = piece(1.3, 0.6, (ctx, w, h) => {
    ctx.fillStyle = '#8a867e';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ecebe6';
    ctx.fillRect(4, 4, w - 8, h - 8);
    label(ctx, 'VIA', w / 2, 22, 22, '#5d5a55', w - 20);
    label(ctx, 'COLLEGIO A. MANZONI', w / 2, 52, 19, '#5d5a55', w - 20);
  });
  // Wall lamp: a black bracket and a dome with a pale glass under it.
  const iron = lit({ color: '#1f2224', roughness: 0.5, metalness: 0.5 });
  const glass = lit({ color: '#f3ecd2', roughness: 0.3 });
  const wallLamp = () => {
    const lamp = new THREE.Group();
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.6), iron);
    arm.position.set(0, 0.22, 0.3);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), iron);
    dome.position.set(0, 0, 0.6);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 6), glass);
    bulb.position.set(0, -0.02, 0.6);
    lamp.add(arm, dome, bulb);
    return lamp;
  };
  // The walls of the house on the map, as [distance, lateral]: the corner on the lane, the far end
  // of the lane side, the end of the short slanted start of the street side.
  const CORNER = [743.46, -3.78];
  const LANE_END = [744.9, -11.31];
  const STREET_BEND = [746.76, -3.29];
  const STREET = -(HALF_STREET + 0.35);   // past the bend the front follows the street (see addTown)
  const onStreet = (object, distance, y) => onWall(object, [distance - 1, STREET], [distance + 1, STREET], 1, y);
  onWall(stationery, CORNER, STREET_BEND, 1.9, 3.7 / 2);
  onStreet(wallLamp(), 748.3, 3.5);
  onStreet(pastry, 751.2, 3.4 / 2);
  onWall(laneDoor, LANE_END, CORNER, 3.4, 2.9 / 2);
  onWall(wallLamp(), LANE_END, CORNER, 1.6, 3.7);
  onWall(plaque, LANE_END, CORNER, 6.6, 3.4);
}

// Things that stand in the street: planters with small trees, a bench and bins in the squares,
// cast-iron bollards, manhole covers and drain grates on the road.
function addFurniture(squares) {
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
    const sign = square.sign;
    if (square.bare) continue;   // seen on our photos: nothing stands there but what the facade paints
    if (square.walk) continue;   // a plain pavement: the avenue trees stand on it (see addLandmarks)
    if (square.garden) {
      // A garden: rows of trees (more rows in a deep one), a low clipped hedge along the kerb.
      for (let row = 1e9; row < square.depth - 1.5; row += 6.5) {
        for (let d = square.from + 2.5 + (row % 2) * 2; d < square.to - 1.5; d += 5.5) {
          addTree(d, sign * (HALF_STREET + row + ((d * 7) % 3) * 0.5), 0.9 + ((d * 3) % 4) * 0.12);
        }
      }
      addHedge(square.from + 0.3, square.to - 0.3, sign * (HALF_STREET + 0.15), sign * (HALF_STREET + 0.75), 0.9);
      addRailing(square.from + 0.2, square.to - 0.2, sign * (HALF_STREET + 0.05), 1.1);
      continue;
    }
    if (square.depth >= 20) continue;   // the two big squares are laid out one by one in addLandmarks
    const back = HALF_STREET + square.depth - 0.8;
    for (let d = square.from + 1.5; d < square.to - 1; d += 1.6) {
      solid(bollard, iron, d, sign * (back + 0.4), 0.45);
      solid(bollardTop, iron, d, sign * (back + 0.4), 0.92);
    }
    for (const d of [square.from + 1.6, square.to - 1.6]) {
      solid(planter, terracotta, d, sign * (back - 0.6), 0.3);
      solid(trunk, wood, d, sign * (back - 0.6), 1.2);
      solid(bush, leaves, d, sign * (back - 0.6), 2.1);
    }
    const middle = (square.from + square.to) / 2;
    solid(new THREE.BoxGeometry(0.45, 0.08, 1.8), wood, middle, sign * (back - 0.4), 0.45);
    solid(new THREE.BoxGeometry(0.08, 0.45, 1.8), wood, middle, sign * (back - 0.15), 0.72);
    for (const end of [-0.75, 0.75]) solid(new THREE.BoxGeometry(0.4, 0.45, 0.08), iron, middle + end, sign * (back - 0.4), 0.22);
    solid(new THREE.CylinderGeometry(0.25, 0.22, 0.85, 12), lit({ color: '#3c5a48', roughness: 0.6, metalness: 0.3 }), middle + 2, sign * (back + 0.1), 0.43);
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
  for (let d = CORNER_AT + 8; d < PRINETTI_CORNER; d += 14) {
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
function addStreetDetails(squares) {
  const paint = lit({ color: '#e9e6dc', roughness: 0.7 });
  const asphaltFrom = CORNER_AT + 6;
  for (const [from, to] of [[asphaltFrom + 4, VIGANO_STONE], [EROI_TO, TRENTO_STONE]]) {
    addStrip(from, to, -HALF_STREET + 0.75, -HALF_STREET + 0.87, 0.006, paint, 1000);
    addStrip(from, to, HALF_STREET - 0.87, HALF_STREET - 0.75, 0.006, paint, 1000);
  }
  const zebra = canvasTexture(256, 16, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ece9df';
    for (let i = 0; i < 9; i++) ctx.fillRect(i * w / 9 + 4, 0, w / 9 - 10, h);
  });
  zebra.wrapS = zebra.wrapT = THREE.ClampToEdgeWrapping;
  const stripes = lit({ map: zebra, transparent: true, depthWrite: false, roughness: 0.7 });
  for (const d of [asphaltFrom, VIGANO_STONE + 2]) addStrip(d, d + 2.6, -HALF_STREET + 0.2, HALF_STREET - 0.2, 0.006, stripes, 2.6);   // the second one before the bank

  const water = lit({ color: '#4b5866', roughness: 0.04, metalness: 0.6, transparent: true, opacity: 0.85, depthWrite: false });
  for (const [distance, lateral, size] of [[38, -1.8, 0.8], [119, 1.9, 1]]) {   // fewer puddles in Via Collegio (21 December)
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
  squares.filter((square) => !square.garden && !square.walk && !square.bare && square.depth < 20).forEach((square, n) => {
    const side = square.sign * (HALF_STREET + square.depth - 0.5);
    const inward = -square.sign;
    for (let i = 0; i < 2; i++) {
      const d = square.from + 0.6 + i * 0.75;
      solid(binBody, binColours[(n + i) % 3], d, side + inward * 0.2, 0.5);
      solid(binLid, binColours[(n + i) % 3], d, side + inward * 0.2, 1.03);
    }
    const bike = new THREE.Group();
    for (const z of [-0.52, 0.52]) solid(wheel, black, z, 0, 0.35, bike);
    solid(tube(1.05).rotateX(Math.PI / 2), frame, 0, 0, 0.68, bike);
    solid(tube(0.5), frame, -0.25, 0, 0.62, bike);
    solid(tube(0.45), frame, 0.42, 0, 0.62, bike);
    solid(new THREE.BoxGeometry(0.12, 0.05, 0.24), black, -0.28, 0, 0.9, bike);
    solid(tube(0.5).rotateZ(Math.PI / 2), black, 0.45, 0, 0.88, bike);
    bike.rotation.z = 0.12;                                   // leaning on its stand
    putOnStreet(bike, square.to - 2.6, side + inward * 1.4, 0.02);
  });
}

const POTHOLES = [[77, -0.3], [224, 1.3], [312, -1.1], [326, 1.2], [340, -0.5], [571, 1.1]];   // three more in Viale Lombardia before the bank (21 December)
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
  // Squares and gardens: stretches where the buildings stand back from the kerb, on either side.
  // The car may drive into a square, not into a garden.
  const squares = [];
  const facadeSpans = [];   // {from, to, sign, wall}: house fronts, where curtains of lights hang
  const greenery = [];      // {from, to, sign, wall, tall}: trees to plant behind low walls
  const ends = {};
  for (const [side, sign, buildings] of [['left', -1, LEFT], ['right', 1, RIGHT]]) {
    let distance = 0;
    let last = { depth: 0, colour: '#e8d8b0', garden: false };
    for (const building of buildings) {
      const depth = depthOf(building);
      const garden = Boolean(building.garden);
      const walk = Boolean(building.walk);
      // Greenery painted above a low wall looked like trees floating in the air: real trees are
      // planted behind the wall instead (see addLandmarks).
      const greens = (building.above || []).filter((part) => part.kind === 'green');
      if (greens.length) {
        building.above = building.above.filter((part) => part.kind !== 'green');
        for (const green of greens) greenery.push({ from: distance + green.from, to: distance + green.to, sign, wall: HALF_STREET + depth, tall: green.h > 4 });
      }
      addBuilding(sign, HALF_STREET + depth, distance, building);
      if (!garden && building.top === undefined) facadeSpans.push({ from: distance, to: distance + building.length, sign, wall: HALF_STREET + depth });
      if (depth !== last.depth) {
        // The wall that closes the step belongs to the building nearer the street.
        // An open stretch or a low wall has no side to show.
        const nearer = depth > last.depth ? last : { colour: building.wall, low: building.top !== undefined };
        if (!nearer.low) addSideWall(sign, distance, nearer.colour, Math.min(depth, last.depth), Math.max(depth, last.depth));
      }
      if (depth > 0) {
        const previous = squares[squares.length - 1];
        if (previous && previous.sign === sign && previous.to === distance && previous.depth === depth && previous.garden === garden && previous.walk === walk) previous.to += building.length;
        else squares.push({ from: distance, to: distance + building.length, sign, depth, garden, walk, bare: Boolean(building.bare) });
      }
      last = { depth, colour: building.wall, garden, low: building.top !== undefined };
      distance += building.length;
    }
    ends[side] = distance;
  }
  const finish = LAP_END;

  // Invented buildings where no building has been traced yet, so the street never opens onto the sky.
  const fillers = ['#e9c46a', '#e8d8b0', '#d9a07a', '#cfd6c4'];
  for (const [side, sign] of [['left', -1], ['right', 1]]) {
    let index = sign > 0 ? 2 : 0;
    const stretches = [[ends[side], LAP]];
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
  // Stone paving in Piazza Prinetti and the pedestrian street, asphalt from Via Parini to Via Trento.
  // Checked on the street views: red lane only in Via Parini and Via Trento, plain asphalt in Viale
  // Lombardia and Via Viganò, porphyry across Piazza degli Eroi and at the bottom of Via Trento.
  const stone = cobbles();
  const asphalt = (red) => { const map = asphaltTexture(red); return lit({ map, bumpMap: map, bumpScale: 1.5, roughness: 0.85 }); };
  const plainAsphalt = asphalt(null);
  const road = (from, to, material) => addStrip(from, to, -HALF_STREET, HALF_STREET, 0, material, 4);
  road(PRINETTI_CORNER, LAP + CORNER_AT - 2, stone);
  road(CORNER_AT - 2, CORNERS[1] + 2, asphalt('left'));
  road(CORNERS[1] + 2, VIGANO_STONE, plainAsphalt);
  road(VIGANO_STONE, CORNERS[2] + 3, stone);   // Via Viganò is cobbled all the way to Via Trento
  road(CORNERS[2] + 3, TRENTO_STONE, asphalt('right'));
  road(TRENTO_STONE, PRINETTI_CORNER, stone);
  const paving = lit({ color: '#6f6a66' });
  const pavement = lit({ color: '#8f8b86' });
  const porphyry = lit({ color: '#806a62', roughness: 0.9 });
  const grass = lit({ color: '#4a6b3a', roughness: 1 });
  // From the bottom of Via Trento all round Piazza Prinetti everything is cobbled, wall to wall
  // (Dario, 21 December 2026).
  const cobbled = (square) => square.from >= TRENTO_STONE - 1 || square.to <= CORNER_AT || (square.from >= VIGANO_STONE - 1 && square.to <= EROI_FROM + 7);
  for (const square of squares) {
    const floor = square.garden ? grass : cobbled(square) ? setts(square.depth, 4) : square.walk ? pavement : square.depth >= 20 ? porphyry : paving;
    addStrip(square.from, square.to, square.sign * HALF_STREET, square.sign * (HALF_STREET + square.depth), 0.01, floor, 4);
  }
  // The opening on the left of Piazza Prinetti showed the grey ground between the kerb and the
  // side street: cobbled like the square (Dario, 21 December 2026).
  addStrip(...PRINETTI_OPENING, -HALF_STREET, -(HALF_STREET + 9), 0.01, setts(9, 4), 4);
  // Dark band at the foot of both walls, broken where a side opens into a square or a garden.
  const foot = wallShadow();
  const band = 0.7;
  for (const sign of [-1, 1]) {
    let from = 0;
    for (const square of [...squares.filter((sq) => sq.sign === sign), { from: LAP, to: LAP }]) {
      if (square.from > from) addStrip(from, square.from, sign * HALF_STREET, sign * (HALF_STREET - band), 0.005, foot, 1000);
      from = square.to;
    }
  }
  addFurniture(squares);
  addLandmarks(squares, greenery);
  addTower();
  addTown(squares);
  addHorizon();
  addStrip(START_LINE - 0.75, START_LINE + 0.75, -HALF_STREET, HALF_STREET, 0.02, lit({ map: chequerTexture(), roughness: 0.6 }), 1.5);
  for (const [text, distance, holly] of [['MERATE CHRISTMAS RACE', START_LINE, true]]) {
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(HALF_STREET * 2, 1.1 + (holly ? BANNER_HOLLY_SPACE * 2 : 0)),
      lit({ map: bannerTexture(text, holly), side: THREE.DoubleSide, roughness: 0.7, alphaTest: 0.5 }),
    );
    banner.castShadow = true;
    putOnStreet(banner, distance, 0, 4.6);
  }
  // People behind the barriers at the finish, two rows on each side (Dario, 21 December 2026).
  celebration = createCelebration(THREE, lit, putOnStreet);
  let person = 0;
  for (const sign of [-1, 1]) {
    addRailing(CROWD_FROM, CROWD_TO, sign * (HALF_STREET + 0.05), 1.15, true);
    for (let d = CROWD_FROM + 0.5; d < CROWD_TO; d += 1.1) {
      celebration.addPerson(d + ((person * 13) % 5) * 0.06, sign * (HALF_STREET + 0.6), person++);
      if (person % 2) celebration.addPerson(d + 0.55, sign * (HALF_STREET + 1.4), person++);
    }
  }
  // Lights as in the photos of 19 December 2026: most strings run ALONG the street, high on both
  // sides, and white curtains hang on the house fronts; only a few strings cross the street,
  // one every 27 m with a big star. At dusk every bulb gets a halo.
  const bulb = new THREE.SphereGeometry(0.07, 6, 5);
  const bulbColours = ['#fff1c4', '#ff3b30', '#ffd24a', '#3ddc6a', '#fff1c4', '#4aa8ff'];
  const bulbMaterials = bulbColours.map((color) => new THREE.MeshBasicMaterial({ color, toneMapped: false }));
  const halo = glowTexture();
  const haloMaterials = bulbColours.map((color) => new THREE.SpriteMaterial({ map: halo, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
  const starMaterial = new THREE.MeshBasicMaterial({ map: starTexture(), transparent: true, side: THREE.DoubleSide, toneMapped: false, depthWrite: false });
  const wire = new THREE.LineBasicMaterial({ color: '#3a3a3e' });
  // Each street has its own lights, as seen in the photos of December 2026 (all switched on here):
  // red and gold baubles with a star on every string in Piazza degli Eroi and Via Viganò,
  // white icicle curtains in Via Trento, big gold balls in Piazza Prinetti, warm yellow bulbs elsewhere.
  const zoneOf = (distance) => {
    if (distance > PRINETTI_CORNER + 6 || distance < START_LINE + 20) return 'prinetti';
    if (distance > CORNERS[2]) return 'trento';
    if (distance > CORNERS[1]) return 'eroi';
    return 'coloured';
  };
  // From Piazza Prinetti down Via Collegio the bulbs are all warm yellow, not coloured (seen on site).
  const zoneColour = (zone, n) => { const k = Math.abs(Math.round(n)); return zone === 'eroi' ? 1 + (k % 2) : zone === 'trento' ? 0 : 2; };
  const bauble = new THREE.SphereGeometry(0.13, 8, 6);
  const goldBall = new THREE.SphereGeometry(0.32, 12, 9);
  const shiny = (color) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.25 });
  const baubleMaterials = [shiny('#d81e2c'), shiny('#e8b631')];
  const goldMaterial = shiny('#e8b631');
  const icicles = [];   // positions of the curtain dots, drawn as one instanced mesh below
  let count = 0;
  for (let distance = START_LINE + 9; distance < LAP_END - 4; distance += 9) {
    if (CORNERS.some((corner) => Math.abs(distance - corner) < 8)) continue;   // the crossings stay open
    lampSpots.push(distance);
    if (count++ % 3 !== 0) continue;
    const zone = zoneOf(distance);
    const points = [];
    const leftWall = -wallAt(squares, distance, -1);
    const rightWall = wallAt(squares, distance, 1);
    for (let i = 0; i <= 20; i++) {
      const x = leftWall + (i / 20) * (rightWall - leftWall);
      const sag = 1 - ((i - 10) / 10) ** 2;
      const y = 7.4 - sag * 0.9;
      points.push(place(distance, x, y));
      if (i === 0 || i === 20) continue;
      if (zone === 'trento') {
        // A curtain: a drop of white dots under the wire every half metre, longer and shorter in turn.
        const drop = 3 + (i % 3);
        for (let k = 1; k <= drop; k++) icicles.push(place(distance, x, y - k * 0.22));
        continue;
      }
      if (zone === 'prinetti' && i % 5 === 0) {
        putOnStreet(new THREE.Mesh(goldBall, goldMaterial), distance, x, y - 0.75);
        const glow = new THREE.Sprite(haloMaterials[2]);
        glow.scale.setScalar(1.6);
        glow.position.copy(place(distance, x, y - 0.75));
        scene.add(glow);
      }
      if (zone === 'eroi' && i % 2 === 1) {
        putOnStreet(new THREE.Mesh(bauble, baubleMaterials[(i + Math.round(distance)) % 2]), distance, x, y - 0.35);
        continue;
      }
      if (i % 2 === 0) {
        const colour = zoneColour(zone, i / 2 + count);
        putOnStreet(new THREE.Mesh(bulb, bulbMaterials[colour]), distance, x, y - 0.1);
        const sprite = new THREE.Sprite(haloMaterials[colour]);
        sprite.scale.setScalar(0.9);
        sprite.position.copy(place(distance, x, y - 0.1));
        scene.add(sprite);
      }
    }
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), wire));
    if (zone === 'trento') {
      // Three soft glows per curtain are enough: one sprite per dot would be too heavy for a phone.
      for (const x of [-HALF_STREET / 2, 0, HALF_STREET / 2]) {
        const glow = new THREE.Sprite(haloMaterials[0]);
        glow.scale.setScalar(2.4);
        glow.position.copy(place(distance, x, 6.4));
        scene.add(glow);
      }
    }
    {
      const star = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), starMaterial);
      putOnStreet(star, distance, 0, 6.1);
      const glow = new THREE.Sprite(haloMaterials[2]);
      glow.scale.setScalar(3.2);
      glow.position.copy(place(distance, 0, 6.1));
      scene.add(glow);
    }
  }
  // Strings along the street, one high on each side, hooked every 6 m to the house fronts
  // (or to a pole where a square opens): a bulb every metre, a halo every third one.
  const bulbSpots = bulbColours.map(() => []);
  const along = [];   // wire pieces, drawn as one set of segments
  for (const sign of [-1, 1]) {
    const lateral = sign * (HALF_STREET - 0.35);
    let previous = null;
    for (let distance = START_LINE + 2; distance < LAP_END - 2; distance += 1) {
      if (CORNERS.some((corner) => Math.abs(distance - corner) < 7)) { previous = null; continue; }
      const hook = ((distance - START_LINE) % 6 + 6) % 6;
      const y = 6.9 - 0.45 * Math.sin((hook / 6) * Math.PI);
      // Our photos (December 2026) show no poles: the strings hang only on wires hooked to the house
      // fronts, so where a square or a garden opens there is nothing to hold them and they stop.
      if (wallAt(squares, distance, sign) > HALF_STREET + 0.5) { previous = null; continue; }
      const point = place(distance, lateral, y);
      if (previous) along.push(previous, point);
      previous = point;
      const colour = zoneColour(zoneOf(distance), distance / 2);
      bulbSpots[colour].push(place(distance, lateral, y - 0.08));
      if (Math.round(distance) % 3 === 0) {
        const sprite = new THREE.Sprite(haloMaterials[colour]);
        sprite.scale.setScalar(0.9);
        sprite.position.copy(place(distance, lateral, y - 0.08));
        scene.add(sprite);
      }
    }
  }
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(along), wire));
  const spot = new THREE.Matrix4();
  bulbSpots.forEach((spots, colour) => {
    if (!spots.length) return;
    const bulbs = new THREE.InstancedMesh(bulb, bulbMaterials[colour], spots.length);
    spots.forEach((position, i) => bulbs.setMatrixAt(i, spot.makeTranslation(position.x, position.y, position.z)));
    scene.add(bulbs);
  });
  // White curtains of lights on the house fronts: about every 12 m a 2.4 m wide curtain under the
  // first floor, the drops longer and shorter in turn, as on the shops of Via Viganò and Via Collegio.
  for (const span of facadeSpans) {
    for (let from = span.from + 2; from + 2.4 < span.to - 1; from += 12) {
      const distance = from + 1.2 + (from < 0 ? LAP : 0);
      if (CORNERS.some((corner) => Math.abs(distance - corner) < 6)) continue;
      const lateral = span.sign * (span.wall - 0.07);
      for (let k = 0; k <= 8; k++) {
        const drop = 6 + ((k * 5) % 4);
        for (let j = 0; j < drop; j++) icicles.push(place(from + k * 0.3, lateral, 3.7 - j * 0.28));
      }
      const glow = new THREE.Sprite(haloMaterials[0]);
      glow.scale.setScalar(2.6);
      glow.position.copy(place(distance, span.sign * (span.wall - 0.5), 2.9));
      scene.add(glow);
    }
  }
  const curtain = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 5, 4), bulbMaterials[0], icicles.length);
  const dot = new THREE.Matrix4();
  icicles.forEach((position, i) => curtain.setMatrixAt(i, dot.makeTranslation(position.x, position.y, position.z)));
  scene.add(curtain);
  evening.halos = haloMaterials;
  evening.star = starMaterial;

  addPotholes();
  addStreetDetails(squares);
  // A lit tree in the small piazzetta. Not in the two big squares: the town hall has its cedars,
  // Piazza degli Eroi its white wire cone (see addLandmarks).
  for (const square of squares.filter((sq) => !sq.garden && !sq.bare && sq.depth >= SETBACK && sq.depth < 20 && sq.to - sq.from >= 15)) {
    addChristmasTree((square.from + square.to) / 2, square.sign * (HALF_STREET + square.depth / 2 + 0.5));
  }
  buildSky(finish);
  buildSnow(squares);
  return { finish, squares };
}

// Snow mode: a patchy white layer on the street with two darker wheel tracks, white roofs,
// and flakes falling around the camera. All hidden in the other modes.
const snow = { layers: [], flakes: null, sky: null };
function buildSnow(squares) {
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
  snow.layers.push(addStrip(0, LAP, -HALF_STREET, HALF_STREET, 0.008, patchy(true), 6));
  for (const square of squares) snow.layers.push(addStrip(square.from, square.to, square.sign * HALF_STREET, square.sign * (HALF_STREET + square.depth), 0.018, patchy(false), 6));
  snow.layers.push(addStrip(...PRINETTI_OPENING, -HALF_STREET, -(HALF_STREET + 9), 0.018, patchy(false), 6));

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
// A control is held if a key holds it or a finger is on its button right now.
const keyboardHeld = {};
const fingers = new Map();   // finger (pointer id) -> control under it
function refreshKeys() {
  const touched = new Set(fingers.values());
  for (const name of Object.keys(keys)) keys[name] = Boolean(keyboardHeld[name]) || touched.has(name);
}
// Pause: the race clock stops, so a player who needs a break is not punished for it.
// Not during a race against a friend: the other car would keep going.
let paused = false;
const calmMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
function say(text) { document.getElementById('live').textContent = text; }
function setPaused(on) {
  const was = paused;
  paused = on && state.running && !state.done && !duel?.open;
  if (paused === was) return;
  const box = document.getElementById('pauseBox');
  box.hidden = !paused;
  document.getElementById('btnPause').setAttribute('aria-pressed', String(paused));
  if (paused) {
    for (const name of Object.keys(keyboardHeld)) keyboardHeld[name] = false;
    fingers.clear();
    refreshKeys();
    sound.pause();
    say(t('live.paused'));
    document.getElementById('btnResume').focus();
  } else {
    sound.start();
    say('');
  }
}
// The overlay on top, if any: Esc closes it, and the keys go to its buttons, not to the car.
const openOverlay = () => [...document.querySelectorAll('.overlay:not([hidden])')].pop();
window.addEventListener('keydown', (event) => {
  const control = event.target instanceof Element ? event.target.closest('button, input, textarea, select, summary, a') : null;
  if (control && control.matches('input, textarea')) return;   // typing a code: letters are letters
  const lower = event.key.toLowerCase();
  if (!event.repeat && (lower === 'p' || event.key === 'Escape')) {
    const overlay = openOverlay();
    if (paused) setPaused(false);
    else if (overlay && overlay.id !== 'msg') { if (event.key === 'Escape') overlay.querySelector('[data-close], #duelClose')?.click(); }
    else setPaused(true);
    return;
  }
  if (paused) return;
  // On a menu, Space and Enter press the button that has the focus; they drive only during the race.
  const driving = state.running && !state.done && !openOverlay();
  const key = KEY_MAP[event.key] || KEY_MAP[lower];
  if (key && (driving || !control || key !== 'handbrake')) { keyboardHeld[key] = true; refreshKeys(); event.preventDefault(); }
  if (lower === 'r' && !duel?.open) restart();
  if (lower === 'n' && !event.repeat) setMode(MODES[(MODES.indexOf(mode) + 1) % MODES.length]);
});
window.addEventListener('keyup', (event) => {
  const key = KEY_MAP[event.key] || KEY_MAP[event.key.toLowerCase()];
  if (key) { keyboardHeld[key] = false; refreshKeys(); }
});
// A phone keeps sending a finger to the button it first touched. A thumb that slides from the
// brake onto the gas would then keep braking (and reversing) and never accelerate. So each
// finger counts for the button it is on now, found from its position at every move.
function fingerOn(event) {
  const button = document.elementFromPoint(event.clientX, event.clientY)?.closest('.pad button');
  fingers.set(event.pointerId, button ? button.dataset.key : null);   // off the buttons: still followed
  refreshKeys();
}
for (const button of document.querySelectorAll('.pad button')) {
  button.addEventListener('pointerdown', (event) => {
    if (button.hasPointerCapture(event.pointerId)) button.releasePointerCapture(event.pointerId);
    fingerOn(event);
    event.preventDefault();
  });
}
window.addEventListener('pointermove', (event) => { if (fingers.has(event.pointerId)) fingerOn(event); });
const fingerOff = (event) => { if (fingers.delete(event.pointerId)) refreshKeys(); };
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, fingerOff);
// Leaving the game (call, app switch) lets go of everything, so nothing stays pressed.
window.addEventListener('blur', () => { fingers.clear(); for (const name in keyboardHeld) keyboardHeld[name] = false; refreshKeys(); });

const ui = {
  time: document.getElementById('time'),
  speed: document.getElementById('speed'),
  msg: document.getElementById('msg'),
  title: document.getElementById('msgTitle'),
  text: document.getElementById('msgText'),
  go: document.getElementById('btnGo'),
  quit: document.getElementById('btnQuit'),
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
  // A short 3-2-1: a phone needs that second to switch to full screen and turn landscape,
  // and a race that starts in the middle of that begins with jerks.
  countDown(450);
});
document.getElementById('btnLang').addEventListener('click', toggleLang);
const soundButton = document.getElementById('btnSound');
const showSound = () => { soundButton.textContent = sound.muted ? '🔇' : '🔊'; };
soundButton.addEventListener('click', () => { sound.toggle(); showSound(); });
showSound();
// Sound may only start after a tap or a key; it pauses while the game is in the background.
for (const kind of ['pointerdown', 'keydown']) window.addEventListener(kind, () => sound.start(), true);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { setPaused(true); sound.pause(); } else if (!paused) sound.start();
});
document.getElementById('btnPause').addEventListener('click', () => setPaused(!paused));
document.getElementById('btnResume').addEventListener('click', () => setPaused(false));

// Best time for each mode, kept only in this browser (localStorage): nothing is sent anywhere.
// The whole lap of Merate is a new race: records of the old short street are cleared.
const bestKey = (which) => `merateCup.lapTime.${which}`;
try {
  localStorage.removeItem('merateCup.bestTime');
  for (const which of MODES) localStorage.removeItem(`merateCup.bestTime.${which}`);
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
  ui.records.querySelector('[data-close]').focus();
}
document.getElementById('btnRecords').addEventListener('click', showRecords);
document.getElementById('btnHelp').addEventListener('click', () => { ui.help.hidden = false; ui.help.querySelector('[data-close]').focus(); });
for (const button of document.querySelectorAll('[data-close]')) {
  button.addEventListener('click', () => {
    const box = button.closest('.overlay');
    box.hidden = true;
    document.getElementById(box.id === 'help' ? 'btnHelp' : 'btnRecords').focus();
  });
}

// Phone steering: the phone is a steering wheel. The angle comes from gravity seen in the plane
// of the screen, so it works whether the phone is held upright or tilted back.
const tilt = { on: false, value: 0, smooth: 0, flip: 1, angle: 0, seen: false };
const TILT_FULL = 0.6;     // radians (about 35°) of wheel turn for full lock
const TILT_CURVE = 1.5;    // above 1 = gentle near the centre: a small tilt steers only a little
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
  tilt.value = Math.sign(turn) * Math.min(1, Math.abs(turn) / TILT_FULL) ** TILT_CURVE;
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
const START = { x: 0, distance: START_LINE - 4, heading: 0, course: 0, speed: 0, time: 0, running: true, done: false, touching: false, lastHole: -1, bounce: 0, shake: 0, push: 0, record: false, santa: false };
const state = { ...START, running: false };
let track = null;
let car = null;

function restart(running = true) {
  setPaused(false);
  Object.assign(state, START, { running });
  if (running) say(t('live.go'));
  ui.msg.hidden = true;
  ui.msg.classList.remove('choosing');
  ui.msgBest.hidden = true;
  ui.go.hidden = false;
  skids.count = 0;
  skidNext = 0;
  celebration.reset();
  paintFacades();
  refreshQuit();
}
// The Quit button shows only during a race played alone.
function refreshQuit() { ui.quit.hidden = !(state.running && !state.done && !duel?.open); }
// Leaves the race and goes back to the start menu, after asking. Not during a race with a friend.
function quitRace() {
  if (!state.running || state.done || duel?.open) return;
  const wasPaused = paused;
  setPaused(true);                                   // the clock waits while the question is open
  if (!confirm(t('quit.confirm'))) { if (!wasPaused) setPaused(false); return; }
  restart(false);
  ui.title.textContent = 'Merate Christmas Race';
  ui.text.textContent = t('start.text');
  ui.go.textContent = t('btn.go');
  ui.msg.hidden = false;
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  say(t('live.quit'));
  ui.go.focus();
}
ui.quit.addEventListener('click', quitRace);
document.getElementById('btnPauseQuit').addEventListener('click', quitRace);
ui.go.addEventListener('click', () => {
  if (!duel?.open) ui.msg.classList.add('choosing');
  else if (duelHost) { goFullScreen(); startDuelRace(true); }
});

function finishRace() {
  state.done = true;
  refreshQuit();
  const best = readBest();
  const record = !best || state.time < best;
  if (record) saveBest(state.time);
  state.record = record;
  celebration.cheer();
  sound.applause();
  if (record) sound.jingle();
  showBest();
  const name = modeName(mode);
  ui.title.textContent = t(record ? 'finish.record' : 'finish.title');
  ui.text.textContent = t('finish.time', { time: state.time.toFixed(1), metres: Math.round(LAP), mode: name });
  ui.msgBest.textContent = record ? t('finish.best', { mode: name }) : t('finish.toBeat', { mode: name, best: best.toFixed(1) });
  ui.msgBest.hidden = false;
  ui.go.textContent = t('btn.again');
  ui.msg.hidden = false;
  say(ui.title.textContent + ' ' + ui.text.textContent + ' ' + ui.msgBest.textContent);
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
      refreshQuit();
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
  Object.assign(rival, { d: -4, x: 0, h: 0, target: null, time: null, done: false });
  countDown(1000);
}

// 3, 2, 1, GO: the car waits on the line, then the race starts. `pace` = milliseconds per number.
let countTimer = 0;
function countDown(pace) {
  restart(false);
  clearTimeout(countTimer);
  let left = 3;
  const tick = () => {
    duelUi.count.hidden = false;
    duelUi.count.textContent = left > 0 ? String(left) : t('duel.go');
    if (left === 0) {
      state.running = true;
      refreshQuit();
      countTimer = setTimeout(() => { duelUi.count.hidden = true; }, 700);
      return;
    }
    left--;
    countTimer = setTimeout(tick, pace);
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
  // Distance ahead of the car, going round the lap: a light just behind counts until 10 m back.
  const ahead = (d) => onLap(d - state.distance + 10) - 10;
  const near = lampSpots.filter((d) => ahead(d) < LAP - 20).sort((a, b) => ahead(a) - ahead(b)).slice(0, streetLamps.length);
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
  if (horizon) horizon.material.color.set(day ? '#ffffff' : snowing ? '#b4bcc8' : '#3a4260');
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
  for (const cover of snowCovers) cover.visible = snowing;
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

// How far from the middle the car may go on one side (sign -1 left, +1 right): the kerb, or the
// back of a square. Gardens stay closed.
function sideLimit(distance, sign) {
  const d = onLap(distance);
  const square = track.squares.find((sq) => sq.sign === sign && !sq.garden && !sq.walk && d > sq.from + CAR_HALF_WIDTH && d < sq.to - CAR_HALF_WIDTH);
  if (lapGap(d, (CROWD_FROM + CROWD_TO) / 2) < (CROWD_TO - CROWD_FROM) / 2) return HALF_STREET - CAR_HALF_WIDTH;   // barriers of the crowd
  if (sign > 0 && d > WORKS_FROM - CAR_HALF_WIDTH * 2 && d < WORKS_TO + CAR_HALF_WIDTH * 2) return WORKS_LINE - CAR_HALF_WIDTH;
  return HALF_STREET + (square ? square.depth : 0) - CAR_HALF_WIDTH;
}

function step(dt) {
  let slip = 0;
  const icy = mode === 'snow';
  if (state.running) {
    // On snow the tyres push and brake less, and hold the car far less in the bends: the
    // tail swings out and the car keeps sliding sideways much longer than on dry tarmac.
    // Past the line the car brakes by itself and stops among the crowd.
    if (state.done) state.speed -= Math.sign(state.speed) * Math.min(Math.abs(state.speed), BRAKE * 0.7 * dt);
    else if (keys.gas) state.speed += ACCEL * (icy ? 0.8 : 1) * dt;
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

    const wasInSquare = Math.abs(state.x) > HALF_STREET - CAR_HALF_WIDTH;
    const squareSide = Math.sign(state.x);
    state.x += Math.sin(state.course) * state.speed * dt + state.push * dt;
    state.push *= Math.exp(-5 * dt);   // the kick off a wall dies away in about half a second
    // On a bend the inside lane is shorter: the same speed covers more of the street there.
    const bend = at(state.distance + 0.5).angle - at(state.distance - 0.5).angle;
    let distance = state.distance + Math.cos(state.course) * state.speed * dt / Math.max(0.4, 1 - state.x * bend);
    // Side wall at the end of the little square: the car stops there and slides back into the
    // street along the wall, instead of standing still against it.
    const squareWall = wasInSquare && sideLimit(distance, squareSide) < Math.abs(state.x);
    if (squareWall) {
      distance = state.distance;
      state.x = squareSide * Math.max(sideLimit(distance + 1, squareSide), Math.abs(state.x) - Math.max(2, Math.abs(state.speed)) * dt);
    }
    // Where the street bends, a car that does not steer keeps going straight and drifts to the outside.
    const turned = at(distance).angle - at(state.distance).angle;
    state.heading -= turned;
    state.course -= turned;
    state.distance = distance;

    // Walls: the first touch takes away two thirds of the speed, scraping along keeps braking.
    const limitRight = sideLimit(state.distance, 1);
    const limitLeft = -sideLimit(state.distance, -1);
    if (squareWall || state.x > limitRight || state.x < limitLeft) {
      const side = squareWall ? 0 : state.x > limitRight ? 1 : -1;
      // Pushed 3 cm off the wall, so the car does not stay glued to it frame after frame.
      state.x = Math.max(limitLeft + 0.03, Math.min(limitRight - 0.03, state.x));
      if (!state.touching) {
        // A clear bounce off a wall or a kerb (Dario, 21 December 2026): the car jumps, is kicked
        // back towards the middle of the street with its nose turned away, and the picture shakes.
        const impact = Math.abs(state.speed);
        sound.hit(impact / MAX_SPEED * 2);
        state.speed *= 0.35;
        state.shake = 0.5;
        state.bounce = 0.3;
        state.push = -side * (2 + impact * 0.3);
      } else {
        // Scraping brakes less than the engine pulls, so holding the gas always gets you going again.
        state.speed -= Math.sign(state.speed) * Math.min(Math.abs(state.speed), ACCEL * 0.6 * dt);
      }
      state.heading = Math.abs(state.heading) < 0.02 ? 0 : state.heading * 0.5;
      if (state.push * side < 0 && !state.touching) state.heading = -side * 0.2;
      state.course = state.heading;
      state.touching = true;
    } else if (state.x < limitRight - 0.15 && state.x > limitLeft + 0.15) {
      state.touching = false;   // clearly away from the wall: the next touch is a new hit
    }

    // Potholes: a jolt, a little twist and less speed.
    POTHOLES.forEach(([holeAt, holeX], index) => {
      if (index !== state.lastHole && Math.abs(onLap(state.distance) - holeAt) < 0.6 && Math.abs(state.x - holeX) < 1.05 && Math.abs(state.speed) > 1) {
        state.lastHole = index;
        sound.hit(0.35, false);
        state.speed *= 0.7;
        state.bounce = 0.3;
        state.shake = Math.max(state.shake, 0.2);
        state.heading += (state.x > holeX ? 1 : -1) * 0.08;
      }
    });

    if (!state.done) {
      if (state.distance > START_LINE) state.time += dt;
      if (state.distance >= track.finish) finishRace();
    } else if (state.record && !state.santa && Math.abs(state.speed) < 0.5) {
      // A new record: once the car has stopped, Father Christmas is there with the cup.
      state.santa = true;
      celebration.santa(state.distance + 4, state.x > 0 ? -1.4 : 1.4);
    }
  }

  celebration.update(dt);
  car.position.copy(place(state.distance, state.x));
  if (state.bounce > 0) {
    state.bounce = Math.max(0, state.bounce - dt);
    car.position.y += Math.sin((state.bounce / 0.3) * Math.PI) * 0.25;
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
    if (!calmMotion) {   // players who asked their device for less motion get no camera shake
      camera.position.x += (Math.random() - 0.5) * state.shake * 0.6;
      camera.position.y += (Math.random() - 0.5) * state.shake * 0.6;
    }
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
  // Also draw what the camera does not see yet (behind it, round the corner), so every picture
  // and shape is already on the graphics card when it first comes into view.
  const culled = [];
  scene.traverse((object) => {
    if (!object.frustumCulled) return;
    object.frustumCulled = false;
    culled.push(object);
  });
  const view = sun.shadow.camera;
  const saved = { left: view.left, right: view.right, top: view.top, bottom: view.bottom, near: view.near, far: view.far };
  Object.assign(view, { left: -400, right: 400, top: 400, bottom: -400, near: -1000, far: 1000 });
  view.updateProjectionMatrix();
  renderer.compile(scene, camera);
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
  Object.assign(view, saved);
  view.updateProjectionMatrix();
  for (const object of culled) object.frustumCulled = true;
}
// Day, evening and snow use different lights, and the graphics card prepares its programs again
// for each. All three are prepared behind the loading screen, so picking one at the start costs nothing.
function warmUpModes() {
  const chosen = mode;
  for (const other of MODES) if (other !== chosen) { setMode(other); warmUpShadows(); }
  setMode(chosen);
  warmUpShadows();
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
  warmUpModes();
  loader.classList.add('done');
  setTimeout(() => loader.remove(), 600);
}

function frame(now) {
  const begun = performance.now();
  if (fpsMeter) showFps(now);
  hideLoaderWhenReady();
  adaptResolution((now - last) / 1000);
  if (!paused) step(Math.min(0.05, (now - last) / 1000));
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
