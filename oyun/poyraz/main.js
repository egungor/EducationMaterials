/* Poyraz: ekranlar, dokunma, animasyon ve kayıt. Bütün arayüz tek bir canvas üzerine çizilir. */
(function (root) {
'use strict';
const { Game, famOf, RULE } = Engine, A = Art, { rr, icon, hexA } = Art;
const cvB = document.getElementById('table'), cv = document.getElementById('game'), live = document.getElementById('live');
const c = cv.getContext('2d');
const now = () => performance.now();
const calm = !!(root.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

// ================= Kayıt =================
const KEY = 'poyraz.v1';
const fresh = () => ({ v: 1, ts: 0, look: { faces: 'geleneksel', material: 'kemik', back: 'zumrut', table: 'visne', index: true }, opt: { sound: true, showFree: true }, seen: { wind: false, classic: false }, last: { classic: 'firildak', wind: 'ada' }, games: { classic: null, wind: null }, stats: { classic: {}, wind: {} } });
function mix(o) { const f = fresh(); if (!o || o.v !== 1) return f; for (const k in f) if (o[k] !== undefined) f[k] = (typeof f[k] === 'object' && f[k] && k !== 'games') ? Object.assign(f[k], o[k]) : o[k]; return f; }
let store = (() => { try { return mix(JSON.parse(localStorage.getItem(KEY))); } catch (e) { return fresh(); } })();
let dirty = false, cloud = null, cloudTimer = 0;
function persist() {
  dirty = true; store.ts = Date.now();
  if (G && !tut) store.games[G.mode] = G.left() ? G.save() : null;
  try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {}
  if (cloud) { clearTimeout(cloudTimer); cloudTimer = setTimeout(pushCloud, 2500); }
}
let pushing = false;
function pushCloud() { clearTimeout(cloudTimer); if (!cloud || pushing) return; pushing = true; const ts = store.ts; cloud.set({ json: JSON.stringify(store), ts: ts }).catch(() => {}).then(() => { pushing = false; if (store.ts !== ts) cloudTimer = setTimeout(pushCloud, 2500); }); }
function better(a, b, low) { return a === undefined ? b : b === undefined ? a : low ? Math.min(a, b) : Math.max(a, b); }
function mergeStat(a, b) { const r = Object.assign({}, a); for (const k of ['played', 'won', 'bestScore', 'bestChain', 'blades']) { const v = better(a[k], b[k]); if (v !== undefined) r[k] = v; } const t = better(a.bestTime, b.bestTime, true); if (t !== undefined) r.bestTime = t; if (a.lay || b.lay) { r.lay = {}; for (const id of Object.keys(Object.assign({}, a.lay, b.lay))) r.lay[id] = mergeStat((a.lay || {})[id] || {}, (b.lay || {})[id] || {}); } return r; }
// Kişiye özel bulut kaydı: varsa cihazlar arasında ve uygulama temizlense de korunur
async function linkCloud() {
  try {
    if (!root.claude || !claude.use) return;
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const doc = db.doc('data/users/' + id + '/poyraz'), s = await doc.get(); cloud = doc;
    if (s.exists) {
      const o = mix(JSON.parse(s.data().json)), st = { classic: mergeStat(store.stats.classic, o.stats.classic), wind: mergeStat(store.stats.wind, o.stats.wind) };
      if (o.ts > store.ts && !dirty) { store = o; store.stats = st; try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} Sound.set(store.opt.sound); applyLook(); }
      else store.stats = st;
    }
    if (dirty) pushCloud();
  } catch (e) {}
}

// ================= Ekran =================
// Masa elle seçilmediyse sitenin temasına uyar: koyuda Vişne, açıkta Keten. Elle seçilen masa her temada kalır.
const sysLight = root.matchMedia ? matchMedia('(prefers-color-scheme: light)') : null;
function siteLight() { let t = null; try { t = localStorage.getItem('rt-doc-theme'); } catch (e) {} return t === 'light' || (t !== 'dark' && !!(sysLight && sysLight.matches)); }
if (store.look.own === undefined) store.look.own = store.look.table !== 'visne'; // eski kayıt: varsayılandan farklı masa elle seçilmiştir
function themeTable() { if (!store.look.own) store.look.table = siteLight() ? 'keten' : 'visne'; }
themeTable();
function followTheme() { const t = store.look.table; themeTable(); if (t !== store.look.table && W) applyLook(true); }
let W = 0, H = 0, dpr = 1, safeB = 0, T = A.byId(A.TABLES, store.look.table);
let screen = 'home', sheet = null, sheetP = 0, G = null, tut = null, L = null;
const tweens = []; let raf = 0, nap = 0, hits = [], down = null, lastTick = 0;
function wake() { if (!raf) raf = requestAnimationFrame(frame); }
const E = { out: p => 1 - Math.pow(1 - p, 3), inout: p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2, in: p => p * p, back: p => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2), lin: p => p };
function anim(dur, fn, o) { o = o || {}; const a = { t: now() + (calm ? 0 : o.delay || 0), d: calm ? 1 : dur, fn, e: E[o.ease || 'out'], done: o.done, tag: o.tag, g: o.tag === 'sheet' || o.tag === 'spin' ? null : G }; /* g: oyun değişince sahipsiz kalan animasyon düşer */ if (o.tag) for (let i = tweens.length - 1; i >= 0; i--) if (tweens[i].tag === o.tag) tweens.splice(i, 1); tweens.push(a); wake(); return a; }
const after = (ms, fn) => anim(ms, () => {}, { done: fn });
function frame() {
  raf = 0; const t = now();
  for (const a of tweens.slice()) { if (a.g && a.g !== G) { const i = tweens.indexOf(a); if (i >= 0) tweens.splice(i, 1); continue; } if (t < a.t || !tweens.includes(a)) continue; const p = Math.min(1, (t - a.t) / a.d); a.fn(a.e(p)); if (p >= 1) { const i = tweens.indexOf(a); if (i >= 0) tweens.splice(i, 1); if (a.done) a.done(); } }
  draw(); clearTimeout(nap);
  if (scroll.v || tweens.some(a => a.t <= t)) wake(); else if (tweens.length) nap = setTimeout(wake, Math.max(1, Math.min(...tweens.map(a => a.t)) - now())); // bekleyen animasyon varken boşuna çizme
}
function resize() {
  const w = root.innerWidth, h = root.innerHeight; if (!w || !h) return;
  W = w; H = h; dpr = Math.min(3, root.devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  try { safeB = parseFloat(getComputedStyle(document.body).paddingBottom) || 0; } catch (e) { safeB = 0; }
  view.s = 1; view.x = view.y = 0; paintTable(); L = null; wake();
}
function paintTable() { T = A.byId(A.TABLES, store.look.table); A.drawTable(cvB, W, H, dpr, T.id); cvB.style.width = W + 'px'; cvB.style.height = H + 'px'; document.documentElement.style.background = T.deep; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = T.deep; document.documentElement.style.colorScheme = T.id === 'keten' ? 'light' : 'dark'; }
function applyLook(table) { if (table !== false) paintTable(); L = null; tileCache.forEach(freeTiles); tileCache.clear(); wake(); }
// iOS'ta tuval belleği geç boşalır, bu yüzden kullanılmayan taş resimleri elle bırakılır
function freeTiles(t) { for (const q of [...t.bodies, ...t.all, t.shadow, t.back, t.dim, t.white, t.line1]) if (q) q.width = q.height = 0; }
const tileCache = new Map();
function tiles(w, look) { look = look || store.look; const k = [w.toFixed(2), look.faces, look.material, look.back, look.index].join('|'); let t = tileCache.get(k); if (!t) { if (tileCache.size > 14) for (const [q, o] of tileCache) if (!L || o !== L.t) { tileCache.delete(q); freeTiles(o); break; } t = A.makeTiles(w, dpr, look); t.line1 = t.line(T.key); tileCache.set(k, t); } return t; }
const px = v => Math.round(v * dpr) / dpr;
function img(s, x, y) { c.drawImage(s, px(x), px(y), s.width / dpr, s.height / dpr); }

// ================= Yazı =================
const FT = { y: '400 %px "Yeseva One", serif', m: '500 %px "Alegreya Sans", sans-serif', b: '700 %px "Alegreya Sans", sans-serif' };
function font(f, s) { c.font = FT[f].replace('%', s); }
function txt(s, x, y, size, col, f, al) { font(f || 'm', size); c.fillStyle = col; c.textAlign = al || 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); }
function wrap(s, w, size, f) { font(f || 'm', size); const out = []; let l = ''; for (const q of s.split(' ')) { const t = l ? l + ' ' + q : q; if (l && c.measureText(t).width > w) { out.push(l); l = q; } else l = t; } if (l) out.push(l); return out; }
function para(s, x, y, w, size, col, f, al, lh) { const ls = wrap(s, w, size, f); ls.forEach((l, i) => txt(l, al === 'center' ? x + w / 2 : x, y + i * (lh || size * 1.32), size, col, f, al)); return ls.length * (lh || size * 1.32); }
const clock = s => { s = Math.floor(s); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };
const DARK = '#2c1c17';
function say(s) { live.textContent = s; }

// ================= Dokunma bölgeleri =================
let clip = null;
function hit(id, x, y, w, h, fn, name) { if (clip) { const y2 = Math.min(y + h, clip.y + clip.h); y = Math.max(y, clip.y); h = y2 - y; if (h <= 4) return; } hits.push({ id, x, y, w, h, fn, name }); }
const isDown = id => down && down.id === id && down.in;
// Fildişi taş gibi basılan düğme
function key(id, x, y, w, h, label, fn, o) {
  o = o || {}; const d = 5, p = isDown(id) ? d - 1 : 0, m = A.byId(A.MATERIALS, store.look.material), bk = A.byId(A.BACKS, store.look.back), ink = m.dark ? '#f6ead2' : DARK;
  c.fillStyle = 'rgba(15,4,3,.28)'; rr(c, x - 1, y + 4, w + 4, h + 3, 14); c.fill();
  c.fillStyle = bk.c[1]; rr(c, x, y + d, w, h - d, 13); c.fill(); c.fillStyle = m.side[0]; rr(c, x, y + Math.max(p, d * .45), w, h - d, 13); c.fill();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, m.face[0]); g.addColorStop(1, m.face[1]); c.fillStyle = g; rr(c, x, y + p, w, h - d, 13); c.fill();
  if (o.draw) o.draw(x, y + p, w, h - d, ink); else { if (o.icon) { font('b', 19); const tw = c.measureText(label).width; icon(c, o.icon, x + w / 2 - tw / 2 - 6, y + p + (h - d) / 2, 21, ink); txt(label, x + w / 2 + 11, y + p + (h - d) / 2 + 6.5, 19, ink, 'b', 'center'); } else txt(label, x + w / 2, y + p + (h - d) / 2 + 6.5, 19, ink, 'b', 'center'); }
  hit(id, x, y - 2, w, h + 4, fn, label);
}
function ghost(id, x, y, w, h, label, fn, ic) { c.fillStyle = hexA(T.ink, isDown(id) ? .2 : .09); rr(c, x, y, w, h, 13); c.fill(); if (ic) { font('b', 18); const tw = c.measureText(label).width; icon(c, ic, x + w / 2 - tw / 2 - 6, y + h / 2, 20, T.ink); txt(label, x + w / 2 + 11, y + h / 2 + 6, 18, T.ink, 'b', 'center'); } else txt(label, x + w / 2, y + h / 2 + 6, 18, T.ink, 'b', 'center'); hit(id, x, y, w, h, fn, label); }
function tool(id, x, y, w, h, ic, label, fn, off) { const a = off ? .38 : 1; if (isDown(id) && !off) { c.fillStyle = hexA(T.ink, .14); rr(c, x + 3, y, w - 6, h, 14); c.fill(); } icon(c, ic, x + w / 2, y + h / 2 - 9, 25, hexA(T.ink, a)); txt(label, x + w / 2, y + h / 2 + 20, 14, hexA(T.ink, a * .9), 'm', 'center'); hit(id, x, y, w, h, off ? () => {} : fn, label); }

