/* Poyraz: çizimler. Taş gövdesi, taş yüzleri, masa dokuları ve küçük simgeler burada, hepsi kodla çizilir. */
(function (root) {
'use strict';
const TAU = Math.PI * 2, FW = 100, FH = 128; // taş yüzü 100 x 128 birimlik bir alanda çizilir
const ASPECT = FH / FW;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const paths = {};
const path = d => paths[d] || (paths[d] = new Path2D(d));

// ---- Seçenekler ----
const MATERIALS = [
  { id: 'kemik', name: 'Kemik', face: ['#fffaf0', '#f3e9d5'], side: ['#eadcc0', '#cdb994'], tex: 'bone', dark: false, gloss: .5 },
  { id: 'porselen', name: 'Porselen', face: ['#ffffff', '#eef2f1'], side: ['#dfe6e6', '#b4c0c2'], tex: null, dark: false, gloss: 1 },
  { id: 'yesim', name: 'Yeşim', face: ['#e0f0dd', '#bddcc4'], side: ['#a5cdb0', '#6fa286'], tex: 'jade', dark: false, gloss: .9 },
  { id: 'akagac', name: 'Akağaç', face: ['#f3dcb4', '#e4c492'], side: ['#d2ab74', '#a87f4b'], tex: 'wood', dark: false, gloss: .25 },
  { id: 'abanoz', name: 'Abanoz', face: ['#4b423e', '#342d2b'], side: ['#2a2321', '#151110'], tex: 'wood', dark: true, gloss: .45 }
];
const BACKS = [
  { id: 'zumrut', name: 'Zümrüt', c: ['#2f8a6e', '#175543'] },
  { id: 'visne', name: 'Vişne', c: ['#b23a4c', '#741c2d'] },
  { id: 'lacivert', name: 'Lacivert', c: ['#3f62a8', '#213a70'] },
  { id: 'safran', name: 'Safran', c: ['#e3ab3d', '#a8741a'] },
  { id: 'gul', name: 'Gül', c: ['#df97a4', '#ab6072'] },
  { id: 'komur', name: 'Kömür', c: ['#5d6063', '#303234'] }
];
const FACES = [
  { id: 'geleneksel', name: 'Geleneksel' },
  { id: 'cini', name: 'Çini' },
  { id: 'sade', name: 'Sade' }
];
// ink: masa üstündeki yazı, panel: açılan levha, key: vurgu
const TABLES = [
  { id: 'visne', name: 'Vişne çuha', kind: 'felt', base: '#7c2434', deep: '#511420', light: '#a03a4a', ink: '#fbeedd', panel: '#5a1825', line: '#8f3b49', key: '#a9d8c0' },
  { id: 'cam', name: 'Çam çuha', kind: 'felt', base: '#1f5a48', deep: '#0f382c', light: '#33785f', ink: '#f3f0dc', panel: '#143f33', line: '#3a745f', key: '#f0b9a0' },
  { id: 'gece', name: 'Gece çuha', kind: 'felt', base: '#2b4163', deep: '#172540', light: '#456087', ink: '#eef0ea', panel: '#1c2d4b', line: '#475f86', key: '#f2c2b0' },
  { id: 'keten', name: 'Keten', kind: 'linen', base: '#c9b795', deep: '#9f8a65', light: '#e0d2b4', ink: '#2f2618', panel: '#e9dfc8', line: '#b9a680', key: '#8e2336' },
  { id: 'ceviz', name: 'Ceviz', kind: 'wood', base: '#6b4430', deep: '#3f2519', light: '#8d6045', ink: '#f8ead4', panel: '#472b1e', line: '#80573f', key: '#b7dcc4' },
  { id: 'cini', name: 'Çini pano', kind: 'cini', base: '#1d4f86', deep: '#0f2f58', light: '#3a78b4', ink: '#f2f5f2', panel: '#143a68', line: '#3f6fa5', key: '#ffb39b' }
];
const INK = {
  light: { red: '#b5202c', green: '#13704a', blue: '#1b4a90', black: '#26252b', pale: '#e9b7ae', gold: '#c07a14' },
  dark: { red: '#ff927c', green: '#8fd8ab', blue: '#9fc7f5', black: '#f6ead2', pale: '#7c4a44', gold: '#f1c065' },
  cini: { red: '#cf3b27', green: '#1f8a5b', blue: '#1a3f97', black: '#1a3f97', pale: '#bfe0e2', gold: '#118895' },
  ciniDark: { red: '#ff8f78', green: '#8fdcb0', blue: '#a6c8ff', black: '#a6c8ff', pale: '#35505c', gold: '#7fdce2' }
};
const byId = (l, id) => l.find(o => o.id === id) || l[0];

// ---- Yardımcı çizimler ----
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function dot(c, x, y, r, f) { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ring(c, x, y, r, w, f) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
function glyph(c, ch, cx, cy, w, h, f) { const g = root.GLYPHS[ch], s = Math.min(w / g[0], h / g[1]); c.save(); c.translate(cx, cy); c.scale(s, s); c.fillStyle = f; c.fill(path(g[2])); c.lineWidth = 30; c.lineJoin = 'round'; c.strokeStyle = f; c.stroke(path(g[2])); c.restore(); }
function letter(c, t, cx, cy, size, f, font) { c.fillStyle = f; c.font = (font || '400') + ' ' + size + 'px ' + (font ? 'Alegreya Sans' : 'Yeseva One'); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(t, cx, cy + size * (font ? .32 : .36)); }
const NUM = '一二三四五六七八九', WCH = '東南西北', WTR = 'DGBK';

// Taş başına yerleşimler, 0..1 kutuda
const G3 = [.12, .5, .88];
const PIPS = {
  1: [[.5, .5]], 2: [[.5, .2], [.5, .8]], 3: [[.16, .14], [.5, .5], [.84, .86]], 4: [[.2, .18], [.8, .18], [.2, .82], [.8, .82]],
  5: [[.18, .15], [.82, .15], [.5, .5], [.18, .85], [.82, .85]], 6: [[.22, .12], [.78, .12], [.22, .55], [.78, .55], [.22, .88], [.78, .88]],
  7: [[.14, .08], [.5, .2], [.86, .32], [.24, .62], [.76, .62], [.24, .91], [.76, .91]],
  8: [[.24, .09], [.76, .09], [.24, .36], [.76, .36], [.24, .64], [.76, .64], [.24, .91], [.76, .91]],
  9: [].concat(...[.13, .5, .87].map(y => G3.map(x => [x, y])))
};
const PIPCOL = { 1: ['blue'], 2: ['green', 'blue'], 3: ['blue', 'red', 'green'], 4: ['blue', 'green', 'green', 'blue'], 5: ['blue', 'green', 'red', 'green', 'blue'], 6: ['green', 'green', 'red', 'red', 'red', 'red'], 7: ['green', 'green', 'green', 'red', 'red', 'red', 'red'], 8: ['blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'blue', 'blue'], 9: ['green', 'green', 'green', 'red', 'red', 'red', 'blue', 'blue', 'blue'] };
const PIPR = { 2: 20, 3: 15.5, 4: 17, 5: 14, 6: 13.6, 7: 11.4, 8: 12, 9: 10.9 };
function coin(c, x, y, r, col, bg) {
  dot(c, x, y, r, col); dot(c, x, y, r * .7, bg); dot(c, x, y, r * .5, col); dot(c, x, y, r * .17, bg);
  if (r > 13) for (let k = 0; k < 8; k++) dot(c, x + Math.cos(k * TAU / 8) * r * .85, y + Math.sin(k * TAU / 8) * r * .85, r * .06, bg);
}
function bigCoin(c, x, y, r, I, bg) {
  dot(c, x, y, r, I.blue); dot(c, x, y, r * .86, bg); ring(c, x, y, r * .76, r * .05, I.blue);
  for (let k = 0; k < 12; k++) { c.save(); c.translate(x, y); c.rotate(k * TAU / 12); c.fillStyle = k % 2 ? I.green : I.blue; c.beginPath(); c.ellipse(0, -r * .53, r * .085, r * .17, 0, 0, TAU); c.fill(); c.restore(); }
  dot(c, x, y, r * .34, I.red); for (let k = 0; k < 6; k++) dot(c, x + Math.cos(k * TAU / 6) * r * .19, y + Math.sin(k * TAU / 6) * r * .19, r * .065, bg); dot(c, x, y, r * .07, bg);
}
function stick(c, x, y, h, w, col, bg, a) {
  c.save(); c.translate(x, y); if (a) c.rotate(a);
  c.fillStyle = col;
  const s = h / 2, n = w * .5;
  c.beginPath();
  c.moveTo(-n, -s + n * .5); c.quadraticCurveTo(0, -s - n * .5, n, -s + n * .5);
  c.quadraticCurveTo(n * .5, -s * .5, n * .62, -n * .5); c.lineTo(n * 1.12, 0); c.lineTo(n * .62, n * .5); c.quadraticCurveTo(n * .5, s * .5, n, s - n * .5);
  c.quadraticCurveTo(0, s + n * .5, -n, s - n * .5); c.quadraticCurveTo(-n * .5, s * .5, -n * .62, n * .5); c.lineTo(-n * 1.12, 0); c.lineTo(-n * .62, -n * .5); c.quadraticCurveTo(-n * .5, -s * .5, -n, -s + n * .5);
  c.fill();
  c.strokeStyle = bg; c.lineWidth = w * .15; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -s + n * .9); c.lineTo(0, -n * .95); c.moveTo(0, n * .95); c.lineTo(0, s - n * .9); c.stroke();
  c.restore();
}
function bird(c, b, I, bg) { // 1 bambu: kuyruğunu açmış serçe
  c.save(); c.translate(b.x + b.w / 2, b.y + b.h / 2); const s = Math.min(b.w / 74, b.h / 98); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  const tail = [[-34, 40, I.green], [-20, 46, I.blue], [-5, 48, I.red]];
  for (const [tx, ty, col] of tail) { c.strokeStyle = col; c.lineWidth = 7.5; c.beginPath(); c.moveTo(4, 8); c.quadraticCurveTo(tx * .4, ty * .5, tx, ty); c.stroke(); dot(c, tx, ty, 6.4, col); dot(c, tx, ty, 2.6, bg); }
  c.fillStyle = I.green; c.beginPath(); c.moveTo(-14, -2); c.bezierCurveTo(-12, -24, 8, -30, 20, -26); c.bezierCurveTo(32, -10, 26, 16, 6, 20); c.bezierCurveTo(-6, 20, -15, 12, -14, -2); c.fill();
  c.fillStyle = I.blue; c.beginPath(); c.moveTo(-15, 2); c.bezierCurveTo(-4, -14, 12, -12, 20, -4); c.bezierCurveTo(14, 12, 0, 18, -20, 16); c.closePath(); c.fill();
  c.strokeStyle = bg; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(-10 + k * 7, 13 - k * 1.5); c.quadraticCurveTo(-2 + k * 6, 6, 1 + k * 6, -5 + k); c.stroke(); }
  c.fillStyle = I.red; c.beginPath(); c.arc(17, -33, 11.5, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(27, -37); c.lineTo(37, -32); c.lineTo(26, -28); c.closePath(); c.fillStyle = I.gold; c.fill();
  c.strokeStyle = I.red; c.lineWidth = 3.4; c.beginPath(); c.moveTo(12, -43); c.quadraticCurveTo(8, -48, 2, -47); c.moveTo(16, -44); c.quadraticCurveTo(14, -50, 9, -51); c.stroke();
  dot(c, 20, -35, 3.1, bg); dot(c, 20.5, -35, 1.5, I.black);
  c.strokeStyle = I.red; c.lineWidth = 3; c.beginPath(); c.moveTo(8, 20); c.lineTo(12, 32); c.moveTo(16, 16); c.lineTo(22, 29); c.moveTo(7, 34); c.lineTo(17, 31); c.moveTo(17, 31.5); c.lineTo(27, 27.5); c.stroke();
  c.restore();
}
function petals(c, x, y, n, r, w, col, rot) { c.fillStyle = col; for (let k = 0; k < n; k++) { c.save(); c.translate(x, y); c.rotate((rot || 0) + k * TAU / n); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w, -r * .35, -w * .9, -r, 0, -r); c.bezierCurveTo(w * .9, -r, w, -r * .35, 0, 0); c.fill(); c.restore(); } }
function leaf(c, x, y, a, l, w, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .45, -w, l, 0); c.quadraticCurveTo(l * .45, w, 0, 0); c.fill(); c.restore(); }
function curve(c, col, w, pts) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); c.stroke(); }
// Çiçekler gül renkli, mevsimler altın renkli bir madalyon üzerinde durur: grup bir bakışta seçilsin
function bonus(c, f, I, bg) {
  const fl = f < 38, col = fl ? I.red : I.gold;
  c.save(); c.translate(50, 64);
  c.globalAlpha = .17; c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 42, 55, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
  c.strokeStyle = col; c.lineWidth = 2.6; c.beginPath(); c.ellipse(0, 0, 42, 55, 0, 0, TAU); c.stroke();
  if (f === 34) { // erik dalı
    curve(c, I.black, 5, [-24, 38, -12, 20, 2, 12, 16, 4, 20, -30]); curve(c, I.black, 3.4, [0, 13, -16, 0, -18, -16]);
    for (const [x, y, r] of [[-16, -20, 15], [14, -6, 17], [18, -32, 11]]) { petals(c, x, y, 5, r, r * .62, I.red, .2); dot(c, x, y, r * .24, bg); dot(c, x, y, r * .12, I.gold); }
    dot(c, -6, 24, 4.5, I.red);
  } else if (f === 35) { // orkide
    curve(c, I.green, 5.5, [-6, 44, -10, 6, -32, -10]); curve(c, I.green, 5.5, [-2, 44, 6, 0, 30, -12]); curve(c, I.green, 4.5, [2, 44, 16, 22, 33, 20]); curve(c, I.green, 3, [-4, 44, -2, 10, 0, -14]);
    petals(c, 0, -20, 3, 21, 8.5, I.blue, 0); petals(c, 0, -20, 2, 15, 6.5, I.blue, Math.PI / 2); dot(c, 0, -20, 4.6, bg); dot(c, 0, -20, 2.8, I.red);
  } else if (f === 36) { // kasımpatı
    curve(c, I.green, 4.5, [2, 46, -2, 24, 0, 4]); leaf(c, 0, 30, -.5, 27, 9, I.green); leaf(c, 0, 36, Math.PI + .5, 27, 9, I.green);
    petals(c, 0, -12, 14, 31, 5.4, I.gold, 0); petals(c, 0, -12, 11, 20, 4.4, I.red, .2); dot(c, 0, -12, 5.5, bg); dot(c, 0, -12, 3.4, I.gold);
  } else if (f === 37) { // bambu
    for (const [x, t, w] of [[-10, -40, 8], [8, -30, 7]]) { for (let k = 0; k < 4; k++) { c.fillStyle = I.green; rr(c, x - w / 2, t + k * 21, w, 19, 2.6); c.fill(); } }
    for (const [x, y, a, l] of [[-8, -20, -2.6, 24], [-8, -20, 2.7, 22], [9, -12, -.6, 26], [9, -12, .15, 26], [9, -12, .85, 22], [-9, 12, 2.4, 22], [9, 20, .5, 22]]) leaf(c, x, y, a, l, 6.5, I.blue);
  } else if (f === 38) { // ilkbahar: filiz ve kırlangıç
    curve(c, I.green, 5, [0, 42, -2, 20, 0, 2]); leaf(c, 0, 14, -.75, 32, 13, I.green); leaf(c, 0, 20, Math.PI + .75, 30, 12, I.green);
    c.fillStyle = I.blue; c.beginPath(); c.moveTo(-28, -36); c.quadraticCurveTo(-10, -34, -1, -23); c.quadraticCurveTo(8, -38, 27, -40); c.quadraticCurveTo(16, -28, 8, -18); c.lineTo(15, -4); c.lineTo(3, -12); c.lineTo(-7, -2); c.lineTo(-5, -16); c.quadraticCurveTo(-16, -27, -28, -36); c.fill();
  } else if (f === 39) { // yaz: güneş ve deniz
    for (let k = 0; k < 12; k++) { c.save(); c.translate(0, -10); c.rotate(k * TAU / 12); c.fillStyle = I.red; c.beginPath(); c.moveTo(-4, -20); c.lineTo(0, -31); c.lineTo(4, -20); c.fill(); c.restore(); }
    dot(c, 0, -10, 17, I.red); dot(c, 0, -10, 12, bg); dot(c, 0, -10, 9.5, I.gold);
    for (let k = 0; k < 2; k++) curve(c, I.blue, 5, [-26 + k * 5, 30 + k * 11, -17 + k * 4, 22 + k * 11, -8 + k * 2, 30 + k * 11, 1, 38 + k * 11, 9 - k * 2, 30 + k * 11, 17 - k * 3, 23 + k * 11, 26 - k * 5, 30 + k * 11]);
  } else if (f === 40) { // sonbahar: çınar yaprağı
    c.fillStyle = I.red; c.beginPath(); const p = [[0, -42], [8, -24], [20, -30], [18, -14], [33, -10], [22, 2], [28, 14], [10, 12], [3, 22], [-3, 22], [-10, 12], [-28, 14], [-22, 2], [-33, -10], [-18, -14], [-20, -30], [-8, -24]];
    p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.lineJoin = 'round'; c.fill(); c.strokeStyle = I.red; c.lineWidth = 4; c.stroke();
    curve(c, bg, 2.4, [0, -30, 0, 0, 0, 18]); curve(c, bg, 2.2, [0, 6, -8, 0, -20, -8]); curve(c, bg, 2.2, [0, 6, 8, 0, 20, -8]); curve(c, I.red, 5, [0, 20, 2, 34, 8, 42]);
  } else { // kış: kar ve çam
    c.fillStyle = I.green; for (const [y, w] of [[-34, 15], [-16, 22], [4, 29]]) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + 26); c.quadraticCurveTo(0, y + 20, -w, y + 26); c.closePath(); c.fill(); }
    c.fillStyle = I.black; c.fillRect(-3.5, 28, 7, 13);
    c.strokeStyle = bg; c.lineWidth = 3.6; c.lineCap = 'round'; for (const [y, w] of [[-34, 15], [-16, 22], [4, 29]]) { c.beginPath(); c.moveTo(-w * .16, y + 6); c.lineTo(-w * .74, y + 21); c.stroke(); }
    for (const [x, y] of [[-26, -22], [25, -26], [-29, 6], [31, 0], [17, -42]]) dot(c, x, y, 3.2, I.blue);
  }
  c.restore();
}
// ---- Çini motifleri ----
function lale(c, x, y, s, I, bg) { c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = I.red; c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-11, 8, -12, -4, -9.5, -12); c.quadraticCurveTo(-5.5, -8, -4, -4.5); c.quadraticCurveTo(-2.6, -11, 0, -15); c.quadraticCurveTo(2.6, -11, 4, -4.5); c.quadraticCurveTo(5.5, -8, 9.5, -12); c.bezierCurveTo(12, -4, 11, 8, 0, 9); c.fill();
  c.fillStyle = bg; c.beginPath(); c.moveTo(0, 5.5); c.quadraticCurveTo(-3.2, -1, 0, -7); c.quadraticCurveTo(3.2, -1, 0, 5.5); c.fill();
  c.strokeStyle = I.blue; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 9.5); c.lineTo(0, 15); c.stroke(); c.restore(); }
