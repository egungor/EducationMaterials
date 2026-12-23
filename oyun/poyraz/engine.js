/* Poyraz: oyun kuralları. Çizim ve arayüzden bağımsızdır; Node'da da çalışır. */
(function (root) {
'use strict';

// ---- Rastgelelik (tohumlu) ----
function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(a, r) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

// ---- Taşlar ----
// 0-8 karakter, 9-17 daire, 18-26 bambu, 27-30 rüzgâr (D G B K), 31-33 ejder, 34-37 çiçek, 38-41 mevsim
const FAM = { MAN: 0, PIN: 1, SOU: 2, WIND: 3, DRAGON: 4, BONUS: 5 };
function keyOf(f) { return f < 34 ? f : f < 38 ? 34 : 35; }
function famOf(f) { return f < 27 ? Math.floor(f / 9) : f < 31 ? 3 : f < 34 ? 4 : 5; }
// Yönler saat yönünde: 0 kuzey, 1 doğu, 2 güney, 3 batı
const WIND_DIR = { 27: 1, 28: 2, 29: 3, 30: 0 };
function fullSet() {
  const s = [];
  for (let f = 0; f < 34; f++) for (let k = 0; k < 4; k++) s.push(f);
  for (let f = 34; f < 42; f++) s.push(f);
  return s;
}

// ---- Tahta geometrisi: konumlar yarım taş birimindedir ----
function Board(pos) {
  const n = pos.length;
  this.n = n; this.pos = pos;
  this.above = []; this.below = []; this.side = [[], [], [], []];
  for (let i = 0; i < n; i++) {
    const a = pos[i], up = [], dn = [], s = [[], [], [], []];
    for (let j = 0; j < n; j++) if (j !== i) {
      const b = pos[j], dx = b[0] - a[0], dy = b[1] - a[1];
      if (b[2] === a[2] + 1 && Math.abs(dx) < 2 && Math.abs(dy) < 2) up.push(j);
      if (b[2] === a[2] - 1 && Math.abs(dx) < 2 && Math.abs(dy) < 2) dn.push(j);
      if (b[2] === a[2]) {
        if (dy === -2 && Math.abs(dx) < 2) s[0].push(j);
        if (dx === 2 && Math.abs(dy) < 2) s[1].push(j);
        if (dy === 2 && Math.abs(dx) < 2) s[2].push(j);
        if (dx === -2 && Math.abs(dy) < 2) s[3].push(j);
      }
    }
    this.above.push(up); this.below.push(dn);
    for (let d = 0; d < 4; d++) this.side[d].push(s[d]);
  }
}
Board.prototype.covered = function (alive, i) { const a = this.above[i]; for (let k = 0; k < a.length; k++) if (alive[a[k]]) return true; return false; };
Board.prototype.open = function (alive, i, d) { const a = this.side[d][i]; for (let k = 0; k < a.length; k++) if (alive[a[k]]) return false; return true; };
// wind < 0: klasik kural (sağ ya da sol açık). Aksi hâlde yalnızca rüzgârın geldiği yan.
Board.prototype.free = function (alive, i, wind) {
  if (!alive[i] || this.covered(alive, i)) return false;
  return wind < 0 ? (this.open(alive, i, 1) || this.open(alive, i, 3)) : this.open(alive, i, wind);
};
Board.prototype.freeList = function (alive, wind) { const r = []; for (let i = 0; i < this.n; i++) if (this.free(alive, i, wind)) r.push(i); return r; };

// ---- Rüzgâr modu kuralı ----
const RULE = { breath: 2, max: 6, chain: 3 }; // başlangıç nefesi, üst sınır, kaçlı seride nefes kazanılır
// Eşleşmeden sonra rüzgârın yeni yönü. fam: önceki eşleşmenin ailesi (-1: yok)
function nextWind(wind, lastFam, face) {
  if (WIND_DIR[face] !== undefined) return WIND_DIR[face];
  if (famOf(face) === lastFam) return wind;
  return (wind + 1) & 3;
}

// ---- Dağıtım: oyunu baştan sona kendi kendine oynayarak taşları yerleştirir, bu yüzden her dağıtımın çözümü vardır ----
// faces: yerleştirilecek taşlar (her anahtardan çift sayıda), idx: canlı konumlar
function deal(board, alive0, faces, r, opt) {
  const wind0 = opt.wind, classic = wind0 < 0;
  const pairsOf = () => {
    const by = {};
    for (const f of faces) (by[keyOf(f)] = by[keyOf(f)] || []).push(f);
    const ps = [];
    for (const k in by) { const l = shuffle(by[k].slice(), r); for (let i = 0; i + 1 < l.length; i += 2) ps.push([l[i], l[i + 1]]); }
    return shuffle(ps, r);
  };
  for (let attempt = 0; attempt < (opt.tries || 400); attempt++) {
    const alive = alive0.slice(), out = new Array(board.n).fill(-1), sol = [];
    const pairs = pairsOf();
    let chain = 0, left = pairs.length, wind = wind0, fam = opt.fam === undefined ? -1 : opt.fam, breath = opt.breath || 0, ok = true;
    while (left > 0) {
      let fr = board.freeList(alive, classic ? -1 : wind);
      if (fr.length < 2) {
        if (classic || breath <= (opt.reserve || 0)) { ok = false; break; }
        const ds = shuffle([0, 1, 2, 3].filter(d => d !== wind && board.freeList(alive, d).length >= 2), r);
        if (!ds.length) { ok = false; break; }
        wind = ds[0]; breath--; chain = 0; fam = -1; sol.push({ turn: wind });
        fr = board.freeList(alive, wind);
      }
      // Yüksek kuleler dipte kalmasın diye seçim üst katlara biraz ağırlık verir
      const w = fr.map(i => 1 + board.pos[i][2] * 0.9 + board.below[i].length * 0.25);
      const pick = () => { let s = 0; for (const v of w) s += v; let t = r() * s; for (let k = 0; k < w.length; k++) { t -= w[k]; if (t <= 0) { return k; } } return w.length - 1; };
      const ka = pick(), a = fr[ka]; fr.splice(ka, 1); w.splice(ka, 1);
      const b = fr[pick()];
      // Rüzgâr modunda çözüm yolu ara sıra aynı aileyi üst üste kullansın ki seri kurmak mümkün olsun
      let pi = pairs.length - 1;
      if (!classic && fam >= 0 && r() < 0.35) { for (let k = pairs.length - 1; k >= 0; k--) if (famOf(pairs[k][0]) === fam) { pi = k; break; } }
      const p = pairs.splice(pi, 1)[0];
      out[a] = p[0]; out[b] = p[1]; alive[a] = 0; alive[b] = 0; left--;
      sol.push({ a: a, b: b });
      if (!classic) {
        const f2 = famOf(p[0]); chain = f2 === fam ? chain + 1 : 1;
        wind = nextWind(wind, fam, p[0]); fam = f2;
        if (chain % RULE.chain === 0) breath = Math.min(RULE.max, breath + 1);
      }
    }
    if (ok) return { faces: out, solution: sol };
  }
  return null;
}

// ---- Oyun durumu ----
function Game(o) { Object.assign(this, o); this.board = new Board(this.pos); }
Game.create = function (mode, layout, seed) {
  const r = rng(seed), pos = layout.pos, board = new Board(pos);
  let set = fullSet();
  if (pos.length < 144) { // kısa dizilimler: her desenden yalnızca bir çift, sonra kalan çiftlerden rastgele
    set = pickPairs(pos.length / 2, r);
  }
  const alive = new Array(pos.length).fill(1), wind = mode === 'wind' ? Math.floor(r() * 4) : -1;
  const d = deal(board, alive, set, r, { wind: wind, breath: RULE.breath, reserve: 0 });
  if (!d) return Game.create(mode, layout, seed + 7919);
  return new Game({ mode: mode, layoutId: layout.id, pos: pos, faces: d.faces, alive: alive, wind: wind, lastFam: -1, breath: mode === 'wind' ? RULE.breath : 0,
    chain: 0, best: 0, score: 0, moves: 0, undos: 0, hints: 0, shuffles: 0, spent: 0, time: 0, seed: seed, hist: [], solution: d.solution, w: layout.w, h: layout.h });
};
function pickPairs(n, r) {
  const ps = [];
  for (let k = 0; k < 34; k++) ps.push([k, k]);
  const fl = shuffle([34, 35, 36, 37], r), se = shuffle([38, 39, 40, 41], r);
  ps.push([fl[0], fl[1]], [se[0], se[1]]);
  const extra = shuffle(ps.slice(0, 34).map(p => p.slice()).concat([[fl[2], fl[3]], [se[2], se[3]]]), r);
  let use = n <= 36 ? shuffle(ps, r).slice(0, n) : ps.concat(extra.slice(0, n - 36));
  return [].concat.apply([], use);
}
const P = Game.prototype;
P.isFree = function (i, wind) { return this.board.free(this.alive, i, this.mode === 'wind' ? (wind === undefined ? this.wind : wind) : -1); };
P.left = function () { let c = 0; for (const a of this.alive) if (a) c++; return c; };
P.canMatch = function (a, b) { return a !== b && keyOf(this.faces[a]) === keyOf(this.faces[b]); };
P.matches = function (wind) {
  const fr = this.board.freeList(this.alive, this.mode === 'wind' ? (wind === undefined ? this.wind : wind) : -1), r = [];
  for (let i = 0; i < fr.length; i++) for (let j = i + 1; j < fr.length; j++) if (keyOf(this.faces[fr[i]]) === keyOf(this.faces[fr[j]])) r.push([fr[i], fr[j]]);
  return r;
};
P.snap = function () { return { wind: this.wind, lastFam: this.lastFam, breath: this.breath, chain: this.chain, best: this.best, score: this.score, spent: this.spent }; };
P.windAfter = function (face) { return nextWind(this.wind, this.lastFam, face); };
P.play = function (a, b) {
  if (!this.canMatch(a, b) || !this.isFree(a) || !this.isFree(b)) return null;
  const before = this.snap(), f = this.faces[a], fam = famOf(f);
  this.hist.push({ a: a, b: b, s: before });
  this.alive[a] = 0; this.alive[b] = 0; this.moves++;
  const ev = { from: this.wind, to: this.wind, gain: 0, breath: 0, held: false };
  if (this.mode === 'wind') {
    ev.to = nextWind(this.wind, this.lastFam, f);
    ev.held = fam === this.lastFam;
    this.chain = ev.held ? this.chain + 1 : 1;
    this.best = Math.max(this.best, this.chain);
    ev.gain = 10 * this.chain; this.score += ev.gain;
    if (this.chain % RULE.chain === 0 && this.breath < RULE.max) { this.breath++; ev.breath = 1; }
    this.wind = ev.to; this.lastFam = fam;
  }
  return ev;
};
P.turnWind = function (d) {
  if (this.mode !== 'wind' || this.breath < 1 || d === this.wind) return false;
  this.hist.push({ turn: d, s: this.snap() });
  this.breath--; this.spent++; this.wind = d; this.lastFam = -1; this.chain = 0;
  return true;
};
P.undo = function () {
  const h = this.hist.pop(); if (!h) return null;
  if (h.faces) { this.faces = h.faces; this.pos = h.pos; this.alive = h.alive; this.board = new Board(this.pos); }
  if (h.a !== undefined) { this.alive[h.a] = 1; this.alive[h.b] = 1; }
  Object.assign(this, h.s); this.undos++;
  return h;
};
// 'won' | 'play' | 'breath' (yalnızca nefes harcayarak sürer) | 'stuck'
P.status = function () {
  if (!this.left()) return 'won';
  if (this.matches().length) return 'play';
  if (this.mode === 'wind' && this.breath > 0) for (let d = 0; d < 4; d++) if (d !== this.wind && this.matches(d).length) return 'breath';
  return 'stuck';
};
// Kalan taşları çözülebilir biçimde yeniden dağıtır. Yerinde çözülemiyorsa kuleleri alçaltır.
P.reshuffle = function (seed) {
  const r = rng(seed), live = [];
  for (let i = 0; i < this.pos.length; i++) if (this.alive[i]) live.push(i);
  const faces = live.map(i => this.faces[i]), wind = this.mode === 'wind' ? this.wind : -1;
  const opt = { wind: wind, breath: this.mode === 'wind' ? Math.max(this.breath, 1) : 0, reserve: 0, tries: 120 };
  let pos = this.pos, alive = this.alive, d = deal(this.board, this.alive, faces, r, opt);
  if (!d) {
    const order = this.pos.map((p, i) => i).sort((a, b) => this.pos[a][2] - this.pos[b][2] || Math.hypot(this.pos[b][0] + 1 - this.w / 2, this.pos[b][1] + 1 - this.h / 2) * -1 + Math.hypot(this.pos[a][0] + 1 - this.w / 2, this.pos[a][1] + 1 - this.h / 2));
    alive = new Array(this.pos.length).fill(0); for (let k = 0; k < live.length; k++) alive[order[k]] = 1;
    d = deal(this.board, alive, faces, r, opt);
    if (!d) return false;
  }
  const h = { faces: this.faces, pos: this.pos, alive: this.alive.slice(), s: this.snap() };
  this.hist.push(h);
  this.faces = d.faces.map((f, i) => f < 0 ? this.faces[i] : f); this.alive = alive.slice(); this.shuffles++;
  if (this.mode === 'wind') { this.breath = opt.breath; this.lastFam = -1; this.chain = 0; }
  return true;
};
P.clone = function () {
  const g = Object.create(Game.prototype);
  for (const k of ['mode', 'pos', 'faces', 'board', 'wind', 'lastFam', 'breath', 'chain', 'best', 'score', 'spent', 'w', 'h', 'moves']) g[k] = this[k];
  g.alive = this.alive.slice(); g.hist = []; return g;
};
// Kısa rastgele oyunlarla hangi hamlenin tahtayı açık tuttuğunu ölçer
function playout(g, r) {
  for (;;) {
    const m = g.matches();
    if (m.length) {
      let p = m[Math.floor(r() * m.length)];
      if (m.length > 1) { const q = m[Math.floor(r() * m.length)]; if (weight(g, q) > weight(g, p)) p = q; }
      g.play(p[0], p[1]); g.hist.length = 0; continue;
    }
    if (g.mode !== 'wind' || g.breath < 1) return g.left();
    let bd = -1, bn = 0; for (let d = 0; d < 4; d++) { const n = d === g.wind ? 0 : g.matches(d).length; if (n > bn) { bn = n; bd = d; } }
    if (bd < 0) return g.left();
    g.turnWind(bd); g.hist.length = 0;
  }
}
function weight(g, p) { return g.board.below[p[0]].length + g.board.below[p[1]].length + 2 * (g.pos[p[0]][2] + g.pos[p[1]][2]); }
P.hint = function (ms, seed) {
  const r = rng(seed || 1), now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const seen = {}, opts = [];
  for (const m of this.matches()) opts.push({ a: m[0], b: m[1], n: 0, s: 0 });
  if (this.mode === 'wind' && this.breath > 0 && opts.length === 0)
    for (let d = 0; d < 4; d++) if (d !== this.wind && this.matches(d).length) opts.push({ turn: d, n: 0, s: 0 });
  if (!opts.length) return null;
  if (opts.length === 1) return opts[0];
  const end = now() + ms; let k = 0;
  do {
    const o = opts[k++ % opts.length], g = this.clone();
    if (o.turn !== undefined) g.turnWind(o.turn); else g.play(o.a, o.b);
    const l = playout(g, r); o.n++; o.s += l === 0 ? 60 : -l;
  } while (now() < end || k < opts.length);
  opts.sort((x, y) => y.s / y.n - x.s / x.n);
  return opts[0];
};
P.save = function () {
  return { v: 1, mode: this.mode, layoutId: this.layoutId, faces: this.faces, alive: this.alive.map(Number).join(''), wind: this.wind, lastFam: this.lastFam, breath: this.breath, chain: this.chain, best: this.best,
    score: this.score, moves: this.moves, undos: this.undos, hints: this.hints, shuffles: this.shuffles, spent: this.spent, time: this.time, seed: this.seed,
    hist: this.hist.slice(-200).map(h => h.faces ? { faces: h.faces, alive: h.alive.map(Number).join(''), s: h.s } : h) };
};
Game.load = function (o, layout) {
  if (!o || o.v !== 1 || !layout || o.faces.length !== layout.pos.length || o.alive.length !== layout.pos.length) return null;
  const g = new Game(Object.assign({}, o, { pos: layout.pos, w: layout.w, h: layout.h, alive: o.alive.split('').map(Number) }));
  g.hist = o.hist.map(h => h.faces ? { faces: h.faces, pos: layout.pos, alive: h.alive.split('').map(Number), s: h.s } : h);
  delete g.v; return g;
};

root.Engine = { rng, shuffle, FAM, keyOf, famOf, WIND_DIR, fullSet, Board, Game, nextWind, playout, RULE };
})(typeof window !== 'undefined' ? window : globalThis);
