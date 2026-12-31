// Oyunun kuralları: hareket, çarpışma, nesneler. Ekrana hiçbir şey çizmez, bu yüzden tarayıcısız da sınanabilir.
// Koordinatlar piksel; y aşağı doğru büyür. Kahramanın (x, y) noktası ayaklarının ortasıdır.
'use strict';
const Dunya = (() => {
  const DT = 1 / 60, G = 2300, ZIP = -830, HIZ = 310, EN = 44, BOY = 112, Y2 = EN / 2;
  const SILGI = 1.25, CIZIK = 140, SAPKA_YOL = 460;
  const HAVA = { mantar: -1260, muzX: 1190, muzY: -730 };
  const arasi = (v, a, b) => Math.max(a, Math.min(b, v));
  const yakin = (a, b, d) => Math.abs(a - b) <= d;

  function olustur(b, kim, guc = {}, bulunan = []) {
    const S = {
      kim, guc: { ...guc }, t: 0, ev: [], ciz: [], cizNo: 0, mur: 2, renk: 'm', esya: b.esya.map((_, i) => !!bulunan[i]),
      sapka: null, dus: 0, dusX: -1e9, bitti: false, bitis: 0, guv: { x: b.bas[0], y: b.bas[1] }, ilk: b.esya.map((_, i) => !!bulunan[i]),
      k: { x: b.bas[0], y: b.bas[1], vx: 0, vy: 0, yon: 1, yer: true, des: null, koy: 0, zb: 9, hal: '', s: 0, kay: 0, tut: 0, a: 0, hedef: -1 },
      n: b.n.map(o => {
        const c = { ...o };
        if (o.t === 'kova') Object.assign(c, { ox: o.x, oy: o.y, vx: 0, vy: 0, yok: 0 });
        if (o.t === 'su') Object.assign(c, { h: o.y });
        if (o.t === 'sal') Object.assign(c, { w: o.w || 170, y: b.n[o.su].y - 8, mx: 0, my: 0 });
        if (o.t === 'vana') Object.assign(c, { i: 0 });
        if (o.t === 'mnok') Object.assign(c, { k: '', s: 0 });
        if (o.t === 'rap') Object.assign(c, { i: -1, s: 0 });
        if (o.t === 'cicek') Object.assign(c, { ac: false, cy: o.y, my: 0, mx: 0 });
        if (o.t === 'catlak') Object.assign(c, { acik: false });
        if (o.t === 'cizgi') Object.assign(c, { al: !!guc[o.g] });
        if (o.t === 'gunes') Object.assign(c, { tut: 0, gul: 0, isin: Array.from({ length: 16 }, () => ({ x: 0, y: 0, mx: 0, my: 0 })) });
        if (o.t === 'kral') Object.assign(c, { faz: 0, z: 14, kaz: o.kx.map(() => 0), top: [], at: 4, dalga: null, kule: 3, son: 0, ilk: true });
        return c;
      }),
    };
    Object.defineProperty(S, 'b', { value: b, enumerable: false });
    for (const o of S.n) if (o.t === 'gunes') isinlar(S, o, true);
    return S;
  }
  function kopya(S) {                               // sınama botu için
    const c = { ...S, sapka: S.sapka && { ...S.sapka, esya: S.sapka.esya.slice() }, ev: [], guc: { ...S.guc }, guv: { ...S.guv }, k: { ...S.k }, esya: S.esya.slice(), ciz: S.ciz.map(o => ({ ...o })), n: S.n.map(o => {
      const q = { ...o }; if (o.isin) q.isin = o.isin.map(i => ({ ...i })); if (o.kaz) { q.kaz = o.kaz.slice(); q.top = o.top.map(i => ({ ...i })); q.dalga = o.dalga && { ...o.dalga }; } return q; }) };
    Object.defineProperty(c, 'b', { value: S.b, enumerable: false }); return c;
  }
  const olay = (S, t, v) => S.ev.push({ t, ...v });

  // ---- katı ve tek yönlü yüzeyler
  function katilar(S) {
    const r = S.b.yer.map(q => ({ x: q[0], y: q[1], w: q[2], h: q[3], t: 'yer' }));
    S.n.forEach((o, i) => { if (o.t === 'catlak' && !o.acik) r.push({ x: o.x, y: o.y, w: o.w, h: o.h, t: 'catlak', i }); });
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
      else if (o.t === 'cicek' && o.ac) r.push({ a: o.x - 66, ya: o.cy, b: o.x + 66, yb: o.cy, t: 'n', i, o });
      else if (o.t === 'renk' && S.kim === 'acaba' && S.renk === o.r) r.push({ a: o.x, ya: o.y, b: o.x + (o.w || 120), yb: o.y, t: 'renk', i });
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
      else if (o.t === 'cicek' && o.ac) { const y = Math.max(o.ust, o.cy - 150 * DT); o.my = y - o.cy; o.cy = y; }
      else if (o.t === 'gunes') { if (o.tut > 0) o.tut -= DT; if (o.gul > 0) o.gul -= DT; isinlar(S, o); }
      else if ((o.t === 'rap' && o.i >= 0) || (o.t === 'mnok' && o.k)) o.s += DT;
      else if (o.t === 'kral') kralAdim(S, o);
    });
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
      if (o.t === 'vana' || o.t === 'kus') { if (o.t === 'kus' && o.uyur) return; }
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
    for (const o of S.n) if (o.t === 'cicek' && !o.ac && yakin(p.x, o.x, 90) && yakin(p.y, o.y - 50, 100)) { o.ac = true; o.cy = o.y + 2; olay(S, 'uyandi', { x: o.x, y: o.y }); }
    if (!ic) S.b.esya.forEach((e, i) => { if (!S.esya[i] && !p.esya.includes(i) && yakin(p.x, e.x, 54) && yakin(p.y, e.y, 54)) { p.esya.push(i); olay(S, 'sapkaAldi', { x: e.x, y: e.y }); } });
  }
  function yetenek(S) {
    const k = S.k, e = etkilesim(S);
    if (S.kim === 'amca' && (e < 0 || (e < 10000 && S.n[e].t === 'catlak'))) { firlat(S, e < 0 ? k.yon : Math.sign(S.n[e].x + S.n[e].w / 2 - k.x) || k.yon); return; }
    if (e >= 10000) { const i = Math.floor((e - 10000) / 100), j = (e - 10000) % 100, o = S.n[i]; k.hal = 'kaz'; k.s = .38; k.hedef = i * 100 + j; k.vx = 0; olay(S, 'kaz', { x: o.kx[j] }); return; }
    if (e >= 0) {
      const o = S.n[e];
      if (o.t === 'vana') { o.i = (o.i + 1) % o.sev.length; S.n[o.su].h = o.sev[o.i]; olay(S, 'vana', { x: o.x, y: o.y }); }
      if (o.t === 'kus') { const m = S.n[o.nok]; m.k = m.k === o.k ? '' : o.k; m.s = 0; olay(S, 'kus', { x: o.x, y: o.y, k: o.k, i: e, var: !!m.k }); }
      if (o.t === 'rap') { if (!S.guc.duz) { olay(S, 'gucyok', { x: o.x, y: o.y }); return; } o.i = o.i + 1 >= o.hedef.length ? (o.hedef.length > 1 ? 0 : -1) : o.i + 1; o.s = 0; olay(S, 'cizgi', { x: o.x, y: o.y, var: o.i >= 0 }); }
      if (o.t === 'catlak') kir(S, e);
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
    Object.assign(S.k, { x: h[0], y: h[1], vx: 0, vy: 0, hal: '', yer: false, des: null }); S.guv = { x: h[0], y: h[1] }; S.ayni = 0; olay(S, 'cizildi', { x: h[0], y: h[1] }); return true;
  }

  // ---- bir adım (1/60 sn). g: { x: -1..1, zip: basılı, zb: yeni basıldı, yt: yeni basıldı }
  function adim(S, g) {
    const k = S.k; S.t += DT; const kat = katilar(S); nesneler(S, kat); sapkaAdim(S, kat);
    if (S.bitti) { S.bitis += DT; return; }
    if (k.tut > 0) k.tut -= DT;
    if (k.hal === 'silgi') { k.s -= DT; if (k.s <= 0) { Object.assign(k, { x: S.guv.x, y: S.guv.y, vx: 0, vy: 0, hal: '', yer: false, des: null }); olay(S, 'cizildi', { x: k.x, y: k.y }); } return; }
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
    const ip = S.n.find(o => o.t === 'mnok' && o.k === 'makarna' && o.s > .2 && yakin(k.x, o.x, 34) && k.y > o.ust - 6 && k.y - 60 < o.y);
    if (ip && (k.hal === 'ip' || (g.zip && !(k.yer && k.zb > .12)))) {
      k.hal = 'ip'; k.yer = false; k.des = null; k.vy = g.zip ? -270 : 130; k.vx = (g.x || 0) * 150; k.kay = 0; k.y = Math.max(k.y + k.vy * DT, ip.ust - 4); if (k.y > ip.y) { k.y = ip.y; k.hal = ''; }
      const nx = k.x + k.vx * DT; if (!yakin(nx, ip.x, 34)) { k.hal = ''; k.vy = k.y < ip.ust + 90 ? -430 : -120; k.vx = Math.sign(k.vx) * 260; k.kay = .15; k.zb = 9; } if (!engel(S, kat, nx, k.y)) k.x = nx; return;
    }
    if (k.hal === 'ip') k.hal = '';

    // yatay
    if (k.kay > 0) k.kay -= DT; else { const h = (g.x || 0) * HIZ, a = k.yer ? 2600 : 1900; k.vx += arasi(h - k.vx, -a * DT, a * DT); }
    let dx = k.vx * DT; k.it = false;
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
      else { k.vy = 0; k.yer = true; k.des = des; if (des.t !== 'ciz') S.mur = 2; if ((des.t === 'yer' || des.t === 'tek') && !S.n.some(o => o.t === 'kral')) { const a = des.t === 'yer' ? des.x : des.a, b = des.t === 'yer' ? des.x + des.w : des.b; if (k.x > a + 34 && k.x < b - 34) { S.guv.x = k.x; S.guv.y = k.y; } }
        if (des.t === 'isin') { const o = S.n[des.i]; if (o.gul <= 0 && des.j === 12) { o.gul = 2.2; olay(S, 'gidik'); } } }
    } else { k.yer = false; k.des = null; }
    // halka
    if (S.kim === 'acaba' && !k.yer && k.tut <= 0) S.n.forEach((o, i) => { if (o.t === 'halka' && !k.hal && Math.hypot(k.x - o.x, k.y - BOY - o.y - 14) < 80) { k.hal = 'halka'; k.hedef = i; k.s = 0; k.a = 0; k.zb = 9; olay(S, 'halka'); } });

    // toplananlar, tehlikeler, çıkış
    S.b.esya.forEach((e, i) => { if (!S.esya[i] && yakin(k.x, e.x, 52) && Math.abs(k.y - 56 - e.y) < 82) { S.esya[i] = true; olay(S, 'esya', { i, x: e.x, y: e.y }); } });
    for (const o of S.n) if (o.t === 'cizgi' && !o.al && yakin(k.x, o.x, 60) && yakin(k.y - 50, o.y, 90)) { o.al = true; S.guc[o.g] = true; olay(S, 'guc', { g: o.g, x: o.x, y: o.y }); }
    if (k.y > S.b.h + 70 || S.n.some(s => s.t === 'su' && k.x > s.x && k.x < s.x + s.w && k.y > s.y + 44)) dustu(S);
    const c = S.b.kapi; if (c && k.yer && yakin(k.x, c[0], 34) && yakin(k.y, c[1], 30)) { S.bitti = true; olay(S, 'kapi'); }
  }
  function engel(S, kat, x, y) { return kat.some(q => x + Y2 > q.x && x - Y2 < q.x + q.w && y > q.y + .5 && y - BOY < q.y + q.h); }
  return { olustur, kopya, adim, etkilesim, tekler, yuz, tasi, bagli, BAYRAK, DT, EN, BOY, CIZIK, SILGI };
})();
if (typeof module !== 'undefined') module.exports = Dunya;