function benek(c, x, y, r, a, b, bg) { dot(c, x, y, r, a); dot(c, x, y + r * .16, r * .66, bg); dot(c, x, y + r * .28, r * .44, b); }
function servi(c, x, y, h, w, I, bg, red) { c.save(); c.translate(x, y); c.fillStyle = red ? I.red : I.gold; c.beginPath(); c.moveTo(0, -h / 2); c.bezierCurveTo(w * .62, -h * .16, w * .62, h * .3, 0, h * .36); c.bezierCurveTo(-w * .62, h * .3, -w * .62, -h * .16, 0, -h / 2); c.fill(); c.strokeStyle = I.blue; c.lineCap = 'round'; c.lineWidth = Math.max(2.2, w * .15); c.beginPath(); c.moveTo(0, -h * .2); c.lineTo(0, h * .5); c.stroke(); c.lineWidth = Math.max(1.6, w * .1); c.strokeStyle = bg; if (w > 16) for (let k = 0; k < 3; k++) { const yy = -h * .1 + k * h * .13; c.beginPath(); c.moveTo(-w * .24, yy - h * .05); c.lineTo(0, yy + h * .02); c.lineTo(w * .24, yy - h * .05); c.stroke(); } c.restore(); }
function star8(c, x, y, r, f) { c.fillStyle = f; c.save(); c.translate(x, y); for (let k = 0; k < 2; k++) { c.rotate(Math.PI / 4 * k); c.fillRect(-r * .72, -r * .72, r * 1.44, r * 1.44); } c.restore(); }
function karanfil(c, x, y, s, I, bg) { c.save(); c.translate(x, y); c.scale(s, s); curve(c, I.green, 4, [0, 44, 3, 26, 0, 6]); leaf(c, 1, 34, -.7, 24, 6.5, I.green); leaf(c, 1, 38, Math.PI + .7, 24, 6.5, I.green);
  c.fillStyle = I.red; for (let k = -3; k <= 3; k++) { c.save(); c.translate(0, 6); c.rotate(k * .4); c.beginPath(); c.moveTo(0, 0); c.lineTo(-8.5, -34); c.lineTo(-4.2, -39); c.lineTo(0, -34.5); c.lineTo(4.2, -39); c.lineTo(8.5, -34); c.closePath(); c.fill(); c.restore(); }
  c.strokeStyle = bg; c.lineWidth = 2; for (let k = -2.5; k <= 2.5; k++) { c.beginPath(); c.moveTo(Math.sin(k * .4) * 9, 6 - Math.cos(k * .4) * 9); c.lineTo(Math.sin(k * .4) * 33, 6 - Math.cos(k * .4) * 33); c.stroke(); }
  c.fillStyle = I.blue; c.beginPath(); c.moveTo(-8, 1); c.quadraticCurveTo(0, 18, 8, 1); c.quadraticCurveTo(0, -5, -8, 1); c.fill(); c.restore(); }
