// Son grubun (Son Sayfa) nesneleri. Kartların nasıl okunacağı tur.js'in başında yazar.
'use strict';
(D => {
  const { TUR, olay, arasi, yakin, DT } = D, SIRA = ['cancan', 'amca', 'acaba'], HIZLAR = [250, 225, 205, 180, 155, 125];
  // ---- Dolaşık: üç kahraman sırayla ipi raptiyelere dolar. pin[kahraman] = o kahramanın iki raptiyesi, tas = yalnız Acaba'ya görünen taşlar
  TUR.dolas = {
    kur: (c, b) => Object.assign(c, { hal: 'ilk', n: 0, dolu: [], x0: c.x, v: -1, don: 0, ara: 0, son: 0, r: c.r || 88, bas: -1, mx: 0 }),
    hedef: (S, o) => o.hal === 'oyna' && !o.ara ? o.pin[S.kim][o.n / 3 | 0] : null,
    adim(S, o) {
      const k = S.k, z = S.b.zem; if (o.bas < 0) o.bas = SIRA.indexOf(S.kim); for (const j of o.tas || []) S.n[j].y = S.kim === 'acaba' ? S.n[j].y0 : 6000;
      if (o.son > 0) { o.son += DT; const e = o.x0 - o.x; o.x += arasi(e, -160 * DT, 160 * DT); o.don += arasi(e, -160 * DT, 160 * DT) / o.r; if (k.x > o.x0 - 190) { k.x = o.x0 - 190; k.vx = Math.min(0, k.vx); } if (o.son > 4.4) S.bitti = true; return; }
      if (o.hal === 'ilk') { if (k.x > 280) { o.hal = 'oyna'; olay(S, 'dolas', { s: 'ilk' }); } return; }
      if (o.ara > 0) { o.ara -= DT; if (o.ara <= 0) { o.ara = 0; k.hal = ''; S.sapka = null; S.kim = SIRA[(o.bas + o.n) % 3]; S.renk = 'm'; olay(S, 'dolas', { s: 'degis', kim: S.kim, n: o.n, x: k.x, y: k.y - 60 }); } }
      const v = o.v * HIZLAR[Math.min(5, o.n)]; o.x += v * DT; o.don += v * DT / o.r; if (o.x < o.sol) o.v = 1; if (o.x > o.sag) o.v = -1;
      // dokunan zarar görmez: üstüne düşen zıplar, yandan çarpan geri sıçrar
      const rafta = k.yer && k.y < z - 20, dx = k.x - o.x; if (!rafta && !k.hal && Math.abs(dx) < o.r + 14 && k.y > z - 2 * o.r + 6 && !(o.dok > 0)) { o.dok = .5; k.yer = false; k.des = null; S.mur = 2; if (k.vy > 60 && k.y < z - o.r) { k.vy = -980; k.tut = .5; olay(S, 'dolas', { s: 'hop', x: k.x, y: k.y }); } else { k.vx = (Math.sign(dx) || 1) * 470; k.kay = .3; k.vy = -430; k.tut = .3; olay(S, 'dolas', { s: 'carp', x: k.x, y: k.y - 40 }); } } if (o.dok > 0) o.dok -= DT;
      const h = TUR.dolas.hedef(S, o); if (!h) return; const p = S.sapka; const el = yakin(k.x, h[0], 62) && yakin(k.y - 56, h[1], 76), sp = p && Math.hypot(p.x - h[0], p.y - h[1]) < 62; if (!el && !sp) return;
      if (sp) p.faz = 1; o.dolu.push(h); o.n++; olay(S, 'dolas', { s: 'dola', n: o.n, x: h[0], y: h[1] }); if (o.n >= 6) { o.hal = 'bitti'; o.son = .01; o.ara = 0; olay(S, 'dolas', { s: 'bitti' }); } else o.ara = 1.1;
    },
  };
  // ---- Soru: üç sözden birini seç. m: tabelaların sözleri (dogru: sırası)
  TUR.soru = {
    kur: c => Object.assign(c, { hal: 'sor', s: 0, son: 0, sec: -1, adm: 0, r: c.r || 150, ol: 1, don: 0 }),
    et(S, o) { if (o.hal !== 'sor') return null; let e = null; o.tx.forEach((x, j) => { const d = Math.abs(S.k.x - x); if (d < 96 && (!e || d < e.d)) e = { x, y: S.b.zem, u: 96, v: 60, d, j }; }); return e; },
    yap(S, o) { const e = TUR.soru.et(S, o); o.sec = e.j; o.s = 0; o.hal = e.j === o.dogru ? 'dur' : 'tepki'; if (e.j === o.dogru) o.son = .01; olay(S, 'soru', { s: ['geri', 'nesin', 'canavar'][e.j] }); },
    adim(S, o) {
      const k = S.k; o.s += DT; if (k.x > o.x - o.r - 60) { k.x = o.x - o.r - 60; k.vx = Math.min(0, k.vx); } const ho = o.hal === 'tepki' ? (o.sec === 0 ? .8 : .3) : 1; o.ol += (ho - o.ol) * DT * 4; o.don += DT * (o.hal === 'dur' ? 0 : o.hal === 'tepki' ? 2.4 : .7);
      if (o.hal === 'tepki' && o.s > 3.4) { o.hal = 'sor'; o.sec = -1; olay(S, 'soru', { s: 'yine' }); }
      if (o.son > 0) { o.son += DT; k.vx = 0; const A = [1.6, 5.2, 9, 12.4]; if (o.adm < 4 && o.son > A[o.adm]) { o.adm++; if (o.adm === 4) S.bitti = true; else olay(S, 'soru', { s: 'cevap', n: o.adm }); } }
    },
  };
})(typeof Dunya !== 'undefined' ? Dunya : require('./tur3.js'));
if (typeof module !== 'undefined') module.exports = typeof Dunya !== 'undefined' ? Dunya : require('./tur3.js');