// ================= Ana ekran =================
let spin = 0;
function pinwheel(cx, cy, w, rot, a) {
  const t = tiles(w), h = w * A.ASPECT, o = w * .2, F = [30, 27, 28, 29];
  c.save(); c.translate(cx + w * .1, cy + w * .16); c.rotate(rot); c.fillStyle = 'rgba(20,6,4,.075)'; for (let q = 0; q < 6; q++) { for (let d = 0; d < 4; d++) { rr(c, -o - q * 1.6 + 5, -o - h - q * 1.6 + 5, w + q * 3.2, h + q * 3.2, w * .15 + q); c.fill(); c.rotate(Math.PI / 2); } } c.restore();
  for (let d = 0; d < 4; d++) { c.save(); c.globalAlpha = a === undefined ? 1 : a; c.translate(cx, cy); c.rotate(rot + d * Math.PI / 2); const s = t.get(F[d]); c.drawImage(s, -o, -o - h, s.width / dpr, s.height / dpr); c.restore(); }
  c.globalAlpha = 1;
}
function spinIt(turns) { const s0 = spin; Sound.play('gust'); anim(1500, p => { spin = s0 + turns * Math.PI * 2 * p; }, { tag: 'spin', done: () => { spin = 0; } }); }
const savedLeft = m => { const s = store.games[m]; return s ? s.alive.split('').filter(q => q === '1').length : 0; };
function drawHome() {
  const wide = W > H * 1.15, cw = Math.min(wide ? W * .44 : W - 40, 420), bh = H < 420 ? 64 : 82, x = wide ? W * .52 : (W - cw) / 2;
  const icY = H - (H < 420 ? 10 : 26) - safeB - 60, by = icY - (H < 420 ? 12 : 22) - bh * 2 - 14, top = 14, ts = wide ? Math.min(76, (by - top) * .62) : Math.min(80, (by - top) * .22);
  const s = wide ? Math.min(H * .23, W * .13) : Math.min(W * .21, (by - top - ts * 1.55) / 3.35), pcx = wide ? W * .26 : W / 2, slack = wide ? 0 : by - top - ts * 1.55 - s * 3.35, pcy = wide ? H * .5 : top + s * 1.6 + slack * .42;
  pinwheel(pcx, pcy, s, spin); hit('spin', pcx - s * 1.5, pcy - s * 1.5, s * 3, s * 3, () => spinIt(1), 'Fırıldak');
  const sub = slack > 46, ty = wide ? by - ts * .42 : by - ts * .42 - (sub ? 30 : 0) - slack * .22;
  txt('Poyraz', wide ? x : W / 2, ty, ts, T.ink, 'y', wide ? 'left' : 'center'); if (sub) txt('Mahjong', W / 2, ty + ts * .28 + 20, 20, hexA(T.ink, .72), 'm', 'center');
  ['classic', 'wind'].forEach((m, i) => {
    const y = by + i * (bh + 14), n = savedLeft(m), nw = n ? 66 : 0;
    key('mode-' + m, x, y, cw - (n ? nw + 10 : 0), bh, m === 'classic' ? 'Klasik' : 'Rüzgâr', () => n ? resume(m) : openLayouts(m), { draw: (bx, bby, bw, bbh, ink) => {
      const cy = bby + bbh / 2;
      if (m === 'classic') { const q = tiles(25, Object.assign({}, store.look, { index: false })); c.save(); c.translate(bx + 40, cy); c.drawImage(q.get(13), -27, -18, q.get(13).width / dpr, q.get(13).height / dpr); c.drawImage(q.get(13), 1, -13, q.get(13).width / dpr, q.get(13).height / dpr); c.restore(); }
      else { c.save(); c.translate(bx + 40, cy); for (let d = 0; d < 4; d++) { c.fillStyle = d ? hexA(ink, .3) : A.byId(A.BACKS, store.look.back).c[0]; rr(c, -5, -24, 16, 19, 4); c.fill(); c.rotate(Math.PI / 2); } c.restore(); }
      txt(m === 'classic' ? 'Klasik' : 'Rüzgâr', bx + 80, cy - 2, 25, ink, 'y'); const l = n ? 'Devam et, ' + n + ' taş kaldı' : m === 'classic' ? 'Eşini bul, kuleyi boşalt' : 'Rüzgârın değdiği taşı al'; txt(l, bx + 80, cy + 20, 16, hexA(ink, .74), 'm');
    } });
    if (n) key('new-' + m, x + cw - nw, y, nw, bh, 'Yeni', () => openLayouts(m), { draw: (bx, bby, bw, bbh, ink) => { icon(c, 'plus', bx + bw / 2, bby + bbh / 2 - 10, 24, ink); txt('Yeni', bx + bw / 2, bby + bbh / 2 + 21, 15, ink, 'm', 'center'); } });
  });
  const tw = cw / 3; tool('look', x, icY, tw, 60, 'look', 'Görünüm', () => openSheet('look')); tool('stats', x + tw, icY, tw, 60, 'stats', 'Kayıtlar', () => openSheet('stats')); tool('sound', x + tw * 2, icY, tw, 60, store.opt.sound ? 'sound' : 'mute', store.opt.sound ? 'Ses açık' : 'Ses kapalı', toggleSound);
}
function toggleSound() { store.opt.sound = !store.opt.sound; Sound.set(store.opt.sound); persist(); after(60, () => Sound.play('tap')); wake(); }

// ================= Oyun: yerleşim =================
const view = { s: 1, x: 0, y: 0 };
let V = [], fly = [], sel = -1, pressT = -1, hintP = null, hintA = 0, toast = null, preview = -1, ptr = 0, pulse = 0, streaks = null, chainA = 0, shown = { score: 0 }, lock = 0;
function layoutGame() {
  const wind = G.mode === 'wind', side = W > H * 1.15 && H < 560, B = {};
  B.side = side; const bot = safeB + (safeB ? 0 : 8);
  if (side) { B.hud = { x: 0, y: 0, w: 92, h: H }; B.tools = { x: W - (wind ? 168 : 92), y: 0, w: wind ? 168 : 92, h: H }; B.area = { x: 96, y: 6, w: B.tools.x - 100, h: H - (tut ? 70 : 36) }; B.msgY = H - 12; B.msgX = 96 + B.area.w / 2; B.msgW = B.area.w; }
  else { const th = wind ? 128 : 70, mh = tut ? 84 : 30; B.hud = { x: 0, y: 0, w: W, h: 54 }; B.tools = { x: Math.max(0, (W - 540) / 2), y: H - th - bot, w: Math.min(W, 540), h: th }; B.area = { x: 7, y: 56, w: W - 14, h: B.tools.y - mh - 56 - 2 }; B.msgY = B.tools.y - 9; B.msgX = W / 2; B.msgW = Math.min(W - 28, 460); }
  // dizilimi alana sığdır
  const u = { ex: .093, ey: .15 }; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const p of G.pos) { const x = p[0] / 2 - p[2] * u.ex, y = p[1] / 2 * A.ASPECT - p[2] * u.ey; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + 1 + u.ex); y1 = Math.max(y1, y + A.ASPECT + u.ey); }
  const tw = Math.min(B.area.w / (x1 - x0), B.area.h / (y1 - y0), tut ? 66 : 78);
  B.t = tiles(tw); B.tw = B.t.w / dpr; B.th = B.t.h / dpr; B.ex = B.t.ex / dpr; B.ey = B.t.ey / dpr;
  B.ox = B.area.x + (B.area.w - (x1 - x0) * tw) / 2 - x0 * tw; B.oy = B.area.y + (B.area.h - (y1 - y0) * tw) / 2 - y0 * tw;
  B.order = G.pos.map((p, i) => i).sort((a, b) => G.pos[a][2] - G.pos[b][2] || (G.pos[a][0] + G.pos[a][1]) - (G.pos[b][0] + G.pos[b][1]) || G.pos[a][0] - G.pos[b][0]);
  L = B; B.pos = G.pos; return B;
}
const lay = () => L && L.pos === G.pos ? L : layoutGame();
const at = i => { const p = G.pos[i], B = lay(); return { x: B.ox + p[0] / 2 * B.tw - p[2] * B.ex, y: B.oy + p[1] / 2 * B.th - p[2] * B.ey }; };
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], FROM = ['Kuzeyden', 'Doğudan', 'Güneyden', 'Batıdan'], EDGE = ['üst', 'sağ', 'alt', 'sol'], TO = ['kuzeye', 'doğuya', 'güneye', 'batıya'], FAMN = ['karakter', 'daire', 'bambu', 'rüzgâr', 'ejder', 'çiçek ve mevsim'];
const FAMC = { cini: ['lale', 'benek', 'servi', 'rüzgâr', 'motif', 'çiçek ve mevsim'], sade: ['kırmızı', 'mavi', 'yeşil', 'rüzgâr', 'ejder', 'çiçek ve mevsim'] };
const famName = f => (FAMC[store.look.faces] || FAMN)[f];
const curWind = () => preview >= 0 ? preview : G.wind;