function saz(c, x, y, s, I, bg) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = I.green; c.beginPath(); c.moveTo(-22, 46); c.bezierCurveTo(-40, 8, -14, -34, 26, -46); c.bezierCurveTo(30, -6, 20, 34, -22, 46); c.fill();
  curve(c, bg, 3.4, [-20, 43, -4, 6, 20, -36]); for (let k = 0; k < 4; k++) { const t = k / 4, px = -14 + t * 28, py = 28 - t * 52; curve(c, bg, 2.4, [px, py, px - 6, py - 2, px - 13 + t * 5, py - 11]); curve(c, bg, 2.4, [px, py, px + 6, py + 3, px + 12 - t * 5, py - 4]); } dot(c, -21, 45, 4.5, I.blue); c.restore(); }

function frame(c, I) { c.strokeStyle = I.blue; c.lineJoin = 'round'; c.lineWidth = 6; rr(c, 20, 23, 60, 82, 7); c.stroke(); c.lineWidth = 2.4; rr(c, 29, 32, 42, 64, 3); c.stroke(); for (const [x, y] of [[20, 23], [80, 23], [20, 105], [80, 105]]) dot(c, x, y, 5.6, I.blue); }

// Bir taş yüzünü 100x128 birimlik alana çizer
function drawFace(c, f, set, I, bg, index) {
  const fam = Engine.famOf(f), n = f % 9 + 1;
  if (fam === 5) return bonus(c, f, I, bg);
  const idx = index && set !== 'sade' && (fam < 3 || fam === 3 && set === 'geleneksel');
  const b = idx ? { x: 25, y: 22, w: 64, h: 94 } : { x: 17, y: 15, w: 66, h: 98 };
  const col = fam === 0 ? I.red : fam === 1 ? I.blue : fam === 2 ? I.green : I.black;
  if (set === 'sade') {
    if (fam < 3) {
      letter(c, String(n), 50, 47, 82, col);
      if (fam === 0) { c.fillStyle = col; c.save(); c.translate(50, 103); c.rotate(Math.PI / 4); c.fillRect(-9.5, -9.5, 19, 19); c.restore(); }
      else if (fam === 1) { dot(c, 50, 103, 13, col); dot(c, 50, 103, 5.5, bg); }
      else for (let k = -1; k < 2; k++) { c.fillStyle = col; rr(c, 50 + k * 13 - 4, 90, 8, 26, 4); c.fill(); }
    } else if (fam === 3) {
      const d = Engine.WIND_DIR[f]; letter(c, WTR[f - 27], 50, 64, 62, I.black);
      c.save(); c.translate(50, 64); c.rotate(d * Math.PI / 2); const r = d % 2 ? 42 : 55; c.fillStyle = I.red; c.beginPath(); c.moveTo(-15, -r); c.lineTo(15, -r); c.lineTo(0, -r + 14); c.closePath(); c.fill(); c.restore();
    } else if (f === 33) frame(c, I);
    else { c.save(); c.translate(50, 64); c.fillStyle = f === 31 ? I.red : I.green; c.beginPath(); c.moveTo(0, -46); c.lineTo(34, 0); c.lineTo(0, 46); c.lineTo(-34, 0); c.closePath(); c.fill(); c.fillStyle = bg; c.beginPath(); c.moveTo(0, -20); c.lineTo(15, 0); c.lineTo(0, 20); c.lineTo(-15, 0); c.closePath(); c.fill(); c.restore(); }
    return;
  }
  if (idx) letter(c, fam === 3 ? WTR[f - 27] : String(n), 14.5, 17.5, 28, col, '700');
  if (set === 'cini') {
    const at = PIPS[n];
    if (fam === 0) { if (n === 1) { lale(c, b.x + b.w / 2, b.y + b.h * .46, 2.9, I, bg); leaf(c, b.x + b.w / 2, b.y + b.h * .93, -.75, 28, 8, I.green); leaf(c, b.x + b.w / 2, b.y + b.h * .93, Math.PI + .75, 28, 8, I.green); } else at.forEach(p => lale(c, b.x + p[0] * b.w, b.y + p[1] * b.h, { 2: 1.45, 3: 1.2, 4: 1.35, 5: 1.12, 6: 1.02, 7: .84, 8: .84, 9: .84 }[n], I, bg)); }
    else if (fam === 1) { if (n === 1) { benek(c, b.x + b.w / 2, b.y + b.h / 2, 32, I.blue, I.red, bg); for (let k = 0; k < 10; k++) dot(c, b.x + b.w / 2 + Math.cos(k * TAU / 10) * 39, b.y + b.h / 2 + Math.sin(k * TAU / 10) * 39, 3.2, I.gold); } else at.forEach((p, k) => benek(c, b.x + p[0] * b.w, b.y + p[1] * b.h, PIPR[n], k % 2 ? I.gold : I.blue, k % 2 ? I.blue : I.gold, bg)); }
    else if (fam === 2) { if (n === 1) servi(c, b.x + b.w / 2, b.y + b.h / 2, 96, 44, I, bg); else at.forEach((p, k) => servi(c, b.x + p[0] * b.w, b.y + p[1] * b.h, { 2: 44, 3: 38, 4: 42, 5: 33, 6: 32, 7: 25, 8: 25, 9: 31 }[n], { 2: 22, 3: 19, 4: 21, 5: 19, 6: 17, 7: 15, 8: 15, 9: 15.5 }[n], I, bg, PIPCOL[n][k] === 'red' && n % 2 === 1)); }
    else if (fam === 3) { const d = Engine.WIND_DIR[f]; star8(c, 50, 64, 40, I.blue); star8(c, 50, 64, 34.5, bg); star8(c, 50, 64, 31, I.gold); dot(c, 50, 64, 26, bg); letter(c, WTR[f - 27], 50, 64, 40, I.blue); c.save(); c.translate(50, 64); c.rotate(d * Math.PI / 2); c.fillStyle = I.red; const r = d % 2 ? 45 : 57; c.beginPath(); c.moveTo(-9, -r); c.lineTo(9, -r); c.lineTo(0, -r + 11); c.closePath(); c.fill(); c.restore(); }
    else if (f === 31) karanfil(c, 50, 64, 1.12, I, bg); else if (f === 32) saz(c, 49, 64, 1.06, I, bg); else { frame(c, I); star8(c, 50, 64, 14, I.gold); star8(c, 50, 64, 7, bg); }
    return;
  }
  if (fam === 0) { glyph(c, NUM[n - 1], b.x + b.w / 2, b.y + b.h * .22, b.w * .86, b.h * .44, n === 1 ? I.black : I.black); glyph(c, '萬', b.x + b.w / 2, b.y + b.h * .74, b.w * .94, b.h * .52, I.red); }
  else if (fam === 1) { if (n === 1) bigCoin(c, b.x + b.w / 2, b.y + b.h / 2, 36, I, bg); else PIPS[n].forEach((p, k) => coin(c, b.x + p[0] * b.w, b.y + p[1] * b.h, PIPR[n], I[PIPCOL[n][k]], bg)); }
  else if (fam === 2) {
    const S = (u, v, h, w, k, a) => stick(c, b.x + u * b.w, b.y + v * b.h, h, w, I[k], bg, a);
    if (n === 1) bird(c, { x: b.x - 4, y: b.y, w: b.w + 8, h: b.h }, I, bg);
    else if (n === 2) { S(.5, .23, 45, 15, 'green'); S(.5, .77, 45, 15, 'blue'); }
    else if (n === 3) { S(.5, .23, 45, 15, 'blue'); S(.2, .77, 45, 15, 'green'); S(.8, .77, 45, 15, 'green'); }
    else if (n === 4) { S(.2, .23, 45, 15, 'green'); S(.8, .23, 45, 15, 'blue'); S(.2, .77, 45, 15, 'blue'); S(.8, .77, 45, 15, 'green'); }
    else if (n === 5) { S(.12, .22, 43, 14, 'green'); S(.88, .22, 43, 14, 'blue'); S(.5, .5, 45, 14, 'red'); S(.12, .78, 43, 14, 'blue'); S(.88, .78, 43, 14, 'green'); }
    else if (n === 6) for (let k = 0; k < 6; k++) S(G3[k % 3], k < 3 ? .23 : .77, 44, 14, k < 3 ? 'green' : 'blue');
    else if (n === 7) { S(.5, .12, 28, 13, 'red'); for (let k = 0; k < 6; k++) S(G3[k % 3], k < 3 ? .5 : .87, 31, 13, k % 3 === 1 ? 'blue' : 'green'); }
    else if (n === 8) { for (const [v, q] of [[.25, 1], [.75, -1]]) { S(.08, v, 44, 12.5, 'green'); S(.92, v, 44, 12.5, 'green'); S(.36, v, 42, 12.5, 'blue', q * .42); S(.64, v, 42, 12.5, 'blue', -q * .42); } }
    else for (let k = 0; k < 9; k++) S(G3[k % 3], [.13, .5, .87][Math.floor(k / 3)], 31, 13, ['green', 'red', 'blue'][k % 3]);
  }
  else if (fam === 3) glyph(c, WCH[f - 27], b.x + b.w / 2, b.y + b.h / 2, b.w * .96, b.h * .82, f === 27 || f === 29 ? I.blue : I.black);
  else if (f === 31) glyph(c, '中', 50, 64, 64, 92, I.red); else if (f === 32) glyph(c, '發', 50, 64, 74, 88, I.green); else frame(c, I);
}

