// The buildings of the street, drawn by code. Sizes and colours are traced from our own
// photos, flattened with scripts/merate-cup (the photos are a ruler, they are not in the game).
// Every measure is in metres: d = distance from the start of the piece, in driving order;
// y = height above the road. Only generic shop words are written on the signs.

export const BUILDING_HEIGHT = 9.5;
const PX = 96;                 // canvas pixels per metre
const INK = '#2e201e';

const GREEN = '#3f6b52';
const BROWN = '#6b4630';
const GRANITE = '#9a9a98';
const STONE = '#8c8378';

// part kinds: zone (plain area of wall), plinth, lines (stone courses), band (thin ledge),
// shutter, door, glass, opening, window (with shutters), barred, sign, pipe, plant, hedge, pots, balcony,
// number (house number plate), lamp (black wall lamp), awning, flowers (window box), archglass,
// portal (stone doorway), lantern, notice (board with papers), roadsign, canopy (shop awning),
// quoins (corner stones), pillar, topiary, books (bookshop window), flags
export const LEFT = [
  {
    // From the regional map (2008 survey): the corner house whose front ends 6.4 m into the
    // pedestrian street, then the side lane with the no-entry sign. Not in a usable photo.
    name: 'madonna', length: 6.4, measured: true, wall: '#d9a35e', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 6.4, h: 0.6, colour: '#3f6b5a' },
      { kind: 'flowers', d: 1.2, w: 1.6, y: 3.2 },
      { kind: 'window', d: 1.2, w: 1.1, y: 5.6, h: 1.5, shutters: BROWN },
      { kind: 'window', d: 4.4, w: 1.1, y: 5.6, h: 1.5, shutters: BROWN },
    ],
  },
  { name: 'vicolo', length: 3.5, measured: true, wall: '#8a8a8c', top: 0, parts: [], above: [] },
  {
    // Measured on photo 2 flattened to a metre grid; the corner on photo 0 (21 Dec). The map
    // gives 10.2 m. First-floor windows read on photos 0 and 2, second floor estimated.
    name: 'carni', length: 9.3, measured: true, wall: '#e3d8bb', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 2.15, h: 0.5, colour: '#8f8f8d' },
      { kind: 'plinth', from: 4.0, to: 9.3, h: 0.64, colour: '#8f8f8d' },
      { kind: 'shutter', d: 2.15, w: 1.42, h: 2.1, colour: '#5d4a3c', frame: '#cfc6ad' },
      { kind: 'sign', d: 2.24, w: 1.96, y: 2.29, h: 0.6, colour: '#2f6fc0', top: '#f2e9c8', ink: '#fff', text: 'CARNI · SALUMI · FORMAGGI' },
      { kind: 'sign', d: 3.8, w: 0.4, y: 0.8, h: 0.56, colour: '#26262a', ink: '#ddd', text: '' },
      { kind: 'number', d: 4.0, y: 2.2, text: '27' },
      { kind: 'pipe', d: 5.4, y: 2.6, colour: '#8a5a3a' },
      { kind: 'opening', d: 6.47, w: 1.78, h: 2.26, colour: '#b7ab93', frame: '#8f8f8d' },
      ...[[2.6, 1.2], [6.97, 1.0]].flatMap(([d, w]) => [
        { kind: 'window', d, w, y: 3.8, h: 1.4, shutters: '#6e625a' },
        { kind: 'window', d, w, y: 6.4, h: 1.4, shutters: '#6e625a' },
      ]),
      { kind: 'curtain', from: 1.1, to: 2.0, y: 0.8, h: 1.8 },
      { kind: 'curtain', from: 4.15, to: 4.75, y: 0.8, h: 1.8 },
      { kind: 'curtain', from: 8.6, to: 9.1, y: 0.8, h: 1.8 },
    ],
  },
  {
    // Measured on photo 6 flattened to a metre grid (21 Dec): stone-clad shop floor; upper
    // windows are not in the photo, estimated.
    name: 'mercerie', length: 7.9, measured: true, wall: '#c9805a', roof: '#7a4030',
    parts: [
      { kind: 'zone', from: 0, to: 7.9, y: 0, h: 3.1, colour: '#e8dfcc', joints: 0.9 },
      { kind: 'band', from: 0, to: 7.9, y: 3.05, h: 0.12, colour: '#cfc5b0' },
      { kind: 'shutter', d: 1.45, w: 1.68, h: 2.34, colour: '#7a4a2e', frame: '#3a322e' },
      { kind: 'number', d: 3.47, y: 2.68, text: '29' },
      { kind: 'door', d: 5.64, w: 1.13, h: 2.45, colour: '#5a3a26', frame: '#2c2a2a' },
      { kind: 'sign', d: 3.8, w: 3.5, y: 3.3, h: 1.0, colour: '#8fa0a8', top: '#cfd8dc', ink: '#fff', text: 'MERCERIE' },
      { kind: 'plant', d: 0.75, h: 2.0 },
      { kind: 'plant', d: 3.65, h: 2.1, pot: '#b5553a' },
      { kind: 'window', d: 1.6, w: 1.1, y: 5.4, h: 1.7, shutters: BROWN },
      { kind: 'window', d: 5.4, w: 1.1, y: 5.4, h: 1.7, shutters: BROWN },
      { kind: 'curtain', from: 4.5, to: 5.6, y: 0.6, h: 2.4 },
      { kind: 'curtain', from: 7.5, to: 7.9, y: 0.6, h: 2.4 },
    ],
  },
  {
    // Measured on photo 8 flattened to a metre grid (21 Dec): every value below the first-floor
    // window tops is read with a ruler, colours are sampled. Second-floor windows are not in the
    // photo: same columns as the first floor, height estimated.
    name: 'giallo', length: 16.0, measured: true, wall: '#e6bc5e', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 1.26, h: 0.71, colour: '#73716e' },
      { kind: 'plinth', from: 3.33, to: 16.0, h: 0.88, colour: '#afa995' },
      { kind: 'pipe', d: 0.1, y: 2.5, colour: '#6b3f2c' },
      { kind: 'glass', d: 1.38, w: 1.83, h: 2.75, colour: '#5d7672', frame: GRANITE, band: 0.5 },
      { kind: 'pipe', d: 4.65, y: 2.75, colour: '#5a3a2c' },
      { kind: 'glass', d: 5.4, w: 1.8, h: 2.83, colour: '#5d7672', frame: GRANITE, band: 0.45 },
      { kind: 'glass', d: 8.99, w: 0.86, y: 1.14, h: 1.86, colour: '#6a7274', frame: GRANITE },
      { kind: 'glass', d: 11.02, w: 1.6, h: 3.07, colour: '#5d7672', frame: GRANITE, band: 0.45 },
      { kind: 'pipe', d: 13.5, y: 3.2, colour: '#6b4a38' },
      { kind: 'glass', d: 13.92, w: 0.66, h: 3.08, colour: '#4f5a5c', frame: GRANITE },
      { kind: 'pots', from: 12.8, to: 13.9, colour: '#2a2a2a' },
      { kind: 'lamp', d: 14.8, y: 3.4 },
      ...[5.87, 9.16, 11.67, 14.13].flatMap((d) => [
        { kind: 'window', d, w: 1.0, y: 4.7, h: 1.6, shutters: '#56685c', frame: GRANITE },
        { kind: 'window', d, w: 1.0, y: 7.3, h: 1.5, shutters: '#56685c', frame: GRANITE },
      ]),
      { kind: 'curtain', from: 3.4, to: 5.2, y: 0.9, h: 2.1 },
      { kind: 'curtain', from: 7.35, to: 8.85, y: 0.9, h: 2.1 },
      { kind: 'curtain', from: 10.0, to: 10.85, y: 0.9, h: 2.1 },
    ],
  },
  {
    // Shortened so that the next wall still starts at 60 m: the houses before it are now
    // measured and not stretched (they start at 9.9 m, as on the map). Not yet measured.
    name: 'muro', length: 12.15, wall: '#e2ddcd', roof: '#8a4b36',
    parts: [
      { kind: 'zone', from: 0, to: 12.15, y: 0, h: 2.15, colour: '#dccb9f' },
      { kind: 'plinth', from: 0, to: 12.15, h: 0.5, colour: '#7d756b' },
      { kind: 'band', from: 0, to: 12.15, y: 2.1, h: 0.16, colour: '#c9bfa6' },
      { kind: 'shutter', d: 0.2, w: 3.0, h: 3.9, colour: '#8d9296', frame: '#6d7276' },
      { kind: 'notice', d: 1.0, w: 1.3, y: 1.4, h: 1.0, colour: '#d6dbe4' },
      { kind: 'opening', d: 3.6, w: 2.0, h: 3.4, colour: '#4a4440', arch: true },
      { kind: 'lamp', d: 6.9, y: 4.4 },
      { kind: 'lamp', d: 11.0, y: 4.4 },
      { kind: 'band', from: 0, to: 12.15, y: 5.3, h: 0.12, colour: '#cfcabb' },
      { kind: 'pipe', d: 3.1, y: 2.6, colour: '#3a3a3e' },
      { kind: 'barred', d: 9.0, w: 1.1, y: 2.3, h: 2.2 },
            { kind: 'window', d: 4.3, w: 1.1, y: 6.2, h: 1.5, shutters: '#6d6d6a' },
      { kind: 'window', d: 9.0, w: 1.1, y: 6.2, h: 1.5, shutters: '#6d6d6a' },
    ],
  },
  {
    name: 'muro2', length: 22, wall: '#e2ddcd', roof: '#8a4b36',
    parts: [
      { kind: 'zone', from: 0, to: 22, y: 0, h: 2.15, colour: '#dccb9f' },
      { kind: 'plinth', from: 0, to: 22, h: 0.5, colour: '#7d756b' },
      { kind: 'band', from: 0, to: 22, y: 2.1, h: 0.16, colour: '#c9bfa6' },
      { kind: 'band', from: 0, to: 22, y: 5.3, h: 0.12, colour: '#cfcabb' },
      { kind: 'barred', d: 1.5, w: 1.1, y: 2.3, h: 2.2 },
      { kind: 'pipe', d: 4.0, y: 0, colour: '#3a3a3e' },
      { kind: 'barred', d: 6.5, w: 1.1, y: 2.3, h: 2.2 },
      { kind: 'roadsign', d: 9.4 },
      { kind: 'lamp', d: 10.8, y: 4.4 },
      { kind: 'barred', d: 12.5, w: 1.1, y: 2.3, h: 2.2 },
      { kind: 'barred', d: 17.5, w: 1.1, y: 2.3, h: 2.2 },
      { kind: 'window', d: 16.0, w: 1.1, y: 6.2, h: 1.5, shutters: '#6d6d6a' },
      { kind: 'window', d: 2.0, w: 1.1, y: 6.2, h: 1.5, shutters: '#6d6d6a' },
      { kind: 'window', d: 6.5, w: 1.1, y: 6.2, h: 1.5, shutters: '#6d6d6a' },
      { kind: 'window', d: 11.0, w: 1.1, y: 6.2, h: 1.5, shutters: '#6d6d6a' },
      { kind: 'window', d: 20.3, w: 1.1, y: 6.2, h: 1.5, shutters: '#6d6d6a' },
    ],
  },
  {
    name: 'portale', length: 16, wall: '#e6dfcc', roof: '#7a4030',
    parts: [
      { kind: 'plinth', from: 0, to: 16, h: 0.5, colour: STONE },
      { kind: 'band', from: 0, to: 16, y: 3.9, h: 0.16, colour: '#d2c9b4' },
      { kind: 'roadsign', d: 0.6 },
      { kind: 'lamp', d: 1.8, y: 4.5 },
      { kind: 'door', d: 3.0, w: 1.1, h: 2.4, colour: '#4a3a30', frame: '#d2c9b4' },
      { kind: 'pipe', d: 5.2, y: 0, colour: '#3a3a3e' },
      { kind: 'barred', d: 6.4, w: 1.0, y: 1.6, h: 1.7 },
      { kind: 'sign', d: 7.9, w: 0.95, y: 1.5, h: 0.6, colour: '#f4f4f0', ink: '#2a5a9a', text: 'SCUOLA' },
      { kind: 'roadsign', d: 9.4 },
      { kind: 'lantern', d: 10.4, y: 2.5 },
      { kind: 'portal', d: 11.4, w: 1.7, h: 3.3 },
      { kind: 'lantern', d: 13.6, y: 2.5 },
      { kind: 'notice', d: 14.6, w: 0.75, y: 1.0, h: 1.05, colour: '#7a2f2a' },
      { kind: 'window', d: 3.0, w: 1.2, y: 5.6, h: 2.3, shutters: '#6d6d6a' },
      { kind: 'balcony', from: 1.8, to: 5.4, y: 5.4 },
      { kind: 'flags', d: 3.2, y: 6.6 },
      { kind: 'window', d: 6.4, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
      { kind: 'window', d: 9.6, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
      { kind: 'window', d: 11.7, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
      { kind: 'window', d: 14.6, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
    ],
  },
  {
    name: 'angolo', length: 18.8, wall: '#dfd3b8', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 18.8, h: 0.6, colour: '#857a6c' },
      { kind: 'band', from: 0, to: 18.8, y: 3.5, h: 0.14, colour: '#cbbf9f' },
      { kind: 'roadsign', d: 0.8 },
      { kind: 'barred', d: 2.6, w: 1.1, y: 1.9, h: 1.5 },
      { kind: 'door', d: 6.0, w: 1.3, h: 2.9, colour: '#5a4a3e', frame: '#cfc6b4' },
      { kind: 'notice', d: 8.2, w: 0.8, y: 0.5, h: 1.3, colour: '#e9eef2' },
      { kind: 'barred', d: 10.5, w: 1.1, y: 1.9, h: 1.5 },
      { kind: 'lamp', d: 12.2, y: 4.3 },
      { kind: 'shutter', d: 14.0, w: 1.6, h: 2.4, colour: '#5d5750', frame: '#cfc6b4' },
      { kind: 'pipe', d: 17.2, y: 0, colour: '#3a3a3e' },
      { kind: 'window', d: 2.6, w: 1.1, y: 5.4, h: 1.7, shutters: BROWN },
      { kind: 'window', d: 6.1, w: 1.1, y: 5.4, h: 1.7, shutters: BROWN },
      { kind: 'window', d: 10.5, w: 1.1, y: 5.4, h: 1.7, shutters: BROWN },
      { kind: 'window', d: 14.2, w: 1.1, y: 5.4, h: 1.7, shutters: BROWN },
    ],
  },
  // From here on: the crossing at the end of the pedestrian street, then the asphalt street after the right turn.
  {
    name: 'incrocio', length: 20, wall: '#8a8a8c', top: 0,
    parts: [],
    above: [
      { kind: 'planter', d: 1.5, w: 5.5 },
      { kind: 'planter', d: 7.6, w: 4.2 },
      { kind: 'barrier', d: 12.4, w: 3.6 },
      { kind: 'roadsign', d: 17.6 },
    ],
  },
  {
    name: 'edera', length: 24, wall: '#746b5e', top: 4.0,
    parts: [
      { kind: 'lines', from: 0, to: 24, y: 0.5, h: 3.4, step: 0.7, colour: '#5f574c' },
      { kind: 'plinth', from: 0, to: 24, h: 0.35, colour: '#5d564d' },
      { kind: 'shutter', d: 14.6, w: 2.4, h: 2.4, colour: '#8a8273', frame: '#5d564d' },
      { kind: 'shutter', d: 18.0, w: 2.4, h: 2.4, colour: '#8a8273', frame: '#5d564d' },
      { kind: 'door', d: 21.6, w: 1.0, h: 2.2, colour: '#7d7566', frame: '#5d564d' },
    ],
    above: [
      { kind: 'house', from: 15, to: 24, y: 4.0, h: 4.6, colour: '#f1ead6', shutters: '#b9c4c9' },
      { kind: 'green', from: 0, to: 15.5, y: 3.4, h: 2.9, colour: '#4f8f3a' },
      { kind: 'ivy', from: 0, to: 14, y: 1.6, h: 2.2 },
      { kind: 'green', from: 14.5, to: 22, y: 3.3, h: 1.5, colour: '#3f7a34' },
    ],
  },
  {
    name: 'salmone', length: 16, wall: '#d98f6a', roof: '#7a4030',
    parts: [
      { kind: 'zone', from: 0, to: 16, y: 0, h: 3.7, colour: '#a9a8a4', joints: 1.6 },
      { kind: 'plinth', from: 0, to: 16, h: 0.45, colour: '#77767a' },
      { kind: 'band', from: 0, to: 16, y: 3.7, h: 0.18, colour: '#e9e2d2' },
      { kind: 'glass', d: 1.2, w: 3.4, y: 0.7, h: 2.5, colour: '#8fa9b8', frame: '#4f5f78' },
      { kind: 'glass', d: 5.8, w: 1.4, h: 2.9, colour: '#6f8798', frame: '#4f5f78' },
      { kind: 'glass', d: 8.4, w: 3.0, y: 0.7, h: 2.5, colour: '#8fa9b8', frame: '#4f5f78' },
      { kind: 'glass', d: 12.4, w: 2.6, y: 0.7, h: 2.5, colour: '#8fa9b8', frame: '#4f5f78' },
      { kind: 'lamp', d: 7.5, y: 4.6 },
      { kind: 'window', d: 1.6, w: 1.1, y: 5.3, h: 1.7, shutters: '#5b7fa6' },
      { kind: 'window', d: 5.2, w: 1.1, y: 5.3, h: 1.7, shutters: '#5b7fa6' },
      { kind: 'window', d: 8.8, w: 1.1, y: 5.3, h: 1.7, shutters: '#5b7fa6' },
      { kind: 'window', d: 12.6, w: 1.1, y: 5.3, h: 1.7, shutters: '#5b7fa6' },
    ],
  },
  {
    name: 'muretto', length: 18, wall: '#9d9a94', top: 3.3,
    parts: [
      { kind: 'plinth', from: 0, to: 18, h: 0.3, colour: '#7b7872' },
      { kind: 'notice', d: 0.8, w: 0.8, y: 1.3, h: 1.0, colour: '#d9d6cf' },
      { kind: 'shutter', d: 2.6, w: 2.8, h: 2.7, colour: '#6a5a4c', frame: '#7b7872' },
      { kind: 'door', d: 11.2, w: 1.2, h: 2.3, colour: '#5a5f66', frame: '#7b7872' },
      { kind: 'pipe', d: 16.4, y: 0, colour: '#3a3a3e' },
    ],
    above: [
      { kind: 'house', from: 5, to: 18, y: 3.3, h: 5.2, colour: '#e9cf5a', shutters: '#4f8fc0' },
    ],
  },
  {
    name: 'cancello', length: 8, wall: '#b9b6ae', top: 3.0,
    parts: [
      { kind: 'plinth', from: 0, to: 8, h: 0.3, colour: '#8f8c86' },
      { kind: 'shutter', d: 1.0, w: 3.2, h: 2.6, colour: '#77736c', frame: '#d9d6cf' },
      { kind: 'door', d: 5.6, w: 1.0, h: 2.2, colour: '#6a6f76', frame: '#d9d6cf' },
    ],
    above: [
      { kind: 'house', from: 0, to: 8, y: 3.0, h: 5.4, colour: '#e9cf5a', shutters: '#4f8fc0' },
    ],
  },
  {
    name: 'villa', length: 22, wall: '#e9c24a', roof: '#8a4b36',
    parts: [
      { kind: 'lines', from: 0, to: 22, y: 1.5, h: 2.7, step: 0.55, colour: '#c9a438' },
      { kind: 'zone', from: 0, to: 22, y: 0, h: 1.5, colour: '#dcd6c6' },
      { kind: 'plinth', from: 0, to: 22, h: 0.3, colour: '#a9a59c' },
      { kind: 'band', from: 0, to: 22, y: 4.2, h: 0.2, colour: '#f1e6b8' },
      { kind: 'barred', d: 2.4, w: 1.1, y: 1.8, h: 2.1 },
      { kind: 'pipe', d: 5.0, y: 0, colour: '#8a8f92' },
      { kind: 'barred', d: 7.0, w: 1.1, y: 1.8, h: 2.1 },
      { kind: 'door', d: 10.6, w: 1.3, h: 2.8, colour: '#4a3a30', frame: '#dcd6c6' },
      { kind: 'lamp', d: 12.8, y: 4.6 },
      { kind: 'barred', d: 14.6, w: 1.1, y: 1.8, h: 2.1 },
      { kind: 'barred', d: 19.0, w: 1.1, y: 1.8, h: 2.1 },
      { kind: 'quoins', d: 21.5, h: 4.2 },
      { kind: 'window', d: 2.4, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
      { kind: 'window', d: 7.0, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
      { kind: 'window', d: 10.7, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
      { kind: 'window', d: 14.6, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
      { kind: 'window', d: 19.0, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
    ],
  },
];

export const RIGHT = [
  {
    // Measured on photo 1 flattened (15 December): the beauty shop window ends where the plain
    // wall of number 20 starts, 4.9 m in (the map puts the arch below at 17.9 m). Before it the
    // glass door of the same shop, cut by the start line. Upper windows not in the photo, estimated.
    name: 'estetica', length: 4.9, measured: true, wall: '#dba77c', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 4.9, h: 0.45, colour: '#c4926c' },
      { kind: 'glass', d: 0.05, w: 1.0, h: 2.5, colour: '#4a4440', frame: '#e8e4dc' },
      { kind: 'sign', d: 0, w: 1.1, y: 2.65, h: 0.4, colour: '#2c3442', ink: '#eee', text: '' },
      { kind: 'glass', d: 2.5, w: 2.35, h: 2.3, colour: '#4a4440', frame: '#c9bfae' },
      { kind: 'sign', d: 2.5, w: 2.35, y: 2.4, h: 0.5, colour: '#3a4a62', ink: '#eee', text: 'ESTETICA' },
      { kind: 'lamp', d: 4.0, y: 3.2 },
      { kind: 'band', from: 0, to: 4.9, y: 4.1, h: 0.18, colour: '#e8d2b4' },
      { kind: 'window', d: 1.6, w: 1.1, y: 5.5, h: 1.6, shutters: GREEN },
    ],
  },
  {
    // Measured on photo 3 flattened (15 December), the arch end on photo 5: 5.7 m of plain wall,
    // the bakery front (stone frame 5.4 m wide and 4.4 m high, a recessed side door, shutter 3.6 m,
    // painted sign), then 1.9 m of wall to the arch. Upper windows not in the photos, estimated.
    name: 'panificio', length: 13.0, measured: true, wall: '#d9a57e', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 13.0, h: 0.8, colour: '#c9a283' },
      { kind: 'zone', from: 5.7, to: 11.1, y: 0, h: 4.4, colour: '#cfc6b4' },
      { kind: 'zone', from: 5.85, to: 10.95, y: 0, h: 4.25, colour: '#b9a890' },
      { kind: 'opening', d: 9.5, w: 1.35, h: 2.6, colour: '#9a948a', frame: '#b9a890' },
      { kind: 'shutter', d: 5.9, w: 3.6, h: 2.5, colour: '#8c8e90', frame: '#b9a890' },
      { kind: 'sign', d: 5.85, w: 4.0, y: 2.55, h: 1.45, colour: '#d98a3a', ink: '#3a2a20', text: 'PANIFICIO' },
      { kind: 'number', d: 11.35, y: 3.3, text: '20' },
      { kind: 'band', from: 0, to: 13.0, y: 4.5, h: 0.18, colour: '#e8d2b4' },
      { kind: 'window', d: 2.2, w: 1.1, y: 5.5, h: 1.6, shutters: GREEN },
      { kind: 'window', d: 7.6, w: 1.1, y: 5.5, h: 1.6, shutters: GREEN },
      { kind: 'window', d: 11.4, w: 1.1, y: 5.5, h: 1.6, shutters: GREEN },
    ],
  },
  {
    // The covered passage to the side lane (photo 5, 2.1 m wide; the map gives 2.3 m).
    name: 'arco', length: 2.3, measured: true, wall: '#d9a57e', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 2.3, h: 0.8, colour: '#c9a283' },
      { kind: 'opening', d: 0.12, w: 2.06, h: 3.0, colour: '#6a5e52', arch: true },
      { kind: 'sign', d: 0.75, w: 0.6, y: 2.45, h: 0.28, colour: '#f1efe8', ink: '#2a2a2a', text: 'VICOLO' },
    ],
  },
  {
    // Measured on photo 7 flattened (15 December): 8.8 m from the arch, rusticated ground floor up to
    // the cornice at 3.8 m, two shops. Upper windows not in the photo, estimated.
    name: 'polleria', length: 8.8, measured: true, wall: '#e6e3da', roof: '#7a4030',
    parts: [
      { kind: 'zone', from: 0, to: 8.8, y: 0, h: 3.83, colour: '#ded3c2' },
      { kind: 'lines', from: 0, to: 8.8, y: 0.9, h: 2.93, step: 0.28, colour: '#8a7868' },
      { kind: 'plinth', from: 0, to: 8.8, h: 0.86, colour: STONE },
      { kind: 'band', from: 0, to: 8.8, y: 3.83, h: 0.2, colour: '#efe9dc' },
      { kind: 'shutter', d: 1.9, w: 1.48, h: 2.37, colour: '#6f7378', frame: '#b9b6ae' },
      { kind: 'sign', d: 1.87, w: 1.7, y: 2.43, h: 0.52, colour: '#3f8068', ink: '#fff', text: 'POLLERIA' },
      { kind: 'number', d: 3.75, y: 2.6, text: '22' },
      { kind: 'pipe', d: 5.4, y: 2.4, colour: '#2c2c30' },
      { kind: 'shutter', d: 6.43, w: 1.43, h: 2.5, colour: '#6f7378', frame: '#b9b6ae' },
      { kind: 'sign', d: 6.4, w: 1.46, y: 2.54, h: 0.47, colour: '#3f8068', ink: '#fff', text: 'SALUMERIA' },
      { kind: 'window', d: 1.9, w: 1.1, y: 5.6, h: 1.6, shutters: GREEN },
      { kind: 'window', d: 6.4, w: 1.1, y: 5.6, h: 1.6, shutters: GREEN },
    ],
  },
  {
    // From the regional map: a cream house in the same front, 3.5 m, up to the yard. Seen only far
    // away on photo 7, details estimated.
    name: 'crema', length: 3.5, measured: true, wall: '#e8dcc0', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 3.5, h: 0.6, colour: STONE },
      { kind: 'door', d: 1.2, w: 1.0, h: 2.3, colour: '#55595c', frame: '#efe9dc' },
      { kind: 'window', d: 1.2, w: 1.0, y: 5.5, h: 1.6, shutters: GREEN },
    ],
  },
  {
    // The yard: on the map it runs 8.8 m (to 41.3 m), here cut to 4.1 m so the houses after it keep
    // their places. Its own measure is left for a later stretch.
    name: 'piazzetta', length: 4.1, measured: true, wall: '#e3cfa2', roof: '#8a4b36', setback: true,
    // Our photos (15 December): an open asphalt yard with a disabled parking bay, green pots along
    // the wall, an electric cabinet and a litter bin. No tree, bench, bicycle or bollards: bare.
    bare: true,
    parts: [
      { kind: 'plinth', from: 0, to: 4.1, h: 0.55, colour: '#cbbf9f' },
      { kind: 'band', from: 0, to: 4.1, y: 3.95, h: 0.14, colour: '#cdb98c' },
      { kind: 'door', d: 0.5, w: 0.9, h: 2.2, colour: '#55595c', frame: '#efe9dc' },
      { kind: 'barred', d: 0.5, w: 0.9, y: 2.5, h: 1.2 },
      { kind: 'pots', from: 1.6, to: 3.9, colour: '#8fd62a' },
      { kind: 'number', d: 1.65, y: 2.45, text: '1' },
      { kind: 'window', d: 2.4, w: 1.1, y: 5.6, h: 1.6, shutters: BROWN },
    ],
  },
  {
    name: 'civico32', length: 14, wall: '#e3b24a', roof: '#7a4030',
    parts: [
      { kind: 'zone', from: 0, to: 6.2, y: 0, h: BUILDING_HEIGHT, colour: '#d6bcab' },
      { kind: 'plinth', from: 0, to: 6.2, h: 0.9, colour: '#9c8f86' },
      { kind: 'glass', d: 0.1, w: 0.9, h: 2.5, colour: '#3a3436', frame: '#efe9dc', figures: true },
      { kind: 'glass', d: 3.2, w: 1.8, h: 2.6, colour: '#6d7478', frame: '#2c2a2a' },
      { kind: 'sign', d: 5.05, w: 0.3, y: 2.55, h: 0.25, colour: '#f1efe8', ink: INK, text: '32' },
      { kind: 'lines', from: 6.2, to: 14, y: 0.9, h: 3.0, step: 0.42, colour: '#9a8c7c' },
      { kind: 'plinth', from: 6.2, to: 14, h: 0.6, colour: STONE },
      { kind: 'pipe', d: 6.1, y: 0, colour: '#3a3a3e' },
      { kind: 'glass', d: 10.4, w: 2.2, h: 2.8, colour: '#7d858a', frame: '#bdb8ae', band: 0.5 },
      { kind: 'band', from: 6.2, to: 14, y: 3.9, h: 0.2, colour: '#f1ece0' },
      { kind: 'balcony', from: 8.4, to: 12.6, y: 4.1 },
      { kind: 'lamp', d: 7.2, y: 4.5 },
      { kind: 'window', d: 9.9, w: 1.2, y: 4.3, h: 2.3, shutters: '#6d6d6a' },
      { kind: 'window', d: 1.8, w: 1.1, y: 5.4, h: 1.6, shutters: GREEN },
    ],
  },
  {
    name: 'palazzo36', length: 14, wall: '#e8dcc0', roof: '#7a4030',
    parts: [
      { kind: 'lines', from: 0, to: 14, y: 0.9, h: 3.0, step: 0.5, colour: '#b3a58c' },
      { kind: 'plinth', from: 0, to: 14, h: 0.7, colour: '#9a938a' },
      { kind: 'band', from: 0, to: 14, y: 3.9, h: 0.2, colour: '#f1ece0' },
      { kind: 'glass', d: 0.6, w: 2.6, h: 2.9, colour: '#7a5a40', frame: '#efe9dc', band: 0.5 },
      { kind: 'number', d: 3.45, y: 2.3, text: '36' },
      { kind: 'glass', d: 4.6, w: 2.2, y: 0.9, h: 2.0, colour: '#8fa6a3', frame: '#7f8a80' },
      { kind: 'glass', d: 7.8, w: 1.6, y: 0.9, h: 2.0, colour: '#8fa6a3', frame: '#7f8a80' },
      { kind: 'shutter', d: 10.6, w: 1.5, h: 2.5, colour: '#8a8f92', frame: '#d9d2c2' },
      { kind: 'lamp', d: 13.0, y: 4.5 },
      { kind: 'window', d: 5.2, w: 1.2, y: 4.3, h: 2.3, shutters: '#6d6d6a' },
      { kind: 'window', d: 8.0, w: 1.2, y: 4.3, h: 2.3, shutters: '#6d6d6a' },
      { kind: 'balcony', from: 4.4, to: 9.8, y: 4.1 },
      { kind: 'window', d: 1.4, w: 1.1, y: 5.4, h: 1.6, shutters: '#6d6d6a' },
      { kind: 'window', d: 11.2, w: 1.1, y: 5.4, h: 1.6, shutters: '#6d6d6a' },
    ],
  },
  {
    name: 'gelateria', length: 12, wall: '#e9c27a', roof: '#8a4b36',
    parts: [
      { kind: 'zone', from: 5.3, to: 12, y: 0, h: BUILDING_HEIGHT, colour: '#e2dccf' },
      { kind: 'plinth', from: 0, to: 5.3, h: 0.5, colour: '#b79f73' },
      { kind: 'plinth', from: 5.3, to: 12, h: 0.5, colour: '#a9a59c' },
      { kind: 'barred', d: 1.6, w: 0.9, y: 1.6, h: 1.4 },
      { kind: 'quoins', d: 4.9, h: 4.0 },
      { kind: 'shutter', d: 6.2, w: 1.7, h: 2.3, colour: '#8b979c', frame: '#c9c4b8' },
      { kind: 'door', d: 8.9, w: 1.1, h: 2.3, colour: '#6a4a36', frame: '#c9c4b8' },
      { kind: 'sign', d: 5.9, w: 4.7, y: 3.05, h: 0.6, colour: '#f6f3ec', ink: '#b02a2a', text: 'PASTICCERIA · GELATERIA' },
      { kind: 'canopy', d: 6.0, w: 2.1, y: 2.35, colour: '#efe6cf' },
      { kind: 'canopy', d: 8.6, w: 1.7, y: 2.35, colour: '#efe6cf' },
      { kind: 'plant', d: 10.3, h: 1.5, pot: '#b5553a' },
      { kind: 'window', d: 2.0, w: 1.1, y: 5.4, h: 1.6, shutters: BROWN },
      { kind: 'window', d: 6.5, w: 1.1, y: 5.4, h: 1.6, shutters: GREEN },
      { kind: 'window', d: 9.6, w: 1.1, y: 5.4, h: 1.6, shutters: GREEN },
    ],
  },
  {
    name: 'regali', length: 12, wall: '#c4c2bc', roof: '#7a4030',
    parts: [
      { kind: 'zone', from: 0, to: 12, y: 3.7, h: BUILDING_HEIGHT - 3.7, colour: '#e6dcc8' },
      { kind: 'plinth', from: 0, to: 12, h: 0.4, colour: '#8f8d88' },
      { kind: 'band', from: 0, to: 12, y: 3.65, h: 0.16, colour: '#efe9dc' },
      { kind: 'archglass', d: 0.8, w: 1.3, h: 2.6, colour: '#6f7b80', frame: '#a9a7a2' },
      { kind: 'shutter', d: 3.0, w: 1.3, h: 2.5, colour: '#a9aeb0', frame: '#a9a7a2' },
      { kind: 'sign', d: 1.2, w: 3.6, y: 3.0, h: 0.45, colour: '#c4c2bc', ink: '#fff', text: 'REGALI · CASA' },
      { kind: 'archglass', d: 5.6, w: 2.4, h: 3.1, colour: '#3b3a3c', frame: '#a9a7a2', lights: true },
      { kind: 'plant', d: 2.0, h: 1.3, pot: '#b5553a' },
      { kind: 'plant', d: 4.4, h: 1.3, pot: '#b5553a' },
      { kind: 'lamp', d: 8.6, y: 4.4 },
      { kind: 'archglass', d: 9.4, w: 1.6, h: 2.8, colour: '#6f7b80', frame: '#a9a7a2' },
      { kind: 'window', d: 3.0, w: 1.2, y: 4.2, h: 2.3, shutters: '#6d6d6a' },
      { kind: 'balcony', from: 2.0, to: 5.4, y: 4.0 },
      { kind: 'window', d: 6.4, w: 1.1, y: 5.2, h: 1.6, shutters: '#6d6d6a' },
      { kind: 'window', d: 9.8, w: 1.1, y: 5.2, h: 1.6, shutters: '#6d6d6a' },
    ],
  },
  {
    name: 'libreria', length: 10, wall: '#e4dccb', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 10, h: 0.4, colour: '#a9a59c' },
      { kind: 'zone', from: 0.4, to: 6.4, y: 0, h: 3.6, colour: '#8fcdb0', edge: true },
      { kind: 'sign', d: 0.6, w: 5.6, y: 2.85, h: 0.6, colour: '#b5e2cd', ink: '#2f5a48', text: 'LIBRERIA' },
      { kind: 'books', d: 0.7, w: 2.4, y: 0.6, h: 2.05 },
      { kind: 'glass', d: 3.35, w: 0.9, h: 2.6, colour: '#5a7a6c', frame: '#6fb596' },
      { kind: 'books', d: 4.5, w: 1.7, y: 0.6, h: 2.05 },
      { kind: 'glass', d: 7.0, w: 1.2, h: 2.6, colour: '#dfe5e6', frame: '#fff' },
      { kind: 'sign', d: 6.9, w: 2.7, y: 2.8, h: 0.5, colour: '#f4f4f2', ink: '#777', text: '' },
      { kind: 'glass', d: 8.5, w: 1.1, y: 0.8, h: 1.8, colour: '#dfe5e6', frame: '#fff' },
      { kind: 'window', d: 2.4, w: 1.2, y: 4.3, h: 2.3, shutters: '#6d6d6a' },
      { kind: 'balcony', from: 1.2, to: 5.0, y: 4.1 },
      { kind: 'window', d: 7.4, w: 1.1, y: 5.3, h: 1.6, shutters: '#6d6d6a' },
    ],
  },
  {
    name: 'portici', length: 12, wall: '#d2cdc3', roof: '#7a4030',
    parts: [
      { kind: 'lines', from: 0, to: 12, y: 0.6, h: 3.3, step: 0.45, colour: '#9a9288' },
      { kind: 'plinth', from: 0, to: 12, h: 0.5, colour: '#8f8d88' },
      { kind: 'band', from: 0, to: 12, y: 3.9, h: 0.2, colour: '#efe9dc' },
      { kind: 'archglass', d: 0.2, w: 1.5, h: 3.3, colour: '#7f9a94', frame: '#b9b4aa' },
      { kind: 'pillar', d: 1.9, w: 0.8, h: 3.85, colour: '#c9a48c' },
      { kind: 'archglass', d: 3.0, w: 2.2, h: 3.4, colour: '#7f9a94', frame: '#b9b4aa', panel: 0.9 },
      { kind: 'pillar', d: 5.5, w: 0.8, h: 3.85, colour: '#c9a48c' },
      { kind: 'archglass', d: 6.6, w: 2.2, h: 3.4, colour: '#7f9a94', frame: '#b9b4aa', panel: 0.9 },
      { kind: 'pillar', d: 9.1, w: 0.8, h: 3.85, colour: '#c9a48c' },
      { kind: 'glass', d: 10.3, w: 1.3, h: 2.6, colour: '#8a8f86', frame: '#b9b4aa' },
      { kind: 'sign', d: 10.1, w: 1.7, y: 2.75, h: 0.7, colour: '#e8502c', ink: '#fff', text: 'FRUTTA' },
      { kind: 'topiary', d: 1.95, h: 1.9 },
      { kind: 'topiary', d: 5.55, h: 1.9 },
      { kind: 'topiary', d: 9.15, h: 1.9 },
      { kind: 'window', d: 3.5, w: 1.2, y: 4.3, h: 2.3, shutters: '#6d6d6a' },
      { kind: 'window', d: 7.1, w: 1.2, y: 4.3, h: 2.3, shutters: '#6d6d6a' },
      { kind: 'balcony', from: 2.8, to: 9.0, y: 4.1 },
      { kind: 'window', d: 0.4, w: 1.1, y: 5.3, h: 1.6, shutters: '#6d6d6a' },
      { kind: 'window', d: 10.4, w: 1.1, y: 5.3, h: 1.6, shutters: '#6d6d6a' },
    ],
  },
  // The grey-green building on the inside of the right turn, then the asphalt street.
  {
    name: 'grigioverde', length: 22, wall: '#bcc2b0', roof: '#7a4030',
    parts: [
      { kind: 'lines', from: 0, to: 22, y: 0.9, h: 3.4, step: 0.55, colour: '#8f9686' },
      { kind: 'plinth', from: 0, to: 22, h: 0.9, colour: '#8f8d88' },
      { kind: 'band', from: 0, to: 22, y: 4.3, h: 0.2, colour: '#e3e6da' },
      { kind: 'glass', d: 0.8, w: 2.0, h: 2.8, colour: '#6f7b80', frame: '#8f8d88', band: 0.5 },
      { kind: 'canopy', d: 0.6, w: 2.4, y: 2.8, colour: '#e6e0d0' },
      { kind: 'window', d: 4.2, w: 1.1, y: 1.7, h: 1.8, shutters: '#5b7fa6' },
      { kind: 'pipe', d: 6.4, y: 0, colour: '#3a3a3e' },
      { kind: 'glass', d: 8.6, w: 1.6, h: 2.7, colour: '#4a5458', frame: '#77767a' },
      { kind: 'window', d: 12.4, w: 1.1, y: 1.9, h: 1.7, shutters: '#a9a59c' },
      { kind: 'lamp', d: 14.6, y: 4.7 },
      { kind: 'window', d: 16.4, w: 1.1, y: 1.9, h: 1.7, shutters: '#a9a59c' },
      { kind: 'roadsign', d: 19.4 },
      { kind: 'quoins', d: 21.5, h: 4.3 },
      { kind: 'window', d: 1.2, w: 1.1, y: 5.4, h: 1.7, shutters: '#5b7fa6' },
      { kind: 'window', d: 4.2, w: 1.1, y: 5.4, h: 1.7, shutters: '#5b7fa6' },
      { kind: 'window', d: 8.8, w: 1.1, y: 5.4, h: 1.7, shutters: '#5b7fa6' },
      { kind: 'window', d: 12.4, w: 1.1, y: 5.4, h: 1.7, shutters: '#5b7fa6' },
      { kind: 'window', d: 16.4, w: 1.1, y: 5.4, h: 1.7, shutters: '#5b7fa6' },
      { kind: 'window', d: 20.0, w: 1.1, y: 5.4, h: 1.7, shutters: '#5b7fa6' },
    ],
  },
  {
    name: 'crema', length: 28, wall: '#e6dcc0', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 28, h: 0.9, colour: '#a39c8e' },
      { kind: 'band', from: 0, to: 28, y: 4.5, h: 0.16, colour: '#d2c9b0' },
      { kind: 'barred', d: 1.6, w: 1.2, y: 1.5, h: 2.5 },
      { kind: 'barred', d: 5.8, w: 1.2, y: 1.5, h: 2.5 },
      { kind: 'barred', d: 10.0, w: 1.2, y: 1.5, h: 2.5 },
      { kind: 'pipe', d: 12.4, y: 0, colour: '#8a8f92' },
      { kind: 'barred', d: 14.2, w: 1.2, y: 1.5, h: 2.5 },
      { kind: 'barred', d: 18.4, w: 1.2, y: 1.5, h: 2.5 },
      { kind: 'lamp', d: 20.8, y: 4.9 },
      { kind: 'barred', d: 22.6, w: 1.2, y: 1.5, h: 2.5 },
      { kind: 'barred', d: 26.0, w: 1.0, y: 1.5, h: 2.5 },
      { kind: 'window', d: 1.6, w: 1.1, y: 5.5, h: 1.7, shutters: '#c9c2b0' },
      { kind: 'window', d: 5.8, w: 1.1, y: 5.5, h: 1.7, shutters: '#c9c2b0' },
      { kind: 'window', d: 10.0, w: 1.1, y: 5.5, h: 1.7, shutters: '#c9c2b0' },
      { kind: 'window', d: 14.2, w: 1.1, y: 5.5, h: 1.7, shutters: '#c9c2b0' },
      { kind: 'window', d: 18.4, w: 1.1, y: 5.5, h: 1.7, shutters: '#c9c2b0' },
      { kind: 'window', d: 22.6, w: 1.1, y: 5.5, h: 1.7, shutters: '#c9c2b0' },
    ],
  },
  {
    name: 'giardino', length: 16, wall: '#b0aca2', top: 0.9,
    parts: [
      { kind: 'plinth', from: 0, to: 16, h: 0.3, colour: '#8f8c86' },
    ],
    above: [
      { kind: 'house', from: 3, to: 15, y: 0.9, h: 7.2, colour: '#f2efe6', shutters: '#c9c6bd' },
      { kind: 'green', from: 0, to: 8.6, y: 0.8, h: 1.9, colour: '#3f7a34' },
      { kind: 'railing', from: 9.2, to: 12.4, y: 0, h: 2.1 },
      { kind: 'pillar', d: 8.6, w: 0.6, h: 2.5, colour: '#d9d4c4' },
      { kind: 'pillar', d: 12.4, w: 0.6, h: 2.5, colour: '#d9d4c4' },
      { kind: 'railing', from: 13.0, to: 15.4, y: 0.9, h: 1.2 },
      { kind: 'pillar', d: 15.4, w: 0.6, h: 2.5, colour: '#d9d4c4' },
    ],
  },
  {
    name: 'casabianca', length: 12, wall: '#f0eee6', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 12, h: 0.7, colour: '#8f8d88' },
      { kind: 'window', d: 1.4, w: 1.1, y: 1.6, h: 1.7, shutters: '#c9c6bd' },
      { kind: 'pipe', d: 3.4, y: 0, colour: '#8a8f92' },
      { kind: 'door', d: 5.2, w: 1.3, h: 2.5, colour: '#5f86a8', frame: '#cfc6b4' },
      { kind: 'sign', d: 5.1, w: 1.5, y: 2.8, h: 0.6, colour: '#1f8a6a', ink: '#fff', text: '' },
      { kind: 'pots', from: 4.2, to: 5.0, colour: '#b5553a' },
      { kind: 'pots', from: 6.8, to: 7.6, colour: '#b5553a' },
      { kind: 'window', d: 9.0, w: 1.1, y: 1.6, h: 1.7, shutters: '#c9c6bd' },
      { kind: 'window', d: 1.4, w: 1.1, y: 5.3, h: 1.7, shutters: '#c9c6bd' },
      { kind: 'window', d: 5.3, w: 1.1, y: 5.3, h: 1.7, shutters: '#c9c6bd' },
      { kind: 'window', d: 9.0, w: 1.1, y: 5.3, h: 1.7, shutters: '#c9c6bd' },
    ],
  },
  {
    name: 'recinzione', length: 14, wall: '#a9a6a0', top: 1.0,
    parts: [
      { kind: 'plinth', from: 0, to: 14, h: 0.3, colour: '#8f8c86' },
    ],
    above: [
      { kind: 'green', from: 0, to: 8.4, y: 0.9, h: 4.6, colour: '#3f7a34' },
      { kind: 'railing', from: 0.3, to: 8.0, y: 1.0, h: 1.4 },
      { kind: 'pillar', d: 8.0, w: 0.55, h: 2.9, colour: '#b9b6ae' },
      { kind: 'railing', from: 8.55, to: 11.4, y: 0, h: 2.8 },
      { kind: 'pillar', d: 11.4, w: 0.55, h: 2.9, colour: '#b9b6ae' },
      { kind: 'green', from: 12.0, to: 14, y: 0.9, h: 3.6, colour: '#2f6a34' },
    ],
  },
  {
    name: 'moderno', length: 14, wall: '#cfccc6', top: 3.6,
    parts: [
      { kind: 'plinth', from: 0, to: 14, h: 0.15, colour: '#a9a6a0' },
      { kind: 'shutter', d: 5.4, w: 3.0, h: 2.7, colour: '#8d8a86', frame: '#e3e0da' },
      { kind: 'lamp', d: 3.6, y: 2.6 },
    ],
    above: [
      { kind: 'green', from: 0, to: 14, y: 3.5, h: 4.6, colour: '#2f6a34' },
    ],
  },
];