function start(mode, id, seed) {
  const l = Layouts.list.find(q => q.id === id); store.last[mode] = id;
  G = Game.create(mode, l, seed === undefined ? (Math.random() * 2147483647) | 0 : seed); tut = null; enter(true);
}
function resume(mode) { const s = store.games[mode], l = s && Layouts.list.find(q => q.id === s.layoutId), g = s && Game.load(s, l); if (!g) { store.games[mode] = null; return openLayouts(mode); } G = g; tut = null; enter(false); }
function enter(deal) {
  screen = 'game'; closeSheet(true); L = null; sel = -1; fly = []; hintP = null; preview = -1; streaks = null; view.s = 1; view.x = view.y = 0; shown.score = G.score; lock = 0; toast = null;
  ptr = G.wind; V = G.pos.map(() => ({ dx: 0, dy: 0, a: 1, lit: 1, flip: 1, old: -1, no: 0, blk: 0 })); lay();
  if (deal) { Sound.play('deal'); V.forEach((v, i) => { v.a = 0; const p = G.pos[i]; anim(300, q => { v.a = Math.min(1, q * 1.6); v.dy = -26 * (1 - q); }, { delay: p[2] * 150 + (p[0] + p[1]) * 9 }); }); lock = now() + (calm ? 0 : 350); }
  relight(true);
  if (deal && G.mode === 'wind') after(700, () => blow(G.wind));
  if (G.mode === 'classic' && !store.seen.classic) { store.seen.classic = true; note('Üstü boş, sağı ya da solu açık iki eş taş seç', 9000); }
  persist(); say((G.mode === 'wind' ? 'Rüzgâr' : 'Klasik') + ' modu başladı, ' + G.left() + ' taş.'); after(900, check); wake();
}
function relight(instant) {
  const w = G.mode === 'wind' ? curWind() : -1, B = lay();
  V.forEach((v, i) => { if (!G.alive[i]) return; const to = G.isFree(i, w) ? 1 : 0; if (v.tgt === to && !instant) return; const f = v.lit; v.tgt = to; const p = at(i), d = w < 0 ? 0 : (DX[w] ? (DX[w] > 0 ? B.area.x + B.area.w - p.x : p.x - B.area.x) / B.area.w : (DY[w] > 0 ? B.area.y + B.area.h - p.y : p.y - B.area.y) / B.area.h);
    if (instant) { v.lit = to; } else anim(220, q => { v.lit = f + (to - f) * q; }, { delay: Math.max(0, d) * 320, tag: 'lit' + i }); });
}
// Rüzgârın esişi: masanın üstünden geçen ince çizgiler
function blow(d) {
  if (calm) return; const r = Math.random, n = 13; const s = []; for (let i = 0; i < n; i++) s.push({ u: (i + r()) / n, l: .16 + r() * .2, dl: r() * .35, w: 1 + r() * 2.2, k: (r() - .5) * .16 });
  streaks = { d, s, p: 0 }; anim(1050, p => { if (streaks) streaks.p = p; }, { ease: 'lin', tag: 'blow', done: () => { streaks = null; } });
}
function drawStreaks() {
  if (!streaks) return; const B = lay().area, { d, s, p } = streaks, vert = d % 2 === 0, len = vert ? B.h : B.w, wid = vert ? B.w : B.h; c.save(); c.lineCap = 'round';
  c.beginPath(); c.rect(0, 0, W, H); c.clip();
  for (const q of s) { const t = (p - q.dl) / (1 - .35); if (t <= 0 || t >= 1) continue; const h = -q.l + t * (1 + q.l * 2), a = Math.sin(t * Math.PI) * .62; c.strokeStyle = hexA('#fff6e6', a); c.lineWidth = q.w;
    c.beginPath(); for (let k = 0; k <= 10; k++) { const f = h - q.l * k / 10, along = d === 0 || d === 3 ? f : 1 - f, across = q.u + Math.sin(f * 5 + q.u * 9) * .012 + q.k * f * .3; const x = vert ? B.x + across * wid : B.x + along * len, y = vert ? B.y + along * len : B.y + across * wid; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  c.restore();
}

// ================= Oyun: çizim =================
function drawBoard() {
  const B = lay(), t = B.t, wind = G.mode === 'wind', w = wind ? curWind() : -1, dimA = tut || wind ? .43 : store.opt.showFree ? .3 : 0, sw = t.shadow.width / dpr;
  c.save(); if (view.s > 1) { c.beginPath(); c.rect(0, B.area.y - 4, W, B.area.h + 8); c.clip(); } const mx = B.area.x + B.area.w / 2, my = B.area.y + B.area.h / 2; c.translate(mx + view.x, my + view.y); c.scale(view.s, view.s); c.translate(-mx, -my);
  let z = -1, maxZ = 0; const O = B.order; for (const i of O) if (G.alive[i]) maxZ = Math.max(maxZ, G.pos[i][2]);
  for (let k = 0; k < O.length; k++) {
    const i = O[k], zi = G.pos[i][2];
    if (zi !== z) { z = zi; for (let q = k; q < O.length && G.pos[O[q]][2] === z; q++) { const j = O[q], v = V[j]; if (!G.alive[j] || v.a <= 0) continue; const p = at(j); c.globalAlpha = v.a * v.a; img(t.shadow, p.x - t.pad / dpr, p.y - t.pad / dpr); } c.globalAlpha = 1; }
    if (G.alive[i] && i !== sel) drawTile(i);
  }
  if (sel >= 0 && G.alive[sel]) drawTile(sel, true);
  for (const f of fly) { c.save(); c.globalAlpha = f.a; c.translate(f.x + B.tw / 2, f.y + B.th / 2); c.rotate(f.r); c.scale(f.s, f.s); const s = t.get(f.f); if (f.sh) { c.globalAlpha = f.a * .8; c.drawImage(t.shadow, -B.tw / 2 - t.pad / dpr + 3, -B.th / 2 - t.pad / dpr + 6, sw, t.shadow.height / dpr); c.globalAlpha = f.a; } c.drawImage(s, -B.tw / 2, -B.th / 2, s.width / dpr, s.height / dpr); c.restore(); }
  c.restore(); drawStreaks();
  function drawTile(i, isSel) {
    const v = V[i]; if (v.a <= 0) return; const p = at(i); let x = p.x + v.dx, y = p.y + v.dy; const pr = i === pressT && !isSel; if (isSel) { x -= B.ex * .7; y -= B.ey * 1.1; } else if (pr || hintP && hintP.includes(i)) { x -= B.ex * .3; y -= B.ey * .5; }
    if (v.no) x += Math.sin(v.no * Math.PI * 5) * 3.4 * (1 - v.no);
    c.globalAlpha = v.a;
    if (isSel) { c.globalAlpha = .55; img(t.shadow, p.x - t.pad / dpr + 2, p.y - t.pad / dpr + 3); c.globalAlpha = 1; }
    if (v.flip < 1) { const s = Math.abs(Math.cos(v.flip * Math.PI)), sp = t.get(v.flip < .5 ? v.old : G.faces[i]); c.save(); c.translate(x + B.tw / 2, y); c.scale(Math.max(.03, s), 1); c.drawImage(sp, -B.tw / 2, 0, sp.width / dpr, sp.height / dpr); c.restore(); }
    else img(t.get(G.faces[i]), x, y);
    if (dimA && v.lit < 1 && !isSel) { c.globalAlpha = v.a * dimA * (1 - v.lit); img(t.dim, x, y); }
    const dp = (maxZ - G.pos[i][2]) * .055 * (1 - v.lit * .65); if (dp > 0 && !isSel) { c.globalAlpha = v.a * Math.min(.2, dp); img(t.dim, x, y); }
    if (v.blk) { c.globalAlpha = .55 * v.blk; img(t.white, x, y); }
    if (wind && v.lit > .02 && !isSel) { c.globalAlpha = v.a * v.lit; c.fillStyle = A.byId(A.BACKS, store.look.back).c[0]; const th = Math.max(2.4, B.tw * .068), g = B.tw * .055; c.fillStyle = store.look.back === 'visne' ? '#1f7a5e' : '#c8313c'; if (w === 0) rr(c, x + B.tw * .24, y + g, B.tw * .52, th, th / 2); else if (w === 2) rr(c, x + B.tw * .24, y + B.th - g - th, B.tw * .52, th, th / 2); else if (w === 3) rr(c, x + g, y + B.th * .28, th, B.th * .44, th / 2); else rr(c, x + B.tw - g - th, y + B.th * .28, th, B.th * .44, th / 2); c.fill(); }
    if (isSel || hintP && hintP.includes(i) && hintA > 0) { const o = 4; c.globalAlpha = isSel ? 1 : hintA; img(t.line1, x - o, y - o); }
    c.globalAlpha = 1;
  }
}
function note(s, ms) { toast = { s, a: 1 }; say(s); anim(400, p => { if (toast) toast.a = 1 - p; }, { delay: ms || 2600, tag: 'note', done: () => { toast = null; } }); if (calm) after(ms || 2600, () => {}); }
function status() {
  if (tut) return null; if (toast) return toast.s; if (G.mode !== 'wind') return null;
  if (preview >= 0) { const n = G.matches(preview).length; return G.breath ? FROM[preview] + ' ' + (n ? n + ' eş var' : 'eş yok') + '. Bir daha dokun, 1 nefes' : 'Nefes yok. Aynı aileden 3 eşleşme bir nefes verir'; }
  if (sel >= 0) { const f = G.faces[sel], t = G.windAfter(f), hold = famOf(f) === G.lastFam, b = hold && (G.chain + 1) % RULE.chain === 0 && G.breath < RULE.max; return (t === G.wind ? 'Eşleşirse rüzgâr yerinde kalır' : 'Eşleşirse rüzgâr ' + TO[t] + ' döner') + (b ? ', 1 nefes kazanırsın' : ''); }
  if (G.status() === 'breath') return 'Bu yönde eş yok. Pusuladan yön seç, 1 nefes';
  return FROM[G.wind] + ' esiyor' + (G.chain > 1 ? '. ' + cap(famName(G.lastFam)) + ' serisi: ' + G.chain : ': ' + EDGE[G.wind] + ' kenarı açık taşlar');
}
const cap = s => s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
function drawGame() {
  const B = lay(), wind = G.mode === 'wind', h = B.hud; drawBoard();
  if (B.side) { icon(c, 'menu', 32, 30, 26, T.ink); hit('menu', 6, 4, 60, 52, openMenu, 'Menü'); if (!tut) { txt(String(G.left()), 18, 100, 34, T.ink, 'y'); txt('taş', 18, 120, 16, hexA(T.ink, .75)); txt(wind ? String(Math.round(shown.score)) : clock(G.time), 18, 164, 24, T.ink, 'y'); txt(wind ? 'puan' : 'süre', 18, 183, 16, hexA(T.ink, .75)); } }
  else {
    icon(c, 'menu', 32, 29, 25, T.ink); hit('menu', 4, 2, 58, 52, openMenu, 'Menü');
    if (tut) { txt('Rüzgâr nasıl oynanır', W / 2, 36, 20, T.ink, 'y', 'center'); txt('Geç', W - 20, 36, 18, T.ink, 'b', 'right'); hit('skip', W - 74, 2, 74, 52, endTut, 'Geç'); }
    else { const n = String(G.left()); font('y', 27); const nw = c.measureText(n).width; font('m', 16); const lw = c.measureText('taş').width, x0 = W / 2 - (nw + 5 + lw) / 2; txt(n, x0, 38, 27, T.ink, 'y'); txt('taş', x0 + nw + 5, 38, 16, hexA(T.ink, .8)); const r = wind ? String(Math.round(shown.score)) : clock(G.time), un = wind ? 'puan' : ''; font('m', 16); const uw = un ? c.measureText(un).width + 5 : 0; txt(r, W - 18 - uw, 37, 21, T.ink, 'y', 'right'); if (un) txt(un, W - 18, 37, 16, hexA(T.ink, .8), 'm', 'right'); }
  }
  if (tut) drawTutText(B);
  else { const s = status(); if (s) { const a = toast ? Math.max(0, toast.a) : 1; let fs = 17; font('m', fs); while (c.measureText(s).width > B.msgW && fs > 13) font('m', --fs); txt(s, B.msgX, B.msgY - 4, fs, hexA(T.ink, a), 'm', 'center'); } }
  drawTools(B, wind);
}
function drawTools(B, wind) {
  const q = B.tools, no = !!tut;
  if (!wind) { const items = [['undo', 'undo', 'Geri al', doUndo, !G.hist.length], ['hint', 'hint', 'İpucu', doHint, false], ['shuf', 'shuffle', 'Karıştır', doShuffle, false]]; items.forEach((t, i) => B.side ? tool(t[0], q.x + 6, H / 2 - 108 + i * 72, q.w - 12, 66, t[1], t[2], t[3], t[4]) : tool(t[0], q.x + i * q.w / 3, q.y, q.w / 3, q.h - 4, t[1], t[2], t[3], t[4])); return; }
  let cx, cy;
  if (B.side) { cx = q.x + q.w / 2; cy = 74; const w = q.w / 2; tool('undo', q.x, 150, w, 60, 'undo', 'Geri al', doUndo, no || !G.hist.length); breath(q.x + w, 150, w, 60); tool('hint', q.x, 218, w, 60, 'hint', 'İpucu', doHint, no); tool('shuf', q.x + w, 218, w, 60, 'shuffle', 'Karıştır', doShuffle, no); }
  else { const cw = 132, w = (q.w - cw) / 4; cx = q.x + q.w / 2; cy = q.y + q.h / 2 + 1; const y = q.y + q.h / 2 - 33; tool('undo', q.x, y, w, 66, 'undo', 'Geri al', doUndo, no || !G.hist.length); tool('hint', q.x + w, y, w, 66, 'hint', 'İpucu', doHint, no); tool('shuf', q.x + w * 2 + cw, y, w, 66, 'shuffle', 'Karıştır', doShuffle, no); breath(q.x + w * 3 + cw, y, w, 66); }
  compass(cx, cy);
}
function breath(x, y, w, h) { const s = 1 + .25 * chainA; c.save(); c.translate(x + w / 2, y + h / 2 - 9); c.scale(s, s); txt(String(G.breath), 0, 10, 28, chainA > .01 ? T.key : T.ink, 'y', 'center'); c.restore(); txt('Nefes', x + w / 2, y + h / 2 + 20, 14, hexA(T.ink, .9), 'm', 'center'); hit('breath', x, y, w, h, () => { if (!tut) note('Nefes rüzgârı istediğin yöne çevirir', 3200); }, 'Nefes: ' + G.breath); }
function compass(cx, cy) {
  const R = 40, s = 31, will = !tut && sel >= 0 && preview < 0 ? G.windAfter(G.faces[sel]) : -1, need = pulse;
  c.fillStyle = hexA(T.deep, .55); c.beginPath(); c.arc(cx, cy, 61, 0, 7); c.fill();
  for (let d = 0; d < 4; d++) {
    const on = d === G.wind, x = cx + DX[d] * R, y = cy + DY[d] * R, pv = d === preview;
    if (on) { c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, x - s / 2 + 1, y - s / 2 + 3, s + 1, s + 1, 8); c.fill(); }
    c.fillStyle = on ? '#fff7e8' : pv ? T.key : hexA(T.ink, .13 + (need ? .16 * need : 0)); rr(c, x - s / 2, y - s / 2, s, s, 8); c.fill();
    if (d === will && !on) { c.strokeStyle = T.key; c.lineWidth = 2.4; rr(c, x - s / 2 - 2, y - s / 2 - 2, s + 4, s + 4, 10); c.stroke(); } if (d === will && on) { c.strokeStyle = T.key; c.lineWidth = 3; rr(c, x - s / 2 - 2, y - s / 2 - 2, s + 4, s + 4, 10); c.stroke(); }
    txt('KDGB'[d], x, y + 7, 19, on ? DARK : pv ? T.panel : T.ink, 'y', 'center');
    hit('dir' + d, x - 23 + DX[d] * 3, y - 23 + DY[d] * 3, 46, 46, () => tapDir(d), FROM[d]);
  }
  c.save(); c.translate(cx, cy); c.rotate(ptr * Math.PI / 2); c.strokeStyle = T.key; c.fillStyle = T.key; c.lineCap = 'round'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -17); c.lineTo(0, 8); c.stroke(); c.beginPath(); c.moveTo(-7.5, 5); c.lineTo(0, 17); c.lineTo(7.5, 5); c.closePath(); c.fill(); c.lineWidth = 2; c.beginPath(); c.moveTo(-7, -15); c.quadraticCurveTo(-5, -7, -7, 0); c.moveTo(7, -15); c.quadraticCurveTo(9, -7, 7, 0); c.stroke(); c.restore();
}

