// Oyunun kuralları: hareket, çarpışma, nesneler. Ekrana hiçbir şey çizmez, bu yüzden tarayıcısız da sınanabilir.
// Koordinatlar piksel; y aşağı doğru büyür. Kahramanın (x, y) noktası ayaklarının ortasıdır.
'use strict';
const Dunya = (() => {
  const DT = 1 / 60, G = 2300, ZIP = -830, HIZ = 310, EN = 44, BOY = 112, Y2 = EN / 2;
  const SILGI = 1.25, CIZIK = 140, SAPKA_YOL = 460, ARI = 104;
  const HAVA = { mantar: -1260, muzX: 1190, muzY: -730 };
  const TUR = {};                                    // sonradan eklenen nesne türleri (tur.js): kur, adim, kat, tek, et, yap, temas, kon
  const arasi = (v, a, b) => Math.max(a, Math.min(b, v));
  const yakin = (a, b, d) => Math.abs(a - b) <= d;

  function olustur(b, kim, guc = {}, bulunan = []) {
    const S = {
      kim, guc: { ...guc }, t: 0, yuk: -1, boc: -1, boya: '', ev: [], ciz: [], cizNo: 0, mur: 2, renk: 'm', esya: b.esya.map((_, i) => !!bulunan[i]),
      sapka: null, dus: 0, dusX: -1e9, bitti: false, bitis: 0, guv: { x: b.bas[0], y: b.bas[1] }, ilk: b.esya.map((_, i) => !!bulunan[i]),
      k: { x: b.bas[0], y: b.bas[1], vx: 0, vy: 0, yon: 1, yer: true, des: null, koy: 0, zb: 9, hal: '', s: 0, kay: 0, tut: 0, a: 0, hedef: -1 },
      n: b.n.map(o => {
        const c = { ...o }; if (TUR[o.t]) { TUR[o.t].kur?.(c, b, guc); return c; }
        if (o.t === 'kova') Object.assign(c, { ox: o.x, oy: o.y, vx: 0, vy: 0, yok: 0 });
        if (o.t === 'su') Object.assign(c, { h: o.y });
        if (o.t === 'sal') Object.assign(c, { w: o.w || 170, y: b.n[o.su].y - 8, mx: 0, my: 0 });
        if (o.t === 'vana') Object.assign(c, { i: 0 });
        if (o.t === 'mnok') Object.assign(c, { k: '', s: 0 });
        if (o.t === 'rap') Object.assign(c, { i: -1, s: 0 });
        if (o.t === 'cicek') Object.assign(c, { ac: false, cy: o.y, my: 0, mx: 0 });
        if (o.t === 'catlak') Object.assign(c, { acik: false });
        if (o.t === 'ariyol') { c.L = yolBoy(o.p); c.a = Array.from({ length: o.n }, (_, i) => ({ s: c.L - (i + .5) * c.L / o.n, x: 0, y: 0, mx: 0, my: 0 })); if (o.kir) c.a = c.a.map((q, i) => ({ ...q, s: o.dur === undefined || i >= o.n ? -1 : Math.max(-1, o.dur - i * ARI) })); for (const q of c.a) [q.x, q.y] = yolda(o.p, Math.max(0, q.s)); }
        if (o.t === 'salyangoz') Object.assign(c, { ilk: o.x, mx: 0, my: 0, bin: false, neden: 'durak' });
        if (o.t === 'yay') Object.assign(c, { ac: false, s: 9 });
        if (o.t === 'bulut') Object.assign(c, { faz: 0, r: 1, dol: 0, sis: 0, hal: 'ilk', s: 0, puf: 6, pufS: 0, py: 0, son: 0, fas: o.fx.map(() => 0), utan: false });
        if (o.t === 'cizgi') Object.assign(c, { al: !!guc[o.g] });
        if (o.t === 'gunes') Object.assign(c, { tut: 0, gul: 0, isin: Array.from({ length: 16 }, () => ({ x: 0, y: 0, mx: 0, my: 0 })) });
        if (o.t === 'kral') Object.assign(c, { faz: 0, z: 14, kaz: o.kx.map(() => 0), top: [], at: 4, dalga: null, kule: 3, son: 0, ilk: true });
        return c;
      }),
    };
    Object.defineProperty(S, 'b', { value: b, enumerable: false, writable: true }); S.ters = 0;
    for (const o of S.n) if (o.t === 'gunes') isinlar(S, o, true);
    return S;
  }
  function kopya(S) {                               // sınama botu için
    const c = { ...S, sapka: S.sapka && { ...S.sapka, esya: S.sapka.esya.slice() }, ev: [], guc: { ...S.guc }, guv: { ...S.guv }, k: { ...S.k }, esya: S.esya.slice(), ciz: S.ciz.map(o => ({ ...o })), n: S.n.map(o => {
      const q = { ...o }; if (TUR[o.t]) { for (const a in q) if (Array.isArray(q[a]) && typeof q[a][0] === 'object' && !Array.isArray(q[a][0])) q[a] = q[a].map(v => ({ ...v })); else if (Array.isArray(q[a]) && typeof q[a][0] !== 'object') q[a] = q[a].slice(); return q; } if (o.isin) q.isin = o.isin.map(i => ({ ...i })); if (o.a) q.a = o.a.map(i => ({ ...i })); if (o.fas) q.fas = o.fas.slice(); if (o.kaz) { q.kaz = o.kaz.slice(); q.top = o.top.map(i => ({ ...i })); q.dalga = o.dalga && { ...o.dalga }; } return q; }) };
    Object.defineProperty(c, 'b', { value: S.b, enumerable: false, writable: true }); return c;
  }
  const olay = (S, t, v) => S.ev.push({ t, ...v });

  // ---- arı yolu: köşeli bir çizgi üstünde uzaklık -> nokta
  function yolBoy(p) { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; }
  function yolda(p, s) { for (let i = 1; i < p.length; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (s <= d || i === p.length - 1) { const u = Math.min(1, s / d); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * u, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * u]; } s -= d; } return p[0]; }
  // ---- şapkanın içi: oda ters döner, tavan yer olur. Dünya yatay eksende aynalanır.
  function terslenmis(b) {
    if (b.obur) return b.obur; const H = b.h;
    const t = { ...b, yer: b.yer.map(q => [q[0], H - q[1] - q[3], q[2], q[3], q[4]]), tek: b.tek.map(q => [q[0], H - q[1] - 30, q[2]]), esya: b.esya.map(e => ({ ...e, y: H - e.y })), sus: b.sus.map(q => ({ ...q, y: H - q.y })), kapi: b.kapiT || null, kapiT: b.kapi || null, yol: null, yuz: b.yuz ? 0 : 1, obur: b };
    b.obur = t; return t;
  }
  function cevir(S) {
    const H = S.b.h, k = S.k; S.b = terslenmis(S.b); S.ters ^= 1; k.y = H - k.y + BOY; k.vx = k.vy = 0; k.yer = false; k.des = null; k.koy = 9; k.hal = ''; S.sapka = null; for (const c of S.ciz) c.y = H - c.y;
    for (const o of S.n) {
      if (o.t === 'kordon') [o.y, o.y2] = [o.y2, o.y]; else if (o.t === 'kova') { o.y = H - o.y + 84; o.oy = H - o.oy + 84; o.vy = o.vx = 0; }
      else if (o.t === 'catlak') o.y = H - o.y - o.h; else if (o.y !== undefined) o.y = H - o.y;
    }
    S.guv = { x: k.x, y: k.y }; olay(S, 'cevir', { x: k.x, y: k.y - 56 });
  }

  // ---- katı ve tek yönlü yüzeyler
  function katilar(S) {
    const r = S.b.yer.map(q => ({ x: q[0], y: q[1], w: q[2], h: q[3], t: 'yer' }));
    S.n.forEach((o, i) => { if (o.t === 'catlak' && !o.acik) r.push({ x: o.x, y: o.y, w: o.w, h: o.h, t: 'catlak', i }); else TUR[o.t]?.kat?.(S, o, i, r); });
    return r;
  }
  const kovaKutu = o => ({ x: o.x - 42, y: o.y - 84, w: 84, h: 84, t: 'kova', o });
  function tekler(S) {
    const r = [];
    for (const q of S.b.tek) r.push({ a: q[0], ya: q[1], b: q[0] + q[2], yb: q[1], t: 'tek' });
    for (const c of S.ciz) r.push({ a: c.x, ya: c.y, b: c.x + CIZIK, yb: c.y, t: 'ciz', id: c.id });
    S.n.forEach((o, i) => {
      if (o.t === 'sal') r.push({ a: o.x, ya: o.y, b: o.x + o.w, yb: o.y, t: 'n', i, o });
      else if (o.t === 'rap' && o.i >= 0 && o.s >= .25) { const h = o.hedef[o.i], A = h[0] > o.x ? [o.x, o.y] : h, B = h[0] > o.x ? h : [o.x, o.y]; r.push({ a: A[0], ya: A[1], b: B[0], yb: B[1], t: 'rap', i }); }
      else if (o.t === 'mnok' && o.k === 'mantar') r.push({ a: o.x - 66, ya: o.y - 58, b: o.x + 66, yb: o.y - 58, t: 'mantar', i });
      else if (o.t === 'mnok' && o.k === 'muz') r.push({ a: o.x - 48, ya: o.y - 14, b: o.x + 48, yb: o.y - 14, t: 'muz', i });
      else if (o.t === 'cicek' && (o.ac || o.yatak || o.cy < o.y - 3)) r.push({ a: o.x - 66, ya: o.cy, b: o.x + 66, yb: o.cy, t: 'n', i, o });
      else if (o.t === 'ariyol') { for (const q of o.a) if (q.s >= 0) r.push({ a: q.x - 52, ya: q.y, b: q.x + 52, yb: q.y, t: 'n', i, o: q }); }
      else if (o.t === 'salyangoz') r.push({ a: o.x - 26, ya: o.y - 96, b: o.x + 92, yb: o.y - 96, t: 'n', i, o });
      else if (o.t === 'yay' && o.ac && o.yuz === (o.yuz === undefined ? undefined : S.ters)) r.push({ a: o.x - 44, ya: o.y - 34, b: o.x + 44, yb: o.y - 34, t: 'yay', i });
      else if (o.t === 'bulut') o.fas.forEach((q, j) => { if (q > .5) r.push({ a: o.fx[j] - 84, ya: o.fy[j], b: o.fx[j] + 84, yb: o.fy[j], t: 'n', i }); });
      else if (o.t === 'renk' && S.kim === 'acaba' && S.renk === o.r) r.push({ a: o.x, ya: o.y, b: o.x + (o.w || 120), yb: o.y, t: 'renk', i });
      else if (TUR[o.t]) TUR[o.t].tek?.(S, o, i, r);
      else if (o.t === 'gunes') o.isin.forEach((q, j) => r.push({ a: q.x - 56, ya: q.y, b: q.x + 56, yb: q.y, t: 'isin', i, j, o: q }));
    });
    return r;
  }
  const yuz = (s, x) => s.ya + (s.yb - s.ya) * arasi((x - s.a) / (s.b - s.a), 0, 1);

  // ---- nesnelerin kendi hareketleri
  function isinlar(S, o, ilk) {
    for (let j = 0; j < 16; j++) {
      const a = j * Math.PI / 8, q = o.isin[j], R = o.tut > 0 ? 332 : 296 + 38 * Math.sin(S.t * 1.05 + (j % 2) * .9), g = o.gul > 0 ? 9 * Math.sin(S.t * 26 + j) : 0;
      const hx = o.x + R * Math.cos(a), hy = o.y + R * Math.sin(a) + g; if (ilk) { q.x = hx; q.y = hy; }
      const nx = q.x + (hx - q.x) * .12, ny = q.y + (hy - q.y) * .12; q.mx = nx - q.x; q.my = ny - q.y; q.x = nx; q.y = ny;
    }
  }
  function kovaAdim(S, o, kat) {
    if (o.yok > 0) { o.yok -= DT; if (o.yok <= 0 && yakin(S.k.x, o.ox, 70) && yakin(S.k.y, o.oy, 120)) o.yok = .1; if (o.yok <= 0) { o.yok = 0; o.x = o.ox; o.y = o.oy; o.vx = o.vy = 0; olay(S, 'kovaGeldi', { x: o.x, y: o.y }); } return; }
    o.vy = Math.min(o.vy + G * DT, 1000); let ny = o.y + o.vy * DT, yerde = false;
    for (const q of kat) if (o.x + 40 > q.x && o.x - 40 < q.x + q.w && o.y <= q.y + 6 && ny >= q.y) { ny = q.y; o.vy = 0; yerde = true; }
    for (const s of tekler(S)) if (s.t === 'rap' && o.x > s.a && o.x < s.b) {
      const y = yuz(s, o.x); if (o.y <= y + 14 && ny >= y - 10 && o.vy >= 0 && !(yerde && ny < y)) { const e = (s.yb - s.ya) / (s.b - s.a); ny = y; o.vy = 0; yerde = true; o.vx += e * 900 * DT; } }
    o.y = ny; if (yerde) o.vx *= .985; if (Math.abs(o.vx) < 4) o.vx = 0;
    if (o.vx) o.x += kovaIt(S, o, o.vx * DT, kat, true);
    if (o.y > S.b.h + 80 || S.n.some(s => s.t === 'su' && o.x > s.x && o.x < s.x + s.w && o.y > s.y + 40)) { o.yok = 1.2; olay(S, 'supp', { x: o.x, y: o.y }); o.x = -9999; }
  }
  function kovaIt(S, o, dx, kat, kendi) {            // ne kadar itilebildiğini döndürür
    const nx = o.x + dx;
    for (const q of kat) if (nx + 42 > q.x && nx - 42 < q.x + q.w && o.y - 84 < q.y + q.h && o.y - 10 > q.y) { if (kendi) o.vx = 0; return 0; }
    if (o.alan && (nx < o.alan[0] || nx > o.alan[1])) { if (kendi) o.vx = 0; return 0; }
    return dx;
  }
  function nesneler(S, kat) {
    const k = S.k;
    S.n.forEach((o, i) => {
      if (o.t === 'su') { const d = o.h - o.y; o.y += arasi(d, -95 * DT, 95 * DT); }
      else if (o.t === 'kova') kovaAdim(S, o, kat);
      else if (o.t === 'sal') {
        const s = S.n[o.su], uz = k.yer && k.des && k.des.i === i && k.des.t === 'n', y = Math.min(s.y - 8 + Math.sin(S.t * 2) * 2, 5000), ox = o.x;
        if (uz) o.x = Math.min(o.x + 120 * DT, o.sag); else if (k.x < o.sol) o.x = Math.max(o.x - 160 * DT, o.sol); else if (k.x > o.sag + o.w) o.x = Math.min(o.x + 160 * DT, o.sag);
        o.mx = o.x - ox; o.my = y - o.y; o.y = y;
      }
      else if (o.t === 'cicek') { const y = o.ac ? Math.max(o.ust, o.cy - 150 * DT) : o.ac === false && o.cy < o.y ? Math.min(o.y, o.cy + 150 * DT) : o.cy; o.my = y - o.cy; o.cy = y; }
      else if (o.t === 'ariyol') ariAdim(S, o);
      else if (o.t === 'salyangoz') salyangozAdim(S, o, i);
      else if (o.t === 'yay') o.s += DT;
      else if (o.t === 'bulut') bulutAdim(S, o);
      else if (o.t === 'gunes') { if (o.tut > 0) o.tut -= DT; if (o.gul > 0) o.gul -= DT; isinlar(S, o); }
      else if ((o.t === 'rap' && o.i >= 0) || (o.t === 'mnok' && o.k)) o.s += DT;
      else if (o.t === 'kral') kralAdim(S, o);
      else TUR[o.t]?.adim?.(S, o, i, kat);
    });
  }

  // ---- arılar: sırayla gider, kırmızı lalede kuyruk olur
  function ariAdim(S, o) {
    const l = o.a.filter(q => q.s >= 0).sort((p, q) => q.s - p.s); let on = 1e9; const dur = o.kir && o.dur !== undefined ? o.dur : 1e9; let kuyruk = dur;
    for (const q of l) { let s = q.s + o.v * DT; if (q.s <= dur + .5) { s = Math.min(s, kuyruk); if (s < q.s) s = q.s; } s = Math.max(q.s, Math.min(s, on - ARI)); if (q.s <= dur + .5) kuyruk = s - ARI; on = s; const [x, y] = yolda(o.p, s); q.mx = x - q.x; q.my = y - q.y; q.x = x; q.y = y; q.s = s >= o.L ? -1 : s; }
    const b = o.a.find(q => q.s < 0); if (b && !(o.kir && o.dur === undefined)) { const en = Math.min(1e9, ...o.a.filter(q => q.s >= 0).map(q => q.s)); if (en >= (o.kir ? ARI : Math.max(ARI, o.L / o.n))) { b.s = 0; [b.x, b.y] = o.p[0]; b.mx = b.my = 0; } }
  }
  // ---- Salyangoz Ekspresi: durmaz ama önü kapalıysa bekler
  function salyangozEngel(S, o) {
    const on = o.x + 118, biniyor = S.k.yer && S.k.des && S.k.des.o === o;
    if (o.x >= o.bitis) return 'son';
    for (const q of S.n) {
      if (q.t === 'catlak' && !q.acik && on > q.x - 6 && o.x < q.x) return 'duvar';
      if (q.t === 'kova' && !q.yok && Math.abs(q.y - o.y) < 40 && on > q.x - 46 && o.x < q.x) return 'tas';
      if (q.t === 'cukur' && on > q.x && o.x < q.x + q.w && !dolu(S, q)) return 'cukur';
      if (q.t === 'diken' && on > q.x - 14 && o.x < q.x - 60 && !biniyor) return 'durak';
    }
    return '';
  }
  const dolu = (S, q) => q.ci ? q.ci.every(i => S.n[i].ac && S.n[i].cy <= S.n[i].ust + 1) : S.n.some(k => k.t === 'kova' && !k.yok && k.x > q.x && k.x < q.x + q.w && k.y > q.y + 60);
  function salyangozAdim(S, o, i) {
    for (const q of S.n) if (q.t === 'diken' && o.x < q.x && S.guv.x > q.x + q.w) o.x = q.x + q.w - 60; // oyuncu dikenleri başka yoldan geçtiyse tren de yetişir
    const e = salyangozEngel(S, o), bin = S.k.yer && S.k.des && S.k.des.o === o, ox = o.x; if (e !== o.neden) { o.neden = e; olay(S, 'salyangoz', { s: e || 'gidiyor', x: o.x, y: o.y }); }
    if (bin && !o.bin) olay(S, 'bindi'); o.bin = bin; if (!e) o.x += (bin ? 118 : 100) * DT; o.mx = o.x - ox;
  }
  function salyangozGeri(S) { for (const o of S.n) if (o.t === 'salyangoz') { const g = S.guv.x; for (const q of S.n) if (q.t === 'diken' && g < q.x && o.x > q.x - 140) { o.x = q.x - 140; break; } } }

  // ---- Tombul Bulut: yanında durunca yağar, fasulyenin üstünde yağarsa fasulye büyür
  function bulutAdim(S, o) {
    const k = S.k, dx = k.x - o.x, u = Math.abs(dx); o.s += DT; o.fas.forEach((q, j) => { if (q > 0 && q < 1) o.fas[j] = Math.min(1, q + DT * .8); }); const hr = [1, .8, .6, .36][o.faz]; o.r += (hr - o.r) * DT * 1.6;
    if (o.son > 0) { o.son += DT; o.x += (k.x + 104 - o.x) * DT * 3; o.y += (k.y - 96 - o.y) * DT * 3; if (o.son > 5) S.bitti = true; return; }
    if (o.hal === 'ilk') { if (k.x > 320) { o.hal = 'gez'; o.s = 0; olay(S, 'bulut', { s: 'ilk' }); } return; }
    if (o.faz >= 3) { const hx = o.fx[2] + 40, hy = o.fy[2] - 90; o.x += arasi(hx - o.x, -200 * DT, 200 * DT); o.y += arasi(hy - o.y, -160 * DT, 160 * DT); if (Math.hypot(k.x - o.x, k.y - 60 - o.y) < 120) { o.son = .01; olay(S, 'bulut', { s: 'bitti', x: o.x, y: o.y }); } return; }
    if (o.hal === 'yag') {
      if (o.s > .5 && !o.buy) { const j = o.fx.findIndex((x, i) => yakin(x, o.x, 100) && !o.fas[i]); o.buy = 1; if (j >= 0) { o.fas[j] = .01; o.buy = 2; olay(S, 'bulut', { s: 'fasulye', x: o.fx[j], faz: o.faz + 1 }); } else olay(S, 'bulut', { s: 'bos', x: o.x }); }
      if (o.s > 2.6) { o.hal = 'gez'; o.s = 0; o.dol = 0; if (o.buy === 2) o.faz++; o.buy = 0; o.puf = 5; if (o.faz >= 3) olay(S, 'bulut', { s: 'kucul' }); } return;
    }
    const yon = Math.sign(dx) || 1; o.utan = o.faz === 2 && u > 130 && k.yon === -yon; const hiz = o.utan || o.pufS > 0 ? 0 : o.faz === 2 ? 215 : 165;
    if (u < 640) o.x += arasi(dx, -hiz * DT, hiz * DT); o.x = arasi(o.x, 200, S.b.w - 200);
    o.sis = arasi(o.sis + (u > 560 ? DT / 7 : -DT / 3), 0, 1); if (o.sis >= 1) { o.sis = .2; olay(S, 'bulut', { s: 'gur' }); }
    if (o.faz === 1) { if (o.pufS > 0) { o.pufS -= DT; if (o.pufS < 1.1 && u < 620 && !k.hal) S.it = -yon === 1 ? -150 : 150; } else { if (u < 480) o.puf -= DT; if (o.puf <= 0) { o.puf = 6; o.pufS = 1.8; olay(S, 'bulut', { s: 'puf', yon }); } } }
    const yan = u < 105 && Math.abs(k.vx) < 60 && k.yer; o.dol = arasi(o.dol + (yan ? DT : -DT * .5), 0, 2); if (o.dol > 1.5) { o.hal = 'yag'; o.s = 0; o.pufS = 0; olay(S, 'bulut', { s: 'yag', x: o.x }); }
  }

  // ---- Kumdan Kral
  const BAYRAK = [2, 4, 5];
  const bagli = o => { let n = 0; while (n < o.kaz.length && o.kaz[n]) n++; return n; };
  function kralAdim(S, o) {
    const k = S.k;
    if (o.son > 0) { o.son += DT; if (o.son > 6.5) S.bitti = true; return; }
    if (k.x < 200 && o.ilk) return;                 // tanışma: çocuk yürüyünce başlar
    if (o.ilk) { o.ilk = false; olay(S, 'kral', { s: 'ilk' }); }
    const f = BAYRAK[o.faz];
    for (const t of o.top) {
      t.s += DT; if (t.s >= 1.25 && !t.in) {
        t.in = true; olay(S, 'kumDustu', { x: t.x, y: S.b.tek.some(q => t.x > q[0] - 14 && t.x < q[0] + q[2] + 14) ? 428 : S.b.zem });
        const kaya = S.b.tek.some(q => t.x > q[0] - 14 && t.x < q[0] + q[2] + 14); if (!kaya) o.kx.forEach((x, i) => { if (o.kaz[i] && yakin(x, t.x, 46)) { o.kaz[i] = 0; olay(S, 'kumDoldu', { x }); } });
        if (!kaya && yakin(k.x, t.x, 62) && k.y > S.b.zem - 90 && !k.hal) { k.hal = 'kum'; k.s = .8; k.vx = 0; olay(S, 'kumlandi'); }
      }
    }
    o.top = o.top.filter(t => t.s < 1.7);
    if (o.dalga) {
      const d = o.dalga; d.x += 640 * DT; const son = d.don ? o.kx[f] + 30 : 1290;
      if (k.x < d.x + 20 && k.x > d.x - 260 && k.x < son && k.y > S.b.zem - 84 && k.hal !== 'dalga') { k.hal = 'dalga'; k.s = 1; k.yer = false; olay(S, 'islandi'); }
      if (d.x > son) {
        if (d.don) { o.faz++; olay(S, 'kral', { s: o.faz >= 3 ? 'bitti' : 'dondu', faz: o.faz }); if (o.faz >= 3) { o.son = .01; o.top = []; } }
        else { o.kule = Math.max(0, o.kule - 1); olay(S, 'kral', { s: 'yikildi' }); if (!o.kule) o.kule = 3; }
        o.dalga = null; o.z = 11 + o.faz * 2; o.at = 2.2;
      }
      return;
    }
    o.z -= DT; if (o.z < 2.6 && o.z + DT >= 2.6) olay(S, 'kral', { s: 'geliyor' });
    if (o.faz > 0 && o.z > 3) { o.at -= DT; if (o.at <= 0) { o.at = o.faz === 1 ? 3.6 : 3; o.top.push({ x: arasi(k.x + k.vx * .5, 380, 1200), s: 0, in: false }); olay(S, 'kumAt'); } }
    if (o.z <= 0) { o.dalga = { x: 250, don: bagli(o) > f }; olay(S, 'dalga'); }
  }

  // ---- yetenek ve etkileşim
  function etkilesim(S) {                            // yakındaki kullanılabilir nesnenin sırası, yoksa -1
    const k = S.k; let en = -1, ed = 1e9;
    S.n.forEach((o, i) => {
      let u = 78, v = 120, y = o.y, x = o.x;
      if (o.yuz !== undefined && o.yuz !== S.ters) return;
      if (TUR[o.t]) { const e = TUR[o.t].et?.(S, o, i); if (!e) return; x = e.x ?? x; y = e.y ?? y; u = e.u ?? u; v = e.v ?? v; }
      else if (o.t === 'vana' || o.t === 'kus') { if (o.t === 'kus' && o.uyur) return; }
      else if (o.t === 'tabela') u = 112; else if (o.t === 'lale' || o.t === 'kordon') u = 70; else if (o.t === 'yay') { if (o.ac) return; u = 80; }
      else if (o.t === 'rap') u = 70;
      else if (o.t === 'catlak') { if (o.acik) return; x = o.x + o.w / 2; y = o.y + o.h; u = 145; }
      else if (o.t === 'gunes') { x = o.kon[0]; y = o.kon[1]; u = 110; }
      else if (o.t === 'kral') { if (o.son || o.ilk) return; const f = BAYRAK[Math.min(o.faz, 2)]; o.kx.forEach((q, j) => { if (j <= f && !o.kaz[j] && k.yer && yakin(k.y, S.b.zem, 5)) { const d = Math.abs(k.x - q); if (d < 62 && d < ed) { ed = d; en = i * 100 + j + 10000; } } }); return; }
      else return;
      const d = Math.abs(k.x - x); if (d <= u && yakin(k.y, y, v) && d < ed) { ed = d; en = i; }
    });
    return en;
  }
  function kir(S, e) {                               // çatlak duvar yıkılır; duvara dayalı kova geri sıçrar, yol açılır
    const o = S.n[e]; o.acik = true;
    for (const q of S.n) if (q.t === 'kova' && !q.yok && q.x < o.x && o.x - q.x < 170 && yakin(q.y, o.y + o.h, 40)) { q.vx = -230; q.vy = -640; }
    olay(S, 'catlak', { x: o.x, y: o.y + o.h / 2, i: e });
  }
  // Günebakan'ın şapkası: düz gider (faz 0), bir şeye çarpınca ya da yolu bitince sahibine döner (faz 1)
  function firlat(S, yon) { if (S.sapka) return; const k = S.k; k.yon = yon; S.sapka = { x: k.x + yon * 20, y: k.y - 66, yon, faz: 0, yol: 0, esya: [] }; olay(S, 'sapkaAt', { x: k.x, y: k.y - 80 }); }
  function sapkaAdim(S, kat) {
    const p = S.sapka, k = S.k; if (!p) return; let ic = kat.find(q => p.x + 16 > q.x && p.x - 16 < q.x + q.w && p.y + 10 > q.y && p.y - 10 < q.y + q.h);
    if (!p.faz) {
      const v = 900 * (1.08 - p.yol / SAPKA_YOL) + 60, d = v * DT; p.x += p.yon * d; p.yol += d;
      if (ic) { p.faz = 1; if (ic.t === 'catlak') kir(S, ic.i); else olay(S, 'sapkaCarp', { x: p.x, y: p.y }); } else if (p.yol >= SAPKA_YOL) p.faz = 1;
    } else {
      const dx = k.x - p.x, dy = k.y - 84 - p.y, m = Math.hypot(dx, dy), v = (p.hiz = Math.min(3000, (p.hiz || 260) + 2300 * DT)) * DT;
      if (m <= v + 14) { S.sapka = null; olay(S, 'sapkaGeldi', { x: k.x, y: k.y - 84 }); for (const i of p.esya) if (!S.esya[i]) { S.esya[i] = true; olay(S, 'esya', { i, x: k.x, y: k.y - 90 }); } return; }
      p.x += dx / m * v; p.y += dy / m * v;
    }
    for (const o of S.n) if (o.t === 'kordon' && !p.cekti && yakin(p.x, o.x, 26) && k.hal !== 'silgi') { cevir(S); return; }
    for (const o of S.n) if (o.t === 'cicek' && !o.ac && yakin(p.x, o.x, 90) && yakin(p.y, o.y - 50, 100)) { o.ac = true; o.cy = o.y + 2; olay(S, 'uyandi', { x: o.x, y: o.y }); }
    if (!ic) S.b.esya.forEach((e, i) => { if (!S.esya[i] && !p.esya.includes(i) && yakin(p.x, e.x, 54) && yakin(p.y, e.y, 54)) { p.esya.push(i); olay(S, 'sapkaAldi', { x: e.x, y: e.y }); } });
  }
  // tabela: içinde GÜN geçiyorsa çiçekler uyanır, GECE geçiyorsa uyurlar
  function tabela(S, o) {
    const gun = o.m.includes('GÜN'), gece = o.m.includes('GECE'); let n = 0; for (const i of o.ci || []) { const c = S.n[i]; if (gun && !c.ac) { c.ac = true; n++; } else if (gun && c.yatak && !(S.k.des && S.k.des.o === c)) { c.ac = false; n--; } if (gece && c.ac) { c.ac = false; n++; } }
    olay(S, 'tabela', { x: o.x, y: o.y, m: o.m, s: gun ? (n < 0 ? 'geri' : 'gun') : gece ? 'gece' : 'yok', n, c: (o.ci || [])[0] });
  }
  function yetenek(S) {
    const k = S.k, e = etkilesim(S);
    if (S.kim === 'amca' && (e < 0 || (e < 10000 && S.n[e].t === 'catlak'))) { firlat(S, e < 0 ? k.yon : Math.sign(S.n[e].x + S.n[e].w / 2 - k.x) || k.yon); return; }
    if (e >= 10000) { const i = Math.floor((e - 10000) / 100), j = (e - 10000) % 100, o = S.n[i]; k.hal = 'kaz'; k.s = .38; k.hedef = i * 100 + j; k.vx = 0; olay(S, 'kaz', { x: o.kx[j] }); return; }
    if (e >= 0) {
      const o = S.n[e];
      if (o.t === 'vana') { o.i = (o.i + 1) % o.sev.length; S.n[o.su].h = o.sev[o.i]; olay(S, 'vana', { x: o.x, y: o.y }); }
      if (o.t === 'kus') { const m = S.n[o.nok]; m.k = m.k === o.k ? '' : o.k; m.s = 0; olay(S, 'kus', { x: o.x, y: o.y, k: o.k, i: e, var: !!m.k }); }
      if (o.t === 'rap') { if (!S.guc.duz) { olay(S, 'gucyok', { x: o.x, y: o.y, g: 'duz' }); return; } o.i = o.i + 1 >= o.hedef.length ? (o.hedef.length > 1 ? 0 : -1) : o.i + 1; o.s = 0; olay(S, 'cizgi', { x: o.x, y: o.y, var: o.i >= 0 }); }
      if (o.t === 'catlak') kir(S, e);
      if (o.t === 'tabela') tabela(S, o);
      if (o.t === 'lale') { for (const i of o.yol) S.n[i].kir = !S.n[i].kir; olay(S, 'lale', { x: o.x, y: o.y, kir: S.n[o.yol[0]].kir, i: e }); }
      if (o.t === 'yay') { if (!S.guc.kivrik) { olay(S, 'gucyok', { x: o.x, y: o.y, g: 'kivrik' }); return; } o.ac = true; o.s = 0; olay(S, 'yayac', { x: o.x, y: o.y }); }
      if (o.t === 'kordon') cevir(S);
      if (TUR[o.t]) TUR[o.t].yap(S, o, e);
      if (o.t === 'gunes') { o.tut = 8; olay(S, 'gunes', { x: o.x, y: o.y }); }
      return;
    }
    if (S.kim === 'cancan') {
      if (S.mur <= 0) { olay(S, 'murbitti'); return; }
      S.mur--; const c = { id: ++S.cizNo, x: k.yer ? (k.yon > 0 ? k.x + 14 : k.x - 14 - CIZIK) : k.x + k.yon * 26 - CIZIK / 2, y: k.yer ? k.y : k.y + 6 };
      S.ciz.push(c); if (S.ciz.length > 2) S.ciz.shift(); if (!k.yer && k.vy > 0) k.vy = Math.min(k.vy, 60); olay(S, 'ciz', { x: c.x + CIZIK / 2, y: c.y });
    } else if (S.kim === 'acaba') { S.renk = S.renk === 'm' ? 't' : 'm'; olay(S, 'renk', { r: S.renk }); }
  }

  function dustu(S) {
    const k = S.k; if (k.hal === 'silgi') return;
    S.sapka = null; S.dus++; if (yakin(S.guv.x, S.dusX, 260)) S.ayni = (S.ayni || 0) + 1; else { S.ayni = 1; S.dusX = S.guv.x; }
    olay(S, 'dustu', { x: k.x, y: k.y, n: S.dus, ayni: S.ayni }); k.hal = 'silgi'; k.s = SILGI; k.vx = k.vy = 0;
  }
  function tasi(S) {                                 // Silgi'nin yardımı: karşıya çizer
    const h = (S.b.yardim || []).find(q => q[0] > S.guv.x + 80); if (!h) return false;
    Object.assign(S.k, { x: h[0], y: h[1], vx: 0, vy: 0, hal: '', yer: false, des: null, tepe: h[1] }); S.guv = { x: h[0], y: h[1] }; S.ayni = 0; olay(S, 'cizildi', { x: h[0], y: h[1] }); return true;
  }

  // ---- bir adım (1/60 sn). g: { x: -1..1, zip: basılı, zb: yeni basıldı, yt: yeni basıldı }
  function adim(S, g) {
    const k = S.k; S.t += DT; S.yavas = 0; S.gx = g.x || 0; const kat = katilar(S); nesneler(S, kat); sapkaAdim(S, kat);
    if (S.bitti) { S.bitis += DT; return; }
    if (k.tut > 0) k.tut -= DT;
    if (k.hal === 'silgi') { k.s -= DT; if (k.s <= 0) { Object.assign(k, { x: S.guv.x, y: S.guv.y, vx: 0, vy: 0, hal: '', yer: false, des: null, tepe: S.guv.y }); salyangozGeri(S); olay(S, 'cizildi', { x: k.x, y: k.y }); } return; }
    if (k.hal === 'kum') { k.s -= DT; if (k.s <= 0) k.hal = ''; g = { x: 0 }; }
    if (k.hal === 'kaz') { k.s -= DT; g = { x: 0 }; if (k.s <= 0) { k.hal = ''; S.n[Math.floor(k.hedef / 100)].kaz[k.hedef % 100] = 1; olay(S, 'kazdi'); } }
    if (k.hal === 'dalga') { k.s -= DT; k.x = Math.max(330, k.x - 620 * DT); k.y = S.b.zem - 40 - 30 * Math.sin(k.s * 9); if (k.s <= 0) { k.hal = ''; k.vx = k.vy = 0; } return; }
    if (k.hal === 'tirman') { k.s -= DT; const p = 1 - Math.max(0, k.s) / .24; k.y = k.ty0 + (k.ty - k.ty0) * Math.min(1, p * 1.5); if (p > .5) k.x = k.tx0 + (k.tx - k.tx0) * (p - .5) * 2; if (k.s <= 0) { k.hal = ''; k.x = k.tx; k.y = k.ty; k.vx = k.vy = 0; } return; }
    if (g.x) k.yon = g.x > 0 ? 1 : -1;
    k.zb = g.zb ? 0 : k.zb + DT;
    if (k.hal === 'halka') {
      const o = S.n[k.hedef]; k.s += DT; k.a = .55 * Math.sin(k.s * 3.4) * k.yon; k.x = o.x + 96 * Math.sin(k.a); k.y = o.y + 96 * Math.cos(k.a) + 62;
      if (k.zb < .12 && k.s > .15) { k.hal = ''; k.vx = k.yon * 400; k.vy = -660; k.tut = .45; k.zb = 9; k.kay = .28; k.yer = false; olay(S, 'zip'); }
      if (g.yt) { S.renk = S.renk === 'm' ? 't' : 'm'; olay(S, 'renk', { r: S.renk }); } return;
    }
    if (g.yt && !k.hal) { yetenek(S); if (k.hal) return; }

    // taşıyan zemin
    if (k.yer && k.des && k.des.o) { k.x += k.des.o.mx || 0; k.y += k.des.o.my || 0; }
    // makarna: zıpla basılıyken tırmanır
    const ip = S.n.find(o => ((o.t === 'mnok' && o.k === 'makarna') || (o.t === 'zik' && o.ac)) && o.s > .2 && yakin(k.x, o.x, 34) && k.y > o.ust - 6 && k.y - 60 < o.y);
    if (ip && (k.hal === 'ip' || (g.zip && !(k.yer && k.zb > .12)))) {
      k.hal = 'ip'; k.yer = false; k.des = null; k.vy = g.zip ? -270 : 130; k.vx = (g.x || 0) * 150; k.kay = 0; k.y = Math.max(k.y + k.vy * DT, ip.ust - 4); if (k.y > ip.y) { k.y = ip.y; k.hal = ''; }
      const nx = k.x + k.vx * DT; if (!yakin(nx, ip.x, 34)) { k.hal = ''; k.vy = k.y < ip.ust + 90 ? -430 : -120; k.vx = Math.sign(k.vx) * 260; k.kay = .15; k.zb = 9; } if (!engel(S, kat, nx, k.y)) k.x = nx; return;
    }
    if (k.hal === 'ip') k.hal = '';

    // yatay
    if (k.kay > 0) k.kay -= DT; else { const h = (g.x || 0) * (S.yavas || HIZ), a = k.yer ? 2600 : 1900; k.vx += arasi(h - k.vx, -a * DT, a * DT); }
    let dx = k.vx * DT; k.it = false; if (S.it) { dx += S.it * DT; S.it = 0; }
    if (dx) for (const o of S.n) if (o.t === 'kova' && !o.yok) {
      const nx = k.x + dx; if (Math.abs(nx - o.x) < 42 + Y2 && k.y > o.y - 78 && k.y - BOY < o.y && Math.sign(o.x - k.x) === Math.sign(dx)) {
        if (k.yer) { const v = arasi(dx, -175 * DT, 175 * DT), m = kovaIt(S, o, v, kat); o.x += m; k.it = !!m; k.vx = arasi(k.vx, -175, 175); dx = m; } else { dx = 0; k.vx = 0; } } }
    let nx = k.x + dx;
    for (const q of kat) if (nx + Y2 > q.x && nx - Y2 < q.x + q.w && k.y > q.y + .01 && k.y - BOY < q.y + q.h) {
      if (k.yer && k.y - q.y <= 16) { k.y = q.y; continue; }
      const sag = k.x < q.x + q.w / 2; nx = sag ? q.x - Y2 - .01 : q.x + q.w + Y2 + .01;
      const ic = k.y - q.y;                          // Acaba kenara tutunur
      if (S.kim === 'acaba' && !k.yer && k.vy > -500 && g.x && (g.x > 0) === sag && ic > 6 && ic < BOY + 26) {
        const tx = sag ? q.x + Y2 + 2 : q.x + q.w - Y2 - 2; if (!engel(S, kat, tx, q.y)) { Object.assign(k, { hal: 'tirman', s: .24, tx, ty: q.y, tx0: nx, ty0: k.y }); olay(S, 'tirman'); return; } }
      k.vx = 0; k.kay = 0;
    }
    k.x = arasi(nx, 24, S.b.w - 24);

    // zıplama
    k.koy = k.yer ? 0 : k.koy + DT;
    if (k.zb < .13 && k.koy < .11) { k.vy = ZIP; k.yer = false; k.des = null; k.koy = 9; k.zb = 9; olay(S, 'zip'); }
    if (!g.zip && k.vy < -330 && k.tut <= 0) k.vy = -330;
    k.vy = Math.min(k.vy + G * DT, 980); k.suz = false;
    if (S.kim === 'amca' && g.zip) {
      const r = S.n.find(o => o.t === 'ruzgar' && k.x > o.x && k.x < o.x + o.w && k.y > o.ust && k.y < o.y + 10);
      if (r) { k.vy = Math.max(k.vy - 5200 * DT, -360); k.suz = true; } else if (k.vy > 105) { k.vy = 105; k.suz = true; }
    }
    // dikey
    const oy = k.y; let ny = k.y + k.vy * DT, des = null; const tl = tekler(S);
    for (const q of kat.concat(S.n.filter(o => o.t === 'kova' && !o.yok).map(kovaKutu))) if (k.x + Y2 > q.x && k.x - Y2 < q.x + q.w) {
      if (k.vy >= 0 && oy <= q.y + 8 && ny >= q.y) { ny = q.y; des = q; } else if (k.vy < 0 && oy - BOY >= q.y + q.h - 8 && ny - BOY < q.y + q.h) { ny = q.y + q.h + BOY; k.vy = 0; } }
    if (k.vy >= 0) for (const s of tl) if (k.x > s.a - 12 && k.x < s.b + 12) {
      const y = yuz(s, k.x), yp = yuz(s, k.x - dx), pay = k.yer ? 16 : 3; if (oy <= yp + pay && ny >= y - (k.yer && s.ya !== s.yb ? 14 : 0) && (!des || y < ny + .01)) { ny = y; des = s; } }
    k.y = ny;
    if (des) {
      if (!k.yer && k.vy > 500) olay(S, 'indi', { x: k.x, y: k.y });
      if (des.t === 'mantar') { k.vy = HAVA.mantar; k.yer = false; k.tut = .55; k.koy = 9; olay(S, 'mantar', { i: des.i }); }
      else if (des.t === 'muz') { k.vx = k.yon * HAVA.muzX; k.vy = HAVA.muzY; k.kay = .6; k.tut = .6; k.yer = false; k.koy = 9; olay(S, 'muz', { i: des.i }); }
      else if (des.t === 'yay') { const o = S.n[des.i], h = Math.max(0, o.y - 34 - Math.min(k.tepe ?? k.y, k.y)), H = Math.min(o.max || 620, Math.max(200, h + 140)); k.vy = -Math.sqrt(2 * G * H); k.yer = false; k.tut = 1.2; k.koy = 9; k.zb = 9; k.tepe = k.y; o.s = 0; olay(S, 'yay', { x: o.x, y: o.y, H }); }
      else if (des.o && TUR[des.o.t]?.kon?.(S, des.o, des)) { k.koy = 9; k.zb = 9; k.tepe = k.y; }
      else { k.vy = 0; k.yer = true; k.des = des; if (des.t !== 'ciz') S.mur = 2; if ((des.t === 'yer' || des.t === 'tek') && !S.b.boss) { const a = des.t === 'yer' ? des.x : des.a, b = des.t === 'yer' ? des.x + des.w : des.b; if (k.x > a + 34 && k.x < b - 34) { S.guv.x = k.x; S.guv.y = k.y; } }
        if (des.t === 'isin') { const o = S.n[des.i]; if (o.gul <= 0 && des.j === 12) { o.gul = 2.2; olay(S, 'gidik'); } } }
    } else { k.yer = false; k.des = null; }
    k.tepe = k.yer ? k.y : Math.min(k.tepe ?? k.y, k.y);
    // halka
    if (S.kim === 'acaba' && !k.yer && k.tut <= 0) S.n.forEach((o, i) => { if (o.t === 'halka' && !k.hal && Math.hypot(k.x - o.x, k.y - BOY - o.y - 14) < 80) { k.hal = 'halka'; k.hedef = i; k.s = 0; k.a = 0; k.zb = 9; olay(S, 'halka'); } });

    // toplananlar, tehlikeler, çıkış
    S.b.esya.forEach((e, i) => { if (!S.esya[i] && yakin(k.x, e.x, 52) && Math.abs(k.y - 56 - e.y) < 82) { S.esya[i] = true; olay(S, 'esya', { i, x: e.x, y: e.y }); } });
    for (const o of S.n) if (o.t === 'cizgi' && !o.al && yakin(k.x, o.x, 60) && yakin(k.y - 50, o.y, 90)) { o.al = true; S.guc[o.g] = true; olay(S, 'guc', { g: o.g, x: o.x, y: o.y }); }
    if (k.y > S.b.h + 70 || S.n.some(s => s.t === 'su' && k.x > s.x && k.x < s.x + s.w && k.y > s.y + 44) || S.n.some(s => s.t === 'diken' && k.x > s.x && k.x < s.x + s.w && k.y > s.y - 4)) dustu(S);
    S.n.forEach((o, i) => TUR[o.t]?.temas?.(S, o, i));
    const c = S.b.kapi; if (c && k.yer && yakin(k.x, c[0], 34) && yakin(k.y, c[1], 30)) { S.bitti = true; olay(S, 'kapi'); }
  }
  function engel(S, kat, x, y) { return kat.some(q => x + Y2 > q.x && x - Y2 < q.x + q.w && y > q.y + .5 && y - BOY < q.y + q.h); }
  return { TUR, olay, arasi, yakin, dustu, engel, katilar, kovaIt, cevir, terslenmis, yolda, dolu, olustur, kopya, adim, etkilesim, tekler, yuz, tasi, bagli, BAYRAK, DT, EN, BOY, CIZIK, SILGI };
})();
if (typeof module !== 'undefined') module.exports = Dunya;