// The yellow villa that faces the end of the street, across the stop line.
export const END = {
  name: 'fine', length: 22, wall: '#f0c93a', roof: '#8a4b36',
  parts: [
    { kind: 'zone', from: 0, to: 22, y: 4.3, h: 3.2, colour: '#b98a62' },
    { kind: 'lines', from: 0, to: 22, y: 4.5, h: 3.0, step: 0.35, colour: '#a17650' },
    { kind: 'plinth', from: 0, to: 22, h: 0.6, colour: '#b9b4aa' },
    { kind: 'band', from: 0, to: 22, y: 4.2, h: 0.2, colour: '#f6e7a8' },
    { kind: 'window', d: 2.0, w: 1.2, y: 1.6, h: 1.9, shutters: '#6d6d6a' },
    { kind: 'notice', d: 4.4, w: 1.5, y: 1.9, h: 1.7, colour: '#2463b4' },
    { kind: 'zone', from: 6.2, to: 8.2, y: 0.3, h: 0.5, colour: '#c83a34', edge: true },
    { kind: 'portal', d: 10.0, w: 1.8, h: 3.2 },
    { kind: 'zone', from: 13.8, to: 15.8, y: 0.3, h: 0.5, colour: '#c83a34', edge: true },
    { kind: 'window', d: 17.6, w: 1.2, y: 1.6, h: 1.9, shutters: '#a85a4a' },
    { kind: 'window', d: 3.0, w: 1.2, y: 5.0, h: 1.9, shutters: '#a85a4a' },
    { kind: 'window', d: 10.3, w: 1.2, y: 5.0, h: 1.9, shutters: '#a85a4a' },
    { kind: 'balcony', from: 8.6, to: 13.2, y: 4.8 },
    { kind: 'window', d: 17.6, w: 1.2, y: 5.0, h: 1.9, shutters: '#a85a4a' },
  ],
};

