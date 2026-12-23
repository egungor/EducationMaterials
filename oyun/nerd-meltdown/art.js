/* Nerd Meltdown: every picture in the game. Flat cut-paper shapes, light from the upper left, no outlines. */
(function (root) {
'use strict';
const TAU = Math.PI * 2, cache = new Map();
const INK = '#1d1226', PAPER = '#fff4e2', HOT = '#ff5146', MINT = '#7be0c3', SUN = '#ffc24b';
const rnd = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
const P = d => { let p = cache.get(d); if (!p) cache.set(d, p = new Path2D(d)); return p; };
function fill(c, col, d) { c.fillStyle = col; c.fill(typeof d === 'string' ? P(d) : d); }
function line(c, col, w, d, cap) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap || 'round'; c.lineJoin = 'round'; c.stroke(P(d)); }
function rr(c, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function box(c, col, x, y, w, h, r) { c.fillStyle = col; if (r) { rr(c, x, y, w, h, r); c.fill(); } else c.fillRect(x, y, w, h); }
function dot(c, col, x, y, r, ry) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, ry === undefined ? r : ry, 0, 0, TAU); c.fill(); }
function shade(hex, k) { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k))); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); }
function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; }

// ================= Heads =================
// Drawn in a 200 unit square around (0,0); the physical ball has radius 100.
const WHO = {
  tim:    { name: 'Tangent Tim', job: 'Maths', skin: '#f6bd96', dark: '#d98a68', hair: '#2b2a52', tint: '#ff9fae', power: 'Flies dead straight', how: 'Tap in the air: gravity stops applying and he follows the tangent.' },
  zoe:    { name: 'Ctrl+Zoe', job: 'Code', skin: '#a9643f', dark: '#824428', hair: '#3a1a33', tint: '#6fe3bd', power: 'Undoes her crash', how: 'Tap after she hits: she rewinds and hits again. The damage stays.' },
  astrid: { name: 'Acid Astrid', job: 'Chemistry', skin: '#ffd2b5', dark: '#eb9f84', hair: '#f0692b', tint: '#c3ec4a', power: 'Melts what she touches', how: 'Tap in the air: she eats through cardboard, wood and glass.' },
  omar:   { name: 'Ohm Omar', job: 'Electronics', skin: '#d9995f', dark: '#b06f3f', hair: '#33262b', tint: '#8fdcff', power: 'Shorts the circuit', how: 'Tap near metal: the arc jumps between metal and machines that nearly touch.' },
  graham: { name: 'Kilo Graham', job: 'Physics', skin: '#f3a48c', dark: '#cf7161', hair: '#e9c46a', tint: '#6f8fe0', power: 'Weighs a ton', how: 'Tap above a target: he drops like an anvil.' },
  noor:   { name: 'Nova Noor', job: 'Astronomy', skin: '#c98a5e', dark: '#9f5f41', hair: '#221a45', tint: '#c79bff', power: 'Opens a black hole', how: 'Tap in the air: she stops and everything loose falls towards her.' }
};
function clipShade(c, face, col, d) { c.save(); c.clip(P(face)); fill(c, col, d); c.restore(); }
// an eye with a slanted lid; o = {look:[x,y], blink, mood}
function eye(c, x, y, r, tilt, o, white, iris) {
  if (o.mood === 'dizzy') { c.save(); c.translate(x, y); c.rotate((o.t || 0) * 5 * (tilt > 0 ? 1 : -1)); c.strokeStyle = INK; c.lineWidth = r * .24; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * .5, q = r * .85 * i / 26; i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(0, 0); } c.stroke(); c.restore(); return; }
  c.save(); c.beginPath(); c.ellipse(x, y, r, r * 1.04, 0, 0, TAU); c.clip(); c.fillStyle = white || '#fffaf0'; c.fillRect(x - r, y - r * 1.1, r * 2, r * 2.2);
  const k = o.mood === 'fly' ? .42 : .36; dot(c, iris || INK, x + o.look[0] * r * .42, y + r * .12 + o.look[1] * r * .36, r * k); dot(c, '#fff', x + o.look[0] * r * .42 - r * .13, y + o.look[1] * r * .36 - r * .04, r * .12);
  const lid = o.blink ? 1.2 : o.mood === 'fly' ? -.55 : -.12; c.fillStyle = o.lid; c.beginPath(); c.moveTo(x - r * 1.2, y - r * 1.4); c.lineTo(x + r * 1.2, y - r * 1.4); c.lineTo(x + r * 1.2, y + r * (lid + (tilt > 0 ? -.42 : .42))); c.lineTo(x - r * 1.2, y + r * (lid + (tilt > 0 ? .42 : -.42))); c.closePath(); c.fill(); c.restore();
}
function mouth(c, x, y, w, o, kind) { // gritted teeth at rest, a full shout in flight
  if (o.mood === 'fly') { const h = w * .82; fill(c, '#5b1326', `M${x - w * .5} ${y - 6}Q${x} ${y - 22} ${x + w * .5} ${y - 6}Q${x + w * .56} ${y + h} ${x} ${y + h}Q${x - w * .56} ${y + h} ${x - w * .5} ${y - 6}Z`); fill(c, HOT, `M${x - w * .32} ${y + h * .78}Q${x} ${y + h * .36} ${x + w * .32} ${y + h * .78}Q${x} ${y + h * 1.06} ${x - w * .32} ${y + h * .78}Z`); fill(c, '#fffaf0', `M${x - w * .42} ${y - 7}Q${x} ${y - 19} ${x + w * .42} ${y - 7}L${x + w * .38} ${y + 7}Q${x} ${y - 3} ${x - w * .38} ${y + 7}Z`); if (kind === 'braces') line(c, '#8fa3b5', 4, `M${x - w * .38} ${y + 1}Q${x} ${y - 10} ${x + w * .38} ${y + 1}`); return; }
  if (o.mood === 'dizzy') { line(c, '#5b1326', 8, `M${x - w * .4} ${y + 10}q${w * .1} -14 ${w * .2} 0t${w * .2} 0t${w * .2} 0t${w * .2} 0`); return; }
  const h = 24; fill(c, '#5b1326', `M${x - w * .56} ${y + h * .7}Q${x - w * .5} ${y - h * .5} ${x} ${y - h * .4}Q${x + w * .5} ${y - h * .5} ${x + w * .56} ${y + h * .7}Q${x} ${y + h * .75} ${x - w * .56} ${y + h * .7}Z`);
  fill(c, '#fffaf0', `M${x - w * .47} ${y + h * .5}Q${x - w * .42} ${y - h * .28} ${x} ${y - h * .2}Q${x + w * .42} ${y - h * .28} ${x + w * .47} ${y + h * .5}Q${x} ${y + h * .55} ${x - w * .47} ${y + h * .5}Z`);
  for (let i = -2; i <= 2; i++) line(c, '#c9b9b4', 2.5, `M${x + i * w * .16} ${y - h * .2}L${x + i * w * .17} ${y + h * .5}`, 'butt'); if (kind === 'braces') { line(c, '#7f93a6', 4, `M${x - w * .42} ${y + 5}Q${x} ${y + 1} ${x + w * .42} ${y + 5}`); for (let i = -2; i <= 2; i++) box(c, '#a9bccd', x + i * w * .165 + w * .08 - 4 - (i === 2 ? w * .165 : 0), y - 1, 8, 9, 2); }
}
function brows(c, col, x, y, w, t, o) { const k = o.mood === 'dizzy' ? -.35 : o.mood === 'fly' ? 1.25 : 1, d = 17 * k; for (const s of [-1, 1]) fill(c, col, `M${s * (x - w * .55)} ${y + d + t * .5}L${s * (x - w * .5)} ${y + d - t * .6}L${s * (x + w * .55)} ${y - d - t * .3}Q${s * (x + w * .72)} ${y - d + t * .2} ${s * (x + w * .5)} ${y - d + t * .5}Z`); }
function shine(c, x, y, r) { c.save(); c.beginPath(); c.ellipse(x, y, r, r, 0, 0, TAU); c.clip(); c.globalAlpha = .28; fill(c, '#ffffff', `M${x - r} ${y - r * .1}L${x + r * .1} ${y - r}L${x + r * .55} ${y - r}L${x - r} ${y + r * .55}Z`); c.restore(); }