// ================= Oyun: hamleler =================
function topAt(x, y) {
  const B = lay(), mx = B.area.x + B.area.w / 2, my = B.area.y + B.area.h / 2; x = (x - mx - view.x) / view.s + mx; y = (y - my - view.y) / view.s + my;
  let direct = -1, near = -1, nd = 1e9; const m = Math.max(6, 22 - B.tw * .3) / view.s;
  for (let k = B.order.length - 1; k >= 0; k--) { const i = B.order[k]; if (!G.alive[i]) continue; const p = at(i), W2 = B.tw + B.ex, H2 = B.th + B.ey;
    if (direct < 0 && x >= p.x && x <= p.x + W2 && y >= p.y && y <= p.y + H2) direct = i;
    if (G.isFree(i) && x >= p.x - m && x <= p.x + W2 + m && y >= p.y - m && y <= p.y + H2 + m) { const dx = Math.max(p.x - x, 0, x - p.x - W2), dy = Math.max(p.y - y, 0, y - p.y - H2), d = Math.hypot(dx, dy); if (d < nd) { nd = d; near = i; } } }
  if (direct >= 0 && G.isFree(direct)) return direct;
  // Kapalı bir taşın kenarına yakın dokunulduysa komşu açık taşı kabul et
  if (near >= 0 && nd < m) return near; return direct;
}
function tapTile(i) {
  hintP = null; if (preview >= 0) { preview = -1; relight(); }
  if (i < 0) { if (sel >= 0) { sel = -1; Sound.play('drop'); } return wake(); }
  if (tut && !tutAllows(i)) return refuse(i);
  if (!G.isFree(i)) return refuse(i);
  if (sel === i) { sel = -1; Sound.play('drop'); return wake(); }
  if (sel >= 0 && G.canMatch(sel, i)) { const a = sel; sel = -1; return match(a, i); }
  sel = i; Sound.play('pick'); say(faceName(G.faces[i]) + ' seçildi'); wake();
}
function faceName(f) { const m = famOf(f); return m < 3 ? (f % 9 + 1) + ' ' + famName(m) : m === 3 ? ['Doğu', 'Güney', 'Batı', 'Kuzey'][f - 27] + ' rüzgârı' : m === 4 ? ['Kırmızı', 'Yeşil', 'Beyaz'][f - 31] + ' ejder' : f < 38 ? 'Çiçek' : 'Mevsim'; }
function refuse(i) {
  const v = V[i]; Sound.play('no'); anim(330, p => { v.no = p < 1 ? p : 0; }, { ease: 'lin', tag: 'no' + i });
  const up = G.board.above[i].filter(j => G.alive[j]); let bl = up;
  if (!up.length) { const w = G.mode === 'wind' ? [G.wind] : [1, 3]; bl = [].concat(...w.map(d => G.board.side[d][i])).filter(j => G.alive[j]); }
  if (!tut || !G.isFree(i)) { for (const j of bl) anim(520, p => { V[j].blk = 1 - p; }, { tag: 'blk' + j }); if (!tut) note(up.length ? 'Üstünde taş var' : G.mode === 'wind' ? cap(EDGE[G.wind]) + ' kenarı kapalı' : 'Sağı da solu da kapalı', 1600); } wake();
}
function match(a, b) {
  const B = lay(), pa = at(a), pb = at(b), fa = G.faces[a], fb = G.faces[b], ev = G.play(a, b); if (!ev) return;
  if (G.moves === 1 && !tut) stat(G.mode, s => { s.played = (s.played || 0) + 1; });
  const left = pa.x <= pb.x ? [pa, pb, fa, fb] : [pb, pa, fb, fa], mx = Math.max(B.area.x + B.tw * 1.05, Math.min(B.area.x + B.area.w - B.tw * 1.1, (pa.x + pb.x + B.tw) / 2)), my = (pa.y + pb.y) / 2 - 6;
  const f1 = { f: left[2], x: left[0].x, y: left[0].y, a: 1, r: 0, s: 1, sh: 1 }, f2 = { f: left[3], x: left[1].x, y: left[1].y, a: 1, r: 0, s: 1, sh: 1 }; fly.push(f1, f2);
  const dist = Math.hypot(pa.x - pb.x, pa.y - pb.y), go = 130 + Math.min(130, dist * .3), s1 = { x: f1.x, y: f1.y }, s2 = { x: f2.x, y: f2.y }, wind = G.mode === 'wind', bd = (ev.from + 2) & 3;
  Sound.play('pick');
  anim(go, p => { f1.x = s1.x + (mx - B.tw - s1.x) * p; f1.y = s1.y + (my - s1.y) * p; f2.x = s2.x + (mx - s2.x) * p; f2.y = s2.y + (my - s2.y) * p; f1.s = f2.s = 1 + .07 * p; }, { ease: 'in', done: () => {
    Sound.play('match'); if (ev.held) Sound.play('chain', G.chain); if (ev.breath) { Sound.play('breath'); anim(900, p => { chainA = Math.sin(p * Math.PI); }, { ease: 'lin', tag: 'br' }); }
    anim(wind ? 430 : 260, p => { for (const [f, q] of [[f1, -1], [f2, 1]]) { if (wind) { const k = p * p; f.x = (q < 0 ? mx - B.tw : mx) + DX[bd] * k * B.area.w * .8 + q * 6 * p; f.y = my + DY[bd] * k * B.area.h * .55 - 10 * p; f.r = q * k * .9; f.a = 1 - k; } else { f.a = 1 - p * p; f.s = 1.07 - .22 * p; f.y = my + 7 * p; f.x = (q < 0 ? mx - B.tw : mx) - q * B.tw * .11 * p; } } }, { ease: 'lin', delay: wind ? 60 : 90, done: () => { fly = fly.filter(f => f !== f1 && f !== f2); } });
    if (wind) turnTo(ev.from, ev.to);
  } });
  if (wind) { const s0 = shown.score; anim(500, p => { shown.score = s0 + (G.score - s0) * p; }, { tag: 'score' }); } else relight();
  if (tut) return tutNext(ev); persist(); after(go + (wind ? 420 : 300), check); wake();
}
function turnTo(from, to) { if (from !== to) { const d = ((to - from + 6) & 3) - 2 || 2, p0 = to - d; anim(420, p => { ptr = p0 + d * p; }, { ease: 'back', tag: 'ptr', done: () => { ptr = to; } }); Sound.play('gust'); blow(to); } relight(); }
function check() {
  if (!G || screen !== 'game' || tut || sheet) return; const s = G.status();
  if (s === 'won') return win(); if (s === 'stuck') { Sound.play('stuck'); persist(); return openSheet('stuck'); }
  if (s === 'breath') { anim(2400, p => { pulse = Math.abs(Math.sin(p * Math.PI * 3)); }, { ease: 'lin', tag: 'pulse', done: () => { pulse = 0; } }); }
}
function tapDir(d) {
  if (G.mode !== 'wind') return; if (tut && !(tut.want && tut.want.dir === d)) { Sound.play('no'); return; }
  toast = null; sel = -1; hintP = null;
  if (d === G.wind) { preview = -1; relight(); return wake(); }
  if (preview === d) { if (G.breath < 1) { Sound.play('no'); return; } const f = G.wind; preview = -1; G.turnWind(d); turnTo(f, d); if (tut) return tutNext({}); persist(); after(600, check); return wake(); }
  preview = d; Sound.play('tap'); relight(); if (tut) tut.sub = 'Bir daha dokun: 1 nefes gider, rüzgâr döner.'; wake();
}
function doUndo() {
  if (!G.hist.length || now() < lock) return; const w = G.wind, h = G.undo(); if (!h) return; sel = -1; hintP = null; preview = -1; Sound.play('undo'); fly = []; toast = null;
  if (h.faces) { L = null; V.forEach(v => { v.a = 1; v.dx = v.dy = 0; }); lay(); }
  if (h.a !== undefined) for (const i of [h.a, h.b]) { const v = V[i]; v.lit = v.tgt = 1; anim(240, p => { v.a = p; v.dy = -14 * (1 - p); }, { tag: 'u' + i }); }
  shown.score = G.score; if (G.mode === 'wind') turnTo(w, G.wind); else relight(); persist(); after(500, check); wake();
}
function doHint() {
  if (now() < lock) return; const h = G.hint(110, G.moves + 1); if (!h) return check(); G.hints++; toast = null;
  if (h.turn !== undefined) { note(FROM[h.turn] + ' estir: orada eş var', 3500); preview = h.turn; relight(); return; }
  sel = -1; hintP = [h.a, h.b]; Sound.play('tap'); anim(2600, p => { hintA = p < 1 ? .5 + .5 * Math.abs(Math.cos(p * Math.PI * 3)) : 0; }, { ease: 'lin', tag: 'hint', done: () => { hintP = null; } }); if (calm) hintA = 1; persist();
}
function doShuffle() {
  if (now() < lock) return; sel = -1; hintP = null; preview = -1; const old = G.faces.slice(), oa = G.alive.slice();
  if (!G.reshuffle((Math.random() * 2147483647) | 0)) { note('Kalan taşlar karışmıyor, geri al', 3000); return; }
  toast = null; Sound.play('deal'); V.forEach((v, i) => { if (!G.alive[i]) return; v.old = oa[i] ? old[i] : G.faces[i]; v.a = 1; v.flip = 0; const p = G.pos[i]; anim(420, q => { v.flip = q; }, { ease: 'inout', delay: (p[0] + p[1]) * 12, tag: 'f' + i, done: () => { v.flip = 1; } }); });
  lock = now() + (calm ? 0 : 500); relight(); persist(); after(700, check); wake();
}
function stat(m, fn) { const s = store.stats[m]; fn(s); s.lay = s.lay || {}; }
let result = null;
function win() {
  const g = G, m = g.mode, pairs = g.pos.length / 2, clean = !g.undos && !g.hints && !g.shuffles;
  const goals = m === 'classic' ? [['Masayı boşalttın', true], ['Karıştırmadan', !g.shuffles], ['İpucu almadan', !g.hints], ['Geri almadan', !g.undos]] : [['Masayı boşalttın', true], [target(pairs, 1) + ' puanı geçtin', g.score >= target(pairs, 1)], [target(pairs, 2) + ' puanı geçtin', g.score >= target(pairs, 2)], ['Yardımsız bitirdin', clean]];
  goals.forEach(q => { if (!q[1]) q[0] = { 'Karıştırmadan': 'Karıştırmadan bitir', 'İpucu almadan': 'İpucu almadan bitir', 'Geri almadan': 'Geri almadan bitir', 'Yardımsız bitirdin': 'Yardımsız bitir' }[q[0]] || q[0].replace('puanı geçtin', 'puanı geç'); });
  const bl = goals.filter(q => q[1]).length; let rec = false;
  stat(m, s => { s.won = (s.won || 0) + 1; const l = s.lay = s.lay || {}, q = l[g.layoutId] = l[g.layoutId] || {}; q.won = (q.won || 0) + 1; rec = m === 'wind' ? !(q.bestScore >= g.score) : !(q.bestTime <= g.time); q.bestTime = better(q.bestTime, g.time, true); s.bestTime = better(s.bestTime, g.time, true); q.blades = Math.max(q.blades || 0, bl); if (m === 'wind') { q.bestScore = better(q.bestScore, g.score); s.bestScore = better(s.bestScore, g.score); s.bestChain = better(s.bestChain, g.best); } });
  result = { goals, bl, rec: rec && store.stats[m].lay[g.layoutId].won > 1, p: 0, score: g.score, time: g.time, best: g.best, mode: m, id: g.layoutId }; persist(); Sound.play('win'); openSheet('win'); anim(1500, p => { result.p = p; }, { ease: 'lin', delay: 200 });
}
const target = (pairs, k) => Math.round(pairs * (k === 1 ? 13.5 : 18) / 10) * 10;