// The pedestrian street is 139 m long on the map, while the pieces traced by eye add up to 100 m.
// Each piece is made longer by spreading its doors and windows apart; their own sizes stay the same.
const PEDESTRIAN_STRETCH = 1.39;
function stretch(building) {
  if (building.measured) return;      // measured on a flattened photo: already its real size
  building.length = Math.round(building.length * PEDESTRIAN_STRETCH * 10) / 10;
  for (const part of building.parts) {
    if (part.from !== undefined) {
      part.from *= PEDESTRIAN_STRETCH;
      part.to *= PEDESTRIAN_STRETCH;
    }
    if (part.d !== undefined) part.d = (part.d + (part.w || 0) / 2) * PEDESTRIAN_STRETCH - (part.w || 0) / 2;
  }
}
LEFT.slice(0, LEFT.findIndex((building) => building.name === 'incrocio')).forEach(stretch);
RIGHT.slice(0, RIGHT.findIndex((building) => building.name === 'grigioverde')).forEach(stretch);

// ---- The rest of the lap, from the photos of 19 December: Viale Lombardia, Piazza degli Eroi,
// Via Viganò, Via Trento, Piazza Prinetti and back into Via Collegio. Lengths follow the map;
// each building is one photo pair, read RIGHT then LEFT in the driving direction.
const windowsAt = (ds, y, h, shutters, w = 1.1) => ds.map((d) => ({ kind: 'window', d, w, y, h, shutters }));
const spaced = (from, to, step) => {
  const out = [];
  for (let d = from; d + 1.1 <= to; d += step) out.push(Math.round(d * 10) / 10);
  return out;
};
// A plain town house: stone plinth, what stands on the ground floor, and rows of shuttered windows above.
function house(name, length, wall, { shutters = BROWN, floors = [5.4], step = 3.6, ground = [], plinth = STONE, roof = '#8a4b36', start = 1.2, h = 1.6 } = {}) {
  const parts = [{ kind: 'plinth', from: 0, to: length, h: 0.5, colour: plinth }, ...ground];
  for (const y of floors) parts.push(...windowsAt(spaced(start, length, step), y, h, shutters));
  return { name, length, wall, roof, parts };
}
// A side street or an open corner: nothing stands there.
const gap = (length) => ({ name: 'varco', length, wall: '#8a8a8c', top: 0, parts: [], above: [] });
// Ground floor helpers.
const shop = (d, w, text, colour, ink = '#fff') => [
  { kind: 'glass', d, w, h: 2.6, colour: '#6f8f8c', frame: '#77767a', band: 0.5 },
  { kind: 'sign', d, w, y: 2.85, h: 0.6, colour, ink, text },
];
const brownDoor = (d, w = 1.3, h = 2.6) => ({ kind: 'door', d, w, h, colour: '#5a3a26', frame: '#d2c9b4' });
const garage = (d, w = 2.6, colour = '#6a4a32') => ({ kind: 'shutter', d, w, h: 2.6, colour, frame: '#b9b4aa' });

// Checked against the satellite view: where the buildings stand back from the street, they get
// setback (metres from the kerb); garden: true where the space in front is green, not paving.
const back = (building, setback, garden = false) => Object.assign(building, { setback }, garden ? { garden } : {});

