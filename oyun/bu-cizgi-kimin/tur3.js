// 5. grubun (Arka Sayfalar) nesneleri. Kartların nasıl okunacağı tur.js'in başında yazar.
'use strict';
(D => {
  const { TUR, olay, arasi, yakin, DT } = D, G = 2300, HIZ = 310, geri = (q, o) => Object.assign(q, { hal: 'don', s: 0, bx: o.x, by: o.y });
  // binilen şey boş kalınca oyuncunun altına gelir; oyuncu başlangıçtaysa başa döner, yolda bir rafta kaldıysa oraya
  const gel = (S, o, orta, v) => { if (!S.k.yer) return; const h = arasi(S.k.x - orta, o.x0, o.hx), e = h - o.x; if (Math.abs(e) > 6) o.x += arasi(e, -v * DT, v * DT); };
  // ---- ters ikiz: sen sağa gidince o sola gider, sen zıplayınca o da zıplar. z: senin odan, al: onun odası. l: çözülünce açılan kapak
  TUR.ikiz = {
    kur: c => { c.hal = 'yok'; c.x0 = c.x; c.vy = 0; c.yer = true; c.yer0 = true; c.faz = 0; },
    adim(S, o, i, kat) {
      const k = S.k, ic = k.x > o.z[0] && k.x < o.z[1] && !S.n[o.l].ac; if (!ic) { if (o.hal !== 'yok') { o.hal = 'yok'; olay(S, 'ikiz', { s: S.n[o.l].ac ? 'gitti' : 'yok', i, x: o.x, y: o.y }); } o.yer0 = k.yer; return; }
      if (o.hal === 'yok') { Object.assign(o, { hal: 'var', x: o.x0, y: S.b.zem, vy: 0, yer: true }); olay(S, 'ikiz', { s: 'geldi', i, x: o.x, y: o.y }); }
      const v = -S.gx * HIZ * DT; let nx = arasi(o.x + v, o.al[0] + 24, o.al[1] - 24); for (const q of kat) if (nx + 22 > q.x && nx - 22 < q.x + q.w && o.y > q.y + 1 && o.y - 112 < q.y + q.h) nx = o.x; o.kos = Math.abs(nx - o.x) > .5; if (o.kos) { o.faz += .2; o.yon = Math.sign(nx - o.x); } o.x = nx;
      if (o.yer0 && !k.yer && k.vy < -500 && o.yer) { o.vy = -830; o.yer = false; } o.yer0 = k.yer; o.vy = Math.min(o.vy + G * DT, 980); let ny = o.y + o.vy * DT; o.yer = false; for (const q of kat) if (o.x + 22 > q.x && o.x - 22 < q.x + q.w && o.vy >= 0 && o.y <= q.y + 8 && ny >= q.y) { ny = q.y; o.vy = 0; o.yer = true; } o.y = ny;
    },
  };
  TUR.plaka = { kur: c => { c.ok = false; }, adim(S, o) { const q = o.i !== undefined ? S.n[o.i] : S.k, v = o.i === undefined || q.hal === 'var', eski = o.ok; o.ok = !!(v && q.yer && yakin(q.x, o.x, 56) && yakin(q.y, o.y, 12)); if (o.ok && !eski) olay(S, 'plaka', { x: o.x, y: o.y }); } };
  // ---- toplama köprüsü: sayılar 10 olunca el ele tutuşur, köprü olur
  TUR.toplam = { kur: c => { c.top = c.sayi; c.ok = false; c.l = []; c.a = 0; }, adim(S, o) { if (o.ok) o.a = Math.min(1, o.a + DT * 1.6); }, tek(S, o, i, r) { if (o.a > .5) r.push({ a: o.x, ya: o.y, b: o.x + o.w, yb: o.y, t: 'tek', i }); }, et: (S, o) => !o.ok && S.yuk >= 0 ? { x: o.x - 64, u: 92, v: 140 } : null,
    yap(S, o, i) { const y = S.n[S.yuk], n = o.top + y.deger, p = { x: o.x - 60, y: o.y - 90 }; if (n > 10) { olay(S, 'toplam', { ...p, s: 'cok', a: o.top, b: y.deger, n }); D.birak(S); for (const j of o.l) geri(S.n[j], p); o.l = []; o.top = o.sayi; return; } y.hal = 'bitti'; o.l.push(S.yuk); S.yuk = -1; o.top = n; if (n === 10) o.ok = true; olay(S, 'toplam', { ...p, s: n === 10 ? 'tam' : 'az', a: n - y.deger, b: y.deger, n }); } };
  // ---- yarım çizimler: düğmeye bastıkça başka bir çizgi denenir, doğrusu gelince tamamlanır. dogru yoksa zaten tamamdır (üç bacaklı masa).
  const SEC = ['duz', 'kivrik', 'zikzak', 'noktali'];
  TUR.yarim = { SEC, kur: c => { c.sec = -1; c.ok = false; c.s = 9; c.mx = c.my = 0; c.x0 = c.x; c.no = 0; }, et: (S, o) => o.ok && o.dogru ? null : { u: o.u || 84 },
    adim(S, o) { o.s += DT; o.mx = 0; if (!o.ok || !o.hx) return; const u = S.k.yer && S.k.des && S.k.des.o === o, x = o.x; if (u) o.x = Math.min(o.x + (o.v || 230) * DT, o.hx); else gel(S, o, 0, 330); o.mx = o.x - x; },
    tek(S, o, i, r) { if (o.ok && o.sirt) r.push({ a: o.x - o.sirt[0] / 2, ya: o.y - o.sirt[1], b: o.x + o.sirt[0] / 2, yb: o.y - o.sirt[1], t: 'n', i, o }); }, kon(S, o) { if (!o.yayli) return false; const k = S.k; k.vy = -Math.sqrt(2 * G * o.yayli); k.yer = false; k.des = null; k.tut = 1.2; S.mur = 2; o.s = 0; olay(S, 'camasir', { x: k.x, y: o.y }); return true; },
    yap(S, o, i) { o.s = 0; o.no++; if (!o.dogru) { const ilk = !o.ok; o.ok = true; o.sec = (o.sec + 1) % 4; olay(S, 'yarim', { i, x: o.x, y: o.y, s: 'istemez', ilk, no: o.no }); return; } o.sec = o.sec < 0 ? (o.bas || 0) : (o.sec + 1) % 4; if (SEC[o.sec] === o.dogru) { o.ok = true; olay(S, 'yarim', { i, x: o.x, y: o.y, s: 'tamam', r: o.r }); } else olay(S, 'yarim', { i, x: o.x, y: o.y, s: 'olmadi', c: SEC[o.sec], r: o.r }); } };
  // ---- ağır şey: Yuvarlak takılınca tekerlenir. bin: yalnız üstündeyken gider. ust: altındaki (o) gidince aşağı iner
  TUR.agir = { kur: c => { c.hal = 'dur'; c.w = c.w || 120; c.h = c.h || 140; c.mx = c.my = 0; c.x0 = c.x; c.s = 9; c.vy = 0; }, adim(S, o) {
      o.s += DT; o.mx = o.my = 0; const x = o.x, y = o.y; if (o.hal === 'dur') { if (o.alt !== undefined && S.n[o.alt].hal !== 'dur' && Math.abs(S.n[o.alt].x - o.x) > 90 && o.y < o.yere) { o.vy += 1500 * DT; o.y = Math.min(o.yere, o.y + o.vy * DT); if (o.y >= o.yere) olay(S, 'agir', { s: 'indi', x: o.x + o.w / 2, y: o.y }); } o.my = o.y - y; return; }
      const u = S.k.yer && S.k.des && S.k.des.o === o; if (o.bin) { if (u) o.x = Math.min(o.x + (o.v || 260) * DT, o.hx); else gel(S, o, o.w / 2, 420); } else if (o.x !== o.hx) { const d = Math.sign(o.hx - o.x); o.x += d * 230 * DT; if (Math.sign(o.hx - o.x) !== d) o.x = o.hx; } else if (o.hy !== undefined && o.y < o.hy) { o.vy += 1700 * DT; o.y = Math.min(o.hy, o.y + o.vy * DT); if (o.y >= o.hy) olay(S, 'agir', { s: 'indi', x: o.x + o.w / 2, y: o.y }); }
      o.mx = o.x - x; o.my = o.y - y; },
    kat(S, o, i, r) { if (o.hal === 'dur') r.push({ x: o.x, y: o.y - o.h, w: o.w, h: o.h, t: 'agir', i }); }, tek(S, o, i, r) { if (o.hal !== 'dur') r.push({ a: o.x, ya: o.y - o.h, b: o.x + o.w, yb: o.y - o.h, t: 'n', i, o }); },
    et: (S, o) => o.hal !== 'dur' || (o.alt !== undefined && o.y < o.yere) ? null : { x: o.x + o.w / 2, u: o.w / 2 + 76, v: o.h + 30 }, yap(S, o, i) { if (!S.guc.yuvarlak) { olay(S, 'gucyok', { x: o.x, y: o.y, g: 'yuvarlak' }); return; } o.hal = 'yuru'; o.s = 0; olay(S, 'agir', { s: 'takti', i, x: o.x + o.w / 2, y: o.y }); } };
  // ---- bekçi: gözü açıkken odasında kıpırdayanı baştan başlatır
  TUR.bekci = { kur: c => { c.f = c.f || 0; c.acik = false; c.y = c.y || 600; c.yak = 0; }, adim(S, o) {
      const k = S.k, p = o.kap + o.ac; if (o.yak > 0) { o.yak -= DT; if (o.yak <= 0) { k.x = o.z[0] - 46; k.y = S.b.zem; k.vx = k.vy = 0; k.hal = ''; k.yer = true; olay(S, 'bekci', { s: 'geri', x: k.x, y: k.y }); } return; }
      o.f = (o.f + DT) % p; const a = o.f > o.kap, ic = k.x > o.z[0] && k.x < o.z[1] && k.y > S.b.zem - 320; if (a !== o.acik) { o.acik = a; if (ic) olay(S, 'bekci', { s: a ? 'ac' : 'kapa', x: o.x, y: o.y }); }
      if (a && ic && !k.hal && o.f > o.kap + .38 && (Math.abs(k.vx) > 70 || !k.yer)) { o.yak = .75; k.hal = 'kum'; k.s = .8; k.vx = 0; olay(S, 'bekci', { s: 'yamuk', x: o.x, y: o.y }); } } };

  // ---- Cetvel Bey: düz ölçülemeyen üç şeyi götür. Ölçmek için eğildikçe eğilir.
  TUR.cetvel = {
    kur: c => { Object.assign(c, { faz: 0, el: -1, hal: 'ilk', eg: 0, at: 1.6, top: [], son: 0, sal: 0, ver: [0, 0, 0] }); },
    yer: (o, j) => j === 0 ? [o.gx[0] + 130 * Math.sin(o.sal * .7), 600] : j === 1 ? [o.gx[1], o.gy] : [o.gx[2] + 70 * Math.sin(o.sal * 1.3), 452 - 34 * Math.abs(Math.sin(o.sal * 2.6))],
    et(S, o) { if (o.hal !== 'oyna') return null; const k = S.k; if (o.el >= 0 && yakin(k.x, o.x - 170, 120)) return { x: o.x - 170, u: 120 }; let e = null; if (o.el < 0) for (let j = 0; j < 3; j++) if (!o.ver[j]) { const [x, y] = TUR.cetvel.yer(o, j); if (yakin(k.x, x, 74) && yakin(k.y, y, 90) && (!e || Math.abs(k.x - x) < Math.abs(k.x - e.x))) e = { x, y, u: 74, v: 90, j }; } return e; },
    yap(S, o) { const e = TUR.cetvel.et(S, o); if (e.j !== undefined) { o.el = e.j; olay(S, 'cetvel', { s: 'al', j: e.j, x: e.x, y: e.y }); return; } const j = o.el; o.ver[j] = 1; o.el = -1; o.faz++; o.at = 2.4; olay(S, 'cetvel', { s: o.faz >= 3 ? 'fir' : 'olc', j, faz: o.faz }); if (o.faz >= 3) { o.son = .01; o.hal = 'bitti'; o.top = []; } },
    adim(S, o) {
      const k = S.k; o.sal += DT; const he = o.son > 1.6 ? -.12 * Math.exp(-(o.son - 1.6) * 2) * Math.cos((o.son - 1.6) * 16) : [0, .26, .52, .95][o.faz]; o.eg += (he - o.eg) * DT * (o.son > 1.6 ? 14 : 2.6);
      if (o.son > 0) { o.son += DT; k.vx = 0; if (o.son < 1.6) { const h = o.x - 230; k.x += arasi(h - k.x, -240 * DT, 240 * DT); } else { if (!o.at2) { o.at2 = 1; k.vy = -1500; k.yer = false; olay(S, 'cetvel', { s: 'uctu' }); } k.tut = 1; k.vy = Math.min(k.vy, -500); k.x -= 120 * DT; } if (o.son > 3.6) S.bitti = true; return; }
      if (k.x > o.x - 150) { k.x = o.x - 150; k.vx = Math.min(0, k.vx); } if (o.hal === 'ilk') { if (k.x > 300) { o.hal = 'oyna'; olay(S, 'cetvel', { s: 'ilk' }); } return; }
      o.at -= DT; if (o.at <= 0) { o.at = [3.4, 2.8, 2.3][o.faz]; o.top.push({ x: o.x - 120, v: [250, 300, 340][o.faz] }); olay(S, 'cetvel', { s: 'at' }); }
      for (const t of o.top) { t.x -= t.v * DT; if (!t.in && !k.hal && Math.abs(t.x - k.x) < 48 && k.y > S.b.zem - 50) { t.in = true; k.hal = 'kum'; k.s = .7; k.vx = 0; o.at = Math.max(o.at, 1.6); olay(S, 'cetvel', { s: 'yamuk' }); } } o.top = o.top.filter(t => t.x > 40);
    },
  };
})(typeof Dunya !== 'undefined' ? Dunya : require('./tur2.js'));
if (typeof module !== 'undefined') module.exports = typeof Dunya !== 'undefined' ? Dunya : require('./tur2.js');