// ================= Öğretici =================
const TUT = { faces: [13, 13, 8, 4, 29, 31, 31, 8, 21, 4, 21, 20, 25, 29, 25, 20], steps: [
  { a: 0, b: 1, t: 'Rüzgâr kuzeyden esiyor. Yalnızca üst kenarı açık taşlar alınır. İşaretli eşi topla.' },
  { a: 11, b: 15, t: 'Eşleşme rüzgârı çeyrek tur çevirdi. Şimdi doğudan esiyor: sağ kenarı açık taşlar.' },
  { a: 12, b: 14, t: 'Güneye döndü. Az önce bambu aldın. Yine bambu alırsan rüzgâr yerinde kalır.' },
  { a: 8, b: 10, t: 'Bak, hâlâ güneyden. Aynı aileden üçüncü eş sana bir nefes kazandırır.' },
  { a: 4, b: 13, t: 'Rüzgâr taşları yönü kendi seçer. Batı çiftini al, rüzgâr batıya geçsin.' },
  { dir: 1, t: 'Bu yönde eş kalmadı. Nefes, rüzgârı istediğin yöne çevirir. Pusulada D’ye dokun.' },
  { free: true, t: 'Hepsi bu. Kalan üç çifti kendin topla. Uzun seriler daha çok puan getirir.' } ] };
function startTut() {
  const pos = []; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) pos.push([x * 2, y * 2, 0]);
  G = new Game({ mode: 'wind', layoutId: 'ders', pos, faces: TUT.faces.slice(), alive: pos.map(() => 1), wind: 0, lastFam: -1, breath: 0, chain: 0, best: 0, score: 0, moves: 0, undos: 0, hints: 0, shuffles: 0, spent: 0, time: 0, seed: 1, hist: [], w: 8, h: 8 });
  tut = { k: 0, want: null, sub: null }; screen = 'game'; closeSheet(true); L = null; sel = -1; fly = []; preview = -1; toast = null; ptr = 0; streaks = null; shown.score = 0; view.s = 1; view.x = view.y = 0; V = pos.map(() => ({ dx: 0, dy: 0, a: 1, lit: 1, flip: 1, old: -1, no: 0, blk: 0 })); relight(true); after(350, () => { blow(0); Sound.play('gust'); }); tutShow();
}
function tutShow() { const s = TUT.steps[tut.k]; tut.want = s; tut.sub = null; say(s.t); tutPulse(); }
function tutPulse() { if (!tut) return; const s = tut.want; hintP = s.a !== undefined ? [s.a, s.b] : null; const k = tut.k; if (s.dir !== undefined) anim(1400, p => { pulse = Math.abs(Math.sin(p * Math.PI * 2)); }, { ease: 'lin', tag: 'pulse', done: () => { pulse = 0; if (tut && tut.k === k) tutPulse(); } }); else if (hintP) { if (calm) hintA = 1; else anim(1500, p => { hintA = .3 + .7 * Math.abs(Math.sin(p * Math.PI)); }, { ease: 'lin', tag: 'hint', done: () => { if (tut && tut.k === k) tutPulse(); } }); } }
function tutAllows(i) { const s = tut.want; if (s.free) return true; return s.a === i || s.b === i; }
function tutNext() {
  if (!tut.want.free) { tut.k++; hintP = null; hintA = 0; tut.want = { t: '' }; after(520, () => { if (tut) tutShow(); }); return; }
  if (!G.left()) { after(800, () => { if (!tut) return; tut.want = { t: 'Tamamdır. Artık gerçek masaya geçebilirsin.', end: true }; Sound.play('win'); wake(); }); }
  else after(700, () => { if (tut && !G.matches().length) { const d = [0, 1, 2, 3].find(q => G.matches(q).length); if (d !== undefined) { G.breath = Math.max(1, G.breath); tut.want = { free: true, dir: d, t: 'Bu yönde eş yok. Pusuladan ' + 'KDGB'[d] + '’yi seç, sonra bir daha dokun.' }; wake(); } } });
}
function drawTutText(B) {
  const w = Math.min(B.msgW, 430), s = tut.sub || tut.want.t; if (tut.want.end) { key('tutend', B.msgX - 120, B.msgY - 62, 240, 56, 'Dizilim seç', endTut); const q = wrap(s, w, 20, 'm'); q.forEach((l, i) => txt(l, B.msgX, B.area.y + B.area.h / 2 + i * 26, 20, T.ink, 'm', 'center')); return; }
  const ls = wrap(s, w, 18, 'm'); ls.forEach((l, i) => txt(l, B.msgX, B.msgY - 4 - (ls.length - 1 - i) * 23, 18, T.ink, 'm', 'center'));
}
function endTut() { tut = null; hintP = null; hintA = 0; pulse = 0; G = null; screen = 'home'; store.seen.wind = true; persist(); openSheet('layouts', 'wind'); }

