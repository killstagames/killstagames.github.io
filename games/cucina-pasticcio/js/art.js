// Every drawing of Cucina Pasticcio, made for this game as small vector pictures (SVG) written by hand:
// no picture files, nothing downloaded, and the same look on every phone.
// All the text below is fixed (never typed by the player), so it is safe to turn into page elements.
window.CucinaArt = (function () {
  'use strict';
  const INK = '#3b2314';
  const NS = ' stroke="none"';

  // 64x64 pictures: ingredients, dishes and small symbols.
  const INGREDIENTS = {
    dough: '<ellipse cx="32" cy="38" rx="25" ry="17" fill="#f3d6a0"/><path d="M14 34q6-9 18-9" fill="none" stroke="#fff3d6" stroke-width="3"/><g fill="#fff"' + NS + '><circle cx="24" cy="44" r="1.8"/><circle cx="40" cy="40" r="1.8"/><circle cx="34" cy="48" r="1.8"/><circle cx="46" cy="34" r="1.8"/></g>',
    tomato: '<circle cx="32" cy="37" r="21" fill="#e5484d"/><path d="M19 30q3-7 9-8" fill="none" stroke="#ff9a9d" stroke-width="3"/><path d="M32 12v8" fill="none" stroke="#2e7d32" stroke-width="4"/><path d="M32 20l-10-5 6 8-9 3 13 2 13-2-9-3 6-8z" fill="#3fa34d"/>',
    cheese: '<path d="M6 42L46 16l12 14v22H6z" fill="#ffc93c"/><path d="M6 42L46 16l12 14z" fill="#ffe08a"/><g fill="#e6a700"><circle cx="20" cy="46" r="4"/><circle cx="40" cy="44" r="5"/><circle cx="44" cy="27" r="3"/><circle cx="52" cy="46" r="2.5"/></g>',
    bread: '<path d="M12 30q-7-16 20-16t20 16v22q0 4-4 4H16q-4 0-4-4z" fill="#d99a4e"/><path d="M18 31q-4-11 14-11t14 11v19H18z" fill="#fbe3b5"' + NS + '/><g fill="#eac98f"' + NS + '><circle cx="26" cy="32" r="2"/><circle cx="38" cy="40" r="2"/><circle cx="30" cy="44" r="1.5"/></g>',
    lettuce: '<path d="M32 58Q6 50 10 28q-4-10 8-12 2-10 14-8 12-2 14 8 12 2 8 12 4 22-22 30z" fill="#6cc04a"/><path d="M32 56V20M32 40L20 30M32 34l12-10M32 48l-10-6M32 46l11-7" fill="none" stroke="#3f8f2f" stroke-width="2"/>',
    milk: '<path d="M25 8h14v9l8 10v27q0 4-4 4H21q-4 0-4-4V27l8-10z" fill="#fff"/><rect x="24" y="4" width="16" height="7" rx="2" fill="#4a90e2"/><path d="M17 32h30v14H17z" fill="#8ec5ff"/><path d="M23 36h10" fill="none" stroke="#fff" stroke-width="3"/>',
    banana: '<path d="M11 14q-5 36 35 38 9 0 11-6-28 1-37-30-4-5-9-2z" fill="#ffd93b"/><path d="M19 28q8 18 27 20" fill="none" stroke="#e6b800" stroke-width="2"/><path d="M11 14l2-6 6 3z" fill="#7a4a22"/><path d="M57 46l3 2-3 3z" fill="#7a4a22"/>',
    strawberry: '<path d="M32 58Q8 42 12 26q3-10 20-8 17-2 20 8 4 16-20 32z" fill="#e5484d"/><g fill="#ffe08a"' + NS + '><ellipse cx="24" cy="30" rx="1.6" ry="2.3"/><ellipse cx="34" cy="28" rx="1.6" ry="2.3"/><ellipse cx="43" cy="32" rx="1.6" ry="2.3"/><ellipse cx="28" cy="40" rx="1.6" ry="2.3"/><ellipse cx="38" cy="40" rx="1.6" ry="2.3"/><ellipse cx="33" cy="49" rx="1.6" ry="2.3"/></g><path d="M32 20l-13-4 5-8 8 4 8-4 5 8z" fill="#3fa34d"/>',
    meat: '<path d="M8 36q0-20 24-20t24 16q0 18-24 20T8 36z" fill="#fff0e6"/><path d="M14 36q0-14 18-14t18 11q0 13-18 14T14 36z" fill="#d9534f"/><circle cx="24" cy="34" r="5" fill="#fff0e6"/><path d="M34 30q6 2 8 8M30 42q5 1 9-1" fill="none" stroke="#f4a6a0" stroke-width="2"/>',
    egg: '<path d="M32 8q19 2 19 28 0 20-19 20T13 36Q13 10 32 8z" fill="#fff4e0"/><path d="M22 26q2-9 8-11" fill="none" stroke="#fff" stroke-width="3.5"/>',
    mushroom: '<path d="M24 36h16l3 16q0 6-11 6t-11-6z" fill="#fbe9d0"/><path d="M6 36Q6 10 32 10t26 26q0 4-4 4H10q-4 0-4-4z" fill="#e5484d"/><g fill="#fff"' + NS + '><circle cx="22" cy="24" r="5"/><circle cx="40" cy="20" r="4"/><circle cx="47" cy="32" r="3.5"/><circle cx="14" cy="34" r="2.5"/></g>',
    chocolate: '<rect x="14" y="6" width="36" height="52" rx="4" fill="#6b3f2a"/><path d="M26 8v26M38 8v26M16 20h32" fill="none" stroke="#8a5a3c" stroke-width="2"/><path d="M14 34h36v20q0 4-4 4H18q-4 0-4-4z" fill="#e5484d"/><path d="M14 34l6-4 6 4 6-4 6 4 6-4 6 4z" fill="#d9dde3"/>',
    carrot: '<path d="M40 22q-2-12 4-16 2 6 0 12 6-8 14-8-2 10-12 14 8-2 12 2-8 4-16 0z" fill="#3fa34d"/><path d="M40 20q8 6 2 14L18 58q-8 4-10-4l20-32q6-6 12-2z" fill="#ff8a1f"/><path d="M24 34l5 4M18 44l5 4M30 28l4 3" fill="none" stroke="#c9600a" stroke-width="2"/>',
    sock: '<path d="M22 6h20v28l12 12q5 8-3 13t-14-3L22 38z" fill="#4a90e2"/><path d="M22 6h20v9H22z" fill="#fff"/><path d="M22 22h20M22 29h20" fill="none" stroke="#fff" stroke-width="3"/><path d="M45 54q3-8 11-5" fill="none" stroke="#fff" stroke-width="3"/>',
    soap: '<rect x="8" y="28" width="40" height="27" rx="9" fill="#ff8fc7"/><path d="M16 36h14" fill="none" stroke="#ffd0e8" stroke-width="3"/><g fill="#e6f6ff"><circle cx="46" cy="18" r="8"/><circle cx="56" cy="31" r="5"/><circle cx="33" cy="14" r="4"/></g>',
    shoe: '<path d="M6 46V30q8 2 10-6l12-4q4 12 14 14 16 2 16 12 0 6-6 6H10q-4 0-4-6z" fill="#8e6bd6"/><path d="M6 46h52q0 6-6 6H10q-4 0-4-6z" fill="#fff"/><path d="M24 26l5 4M28 22l5 5" fill="none" stroke="#fff" stroke-width="2.5"/>',
  };

  const DISHES = {
    pizza: '<circle cx="32" cy="32" r="27" fill="#e0a458"/><circle cx="32" cy="32" r="21" fill="#ffd166" stroke="#d9534f" stroke-width="3"/><g fill="#d9534f"><circle cx="24" cy="24" r="4.5"/><circle cx="42" cy="27" r="4.5"/><circle cx="35" cy="42" r="4.5"/><circle cx="21" cy="38" r="3.5"/></g><g fill="#3fa34d"' + NS + '><ellipse cx="33" cy="31" rx="3.5" ry="2" transform="rotate(-30 33 31)"/><ellipse cx="27" cy="46" rx="3" ry="1.8" transform="rotate(20 27 46)"/></g>',
    sandwich: '<path d="M6 46L32 8l26 38z" fill="#fbe3b5"/><path d="M13 43L32 15l19 28" fill="none" stroke="#d99a4e" stroke-width="3"/><path d="M4 46h56v5H4z" fill="#6cc04a"/><path d="M6 51h52v4H6z" fill="#ffc93c"/><path d="M6 55h52v1q0 4-4 4H10q-4 0-4-4z" fill="#d99a4e"/>',
    smoothie: '<path d="M38 22L45 3h8" fill="none" stroke="' + INK + '" stroke-width="7"/><path d="M38 22L45 3h8" fill="none" stroke="#4a90e2" stroke-width="3.5"/><path d="M18 18h28l-4 38q0 4-4 4H26q-4 0-4-4z" fill="#ff9ec4"/><path d="M18 18h28l-1 8H19z" fill="#ffd0e3"/><circle cx="19" cy="15" r="7" fill="#e5484d"/><path d="M19 9l-4-3M19 9l4-3" fill="none" stroke="#3fa34d" stroke-width="3"/>',
    burger: '<path d="M8 28Q8 8 32 8t24 20z" fill="#e0a458"/><g fill="#fff3d6"' + NS + '><ellipse cx="24" cy="17" rx="2.2" ry="1.3"/><ellipse cx="34" cy="14" rx="2.2" ry="1.3"/><ellipse cx="43" cy="20" rx="2.2" ry="1.3"/></g><path d="M5 28q4 8 9 2t9 0 9 0 9 0 9 0 9-2v8H5z" fill="#6cc04a"/><rect x="7" y="36" width="50" height="10" rx="5" fill="#7a4a22"/><path d="M9 36h46l-10 8-6-6z" fill="#ffc93c"/><path d="M8 47h48v5q0 6-6 6H14q-6 0-6-6z" fill="#e0a458"/>',
    omelette: '<ellipse cx="32" cy="40" rx="28" ry="16" fill="#fff"/><ellipse cx="32" cy="40" rx="21" ry="10" fill="#e9eef3"' + NS + '/><path d="M12 38Q14 20 34 20t18 18q-20 9-40 0z" fill="#ffd93b"/><g fill="#e6a700"' + NS + '><circle cx="26" cy="29" r="2.5"/><circle cx="38" cy="27" r="2"/><circle cx="43" cy="34" r="2.5"/></g><path d="M19 35q4-3 8 0" fill="none" stroke="#fff3b0" stroke-width="3"/>',
    cake: '<path d="M8 30h48v24q0 4-4 4H12q-4 0-4-4z" fill="#f6d7a4"/><path d="M8 42h48v6H8z" fill="#ff9ec4"/><path d="M8 30q0-8 8-8h32q8 0 8 8 0 6-5 6t-5-4q0 6-6 6t-6-5q0 5-6 5t-6-6q0 4-5 4t-7-6z" fill="#6b3f2a"/><circle cx="32" cy="15" r="7" fill="#e5484d"/><path d="M32 9l-4-3M32 9l4-3" fill="none" stroke="#3fa34d" stroke-width="3"/>',
    salad: '<path d="M10 30q4-12 12-8 4-10 12-6 8-6 12 4 10-2 8 10z" fill="#6cc04a"/><circle cx="24" cy="26" r="5" fill="#e5484d"/><circle cx="43" cy="25" r="4.5" fill="#e5484d"/><path d="M30 28l8-12 4 2-6 12z" fill="#ff8a1f"/><path d="M4 30h56q0 28-28 28T4 30z" fill="#4a90e2"/><path d="M12 38q4 10 12 13" fill="none" stroke="#8ec5ff" stroke-width="3"/>',
    taco: '<path d="M8 40q2-12 8-10 2-8 9-5 4-8 10-3 6-5 10 2 8-2 8 6 5 1 4 10z" fill="#6cc04a"/><circle cx="22" cy="31" r="4" fill="#e5484d"/><circle cx="41" cy="30" r="4" fill="#e5484d"/><rect x="28" y="27" width="8" height="7" rx="2" fill="#7a4a22"/><path d="M4 50q0-18 28-18t28 18q0 4-4 4H8q-4 0-4-4z" fill="#ffc93c"/><path d="M14 46q6-8 18-8" fill="none" stroke="#ffe08a" stroke-width="3"/>',
    icecream: '<path d="M20 34h24L32 62z" fill="#e0a458"/><path d="M25 40l12 8M39 40l-12 8M29 50l6 4" fill="none" stroke="#b8763a" stroke-width="1.8"/><circle cx="22" cy="28" r="10" fill="#ff9ec4"/><circle cx="42" cy="28" r="10" fill="#ffe08a"/><circle cx="32" cy="16" r="11" fill="#6b3f2a"/><path d="M26 12q3-4 7-4" fill="none" stroke="#8a5a3c" stroke-width="3"/>',
    soup: '<path d="M22 16q-4-4 0-9M32 16q-4-4 0-9M42 16q-4-4 0-9" fill="none" stroke="#b9c2cc" stroke-width="3"/><path d="M4 28h56q0 30-28 30T4 28z" fill="#e5484d"/><ellipse cx="32" cy="28" rx="28" ry="8" fill="#ff8a1f"/><g' + NS + '><circle cx="22" cy="27" r="3" fill="#6cc04a"/><circle cx="37" cy="30" r="3" fill="#ffd93b"/><circle cx="45" cy="26" r="2.5" fill="#6cc04a"/><rect x="27" y="24" width="5" height="4" rx="1" fill="#fbe9d0"/></g><path d="M12 40q4 10 12 13" fill="none" stroke="#ff9a9d" stroke-width="3"/>',
  };

  const STAR = 'M32 6l8 17 18 2-13 13 3 19-16-9-16 9 3-19L6 25l18-2z';
  const HEART = 'M32 56Q4 36 8 20q4-12 16-8 6 2 8 8 2-6 8-8 12-4 16 8 4 16-24 36z';
  const SYMBOLS = {
    star: '<path d="' + STAR + '" fill="#ffc93c"/><path d="M22 27l6-1 3-7" fill="none" stroke="#fff3b0" stroke-width="3"/>',
    starOff: '<path d="' + STAR + '" fill="#e6d9c3" stroke="#b9a58c"/>',
    heart: '<path d="' + HEART + '" fill="#e5484d"/><path d="M15 22q2-6 8-6" fill="none" stroke="#ff9a9d" stroke-width="3"/>',
    heartOff: '<path d="' + HEART + '" fill="#5a4334" stroke="#2a1a10"/>',
    lock: '<path d="M22 30V20q0-10 10-10t10 10v10" fill="none" stroke-width="5"/><rect x="14" y="28" width="36" height="28" rx="6" fill="#c9b79c"/><circle cx="32" cy="42" r="4" fill="' + INK + '"' + NS + '/>',
    hat: '<path d="M16 40Q4 38 6 26t14-10q4-10 12-10t12 10q12-2 14 10T48 40v14H16z" fill="#fff"/><path d="M16 46h32" fill="none"/><path d="M26 30v8M38 30v8" fill="none" stroke="#d9dde3" stroke-width="2.5"/>',
    clock: '<circle cx="32" cy="32" r="24" fill="#fff"/><path d="M32 18v14l9 6" fill="none" stroke-width="4"/>',
  };

  // ---- customers: 100x100 busts built from a few parts, each with four faces ----------------
  const CUSTOMERS = {
    frog: { c: '#6cc04a', c2: '#c8f0a8', eyes: 'bumps' },
    pig: { c: '#ffb3c7', c2: '#ffd9e4', ears: 'pointy', nose: 'snout' },
    octo: { c: '#b388eb', c2: '#dcc8fa', extra: 'arms' },
    dino: { c: '#3fb8a0', c2: '#c5f2e6', top: 'spikes' },
    penguin: { c: '#34435e', c2: '#ffffff', face: true, nose: 'beak' },
    unicorn: { c: '#f4ecff', c2: '#ffffff', ears: 'pointy', top: 'horn' },
    robot: { c: '#c3ccd6', c2: '#8fa1b3', shape: 'square', top: 'antenna', extra: 'bolts' },
    alien: { c: '#b6f24a', c2: '#e6ffb8', top: 'antenna2', eyeR: 11 },
    bear: { c: '#b07a4a', c2: '#f0d2ad', ears: 'round', nose: 'muzzle' },
    fox: { c: '#ff8a3c', c2: '#fff3e0', ears: 'pointy', nose: 'muzzle' },
    monkey: { c: '#8a5a3c', c2: '#f3cfa0', ears: 'side', nose: 'muzzle' },
    chick: { c: '#ffd93b', c2: '#fff3b0', top: 'crest', nose: 'beak' },
  };

  const dot = (x, y, r, fill, extra) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '"' + (extra || '') + '/>';

  function customerParts(k) {
    const p = [];
    // Behind the body: ears and whatever grows on the head.
    if (k.ears === 'round') p.push(dot(22, 26, 12, k.c), dot(22, 26, 6, k.c2, NS), dot(78, 26, 12, k.c), dot(78, 26, 6, k.c2, NS));
    if (k.ears === 'pointy') p.push('<path d="M16 46L20 8l24 16z" fill="' + k.c + '"/><path d="M84 46L80 8 56 24z" fill="' + k.c + '"/>');
    if (k.ears === 'side') p.push(dot(12, 52, 11, k.c), dot(12, 52, 6, k.c2, NS), dot(88, 52, 11, k.c), dot(88, 52, 6, k.c2, NS));
    if (k.top === 'horn') p.push('<path d="M43 26L50 1l7 25z" fill="#ffc93c"/><path d="M72 24q18 6 14 34-8-8-8-18z" fill="#ff9ec4"/>');
    if (k.top === 'antenna') p.push('<path d="M50 24V9" fill="none"/>' + dot(50, 7, 5, '#e5484d'));
    if (k.top === 'antenna2') p.push('<path d="M38 26Q34 12 26 9M62 26q4-14 12-17" fill="none"/>' + dot(25, 8, 4.5, k.c) + dot(75, 8, 4.5, k.c));
    if (k.top === 'spikes') p.push('<path d="M30 30l6-16 8 12 6-18 6 18 8-12 6 16z" fill="#2a8f7b"/>');
    if (k.top === 'crest') p.push('<path d="M40 24q-4-12 6-12 0-8 8-4 8-2 6 8 4 2 0 8z" fill="#ff8a1f"/>');
    if (k.extra === 'arms') p.push('<path d="M16 86Q0 80 6 62M84 86q16-6 10-24" fill="none" stroke-width="14"/><path d="M16 86Q0 80 6 62M84 86q16-6 10-24" fill="none" stroke="' + k.c + '" stroke-width="8"/>');
    if (k.eyes === 'bumps') p.push(dot(32, 26, 14, k.c), dot(68, 26, 14, k.c));

    p.push(k.shape === 'square'
      ? '<rect x="14" y="22" width="72" height="92" rx="14" fill="' + k.c + '"/>'
      : '<path d="M12 112V60Q12 20 50 20t38 40v52z" fill="' + k.c + '"/>');
    if (k.face) p.push('<ellipse cx="50" cy="56" rx="29" ry="27" fill="' + k.c2 + '"' + NS + '/>');
    p.push('<ellipse cx="50" cy="102" rx="24" ry="18" fill="' + k.c2 + '"' + NS + '/>');
    if (k.extra === 'bolts') p.push(dot(21, 72, 3.5, '#6b7c8d') + dot(79, 72, 3.5, '#6b7c8d'));
    if (k.extra === 'arms') p.push(dot(26, 38, 3.5, k.c2, NS) + dot(72, 34, 4.5, k.c2, NS) + dot(78, 46, 2.5, k.c2, NS));

    let mouthDrop = 0;
    if (k.nose === 'snout') { p.push('<ellipse cx="50" cy="63" rx="11" ry="8" fill="#ff8fab"/>' + dot(46, 63, 2, INK, NS) + dot(54, 63, 2, INK, NS)); mouthDrop = 10; }
    if (k.nose === 'muzzle') { p.push('<ellipse cx="50" cy="68" rx="17" ry="13" fill="' + k.c2 + '"/><ellipse cx="50" cy="60" rx="5" ry="3.5" fill="' + INK + '"' + NS + '/>'); mouthDrop = 4; }
    if (k.nose === 'beak') { p.push('<path d="M41 58h18l-9 11z" fill="#ff8a1f"/>'); mouthDrop = 10; }

    const bumps = k.eyes === 'bumps';
    const ey = bumps ? 25 : 48;
    const r = k.eyeR || 8.5;
    const xs = bumps ? [32, 68] : [36, 64];
    p.push('<g class="e-open">' + xs.map((x) => dot(x, ey, r, '#fff') + dot(x, ey + 1, r * 0.5, INK, NS) + dot(x - 1.5, ey - 1, r * 0.18, '#fff', NS)).join('') + '</g>');
    p.push('<path class="e-yum" d="' + xs.map((x) => 'M' + (x - 7) + ' ' + (ey + 2) + 'q7-9 14 0').join('') + '" fill="none" stroke-width="3.5"/>');
    p.push('<path class="f f-angry" d="M' + (xs[0] - 10) + ' ' + (ey - r - 6) + 'l17 6M' + (xs[1] + 10) + ' ' + (ey - r - 6) + 'l-17 6" fill="none" stroke-width="4"/>');
    p.push(dot(23, 64, 5, '#ff6f91', NS + ' opacity=".55"') + dot(77, 64, 5, '#ff6f91', NS + ' opacity=".55"'));
    p.push('<g transform="translate(0 ' + mouthDrop + ')">'
      + '<path class="f f-happy" d="M41 66q9 9 18 0" fill="none" stroke-width="3.2"/>'
      + '<path class="f f-neutral" d="M43 70h14" fill="none" stroke-width="3.2"/>'
      + '<path class="f f-angry" d="M41 73q9-9 18 0" fill="none" stroke-width="3.2"/>'
      + '<g class="f f-yum"><path d="M39 64h22q0 13-11 13T39 64z" fill="#8a1f2b"/><path d="M44 73q6-4 12 0-6 5-12 0z" fill="#ff8fab"' + NS + '/></g>'
      + '</g>');
    return p.join('');
  }

  const wrap = (inner, box, width, className) => '<svg class="' + className + '" viewBox="0 0 ' + box + ' ' + box + '" aria-hidden="true" focusable="false">'
    + '<g stroke="' + INK + '" stroke-width="' + width + '" stroke-linejoin="round" stroke-linecap="round">' + inner + '</g></svg>';

  const cache = {};
  function html(kind, id) {
    const key = kind + ':' + id;
    if (cache[key]) return cache[key];
    let out = '';
    if (kind === 'ingredient' && INGREDIENTS[id]) out = wrap(INGREDIENTS[id], 64, 2.6, 'pic');
    else if (kind === 'dish' && DISHES[id]) out = wrap(DISHES[id], 64, 2.6, 'pic');
    else if (kind === 'symbol' && SYMBOLS[id]) out = wrap(SYMBOLS[id], 64, 3, 'pic');
    else if (kind === 'customer' && CUSTOMERS[id]) out = wrap(customerParts(CUSTOMERS[id]), 100, 3, 'cust');
    cache[key] = out;
    return out;
  }

  // A ready page element with the drawing inside: a <span class="art ..."> holding the picture.
  function node(kind, id, className) {
    const span = document.createElement('span');
    span.className = 'art' + (className ? ' ' + className : '');
    span.innerHTML = html(kind, id);
    return span;
  }

  return { html, node };
})();