const LAP_LEFT = [
  gap(3),
  // Corner of Via Parini and Viale Lombardia: the yellow villa with the grey rusticated base.
  END,
  // Viale Lombardia, tree-lined.
  { name: 'rustico', length: 10, wall: '#e2b84c', top: 2.6,
    parts: [{ kind: 'lines', from: 0, to: 10, y: 0.4, h: 2.2, step: 0.45, colour: '#c99d34' }, { kind: 'plinth', from: 0, to: 10, h: 0.4, colour: '#a9a59c' }],
    above: [{ kind: 'green', from: 0, to: 4, y: 2.5, h: 3.6, colour: '#3f7a34' }, { kind: 'house', from: 3.5, to: 10, y: 2.6, h: 5.6, colour: '#f2efe6', shutters: '#9a9a96' }] },
  back(house('villabianca', 14, '#efebe0', { shutters: '#8d8d8a', ground: [brownDoor(6.2), { kind: 'lamp', d: 11, y: 4.4 }, ...windowsAt([1.6, 10.2], 1.6, 1.7, '#8d8d8a')] }), 10, true),
  back(house('ornata', 14, '#ecc55a', { floors: [3.9, 6.6], h: 1.5, ground: [
    { kind: 'roadsign', d: 0.8 }, brownDoor(5.8, 1.5, 2.9), { kind: 'quoins', d: 13.5, h: 9 }, { kind: 'balcony', from: 4.8, to: 8.4, y: 3.7 },
    ...windowsAt([2.4, 10.2], 1.4, 1.6, BROWN)] }), 10, true),
  back(house('persiane', 12, '#f0ece4', { shutters: '#8d8d8a', ground: [
    ...shop(1.0, 3.0, 'ESTETICA', '#d97aa0'), brownDoor(6.4, 1.1, 2.4), { kind: 'window', d: 9.2, w: 1.1, y: 1.4, h: 1.6, shutters: '#8d8d8a' }] }), 10, true),
  { name: 'pilastri', length: 14, wall: '#a9a6a0', top: 1.0,
    parts: [{ kind: 'plinth', from: 0, to: 14, h: 0.3, colour: '#8f8c86' }],
    above: [{ kind: 'green', from: 0, to: 14, y: 0.9, h: 3.0, colour: '#2f6a34' }, { kind: 'railing', from: 0.4, to: 5.6, y: 1.0, h: 1.2 },
      { kind: 'pillar', d: 5.6, w: 0.7, h: 2.8, colour: '#c9c2b0' }, { kind: 'railing', from: 6.3, to: 8.6, y: 0, h: 2.4 },
      { kind: 'pillar', d: 8.6, w: 0.7, h: 2.8, colour: '#c9c2b0' }, { kind: 'railing', from: 9.3, to: 13.6, y: 1.0, h: 1.2 }] },
  { name: 'bacheche', length: 8, wall: '#b9b2a2', top: 2.6,
    parts: [{ kind: 'plinth', from: 0, to: 8, h: 0.3, colour: '#8f8c86' },
      { kind: 'notice', d: 0.8, w: 1.6, y: 0.8, h: 1.2, colour: '#2463b4' }, { kind: 'notice', d: 3.2, w: 1.6, y: 0.8, h: 1.2, colour: '#2463b4' },
      { kind: 'notice', d: 5.6, w: 1.6, y: 0.8, h: 1.2, colour: '#2463b4' }],
    above: [{ kind: 'green', from: 0, to: 8, y: 2.5, h: 4.0, colour: '#3f7a34' }] },
  { name: 'sassi', length: 36, wall: '#9a8a74', top: 3.0,
    parts: [{ kind: 'lines', from: 0, to: 36, y: 0.3, h: 2.7, step: 0.32, colour: '#7e6f5c' },
      { kind: 'band', from: 0, to: 36, y: 1.2, h: 0.14, colour: '#a85a3e' }, { kind: 'band', from: 0, to: 36, y: 2.3, h: 0.14, colour: '#a85a3e' },
      { kind: 'plinth', from: 0, to: 36, h: 0.3, colour: '#6f665a' }, { kind: 'door', d: 22.4, w: 1.2, h: 2.3, colour: '#4a3a30', frame: '#7e6f5c' }],
    above: [{ kind: 'green', from: 0, to: 14, y: 2.9, h: 5.2, colour: '#2f6a34' }, { kind: 'green', from: 16, to: 30, y: 2.9, h: 5.8, colour: '#3f7a34' },
      { kind: 'green', from: 31, to: 36, y: 2.9, h: 4.2, colour: '#2f6a34' }] },
  { name: 'cedro', length: 20, wall: '#a9a6a0', top: 0.6,
    parts: [{ kind: 'plinth', from: 0, to: 20, h: 0.3, colour: '#8f8c86' }],
    above: [{ kind: 'house', from: 9, to: 20, y: 0.6, h: 3.6, colour: '#e6dcc8', shutters: '#8d8d8a' },
      { kind: 'green', from: 0, to: 10, y: 0.6, h: 8.2, colour: '#24502c' }] },
  // Piazza degli Eroi and Via Viganò: porphyry paving, the town hall far back across the square,
  // the newsstand, then the garden with its trees.
  { name: 'banca', length: 14, setback: 14, wall: '#8a6a52', roof: '#5a4a40',
    parts: [{ kind: 'lines', from: 0, to: 14, y: 0, h: 9.5, step: 1.2, colour: '#6f5440' }, { kind: 'plinth', from: 0, to: 14, h: 0.4, colour: '#77767a' },
      { kind: 'glass', d: 1.0, w: 5.0, h: 3.0, colour: '#5d7672', frame: '#3a3634' }, { kind: 'sign', d: 1.0, w: 5.0, y: 3.2, h: 0.6, colour: '#3a3634', ink: '#e9e2d2', text: 'BANCA' },
      { kind: 'glass', d: 7.4, w: 5.4, h: 3.0, colour: '#5d7672', frame: '#3a3634' },
      { kind: 'glass', d: 1.0, w: 12, y: 4.6, h: 1.6, colour: '#6f8798', frame: '#3a3634' }, { kind: 'glass', d: 1.0, w: 12, y: 7.0, h: 1.6, colour: '#6f8798', frame: '#3a3634' }] },
  { name: 'fasce', length: 14, setback: 14, wall: '#d9d4ca', roof: '#5a4a40',
    parts: [{ kind: 'plinth', from: 0, to: 14, h: 0.4, colour: '#77767a' },
      { kind: 'band', from: 0, to: 14, y: 3.4, h: 0.5, colour: '#b9b4aa' }, { kind: 'band', from: 0, to: 14, y: 6.2, h: 0.5, colour: '#b9b4aa' },
      ...shop(0.8, 4.2, 'OTTICA', '#2f4f6f'), ...shop(7.6, 4.6, 'CAFFÈ', '#6b4630'),
      { kind: 'glass', d: 0.8, w: 12.4, y: 4.3, h: 1.6, colour: '#6f8798', frame: '#9a9a98' }, { kind: 'glass', d: 0.8, w: 12.4, y: 7.1, h: 1.6, colour: '#6f8798', frame: '#9a9a98' }] },
  back(house('comune', 18, '#e8dcc0', { shutters: '#6d6d6a', floors: [4.2, 6.9], h: 1.6, ground: [
    { kind: 'portal', d: 8.0, w: 2.0, h: 3.3 }, { kind: 'sign', d: 7.4, w: 3.2, y: 3.4, h: 0.5, colour: '#f4f1ea', ink: '#7a2f2a', text: 'MUNICIPIO' },
    { kind: 'flags', d: 9.0, y: 6.0 }, ...windowsAt([2.0, 4.6, 12.6, 15.2], 1.2, 1.8, '#6d6d6a')] }), 14),
  { name: 'edicola', length: 8, wall: '#e3d8bb', top: 3.0,
    parts: [{ kind: 'plinth', from: 0, to: 8, h: 0.3, colour: '#8f8c86' }, ...shop(1.0, 5.6, 'EDICOLA', '#2f6b3a'),
      { kind: 'awning', d: 0.6, w: 6.6, y: 2.4, colour: '#2f6b3a' }],
    above: [{ kind: 'green', from: 0, to: 8, y: 2.9, h: 5.4, colour: '#3f7a34' }] },
  { name: 'alberi', length: 14, wall: '#a9a6a0', top: 0.4,
    parts: [],
    above: [{ kind: 'green', from: 0, to: 6, y: 0.4, h: 7.0, colour: '#3f7a34' }, { kind: 'green', from: 7, to: 14, y: 0.4, h: 6.4, colour: '#2f6a34' },
      { kind: 'roadsign', d: 6.2 }] },
  back(house('beige', 16, '#e6d6b4', { floors: [3.9, 6.6], h: 1.5, step: 3.2, ground: [
    ...shop(0.8, 3.0, 'FIORI', '#3f7a34'), brownDoor(6.4), ...shop(10.0, 4.4, 'PANETTERIA', '#c97a2b')] }), 9, true),
  { name: 'cancellata', length: 10, wall: '#e3cfa2', top: 2.4,
    parts: [{ kind: 'plinth', from: 0, to: 10, h: 0.4, colour: '#8f8c86' }, { kind: 'roadsign', d: 0.6 }],
    above: [{ kind: 'house', from: 0, to: 10, y: 2.4, h: 6.0, colour: '#e9c24a', shutters: BROWN }, { kind: 'pillar', d: 2.4, w: 0.6, h: 2.8, colour: '#c9c2b0' },
      { kind: 'railing', from: 3.0, to: 7.4, y: 0, h: 2.5 }, { kind: 'pillar', d: 7.4, w: 0.6, h: 2.8, colour: '#c9c2b0' }, { kind: 'barrier', d: 3.2, w: 4.0 }] },
  gap(3),
  // Via Trento: narrow, ochre and cream houses with brown shutters.
  gap(3),
  house('trento1', 14, '#e0a94a', { ground: [garage(1.0, 3.0), brownDoor(6.4), { kind: 'barred', d: 10.0, w: 1.1, y: 1.4, h: 1.6 }, { kind: 'lamp', d: 8.6, y: 4.4 }] }),
  house('trento2', 12, '#e9dcbc', { ground: [{ kind: 'barred', d: 1.2, w: 1.1, y: 1.4, h: 1.7 }, brownDoor(4.8), { kind: 'barred', d: 8.4, w: 1.1, y: 1.4, h: 1.7 }] }),
  house('trento3', 14, '#e4b25a', { floors: [3.9, 6.6], h: 1.5, ground: [garage(2.0, 3.4, '#5a3a26'), { kind: 'barred', d: 7.4, w: 1.1, y: 1.4, h: 1.6 }, brownDoor(10.6)] }),
  house('trento4', 12, '#d8cfbf', { shutters: '#8d8d8a', ground: [{ kind: 'zone', from: 2.4, to: 6.6, y: 0, h: 3.2, colour: '#9a9a98', edge: true }, garage(3.0, 3.0, '#5d5750'), brownDoor(8.6, 1.1, 2.4)] }),
  house('trento5', 14, '#d4d0c6', { shutters: GREEN, ground: [{ kind: 'number', d: 1.0, y: 2.6, text: '20' }, ...windowsAt([2.0, 5.6], 1.4, 1.7, GREEN), brownDoor(9.4), { kind: 'lamp', d: 12.2, y: 4.4 }] }),
  house('trento6', 14, '#e9dcc0', { ground: [{ kind: 'opening', d: 1.2, w: 1.8, h: 2.8, colour: '#4a4440', arch: true }, brownDoor(6.2, 1.3, 2.9), { kind: 'barred', d: 10.4, w: 1.1, y: 1.4, h: 1.6 }] }),
  house('trento7', 12, '#e0a94a', { floors: [3.9, 6.6], h: 1.5, ground: [brownDoor(1.4), { kind: 'barred', d: 5.0, w: 1.1, y: 1.4, h: 1.6 }, garage(8.0, 2.6, '#5a3a26')] }),
  // Into Piazza Prinetti: the orange arcades and the arched passage.
  house('arcate', 16, '#eba64a', { shutters: '#7a6a5a', floors: [5.0, 7.3], h: 1.4, ground: [
    garage(0.6, 2.4, '#8d8a86'), { kind: 'archglass', d: 4.0, w: 2.2, h: 3.4, colour: '#7f9a94', frame: '#b9b4aa' },
    { kind: 'archglass', d: 7.6, w: 2.2, h: 3.4, colour: '#7f9a94', frame: '#b9b4aa' }, { kind: 'archglass', d: 11.2, w: 2.2, h: 3.4, colour: '#7f9a94', frame: '#b9b4aa' },
    { kind: 'garland', d: 4.0, w: 2.2, h: 3.4 }, { kind: 'pots', from: 14.0, to: 15.4, colour: '#8a5a3a' }] }),
  house('androne', 13, '#ecc55a', { floors: [5.0, 7.3], h: 1.4, ground: [
    { kind: 'opening', d: 1.0, w: 3.2, h: 4.0, colour: '#c9b48a', arch: true }, { kind: 'archglass', d: 6.0, w: 2.4, h: 3.4, colour: '#7f9a94', frame: '#b9b4aa' },
    { kind: 'archglass', d: 9.6, w: 2.4, h: 3.4, colour: '#7f9a94', frame: '#b9b4aa' }] }),
  gap(4),
  // Piazza Prinetti, south side: a row of shops 9 m from the middle, the side street, the stone
  // palace with its round brick tower 12 m back behind a row of parking, another side street.
  back(house('tenda', 12, '#e9dcc0', { shutters: '#7a6a5a', ground: [{ kind: 'archglass', d: 1.4, w: 2.4, h: 3.2, colour: '#c9b48a', frame: '#b9b4aa' },
    { kind: 'awning', d: 5.4, w: 4.6, y: 3.0, colour: '#efe9dc' }, ...shop(5.8, 3.8, 'GIOIELLI', '#3a3634', '#e9c24a'), { kind: 'pots', from: 10.6, to: 11.6, colour: '#b5553a' }] }), 6),
  back(house('vetrine', 12, '#f0ece4', { shutters: '#8d8d8a', ground: [...shop(0.8, 6.4, 'CASA', '#c8262d'), brownDoor(9.2), { kind: 'balcony', from: 1.0, to: 7.0, y: 5.2 }] }), 6),
  back(house('bottega', 25, '#e9c88a', { shutters: '#7a6a5a', ground: [...shop(1.0, 4.4, 'CAFFÈ', '#6b4630'), brownDoor(7.0),
    ...shop(10.0, 5.0, 'ABITI', '#2a2a2e'), { kind: 'awning', d: 9.6, w: 5.8, y: 3.0, colour: '#7a2f2a' }, brownDoor(17.0),
    ...shop(19.6, 4.4, 'OTTICA', '#2f4f6f')] }), 6),
  gap(10),
  { name: 'palazzopietra', length: 36, setback: 9, wall: '#a8987e', roof: '#7a4030',
    parts: [{ kind: 'lines', from: 0, to: 36, y: 0.5, h: 9, step: 0.3, colour: '#94846a' }, { kind: 'plinth', from: 0, to: 36, h: 0.6, colour: '#7d756b' },
      // photo of 21 December 2026: a stone-framed arched gate, no balcony and no lanterns; grey wooden
      // shutters on the first floor, oleanders against the wall, a downpipe and the square's name plate
      { kind: 'portal', d: 16.8, w: 2.2, h: 3.4 }, { kind: 'pipe', d: 14.6, y: 0, colour: '#4a4440' },
      { kind: 'sign', d: 2.4, w: 1.5, y: 2.6, h: 0.6, colour: '#ece6d6', ink: '#3a3634', text: 'PIAZZA G. PRINETTI' },
      { kind: 'plant', d: 0.6, h: 2.4 }, { kind: 'plant', d: 3.6, h: 2.2 }, { kind: 'plant', d: 6.4, h: 2.5 }, { kind: 'plant', d: 12.6, h: 2.0 },
      // the ground floor is mostly bare wall: a few small barred windows, not one per bay
      ...[5.8, 10.0, 24.4, 32.8].map((d) => ({ kind: 'barred', d, w: 0.9, y: 1.6, h: 1.0 })),
      ...windowsAt(spaced(1.6, 36, 4.2), 4.6, 1.8, '#6f6a60'), ...windowsAt(spaced(1.6, 36, 4.2), 7.3, 1.2, '#7d7a72')] },
  { name: 'torre', length: 7, setback: 9, wall: '#b5644a', roof: '#7a4030',
    parts: [{ kind: 'lines', from: 0, to: 7, y: 0, h: 9.5, step: 0.18, colour: '#9a503a' }, { kind: 'zone', from: 0, to: 7, y: 0, h: 2.4, colour: '#8c8378', edge: true },
      { kind: 'barred', d: 3.0, w: 0.8, y: 5.0, h: 1.4 }, { kind: 'quoins', d: 0, h: 9.5 }] },
  { name: 'pietrame', length: 8, setback: 9, wall: '#8c7a62', top: 3.2,
    parts: [{ kind: 'lines', from: 0, to: 8, y: 0.3, h: 2.9, step: 0.3, colour: '#75654f' }, { kind: 'plinth', from: 0, to: 8, h: 0.3, colour: '#6f665a' }],
    above: [{ kind: 'green', from: 0, to: 8, y: 3.0, h: 4.4, colour: '#2f6a34' }] },
  gap(13),
  // Back into Via Collegio, towards the start of the pedestrian street: 30 m on the map.
  house('gialla1', 16, '#e9b84a', { floors: [3.9, 6.6], h: 1.5, ground: [brownDoor(1.6, 1.4, 2.8), ...shop(5.2, 3.6, 'BOUTIQUE', '#2f6fc0'),
    { kind: 'garland', d: 5.2, w: 3.6, h: 3.5 }, { kind: 'lamp', d: 10.4, y: 4.2 }, { kind: 'barred', d: 12.6, w: 1.1, y: 1.4, h: 1.6 }] }),
  house('icicle', 14.7, '#e9dcc0', { ground: [...shop(0.8, 5.4, 'REGALI', '#2a2a2e', '#e9c24a'), garage(7.2, 1.6, '#5d5750'), ...shop(9.6, 3.6, 'ARTE', '#2a2a2e'),
    { kind: 'curtain', from: 0.6, to: 13.4, y: 3.6, h: 2.0 }] }),
];

