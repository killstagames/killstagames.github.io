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
    name: 'carni', length: 7.4, wall: '#e3d8bb', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 2.0, to: 7.4, h: 0.55, colour: '#8f8f8d' },
      { kind: 'shutter', d: 0.15, w: 1.5, h: 2.1, colour: '#5d4a3c', frame: '#cfc6ad' },
      { kind: 'sign', d: 0.2, w: 2.0, y: 2.3, h: 0.65, colour: '#2f6fc0', top: '#f2e9c8', ink: '#fff', text: 'CARNI · SALUMI · FORMAGGI' },
      { kind: 'sign', d: 1.8, w: 0.42, y: 0.8, h: 0.6, colour: '#26262a', ink: '#ddd', text: '' },
      { kind: 'number', d: 1.85, y: 2.0, text: '27' },
      { kind: 'pipe', d: 3.4, y: 2.6, colour: '#8a5a3a' },
      { kind: 'awning', d: 4.9, w: 1.3, y: 3.9, colour: '#5a5450' },
      { kind: 'lamp', d: 6.9, y: 4.2 },
      { kind: 'opening', d: 4.5, w: 1.75, h: 2.25, colour: '#b7ab93', frame: '#8f8f8d' },
      { kind: 'window', d: 1.2, w: 1.1, y: 5.6, h: 1.6, shutters: BROWN },
      { kind: 'window', d: 4.8, w: 1.1, y: 5.6, h: 1.6, shutters: BROWN },
    ],
  },
  {
    name: 'mercerie', length: 8.0, wall: '#c9805a', roof: '#7a4030',
    parts: [
      { kind: 'zone', from: 0, to: 0.8, y: 0, h: BUILDING_HEIGHT, colour: '#e3d8bb' },
      { kind: 'zone', from: 0.8, to: 8.0, y: 0, h: 3.1, colour: '#e8dfcc', joints: 0.9 },
      { kind: 'shutter', d: 2.0, w: 1.6, h: 2.5, colour: '#7a4a2e', frame: '#3a322e' },
      { kind: 'door', d: 6.2, w: 1.3, h: 2.6, colour: '#5a3a26', frame: '#2c2a2a' },
      { kind: 'sign', d: 4.2, w: 3.5, y: 3.2, h: 0.95, colour: '#8fa0a8', top: '#cfd8dc', ink: '#fff', text: 'MERCERIE' },
      { kind: 'number', d: 3.85, y: 2.75, text: '29' },
      { kind: 'band', from: 0.8, to: 8.0, y: 3.05, h: 0.12, colour: '#cfc5b0' },
      { kind: 'plant', d: 1.0, h: 2.0 },
      { kind: 'plant', d: 4.3, h: 2.1, pot: '#b5553a' },
      { kind: 'window', d: 1.6, w: 1.1, y: 5.4, h: 1.7, shutters: BROWN },
      { kind: 'window', d: 5.4, w: 1.1, y: 5.4, h: 1.7, shutters: BROWN },
    ],
  },
  {
    name: 'giallo', length: 9.8, wall: '#f2bd3c', roof: '#8a4b36',
    parts: [
      { kind: 'zone', from: 0.5, to: 1.7, y: 0, h: 2.7, colour: '#e9a233' },
      { kind: 'plinth', from: 0, to: 9.8, h: 0.45, colour: GRANITE },
      { kind: 'pipe', d: 0.3, y: 2.6, colour: '#6b3f2c' },
      { kind: 'glass', d: 1.8, w: 2.4, h: 2.65, colour: '#6f8f8c', frame: GRANITE, band: 0.55 },
      { kind: 'glass', d: 6.0, w: 1.7, h: 2.95, colour: '#5d7672', frame: GRANITE },
      { kind: 'hedge', from: 4.9, to: 9.6, h: 0.9 },
      { kind: 'lamp', d: 4.4, y: 4.3 },
      { kind: 'band', from: 0, to: 9.8, y: 6.35, h: 0.1, colour: '#e0a92c' },
      { kind: 'pipe', d: 5.6, y: 3.0, colour: '#8a5a3a' },
      { kind: 'window', d: 2.6, w: 1.3, y: 4.5, h: 1.3, shutters: GREEN, frame: GRANITE },
      { kind: 'window', d: 6.4, w: 1.3, y: 4.5, h: 1.3, shutters: GREEN, frame: GRANITE },
      { kind: 'window', d: 2.6, w: 1.3, y: 7.1, h: 1.3, shutters: GREEN, frame: GRANITE },
      { kind: 'window', d: 6.4, w: 1.3, y: 7.1, h: 1.3, shutters: GREEN, frame: GRANITE },
    ],
  },
  {
    name: 'muro', length: 18, wall: '#e2ddcd', roof: '#8a4b36',
    parts: [
      { kind: 'zone', from: 0, to: 18, y: 0, h: 2.15, colour: '#dccb9f' },
      { kind: 'plinth', from: 0, to: 18, h: 0.5, colour: '#7d756b' },
      { kind: 'band', from: 0, to: 18, y: 2.1, h: 0.16, colour: '#c9bfa6' },
      { kind: 'barred', d: 0.3, w: 1.0, y: 2.35, h: 0.6 },
      { kind: 'lamp', d: 6.9, y: 4.4 },
      { kind: 'lamp', d: 14.8, y: 4.4 },
      { kind: 'band', from: 0, to: 18, y: 5.3, h: 0.12, colour: '#cfcabb' },
      { kind: 'pipe', d: 3.1, y: 2.6, colour: '#3a3a3e' },
      { kind: 'barred', d: 4.4, w: 1.0, y: 2.35, h: 1.7 },
      { kind: 'barred', d: 8.3, w: 1.1, y: 2.3, h: 2.2 },
      { kind: 'barred', d: 12.2, w: 1.1, y: 2.3, h: 2.2 },
      { kind: 'barred', d: 16.2, w: 1.1, y: 2.3, h: 2.2 },
      { kind: 'window', d: 4.3, w: 1.1, y: 6.2, h: 1.5, shutters: '#6d6d6a' },
      { kind: 'window', d: 8.3, w: 1.1, y: 6.2, h: 1.5, shutters: '#6d6d6a' },
      { kind: 'window', d: 12.2, w: 1.1, y: 6.2, h: 1.5, shutters: '#6d6d6a' },
      { kind: 'window', d: 16.2, w: 1.1, y: 6.2, h: 1.5, shutters: '#6d6d6a' },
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
      { kind: 'window', d: 16.0, w: 1.2, y: 5.6, h: 2.3, shutters: '#6d6d6a' },
      { kind: 'balcony', from: 14.8, to: 18.4, y: 5.4 },
      { kind: 'flags', d: 16.2, y: 6.6 },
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
      { kind: 'barred', d: 0.6, w: 1.5, y: 1.6, h: 1.7 },
      { kind: 'sign', d: 3.0, w: 0.95, y: 1.5, h: 0.6, colour: '#f4f4f0', ink: '#2a5a9a', text: 'SCUOLA' },
      { kind: 'lantern', d: 4.2, y: 2.5 },
      { kind: 'portal', d: 5.2, w: 1.7, h: 3.3 },
      { kind: 'lantern', d: 7.4, y: 2.5 },
      { kind: 'notice', d: 8.7, w: 0.75, y: 1.0, h: 1.05, colour: '#7a2f2a' },
      { kind: 'barred', d: 10.0, w: 0.85, y: 1.6, h: 1.8 },
      { kind: 'lamp', d: 11.5, y: 4.5 },
      { kind: 'roadsign', d: 12.6 },
      { kind: 'door', d: 13.9, w: 1.1, h: 2.4, colour: '#4a3a30', frame: '#d2c9b4' },
      { kind: 'window', d: 1.0, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
      { kind: 'window', d: 5.5, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
      { kind: 'window', d: 10.0, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
      { kind: 'window', d: 13.9, w: 1.1, y: 5.4, h: 1.7, shutters: '#6d6d6a' },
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
    name: 'panificio', length: 5.8, wall: '#dba77c', roof: '#8a4b36',
    parts: [
      { kind: 'plinth', from: 0, to: 4.4, h: 0.5, colour: '#c4926c' },
      { kind: 'shutter', d: 2.2, w: 1.0, h: 1.75, colour: '#9a9a9c', frame: '#e6dccb' },
      { kind: 'sign', d: 2.2, w: 1.0, y: 1.8, h: 0.65, colour: '#d9822b', ink: '#5a2a16', text: 'PANIFICIO' },
      { kind: 'number', d: 1.75, y: 2.2, text: '20' },
      { kind: 'pipe', d: 4.25, y: 2.2, colour: '#2c2c30' },
      { kind: 'lamp', d: 0.6, y: 4.2 },
      { kind: 'zone', from: 4.4, to: 5.8, y: 0, h: BUILDING_HEIGHT, colour: '#cfc8bc' },
      { kind: 'opening', d: 4.8, w: 0.85, h: 2.0, colour: '#4a4440', arch: true },
      { kind: 'window', d: 1.6, w: 1.1, y: 5.5, h: 1.6, shutters: GREEN },
    ],
  },
  {
    name: 'polleria', length: 8.5, wall: '#e6e3da', roof: '#7a4030',
    parts: [
      { kind: 'zone', from: 0, to: 8.5, y: 0, h: 3.9, colour: '#ded3c2' },
      { kind: 'lines', from: 0, to: 8.5, y: 0.9, h: 3.0, step: 0.38, colour: '#8a7868' },
      { kind: 'plinth', from: 0, to: 8.5, h: 0.6, colour: STONE },
      { kind: 'band', from: 0, to: 8.5, y: 3.85, h: 0.2, colour: '#efe9dc' },
      { kind: 'shutter', d: 1.4, w: 1.4, h: 2.35, colour: '#6f7378', frame: '#b9b6ae' },
      { kind: 'sign', d: 1.3, w: 1.7, y: 2.4, h: 0.55, colour: '#3f8068', ink: '#fff', text: 'POLLERIA' },
      { kind: 'pipe', d: 4.7, y: 2.5, colour: '#2c2c30' },
      { kind: 'lamp', d: 8.0, y: 4.4 },
      { kind: 'shutter', d: 5.8, w: 1.2, h: 2.35, colour: '#6f7378', frame: '#b9b6ae' },
      { kind: 'sign', d: 5.7, w: 1.5, y: 2.4, h: 0.55, colour: '#3f8068', ink: '#fff', text: 'SALUMERIA' },
      { kind: 'window', d: 1.5, w: 1.1, y: 5.6, h: 1.6, shutters: GREEN },
      { kind: 'window', d: 5.8, w: 1.1, y: 5.6, h: 1.6, shutters: GREEN },
    ],
  },
  {
    name: 'piazzetta', length: 12, wall: '#e3cfa2', roof: '#8a4b36', setback: true,
    parts: [
      { kind: 'plinth', from: 0, to: 12, h: 0.55, colour: '#cbbf9f' },
      { kind: 'band', from: 0, to: 12, y: 3.95, h: 0.14, colour: '#cdb98c' },
      { kind: 'door', d: 1.5, w: 0.9, h: 2.2, colour: '#55595c', frame: '#efe9dc' },
      { kind: 'barred', d: 1.5, w: 0.9, y: 2.5, h: 1.2 },
      { kind: 'glass', d: 4.3, w: 1.7, y: 0.6, h: 1.8, colour: '#e8f1e8', frame: '#efe9dc', top: '#2fb34a' },
      { kind: 'pots', from: 2.4, to: 6.6, colour: '#8fd62a' },
      { kind: 'number', d: 3.7, y: 2.45, text: '1' },
      { kind: 'number', d: 2.6, y: 2.45, text: '2' },
      { kind: 'flowers', d: 5.0, w: 1.1, y: 5.45 },
      { kind: 'pipe', d: 6.6, y: 0, colour: '#4a3a30' },
      { kind: 'glass', d: 7.6, w: 1.9, y: 0.7, h: 1.8, colour: '#3a2f2c', frame: '#efe9dc', figures: true },
      { kind: 'pipe', d: 9.6, y: 0, colour: '#3a3a3e' },
      { kind: 'sign', d: 10.1, w: 0.9, y: 2.7, h: 0.32, colour: '#f1efe8', ink: '#2a5a9a', text: '' },
      { kind: 'window', d: 2.0, w: 1.1, y: 5.6, h: 1.6, shutters: BROWN },
      { kind: 'window', d: 5.0, w: 1.1, y: 5.6, h: 1.6, shutters: BROWN },
      { kind: 'window', d: 8.2, w: 1.1, y: 5.6, h: 1.6, shutters: BROWN },
    ],
  },
  {
    name: 'civico32', length: 14, wall: '#e6dcc8', roof: '#7a4030',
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