const FACES = {
  tim(c, o, S) {
    const face = 'M-70 -52Q-74 20 -52 58Q-28 104 6 102Q40 100 60 56Q78 16 70 -52Q0 -84 -70 -52Z';
    fill(c, S.dark, 'M-66 -14Q-92 -22 -90 6Q-88 30 -62 28Z'); fill(c, S.skin, 'M64 -14Q92 -22 90 6Q88 30 60 28Z');
    fill(c, S.skin, face); clipShade(c, face, S.dark, 'M34 -90Q58 10 16 110L120 110L120 -90Z');
    // severe side parting, with a set square stuck in it
    c.save(); c.globalAlpha = .92; fill(c, '#f3d54a', 'M12 -78L30 -146L82 -66Z'); fill(c, '#d9b32e', 'M36 -84L39 -114L60 -78Z'); c.restore(); line(c, '#8a6a12', 3, 'M24 -122L31 -118M20 -108L26 -105M17 -95L24 -92', 'butt');
    fill(c, S.hair, 'M-84 -22Q-98 -98 -30 -104Q-8 -118 30 -104Q96 -94 82 -18Q74 -40 66 -52Q30 -44 -22 -74Q-40 -48 -68 -50Q-78 -40 -84 -22Z'); fill(c, shade(S.hair, .2), 'M-78 -58Q-66 -96 -26 -94Q-28 -80 -44 -70Q-62 -62 -78 -58Z');
    eye(c, -31, -8, 23, -1, o, 0); eye(c, 31, -8, 23, 1, o, 0);
    c.strokeStyle = '#17131f'; c.lineWidth = 9; c.lineJoin = 'round'; rr(c, -60, -34, 54, 50, 9); c.stroke(); rr(c, 6, -34, 54, 50, 9); c.stroke(); line(c, '#17131f', 8, 'M-6 -14L6 -14'); box(c, '#f4eee2', -7, -21, 14, 13, 3); // tape on the bridge
    shine(c, -33, -9, 21); shine(c, 33, -9, 21); brows(c, S.hair, 33, -45, 44, 13, o);
    fill(c, S.dark, 'M-6 12Q-14 34 0 36Q14 36 10 24Z'); mouth(c, 0, 56, 62, o, 'braces');
    c.save(); c.translate(82, -26); c.rotate(.5); box(c, '#ef7b45', -7, -44, 13, 62, 2); fill(c, '#f3d3a4', 'M-7 -44L6 -44L-.5 -60Z'); fill(c, INK, 'M-3 -53L2 -53L-.5 -60Z'); box(c, '#f7a6a0', -7, 14, 13, 11, 3); c.restore();
  },
  zoe(c, o, S) {
    const face = 'M-74 -30Q-82 36 -46 72Q-20 96 4 96Q32 96 54 70Q84 34 74 -30Q40 -76 0 -76Q-44 -76 -74 -30Z';
    for (const [x, y, r] of [[-62, -92, 42], [64, -92, 42]]) { dot(c, S.hair, x, y, r); dot(c, shade(S.hair, .16), x - 8, y - 9, r * .62); dot(c, S.hair, x + 2, y + 1, r * .5); } box(c, '#6fe3bd', -52, -72, 24, 12, 5); box(c, '#6fe3bd', 30, -72, 24, 12, 5);
    fill(c, S.hair, 'M-88 0Q-100 -92 0 -98Q100 -92 88 0Z'); fill(c, S.skin, face); clipShade(c, face, S.dark, 'M40 -90Q62 20 14 110L120 110L120 -90Z');
    fill(c, S.hair, 'M-82 -8Q-84 -84 0 -90Q84 -84 82 -8Q66 -34 44 -52Q20 -42 0 -62Q-18 -42 -44 -50Q-66 -34 -82 -8Z'); fill(c, shade(S.hair, .16), 'M-70 -42Q-54 -80 -8 -82Q-30 -66 -44 -50Q-60 -44 -70 -42Z');
    eye(c, -33, -2, 25, -1, o); eye(c, 33, -2, 25, 1, o);
    c.lineWidth = 7; c.strokeStyle = '#ffd25e'; for (const x of [-33, 33]) { c.beginPath(); c.arc(x, -2, 30, 0, TAU); c.stroke(); } line(c, '#ffd25e', 7, 'M-6 -8Q0 -13 6 -8');
    c.save(); c.globalAlpha = .75; for (const x of [-33, 33]) { box(c, '#6fe3bd', x - 18, 10, 14, 3.4); box(c, '#6fe3bd', x - 18, 16, 24, 3.4); } c.restore();
    brows(c, '#241020', 33, -42, 44, 12, o); fill(c, S.dark, 'M-8 20Q-14 36 0 37Q14 36 8 20Z'); mouth(c, 0, 57, 56, o);
    // headphones
    line(c, '#f4eee2', 13, 'M-86 -6Q-92 -102 0 -108Q92 -102 86 -6'); line(c, HOT, 5, 'M-60 -80Q-34 -104 0 -105Q34 -104 60 -80'); box(c, '#f4eee2', -106, -22, 30, 56, 13); box(c, '#d5cbc0', 76, -22, 30, 56, 13); box(c, HOT, -104, -8, 11, 28, 5); box(c, shade(HOT, -.2), 94, -8, 11, 28, 5);
    line(c, '#d5cbc0', 5, 'M-92 32Q-88 66 -52 70'); dot(c, INK, -48, 70, 8);
  },
  astrid(c, o, S) {
    const face = 'M-68 -40Q-80 26 -48 68Q-22 98 2 98Q30 98 52 66Q80 26 68 -40Q0 -76 -68 -40Z';
    fill(c, shade(S.hair, -.22), 'M-86 14Q-122 -2 -108 -34Q-138 -50 -108 -78Q-120 -112 -80 -112Q-72 -150 -36 -128Q-14 -164 14 -130Q48 -156 60 -120Q100 -126 100 -88Q134 -72 108 -42Q126 -8 88 14Q0 -40 -86 14Z');
    fill(c, S.hair, 'M-82 4Q-108 -8 -96 -36Q-120 -54 -92 -76Q-100 -102 -66 -104Q-56 -136 -28 -116Q-8 -146 14 -118Q40 -138 52 -108Q84 -112 84 -82Q108 -70 88 -44Q104 -16 80 4Q0 -50 -82 4Z');
    fill(c, shade(S.hair, .28), 'M-84 -40Q-98 -58 -78 -72Q-84 -94 -58 -92Q-48 -116 -28 -102Q-46 -84 -48 -62Q-66 -58 -84 -40Z');
    fill(c, S.skin, face); clipShade(c, face, S.dark, 'M36 -90Q58 20 12 110L120 110L120 -90Z');
    for (const [x, y] of [[-46, 28], [-36, 36], [-52, 38], [42, 30], [50, 38], [36, 40]]) dot(c, '#d9764f', x, y, 3.6);
    // goggles
    box(c, '#4a3044', -84, -26, 168, 24, 6); for (const x of [-33, 33]) { dot(c, '#4a3044', x, -10, 37, 34); dot(c, '#d6f27a', x, -10, 29, 27); } box(c, '#4a3044', -8, -20, 16, 12, 3); const oo = Object.assign({}, o, { lid: '#8fb52c' }); eye(c, -33, -9, 23, -1, oo, '#eefcb4', '#34501a'); eye(c, 33, -9, 23, 1, oo, '#eefcb4', '#34501a'); shine(c, -33, -10, 28); shine(c, 33, -10, 28);
    brows(c, shade(S.hair, -.3), 34, -50, 42, 12, o); fill(c, S.dark, 'M-6 20Q-13 35 0 36Q13 35 8 22Z'); mouth(c, 0, 57, 58, o);
    c.save(); c.globalAlpha = .5; fill(c, '#5a3a3e', 'M44 48Q64 40 60 58Q56 74 42 68Q34 58 44 48Z'); fill(c, '#5a3a3e', 'M-58 52Q-46 48 -48 60Q-54 70 -62 62Z'); c.restore();
  },
  omar(c, o, S) {
    const face = 'M-74 -30Q-78 30 -50 70Q-26 98 2 98Q32 98 54 68Q80 30 74 -30Q58 -94 0 -96Q-58 -94 -74 -30Z';
    for (const s of [-1, 1]) fill(c, S.hair, `M${s * 62} -36L${s * 98} -86L${s * 90} -48L${s * 126} -62L${s * 100} -24L${s * 128} -14L${s * 98} 2L${s * 112} 26L${s * 78} 22L${s * 66} -10Z`);
    fill(c, S.dark, 'M-70 -10Q-90 -16 -88 8Q-86 28 -64 26Z'); fill(c, S.skin, 'M70 -10Q90 -16 88 8Q86 28 64 26Z');
    fill(c, S.skin, face); clipShade(c, face, S.dark, 'M42 -100Q64 20 14 110L120 110L120 -100Z'); fill(c, shade(S.skin, .35), 'M-48 -62Q-34 -84 -8 -84Q-20 -74 -30 -58Q-42 -52 -48 -62Z');
    line(c, S.hair, 5, 'M-8 -94Q-18 -118 -4 -128M6 -94Q10 -116 24 -118');
    // headband with a jeweller's loupe
    fill(c, '#48566b', 'M-76 -42Q0 -66 76 -42L75 -26Q0 -50 -75 -26Z'); eye(c, -32, -4, 23, -1, o); line(c, '#c8d3df', 6, 'M-55 -4A23 23 0 1 0 -9 -4A23 23 0 1 0 -55 -4'); line(c, '#c8d3df', 6, 'M-9 -8L2 -10');
    eye(c, 32, -4, 25, 1, o, '#dff5ff'); c.strokeStyle = '#29313f'; c.lineWidth = 14; c.beginPath(); c.arc(32, -4, 30, 0, TAU); c.stroke(); c.strokeStyle = '#8fdcff'; c.lineWidth = 4; c.beginPath(); c.arc(32, -4, 26, 0, TAU); c.stroke(); shine(c, 32, -4, 25); box(c, '#29313f', 26, -56, 13, 24, 3); dot(c, HOT, 62, -34, 6);
    brows(c, S.hair, 34, -46, 44, 16, o); fill(c, shade(S.dark, -.05), 'M-10 14Q-20 36 0 40Q20 36 12 14Z'); mouth(c, 0, 66, 54, o);
    fill(c, S.hair, 'M0 38Q-22 34 -40 50Q-56 62 -72 48Q-64 78 -34 70Q-12 66 0 54Q12 66 34 70Q64 78 72 48Q56 62 40 50Q22 34 0 38Z'); fill(c, shade(S.hair, .2), 'M-8 44Q-26 42 -40 56Q-26 62 -8 52Z');
  },
  graham(c, o, S) {
    const face = 'M-74 -58Q-80 -20 -86 30Q-90 80 -52 94Q0 106 52 94Q90 80 86 30Q80 -20 74 -58Q50 -88 0 -88Q-50 -88 -74 -58Z';
    // the hook and knob of a lab weight
    fill(c, '#b07d26', 'M-22 -84L-16 -106L16 -106L22 -84Z'); dot(c, '#d8a13c', 0, -120, 25, 19); dot(c, '#f2cf7d', -8, -126, 9, 6); 
    fill(c, S.dark, 'M-78 -14Q-102 -20 -100 6Q-98 28 -80 26Z'); fill(c, S.skin, 'M78 -14Q102 -20 100 6Q98 28 80 26Z');
    fill(c, S.skin, face); clipShade(c, face, S.dark, 'M44 -100Q70 20 24 120L130 120L130 -100Z');
    fill(c, S.hair, 'M-79 -34Q-88 -92 -44 -98L44 -98Q88 -92 79 -34L68 -58Q40 -70 0 -70Q-40 -70 -68 -58Z'); fill(c, shade(S.hair, .3), 'M-74 -58Q-72 -88 -40 -90L-10 -90Q-20 -76 -40 -70Q-60 -66 -74 -58Z');
    eye(c, -28, -10, 20, -1, o); eye(c, 28, -10, 20, 1, o); c.lineWidth = 5; c.strokeStyle = '#5c4552'; for (const x of [-28, 28]) { c.beginPath(); c.arc(x, -8, 23, 0, TAU); c.stroke(); } line(c, '#5c4552', 5, 'M-5 -10L5 -10');
    const k = o.mood === 'dizzy' ? -8 : 10; fill(c, '#b98532', `M-62 -48Q-30 ${-46 + k} 0 ${-38 + k}Q30 ${-46 + k} 62 -48Q66 -36 58 -30Q30 ${-28 + k} 0 ${-18 + k}Q-30 ${-28 + k} -58 -30Q-66 -36 -62 -48Z`);
    fill(c, S.dark, 'M-15 10Q-24 34 0 37Q24 34 15 10Q0 18 -15 10Z'); mouth(c, 0, 60, 88, o); if (o.mood !== 'fly' && o.mood !== 'dizzy') { fill(c, '#fffaf0', 'M-34 76L-29 50L-22 76Z'); fill(c, '#fffaf0', 'M34 76L29 50L22 76Z'); }
    fill(c, S.dark, 'M-14 90Q0 84 14 90Q0 96 -14 90Z');
  },
  noor(c, o, S) {
    const face = 'M-68 -44Q-76 24 -48 66Q-22 96 2 96Q28 96 50 64Q76 24 68 -44Q0 -78 -68 -44Z';
    fill(c, shade(S.hair, -.25), 'M-98 40Q-112 -104 0 -108Q112 -104 98 40Q100 76 72 80L-72 80Q-100 76 -98 40Z'); fill(c, S.hair, 'M-98 40Q-112 -104 0 -108Q60 -106 82 -66L-40 -40L-52 80L-72 80Q-100 76 -98 40Z');
    fill(c, '#c79bff', 'M-97 46Q-98 78 -72 81L-54 81L-56 50Q-78 56 -97 46Z'); fill(c, '#8f63d6', 'M97 46Q98 78 72 81L54 81L56 50Q78 56 97 46Z');
    fill(c, S.skin, face); clipShade(c, face, S.dark, 'M36 -90Q58 20 12 110L120 110L120 -90Z');
    eye(c, -33, -2, 24, -1, o); eye(c, 33, -2, 24, 1, o); for (const s of [-1, 1]) { line(c, '#ffd25e', 7, `M${s * 8} -8Q${s * 10} 26 ${s * 34} 26Q${s * 60} 24 ${s * 62} -20Q${s * 34} -30 ${s * 8} -8`); fill(c, '#ffd25e', `M${s * 52} -22L${s * 80} -38L${s * 63} -8Z`); } line(c, '#ffd25e', 7, 'M-8 -6Q0 -12 8 -6'); shine(c, -33, -2, 23); shine(c, 33, -2, 23);
    fill(c, S.hair, 'M-80 -14Q-90 -88 0 -92Q90 -88 80 -14L70 -34Q0 -46 -70 -34Z'); fill(c, shade(S.hair, .2), 'M-74 -36Q-72 -82 -14 -84Q-34 -66 -38 -39Q-60 -38 -74 -36Z'); brows(c, '#130d2a', 33, -36, 44, 11, o);
    fill(c, S.dark, 'M-6 20Q-13 35 0 36Q13 35 8 22Z'); mouth(c, 0, 56, 54, o);
    line(c, '#e9e2f4', 7, 'M-86 -52Q0 -90 86 -52'); dot(c, '#e9e2f4', 0, -76, 24); dot(c, '#7a1f2e', 0, -76, 17); dot(c, '#ff6a55', 0, -76, 12); dot(c, '#ffd0c0', -4, -80, 4);
    for (const [x, y, r] of [[-70, -22, 13], [74, 2, 10]]) star(c, SUN, x, y, r);
  }
};
function star(c, col, x, y, r) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
/* o: mood mad|fly|dizzy, look [x,y], blink, t, state acid|heavy|line */
function head(c, id, x, y, r, a, o) {
  const S = WHO[id]; o = Object.assign({ mood: 'mad', look: [.3, 0], blink: false, t: 0, lid: S.dark }, o); if (!o.lid) o.lid = S.dark;
  c.save(); c.translate(x, y); c.rotate(a || 0); c.scale(r / 100, r / 100); if (o.sx) c.scale(o.sx, o.sy); FACES[id](c, o, S); c.restore();
}
// bitmaps of heads for the play field: drawn once per mood, turned every frame
const sprites = new Map(), mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
function headSprite(id, px, mood, look, blink) { const k = ['h', id, Math.round(px), mood, look, blink].join(); let s = sprites.get(k); if (!s) { s = mk(px * 3, px * 3.2); const c = s.getContext('2d'); head(c, id, px * 1.5, px * 1.72, px, 0, { mood, look: [[-.8, 0], [0, 0], [.8, 0], [.6, .8], [.6, -.8]][look], blink }); s.ox = px * 1.5; s.oy = px * 1.72; sprites.set(k, s); } return s; }

