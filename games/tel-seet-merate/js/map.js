// Te'l seet - Merate: our own stylised map of the town, drawn by hand in SVG (320 x 220 units).
// It is SCHEMATIC AND NOT TO SCALE: only the rough directions are kept, and the centre is spread out so
// the four monuments that sit a few steps from each other do not cover one another. Nothing is traced
// from a map image or from map tiles.
// What it keeps (north is up):
// - piazza Prinetti and the Torre di Palazzo Prinetti in the centre; Villa Confalonieri (via Garibaldi),
//   the church of Sant'Ambrogio (vicolo Prepositurale) and the Collegio Manzoni a few streets around it;
// - the Osservatorio astronomico on the San Rocco hill (via E. Bianchi), north-east of the centre;
// - the Convento di Sabbioncello, outside the town, towards the Adda;
// - the Lago di Sartirana to the north; the Montevecchia hills to the west; the Adda valley to the east;
// - the Lecco-Milano railway with the Cernusco-Merate station to the west; the SS 342 Briantea across the town;
// - a few frazioni (Novate, Pagnano, Cassina Fra Martino, Sabbioncello): their places are only indicative.
(function () {
  'use strict';
  // Where each monument (by drawing name) and the final flag sit on the map, in SVG units.
  const SPOTS = {
    torre: [114, 146],
    convento: [258, 160],
    collegio: [100, 94],
    osservatorio: [232, 66],
    chiesa: [152, 88],
    villa: [194, 108],
    flag: [152, 132],
  };
  const W = 320;
  const H = 220;
  // A text label with a dark outline, so it stays readable over roads and the railway.
  const label = (x, y, key, cls, extra) => '<text x="' + x + '" y="' + y + '" class="' + (cls || 'lbl') + '" data-i18n="' + key + '"' + (extra || '') + '></text>';
  const plain = (x, y, text, cls, extra) => '<text x="' + x + '" y="' + y + '" class="' + (cls || 'lbl') + '"' + (extra || '') + '>' + text + '</text>';
  // A road: a wide soft glow under a thin bright line.
  const road = (d, main) => '<path class="glow' + (main ? ' main' : '') + '" d="' + d + '"/><path class="road' + (main ? ' main' : '') + '" d="' + d + '"/>';
  const GROUND = [
    '<svg class="ground" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">',
    '<rect width="' + W + '" height="' + H + '" rx="14" class="land"/>',
    // The Montevecchia hills to the west: shaded slopes with contour lines.
    '<path class="hill" d="M0 0h46c-10 30 6 60-4 96s8 80-6 124H0z"/>',
    '<path class="contour" d="M30 0c-8 34 4 64-4 100s6 76-4 120M16 0c-6 40 4 70-2 110s4 70-2 110"/>',
    // The San Rocco hill, under the observatory.
    '<ellipse class="hill" cx="234" cy="70" rx="40" ry="24"/>',
    '<ellipse class="contour" cx="234" cy="70" rx="30" ry="17"/><ellipse class="contour" cx="234" cy="70" rx="20" ry="11"/>',
    // The Adda to the east.
    '<path class="river-glow" d="M312 0c-14 40 4 70-6 110s10 70-2 110"/><path class="river" d="M312 0c-14 40 4 70-6 110s10 70-2 110"/>',
    // The Lago di Sartirana to the north.
    '<ellipse class="lake" cx="180" cy="30" rx="22" ry="10"/>',
    // The railway Lecco-Milano, with the Cernusco-Merate station.
    '<path class="rail" d="M40 0V220"/><path class="ties" d="M40 0V220"/>',
    '<rect class="station" x="34" y="144" width="12" height="9" rx="2"/>',
    // Roads: SS 342 Briantea across the town, the road north, via Como, the road to the observatory, the road to Sabbioncello.
    road('M0 154C50 150 100 138 152 132C200 126 250 186 320 198', true),
    road('M152 132C150 100 132 58 118 0'),
    road('M152 132C120 122 76 84 58 0'),
    road('M194 108C208 92 222 80 232 66'),
    road('M152 132C190 150 228 162 258 160C278 158 296 170 310 186'),
    // Piazza Prinetti: a small lit square in the middle.
    '<circle class="piazza" cx="152" cy="132" r="9"/>',
    // The SS 342 shield.
    '<rect class="shield" x="58" y="137" width="34" height="12" rx="3"/>', plain(75, 146, 'SS 342', 'shield-t'),
    // A compass in the top left corner.
    '<g class="compass" transform="translate(18 27)"><path d="M0-11L3 0L0 11L-3 0z"/><path class="n" d="M0-11L3 0H-3z"/>' + plain(0, -14, 'N', 'n-t') + '</g>',
    // Place names (Italian names stay as they are; generic words come from js/i18n.js).
    label(208, 34, 'mapLake', 'lbl water'),
    plain(226, 13, 'Cassina Fra Martino', 'lbl small'),
    plain(64, 22, 'Novate', 'lbl small'),
    plain(50, 70, 'Pagnano', 'lbl small'),
    plain(258, 200, 'Sabbioncello', 'lbl small', ' text-anchor="middle"'),
    label(48, 188, 'mapStation', 'lbl small'),
    label(14, 120, 'mapHills', 'lbl hills', ' transform="rotate(-90 14 120)" text-anchor="middle"'),
    label(298, 96, 'mapAdda', 'lbl water', ' transform="rotate(90 298 96)" text-anchor="middle"'),
    plain(168, 152, 'piazza Prinetti', 'lbl small piazza-t'),
    label(6, 213, 'mapNote', 'lbl note'),
    '</svg>',
  ].join('');
  window.MERATE_MAP = { SPOTS, W, H, GROUND };
})();