const LAP_RIGHT = [
  gap(6),
  // Corner of Via Parini: grey wall and gate.
  { name: 'grata', length: 12, wall: '#a9a6a0', top: 2.2,
    parts: [{ kind: 'plinth', from: 0, to: 12, h: 0.3, colour: '#8f8c86' }],
    above: [{ kind: 'green', from: 0, to: 12, y: 2.1, h: 3.6, colour: '#2f6a34' }, { kind: 'pillar', d: 4.0, w: 0.6, h: 2.8, colour: '#c9c2b0' },
      { kind: 'railing', from: 4.6, to: 8.6, y: 0, h: 2.6 }, { kind: 'pillar', d: 8.6, w: 0.6, h: 2.8, colour: '#c9c2b0' }] },
  // Viale Lombardia.
  house('rosa', 12, '#ecc8c0', { shutters: '#8d8d8a', ground: [brownDoor(5.0), ...windowsAt([1.4, 9.0], 1.4, 1.6, '#8d8d8a')] }),
  { name: 'siepe', length: 22, wall: '#e2ddd2', top: 2.4,
    parts: [{ kind: 'plinth', from: 0, to: 22, h: 0.4, colour: '#9a9a98' }, { kind: 'door', d: 14.0, w: 1.1, h: 2.1, colour: '#4a4a50', frame: '#b9b6ae' }],
    above: [{ kind: 'green', from: 0, to: 22, y: 2.3, h: 4.2, colour: '#24502c' }] },
  { name: 'villa30', length: 16, wall: '#a9a6a0', top: 1.4,
    parts: [{ kind: 'plinth', from: 0, to: 16, h: 0.3, colour: '#8f8c86' }, { kind: 'roadsign', d: 1.0 }],
    above: [{ kind: 'house', from: 2, to: 15, y: 1.4, h: 6.6, colour: '#f4f1ea', shutters: '#9a9a96' }, { kind: 'railing', from: 0.2, to: 15.8, y: 1.4, h: 1.1 }] },
  { name: 'biancogrigio', length: 14, wall: '#e9e7e1', roof: '#5a4a40',
    parts: [{ kind: 'plinth', from: 0, to: 14, h: 0.4, colour: '#77767a' }, { kind: 'band', from: 0, to: 14, y: 3.4, h: 0.4, colour: '#9a9a98' },
      { kind: 'band', from: 0, to: 14, y: 6.4, h: 0.4, colour: '#9a9a98' }, { kind: 'door', d: 6.2, w: 1.6, h: 2.6, colour: '#4a4a50', frame: '#9a9a98' },
      ...windowsAt([1.4, 10.4], 1.0, 2.0, '#9a9a98'), ...windowsAt([1.4, 5.0, 8.6, 12.0], 4.3, 1.6, '#9a9a98'), ...windowsAt([1.4, 5.0, 8.6, 12.0], 7.2, 1.6, '#9a9a98')] },
  { name: 'gialloringhiera', length: 14, wall: '#a9a6a0', top: 1.2,
    parts: [{ kind: 'plinth', from: 0, to: 14, h: 0.3, colour: '#8f8c86' }],
    above: [{ kind: 'house', from: 0.5, to: 13.5, y: 1.2, h: 7.0, colour: '#e9c24a', shutters: BROWN }, { kind: 'railing', from: 0, to: 14, y: 1.2, h: 1.0 }] },
  back(house('cantiere', 14, '#e9c24a', { ground: [{ kind: 'zone', from: 0, to: 14, y: 0, h: 1.4, colour: '#a85a3e', joints: 0.5 },
    { kind: 'barrier', d: 1.0, w: 6.0 }, { kind: 'barrier', d: 7.4, w: 5.4 }] }), 8, true),
  back(house('balcone', 12, '#f0ece4', { shutters: '#8d8d8a', ground: [garage(1.0, 2.6, '#8d8a86'), brownDoor(6.0), { kind: 'balcony', from: 0.8, to: 5.0, y: 5.2 }] }), 8, true),
  house('portamarrone', 8, '#e9c24a', { ground: [brownDoor(3.2, 1.4, 2.8)] }),
  house('crema3', 12, '#e6dcc0', { shutters: '#8d8d8a', ground: [garage(1.4, 3.0, '#8d8a86'), brownDoor(7.0), { kind: 'balcony', from: 6.4, to: 10.8, y: 5.2 }] }),
  { name: 'manifesti', length: 12, wall: '#d9a85a', top: 4.0,
    parts: [{ kind: 'plinth', from: 0, to: 12, h: 0.4, colour: '#8f8c86' }, { kind: 'notice', d: 1.0, w: 2.6, y: 0.9, h: 1.8, colour: '#e9eef2' },
      { kind: 'notice', d: 4.4, w: 2.6, y: 0.9, h: 1.8, colour: '#f2d9a0' }, { kind: 'roadsign', d: 8.2 }, { kind: 'door', d: 9.8, w: 1.2, h: 2.4, colour: '#5a5f66', frame: '#b9b6ae' }],
    above: [{ kind: 'green', from: 0, to: 12, y: 3.9, h: 4.4, colour: '#3f7a34' }] },
  // Piazza degli Eroi and Via Viganò: the round square with the fountain opens 12 m deep.
  back(house('salmone2', 14, '#dc9a7a', { ground: [{ kind: 'pillar', d: 1.0, w: 0.6, h: 2.6, colour: '#c9c2b0' }, { kind: 'railing', from: 1.6, to: 4.6, y: 0, h: 2.3 },
    { kind: 'pillar', d: 4.6, w: 0.6, h: 2.6, colour: '#c9c2b0' }, brownDoor(8.0), { kind: 'barred', d: 11.4, w: 1.1, y: 1.4, h: 1.6 }] }), 12),
  back(house('portico3', 16, '#ecdcb8', { floors: [4.4, 6.9], h: 1.5, ground: [
    { kind: 'archglass', d: 0.4, w: 2.4, h: 3.5, colour: '#7f9a94', frame: '#b9b4aa' }, { kind: 'pillar', d: 3.2, w: 0.8, h: 3.9, colour: '#d9cfb8' },
    { kind: 'archglass', d: 4.4, w: 2.4, h: 3.5, colour: '#7f9a94', frame: '#b9b4aa' }, { kind: 'pillar', d: 7.2, w: 0.8, h: 3.9, colour: '#d9cfb8' },
    { kind: 'archglass', d: 8.4, w: 2.4, h: 3.5, colour: '#7f9a94', frame: '#b9b4aa' }, { kind: 'pillar', d: 11.2, w: 0.8, h: 3.9, colour: '#d9cfb8' },
    { kind: 'archglass', d: 12.4, w: 2.4, h: 3.5, colour: '#7f9a94', frame: '#b9b4aa' }] }), 12),
  back(house('ghirlanda', 10, '#e9dcc0', { ground: [...shop(1.0, 3.4, 'DOLCI', '#7a2f2a'), { kind: 'garland', d: 1.0, w: 3.4, h: 2.6 }, brownDoor(6.6)] }), 12),
  // The square in front of the town hall, with the fountain and the Christmas tree.
  { name: 'piazzaeroi', length: 20, wall: '#c9c6bd', roof: '#5a4a40', setback: 12,
    parts: [{ kind: 'plinth', from: 0, to: 20, h: 0.4, colour: '#77767a' }, { kind: 'band', from: 0, to: 20, y: 3.5, h: 0.3, colour: '#9a9a98' },
      { kind: 'glass', d: 1.0, w: 18, y: 4.4, h: 1.6, colour: '#6f8798', frame: '#77767a' }, { kind: 'glass', d: 1.0, w: 18, y: 7.0, h: 1.6, colour: '#6f8798', frame: '#77767a' },
      { kind: 'glass', d: 2.0, w: 4.0, h: 2.8, colour: '#5d7672', frame: '#77767a' }, { kind: 'glass', d: 14.0, w: 4.0, h: 2.8, colour: '#5d7672', frame: '#77767a' },
      { kind: 'sign', d: 7.0, w: 6.0, y: 2.8, h: 0.5, colour: '#f4f1ea', ink: '#2a5a9a', text: 'UFFICI' }] },
  house('modernobianco', 12, '#f2f0ea', { shutters: '#9a9a98', roof: '#5a4a40', floors: [3.9, 6.6], h: 1.5, ground: [...shop(1.0, 5.0, 'FARMACIA', '#1f8a6a'), brownDoor(8.4)] }),
  house('beige2', 14, '#e6d6b4', { floors: [3.9, 6.6], h: 1.5, ground: [brownDoor(1.4), ...shop(4.4, 3.8, 'LIBRI', '#6b4630'), { kind: 'barred', d: 10.4, w: 1.1, y: 1.4, h: 1.6 }] }),
  house('salmone3', 10, '#dc9a7a', { ground: [{ kind: 'pillar', d: 1.0, w: 0.6, h: 2.6, colour: '#c9c2b0' }, { kind: 'railing', from: 1.6, to: 5.0, y: 0, h: 2.3 },
    { kind: 'pillar', d: 5.0, w: 0.6, h: 2.6, colour: '#c9c2b0' }, brownDoor(7.4)] }),
  gap(1.4),
  // Via Trento.
  gap(3),
  house('trentoA', 14, '#e0a94a', { ground: [garage(1.0, 3.2, '#5a3a26'), { kind: 'barred', d: 5.8, w: 1.1, y: 1.4, h: 1.6 }, brownDoor(9.2), { kind: 'lamp', d: 12.0, y: 4.4 }] }),
  house('trentoB', 12, '#e9dcbc', { ground: [{ kind: 'barred', d: 1.2, w: 1.1, y: 1.4, h: 1.7 }, { kind: 'barred', d: 4.6, w: 1.1, y: 1.4, h: 1.7 }, brownDoor(8.4)] }),
  house('trentoC', 12, '#d8cfbf', { ground: [{ kind: 'opening', d: 2.0, w: 2.8, h: 3.6, colour: '#6a5f52', arch: true }, brownDoor(7.6), { kind: 'curtain', from: 6.8, to: 11.6, y: 3.2, h: 1.6 }] }),
  house('ghirlanda2', 14, '#e4d2ac', { floors: [3.9, 6.6], h: 1.5, ground: [brownDoor(3.0, 1.4, 2.8), { kind: 'garland', d: 3.0, w: 1.4, h: 2.8 },
    { kind: 'quoins', d: 0.2, h: 9 }, { kind: 'barred', d: 7.4, w: 1.1, y: 1.4, h: 1.6 }, { kind: 'barred', d: 10.8, w: 1.1, y: 1.4, h: 1.6 }] }),
  house('vetro', 12, '#f0ece4', { shutters: '#8d8d8a', ground: [{ kind: 'glass', d: 1.0, w: 2.2, h: 2.8, colour: '#4a5458', frame: '#3a3634' }, brownDoor(5.0), { kind: 'lamp', d: 8.0, y: 3.6 }] }),
  house('rosa2', 14, '#dc9a8a', { floors: [3.9, 6.6], h: 1.5, ground: [brownDoor(1.4), garage(5.0, 2.8, '#8d8a86'), { kind: 'barred', d: 10.6, w: 1.1, y: 1.4, h: 1.6 }] }),
  { name: 'cantiere2', length: 16, wall: '#9a9a98', top: 2.6,
    parts: [{ kind: 'lines', from: 0, to: 16, y: 0, h: 2.6, step: 0.9, colour: '#77767a' }, { kind: 'plinth', from: 0, to: 16, h: 0.2, colour: '#77767a' }],
    above: [{ kind: 'house', from: 0, to: 16, y: 2.6, h: 6.0, colour: '#e6d6b4', shutters: BROWN }] },
  house('archicieco', 14, '#e9dcc0', { shutters: '#7a6a5a', ground: [{ kind: 'archglass', d: 1.0, w: 2.4, h: 3.2, colour: '#c9b48a', frame: '#b9b4aa' },
    { kind: 'archglass', d: 5.4, w: 2.4, h: 3.2, colour: '#c9b48a', frame: '#b9b4aa' }, { kind: 'roadsign', d: 9.4 }, { kind: 'balcony', from: 9.6, to: 13.4, y: 5.2 }] }),
  gap(13),
  // Piazza Prinetti, north side: shops and arcades 8.5 m from the middle, then the wide opening of
  // the pedestrian street to the fountain, then houses 7 m from the middle.
  // Along Via Trento (before the sharp corner, about 7.5 m) only the stone base of the wall; the
  // AGENZIA window is round the corner, on the square (photo of 21 December 2026).
  back(house('agenzia', 16, '#e4a088', { shutters: '#e9e2d2', floors: [3.9, 6.6], h: 1.5, ground: [{ kind: 'zone', from: 0, to: 16, y: 0, h: 3.2, colour: '#8a8682' },
    { kind: 'lines', from: 0, to: 7.4, y: 0, h: 3.2, step: 0.55, colour: '#77736e' },
    ...shop(8.4, 4.2, 'AGENZIA', '#2a5a9a'), brownDoor(13.6, 1.2), { kind: 'balcony', from: 9.0, to: 14.6, y: 3.7 }] }), 5.5),
  back(house('portici2', 22, '#ec9a3a', { shutters: '#8d8d8a', floors: [4.6, 7.0], h: 1.5, start: 1.4, step: 3.4, ground: [
    ...[0.6, 4.0, 7.4, 10.8, 14.2, 17.6].map((d) => ({ kind: 'archglass', d, w: 2.4, h: 3.4, colour: '#7f9a94', frame: '#d9cfb8' })),
    { kind: 'garland', d: 7.4, w: 2.4, h: 3.4 }, { kind: 'lamp', d: 21.0, y: 4.0 }] }), 5.5),
  back(house('arancio', 16, '#ec9a3a', { shutters: '#8d8d8a', floors: [4.4, 6.9], h: 1.5, ground: [{ kind: 'opening', d: 1.2, w: 1.8, h: 3.0, colour: '#5a3a26', arch: true },
    garage(5.0, 2.8, '#8d8a86'), ...shop(9.4, 5.6, 'PASTICCERIA', '#e9e2d2', '#7a2f2a')] }), 5.5),
  back(house('mattoni', 16, '#b5644a', { shutters: '#e9e2d2', floors: [4.4, 6.9], h: 1.5, ground: [{ kind: 'lines', from: 0, to: 16, y: 3.4, h: 6, step: 0.18, colour: '#9a503a' },
    ...shop(0.8, 3.4, 'VIAGGI', '#2a7ab4'), ...shop(5.0, 3.4, 'CASE', '#2a7ab4'), ...shop(9.2, 3.4, 'ASSICURAZIONI', '#2a7ab4'), { kind: 'plant', d: 13.4, h: 1.8, pot: '#b5553a' }] }), 5.5),
  { name: 'portico', length: 24, wall: '#d9c9a8', roof: '#5a4a40', setback: 16,
    parts: [{ kind: 'zone', from: 0, to: 24, y: 0, h: 3.2, colour: '#4a4440' },
      ...spaced(0.4, 24, 4.0).map((d) => ({ kind: 'pillar', d, w: 0.6, h: 3.2, colour: '#d9cfb8' })),
      ...spaced(1.6, 24, 4.0).map((d) => ({ kind: 'glass', d, w: 2.0, h: 2.4, colour: '#8fa9b8', frame: '#4a4440' })),
      { kind: 'band', from: 0, to: 24, y: 3.2, h: 0.3, colour: '#b9b0a0' },
      ...windowsAt(spaced(1.4, 24, 3.0), 4.3, 1.5, '#8d6a4a'), ...windowsAt(spaced(1.4, 24, 3.0), 6.9, 1.5, '#8d6a4a')] },
  back(house('angolobianco', 12, '#ece4d2', { shutters: '#8d8d8a', floors: [3.9, 6.6], h: 1.5, ground: [...shop(0.8, 4.4, 'MODA', '#2a2a2e'), brownDoor(7.0),
    { kind: 'balcony', from: 0.6, to: 5.4, y: 3.7 }, { kind: 'balcony', from: 0.6, to: 5.4, y: 6.4 }] }), 16),
  back(house('ringhiera', 12, '#e9dcc0', { shutters: '#8d8d8a', ground: [{ kind: 'zone', from: 0, to: 12, y: 0, h: 3.4, colour: '#9a9a98', joints: 1.2 },
    { kind: 'opening', d: 1.0, w: 1.6, h: 2.6, colour: '#4a4440', arch: true }, ...shop(4.8, 4.6, 'GIOCATTOLI', '#c8262d'), { kind: 'balcony', from: 3.8, to: 10.4, y: 3.6 }] }), 4),
  back(house('voltone', 12, '#ecdcb8', { shutters: '#8d8d8a', ground: [{ kind: 'opening', d: 4.4, w: 3.6, h: 4.2, colour: '#c9b48a', arch: true }, brownDoor(1.0, 1.1, 2.4)] }), 4),
  // Back into Via Collegio.
  house('cornice', 12, '#e6d6b4', { ground: [{ kind: 'zone', from: 0, to: 12, y: 0, h: 3.2, colour: '#9a9a98', joints: 1.2 }, ...shop(1.0, 4.6, 'PROFUMERIA', '#2a2a2e'),
    { kind: 'garland', d: 1.0, w: 4.6, h: 2.6 }, brownDoor(8.0)] }),
  house('sushi', 15.6, '#e6d6b4', { ground: [{ kind: 'zone', from: 0, to: 15.6, y: 0, h: 3.2, colour: '#9a9a98', joints: 1.2 }, ...shop(1.4, 5.0, 'SUSHI', '#2a2a2e'),
    brownDoor(8.4), { kind: 'barred', d: 11.6, w: 1.1, y: 1.4, h: 1.6 }] }),
];
LEFT.push(...LAP_LEFT);
RIGHT.push(...LAP_RIGHT);

// ---- Corrections after checking every stretch on the street-level views of the map (20 December
// 2026). The corners are real crossings, open on the outer side; Viale Lombardia and Via Viganò
// have pavements with big trees; the town hall stands far back across its square, with the public
// garden after it; the fountain square is wide and closed by a modern office building.
const swapRun = (list, first, last, items) => {
  const from = list.findIndex((building) => building.name === first);
  const to = list.findIndex((building) => building.name === last);
  const total = (run) => run.reduce((sum, building) => sum + building.length, 0);
  if (from < 0 || to < from || Math.abs(total(list.slice(from, to + 1)) - total(items)) > 0.01) throw new Error('swapRun ' + first);
  list.splice(from, to - from + 1, ...items);
};
const named = (list, name) => list.find((building) => building.name === name);
named(LEFT, 'incrocio').above = [];                       // Via Collegio / Via Parini: an open crossing
LEFT[LEFT.indexOf(END) - 1] = gap(13);                    // Via Parini / Viale Lombardia: open as well
LEFT.splice(LEFT.findIndex((building) => building.name === 'rustico'), 1);
const townHall = house('municipio', 56, '#ece4d0', { shutters: '#8d8d8a', floors: [4.2, 6.9], h: 1.6, step: 3.2, roof: '#8a5a44', ground: [
  { kind: 'portal', d: 27.0, w: 2.2, h: 3.4 }, { kind: 'sign', d: 25.6, w: 5.0, y: 3.5, h: 0.5, colour: '#f4f1ea', ink: '#7a2f2a', text: 'MUNICIPIO' },
  { kind: 'flags', d: 28.1, y: 6.0 }, ...windowsAt([...spaced(1.2, 25, 3.2), ...spaced(31.6, 56, 3.2)], 1.2, 1.8, '#8d8d8a')] });
swapRun(LEFT, 'cedro', 'comune', [back(gap(10), 30), back(townHall, 30)]);
swapRun(LEFT, 'edicola', 'cancellata', [back(gap(48), 24, true)]);   // the public garden
swapRun(LEFT, 'androne', 'androne', [gap(13)]);                       // Via Trento goes straight on
// On the outer side of a bend the first house after it would stand across the view: left open.
swapRun(LEFT, 'trento1', 'trento1', [gap(14)]);                       // railings and a courtyard there
swapRun(LEFT, 'tenda', 'tenda', [gap(12)]);
// Piazza Prinetti, north side: no closed little square there, the pedestrian avenue to the fountain
// leaves between the brick building and the white one.
const whiteCorner = named(RIGHT, 'angolobianco');
swapRun(RIGHT, 'portico', 'angolobianco', [back(gap(24), 5.5), back(whiteCorner, 5.5)]);
const offices = named(RIGHT, 'piazzaeroi');
const salmon = named(RIGHT, 'salmone2');
delete salmon.setback;
swapRun(RIGHT, 'salmone2', 'piazzaeroi', [back(gap(6), 28), back(offices, 28), back({ ...offices }, 28), salmon]);
// ---- Viale Lombardia and Via Trento redrawn front by front from the street views (20 December).
// Viale Lombardia, north side: after the yellow villa only garden walls with trees behind (grey
// plaster, then stone with brick bands), a stone gatehouse, the side street and a lawn.
const greyWall = { name: 'murogrigio', length: 14, wall: '#b9b6ae', top: 3.0,
  parts: [{ kind: 'plinth', from: 0, to: 14, h: 0.3, colour: '#8f8c86' }],
  above: [{ kind: 'green', from: 0, to: 14, y: 2.9, h: 5.4, colour: '#2f6a34' }] };
const gatehouse = { name: 'torretta', length: 8, wall: '#9a8a74', top: 4.2,
  parts: [{ kind: 'lines', from: 0, to: 8, y: 0.3, h: 3.9, step: 0.32, colour: '#7e6f5c' }, { kind: 'plinth', from: 0, to: 8, h: 0.3, colour: '#6f665a' },
    { kind: 'door', d: 3.2, w: 1.4, h: 2.6, colour: '#3f5a48', frame: '#7e6f5c' }],
  above: [{ kind: 'railing', from: 0, to: 8, y: 4.2, h: 1.0 }, { kind: 'green', from: 0, to: 8, y: 4.6, h: 4.2, colour: '#3f7a34' }] };