// ================= Things that stack =================
function crack(c, w, h, lvl, col, seed) { if (!lvl) return; const R = rnd(seed + 5); c.strokeStyle = col; c.lineWidth = Math.max(1, Math.min(w, h) * .045); c.lineCap = 'round'; c.lineJoin = 'round'; for (let k = 0; k < lvl * 2; k++) { let x = (R() - .5) * w * .7, y = (R() < .5 ? -1 : 1) * h * .5, dx = (R() - .5) * w * .5, dy = -y * .55; c.beginPath(); c.moveTo(x, y); for (let i = 0; i < 4; i++) { x += dx * .3 + (R() - .5) * w * .14; y += dy * .42 + (R() - .5) * h * .1; c.lineTo(x, y); } c.stroke(); } }
const FILES = ['#2f8f8b', '#d8435f', '#e8a32e', '#5a6fd0', '#7a4fa3'];
const DRAW = {
  carton(c, w, h, s, v) { const u = Math.min(w, h); box(c, '#e3b077', -w / 2, -h / 2, w, h, u * .04); box(c, '#c88f55', -w / 2, h / 2 - h * .16, w, h * .16); box(c, '#c88f55', w / 2 - w * .09, -h / 2, w * .09, h); box(c, '#f1c994', -w / 2, -h / 2, w, h * .07); if (h > w * .45) { box(c, '#f6dfb4', -u * .13, -h / 2, u * .26, h * .4); box(c, '#d9b883', -u * .13, -h / 2 + h * .4 - u * .03, u * .26, u * .03); } if (w > u * .9 && h > u * .7) { box(c, '#fff4e2', -w * .4, h * .06, w * .32, h * .2); box(c, '#a87442', -w * .37, h * .1, w * .2, h * .03); box(c, '#a87442', -w * .37, h * .17, w * .26, h * .03); if (v % 2) fill2(c, '#a87442', [[w * .2, h * .24], [w * .2, h * .02], [w * .13, h * .02], [w * .24, -h * .1], [w * .35, h * .02], [w * .28, h * .02], [w * .28, h * .24]]); } },
  file(c, w, h, s, v) { const col = FILES[v % 5]; if (h >= w) { box(c, col, -w / 2, -h / 2, w, h, w * .1); box(c, shade(col, -.25), w / 2 - w * .2, -h / 2, w * .2, h, w * .1); box(c, shade(col, .25), -w / 2, -h / 2, w * .13, h, w * .06); box(c, '#fff4e2', -w * .28, -h * .36, w * .5, h * .3, w * .05); box(c, '#8b7b86', -w * .18, -h * .31, w * .3, h * .025); box(c, '#8b7b86', -w * .18, -h * .25, w * .3, h * .025); dot(c, '#2a1b30', -w * .03, h * .3, w * .2); dot(c, '#c9d2dc', -w * .03, h * .3, w * .13); dot(c, '#2a1b30', -w * .03, h * .3, w * .08); } else { box(c, col, -w / 2, -h / 2, w, h, h * .1); box(c, shade(col, -.25), -w / 2, h * .28, w, h * .22, h * .1); box(c, '#fff4e2', -w * .3, -h * .28, w * .4, h * .5, h * .05); } },
  roll(c, w, h) { const r = w / 2; dot(c, '#f3e6cf', 0, 0, r); c.strokeStyle = '#d9c3a0'; c.lineWidth = r * .06; for (const q of [.86, .7, .54]) { c.beginPath(); c.arc(0, 0, r * q, 0, TAU); c.stroke(); } dot(c, '#b9824c', 0, 0, r * .36); dot(c, '#3a2030', 0, 0, r * .24); box(c, '#d9c3a0', r * .36, -r * .03, r * .6, r * .06); },
  wood(c, w, h, s, v) { const R = rnd(s + 3), lay = w >= h, L = lay ? w : h, T = lay ? h : w; c.save(); if (!lay) c.rotate(Math.PI / 2); box(c, '#a85f33', -L / 2, -T / 2, L, T, T * .1); box(c, '#c67a45', -L / 2, -T / 2, L, T * .24, T * .1); box(c, '#7d4124', -L / 2, T * .3, L, T * .2, T * .1); c.strokeStyle = '#8b4a28'; c.lineWidth = Math.max(1, T * .05); for (let i = 0; i < 3; i++) { const x = -L / 2 + R() * L * .6, y = (-.12 + i * .16) * T; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + L * .1, y - T * .06, x + L * .2, y + T * .06, x + L * (.2 + R() * .2), y); c.stroke(); } for (const x of [-L / 2 + T * .4, L / 2 - T * .4]) { dot(c, '#5e2f1b', x, 0, T * .1); } c.restore(); },
  glass(c, w, h) { const u = Math.min(w, h); box(c, day ? 'rgba(60,140,190,.42)' : 'rgba(160,226,240,.42)', -w / 2, -h / 2, w, h, u * .08); c.save(); rr(c, -w / 2, -h / 2, w, h, u * .08); c.clip(); c.fillStyle = 'rgba(255,255,255,.5)'; const L = Math.max(w, h); for (const q of [-.28, .12]) { c.beginPath(); c.moveTo(-L, q * L + L * .7); c.lineTo(L, q * L - L * .7); c.lineTo(L, q * L - L * .7 + L * .1); c.lineTo(-L, q * L + L * .8); c.fill(); } c.restore(); c.strokeStyle = day ? '#2f7fa6' : 'rgba(224,252,255,.95)'; c.lineWidth = Math.max(1, u * .1); rr(c, -w / 2 + u * .05, -h / 2 + u * .05, w - u * .1, h - u * .1, u * .06); c.stroke(); box(c, 'rgba(70,150,175,.6)', w / 2 - u * .14, -h / 2 + u * .1, u * .08, h - u * .2); },
  metal(c, w, h, s, v) { const u = Math.min(w, h); box(c, '#6d7f96', -w / 2, -h / 2, w, h, u * .06); box(c, '#8c9eb3', -w / 2, -h / 2, w, u * .1, u * .05); box(c, '#51617a', w / 2 - u * .12, -h / 2, u * .12, h, u * .05); if (u > (c.pxu || 1) * .45) { const n = Math.max(1, Math.round(h / u * 3)); for (let i = 0; i < n; i++) { const y = -h / 2 + u * .16 + i * (h - u * .24) / n, q = (h - u * .24) / n * .78; box(c, '#2c3850', -w / 2 + u * .1, y, w - u * .3, q, u * .04); for (let k = 0; k < 4; k++) box(c, '#46566f', -w / 2 + u * .17 + k * u * .1, y + q * .28, u * .05, q * .44); dot(c, (i + v) % 3 ? '#a6f06a' : SUN, w / 2 - u * .32, y + q * .5, u * .045); } } else { const lay = w > h; for (const q of [-.4, 0, .4]) dot(c, '#3b485d', lay ? q * w : 0, lay ? 0 : q * h, u * .16); } },
  tank(c, w, h) { box(c, '#e23a35', -w * .5, -h * .3, w, h * .8, w * .34); box(c, '#b3232b', w * .18, -h * .24, w * .32, h * .72, w * .16); box(c, '#ff7b6b', -w * .36, -h * .2, w * .14, h * .5, w * .07); box(c, '#fff4e2', -w * .5, h * .02, w, h * .2); fill2(c, '#e23a35', [[-w * .02, h * .04], [w * .12, h * .15], [w * .06, h * .19], [-w * .12, h * .19], [-w * .16, h * .13]]); box(c, '#2a2333', -w * .16, -h * .42, w * .32, h * .15, w * .05); box(c, '#2a2333', -w * .16, -h * .5, w * .56, h * .07, w * .05); c.strokeStyle = '#2a2333'; c.lineWidth = w * .12; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * .14, -h * .36); c.quadraticCurveTo(w * .54, -h * .34, w * .46, -h * .04); c.stroke(); box(c, '#8f1b25', -w * .4, h * .44, w * .8, h * .06, w * .05); }
};
function fill2(c, col, pts) { c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); }
const CRACK = { carton: '#8f5c30', file: '#fff4e2', wood: '#4a2214', glass: '#ffffff', metal: '#26304a', tank: '#5b0f18' };
function blockSprite(o, px, lvl) {
  const w = o.r ? o.r * 2 : o.w, h = o.r ? o.r * 2 : o.h, k = [o.k, o.r ? 'r' : '', w.toFixed(2), h.toFixed(2), Math.round(px * 10), lvl, o.k === 'file' || o.k === 'carton' || o.k === 'metal' ? o.v % 10 : o.seed % 3].join(); let s = sprites.get(k); if (s) return s;
  const pad = 2, W = w * px, H = h * px; s = mk(W + pad * 2, H + pad * 2); const c = s.getContext('2d'); c.pxu = px; c.translate(s.width / 2, s.height / 2); (DRAW[o.r ? 'roll' : o.k])(c, W, H, o.seed % 3, o.v || 0); c.save(); if (o.r) { c.beginPath(); c.arc(0, 0, W / 2, 0, TAU); } else rr(c, -W / 2, -H / 2, W, H, 2); c.clip(); crack(c, W, H, lvl, CRACK[o.k], o.seed); c.restore(); sprites.set(k, s); return s;
}