// ================= Levhalar =================
const scroll = { y: 0, v: 0, max: 0 };
let sheetArg = null;
function openSheet(n, arg) { sheet = n; sheetArg = arg; scroll.y = 0; scroll.v = 0; sel = -1; preview = -1; hits = []; anim(320, p => { sheetP = p; }, { tag: 'sheet' }); if (G) persist(); }
function closeSheet(instant) { if (!sheet) return; if (instant) { sheet = null; sheetP = 0; return; } const p0 = sheetP; hits = []; anim(200, p => { sheetP = p0 * (1 - p); }, { tag: 'sheet', ease: 'in', done: () => { sheet = null; if (G && screen === 'game') { relight(true); check(); } } }); }
function openLayouts(m) { if (m === 'wind' && !store.seen.wind) return startTut(); openSheet('layouts', m); }
function openMenu() { Sound.play('tap'); openSheet('menu'); }
function goHome() { if (G && !tut) persist(); G = null; tut = null; hintP = null; hintA = 0; pulse = 0; closeSheet(true); screen = 'home'; spinIt(.5); wake(); }
const SHEETS = {
  menu: { title: () => tut ? 'Rüzgâr dersi' : Layouts.list.find(l => l.id === G.layoutId).name, h: () => 2000, body(x, y, w) {
    key('m-go', x, y, w, 58, 'Devam et', () => closeSheet()); y += 72; const g = 10, hw = (w - g) / 2;
    if (!tut) { ghost('m-again', x, y, hw, 54, 'Baştan al', () => { const s = G.seed, m = G.mode, id = G.layoutId; start(m, id, s); }, 'again'); ghost('m-new', x + hw + g, y, hw, 54, 'Yeni oyun', () => { const m = G.mode; openSheet('layouts', m); }, 'plus'); y += 64; ghost('m-look', x, y, hw, 54, 'Görünüm', () => openSheet('look'), 'look'); ghost('m-help', x + hw + g, y, hw, 54, 'Kurallar', () => openSheet('help', G.mode), 'help'); y += 64; }
    ghost('m-snd', x, y, hw, 54, store.opt.sound ? 'Ses açık' : 'Ses kapalı', toggleSound, store.opt.sound ? 'sound' : 'mute'); ghost('m-home', x + hw + g, y, hw, 54, 'Ana ekran', goHome, 'home'); return y + 54; } },
  stuck: { title: () => 'Hamle kalmadı', h: () => 2000, noClose: true, body(x, y, w) {
    y += para(G.mode === 'wind' ? 'Hiçbir yönde eş yok ya da nefesin bitti. Bu dağıtımın bir çözümü vardı.' : 'Açık eş taş yok. Bu dağıtımın bir çözümü vardı.', x, y + 12, w, 18, hexA(T.ink, .88)) + 14; key('s-un', x, y, w, 58, 'Son hamleyi geri al', () => { closeSheet(true); doUndo(); }, { icon: 'undo' }); y += 70; const hw = (w - 10) / 2; ghost('s-sh', x, y, hw, 54, 'Karıştır', () => { closeSheet(true); doShuffle(); }, 'shuffle'); ghost('s-ag', x + hw + 10, y, hw, 54, 'Baştan al', () => start(G.mode, G.layoutId, G.seed), 'again'); return y + 54; } },
  win: { title: () => 'Masa boşaldı', h: () => 2000, noClose: true, body(x, y, w) {
    const r = result, pc = Math.min(1, r.p * 1.0), cx = x + 62, cy = y + 74; for (let d = 0; d < 4; d++) { const on = d < r.bl, q = Math.max(0, Math.min(1, pc * 5 - d)), s = on ? E.back(q) : 1; c.save(); c.translate(cx, cy); c.rotate(d * Math.PI / 2 + (1 - Math.min(1, pc * 1.3)) * -2); c.scale(.4 + .6 * s, .4 + .6 * s); c.fillStyle = on && q > 0 ? '#fff7e8' : hexA(T.ink, .14); rr(c, -9, -57, 36, 46, 7); c.fill(); if (on && q > 0) { c.fillStyle = T.key; rr(c, 1, -50, 16, 4, 2); c.fill(); } c.restore(); }
    const tx = x + 142; txt(r.mode === 'wind' ? String(r.score) : clock(r.time), tx, y + 50, 46, T.ink, 'y'); txt(r.mode === 'wind' ? (r.rec ? 'puan, yeni rekor' : 'puan') : (r.rec ? 'süre, yeni rekor' : 'süre'), tx, y + 74, 17, r.rec ? T.key : hexA(T.ink, .8)); txt(r.mode === 'wind' ? 'En uzun seri ' + r.best + ' · ' + clock(r.time) : Layouts.list.find(l => l.id === r.id).name + ' dizilimi', tx, y + 100, 17, hexA(T.ink, .8)); y += 158;
    r.goals.forEach((g, i) => { const yy = y + i * 29; icon(c, g[1] ? 'check' : 'close', x + 11, yy + 8, g[1] ? 20 : 14, g[1] ? T.key : hexA(T.ink, .4), 2.6); txt(g[0], x + 32, yy + 14, 18, hexA(T.ink, g[1] ? 1 : .62)); }); y += 4 * 29 + 14;
    key('w-new', x, y, w, 58, 'Yeni dağıtım', () => start(r.mode, r.id)); y += 70; const hw = (w - 10) / 2; ghost('w-lay', x, y, hw, 54, 'Dizilimler', () => openSheet('layouts', r.mode)); ghost('w-home', x + hw + 10, y, hw, 54, 'Ana ekran', goHome); return y + 54; } },
  layouts: { title: () => sheetArg === 'wind' ? 'Rüzgâr' : 'Klasik', h: () => 2000, body(x, y, w) {
    const m = sheetArg, ls = Layouts.list.filter(l => !l.only || l.only === m), n = w > 620 ? 4 : w > 460 ? 3 : 2, g = 10, cw = (w - g * (n - 1)) / n, ch = 176, st = (store.stats[m].lay || {}); const order = m === 'wind' ? ['ada', 'yelken', 'avlu', 'firildak', 'kosk', 'merdiven', 'kaplumbaga'] : ['firildak', 'kosk', 'avlu', 'merdiven', 'kaplumbaga'];
    order.map(id => ls.find(l => l.id === id)).forEach((l, i) => { const bx = x + (i % n) * (cw + g), by = y + Math.floor(i / n) * (ch + g), id = 'lay-' + l.id; c.fillStyle = hexA(T.ink, isDown(id) ? .19 : .085); rr(c, bx, by, cw, ch, 14); c.fill(); const th = thumb(l, cw - 24, 104); c.drawImage(th, bx + (cw - th.width / dpr) / 2, by + 10 + (104 - th.height / dpr) / 2, th.width / dpr, th.height / dpr);
      txt(l.name, bx + 13, by + 138, 19, T.ink, 'y'); const q = st[l.id]; txt(LEVEL[m][l.id] + ', ' + (l.wide && W < 700 && H > W ? 'taşlar küçük' : l.pos.length + ' taş'), bx + 13, by + 159, 15.5, hexA(T.ink, .8)); if (q && q.blades) for (let d = 0; d < 4; d++) { c.save(); c.translate(bx + cw - 23, by + 139); c.rotate(d * Math.PI / 2); c.fillStyle = d < q.blades ? T.key : hexA(T.ink, .2); rr(c, -2, -11, 7, 9, 2); c.fill(); c.restore(); }
      hit(id, bx, by, cw, ch, () => start(m, l.id), l.name); });
    y += Math.ceil(order.length / n) * (ch + g) + 4; ghost('lay-help', x, y, w, 52, m === 'wind' ? 'Rüzgâr nasıl oynanır' : 'Klasik kurallar', () => m === 'wind' ? startTut() : openSheet('help', m), 'help'); return y + 52; } },
  help: { title: () => sheetArg === 'wind' ? 'Rüzgâr kuralları' : 'Klasik kurallar', h: () => 2000, body(x, y, w) {
    const R = sheetArg === 'wind' ? [['Rüzgârın değdiği taş', 'Üstü boş ve rüzgârın geldiği kenarı açık taşlar alınır. O kenarda ince bir çizgi görürsün.'], ['Her eşleşme çevirir', 'Rüzgâr saat yönünde çeyrek tur döner.'], ['Aynı aile tutar', 'Son aldığınla aynı aileden bir eş alırsan rüzgâr yerinde kalır ve seri uzar. Serideki her eş bir öncekinden çok puan verir.'], ['Rüzgâr taşları', 'D, G, B, K taşları rüzgârı kendi yönüne geçirir.'], ['Nefes', 'Aynı aileden her üçüncü eş bir nefes verir. Pusulada bir yöne dokununca o yönün taşları aydınlanır, bir daha dokununca bir nefesle rüzgâr oraya döner ve seri biter.']] : [['Açık taş', 'Üstünde taş olmayan, sağı ya da solu boş kalan taş alınır.'], ['Eşleşme', 'Aynı iki taş eşleşir. Bütün çiçekler birbiriyle, bütün mevsimler birbiriyle eşleşir. İki grup da madalyon içinde durur, renkleri ayrıdır.'], ['Çözüm', 'Her dağıtımın en az bir çözümü vardır. Aynı taştan dördü birden açıksa hepsini almak güvenlidir.'], ['Hamle kalmazsa', 'Geri alabilir ya da kalan taşları karıştırabilirsin. Karıştırılan masa da çözülebilir.'], ['Yakınlaştırma', 'Masayı iki parmağınla büyütüp tek parmağınla kaydırabilirsin.']];
    for (const [a, b] of R) { txt(a, x, y + 16, 20, T.ink, 'y'); y += 26; y += para(b, x, y + 14, w, 17.5, hexA(T.ink, .86)) + 16; } if (sheetArg === 'wind') { ghost('h-tut', x, y, w, 52, 'Dersi oyna', () => startTut()); y += 52; } return y; } },
  stats: { title: () => 'Kayıtlar', h: () => 2000, body(x, y, w) {
    for (const m of ['classic', 'wind']) { const s = store.stats[m]; txt(m === 'classic' ? 'Klasik' : 'Rüzgâr', x, y + 20, 24, T.ink, 'y'); y += 36; const v = [[s.played || 0, 'oyun'], [s.won || 0, 'bitirilen'], m === 'classic' ? [s.bestTime !== undefined ? clock(s.bestTime) : '–', 'en iyi süre'] : [s.bestScore || '–', 'en yüksek puan']]; if (m === 'wind') v.push([s.bestChain || '–', 'en uzun seri']); const n = v.length, cw = w / n; v.forEach((q, i) => { txt(String(q[0]), x + i * cw, y + 26, 30, T.ink, 'y'); const ls = wrap(q[1], cw - 8, 15.5, 'm'); ls.forEach((l, k) => txt(l, x + i * cw, y + 46 + k * 18, 15.5, hexA(T.ink, .78))); }); y += 84;
      const ids = Layouts.list.filter(l => s.lay && s.lay[l.id] && s.lay[l.id].won); for (const l of ids) { const q = s.lay[l.id]; c.fillStyle = hexA(T.ink, .16); c.fillRect(x, y - 6, w, 1); txt(l.name, x, y + 17, 18, T.ink, 'm'); txt(m === 'classic' ? clock(q.bestTime) : q.bestScore + ' puan', x + w, y + 17, 18, T.ink, 'b', 'right'); y += 34; } y += 22; } return y - 14; } },
  look: { title: () => 'Görünüm', h: () => Math.min(H * .66, 640), clear: true, body(x, y, w) {
    const lk = store.look, sec = s => { txt(s, x, y + 15, 17, hexA(T.ink, .8), 'b'); y += 27; }; const set = (k, v) => () => { if (lk[k] === v) return; lk[k] = v; Sound.play('pick'); applyLook(k === 'table'); persist(); };
    sec('Taş yüzü'); { const g = 9, cw = (w - 2 * g) / 3, ch = 92; A.FACES.forEach((f, i) => { const bx = x + i * (cw + g); chip('f-' + f.id, bx, y, cw, ch, lk.faces === f.id, set('faces', f.id), f.name); const t = tiles(29, Object.assign({}, lk, { faces: f.id, index: false })); const s1 = t.get(2), s2 = t.get(24); c.drawImage(s1, bx + cw / 2 - 31, y + 12, s1.width / dpr, s1.height / dpr); c.drawImage(s2, bx + cw / 2 + 1, y + 12, s2.width / dpr, s2.height / dpr); txt(f.name, bx + cw / 2, y + 80, 15.5, T.ink, 'm', 'center'); }); y += ch + 18; }
    sec('Malzeme'); { const n = A.MATERIALS.length, cw = w / n; A.MATERIALS.forEach((m, i) => { const t = tiles(33, Object.assign({}, lk, { material: m.id, index: false })), bx = x + i * cw + cw / 2, s = t.get(9); c.drawImage(s, bx - 17, y + 4, s.width / dpr, s.height / dpr); if (lk.material === m.id) { c.strokeStyle = T.key; c.lineWidth = 3; rr(c, bx - 24, y - 3, t.w / dpr + 17, t.h / dpr + 19, 11); c.stroke(); } txt(m.name, bx, y + 73, 14.5, T.ink, lk.material === m.id ? 'b' : 'm', 'center'); hit('mt-' + m.id, bx - cw / 2, y - 2, cw, 80, set('material', m.id), m.name); }); y += 94; }
    sec('Sırt rengi'); { const n = A.BACKS.length, cw = w / n; A.BACKS.forEach((b, i) => { const bx = x + i * cw + cw / 2; const g = c.createLinearGradient(bx - 16, y, bx + 16, y + 36); g.addColorStop(0, b.c[0]); g.addColorStop(1, b.c[1]); c.fillStyle = g; rr(c, bx - 17, y + 3, 34, 34, 9); c.fill(); if (lk.back === b.id) { c.strokeStyle = T.key; c.lineWidth = 3; rr(c, bx - 21, y - 1, 42, 42, 12); c.stroke(); } txt(b.name, bx, y + 57, 14.5, T.ink, lk.back === b.id ? 'b' : 'm', 'center'); hit('bk-' + b.id, bx - cw / 2, y - 3, cw, 66, set('back', b.id), b.name); }); y += 77; }
    sec('Masa'); { const g = 9, n = w > 480 ? 6 : 3, cw = (w - (n - 1) * g) / n, ch = 78; A.TABLES.forEach((t, i) => { const bx = x + (i % n) * (cw + g), by = y + Math.floor(i / n) * (ch + g); const s = swatch(t.id, cw, 52); c.save(); rr(c, bx, by, cw, 52, 11); c.clip(); c.drawImage(s, bx, by, cw, 52); c.restore(); c.strokeStyle = lk.table === t.id ? T.key : hexA(T.ink, .25); c.lineWidth = lk.table === t.id ? 3 : 1; rr(c, bx, by, cw, 52, 11); c.stroke(); txt(t.name, bx + cw / 2, by + 69, 15, T.ink, lk.table === t.id ? 'b' : 'm', 'center'); hit('tb-' + t.id, bx, by, cw, ch, () => { lk.own = true; set('table', t.id)(); persist(); }, t.name); }); y += Math.ceil(A.TABLES.length / n) * (ch + g) + 8; }
    const tg = (id, s, d, v, fn) => { txt(s, x, y + 20, 18, T.ink, 'm'); txt(d, x, y + 39, 15, hexA(T.ink, .72)); const bx = x + w - 54; c.fillStyle = v ? T.key : hexA(T.ink, .22); rr(c, bx, y + 9, 54, 30, 15); c.fill(); A.dot(c, bx + (v ? 39 : 15), y + 24, 11.5, v ? T.panel : T.ink); hit(id, x, y, w, 48, fn, s); y += 58; };
    tg('o-idx', 'Köşe işaretleri', 'Taşların köşesinde rakam ve harf', lk.index, () => set('index', !lk.index)()); tg('o-free', 'Açık taşları belirt', 'Klasikte alınamayan taşlar gölgede kalır', store.opt.showFree, () => { store.opt.showFree = !store.opt.showFree; Sound.play('tap'); persist(); }); tg('o-snd', 'Ses', 'Taş, rüzgâr ve seri sesleri', store.opt.sound, toggleSound); return y - 8; } }
};
const LEVEL = { classic: { firildak: 'Kolay', kosk: 'Orta', avlu: 'Orta', merdiven: 'Zor', kaplumbaga: 'Zor' }, wind: { avlu: 'Kolay', kosk: 'Orta', firildak: 'Orta', kaplumbaga: 'Orta', ada: 'Orta', merdiven: 'Zor', yelken: 'Zor' } };
function chip(id, x, y, w, h, on, fn, name) { c.fillStyle = hexA(T.ink, isDown(id) ? .2 : .085); rr(c, x, y, w, h, 13); c.fill(); if (on) { c.strokeStyle = T.key; c.lineWidth = 3; c.stroke(); } hit(id, x, y, w, h, fn, name); }
const sw = new Map(); function swatch(id, w, h) { const k = id + Math.round(w) + dpr; if (!sw.has(k)) { const q = A.mk(1, 1); A.drawTable(q, w * 1.6, h * 1.6, dpr, id); sw.set(k, q); } return sw.get(k); }
const th = new Map();
function thumb(l, w, h) {
  const k = [l.id, Math.round(w), dpr, store.look.material, store.look.back].join(); if (th.has(k)) return th.get(k); if (th.size > 40) th.clear(); const m = A.byId(A.MATERIALS, store.look.material), b = A.byId(A.BACKS, store.look.back), s = Math.min(w / (l.w / 2 + .3), h / (l.h / 2 * A.ASPECT + .4)) , e = s * .15, q = A.mk((l.w / 2 * s + e * 2 + 2) * dpr, (l.h / 2 * s * A.ASPECT + e * 2 + 2) * dpr), x = q.getContext('2d'); x.scale(dpr, dpr);
  const o = l.pos.slice().sort((p, r) => p[2] - r[2] || p[0] + p[1] - r[0] - r[1]); const top = l.depth - 1; for (const p of o) { const px0 = p[0] / 2 * s - p[2] * e * .7 + e * 1.4 + 1, py = p[1] / 2 * s * A.ASPECT - p[2] * e + e * 1.6 + 1, W2 = s - .7, H2 = s * A.ASPECT - .7; x.fillStyle = 'rgba(10,2,2,.22)'; rr(x, px0 + e * .5, py + e * .9, W2 + .8, H2 + .8, s * .16); x.fill(); x.fillStyle = b.c[1]; rr(x, px0 + e * .6, py + e * .85, W2, H2, s * .16); x.fill(); const g = x.createLinearGradient(px0, py, px0, py + H2); g.addColorStop(0, m.face[0]); g.addColorStop(1, m.face[1]); x.fillStyle = g; rr(x, px0, py, W2, H2, s * .16); x.fill(); const d = (top - p[2]) * .1; if (d > 0) { x.fillStyle = 'rgba(50,20,10,' + d + ')'; x.fill(); } } th.set(k, q); return q;
}
let sheetBox = null;
function drawSheet() {
  const S = SHEETS[sheet], w = Math.min(W, 560), pad = 20, head = 62, maxH = H - (S.clear ? H * .34 : Math.max(18, H * .04));
  if (!S.clear) { c.fillStyle = 'rgba(12,3,3,' + .5 * sheetP + ')'; c.fillRect(0, 0, W, H); hit('scrim', 0, 0, W, H, () => { if (!S.noClose) closeSheet(); }); }
  let h = Math.min(maxH, S.h() + safeB); if (S.h() === 2000 && scroll.content && scroll.for === sheet + sheetArg) h = Math.min(maxH, scroll.content + head + 26 + safeB);
  const x = (W - w) / 2, y = H - h * sheetP; sheetBox = { x, y, w, h };
  if (S.clear) { c.clearRect(0, 0, W, H); vitrin(y); hit('scrim', 0, 0, W, H, () => closeSheet()); }
  c.fillStyle = 'rgba(12,3,3,.3)'; rr(c, x, y - 3, w, h + 60, 24); c.fill(); c.fillStyle = T.panel; rr(c, x, y, w, h + 60, 22); c.fill(); c.fillStyle = hexA(T.ink, .12); c.fillRect(x + 22, y, w - 44, 1); hit('sheet', x, y, w, h, () => {});
  c.save(); c.beginPath(); c.rect(x, y + head, w, h - head); c.clip(); clip = { y: y + head, h: h - head }; const y0 = y + head + 4 - scroll.y, end = S.body(x + pad, y0, w - pad * 2); clip = null; c.restore();
  scroll.content = end - y0; scroll.for = sheet + sheetArg; scroll.max = Math.max(0, scroll.content + 24 + safeB - (h - head)); if (scroll.y > scroll.max && !drag) scroll.y = scroll.max;
  if (S.h() === 2000 && Math.abs(Math.min(maxH, scroll.content + head + 26 + safeB) - h) > 1) wake();
  txt(S.title(), x + pad, y + 41, 27, T.ink, 'y'); if (scroll.y > 2) { c.fillStyle = hexA(T.ink, .14); c.fillRect(x, y + head, w, 1); }
  if (!S.noClose) { icon(c, 'close', x + w - 32, y + 32, 22, T.ink); hit('close', x + w - 62, y + 4, 60, 56, () => closeSheet(), 'Kapat'); }
}
function vitrin(bottom) { // Görünüm levhasının üstünde duran örnek taşlar
  const F = [4, 15, 18, 27, 34], n = 5, w = Math.min(76, (Math.min(W, 560) - 40) / 5.3, (bottom - 30) / 1.7), t = tiles(w), x0 = W / 2 - (n * w * 1.06) / 2, y = Math.max(10, bottom / 2 - w * .66); F.forEach((f, i) => { const x = x0 + i * w * 1.06, yy = y + [5, -3, 3, -4, 4][i]; img(t.shadow, x - t.pad / dpr, yy - t.pad / dpr); }); F.forEach((f, i) => img(t.get(f), x0 + i * w * 1.06, y + [5, -3, 3, -4, 4][i]));
}

