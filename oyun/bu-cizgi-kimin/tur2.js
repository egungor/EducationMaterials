// 4. grubun (Kayıp Eşya Bürosu) nesneleri. Kartların nasıl okunacağı tur.js'in başında yazar.
'use strict';
(D => {
  const { TUR, olay, arasi, yakin, DT } = D;
  // ---- sıra numarası: seri, ci'deki taşlara sırayla basılınca çözülür. Yanlış taş baştan başlatır.
  TUR.seri = { kur: c => { c.no = 0; c.ok = false; } };
  TUR.sayitas = { kur: c => { c.w = c.w || 112; c.u = c.yan = false; }, tek(S, o, i, r) { r.push({ a: o.x - o.w / 2, ya: o.y, b: o.x + o.w / 2, yb: o.y, t: 'n', i, o }); },
    temas(S, o, i) { const u = !!(S.k.yer && S.k.des && S.k.des.o === o), s = S.n[o.l]; if (u && !o.u && !s.ok && !o.yan) { if (s.ci[s.no] === i) { o.yan = true; s.no++; if (s.no >= s.ci.length) s.ok = true; olay(S, 'sayi', { i, x: o.x, y: o.y, var: true, son: s.ok }); } else { const n = s.no; s.no = 0; for (const q of S.n) if (q.t === 'sayitas' && q.l === o.l) q.yan = false; olay(S, 'sayi', { i, x: o.x, y: o.y, var: false, n }); } } o.u = u; } };
  // ---- taşıma bandı: üstündekini v hızıyla götürür. kol: bantları ters çevirir. gise: doğru şekli isteyen kutu.
  TUR.bant = { kur: c => { c.my = 0; c.dv = c.v; }, adim(S, o) { o.mx = o.v * DT; }, tek(S, o, i, r) { r.push({ a: o.x, ya: o.y, b: o.x + o.w, yb: o.y, t: 'n', i, o }); }, kum(S, o, k) { if (k === 'dur') o.v = o.v ? 0 : o.dv; if (k === 'geri') o.v = -o.dv; } };
  TUR.kol = { kur: c => { c.a = false; c.s = 9; }, adim(S, o) { o.s += DT; }, et: () => ({ u: 72 }), yap(S, o) { for (const j of o.ci) { S.n[j].v *= -1; S.n[j].dv *= -1; } o.a = !o.a; o.s = 0; olay(S, 'kol', { x: o.x, y: o.y }); } };
  TUR.gise = { kur: c => { c.ok = false; c.s = 9; }, adim(S, o) { o.s += DT; }, et: (S, o) => !o.ok && S.yuk >= 0 ? { u: 82, v: 140 } : null, yap(S, o, i) { const y = S.n[S.yuk]; o.s = 0; if (y.deger === o.deger) { o.ok = true; y.hal = 'bitti'; S.yuk = -1; olay(S, 'eslesti', { i, x: o.x, y: o.y - 90 }); } else { olay(S, 'uymadi', { i, v: y.deger, x: o.x, y: o.y }); D.birak(S); } } };
  // ---- kumanda düğmeleri: geri, dur, ileri. ci'deki her nesne kum() ile ne yapacağını bilir.
  TUR.tus = { kur: c => { c.s = 9; }, adim(S, o) { o.s += DT; }, et: () => ({ u: 58 }), yap(S, o) { o.s = 0; for (const j of o.ci) { const n = S.n[j]; TUR[n.t].kum(S, n, o.k); } olay(S, 'kum', { k: o.k, x: o.x, y: o.y }); } };
  // inip çıkan sahanlık: dur basılınca olduğu yerde kalır, yine basılınca yürür
  TUR.asansor = { kur: c => { c.w = c.w || 160; c.f = c.f || 0; c.dur = false; c.y = yuk(c); c.mx = c.my = 0; }, adim(S, o) { const y = o.y; if (!o.dur) o.f += DT / o.per; o.y = yuk(o); o.my = o.y - y; }, tek(S, o, i, r) { r.push({ a: o.x, ya: o.y, b: o.x + o.w, yb: o.y, t: 'n', i, o }); }, kum(S, o, k) { if (k === 'dur') o.dur = !o.dur; } };
  const yuk = o => o.y0 + (o.y1 - o.y0) * (.5 - .5 * Math.cos(o.f * 2 * Math.PI));
  // yıkılan köprü: geri sarınca kurulur, biraz durur, yine yıkılır. dur basılıysa film durur.
  TUR.koprup = { kur: c => { c.hal = 'ayak'; c.a = 1; c.s = 0; c.dur = false; c.ilk = true; },
    adim(S, o) { if (o.ilk) { if (S.k.x > o.x - 330) { o.ilk = false; o.hal = 'yik'; olay(S, 'koprup', { x: o.x + o.w / 2, y: o.y, s: 'yikildi' }); } return; } if (o.dur) return; if (o.hal === 'kur') { o.a = Math.min(1, o.a + DT / 1.8); if (o.a >= 1) { o.hal = 'ayak'; o.s = 0; olay(S, 'koprup', { x: o.x + o.w / 2, y: o.y, s: 'kuruldu' }); } } else if (o.hal === 'ayak') { o.s += DT; if (o.s > 3.2) { o.hal = 'yik'; olay(S, 'koprup', { x: o.x + o.w / 2, y: o.y, s: 'yikildi' }); } } else if (o.hal === 'yik') { o.a = Math.max(0, o.a - DT / .9); if (o.a <= 0) o.hal = 'yikik'; } },
    tek(S, o, i, r) { if (o.a > .92) r.push({ a: o.x, ya: o.y, b: o.x + o.w, yb: o.y, t: 'tek', i }); }, kum(S, o, k) { if (o.ilk) return; if (k === 'geri') { if (o.a < 1) o.hal = 'kur'; o.s = 0; o.dur = false; } if (k === 'dur') o.dur = !o.dur; } };
  // fidan: ileri sarınca günler geçer, büyür ve üstündekini yukarı taşır; yine basınca küçülür
  TUR.fidan = { kur: c => { c.a = 0; c.h = 0; c.y2 = c.y - 40; c.mx = c.my = 0; }, adim(S, o) { const y = o.y2; o.a = arasi(o.a + (o.h ? 1 : -1) * DT / (o.sn || 3), 0, 1); o.y2 = o.y - 40 + (o.ust - o.y + 40) * o.a * o.a * (3 - 2 * o.a); o.my = o.y2 - y; }, tek(S, o, i, r) { r.push({ a: o.x - 74, ya: o.y2, b: o.x + 74, yb: o.y2, t: 'n', i, o }); }, kum(S, o, k) { if (k === 'ileri') o.h = o.h ? 0 : 1; if (k === 'geri') o.h = 0; } };
  // ---- boya: fırçaya en çok iki renk girer, üçüncüsü çamur olur. m mavi, s sarı, k kırmızı (harfler sıralı: 'ms' yeşil)
  TUR.boyakap = { kur: c => { c.s = 9; }, adim(S, o) { o.s += DT; }, et: () => ({ u: 66 }), yap(S, o) { o.s = 0; const b = S.boya; S.boya = b.includes(o.r) ? b : b.length >= 2 || b === 'x' ? 'x' : [...b + o.r].sort().join(''); olay(S, 'boya', { x: o.x, y: o.y, r: S.boya, ayni: b === S.boya && b !== 'x' }); } };
  TUR.yikama = { kur: c => { c.s = 9; }, adim(S, o) { o.s += DT; }, et: S => S.boya ? { u: 66 } : null, yap(S, o) { o.s = 0; S.boya = ''; olay(S, 'yikandi', { x: o.x, y: o.y }); } };
  TUR.boyakapi = { kur: c => { c.ok = false; c.p = 0; }, adim(S, o) { if (o.ok) o.p = Math.min(1, o.p + DT * 1.3); }, kat: (S, o, i, r) => TUR.kapak.kat(S, o, i, r), et: (S, o) => o.ok ? null : { x: o.x + o.w / 2, y: o.y + o.h, u: 118 }, yap(S, o, i) { if (S.boya === o.r) { o.ok = true; olay(S, 'boyandi', { i, x: o.x + o.w / 2, y: o.y + o.h - 80, r: o.r }); S.boya = ''; } else olay(S, 'renkyanlis', { i, r: S.boya, ister: o.r }); } };
  TUR.firca = {};

  // ---- Evrak: istediği formu gişeden getir. Her form başka bir form ister, sonunda sıra fişi ortaya çıkar.
  // form: gişelerdeki sayılar; iste: sırayla istedikleri (gişe sırası); 3 = sıra fişi
  TUR.evrak = {
    kur: c => { Object.assign(c, { faz: 0, el: -1, hal: 'ilk', s: 0, at: 4, top: [], son: 0, r: .86 }); },
    et(S, o) { if (o.hal !== 'oyna') return null; const k = S.k; if (o.el >= 0 && yakin(k.x, o.x - 210, 120)) return { x: o.x - 210, u: 120 }; let e = null; o.gx.forEach((x, j) => { if (o.el !== j && (j < 3 || o.faz >= 3) && yakin(k.x, x, 66) && (!e || Math.abs(k.x - x) < Math.abs(k.x - e.x))) e = { x, u: 66, j }; }); return e; },
    yap(S, o) {
      const e = TUR.evrak.et(S, o); if (e.j !== undefined) { o.el = e.j; olay(S, 'evrak', { s: e.j === 3 ? 'fis' : 'al', j: e.j, x: e.x }); return; }
      if (o.el === (o.faz >= 3 ? 3 : o.iste[o.faz])) { o.el = -1; o.faz++; if (o.faz > 3) { o.hal = 'bitti'; o.son = .01; o.top = []; olay(S, 'evrak', { s: 'sira' }); } else { o.at = 2.6; olay(S, 'evrak', { s: 'iste', faz: o.faz }); } } else { olay(S, 'evrak', { s: 'yanlis', j: o.el, faz: o.faz }); o.el = -1; }
    },
    adim(S, o) {
      const k = S.k; o.s += DT; const hr = o.hal === 'bitti' ? .5 : .86 + .1 * o.faz; o.r += (hr - o.r) * DT * 1.8; if (k.x > o.x - 190 && !o.son) { k.x = o.x - 190; k.vx = Math.min(0, k.vx); }
      if (o.son > 0) { o.son += DT; if (o.son > 7) S.bitti = true; return; }
      if (o.hal === 'ilk') { if (k.x > 300) { o.hal = 'oyna'; olay(S, 'evrak', { s: 'ilk' }); } return; }
      if (o.faz > 0) { o.at -= DT; if (o.at <= 0) { o.at = [0, 3.4, 2.9, 2.6][o.faz]; o.top.push({ x: arasi(k.x + k.vx * .45, 120, o.x - 230), s: 0, in: false }); olay(S, 'evrak', { s: 'at' }); } }
      for (const t of o.top) { t.s += DT; if (t.s >= 1.15 && !t.in) { t.in = true; olay(S, 'evrak', { s: 'dustu', x: t.x }); if (yakin(k.x, t.x, 60) && k.y > S.b.zem - 100 && !k.hal) { k.hal = 'kum'; k.s = .8; k.vx = 0; olay(S, 'evrak', { s: 'damgalandi' }); } } } o.top = o.top.filter(t => t.s < 2.1);
    },
  };
})(typeof Dunya !== 'undefined' ? Dunya : require('./tur.js'));
if (typeof module !== 'undefined') module.exports = typeof Dunya !== 'undefined' ? Dunya : require('./tur.js');