// ================= The Glitches =================
const LED = '#8ff5d2', SHELL = '#eee6d3', SHELLD = '#c5b8a2', SHELLL = '#fffaf0', FACE = '#241a33';
/* f: mood smug|scared|hurt, look -1..1, blink, t */
function ledFace(c, x, y, w, h, f, big) {
  box(c, FACE, x, y, w, h, h * .22); const cx = x + w / 2 + (f.look || 0) * w * .05, ey = y + h * .4, u = h * .13, col = f.mood === 'hurt' ? '#ff8d7a' : f.mood === 'scared' ? SUN : LED;
  for (const s of [-1, 1]) { const ex = cx + s * w * .21; if (f.mood === 'hurt') { c.strokeStyle = col; c.lineWidth = u * .75; c.lineCap = 'round'; c.beginPath(); c.moveTo(ex - u, ey - u); c.lineTo(ex + u, ey + u); c.moveTo(ex + u, ey - u); c.lineTo(ex - u, ey + u); c.stroke(); } else if (f.blink) box(c, col, ex - u * 1.1, ey - u * .2, u * 2.2, u * .5); else if (f.mood === 'scared') { box(c, col, ex - u * 1.1, ey - u * 1.4, u * 2.2, u * 2.8, u * .5); box(c, FACE, ex - u * .4 + (f.look || 0) * u * .5, ey - u * .4, u * .8, u * .9); } else { fill2(c, col, [[ex - u * 1.25, ey - u * .55], [ex + u * 1.25, ey - u * .55], [ex + u * 1.25, ey + u], [ex - u * 1.25, ey + u]]); box(c, FACE, ex - u * .1 + (f.look || 0) * u * .8, ey - u * .4, u * .8, u * 1.1); } }
  const my = y + h * .73; c.strokeStyle = col; c.lineWidth = u * .62; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); if (f.mood === 'smug') { c.moveTo(cx - w * .15, my - u * .1); c.quadraticCurveTo(cx + w * .04, my + u * 1.1, cx + w * .2, my - u * .9); } else if (f.mood === 'scared') { c.ellipse(cx, my, w * .07, u * .75, 0, 0, TAU); } else for (let i = 0; i <= 6; i++) c.lineTo(cx - w * .18 + i * w * .06, my + (i % 2 ? u * .6 : -u * .4)); c.stroke();
}
const FOES = {
  router(c, w, h, f) { for (const s of [-1, 1]) { c.save(); c.translate(s * w * .34, -h * .4); c.rotate(s * (.16 + (f.mood === 'scared' ? Math.sin(f.t * 40) * .1 : Math.sin(f.t * 2 + s) * .05))); box(c, '#3a2c4a', -w * .035, -h * .95, w * .07, h * .95, w * .035); dot(c, f.mood === 'hurt' ? HOT : LED, 0, -h * .95, w * .05); c.restore(); } box(c, SHELL, -w / 2, -h / 2, w, h, h * .22); box(c, SHELLD, -w / 2, h * .22, w, h * .28, h * .16); box(c, SHELLL, -w * .44, -h / 2, w * .88, h * .1, h * .05); ledFace(c, -w * .4, -h * .32, w * .8, h * .62, f); },
  printer(c, w, h, f) { box(c, '#fffaf0', -w * .27, -h * .5 - h * .26, w * .54, h * .36, w * .02); box(c, '#d9d2c6', -w * .19, -h * .68, w * .3, h * .03); box(c, '#d9d2c6', -w * .19, -h * .61, w * .38, h * .03); box(c, '#a99c88', -w * .36, -h * .52, w * .72, h * .1, h * .04); box(c, SHELL, -w / 2, -h * .46, w, h * .96, h * .1); box(c, SHELLD, w / 2 - w * .1, -h * .42, w * .1, h * .9, h * .08); box(c, SHELLD, -w / 2, h * .34, w, h * .16, h * .08); box(c, SHELLL, -w * .46, -h * .46, w * .84, h * .06, h * .03); ledFace(c, -w * .4, -h * .34, w * .74, h * .44, f);
    box(c, '#4a3d58', -w * .38, h * .16, w * .7, h * .11, h * .04); const L = f.mood === 'smug' ? .3 + Math.sin(f.t * 3) * .04 : .12; c.save(); fill2(c, '#fffaf0', [[-w * .2, h * .2], [w * .16, h * .2], [w * .18, h * (.2 + L)], [-w * .22, h * (.2 + L)]]); box(c, HOT, -w * .1, h * .24, w * .12, h * .025); c.restore(); },
  copier(c, w, h, f) { box(c, '#fffaf0', w * .3, -h * .2, w * .34, h * .03); box(c, '#a99c88', w * .42, -h * .17, w * .2, h * .04, h * .01); box(c, SHELLD, -w * .48, -h * .5, w * .96, h * .1, h * .03); box(c, SHELLL, -w * .48, -h * .5, w * .96, h * .035, h * .015); const g = (Math.sin(f.t * 1.6) * .5 + .5) * w * .8 - w * .4; box(c, '#3a2c4a', -w * .46, -h * .405, w * .92, h * .035); box(c, f.mood === 'hurt' ? HOT : LED, g - w * .08, -h * .405, w * .16, h * .035);
    box(c, SHELL, -w / 2, -h * .37, w, h * .87, h * .04); box(c, SHELLD, w / 2 - w * .08, -h * .37, w * .08, h * .87, h * .03); ledFace(c, -w * .41, -h * .31, w * .76, h * .4, f, 1); for (const [y, q] of [[.14, 1], [.31, 0]]) { box(c, SHELLD, -w * .43, h * y, w * .8, h * .145, h * .02); box(c, '#d9cdb8', -w * .41, h * y + h * .012, w * .76, h * .1, h * .015); box(c, '#6b5d72', -w * .1, h * y + h * .05, w * .15, h * .025, h * .01); } dot(c, HOT, w * .4, -h * .28, w * .025); dot(c, SUN, w * .4, -h * .22, w * .025); box(c, '#4a3d58', -w * .46, h * .47, w * .14, h * .035); box(c, '#4a3d58', w * .32, h * .47, w * .14, h * .035); },
  drone(c, w, h, f) { for (const s of [-1, 1]) { box(c, '#3a2c4a', s * w * .4 - w * .02, -h * .62, w * .04, h * .42); const q = Math.abs(Math.sin(f.t * 31 + s)); c.globalAlpha = .65; dot(c, '#d9e6ef', s * w * .4, -h * .64, w * (.1 + .14 * q), h * .07); c.globalAlpha = 1; } box(c, '#3a2c4a', -w * .46, -h * .26, w * .92, h * .12, h * .06); box(c, SHELL, -w * .36, -h * .4, w * .72, h * .84, h * .3); box(c, SHELLD, -w * .34, h * .16, w * .68, h * .28, h * .14); ledFace(c, -w * .29, -h * .27, w * .58, h * .56, f); box(c, '#3a2c4a', -w * .22, h * .44, w * .05, h * .12); box(c, '#3a2c4a', w * .17, h * .44, w * .05, h * .12); }
};
function foe(c, k, x, y, w, h, a, f) { c.save(); c.translate(x, y); c.rotate(a || 0); if (f.sx) c.scale(f.sx, f.sy); FOES[k](c, w, h, f); if (f.lvl) { c.globalAlpha = .7; crack(c, w * .9, h * .9, f.lvl, '#6b5d72', 11); } c.restore(); }