function draw() {
  c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); hits = []; clip = null;
  if (scroll.v && !drag) { scroll.y += scroll.v; scroll.v *= .94; if (scroll.y < 0 || scroll.y > scroll.max || Math.abs(scroll.v) < .2) { scroll.v = 0; scroll.y = Math.max(0, Math.min(scroll.max, scroll.y)); } }
  if (screen === 'game' && G) drawGame(); else drawHome();
  if (sheet) { hits = []; drawSheet(); }
}

// ================= Girdi =================
let drag = null; const pts = new Map(); let pinch = null;
const inside = (h, x, y, m) => x >= h.x - m && x <= h.x + h.w + m && y >= h.y - m && y <= h.y + h.h + m;
function onDown(id, x, y) {
  pts.set(id, { x, y }); if (pts.size === 2 && screen === 'game' && !sheet && !tut) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: view.s, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, x: view.x, y: view.y }; down = null; pressT = -1; return wake(); } if (pts.size > 1) return;
  scroll.v = 0; let h = null; for (let i = hits.length - 1; i >= 0; i--) if (inside(hits[i], x, y, 0)) { h = hits[i]; break; }
  if (h) down = { id: h.id, fn: h.fn, in: true, x, y, r: h, t: now() }; else down = { id: null, x, y, t: now(), board: screen === 'game' && !sheet };
  if (down.board && now() > lock) { const i = topAt(x, y); down.tile = i; pressT = i >= 0 && G.isFree(i) ? i : -1; }
  if (sheet && scroll.max > 0 && y > sheetBox.y + 60) drag = { y, y0: scroll.y, on: false, ly: y, lt: now() }; else if (down.board && view.s > 1) drag = { pan: true, x, y, vx: view.x, vy: view.y, on: false };
  wake();
}
function onMove(id, x, y) {
  if (!pts.has(id)) return; pts.set(id, { x, y });
  if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], s = Math.max(1, Math.min(2.6, pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d)), B = lay().area, mx = B.x + B.w / 2, my = B.y + B.h / 2, cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, k = s / pinch.s; view.s = s; view.x = cx - mx - (pinch.cx - mx - pinch.x) * k; view.y = cy - my - (pinch.cy - my - pinch.y) * k; clampView(); return wake(); }
  if (!down) return;
  if (drag) { if (drag.pan) { if (!drag.on && Math.hypot(x - drag.x, y - drag.y) > 9) { drag.on = true; pressT = -1; } if (drag.on) { view.x = drag.vx + x - drag.x; view.y = drag.vy + y - drag.y; clampView(); } } else { if (!drag.on && Math.abs(y - drag.y) > 7) { drag.on = true; down.in = false; } if (drag.on) { let ny = drag.y0 - (y - drag.y); if (ny < 0) ny *= .35; if (ny > scroll.max) ny = scroll.max + (ny - scroll.max) * .35; scroll.y = ny; const t = now(); if (t > drag.lt) { drag.v = (drag.v || 0) * .6 + (drag.ly - y) / (t - drag.lt) * 16 * .4; drag.ly = y; drag.lt = t; } } } }
  if (down.r && !(drag && drag.on)) down.in = inside(down.r, x, y, 14); if (down.board && Math.hypot(x - down.x, y - down.y) > 16) { pressT = -1; down.tile = -2; } wake();
}
function clampView() { const B = lay().area, mx = B.w * (view.s - 1) / 2, my = B.h * (view.s - 1) / 2; view.x = Math.max(-mx, Math.min(mx, view.x)); view.y = Math.max(-my, Math.min(my, view.y)); if (view.s <= 1.001) view.x = view.y = 0; }
function onUp(id, x, y, cancel) {
  if (!pts.has(id)) return; pts.delete(id); if (pinch) { if (!pts.size) { pinch = null; if (view.s < 1.06) { view.s = 1; view.x = view.y = 0; } } drag = null; down = null; return wake(); }
  const d = down, g = drag; down = null; drag = null; pressT = -1;
  if (g && g.on) { if (!g.pan) { scroll.v = now() - g.lt < 80 ? Math.max(-40, Math.min(40, g.v || 0)) : 0; if (scroll.y < 0 || scroll.y > scroll.max) { const s0 = scroll.y, t = scroll.y < 0 ? 0 : scroll.max; scroll.v = 0; anim(200, p => { scroll.y = s0 + (t - s0) * p; }); } } return wake(); }
  if (!d || cancel) return wake();
  if (d.board) { if (d.tile !== undefined && d.tile !== -2 && now() > lock) tapTile(d.tile); } else if (d.in && d.fn) d.fn(); wake();
}
function bind() {
  const P = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (q) {} onDown(e.pointerId, ...P(e)); });
  cv.addEventListener('pointermove', e => onMove(e.pointerId, ...P(e))); cv.addEventListener('pointerup', e => { Sound.unlock(); onUp(e.pointerId, ...P(e)); }); cv.addEventListener('pointercancel', e => onUp(e.pointerId, 0, 0, true));
  cv.addEventListener('touchend', () => Sound.unlock(), { passive: true }); for (const n of ['touchstart', 'touchmove']) cv.addEventListener(n, e => e.preventDefault(), { passive: false }); for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, e => e.preventDefault());
  cv.addEventListener('wheel', e => { if (sheet && scroll.max) { scroll.y = Math.max(0, Math.min(scroll.max, scroll.y + e.deltaY)); wake(); } e.preventDefault(); }, { passive: false });
  root.addEventListener('resize', resize); root.addEventListener('orientationchange', () => setTimeout(resize, 120));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G) persist(); pushCloud(); } else { lastTick = now(); wake(); } }); root.addEventListener('pagehide', () => { if (G) persist(); pushCloud(); });
  root.addEventListener('keydown', e => { Sound.unlock(); if (e.key === 'Escape') { if (sheet) { if (!SHEETS[sheet].noClose) closeSheet(); } else if (G) openMenu(); } if (!G || sheet || tut) return; const k = e.key.toLowerCase(); if (k === 'z' || k === 'u') doUndo(); if (k === 'h' || k === 'i') doHint(); });
  lastTick = now(); setInterval(() => { const t = now(), d = (t - lastTick) / 1000; lastTick = t; if (G && !tut && !sheet && screen === 'game' && !document.hidden && d < 5) { const s = Math.floor(G.time); if (G.left()) G.time += d; if (G.mode === 'classic' && Math.floor(G.time) !== s) wake(); if (Math.floor(G.time) % 15 === 0 && Math.floor(G.time) !== s) persist(); } }, 250);
}
function boot(d) {
  if (d && d.store) { const o = mix(d.store); if (o.ts >= store.ts) store = o; }
  Sound.set(store.opt.sound); bind(); resize(); if (d && d.screen === 'game' && d.mode && store.games[d.mode]) resume(d.mode); else { spin = -2.4; anim(1300, p => { spin = -2.4 * (1 - p); }, { tag: 'spin' }); }
  linkCloud();
}
async function load() { try { const F = root.FONT_DATA, b = s => { const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return u.buffer; }; const l = [new FontFace('Yeseva One', b(F.Yeseva), { weight: '400' }), new FontFace('Alegreya Sans', b(F.Alegreya500), { weight: '500' }), new FontFace('Alegreya Sans', b(F.Alegreya700), { weight: '700' })]; await Promise.all(l.map(f => f.load())); l.forEach(f => document.fonts.add(f)); } catch (e) {} }
load().then(() => { const h = root.claude && root.claude.hot; if (h && h.snapshot) h.snapshot(() => { if (G) persist(); return { store: JSON.parse(JSON.stringify(store)), screen: tut ? 'home' : screen, mode: G && G.mode }; }); if (h && h.ready) h.ready(boot); else boot(h && h.data); });

root.addEventListener('storage', e => { if (e.key === 'rt-doc-theme') followTheme(); }); root.addEventListener('pageshow', followTheme); if (sysLight && sysLight.addEventListener) sysLight.addEventListener('change', followTheme);
root.Poyraz = { get G() { return G; }, get store() { return store; }, get sheet() { return sheet; }, get screen() { return screen; }, get tut() { return tut; }, get hits() { return hits; }, get ready() { return W > 0; }, get busy() { return tweens.length; }, get layout() { return G && lay(); }, at, topAt, start, status: () => G && G.status() };
})(typeof window !== 'undefined' ? window : globalThis);