// ---- Doku üreticileri ----
function noiseCanvas(n, fn, seed) { const c = mk(n, n), x = c.getContext('2d'), d = x.createImageData(n, n), r = Engine.rng(seed); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = fn(i, j, r), k = (j * n + i) * 4; d.data[k] = v[0]; d.data[k + 1] = v[1]; d.data[k + 2] = v[2]; d.data[k + 3] = v[3]; } x.putImageData(d, 0, 0); return c; }
function texture(c, kind, w, h, seed, dark) {
  const r = Engine.rng(seed);
  if (kind === 'bone') { c.strokeStyle = 'rgba(150,115,60,.075)'; for (let k = 0; k < 9; k++) { const x = r() * w; c.lineWidth = (.4 + r() * 1.6) * w / 60; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + (r() - .5) * w * .2, h * .3, x + (r() - .5) * w * .2, h * .7, x + (r() - .5) * w * .15, h); c.stroke(); } }
  if (kind === 'jade') for (let k = 0; k < 7; k++) { const x = r() * w, y = r() * h, q = w * (.2 + r() * .45), g = c.createRadialGradient(x, y, 0, x, y, q), a = r() < .5 ? '255,255,255' : '70,140,100'; g.addColorStop(0, 'rgba(' + a + ',.2)'); g.addColorStop(1, 'rgba(' + a + ',0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  if (kind === 'wood') { const o = r() * 40; for (let k = 0; k < 16; k++) { const x = (k + r()) * w / 16; c.strokeStyle = dark ? 'rgba(190,150,120,' + (.03 + r() * .07) + ')' : 'rgba(130,80,30,' + (.05 + r() * .12) + ')'; c.lineWidth = (.5 + r() * 1.5) * w / 50; c.beginPath(); c.moveTo(x, 0); c.bezierCurveTo(x + Math.sin(o + k * .5) * w * .1, h * .35, x + Math.sin(o + k * .5 + 1) * w * .1, h * .65, x + Math.sin(o + k * .4) * w * .05, h); c.stroke(); } }
}

// ---- Taş sprite'ları ----
// Döndürür: { w, h, ex, ey, pad, tiles[42], shadow, dim, glow, back }
function makeTiles(w, dpr, look) {
  const W = Math.round(w * dpr), H = Math.round(w * ASPECT * dpr), E = Math.max(3, Math.round(W * .15)), EX = Math.round(E * .62), EY = E;
  const m = byId(MATERIALS, look.material), bk = byId(BACKS, look.back), rad = W * .135, g = Math.max(.5, W * .012);
  const I = look.faces === 'cini' ? (m.dark ? INK.ciniDark : INK.cini) : (m.dark ? INK.dark : INK.light);
  const body = seed => {
    const cv = mk(W + EX, H + EY), c = cv.getContext('2d');
    const split = Math.round(E * .5);
    for (let k = E; k >= 1; k--) {
      const t = k / E, x = g + EX * t, y = g + EY * t, lower = k > E - split, cc = lower ? bk.c : m.side;
      const gr = c.createLinearGradient(W, 0, 0, H + EY); gr.addColorStop(0, cc[0]); gr.addColorStop(.55, cc[1]); gr.addColorStop(1, cc[1]);
      c.fillStyle = gr; rr(c, x, y, W - 2 * g, H - 2 * g, rad); c.fill();
    }
    c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = Math.max(1, dpr * .5); rr(c, g + EX * .5, g + EY * .5, W - 2 * g, H - 2 * g, rad); c.stroke();
    c.save(); rr(c, g, g, W - 2 * g, H - 2 * g, rad); c.clip();
    const gr = c.createLinearGradient(0, 0, W * .6, H); gr.addColorStop(0, m.face[0]); gr.addColorStop(1, m.face[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    if (m.tex) texture(c, m.tex, W, H, seed, m.dark);
    // pah: sol üstte ışık, sağ altta gölge
    const bw = Math.max(1.4, W * .045);
    c.lineWidth = bw * 2; c.strokeStyle = m.dark ? 'rgba(0,0,0,.4)' : 'rgba(90,60,20,.17)'; rr(c, g - bw * .7, g - bw * .7, W - 2 * g + bw * .2, H - 2 * g + bw * .2, rad); c.stroke();
    c.lineWidth = bw * 1.5; c.strokeStyle = m.dark ? 'rgba(255,235,215,.2)' : 'rgba(255,255,255,.95)'; rr(c, g + bw * .35, g + bw * .35, W + bw * 3, H + bw * 3, rad); c.stroke();
    if (m.gloss > .4) { const q = c.createLinearGradient(0, 0, W * .9, H * .5); q.addColorStop(0, 'rgba(255,255,255,' + (m.dark ? .13 : .4) * m.gloss + ')'); q.addColorStop(.42, 'rgba(255,255,255,' + (m.dark ? .04 : .12) * m.gloss + ')'); q.addColorStop(.43, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H); }
    c.restore();
    c.strokeStyle = m.dark ? 'rgba(0,0,0,.6)' : 'rgba(80,55,25,.34)'; c.lineWidth = Math.max(.75, dpr * .4); rr(c, g, g, W - 2 * g, H - 2 * g, rad); c.stroke();
    return cv;
  };
  const bodies = [11, 23, 37, 51].map(body), bg = m.dark ? '#3f3734' : m.face[0], sc = W / FW;
  const face = f => {
    const ink = mk(W, H), x = ink.getContext('2d'); x.scale(sc, sc); x.translate(50, 64); x.scale(.95, .95); x.translate(-50, -64); drawFace(x, f, look.faces, I, bg, look.index);
    const cv = mk(W + EX, H + EY), c = cv.getContext('2d'); c.drawImage(bodies[f % 4], 0, 0);
    // oyma etkisi: harfin altına ince ışık
    const lt = mk(W, H), q = lt.getContext('2d'); q.drawImage(ink, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = m.dark ? '#000' : '#fff'; q.fillRect(0, 0, W, H);
    const o = Math.max(.6, W * .011); c.globalAlpha = m.dark ? .6 : .9; c.drawImage(lt, o, o); c.globalAlpha = 1; c.drawImage(ink, 0, 0);
    return cv;
  };
  const cache = new Array(42);
  const sil = (col, grow) => { const cv = mk(W + EX, H + EY), c = cv.getContext('2d'); c.fillStyle = col; for (let k = E; k >= 0; k--) { rr(c, g + EX * k / E, g + EY * k / E, W - 2 * g, H - 2 * g, rad); c.fill(); } return cv; };
  // yumuşak gölge: birçok saydam katmanla, filtre kullanmadan (Safari canvas filter desteklemez)
  const sp = Math.round(W * .3), shadow = mk(W + EX + sp * 2, H + EY + sp * 2);
  { const c = shadow.getContext('2d'), N = 14; for (let k = 0; k < N; k++) { const s = sp * .62 * (1 - 2 * k / (N - 1)); c.fillStyle = 'rgba(20,6,4,.066)'; rr(c, sp + EX * .75 - s, sp + EY * .8 - s, W + s * 2, H + s * 2, rad + Math.max(0, s)); c.fill(); } }
  const line = col => { const cv = mk(W + 8 * dpr, H + 8 * dpr), c = cv.getContext('2d'); const o = 4 * dpr, q = Math.max(2.6 * dpr, W * .065); rr(c, o + g, o + g, W - 2 * g, H - 2 * g, rad); c.strokeStyle = 'rgba(12,30,24,.75)'; c.lineWidth = q + 2 * dpr; c.stroke(); c.strokeStyle = col; c.lineWidth = q; c.stroke(); return cv; };
  const back = (() => { const cv = mk(W + EX, H + EY), c = cv.getContext('2d'); c.drawImage(bodies[0], 0, 0); c.save(); rr(c, g, g, W - 2 * g, H - 2 * g, rad); c.clip(); const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, bk.c[0]); gr.addColorStop(1, bk.c[1]); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.restore(); return cv; })();
  return { w: W, h: H, ex: EX, ey: EY, pad: sp, bodies, shadow, back, dim: sil(m.dark ? '#050303' : '#2a1614'), white: sil('#fff'), line, all: cache, get: f => cache[f] || (cache[f] = face(f)) };
}

// ---- Masa ----
function hexA(h, a) { const n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
function drawTable(cv, w, h, dpr, id) {
  const t = byId(TABLES, id), q = Math.min(dpr, 2); cv.width = Math.round(w * q); cv.height = Math.round(h * q);
  const c = cv.getContext('2d'); c.scale(q, q); c.fillStyle = t.base; c.fillRect(0, 0, w, h);
  const r = Engine.rng(77);
  if (t.kind === 'felt') {
    const n = noiseCanvas(256, (i, j, r) => { const v = r(); return v < .5 ? [0, 0, 0, v * 44] : [255, 240, 225, (v - .5) * 30]; }, 5);
    c.save(); c.scale(.75, .75); c.fillStyle = c.createPattern(n, 'repeat'); c.fillRect(0, 0, w * 1.4, h * 1.4); c.restore();
    c.lineWidth = .55; for (let k = 0; k < w * h / 260; k++) { const x = r() * w, y = r() * h, a = r() * TAU, l = 2 + r() * 5; c.strokeStyle = r() < .5 ? hexA(t.light, .3) : hexA(t.deep, .34); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a) * l * .5 + (r() - .5) * 2, y + Math.sin(a) * l * .5 + (r() - .5) * 2, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
  } else if (t.kind === 'linen') {
    for (let y = 0; y < h; y += 1.6) { c.fillStyle = r() < .5 ? hexA(t.light, .1 + r() * .3) : hexA(t.deep, .05 + r() * .2); c.fillRect(0, y, w, .4 + r() * .8); }
    for (let x = 0; x < w; x += 1.6) { c.fillStyle = r() < .5 ? hexA(t.light, .1 + r() * .3) : hexA(t.deep, .05 + r() * .2); c.fillRect(x, 0, .4 + r() * .8, h); }
  } else if (t.kind === 'wood') {
    const bw = Math.max(92, w / 4); for (let b = 0, x = 0; x < w; b++, x += bw) { c.save(); c.beginPath(); c.rect(x, 0, bw, h); c.clip(); c.fillStyle = b % 2 ? hexA(t.light, .17) : hexA(t.deep, .16); c.fillRect(x, 0, bw, h);
      const kx = x + bw * (.2 + r() * .6), ky = r() * h; for (let k = 0; k < 44; k++) { const x0 = x + (k + r()) * bw / 44, pull = Math.exp(-Math.pow((x0 - kx) / (bw * .22), 2)) * bw * .16 * Math.sign(x0 - kx || 1); c.strokeStyle = r() < .3 ? hexA(t.light, .1 + r() * .18) : hexA(t.deep, .12 + r() * .34); c.lineWidth = .4 + r() * 1.3; c.beginPath(); c.moveTo(x0, 0); c.bezierCurveTo(x0 + (r() - .5) * 6, ky - 190, x0 + pull, ky - 60, x0 + pull, ky); c.bezierCurveTo(x0 + pull, ky + 60, x0 + (r() - .5) * 6, ky + 190, x0 + (r() - .5) * 8, h); c.stroke(); }
      c.restore(); c.fillStyle = 'rgba(0,0,0,.34)'; c.fillRect(x - .7, 0, 1.4, h); c.fillStyle = 'rgba(255,220,180,.09)'; c.fillRect(x + .8, 0, 1, h); }
  } else {
    const s = 78, x0 = (w % s) / 2 - s, L = hexA('#cfe6f2', .17), K = hexA(t.deep, .5);
    for (let y = -s / 2; y < h + s; y += s) for (let x = x0; x < w + s; x += s) { c.save(); c.translate(x + s / 2, y + s / 2);
      c.strokeStyle = L; c.lineWidth = 1.5; c.beginPath(); for (let k = 0; k < 16; k++) { const a = k * TAU / 16 + TAU / 32 * 0, q = k % 2 ? s * .335 : s * .47; k ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fillStyle = K; c.fill(); c.stroke();
      petals(c, 0, 0, 8, s * .27, 6, hexA('#cfe6f2', .13), 0); dot(c, 0, 0, 4.5, hexA('#ff9a80', .5)); c.restore();
      c.save(); c.translate(x, y); petals(c, 0, 0, 4, s * .19, 5.5, hexA('#7fd0d4', .2), Math.PI / 4); dot(c, 0, 0, 3, L); c.restore(); }
  }
  // pencereden düşen ışık ve köşelerde kararma
  c.save(); c.translate(w * .1, -h * .05); c.transform(1, .34, -.3, 1, 0, 0); const pw = Math.max(w * .3, 120), ph = Math.max(h * .3, 200);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 5; k++) { c.fillStyle = 'rgba(255,232,200,' + (t.kind === 'linen' ? .035 : .017) + ')'; const e = 9 - k * 4.5; c.fillRect(i * pw * 1.12 - e, j * ph * 1.08 - e, pw + 2 * e, ph + 2 * e); } c.restore();
  const v = c.createRadialGradient(w * .42, h * .36, Math.min(w, h) * .3, w * .5, h * .5, Math.hypot(w, h) * .62); v.addColorStop(0, hexA(t.deep, 0)); v.addColorStop(1, hexA(t.deep, t.kind === 'linen' ? .5 : .85)); c.fillStyle = v; c.fillRect(0, 0, w, h);
}

// ---- Simgeler: 24 birimlik kare, çizgi kalınlığı 2 ----
const ICON = {
  back: 'M15 5 8 12l7 7', menu: 'M4 7h16M4 12h16M4 17h16', undo: 'M8 5 3.5 9.5 8 14M4 9.5h9.5a5.5 5.5 0 0 1 0 11H9',
  hint: 'M9.5 18.5h5M10.5 21.5h3M8.2 14.2a6.3 6.3 0 1 1 7.6 0c-.8.6-1.3 1.300-1.300 2.300h-5c0-1-.5-1.700-1.300-2.300z',
  shuffle: 'M3 7h3.500c4.500 0 6.500 10 11 10H21M3 17h3.500c1.700 0 3-1.400 4.100-3.100M13.500 10C14.600 8.300 15.800 7 17.500 7H21M18.300 4.200 21 7l-2.700 2.800M18.300 14.200 21 17l-2.700 2.800',
  look: 'M12 3a9 9 0 1 0 0 18c1.600 0 2.200-1 1.700-2.200-.7-1.700.3-3.300 2.200-3.300H18a3 3 0 0 0 3-3C21 7 17 3 12 3zM7.500 12h.01M9.500 7.800h.01M14.500 7.500h.01',
  stats: 'M5 20v-7M12 20V4M19 20v-10', sound: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.300a8 8 0 0 1 0 11.400', mute: 'M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5',
  help: 'M9 9.200a3.100 3.100 0 1 1 4.500 2.800c-1 .5-1.500 1.200-1.500 2.300M12 18h.01', close: 'M6 6l12 12M18 6 6 18', home: 'M4 11.500 12 4l8 7.500M6.500 9.500V20h11V9.500', again: 'M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4h-4', plus: 'M12 5v14M5 12h14', check: 'M5 12.500l4.500 4.500L19 7.500'
};
function icon(c, name, x, y, s, col, w) { c.save(); c.translate(x - s / 2, y - s / 2); c.scale(s / 24, s / 24); c.strokeStyle = col; c.lineWidth = w || 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(path(ICON[name])); c.restore(); }

root.Art = { MATERIALS, BACKS, FACES, TABLES, ASPECT, byId, mk, rr, dot, ring, drawFace, makeTiles, drawTable, icon, hexA, leaf, petals };
})(typeof window !== 'undefined' ? window : globalThis);