// ================= The launcher: an upturned office chair and somebody's braces =================
const TIPS = [[-.62, .34], [.62, .34]]; // band ends relative to the sling point, y up
function chairBack(c, X, Y, s) { // X,Y map world to screen
  const sx = 1.75, sy = 2.15, q = (x, y) => [X(sx + x), Y(sy + y)], F = X(sx), G = Y(0);
  const cas = [-.95, -.5, .5, .95]; for (const x of cas) { dot(c, '#17101f', F + x * s, G - .11 * s, .11 * s); dot(c, '#5a5068', F + x * s, G - .11 * s, .045 * s); }
  c.strokeStyle = '#3a3049'; c.lineWidth = .14 * s; c.lineCap = 'round'; for (const x of [-.95, .95]) { c.beginPath(); c.moveTo(F, G - .52 * s); c.quadraticCurveTo(F + x * .5 * s, G - .5 * s, F + x * s, G - .24 * s); c.stroke(); } c.strokeStyle = '#4d4160'; for (const x of [-.5, .5]) { c.beginPath(); c.moveTo(F, G - .5 * s); c.lineTo(F + x * s, G - .24 * s); c.stroke(); }
  box(c, '#8d86a0', F - .07 * s, G - 1.15 * s, .14 * s, .7 * s); box(c, '#3a3049', F - .13 * s, G - .95 * s, .26 * s, .5 * s, .05 * s);
  // seat pad
  box(c, '#1d6f73', F - .66 * s, G - 1.42 * s, 1.32 * s, .34 * s, .15 * s); box(c, '#2f9a96', F - .6 * s, G - 1.42 * s, 1.1 * s, .13 * s, .07 * s); box(c, '#3a3049', F - .5 * s, G - 1.12 * s, 1 * s, .08 * s, .04 * s);
  // arms
  c.strokeStyle = '#4d4160'; c.lineWidth = .13 * s; c.lineJoin = 'round'; for (const d of [-1, 1]) { const t = q(d * .62, .34); c.beginPath(); c.moveTo(F + d * .5 * s, G - 1.2 * s); c.quadraticCurveTo(F + d * .78 * s, G - 1.3 * s, F + d * .72 * s, G - 1.7 * s); c.lineTo(t[0], t[1] + .02 * s); c.stroke(); }
  for (const d of [-1, 1]) { const t = q(d * .62, .34); box(c, '#17101f', t[0] - .13 * s, t[1] - .12 * s, .26 * s, .3 * s, .09 * s); box(c, '#5a5068', t[0] - .09 * s, t[1] - .1 * s, .08 * s, .2 * s, .04 * s); }
}
function band(c, X, Y, s, px, py, side, r) { // side 0 behind the head, 1 in front
  const t = TIPS[side], ax = X(1.75 + t[0]), ay = Y(2.15 + t[1]), bx = X(px), by = Y(py), L = Math.hypot(bx - ax, by - ay), w = Math.max(.075, .15 - L / s * .018) * s; c.lineCap = 'butt'; c.strokeStyle = side ? '#ff5146' : '#c22f36'; c.lineWidth = w; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke(); c.strokeStyle = side ? '#ffe9c9' : '#e0b9a0'; c.lineWidth = w * .22; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
  c.save(); c.translate(ax, ay); c.rotate(Math.atan2(by - ay, bx - ax)); box(c, '#d9dde6', .02 * s, -w * .75, .13 * s, w * 1.5, .02 * s); box(c, '#8d95a8', .07 * s, -w * .75, .03 * s, w * 1.5); c.restore();
}

