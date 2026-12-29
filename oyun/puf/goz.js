/* Göz: kamera karesinde oyuncağın topunu ve borusunu bulur, topun sepetten kaç yarıçap yükseldiğini ölçer.
   Kare yalnızca bellekte işlenir; saklanmaz, hiçbir yere gönderilmez. Hem tarayıcıda hem Node'da çalışır.
   Kullanım: const g = new Goz(240, 320); g.kare(rgba, saniye) -> g.d ; g.dokun(x, y) topu elle seçer. */
(function (kok) {
'use strict';
const N1 = 40, N2 = 48, NB = N1 * N2;
// renk -> (kırmızı-yeşil, sarı-mavi) kutusu; parlaklıktan büyük ölçüde bağımsız
const KUTU = new Uint16Array(32768), DOY = new Float32Array(32768), TON = new Float32Array(32768), PAR = new Float32Array(32768);
for (let i = 0; i < 32768; i++) {
  const R = (i >> 10) * 8 + 4, G = (i >> 5 & 31) * 8 + 4, B = (i & 31) * 8 + 4, S = R + G + B + 36;
  const a = (R - G) / S, b = (R + G - 2 * B) / S; // a: -1..1, b: -2..1
  KUTU[i] = Math.max(0, Math.min(N1 - 1, (a + .55) / 1.1 * N1 | 0)) * N2 + Math.max(0, Math.min(N2 - 1, (b + 1.1) / 1.95 * N2 | 0));
  const mx = Math.max(R, G, B), mn = Math.min(R, G, B), d = mx - mn; DOY[i] = d / (mx + 12); PAR[i] = mx / 255;
  TON[i] = d < 6 ? -1 : (mx === R ? ((G - B) / d + 6) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4) * 60;
}
const yumusat = h => { // 3x3 bulanıklaştırma, toplamı 1
  const o = new Float32Array(NB); let t = 0;
  for (let i = 0; i < N1; i++) for (let j = 0; j < N2; j++) { const v = h[i * N2 + j]; if (!v) continue; t += v;
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const y = i + a, x = j + b; if (y < 0 || x < 0 || y >= N1 || x >= N2) continue; o[y * N2 + x] += v * (a ? .25 : .5) * (b ? .25 : .5); } }
  if (t) for (let i = 0; i < NB; i++) o[i] /= t; return o;
};
class Goz {
  constructor(W, H) {
    this.W = W; this.H = H; this.ix = new Uint16Array(W * H); this.P = new Float32Array(W * H); this.I = new Float64Array((W + 1) * (H + 1));
    this.lut = new Float32Array(NB); this.B = new Float32Array(W * H); this.onc = new Uint8Array(W * H); this.sifirla();
  }
  sifirla() { this.d = { evre: 'ara', x: 0, y: 0, r: 0, guven: 0, yukseklik: 0, havada: false, gorunur: false, boru: false, t: 0 }; this.aday = null; this.kilit = false; this.n = 0; this.ust = 0; this.kayip = 0; }
  // ---- temel ----
  renkler(px) { const ix = this.ix; for (let i = 0, j = 0; i < ix.length; i++, j += 4) ix[i] = px[j] >> 3 << 10 | px[j + 1] >> 3 << 5 | px[j + 2] >> 3; }
  toplam(fn) { const { W, H, I, P, ix } = this; for (let y = 0, i = 0; y < H; y++) { let s = 0; const a = y * (W + 1), b = a + W + 1; for (let x = 0; x < W; x++, i++) { const v = P[i] = fn(ix[i]); s += v; I[b + x + 1] = I[a + x + 1] + s; } } }
  // topun rengindeki duran eşyalar bastırılır: kamera sabit durduğu için onların yeri değişmez
  toplamB() { const { W, H, I, P, ix, B, lut } = this; for (let y = 0, i = 0; y < H; y++) { let s = 0; const a = y * (W + 1), b = a + W + 1; for (let x = 0; x < W; x++, i++) { const v = P[i] = lut[KUTU[ix[i]]] * (1 - .8 * B[i]); s += v; I[b + x + 1] = I[a + x + 1] + s; } } }
  duranOgren(hiz) { const { W, H, ix, B, lut, x, y, r } = this, q = r * 1.7, by = this.bfy || y; for (let v = 0, i = 0; v < H; v++) for (let u = 0; u < W; u++, i++) { if (Math.abs(u - x) < q && Math.abs(v - y) < q) { B[i] *= 1 - hiz * .5; continue; } B[i] += (lut[KUTU[ix[i]]] - B[i]) * hiz; } }
  kutu(x0, y0, x1, y1) { const { W, H, I } = this; x0 = x0 < 0 ? 0 : x0 | 0; y0 = y0 < 0 ? 0 : y0 | 0; x1 = x1 > W ? W : x1 | 0; y1 = y1 > H ? H : y1 | 0; if (x1 <= x0 || y1 <= y0) return 0; const w = W + 1; return I[y1 * w + x1] - I[y0 * w + x1] - I[y1 * w + x0] + I[y0 * w + x0]; }
  // yuvarlak ve yalnız duran leke puanı: içi dolu, çevresi boş (diski iki dikdörtgenin birleşimiyle yaklaşıklar)
  disk(x, y, r) {
    const a = r * .92, b = r * .5, ic = this.kutu(x - a, y - b, x + a + 1, y + b + 1) + this.kutu(x - b, y - a, x + b + 1, y + a + 1) - this.kutu(x - b, y - b, x + b + 1, y + b + 1), A = 4 * (2 * a * b - b * b) + .01;
    const R = r * 1.75, q = r * 1.18, dis = this.kutu(x - R, y - R, x + R + 1, y + R + 1) - this.kutu(x - q, y - q, x + q + 1, y + q + 1), D = 4 * (R * R - q * q);
    return Math.min(1, ic / A) - 1.15 * dis / D;
  }
  hist(x0, y0, x1, y1, f) { const h = new Float32Array(NB), { W, H, ix } = this; let n = 0; for (let y = Math.max(0, y0 | 0); y < Math.min(H, y1); y++) for (let x = Math.max(0, x0 | 0); x < Math.min(W, x1); x++) { const w = f(x, y); if (w) { h[KUTU[ix[y * W + x]]] += w; n += w; } } h.n = n; return h; }
  // top ilk aramada ekrandaki kılavuzun içinde beklenir
  disari(x, y) { const u = Math.abs(x / this.W - .5) - .24, v = Math.abs(y / this.H - .58) - .24; return 2.5 * (Math.max(0, u) + Math.max(0, v)); }
  kipirti(x, y, r) { const { W, H, px, onc } = this; let s = 0, n = 0; for (let v = Math.max(0, y - r * 2 | 0); v < Math.min(H, y + r * 2); v += 2) for (let u = Math.max(0, x - r * 2 | 0); u < Math.min(W, x + r * 2); u += 2) { s += Math.abs(px[(v * W + u) * 4 + 1] - onc[v * W + u]); n++; } return n ? Math.max(0, Math.min(1, (s / n - 6) / 14)) : 0; }
  // ---- topu ilk kez bulmak: canlı sarı/yeşil-sarı, yuvarlak, altında tek renk boru ----
  araKare() {
    const { W, H, ix } = this;
    this.toplam(i => { const t = TON[i]; if (DOY[i] < .34 || PAR[i] < .2) return 0; return t > 44 && t < 94 ? 1 : t > 38 && t < 102 ? .4 : 0; });
    let e = null, liste = [];
    for (const r of [5, 6.2, 7.7, 9.6, 12, 15, 18.7, 23]) { const s = Math.max(2, r * .3 | 0); for (let y = r; y < H - r * 2; y += s) for (let x = r; x < W - r; x += s) { const p = this.disk(x, y, r); if (p > .34) liste.push([p - this.disari(x, y), x, y, r]); } }
    liste.sort((a, b) => b[0] - a[0]); const sec = [];
    for (const c of liste) { if (sec.length > 11) break; if (!sec.some(s => Math.hypot(s[1] - c[1], s[2] - c[2]) < Math.max(s[3], c[3]))) sec.push(c); }
    for (const [p, x, y, r] of sec) { // altındaki boru
      let n = 0, m = 0; const h = new Map();
      for (let v = y + r * 1.5; v < y + r * 2.7; v += Math.max(1, r / 6)) for (let u = x - r * .8; u <= x + r * .8; u += Math.max(1, r / 6)) { const X = u | 0, Y = v | 0; if (Y >= H || X < 0 || X >= W) continue; n++; const i = ix[Y * W + X], t = TON[i], d = DOY[i]; if (d > .42 && (t > 95 && t < 265 || (d > .62 && (t > 335 || t < 14)) || t > 265 && t < 335)) { const k = t / 30 | 0; h.set(k, (h.get(k) || 0) + 1); } }
      for (const [k, v] of h) m = Math.max(m, v + (h.get(k + 1) || 0)); const boru = n ? m / n : 0, puan = p * .55 + boru * .9 + .3 * this.kipirti(x, y + r, r) + (this.aday && Math.hypot(this.aday.x - x, this.aday.y - y) < r * 1.3 ? .15 : 0);
      if (!e || puan > e.puan) e = { puan, p, boru, x, y, r };
    }
    return e && e.p > .34 && e.boru > .45 ? e : null;
  }
  // ---- renkleri öğren ----
  ogren(x, y, r, elle) {
    const { W, H, ix } = this;
    let hb = this.hist(x - r, y - r, x + r + 1, y + r + 1, (u, v) => { const q = Math.hypot(u - x, v - y); return q < r * .85 ? 1 : 0; });
    // sepet telleri karışmasın: en yoğun kutunun çevresini tut
    const ys = yumusat(hb); let en = 0; for (let i = 0; i < NB; i++) if (ys[i] > ys[en]) en = i; const ei = en / N2 | 0, ej = en % N2;
    for (let i = 0; i < NB; i++) if (Math.hypot((i / N2 | 0) - ei, i % N2 - ej) > 5.5) hb[i] = 0;
    this.hb = yumusat(hb); this.arka(x, y, r); this.tablo(); this.r = r;
    this.boruOgren(x, y, r); return true;
  }
  arka(x, y, r) { const h = new Float32Array(NB), { W, H, ix } = this; for (let v = 1; v < H; v += 3) for (let u = v % 3; u < W; u += 3) if (Math.abs(u - x) > r * 1.5 || Math.abs(v - y) > r * 1.5) h[KUTU[ix[v * W + u]]]++; const s = yumusat(h); if (!this.ha) this.ha = s; else for (let i = 0; i < NB; i++) this.ha[i] += (s[i] - this.ha[i]) * .3; }
  tablo() { const { hb, ha, lut } = this; let m = 0; for (let i = 0; i < NB; i++) m = Math.max(m, hb[i]); for (let i = 0; i < NB; i++) { const b = hb[i]; lut[i] = b < m * .02 ? 0 : b / (b + .35 * ha[i] + m * .06); } }
  // boru şablonu: topun altındaki kürenin görüntüsü; el hareket edince onunla gider
  boruOgren(x, y, r) {
    const { W, H, px } = this, hp = this.hist(x - r, y + r * 1.35, x + r + 1, y + r * 2.7, () => 1), s = yumusat(hp), a = this.ha; const L = new Float32Array(NB); for (let i = 0; i < NB; i++) L[i] = s[i] / (s[i] + .3 * a[i] + 1e-4);
    const ad = Math.max(1, r / 5), P = []; for (let v = r * 1.05; v < r * 3.6; v += ad) for (let u = -r * 2; u <= r * 2; u += ad) { const X = Math.round(x + u), Y = Math.round(y + v); if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = (Y * W + X) * 4, w = .12 + L[KUTU[this.ix[Y * W + X]]]; P.push([X - Math.round(x), Y - Math.round(y), px[j], px[j + 1], px[j + 2], w]); }
    this.sb = P; this.bx = Math.round(x); this.by = Math.round(y); this.bvx = this.bvy = 0; let g = 0, w = 0; for (const p of P) { g += (p[2] + p[3] + p[4]) * p[5]; w += p[5]; } this.sbg = g / w; this.kaz = 1; this.bm = null;
  }
  boruIzle(alan) {
    const { W, H, px, sb } = this, k = 1 / this.kaz; let en = 1e9, ex = 0, ey = 0; const cx = Math.round(this.bx + this.bvx), cy = Math.round(this.by + this.bvy);
    const mal = (x, y, sinir) => { let s = 0, w = 0; for (let i = 0; i < sb.length; i++) { const p = sb[i], X = x + p[0], Y = y + p[1]; if (X < 0 || Y < 0 || X >= W || Y >= H) { s += 60 * p[5]; w += p[5]; continue; } const j = (Y * W + X) * 4; s += Math.min(110, (Math.abs(px[j] * k - p[2]) + Math.abs(px[j + 1] * k - p[3]) + Math.abs(px[j + 2] * k - p[4])) * .5) * p[5]; w += p[5]; } return s / w; };
    for (let dy = -alan; dy <= alan; dy += 2) for (let dx = -alan; dx <= alan; dx += 2) { const m = mal(cx + dx, cy + dy) + .05 * Math.hypot(dx, dy); if (m < en) { en = m; ex = cx + dx; ey = cy + dy; } }
    const ax = ex, ay = ey; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if (dx || dy) { const m = mal(ax + dx, ay + dy) + .05 * Math.hypot(ax + dx - cx, ay + dy - cy); if (m < en) { en = m; ex = ax + dx; ey = ay + dy; } }
    if (this.bm === null) this.bm = en; const iyi = en < Math.max(26, this.bm * 2.6);
    if (iyi) {
      // yarım piksel: komşu maliyetlerden parabol
      const pr = (a, b, c) => { const q = a - 2 * b + c; return q > .01 ? Math.max(-.5, Math.min(.5, .5 * (a - c) / q)) : 0; }, m0 = mal(ex, ey), fx = pr(mal(ex - 1, ey), m0, mal(ex + 1, ey)), fy = pr(mal(ex, ey - 1), m0, mal(ex, ey + 1));
      this.bvx = .5 * this.bvx + .5 * (ex - this.bx); this.bvy = .5 * this.bvy + .5 * (ey - this.by); this.bx = ex; this.by = ey; this.bfx = ex + fx; this.bfy = ey + fy; this.bm += (en - this.bm) * .02;
      let g = 0, w = 0; for (const p of sb) { const X = ex + p[0], Y = ey + p[1]; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = (Y * W + X) * 4; g += (px[j] + px[j + 1] + px[j + 2]) * p[5]; w += p[5]; }
      if (w) this.kaz += (g / w / this.sbg - this.kaz) * .25;
      // şablon yavaşça tazelenir (ışık ve eğim)
      for (const p of sb) { const X = ex + p[0], Y = ey + p[1]; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = (Y * W + X) * 4, q = 1 / this.kaz; p[2] += (px[j] * q - p[2]) * .02; p[3] += (px[j + 1] * q - p[3]) * .02; p[4] += (px[j + 2] * q - p[4]) * .02; }
    } else { this.bvx *= .5; this.bvy *= .5; }
    this.bk = iyi ? 0 : (this.bk || 0) + 1; return iyi;
  }
  // ---- her kare ----
  kare(px, t) {
    this.px = px; this.renkler(px); const d = this.d, dt = Math.min(.2, Math.max(.001, t - d.t)); d.t = t; this.n++;
    if (!this.kilit) {
      const a = this.araKare(); d.gorunur = !!a; if (this.n % 9 === 1) for (let i = 0, j = 1; i < this.onc.length; i++, j += 4) this.onc[i] = px[j];
      if (!a) { if (this.aday && t - this.aday.son > .5) this.aday = null; d.evre = 'ara'; return d; }
      const k = this.aday; if (k && Math.hypot(k.x - a.x, k.y - a.y) < a.r * 1.3 && Math.abs(Math.log(k.r / a.r)) < .5) { k.x += (a.x - k.x) * .4; k.y += (a.y - k.y) * .4; k.r += (a.r - k.r) * .2; k.son = t; k.say++; } else this.aday = { ...a, bas: t, son: t, say: 1 };
      Object.assign(d, { evre: 'aday', x: this.aday.x, y: this.aday.y, r: this.aday.r, guven: Math.min(1, (t - this.aday.bas) / .8) });
      if (t - this.aday.bas > .8 && this.aday.say > 7) this.kilitle(this.aday.x, this.aday.y, this.aday.r);
      return d;
    }
    const lut = this.lut; this.toplamB();
    const boru = this.boruIzle(this.bk > 8 ? Math.round(this.r * 3) : Math.round(this.r * .8 + 3)), r0 = this.r; d.boru = boru;
    // top borunun üstündeki sütunda aranır; bulunamazsa bütün karede
    const bx = this.bfx, by = this.bfy, W = this.W, H = this.H; let en = null; const st = Math.max(1, r0 * .22);
    const dene = (x0, y0, x1, y1, rs, ceza) => { for (const r of rs) for (let y = y0; y <= y1; y += st) for (let x = x0; x <= x1; x += st) { const p = this.disk(x, y, r) - ceza(x, y); if (!en || p > en.p) en = { p, x, y, r }; } };
    const u = t - (this.gor || t) < .5, X = this.x + this.vx * dt, Y = this.y + this.vy * dt, rs = [r0 * .88, r0, r0 * 1.13];
    dene(Math.max(0, bx - r0 * 4), Math.max(0, by - r0 * 22), Math.min(W, bx + r0 * 4), by + r0 * .7, rs, (x, y) => .13 * Math.max(0, Math.abs(x - bx) / r0 - 1.3) + (u ? .035 * Math.min(6, Math.hypot(x - X, y - Y) / r0) : 0));
    if (this.d0n >= 12 && !(u && d.havada && en && en.p > .6)) { const e0 = en, sy = by - this.d0; en = null; dene(bx - r0 * .7, sy - r0 * .5, bx + r0 * .7, sy + r0 * .5, rs, () => -.12); if (!en || en.p < .3 || (e0 && e0.p > en.p + .2)) en = e0; }
    let yer = 'ust', esik = .30;
    if (!en || en.p < esik) { const e0 = en; en = null; dene(0, 0, W, H, [r0], (x, y) => .1); if (en && en.p > .5 && (en.y > by + r0 * 1.2 || Math.abs(en.x - bx) > r0 * 4)) yer = 'uzak'; else { en = e0; if (!en || en.p < .2) en = null; } }
    if (en) {
      // ağırlık merkeziyle inceltme
      let { x, y, r } = en; for (let k = 0; k < 2; k++) { let s = 0, a = 0, b = 0; const q = r * 1.15; for (let v = Math.max(0, Math.ceil(y - q)); v <= Math.min(H - 1, y + q); v++) for (let w = Math.max(0, Math.ceil(x - q)); w <= Math.min(W - 1, x + q); w++) { if ((w - x) ** 2 + (v - y) ** 2 > q * q) continue; const p = this.P[v * W + w]; s += p; a += p * w; b += p * v; } if (s > 1) { x = a / s; y = b / s; } }
      const g = Math.min(1, dt * 18); this.vx = u ? .5 * this.vx + .5 * Math.max(-900, Math.min(900, (x - this.x) / dt)) : 0; this.vy = u ? .5 * this.vy + .5 * Math.max(-900, Math.min(900, (y - this.y) / dt)) : 0; this.x = x; this.y = y; this.gor = t;
      if (yer === 'ust' && d.havada && en.p > .7 && y > this.r * 2) { let s = 0; const q = this.r * 1.6; for (let v = Math.max(0, Math.ceil(y - q)); v <= Math.min(H - 1, y + q); v++) for (let w = Math.max(0, Math.ceil(x - q)); w <= Math.min(W - 1, x + q); w++) if ((w - x) ** 2 + (v - y) ** 2 <= q * q && this.P[v * W + w] > .4) s++; const o = Math.sqrt(s / Math.PI); if (o > this.r * .75 && o < this.r * 1.35) this.r += (o - this.r) * (this.boy++ < 10 ? .15 : .02); }
      d.x = x; d.y = y; d.r = this.r; d.guven = Math.max(0, Math.min(1, en.p)); d.gorunur = true; d.yer = yer;
      if (yer === 'ust') {
        const m = (by - y); if (this.d0 === undefined) this.d0 = m; let h = (m - this.d0) / this.r; if (this.d0n < 12) { this.d0 += (m - this.d0) / ++this.d0n; h = 0; }
        else if (Math.abs(h) < .3) this.d0 += (m - this.d0) * Math.min(.5, dt * .6); else if (h < -.3 && Math.abs(x - bx) < this.r) { this.alt = (this.alt || 0) + dt; if (this.alt > .7) this.d0 += (m - this.d0) * Math.min(1, dt * 3); } if (h > -.3) this.alt = 0;
        d.yukseklik = h;
        if (h > .55) { if (++this.ust >= 2) d.havada = true; } else { this.ust = 0; if (h < .35) d.havada = false; }
        if (en.p > .45 && this.n % 5 === 0) { const nb = this.hist(x - r, y - r, x + r + 1, y + r + 1, (a, b) => (a - x) ** 2 + (b - y) ** 2 < r * r * .5 && this.P[b * W + a] > .15 ? 1 : 0); if (nb.n > r * r * .8) { const s = yumusat(nb); for (let i = 0; i < NB; i++) this.hb[i] += (s[i] - this.hb[i]) * .06; } if (this.n % 10 === 0) this.arka(x, y, this.r); this.tablo(); }
        if (en.p > .4 && this.n % 6 === 0) this.duranOgren(.05);
      } else { d.havada = false; d.yukseklik = 0; }
      this.kayip = 0;
    } else {
      this.kayip += dt; d.gorunur = false; d.guven = 0;
      // karenin üstünden çıktıysa bir süre havada say, yoksa kısa kopmaları geçiştir
      const yukari = this.y < this.r * 2.5; if (this.kayip > (yukari ? 3 : .3)) { d.havada = false; d.yukseklik = 0; }
    }
    d.kayip = this.kayip; d.evre = this.kayip > (this.y < this.r * 2.5 ? 3.2 : 1.2) || (en && yer === 'uzak') ? 'kayip' : 'izle';
    // uzun süre top da boru da yoksa baştan ara
    if (this.kayip > 6 || (this.bk > 90 && this.kayip > 2)) { const x = this.d.x, y = this.d.y; this.sifirla(); this.d.t = t; }
    return d;
  }
  kilitle(x, y, r) { this.ha = null; this.ogren(x, y, r); this.kilit = true; this.x = x; this.y = y; this.vx = this.vy = 0; this.gor = this.d.t; this.d0 = undefined; this.d0n = 0; this.bfx = this.bx; this.bfy = this.by; this.bk = 0; this.ust = 0; this.kayip = 0; this.d.evre = 'izle'; this.d.havada = false; this.boy = 0; this.duranOgren(1); }
  // kullanıcı topa dokundu: renk oradan öğrenilir, boyu denenir
  dokun(x, y) {
    if (!this.px) return false; const { W, H, ix } = this; let en = null; const h = this.hist(x - 3, y - 3, x + 4, y + 4, () => 1); this.hb = yumusat(h); this.ha = null; this.arka(x, y, 14); this.tablo(); const lut = this.lut; this.toplam(i => lut[KUTU[i]]);
    for (let r = 4.5; r < 34; r *= 1.12) for (let dy = -r * .9; dy <= r * .9; dy += Math.max(1, r * .2)) for (let dx = -r * .9; dx <= r * .9; dx += Math.max(1, r * .2)) { const p = this.disk(x + dx, y + dy, r) + .004 * r; if (!en || p > en.p) en = { p, x: x + dx, y: y + dy, r }; }
    if (!en || en.p < .25) return false; this.sifirlaKilit(); this.kilitle(en.x, en.y, en.r); Object.assign(this.d, { x: en.x, y: en.y, r: en.r }); return true;
  }
  sifirlaKilit() { this.aday = null; this.n = 0; }
}
if (typeof module !== 'undefined' && module.exports) module.exports = Goz; else kok.Goz = Goz;
})(this);