// Before the town hall (photos of 19 and 21 December): the modern bank, its upper floor standing out
// over a dark glass ground floor (the overhang itself is built in addLandmarks), clad in vertical
// brown panels; then the open car park with its bays (cars in addLandmarks), no wall or pillars.
const panels = spaced(0.5, 11.4, 0.9).map((d) => ({ kind: 'glass', d, w: 0.42, y: 3.6, h: 5.4, colour: '#4d4a46', frame: '#7a5a44' }));
const bank = { name: 'banca', length: 12, wall: '#7a5a44', roof: '#4a3e36',
  parts: [{ kind: 'glass', d: 0.4, w: 11.2, y: 0.3, h: 2.9, colour: '#3f4a4e', frame: '#2e2a28' },
    { kind: 'sign', d: 3.6, w: 4.8, y: 3.0, h: 0.5, colour: '#2e2a28', ink: '#e9e2d2', text: 'BANCA' }, ...panels] };
const carPark = Object.assign(back(gap(14), 12), { bare: true });
swapRun(LEFT, 'villabianca', 'sassi', [named(LEFT, 'pilastri'), greyWall, named(LEFT, 'sassi'), gatehouse, back(bank, 4), carPark]);
// South side: grey wall, pale hedge wall, a low modern building, a dark fence with a low house
// behind, the yellow building on a brick ground floor, the white house set back behind its parking
// places, a driveway, the wall with the notice boards, the terracotta building, two plain fronts.
const cube = { name: 'cubo', length: 10, wall: '#e4e0d6', top: 6.2,
  parts: [{ kind: 'plinth', from: 0, to: 10, h: 0.4, colour: '#b9b4aa' }, { kind: 'band', from: 0, to: 10, y: 5.9, h: 0.3, colour: '#c9c4ba' },
    ...[1.6, 4.2, 6.8].map((d) => ({ kind: 'glass', d, w: 1.6, y: 3.0, h: 1.7, colour: '#9aa4a8', frame: '#77767a' }))],
  above: [] };
const darkFence = { name: 'recinto', length: 16, wall: '#3f4246', top: 1.9,
  parts: [{ kind: 'plinth', from: 0, to: 16, h: 0.35, colour: '#8f8c86' }],
  above: [{ kind: 'house', from: 3, to: 15, y: 1.9, h: 3.4, colour: '#8a8f6a', shutters: '#5a5a50' }, { kind: 'green', from: 0, to: 4, y: 1.8, h: 2.6, colour: '#3f7a34' }] };
const brickYellow = house('mattonigialli', 18, '#ecc55a', { floors: [4.6, 7.2], h: 1.5, ground: [
  { kind: 'zone', from: 0, to: 18, y: 0, h: 3.4, colour: '#b5644a' }, ...windowsAt([2.0, 6.0, 10.0, 14.0], 1.2, 1.8, '#d9d4ca')] });
const terracotta = house('terracotta', 16, '#c9825a', { floors: [5.6], ground: [
  brownDoor(3.0, 1.4, 2.8), brownDoor(6.4, 1.4, 2.8), { kind: 'lamp', d: 9.4, y: 4.2 }, ...windowsAt([11.6], 1.4, 1.7, BROWN)] });
const whiteHouse = named(RIGHT, 'biancogrigio');
swapRun(RIGHT, 'grata', 'manifesti', [named(RIGHT, 'grata'), named(RIGHT, 'siepe'), cube, darkFence, brickYellow, back(whiteHouse, 8), house('lombardia344', 8, '#e9dcc0', { floors: [4.4, 7.4], h: 1.5 }),
  named(RIGHT, 'manifesti'), terracotta, named(RIGHT, 'crema3'), named(RIGHT, 'portamarrone')]);
// Via Trento, east side: ochre houses with barred windows and an arched wooden carriage door, a
// yellow one, grey plaster with a garage, the arched gateway under a balcony, a pale front with
// big grated windows.
const carriageDoor = house('portone', 14, '#e4b25a', { floors: [5.6], ground: [
  { kind: 'barred', d: 1.4, w: 1.2, y: 1.3, h: 1.8 }, { kind: 'barred', d: 5.4, w: 1.2, y: 1.3, h: 1.8 }, { kind: 'opening', d: 9.2, w: 3.2, h: 3.6, colour: '#6a4a32', arch: true }] });
const gateway = house('androne2', 14, '#cfc8ba', { shutters: GREEN, floors: [6.4], ground: [
  garage(0.8, 2.2, '#8d8a86'), { kind: 'opening', d: 4.6, w: 3.4, h: 4.0, colour: '#5a5650', arch: true }, { kind: 'balcony', from: 3.6, to: 9.0, y: 4.6 },
  { kind: 'door', d: 10.4, w: 1.6, h: 2.2, colour: '#8a968a', frame: '#b9b4aa' }] });
const grated = house('grate', 16, '#e6dfd0', { shutters: '#8d8d8a', floors: [6.6], ground: [2.0, 7.0, 12.0].map((d) => ({ kind: 'barred', d, w: 2.0, y: 1.2, h: 2.4 })) });
named(LEFT, 'trento2').wall = '#ecc55a';
swapRun(LEFT, 'trento2', 'arcate', [named(LEFT, 'trento3'), carriageDoor, named(LEFT, 'trento7'), named(LEFT, 'trento2'), named(LEFT, 'trento4'), gateway, grated]);
// West side: the long beige house with brown shutters, the peach one with grey-blue shutters, the
// carriage passage, the ochre house on a white rusticated ground floor, a pink one.
const longBeige = house('persianebrune', 30, '#e6dcc4', { floors: [3.9, 6.6], h: 1.5, step: 3.4, ground: [
  ...[1.6, 5.0, 8.4, 15.4, 18.8, 22.2, 25.6].map((d) => ({ kind: 'barred', d, w: 1.2, y: 1.2, h: 1.8 })), brownDoor(11.6, 1.4, 2.8)] });
const peach = house('pesca', 28, '#eab89a', { shutters: '#8a96a6', floors: [5.4], step: 3.8, ground: [
  { kind: 'barred', d: 2.0, w: 1.5, y: 1.2, h: 2.0 }, { kind: 'door', d: 7.0, w: 1.4, h: 2.8, colour: '#8d8a86', frame: '#b9b4aa' },
  { kind: 'barred', d: 11.6, w: 1.2, y: 1.3, h: 1.8 }, { kind: 'door', d: 16.4, w: 1.2, h: 2.5, colour: '#8d8a86', frame: '#b9b4aa' },
  { kind: 'barred', d: 20.6, w: 1.2, y: 1.3, h: 1.8 }, { kind: 'barred', d: 24.6, w: 1.2, y: 1.3, h: 1.8 }] });
const passage = house('sottopasso', 14, '#e9dcc0', { shutters: '#8d8d8a', floors: [6.2], ground: [
  { kind: 'zone', from: 0, to: 14, y: 0, h: 3.6, colour: '#e9e7e1', joints: 0.6 }, { kind: 'opening', d: 1.2, w: 4.2, h: 3.4, colour: '#4a4640' }, garage(8.0, 2.6, '#9a9a98')] });
const rusticated = house('bugnato', 20, '#e4c27a', { floors: [5.6], ground: [
  { kind: 'zone', from: 0, to: 20, y: 0, h: 3.6, colour: '#e9e7e1', joints: 0.6 }, garage(1.4, 2.6, '#9a9a98'), { kind: 'door', d: 6.6, w: 1.5, h: 2.6, colour: '#4a5a3a', frame: '#e9e7e1' },
  garage(11.0, 2.6, '#9a9a98'), { kind: 'balcony', from: 5.6, to: 9.2, y: 5.2 }, brownDoor(16.0)] });
const pink = house('rosachiaro', 16, '#dc9a8a', { floors: [3.9, 6.6], h: 1.5, ground: [brownDoor(2.0), garage(6.0, 2.8, '#7a5a40'), { kind: 'barred', d: 11.6, w: 1.1, y: 1.4, h: 1.6 }] });
swapRun(RIGHT, 'trentoA', 'archicieco', [longBeige, peach, passage, rusticated, pink]);
// The tower is a real round tower now (see addTower in game.js), not a painted front.
swapRun(LEFT, 'torre', 'torre', [back(house('alapietra', 7, '#a8987e', { floors: [4.6, 7.6], ground: [] }), 9)]);
// ---- Distances from the road measured on the maps (regional topographic map + open street map,
// 20 December): fronts moved to where the buildings really stand, gaps closed or opened.
const swapAt = (list, from, to, items) => {
  let d = 0, first = -1, last = -1;
  list.forEach((building, i) => { if (Math.abs(d - from) < 0.7) first = i; d += building.length; if (Math.abs(d - to) < 0.7) last = i; });
  const total = (run) => run.reduce((sum, building) => sum + building.length, 0);
  if (first < 0 || last < first || Math.abs(total(list.slice(first, last + 1)) - total(items)) > 0.01) throw new Error('swapAt ' + from);
  list.splice(first, last - first + 1, ...items);
};
const onWalk = (list, name, setback) => Object.assign(named(list, name), { setback, walk: true });
const plain = (name, length, wall) => house(name, length, wall, { floors: [4.4, 7.4], h: 1.5 });
// Left side.
onWalk(LEFT, 'fine', 5);
// The fruit shop stands in Via Trento before the bend; at the bend a lane leaves straight on to a small square (21 Dec).
swapAt(LEFT, 608, 621, [house('angolosud', 13, '#e9b45a', { floors: [4.4, 7.4], h: 1.5, ground: [...shop(4, 6, 'FRUTTA', '#5a7a3a'), brownDoor(11)] })]);
// The cream house on the outside of the bend stands on an arcade: three small arches on grey stone
// columns and a big arch at its corner, under a pale stone band (photo of 21 December 2026).
const arch = (d, w, h) => ({ kind: 'opening', d, w, h, colour: '#3a3530', frame: '#ddd5c2', arch: true });
const column = (d) => ({ kind: 'pillar', d, w: 0.4, h: 2.4, colour: '#7d7a74' });
swapAt(LEFT, 621, 637, [gap(8), back(house('prinettisud', 8, '#e6d6b4', { shutters: '#5a3a26', floors: [4.4, 7.4], h: 1.5, ground: [
  { kind: 'zone', from: 0, to: 8, y: 0, h: 3.9, colour: '#ddd5c2' }, { kind: 'lines', from: 0, to: 8, y: 3.5, h: 0.4, step: 0.2, colour: '#c9c0aa' },
  arch(0.3, 1.4, 3.2), column(1.75), arch(2.2, 1.4, 3.2), column(3.65), arch(4.1, 1.4, 3.2), arch(5.6, 2.2, 3.6)] }), 2)]);
named(LEFT, 'vetrine').setback = 2;
swapAt(LEFT, 649, 674, [back(plain('bottega2', 13, '#e9c88a'), 4), gap(12)]);   // then a street leaves to the south
// Right side.
swapAt(RIGHT, 206, 232, [back(named(RIGHT, 'casabianca'), 24, true), plain('casa218', 14, '#e9dcc0')]);
onWalk(RIGHT, 'mattonigialli', 6);
onWalk(RIGHT, 'terracotta', 5);
onWalk(RIGHT, 'crema3', 5);
swapAt(RIGHT, 392, 400, [back(gap(8), 28)]);                                    // the fountain square starts here
swapAt(RIGHT, 426, 446, [back(gap(20), 28)]);                                   // open towards the avenue of Piazza Prinetti
Object.assign(named(RIGHT, 'salmone2'), { setback: 20 });
for (const name of ['modernobianco', 'beige2', 'salmone3']) onWalk(RIGHT, name, 5);
swapAt(RIGHT, 608, 621, [plain('angolonord', 13, '#e9dcc0')]);
named(RIGHT, 'agenzia').setback = 0.5;                                           // Piazza Prinetti is narrower at its east end
for (const name of ['portici2', 'arancio', 'mattoni', 'angolobianco']) named(RIGHT, name).setback = 3.5;
swapAt(RIGHT, 691, 715, [back(gap(24), 3.5)]);
// The last fronts that were right for only part of their length, and the town hall square.
// A front cut to a shorter length: what no longer fits is dropped.
const trim = (building, length) => {
  const clip = (list = []) => list.filter((part) => (part.from ?? part.d) < length - 0.3 && (part.d === undefined || part.d + (part.w || 0) <= length))
    .map((part) => (part.to === undefined ? part : { ...part, to: Math.min(part.to, length) }));
  return { ...building, length, parts: clip(building.parts), above: clip(building.above) };
};
// Via Parini, left: a lane opens before the salmon house; the low wall after it is shorter.
swapAt(LEFT, 183, 217, [gap(6), named(LEFT, 'salmone'), trim(named(LEFT, 'muretto'), 12)]);
// Viale Lombardia, left: the yellow villa is 12 m long, open ground after it.
// Bend from Via Parini into Viale Lombardia, right: closed by a low white wall, not open (21 Dec).
swapAt(RIGHT, 245.6, 251.6, [{ name: 'muro251', length: 6, wall: '#e6e3dc', top: 2.2, parts: [{ kind: 'plinth', from: 0, to: 6, h: 0.2, colour: '#b9b4aa' }], above: [] }]);
swapAt(LEFT, 260, 282, [trim(named(LEFT, 'fine'), 12), plain('lombardia272', 10, '#e6d6b4')]);   // a house, not open ground (21 Dec)
// Town hall square: the car park goes on (no white wing, 21 Dec), the side street, then the town hall 36 m long and 4 m nearer, the newsstand corner.
const hall = house('municipio', 36, '#ece4d0', { shutters: '#8d8d8a', floors: [4.2, 6.9], h: 1.6, step: 3.2, roof: '#8a5a44', ground: [
  { kind: 'portal', d: 16.9, w: 2.2, h: 3.4 }, { kind: 'sign', d: 15.5, w: 5.0, y: 3.5, h: 0.5, colour: '#f4f1ea', ink: '#7a2f2a', text: 'MUNICIPIO' },
  { kind: 'flags', d: 18.0, y: 6.0 }, ...windowsAt([...spaced(1.2, 15, 3.2), ...spaced(21.6, 36, 3.2)], 1.2, 1.8, '#8d8d8a')] });
swapAt(LEFT, 380, 446, [Object.assign(back(gap(10), 12), { bare: true }), back(gap(12), 26), back(hall, 26), back(gap(8), 26)]);
// Piazza Prinetti, left: the stone palace starts 8 m earlier.
swapAt(LEFT, 674, 684, [gap(2), back(house('alapietra0', 8, '#a8987e', { floors: [4.6, 7.6] }), 8)]);
// Corner of Via Viganò and Via Trento, right: the corner house stands back, the long beige house is 14 m, then a lane.
swapAt(RIGHT, 495.6, 530, [back(plain('angoloeroi', 8.4, '#e6dcc4'), 7), back(plain('rientro', 8, '#e6dcc4'), 0.5), trim(named(RIGHT, 'persianebrune'), 18)]);   // no gap after it (21 Dec: seen as a hole)
// Via Parini, left, in the order of the map: ivy wall at the crossing, the salmon house with the granite shop,
// then, right after the granite shop (Dario's photo of 19 December): the mailbox block, the brown sliding
// gate (the "lane" on the map is this closed driveway), the long grey wall with a door, the yellow house behind.
const muretto = {
  name: 'muretto', length: 22, wall: '#9d9a94', top: 3.0,
  parts: [
    { kind: 'plinth', from: 0, to: 22, h: 0.3, colour: '#7b7872' },
    { kind: 'notice', d: 0.4, w: 0.9, y: 1.2, h: 1.1, colour: '#d9d6cf' },
    { kind: 'shutter', d: 2.0, w: 3.0, h: 2.6, colour: '#6a5a4c', frame: '#7b7872' },
    { kind: 'door', d: 14.0, w: 1.2, h: 2.3, colour: '#4a4f55', frame: '#7b7872' },
    { kind: 'pipe', d: 20.4, y: 0, colour: '#3a3a3e' },
  ],
  above: [{ kind: 'house', from: 8, to: 22, y: 3.0, h: 5.2, colour: '#e9cf5a', shutters: '#9fb4c8' }],
};
swapAt(LEFT, 139, 217, [gap(12), trim(named(LEFT, 'edera'), 18), named(LEFT, 'salmone'), muretto, plain('casa207', 10, '#e6d6b4')]);
// The four bends, checked one by one against street views (21 December).
named(RIGHT, 'rosachiaro').wall = '#e4b860';   // bottom of Via Trento, right: ochre, not pink
// Via Trento, left, right after the bend: iron railings on a low kerb, the courtyard and the pale palace behind.
swapAt(LEFT, 500, 514, [{ name: 'cancellata3', length: 14, wall: '#8f8c86', top: 0.45, parts: [], above: [{ kind: 'railing', from: 0, to: 14, y: 0.45, h: 1.7 }] }]);
// A 2 m pavement in front of everything at the kerb of Viale Lombardia and Via Viganò.
for (const list of [LEFT, RIGHT]) {
  let d = 0;
  for (const building of list) {
    const end = d + building.length;
    if (!building.setback && ((d >= 249.5 && end <= 400.5) || (d >= 445.5 && end <= 497.5))) Object.assign(building, { setback: 2, walk: true });
    d = end;
  }
}
// Our photos of 19 December 2026: the driveway in Viale Lombardia, the corner of Via Trento and the
// fronts of Piazza Prinetti (arcades, stone palace with its parked cars) have no bins, bicycle,
// bollards, planters or Christmas tree: only what the facades paint (and the cars, in addLandmarks).
for (const name of ['biancogrigio', 'angoloeroi', 'rientro', 'prinettisud', 'vetrine', 'bottega2', 'alapietra0',
  'palazzopietra', 'alapietra', 'pietrame', 'agenzia', 'portici2', 'arancio', 'mattoni', 'angolobianco', 'ringhiera', 'voltone', 'banca', 'parcheggio']) {
  for (const building of [...LEFT, ...RIGHT]) if (building.name === name) building.bare = true;
}

// Invented buildings for the stretch before the start and after the last traced one.
export function fillerBuilding(length, wall) {
  const parts = [{ kind: 'plinth', from: 0, to: length, h: 0.5, colour: STONE }];
  for (let d = 1; d + 1.2 < length; d += 3.6) {
    parts.push({ kind: 'door', d, w: 1.1, h: 2.3, colour: BROWN, frame: '#efe9dc' });
    parts.push({ kind: 'window', d, w: 1.1, y: 5.5, h: 1.6, shutters: GREEN });
  }
  return { name: 'filler', length, wall, roof: '#8a4b36', parts };
}