// ================= Scenes =================
const SCENE = {
  archive: { top: '#4a1733', bottom: '#8a2f41', far: '#6f2438', mid: '#561a31', ledge: '#c9743f', ledgeD: '#8b4426', floor: '#2b1029', floorL: '#5b2440', name: 'Archive', time: '6:40 pm', tone: '#ffb45e' },
  server:  { top: '#062c3a', bottom: '#0f5a60', far: '#0c4552', mid: '#083644', ledge: '#54708a', ledgeD: '#2d435c', floor: '#04202c', floorL: '#17636a', name: 'Server room', time: '11:15 pm', tone: '#7be0c3' },
  roof:    { top: '#27306f', bottom: '#ff9d78', far: '#a4507f', mid: '#533a78', ledge: '#8a6b8f', ledgeD: '#553d66', floor: '#2a1c45', floorL: '#5c437a', name: 'Rooftop', time: '5:50 am', tone: '#ffd3a1' }
};
// Light theme: the same rooms by day. Scene colours go through D(), which keeps the hue and turns the dark walls pale.
const DAY = {
  archive: { top: '#fbe3d3', bottom: '#f6c9b2', far: '#e3a9a0', mid: '#eebfb0', ledge: '#c9743f', ledgeD: '#8b4426', floor: '#f3d9c6', floorL: '#d39a83', name: 'Archive', time: '10:40 am', tone: '#9a3412' },
  server:  { top: '#dff3ef', bottom: '#b9e2da', far: '#b3dcd6', mid: '#a5cfcd', ledge: '#54708a', ledgeD: '#2d435c', floor: '#d3ebe6', floorL: '#7fb8b0', name: 'Server room', time: '1:15 pm', tone: '#0b5d55' },
  roof:    { top: '#8fd0f2', bottom: '#fdf0cf', far: '#9db9dc', mid: '#7f9cc6', ledge: '#8a6b8f', ledgeD: '#553d66', floor: '#e4dcec', floorL: '#a996bd', name: 'Rooftop', time: '3:50 pm', tone: '#533a78' }
}, NIGHT = JSON.parse(JSON.stringify(SCENE));
let day = false;
function setDay(on) { day = !!on; for (const k in SCENE) Object.assign(SCENE[k], (day ? DAY : NIGHT)[k]); }
function D(h) { // night colour -> its daytime partner
  if (!day) return h; const n = parseInt(h.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255, l = (Math.max(r, g, b) + Math.min(r, g, b)) / 510; if (l > .55) return h; const t = .58 + l * .55, up = v => Math.round(v + (255 - v) * t); return '#' + (up(r) * 65536 + up(g) * 256 + up(b)).toString(16).padStart(6, '0');
}
/* v: {W,H,s,ox,fy} in pixels; world x -> ox + x*s, world y -> fy - y*s */
function scene(c, id, v, plain, dim) {
  const S = SCENE[id], { W, H, s, ox, fy } = v, X = x => ox + x * s, Y = y => fy - y * s, R = rnd(id.length * 97 + 5); const g = c.createLinearGradient(0, 0, 0, fy); 
  if (id === 'roof' && day) { g.addColorStop(0, '#7cc4ee'); g.addColorStop(.6, '#c4e6f2'); g.addColorStop(1, '#fdeecb'); } else if (id === 'roof') { g.addColorStop(0, '#1f2a63'); g.addColorStop(.45, '#5b4a93'); g.addColorStop(.78, '#e87a83'); g.addColorStop(1, '#ffb585'); } else { g.addColorStop(0, S.top); g.addColorStop(1, S.bottom); } c.fillStyle = g; c.fillRect(0, 0, W, H);
  const x0 = -ox / s - 1, x1 = (W - ox) / s + 1, yt = fy / s + 1;
  if (id === 'archive') {
    // rows of shelves going back, stuffed with binders
    for (const [col, shelf, bw, step, off] of [[S.far, D('#5e1d34'), .34, 3.1, .4], [D('#5c1c33'), D('#471429'), .46, 6.2, 2.1]]) for (let x = Math.floor(x0 / step) * step + off; x < x1; x += step) { const w = step * (step > 5 ? .42 : .82); for (let y = 0; y < yt; y += 1.9) { c.fillStyle = shelf; c.fillRect(X(x), Y(y + .16), w * s, .16 * s); let q = x + .08; while (q < x + w - bw) { const h = 1.05 + R() * .45, b = bw * (.6 + R() * .6); if (R() < .86) { c.fillStyle = R() < .5 ? col : shade(col, .07); const tilt = R() < .08 ? .16 : 0; c.save(); c.translate(X(q), Y(y + .16)); c.rotate(tilt); c.fillRect(0, -h * s, b * s, h * s); c.fillStyle = shade(col, .16); c.fillRect(b * s * .25, -h * s * .84, b * s * .5, h * s * .2); c.restore(); } q += b + .05; } } c.fillStyle = shelf; c.fillRect(X(x - .1), 0, .14 * s, fy); c.fillRect(X(x + w), 0, .14 * s, fy); }
    // pendant lamps and their cones
    if (dim) { const q = c.createRadialGradient(W / 2, H * .56, 0, W / 2, H * .56, Math.max(W, H) * .62); q.addColorStop(0, day ? 'rgba(255,250,238,.86)' : 'rgba(255,150,90,.42)'); q.addColorStop(1, day ? 'rgba(255,226,205,.6)' : 'rgba(50,14,40,.62)'); c.fillStyle = q; c.fillRect(0, 0, W, H); return; }
    for (const x of [3.4, 9.6]) { const y = Math.min(yt - 1.4, 13.2); const lg = c.createLinearGradient(0, Y(y), 0, fy); lg.addColorStop(0, 'rgba(255,190,96,.4)'); lg.addColorStop(1, 'rgba(255,160,90,.07)'); fill2(c, lg, [[X(x - .7), Y(y)], [X(x + .7), Y(y)], [X(x + 3.6), fy], [X(x - 3.6), fy]]); box(c, D('#2b1029'), X(x) - .03 * s, 0, .06 * s, Y(y + .5)); fill2(c, D('#2b1029'), [[X(x - .18), Y(y + .62)], [X(x + .18), Y(y + .62)], [X(x + .85), Y(y)], [X(x - .85), Y(y)]]); dot(c, D('#ffe3a6'), X(x), Y(y), .36 * s, .16 * s); }
    // wall clock
    if (yt > 12) { const cx = X(6.5), cy = Y(10.6), r = .8 * s; dot(c, D('#2b1029'), cx, cy, r * 1.12); dot(c, D('#ffe9c9'), cx, cy, r); c.strokeStyle = D('#2b1029'); c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; c.lineWidth = r * .07; c.beginPath(); c.moveTo(cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .8); c.lineTo(cx + Math.cos(a) * r * .9, cy + Math.sin(a) * r * .9); c.stroke(); } c.lineWidth = r * .12; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + r * .1, cy + r * .5); c.stroke(); c.lineWidth = r * .08; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx - r * .62, cy + r * .36); c.stroke(); }
  } else if (id === 'server') {
    for (let x = Math.floor(x0 / 2.6) * 2.6; x < x1; x += 2.6) { const top = Math.min(yt, 10.5 + Math.sin(x) * .3); box(c, S.mid, X(x), Y(top), 2.2 * s, top * s, .08 * s); for (let y = .5; y < top - .4; y += .62) { box(c, D('#0a4250'), X(x + .16), Y(y + .46), 1.88 * s, .44 * s, .04 * s); for (let k = 0; k < 4; k++) if (R() < .8) dot(c, R() < .72 ? D('#36b79a') : R() < .5 ? D('#ffc24b') : D('#ff7a62'), X(x + 1.3 + k * .17), Y(y + .25), .04 * s); box(c, D('#0f5560'), X(x + .28), Y(y + .3), .75 * s, .06 * s); } }
    // cable trays and drooping cables
    for (const y of [11.4, 13.6]) if (y < yt + 1) { box(c, D('#042531'), 0, Y(y), W, .22 * s); for (let x = Math.floor(x0); x < x1; x += 1.3) { c.strokeStyle = [D('#d8435f'), D('#36b79a'), D('#ffc24b'), D('#4a7fb5')][Math.floor(R() * 4)]; c.globalAlpha = .55; c.lineWidth = .07 * s; c.beginPath(); c.moveTo(X(x), Y(y - .15)); c.quadraticCurveTo(X(x + .9), Y(y - .9 - R() * .9), X(x + 1.8), Y(y - .15)); c.stroke(); c.globalAlpha = 1; } }
    const lg = c.createLinearGradient(0, 0, 0, fy); lg.addColorStop(0, 'rgba(123,224,195,.0)'); lg.addColorStop(1, 'rgba(123,224,195,.2)'); c.fillStyle = lg; c.fillRect(0, 0, W, fy);
  } else {
    if (!day) for (let i = 0; i < 46; i++) { c.globalAlpha = .25 + R() * .6; dot(c, D('#fff4e2'), R() * W, R() * R() * fy * .55, .8 + R() * s * .035); } c.globalAlpha = 1;
    const sx = X(9.4), sy = fy - 1.2 * s; const sg = c.createRadialGradient(sx, sy, 0, sx, sy, 6.5 * s); sg.addColorStop(0, 'rgba(255,240,190,.95)'); sg.addColorStop(.2, 'rgba(255,214,150,.5)'); sg.addColorStop(1, 'rgba(255,180,130,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, fy); dot(c, D('#fff3cf'), sx, sy, 1.7 * s);
    for (const [col, lit, hh, ww] of [[day ? '#a9c0dd' : '#c96a86', D('#ffc99a'), 4.2, 1.5], [day ? '#7f9cc6' : '#7d4a80', D('#ffd58a'), 2.9, 2]]) for (let x = Math.floor(x0 / ww) * ww; x < x1; x += ww) { const h = hh * (.45 + R() * .75); box(c, col, X(x), Y(h), (ww + .05) * s, H - Y(h)); if (R() < .4) box(c, col, X(x + ww * .45), Y(h + .9), .07 * s, .95 * s); for (let y = .4; y < h - .3; y += .42) for (let q = .2; q < ww - .2; q += .36) if (R() < .2) box(c, lit, X(x + q), Y(y + .2), .15 * s, .2 * s); }
    for (const [x, y, w] of [[2.6, 11.4, 2.6], [8.4, 9.2, 3.4], [11.5, 13, 2]]) { c.globalAlpha = day ? .85 : .32; box(c, day ? '#ffffff' : '#ffd9c0', X(x - w / 2), Y(y), w * s, .3 * s, .15 * s); box(c, day ? '#ffffff' : '#ffd9c0', X(x - w * .3), Y(y + .24), w * .55 * s, .3 * s, .15 * s); c.globalAlpha = 1; }
  }
  if (plain) return;
  // floor
  if (id === 'roof') { const a = X(-1.5), b = X(12.5); box(c, S.floor, Math.min(0, a), fy, b - Math.min(0, a), H - fy); box(c, S.floorL, Math.min(0, a), fy, b - Math.min(0, a), .16 * s); box(c, D('#40305f'), b - .28 * s, fy, .28 * s, H - fy); for (let x = 0; x < 12.4; x += 1.4) box(c, D('#3a2a58'), X(x), fy + .34 * s, 1.2 * s, .1 * s); }
  else { box(c, S.floor, 0, fy, W, H - fy); box(c, S.floorL, 0, fy, W, .16 * s); for (let x = Math.floor(x0); x < x1; x += 2) box(c, hexA(S.floorL, .45), X(x), fy + .34 * s, 1.7 * s, .07 * s); if (X(12.5) < W) { box(c, S.mid, X(12.5), 0, W - X(12.5), fy); box(c, S.floorL, X(12.5), 0, .1 * s, fy); } }
}
function ledge(c, id, st, X, Y, s) { const S = SCENE[id], x = X(st.x - st.w / 2), y = Y(st.y + st.h), w = st.w * s, h = st.h * s; for (const q of [.16, .84]) { box(c, S.ledgeD, x + w * q - .06 * s, y + h * .8, .12 * s, .62 * s, .03 * s); } box(c, S.ledge, x, y, w, h, .05 * s); box(c, shade(S.ledge, .25), x, y, w, h * .22, .05 * s); box(c, S.ledgeD, x, y + h * .72, w, h * .28, .04 * s); for (let q = .3; q < st.w; q += .8) dot(c, S.ledgeD, x + q * s, y + h * .46, .05 * s); }

// ================= Interface pieces =================
// buttons are keyboard keys
function key(c, x, y, w, h, o) { o = o || {}; const d = Math.max(3, h * .1), p = o.down ? d * .75 : 0, col = o.col || '#f4ead7', r = Math.min(h * .24, 14); box(c, 'rgba(0,0,0,.22)', x + 1, y + 3, w, h + 1, r); box(c, shade(col, -.32), x, y + d * .6, w, h - d * .6, r); box(c, shade(col, -.12), x, y + p * .6, w, h - d - p * .2, r); box(c, col, x + h * .07, y + p + h * .03, w - h * .14, h - d * 2.1, r * .8); }
const ICON = {
  play(c, s) { fill2(c, c.fillStyle, [[-s * .32, -s * .42], [s * .45, 0], [-s * .32, s * .42]]); },
  pause(c, s) { c.fillRect(-s * .34, -s * .38, s * .24, s * .76); c.fillRect(s * .1, -s * .38, s * .24, s * .76); },
  again(c, s) { c.lineWidth = s * .17; c.lineCap = 'butt'; c.beginPath(); c.arc(0, 0, s * .34, -.35, TAU - 1.35); c.stroke(); const a = -.35; c.save(); c.translate(Math.cos(a) * s * .34, Math.sin(a) * s * .34); c.beginPath(); c.moveTo(-s * .27, s * .02); c.lineTo(s * .25, s * .06); c.lineTo(s * .02, -s * .36); c.fill(); c.restore(); },
  next(c, s) { fill2(c, c.fillStyle, [[-s * .42, -s * .36], [s * .14, 0], [-s * .42, s * .36]]); c.fillRect(s * .18, -s * .36, s * .18, s * .72); },
  back(c, s) { c.lineWidth = s * .18; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(s * .12, -s * .34); c.lineTo(-s * .24, 0); c.lineTo(s * .12, s * .34); c.stroke(); },
  grid(c, s) { for (const y of [-.38, .06]) for (const x of [-.38, .06]) c.fillRect(x * s, y * s, s * .32, s * .32); },
  sound(c, s) { fill2(c, c.fillStyle, [[-s * .45, -s * .15], [-s * .22, -s * .15], [s * .02, -s * .38], [s * .02, s * .38], [-s * .22, s * .15], [-s * .45, s * .15]]); c.lineWidth = s * .11; c.lineCap = 'round'; for (const r of [.24, .42]) { c.beginPath(); c.arc(s * .06, 0, s * r, -.8, .8); c.stroke(); } },
  mute(c, s) { fill2(c, c.fillStyle, [[-s * .45, -s * .15], [-s * .22, -s * .15], [s * .02, -s * .38], [s * .02, s * .38], [-s * .22, s * .15], [-s * .45, s * .15]]); c.lineWidth = s * .12; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * .18, -s * .16); c.lineTo(s * .46, s * .16); c.moveTo(s * .46, -s * .16); c.lineTo(s * .18, s * .16); c.stroke(); },
  note(c, s) { dot(c, c.fillStyle, -s * .2, s * .28, s * .17, s * .13); dot(c, c.fillStyle, s * .28, s * .18, s * .17, s * .13); c.lineWidth = s * .09; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-s * .07, s * .28); c.lineTo(-s * .07, -s * .32); c.lineTo(s * .41, -s * .42); c.lineTo(s * .41, s * .18); c.stroke(); fill2(c, c.fillStyle, [[-s * .11, -s * .34], [s * .45, -s * .46], [s * .45, -s * .24], [-s * .11, -s * .12]]); },
  noteOff(c, s) { ICON.note(c, s); c.lineWidth = s * .11; c.lineCap = 'round'; c.beginPath(); c.moveTo(-s * .44, -s * .42); c.lineTo(s * .44, s * .42); c.stroke(); },
  heads(c, s) { dot(c, c.fillStyle, 0, -s * .02, s * .32); c.save(); c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(-s * .28, -s * .12, s * .24, s * .18); c.fillRect(s * .04, -s * .12, s * .24, s * .18); c.restore(); }
};
function icon(c, n, x, y, s, col) { c.save(); c.translate(x, y); c.fillStyle = c.strokeStyle = col; ICON[n](c, s); c.restore(); }
// a glass of tea: the overtime reward. p = how full, 0..1
function tea(c, x, y, h, p, faint, paper) { c.save(); c.translate(x, y); c.scale(h / 100, h / 100); if (faint) c.globalAlpha = faint; const g = 'M-27 -48Q-24 -20 -15 -6Q-26 14 -23 36Q0 42 23 36Q26 14 15 -6Q24 -20 27 -48Z'; dot(c, '#f7e7cf', 0, 40, 44, 9); dot(c, '#e0584a', 0, 39, 30, 5); fill(c, paper ? 'rgba(120,160,190,.32)' : 'rgba(255,255,255,.26)', g); if (p > 0) { c.save(); c.clip(P(g)); const top = 38 - 72 * p; c.fillStyle = '#b4301c'; c.fillRect(-40, top, 80, 90); c.fillStyle = '#e4572e'; c.fillRect(-40, top, 34, 90); dot(c, '#f08a4b', 0, top, 27, 4); c.restore(); } line(c, 'rgba(255,255,255,.85)', 4, 'M-20 -40Q-18 -20 -11 -8M-19 14Q-20 24 -18 30'); line(c, paper ? '#d9a441' : '#ffd98a', 4, 'M-27 -48L27 -48', 'butt'); c.restore(); }

root.Art = { setDay, get day() { return day; }, INK, PAPER, HOT, MINT, SUN, WHO, SCENE, TIPS, FILES, rr, box, dot, line, fill, fill2, star, shade, hexA, rnd, mk, head, headSprite, blockSprite, foe, chairBack, band, scene, ledge, key, icon, tea, clear() { sprites.clear(); } };
})(typeof window !== 'undefined' ? window : globalThis);