// Draws one building on a canvas. On the right wall "driving forward" runs right to left.
export function drawBuilding(building, side) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(building.length * PX);
  canvas.height = Math.round(BUILDING_HEIGHT * PX);
  const ctx = canvas.getContext('2d');
  // Second drawing, black except where light comes out at dusk: shop windows, lit rooms, lamps, signs.
  const glowCanvas = document.createElement('canvas');
  // Half size: the lights are soft glows, and a quarter of the pixels is a quarter of the work.
  glowCanvas.width = Math.ceil(canvas.width / 2);
  glowCanvas.height = Math.ceil(canvas.height / 2);
  const glowCtx = glowCanvas.getContext('2d');
  glowCtx.scale(0.5, 0.5);
  glowCtx.fillStyle = '#000';
  glowCtx.fillRect(0, 0, canvas.width, canvas.height);
  canvas.glow = glowCanvas;
  const left = (d, w) => (side === 'left' ? d : building.length - d - w) * PX;
  const top = (y, h) => (BUILDING_HEIGHT - y - h) * PX;
  const box = (d, w, y, h, colour, outline = true) => {
    ctx.fillStyle = colour;
    ctx.fillRect(left(d, w), top(y, h), w * PX, h * PX);
    if (outline) ctx.strokeRect(left(d, w), top(y, h), w * PX, h * PX);
  };
  ctx.lineWidth = 4;
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  ctx.fillStyle = building.wall;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let seed = building.name.length * 7919 + Math.round(building.length * 131);
  const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);   // same drawing at every load
  let glowSeed = seed + 4242;
  const lucky = () => ((glowSeed = (glowSeed * 16807) % 2147483647) / 2147483647);   // own dice, so the day drawing stays the same
  const glow = (d, w, y, h, colour) => {
    glowCtx.fillStyle = colour;
    glowCtx.fillRect(left(d, w), top(y, h), w * PX, h * PX);
  };
  const shade = (d, w, y, h, alpha, colour = '#000') => {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = colour;
    ctx.fillRect(left(d, w), top(y, h), w * PX, h * PX);
    ctx.restore();
  };
  // Small life on the facade, on its own dice so the existing drawing stays the same:
  // a wreath on every door, AC units and lintels on some windows, a meter box, a cable, a dish on the roof.
  let detailSeed = seed + 9001;
  const dice = () => ((detailSeed = (detailSeed * 16807) % 2147483647) / 2147483647);
  const addDetails = () => {
    for (const p of building.parts) {
      if ((p.kind === 'door' || p.kind === 'portal') && p.h > 1.8) draw.wreath(p.d + p.w / 2, Math.min(p.h * 0.72, p.h - 0.5), 0.26);
      if (p.kind === 'window' && p.y > 2) {
        box(p.d - 0.22, p.w + 0.44, p.y + p.h + 0.12, 0.12, '#e6dfcf');                 // lintel
        if (dice() < 0.16) {                                                            // air conditioner below the sill
          const d = dice() < 0.5 ? p.d - 0.95 : p.d + p.w + 0.15;
          box(d, 0.8, p.y - 0.15, 0.55, '#e9e7e1');
          ctx.save();
          ctx.lineWidth = 2;
          for (let i = 1; i < 5; i++) box(d + 0.08, 0.38, p.y - 0.15 + i * 0.1, 0.001, 'transparent');
          ctx.beginPath();
          ctx.arc(left(d + 0.6, 0), top(p.y + 0.12, 0), 0.15 * PX, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
    if (building.top !== undefined || building.length < 6) return;
    const cableY = 3.3 + dice() * 0.5;                                                  // phone cable along the wall
    ctx.save();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#2b2622';
    ctx.beginPath();
    ctx.moveTo(0, top(cableY, 0));
    for (let d = 0; d <= building.length; d += 2) ctx.lineTo(left(d, 0), top(cableY - (d % 4 ? 0.06 : 0), 0));
    ctx.stroke();
    ctx.restore();
    const meter = 0.4 + dice() * (building.length - 1.5);                               // gas meter box near the ground
    const free = building.parts.every((p) => p.d === undefined || p.d > meter + 0.9 || p.d + (p.w || 0) < meter - 0.2);
    if (free) {
      box(meter, 0.6, 0.5, 0.75, '#bdb6a8');
      box(meter + 0.08, 0.44, 0.58, 0.3, '#e8d36a');
    }
    if (dice() < 0.5) {                                                                 // satellite dish under the eaves
      const d = 1 + dice() * (building.length - 3);
      ctx.save();
      ctx.fillStyle = '#ecebe6';
      ctx.beginPath();
      ctx.ellipse(left(d, 0), top(BUILDING_HEIGHT - 1.1, 0), 0.32 * PX, 0.42 * PX, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      box(d - 0.04, 0.08, BUILDING_HEIGHT - 1.7, 0.6, '#8a8780');
    }
  };
  const patches = () => {                                   // old plaster: a few soft lighter and darker patches
    for (let i = 0; i < building.length * 1.5; i++) {
      ctx.save();
      ctx.globalAlpha = 0.07;
      ctx.fillStyle = random() < 0.5 ? '#fff' : '#5a4030';
      ctx.beginPath();
      ctx.ellipse(random() * canvas.width, random() * canvas.height, (0.3 + random() * 0.6) * PX, (0.15 + random() * 0.3) * PX, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  };
  patches();
  for (let i = 0; i < Math.ceil(building.length / 9); i++) {  // fallen plaster showing bricks, low on the wall
    const d = random() * (building.length - 1);
    const y = 0.6 + random() * 0.9;
    ctx.fillStyle = '#b86a4a';
    ctx.beginPath();
    ctx.ellipse(left(d, 0.6) + 0.3 * PX, top(y, 0), 0.2 * PX, 0.1 * PX, random(), 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    shade(d + 0.16, 0.28, y + 0.01, 0.015, 0.5, '#f1e4d4');
  }
  for (let i = 0; i < Math.ceil(building.length / 6); i++) {  // thin cracks
    ctx.save();
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    let x = random() * canvas.width;
    let y = top(3 + random() * 5, 0);
    ctx.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += (random() - 0.5) * 0.3 * PX;
      y += 0.22 * PX;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  const draw = {
    zone(p) {
      box(p.from, p.to - p.from, p.y, p.h, p.colour, Boolean(p.edge));
      if (p.joints) {
        ctx.save();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#b9ae98';
        for (let d = p.from; d < p.to; d += p.joints) box(d, Math.min(p.joints, p.to - d), p.y, p.h, 'transparent');
        box(p.from, p.to - p.from, p.y + p.h / 2, 0.001, 'transparent');
        ctx.restore();
      }
    },
    plinth(p) {
      box(p.from, p.to - p.from, 0, p.h, p.colour);
      ctx.save();
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.4;
      for (let d = p.from + 1.1; d < p.to - 0.2; d += 1.1) box(d, 0.001, 0, p.h, 'transparent');
      ctx.restore();
      for (let i = 0; i < (p.to - p.from) * 14; i++) {         // grain of the stone
        shade(p.from + random() * (p.to - p.from - 0.05), 0.05, random() * (p.h - 0.06), 0.04, 0.25, random() < 0.5 ? '#fff' : '#000');
      }
      shade(p.from, p.to - p.from, 0, 0.1, 0.25);                 // damp line at the road
    },
    band(p) {
      shade(p.from, p.to - p.from, p.y - 0.08, 0.08, 0.18);
      box(p.from, p.to - p.from, p.y, p.h, p.colour);
    },
    lines(p) {
      ctx.fillStyle = p.colour;
      for (let y = p.y; y < p.y + p.h; y += p.step) ctx.fillRect(left(p.from, p.to - p.from), top(y, 0.05), (p.to - p.from) * PX, 0.05 * PX);
    },
    shutter(p) {
      box(p.d - 0.12, p.w + 0.24, 0, p.h + 0.12, p.frame);
      box(p.d, p.w, 0, p.h, p.colour);
      ctx.save();
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.45;
      for (let y = 0.12; y < p.h; y += 0.12) box(p.d, p.w, y, 0.001, 'transparent');
      ctx.restore();
      shade(p.d, p.w, p.h - 0.18, 0.18, 0.3);
      box(p.d + p.w / 2 - 0.09, 0.18, 0.1, 0.1, '#c9c2b0');
    },
    door(p) {
      box(p.d - 0.1, p.w + 0.2, 0, p.h + 0.1, p.frame);
      box(p.d, p.w, 0, p.h, p.colour);
      box(p.d + p.w / 2, 0.001, 0, p.h, 'transparent');
      ctx.save();
      ctx.lineWidth = 2;
      for (const leaf of [0, 1]) {
        const d = p.d + leaf * p.w / 2 + 0.1;
        const w = p.w / 2 - 0.2;
        if (w < 0.15) continue;
        box(d, w, 0.25, p.h * 0.32, 'transparent');
        box(d, w, 0.4 + p.h * 0.32, p.h * 0.45, 'transparent');
      }
      ctx.restore();
      box(p.d + p.w / 2 + 0.05, 0.06, p.h * 0.42, 0.18, '#d8b24a');
      box(p.d + p.w + 0.22, 0.16, 1.25, 0.3, '#c9b77a');                  // doorbells
      for (let i = 0; i < 3; i++) shade(p.d + p.w + 0.26, 0.08, 1.3 + i * 0.08, 0.04, 0.6);
      shade(p.d, p.w, p.h - 0.15, 0.15, 0.3);
    },
    opening(p) {
      box(p.d - 0.12, p.w + 0.24, 0, p.h + 0.12, p.frame || building.wall, !p.arch);
      if (p.arch) {
        ctx.fillStyle = p.colour;
        ctx.beginPath();
        const x = left(p.d, p.w);
        ctx.moveTo(x, top(0, 0));
        ctx.lineTo(x, top(p.h - p.w / 2, 0));
        ctx.arc(x + p.w * PX / 2, top(p.h - p.w / 2, 0), p.w * PX / 2, Math.PI, 0);
        ctx.lineTo(x + p.w * PX, top(0, 0));
        ctx.fill();
        ctx.stroke();
      } else {
        box(p.d, p.w, 0, p.h, p.colour);
        box(side === 'left' ? p.d + p.w * 0.55 : p.d, p.w * 0.45, 0, p.h, '#7d7468');
      }
    },
    glass(p) {
      const y = p.y || 0;
      box(p.d - 0.12, p.w + 0.24, y - (y ? 0.1 : 0), p.h + 0.12 + (y ? 0.1 : 0), p.frame);
      box(p.d, p.w, y, p.h, p.colour);
      glow(p.d, p.w, y, p.h - (p.band || 0), lucky() < 0.8 ? '#ffcf7a' : '#5a4020');
      if (p.band) box(p.d, p.w, y + p.h - p.band, p.band, '#55605f');
      if (!y) box(p.d, p.w, 0, 0.12, '#a9a59c');                      // stone step under a shop door
      if (p.top) box(p.d, p.w, y + p.h * 0.6, p.h * 0.4, p.top);
      if (p.figures) {
        for (const [offset, colour] of [[0.3, '#3d8fa8'], [0.62, '#1f1a1a']]) {
          const d = p.d + p.w * offset;
          box(d, 0.36, y + 0.15, 0.85, colour);
          ctx.fillStyle = '#e8d9c8';
          ctx.beginPath();
          ctx.arc(left(d, 0.36) + 0.18 * PX, top(y + 1.15, 0), 0.13 * PX, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else if (!p.top) {
        ctx.save();                               // one light stripe says "glass"
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = '#fff';
        ctx.fillRect(left(p.d + p.w * 0.15, p.w * 0.18), top(y + 0.15, p.h - 0.4 - (p.band || 0)), p.w * 0.18 * PX, (p.h - 0.4 - (p.band || 0)) * PX);
        ctx.restore();
      }
    },
    window(p) {
      const frame = p.frame || '#efe9dc';
      shade(p.d + 0.1, 0.12, p.y - 1.1, 0.8, 0.07);                         // rain streaks under the sill
      shade(p.d + p.w - 0.25, 0.1, p.y - 0.9, 0.6, 0.07);
      box(p.d - 0.1, p.w + 0.2, p.y - 0.12, p.h + 0.22, frame);
      shade(p.d - 0.18, p.w + 0.36, p.y - 0.3, 0.1, 0.18);
      box(p.d - 0.18, p.w + 0.36, p.y - 0.2, 0.1, p.frame || '#d9d2c2');
      const slats = (d, w) => {
        box(d, w, p.y, p.h, p.shutters);
        ctx.save();
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.5;
        for (let y = p.y + 0.11; y < p.y + p.h; y += 0.11) box(d, w, y, 0.001, 'transparent');
        ctx.restore();
      };
      if (random() < 0.45) {                                   // shutters open: glass, curtains, flowers
        box(p.d, p.w, p.y, p.h, '#5f7f8c');
        if (lucky() < 0.6) glow(p.d, p.w, p.y, p.h, lucky() < 0.5 ? '#ffb85a' : '#ffd890');   // someone is home
        box(p.d, p.w * 0.3, p.y, p.h, '#f1ece0', false);
        box(p.d + p.w * 0.7, p.w * 0.3, p.y, p.h, '#f1ece0', false);
        box(p.d + p.w / 2 - 0.03, 0.06, p.y, p.h, frame, false);
        box(p.d, p.w, p.y + p.h * 0.6, 0.05, frame, false);
        slats(p.d - p.w / 2 - 0.1, p.w / 2);
        slats(p.d + p.w + 0.1, p.w / 2);
        if (random() < 0.5) draw.flowers({ d: p.d, w: p.w, y: p.y + 0.02 });
      } else {
        slats(p.d, p.w / 2);
        slats(p.d + p.w / 2, p.w / 2);
      }
    },
    barred(p) {
      box(p.d - 0.08, p.w + 0.16, p.y - 0.08, p.h + 0.16, '#cfc5ad');
      box(p.d, p.w, p.y, p.h, '#2a2624');
      ctx.fillStyle = '#8d8a84';
      box(side === 'left' ? p.d + p.w * 0.62 : p.d, p.w * 0.38, p.y, p.h, '#b9ac90', false);   // side of the deep window
      ctx.fillStyle = '#1c1a1a';
      for (let d = p.d + 0.1; d < p.d + p.w - 0.05; d += 0.14) ctx.fillRect(left(d, 0.035), top(p.y, p.h), 0.035 * PX, p.h * PX);
      for (let y = p.y + 0.25; y < p.y + p.h; y += 0.55) ctx.fillRect(left(p.d, p.w), top(y, 0.04), p.w * PX, 0.04 * PX);
      box(p.d - 0.14, p.w + 0.28, p.y - 0.16, 0.1, '#cfc5ad');
    },
    sign(p) {
      shade(p.d + 0.05, p.w, p.y - 0.1, 0.1, 0.22);
      box(p.d, p.w, p.y, p.h, p.colour);
      if (p.text) glow(p.d, p.w, p.y, p.h, '#6a6a60');                   // shop signs are lit from above
      if (p.top) box(p.d, p.w, p.y + p.h * 0.55, p.h * 0.45, p.top);
      if (!p.text) {
        ctx.fillStyle = p.ink;
        for (let y = p.y + 0.1; y < p.y + p.h - 0.05; y += 0.1) ctx.fillRect(left(p.d + 0.06, p.w - 0.12), top(y, 0.03), (p.w - 0.12) * PX, 0.03 * PX);
        return;
      }
      const height = (p.top ? p.h * 0.5 : p.h) * PX;
      ctx.fillStyle = p.ink;
      ctx.font = `800 ${Math.round(height * 0.62)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.text, left(p.d, p.w) + p.w * PX / 2, top(p.y, 0) - height / 2, p.w * PX * 0.92);
    },
    pipe(p) {
      box(p.d, 0.16, p.y, BUILDING_HEIGHT - p.y, p.colour);
      if (p.y > 0) box(p.d - 0.12, 0.4, p.y - 0.05, 0.18, p.colour);
      for (let y = Math.max(p.y, 0.6) + 0.5; y < BUILDING_HEIGHT; y += 2.2) box(p.d - 0.04, 0.24, y, 0.07, INK, false);
    },
    plant(p) {
      if (p.pot) box(p.d + 0.2, 0.7, 0, 0.45, p.pot);
      box(p.d + 0.48, 0.12, 0.4, p.h * 0.4, '#5a4636', false);
      ctx.fillStyle = '#3e6b3a';
      ctx.beginPath();
      ctx.ellipse(left(p.d, 1.1) + 0.55 * PX, top(p.h * 0.62, 0), 0.6 * PX, p.h * 0.36 * PX, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < 9; i++) {                           // lighter leaf clumps
        ctx.fillStyle = i % 2 ? '#5c9450' : '#2f5630';
        ctx.beginPath();
        ctx.arc(left(p.d, 1.1) + (0.2 + random() * 0.7) * PX, top(p.h * (0.36 + random() * 0.5), 0), 0.11 * PX, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    number(p) {
      box(p.d, 0.26, p.y, 0.2, '#f4f1ea');
      ctx.fillStyle = INK;
      ctx.font = `700 ${Math.round(0.15 * PX)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.text, left(p.d, 0.26) + 0.13 * PX, top(p.y, 0) - 0.09 * PX);
    },
    lamp(p) {
      const x = left(p.d, 0.5);
      ctx.fillStyle = '#26262a';
      ctx.fillRect(x + 0.22 * PX, top(p.y, 0.9), 0.06 * PX, 0.9 * PX);
      ctx.beginPath();
      ctx.ellipse(x + 0.25 * PX, top(p.y + 0.95, 0), 0.3 * PX, 0.12 * PX, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#ffe9a6';
      ctx.beginPath();
      ctx.arc(x + 0.25 * PX, top(p.y + 0.9, 0), 0.09 * PX, 0, Math.PI);
      ctx.fill();
      glowCtx.fillStyle = '#fff2c0';
      glowCtx.beginPath();
      glowCtx.arc(x + 0.25 * PX, top(p.y + 0.9, 0), 0.12 * PX, 0, Math.PI);
      glowCtx.fill();
    },
    awning(p) {
      shade(p.d, p.w, p.y - 0.12, 0.12, 0.2);
      box(p.d, p.w, p.y, 0.14, p.colour);
    },
    flowers(p) {
      box(p.d, p.w, p.y - 0.22, 0.2, '#7a4a2e');
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = ['#e0457b', '#f2f2f2', '#d6322c'][i % 3];
        ctx.beginPath();
        ctx.arc(left(p.d, p.w) + (0.1 + i * (p.w - 0.2) / 6) * PX, top(p.y + 0.03 + (i % 2) * 0.06, 0), 0.08 * PX, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    archglass(p) {
      const path = (grow) => {
        const x = left(p.d, p.w) - grow * PX;
        const w = (p.w + 2 * grow) * PX;
        ctx.beginPath();
        ctx.moveTo(x, top(0, 0));
        ctx.lineTo(x, top(p.h - p.w / 2, 0));
        ctx.arc(x + w / 2, top(p.h - p.w / 2, 0), w / 2, Math.PI, 0);
        ctx.lineTo(x + w, top(0, 0));
        ctx.closePath();
      };
      ctx.fillStyle = p.frame;
      path(0.14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = p.colour;
      path(0);
      ctx.fill();
      ctx.stroke();
      glowCtx.fillStyle = p.lights ? '#ffd27a' : '#c89040';
      glowCtx.save();
      glowCtx.beginPath();
      { const x = left(p.d, p.w); const w = p.w * PX;
        glowCtx.moveTo(x, top(0, 0)); glowCtx.lineTo(x, top(p.h - p.w / 2, 0));
        glowCtx.arc(x + w / 2, top(p.h - p.w / 2, 0), w / 2, Math.PI, 0); glowCtx.lineTo(x + w, top(0, 0)); }
      glowCtx.fill();
      glowCtx.restore();
      box(p.d + p.w / 2 - 0.12, 0.24, p.h + 0.02, 0.22, p.frame);       // keystone
      if (p.panel) box(p.d, p.w, 0, p.panel, '#4a3a34');
      box(p.d, p.w, p.h - p.w / 2, 0.001, 'transparent');
      box(p.d + p.w / 2, 0.001, p.panel || 0, p.h - p.w / 2 - (p.panel || 0), 'transparent');
      if (p.lights) {
        for (const [fx, fy, r] of [[0.35, 0.72, 0.2], [0.62, 0.6, 0.26], [0.5, 0.42, 0.16], [0.7, 0.82, 0.14]]) {
          ctx.fillStyle = '#f0c24a';
          ctx.beginPath();
          ctx.arc(left(p.d, p.w) + p.w * fx * PX, top(p.h * fy, 0), r * PX, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      } else {
        shade(p.d + p.w * 0.14, p.w * 0.16, (p.panel || 0) + 0.15, p.h - p.w / 2 - (p.panel || 0) - 0.3, 0.25, '#fff');
      }
    },
    portal(p) {
      const stone = '#cfc6b4';
      box(p.d - 0.4, p.w + 0.8, 0, p.h - p.w / 2 + 0.1, stone);
      ctx.fillStyle = stone;
      ctx.beginPath();
      ctx.arc(left(p.d, p.w) + p.w * PX / 2, top(p.h - p.w / 2, 0), (p.w / 2 + 0.4) * PX, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      box(p.d - 0.55, p.w + 1.1, p.h - p.w / 2 - 0.05, 0.16, '#e2dccd');     // capitals
      draw.archglass({ d: p.d, w: p.w, h: p.h, colour: '#3a2c24', frame: '#b9ae98', panel: 0 });
      ctx.save();
      ctx.lineWidth = 2;
      for (const leaf of [0, 1]) {
        box(p.d + leaf * p.w / 2 + 0.12, p.w / 2 - 0.24, 0.3, 0.8, 'transparent');
        box(p.d + leaf * p.w / 2 + 0.12, p.w / 2 - 0.24, 1.3, 0.9, 'transparent');
      }
      ctx.restore();
      box(p.d + p.w / 2 - 0.2, 0.4, p.h + 0.25, 0.45, '#e2dccd');            // coat of arms over the arch
      box(p.d - 0.5, p.w + 1.0, 0, 0.14, '#b9ae98');                         // stone step
    },
    lantern(p) {
      const x = left(p.d, 0.4);
      ctx.fillStyle = '#1c1a1a';
      ctx.fillRect(x + 0.17 * PX, top(p.y + 0.75, 0.35), 0.06 * PX, 0.35 * PX);
      box(p.d + 0.02, 0.36, p.y, 0.6, '#1c1a1a');
      box(p.d + 0.08, 0.24, p.y + 0.08, 0.44, '#ffe9a6', false);
      box(p.d - 0.04, 0.48, p.y + 0.6, 0.08, '#1c1a1a', false);
      box(p.d + 0.14, 0.12, p.y - 0.12, 0.12, '#1c1a1a', false);
    },
    notice(p) {
      ctx.fillStyle = '#26262a';
      ctx.fillRect(left(p.d + 0.05, 0.05), top(0, p.y), 0.05 * PX, p.y * PX);
      ctx.fillRect(left(p.d + p.w - 0.1, 0.05), top(0, p.y), 0.05 * PX, p.y * PX);
      box(p.d, p.w, p.y, p.h, p.colour);
      const light = p.colour === '#e9eef2';
      for (const [fx, fy, fw, fh] of [[0.1, 0.55, 0.35, 0.35], [0.55, 0.5, 0.35, 0.4], [0.1, 0.1, 0.5, 0.35], [0.66, 0.1, 0.24, 0.3]]) {
        ctx.fillStyle = light ? (fy > 0.4 ? '#2a6aa8' : '#7fae5a') : '#f1efe8';
        ctx.fillRect(left(p.d + p.w * fx, p.w * fw), top(p.y + p.h * fy, p.h * fh), p.w * fw * PX, p.h * fh * PX);
      }
    },
    roadsign(p) {
      ctx.fillStyle = '#8d8d90';
      ctx.fillRect(left(p.d + 0.27, 0.07), top(0, 3.4), 0.07 * PX, 3.4 * PX);
      ctx.strokeRect(left(p.d + 0.27, 0.07), top(0, 3.4), 0.07 * PX, 3.4 * PX);
      box(p.d, 0.6, 2.25, 0.6, '#2463b4');
      ctx.fillStyle = '#fff';
      ctx.font = `800 ${Math.round(0.44 * PX)}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('P', left(p.d, 0.6) + 0.3 * PX, top(2.25, 0) - 0.28 * PX);
      const cx = left(p.d, 0.6) + 0.3 * PX;
      const cy = top(3.2, 0);
      ctx.fillStyle = '#2463b4';
      ctx.beginPath();
      ctx.arc(cx, cy, 0.28 * PX, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.strokeStyle = '#d6322c';
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 0.18 * PX, cy - 0.18 * PX);
      ctx.lineTo(cx + 0.18 * PX, cy + 0.18 * PX);
      ctx.stroke();
      ctx.restore();
    },
    canopy(p) {
      const x = left(p.d, p.w);
      const y = top(p.y, 0);
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.moveTo(x + 0.1 * PX, y - 0.55 * PX);
      ctx.lineTo(x + (p.w - 0.1) * PX, y - 0.55 * PX);
      ctx.lineTo(x + p.w * PX, y);
      for (let i = Math.round(p.w / 0.3); i > 0; i--) {
        const sx = x + (i - 0.5) * (p.w * PX) / Math.round(p.w / 0.3);
        ctx.arc(sx, y, (p.w * PX) / Math.round(p.w / 0.3) / 2, 0, Math.PI);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      shade(p.d + 0.1, p.w - 0.2, p.y - 0.35, 0.2, 0.15);
    },
    quoins(p) {
      for (let y = 0.5, i = 0; y < p.h; y += 0.4, i++) box(p.d - (i % 2 ? 0.12 : 0), 0.4 + (i % 2 ? 0.24 : 0), y, 0.4, '#d9d2c2');
    },
    pillar(p) {
      box(p.d, p.w, 0, p.h, p.colour);
      ctx.save();
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      for (let y = 0.45; y < p.h; y += 0.45) box(p.d, p.w, y, 0.001, 'transparent');
      ctx.restore();
      box(p.d - 0.08, p.w + 0.16, p.h - 0.2, 0.2, '#d9d2c2');
      box(p.d - 0.08, p.w + 0.16, 0, 0.5, '#b9b4aa');
    },
    topiary(p) {
      box(p.d + 0.1, 0.5, 0, 0.5, '#b5553a');
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = i % 2 ? '#3e6b3a' : '#2f5630';
        ctx.beginPath();
        ctx.ellipse(left(p.d, 0.7) + 0.35 * PX, top(0.62 + i * (p.h - 0.6) / 5, 0), (0.32 - i * 0.05) * PX, 0.2 * PX, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    },
    books(p) {
      box(p.d - 0.08, p.w + 0.16, p.y - 0.08, p.h + 0.16, '#6fb596');
      box(p.d, p.w, p.y, p.h, '#3a302c');
      const colours = ['#d6322c', '#f2bd3c', '#2f6fc0', '#f1efe8', '#3f8068', '#e0457b', '#8a5a3a'];
      const rows = 4;
      for (let row = 0; row < rows; row++) {
        const y = p.y + 0.08 + row * p.h / rows;
        box(p.d, p.w, y - 0.06, 0.05, '#8a6a4a', false);
        for (let d = p.d + 0.06; d + 0.2 < p.d + p.w; d += 0.24) {
          const tall = 0.26 + random() * 0.14;
          ctx.fillStyle = colours[Math.floor(random() * colours.length)];
          ctx.fillRect(left(d, 0.19), top(y, tall), 0.19 * PX, tall * PX);
        }
      }
    },
    flags(p) {
      for (const [offset, stripes] of [[0, ['#2e8b4a', '#f4f4f0', '#d6322c']], [0.55, ['#2a4fa8', '#2a4fa8', '#2a4fa8']]]) {
        const d = p.d + offset;
        ctx.fillStyle = '#8d8d90';
        ctx.fillRect(left(d, 0.04), top(p.y - 0.9, 1.5), 0.04 * PX, 1.5 * PX);
        stripes.forEach((colour, i) => box(d + (side === 'left' ? 0.04 + i * 0.14 : -0.42 + i * 0.14), 0.14, p.y, 0.55, colour, false));
      }
    },
    // Soft block of leaves: a hedge on top of a wall or trees behind it.
    green(p) {
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.roundRect(left(p.from, p.to - p.from), top(p.y, p.h), (p.to - p.from) * PX, p.h * PX, 36);
      ctx.fill();
      ctx.stroke();
      for (let i = 0; i < (p.to - p.from) * p.h * 1.2; i++) {
        const w = 0.35 + random() * 0.5;
        shade(p.from + random() * (p.to - p.from - w), w, p.y + 0.15 + random() * (p.h - 0.6), 0.22, 0.16, random() < 0.5 ? '#fff' : '#000');
      }
    },
    // Ivy hanging down a wall.
    ivy(p) {
      ctx.save();
      ctx.lineWidth = 2;
      for (let i = 0; i < (p.to - p.from) * 5; i++) {
        const d = p.from + random() * (p.to - p.from - 0.6);
        const drop = random() * p.h;
        ctx.fillStyle = random() < 0.5 ? '#4f8f3a' : '#3f7a34';
        ctx.beginPath();
        ctx.ellipse(left(d, 0.6) + 0.3 * PX, top(p.y + p.h - drop, 0), (0.3 + random() * 0.35) * PX, (0.22 + random() * 0.3) * PX, 0, 0, Math.PI * 2);
        ctx.fill();
        if (i % 3 === 0) ctx.stroke();
      }
      ctx.restore();
    },
    railing(p) {
      ctx.fillStyle = '#4a4a50';
      for (let d = p.from + 0.08; d < p.to; d += 0.2) ctx.fillRect(left(d, 0.05), top(p.y, p.h), 0.05 * PX, p.h * PX);
      box(p.from, p.to - p.from, p.y + p.h - 0.08, 0.08, '#4a4a50', false);
      box(p.from, p.to - p.from, p.y + 0.12, 0.07, '#4a4a50', false);
    },
    // Rusty planter box with a low hedge: closes the pedestrian street at the crossing.
    planter(p) {
      box(p.d + 0.15, p.w - 0.3, 0.85, 0.35, '#4c8a3c');
      box(p.d, p.w, 0, 0.9, '#5a3a30');
      ctx.save();
      ctx.lineWidth = 2;
      for (let d = p.d + 1.3; d < p.d + p.w - 0.3; d += 1.3) box(d, 0.001, 0, 0.9, 'transparent');
      ctx.restore();
    },
    barrier(p) {
      ctx.save();
      ctx.strokeStyle = '#e0a51e';
      ctx.lineWidth = 9;
      ctx.strokeRect(left(p.d, p.w), top(0.15, 0.95), p.w * PX, 0.95 * PX);
      ctx.lineWidth = 5;
      for (let d = p.d + 0.3; d < p.d + p.w; d += 0.3) {
        ctx.beginPath();
        ctx.moveTo(left(d, 0), top(0.15, 0));
        ctx.lineTo(left(d, 0), top(1.1, 0));
        ctx.stroke();
      }
      ctx.restore();
    },
    // House seen behind a low wall: plain front, two rows of windows, tiled roof.
    house(p) {
      const w = p.to - p.from;
      box(p.from, w, p.y, p.h, p.colour);
      box(p.from - 0.3, w + 0.6, p.y + p.h, 0.45, '#a8553a');
      for (let d = p.from + 1.2; d + 1.0 < p.to; d += 3.2) {
        for (let y = p.y + p.h - 2.4; y > p.y + 0.6; y -= 2.9) {
          box(d - 0.45, 0.45, y, 1.5, p.shutters);
          box(d, 0.9, y, 1.5, '#5d6f7c');
          box(d + 0.9, 0.45, y, 1.5, p.shutters);
        }
      }
    },
    hedge(p) {
      box(p.from, p.to - p.from, 0, 0.4, '#3a3634');
      ctx.fillStyle = '#4c8a3c';
      ctx.beginPath();
      ctx.roundRect(left(p.from, p.to - p.from), top(0.35, p.h - 0.35), (p.to - p.from) * PX, (p.h - 0.35) * PX, 14);
      ctx.fill();
      ctx.stroke();
    },
    pots(p) {
      for (let d = p.from; d + 0.5 <= p.to; d += 0.62) {
        ctx.fillStyle = '#3e7a3a';
        ctx.beginPath();
        ctx.ellipse(left(d, 0.5) + 0.25 * PX, top(0.95, 0), 0.34 * PX, 0.5 * PX, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        box(d + 0.04, 0.42, 0, 0.6, p.colour);
      }
    },
    wreath(d, y, r) {                                       // Christmas wreath with a red bow
      const x = left(d, 0);
      const yy = top(y, 0);
      ctx.save();
      ctx.lineWidth = r * PX * 0.55;
      ctx.strokeStyle = '#2f6b3a';
      ctx.beginPath();
      ctx.arc(x, yy, r * PX * 0.7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.arc(x, yy, r * PX, 0, Math.PI * 2);
      ctx.arc(x, yy, r * PX * 0.42, 0, Math.PI * 2, true);
      ctx.stroke();
      ctx.fillStyle = '#c8262d';
      for (const a of [0.9, 2.2, 3.8, 5.2]) ctx.fillRect(x + Math.cos(a) * r * PX * 0.7 - 3, yy + Math.sin(a) * r * PX * 0.7 - 3, 6, 6);
      ctx.restore();
      box(d - r * 0.35, r * 0.7, y - r - 0.12, r * 0.3, '#c8262d');
      glow(d - r * 0.5, r, y - r, r * 2, '#5a2a10');
    },
    // Curtain of warm white lights hanging down a wall, as on the shops of Via Collegio. Always switched on.
    curtain(p) {
      ctx.save();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#3a3634';
      ctx.beginPath();
      ctx.moveTo(left(p.from, 0), top(p.y + p.h, 0));
      ctx.lineTo(left(p.to, 0), top(p.y + p.h, 0));
      ctx.stroke();
      for (let d = p.from + 0.1; d < p.to; d += 0.22) {
        const drop = p.h * (0.45 + random() * 0.55);
        for (let y = p.y + p.h - 0.08; y > p.y + p.h - drop; y -= 0.16) {
          box(d - 0.025, 0.05, y, 0.05, '#fff3c4', false);
          glow(d - 0.06, 0.12, y - 0.04, 0.12, '#c9a040');
        }
      }
      ctx.restore();
    },
    // Evergreen garland with gold lights around a shop door or window.
    garland(p) {
      const edge = [[p.d - 0.3, 0.3, 0, p.h + 0.3], [p.d + p.w, 0.3, 0, p.h + 0.3], [p.d - 0.3, p.w + 0.6, p.h, 0.3]];
      for (const [d, w, y, h] of edge) {
        box(d, w, y, h, '#2f6b3a', false);
        for (let i = 0; i < (w + h) * 4; i++) {
          const ld = d + random() * w;
          const ly = y + random() * h;
          box(ld - 0.03, 0.06, ly, 0.06, random() < 0.25 ? '#c8262d' : '#ffd24a', false);
          glow(ld - 0.06, 0.12, ly - 0.03, 0.12, '#d0a040');
        }
      }
    },
    balcony(p) {
      box(p.from, p.to - p.from, p.y, 0.16, '#d8d2c4');
      ctx.fillStyle = INK;
      for (let d = p.from + 0.1; d < p.to; d += 0.22) ctx.fillRect(left(d, 0.04), top(p.y + 0.16, 0.9), 0.04 * PX, 0.9 * PX);
      box(p.from, p.to - p.from, p.y + 1.06, 0.06, INK, false);
    },
  };
  for (const part of building.parts) draw[part.kind](part);
  addDetails();
  if (building.top !== undefined) {
    // Low wall: nothing above its top edge, apart from what stands behind it (trees, a house, a gate).
    ctx.clearRect(0, 0, canvas.width, top(building.top, 0));
    for (const part of building.above) draw[part.kind](part);
    if (building.top > 0) {
      box(0, building.length, building.top - 0.12, 0.12, '#d9d2c2');
      ctx.strokeRect(0, top(building.top, 0), canvas.width, building.top * PX);
    }
    return canvas;
  }
  shade(0, building.length, BUILDING_HEIGHT - 0.45, 0.45, 0.22);      // shadow of the roof edge
  box(0, building.length, BUILDING_HEIGHT - 0.14, 0.14, '#d9d2c2');   // cornice under the roof
  for (let d = 0.3; d < building.length; d += 0.6) box(d, 0.12, BUILDING_HEIGHT - 0.34, 0.2, '#b9b0a0');   // rafter ends
  ctx.strokeRect(0, 0, canvas.width, canvas.height);      // each building reads as its own block
  return canvas;
}
