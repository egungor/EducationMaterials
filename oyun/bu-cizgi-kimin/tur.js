// Sonraki grupların nesneleri. Her tür küçük bir kart: kur (başlangıç), adim (her karede), kat (katı kutu), tek (üstüne basılan çizgi),
// et (yakınındayken yetenek düğmesi onu kullanır), yap (kullanınca), temas (kahraman hareket ettikten sonra), kon (üstüne konunca).
// ok: bilmece çözüldü mü. kapak, ci listesindekilerin hepsi ok olunca açılır.
'use strict';
(D => {
  const { TUR, olay, arasi, yakin, DT } = D, G = 2300;
  // bölümdeki adları sıraya çevirir
  D.bagla = (K, b) => { const y = a => { const i = b.n.findIndex(o => o.ad === a); if (i < 0) throw Error(b.ad + ': ' + a + ' yok'); return i; }; for (const o of b.n) { for (const q of ['ci', 'yol']) if (o[q]) o[q] = o[q].map(y); for (const q of ['l', 'yan', 'bant', 'i', 'alt']) if (o[q]) o[q] = y(o[q]); } b.sus = b.sus || []; b.tek = b.tek || []; b.yardim = b.yardim || []; K.b.push(b); };
  const yumus = (o, h, v = 5) => { o.a = arasi(o.a + (h ? v : -v) * DT, 0, 1); };
  const hepsi = (S, l) => l.every(i => S.n[i].ok);

  // ---- ortak: kapı, konuşan kişi, taşınan şey
  TUR.kapak = { kur: c => { c.p = 0; c.ac = false; }, adim(S, o) { if (!o.ac && hepsi(S, o.ci)) { o.ac = true; olay(S, 'kapak', { x: o.x + o.w / 2, y: o.y + o.h - 60 }); } if (o.ac) o.p = Math.min(1, o.p + DT * 1.4); }, kat(S, o, i, r) { if (o.p < 1) { const h = o.h * (1 - o.p); r.push({ x: o.x, y: o.y, w: o.w, h, t: 'kapak', i }); } } };
  TUR.tanik = { kur: c => { c.no = 0; c.ok = false; }, et: (S, o) => ({ u: 88 }), yap(S, o, i) { olay(S, 'tanik', { i, no: o.no, yeni: !o.ok }); o.no++; o.ok = true; } };
  // yuk: elde taşınan şey. el: düğmeyle alınır, yoksa dokununca. deger: neye uyduğu
  TUR.yuk = {
    kur: c => { c.ex = c.x; c.ey = c.y; c.hal = ''; },
    adim(S, o, i) { if (o.hal === 'don') { o.s += DT; const u = Math.min(1, o.s / .6); o.x = o.bx + (o.ex - o.bx) * u; o.y = o.by + (o.ey - o.by) * u - 120 * Math.sin(Math.PI * u); if (u >= 1) o.hal = ''; } else if (o.hal === '' && o.bant !== undefined) { const b = S.n[o.bant]; o.x += b.v * DT; if (o.x > b.x + b.w - 20) o.x = b.x + 20; if (o.x < b.x + 20) o.x = b.x + b.w - 20; } else if (o.hal === 'el') { o.x += (S.k.x - o.x) * .3; o.y += (S.k.y - 128 - o.y) * .3; } },
    et: (S, o, i) => o.el && !o.hal && !o.gizli ? { u: 74, v: 130 } : null,
    yap(S, o, i) { if (S.yuk >= 0) D.birak(S); al(S, o, i); },
    temas(S, o, i) { if (!o.el && !o.hal && !o.gizli && S.yuk < 0 && yakin(S.k.x, o.x, 56) && Math.abs(S.k.y - 56 - o.y) < 84) al(S, o, i); },
  };
  const al = (S, o, i) => { o.hal = 'el'; S.yuk = i; olay(S, 'aldi', { i, x: o.x, y: o.y }); };
  D.birak = S => { const o = S.n[S.yuk]; S.yuk = -1; if (o) Object.assign(o, { hal: 'don', s: 0, bx: o.x, by: o.y }); };
  // mandal: doğru yükü isteyen yer
  TUR.mandal = { kur: c => { c.ok = false; }, et: (S, o) => !o.ok && S.yuk >= 0 ? { u: 86, v: 140 } : null, yap(S, o, i) { const y = S.n[S.yuk]; if (y.deger === o.deger) { o.ok = true; y.hal = 'asili'; y.x = o.x + 22; y.y = o.y - (o.boy ?? 96); S.yuk = -1; olay(S, 'eslesti', { i, x: o.x, y: o.y - 90 }); } else { olay(S, 'uymadi', { i, v: y.deger, x: o.x, y: o.y }); D.birak(S); } } };

  // ---- Şehir: ateş böceği, lamba, ışıkta beliren basamak, pencere, zil, çamaşır ipi, zikzak merdiven
  TUR.bocek = { kur: c => { c.hal = 'bos'; }, adim(S, o) { const k = S.k; let h = null; if (o.hal === 'izle') h = [k.x - 46 * k.yon, k.y - 150 + 9 * Math.sin(S.t * 4)]; else if (o.hal === 'lamba') h = [S.n[o.la].x, S.n[o.la].y - 236]; if (h) { o.x += (h[0] - o.x) * .12; o.y += (h[1] - o.y) * .12; } }, temas(S, o, i) { if (o.hal === 'bos' && S.boc < 0 && Math.hypot(S.k.x - o.x, S.k.y - 60 - o.y) < 96) { o.hal = 'izle'; S.boc = i; olay(S, 'bocek', { x: o.x, y: o.y }); } } };
  TUR.lamba = { kur(c, b) { c.yan = c.yan ?? -1; c.ok = c.yan >= 0; }, adim(S, o, i) { if (o.yan >= 0 && S.n[o.yan].hal === 'bos') { S.n[o.yan].hal = 'lamba'; S.n[o.yan].la = i; } }, et: (S, o) => S.boc >= 0 !== o.yan >= 0 ? { u: 76 } : null, yap(S, o, i) { if (o.yan < 0) { o.yan = S.boc; const q = S.n[S.boc]; q.hal = 'lamba'; q.la = i; S.boc = -1; o.ok = true; } else { S.boc = o.yan; S.n[o.yan].hal = 'izle'; o.yan = -1; o.ok = false; } olay(S, 'lamba', { x: o.x, y: o.y - 230, var: o.ok }); } };
  TUR.isikraf = { kur: c => { c.a = 0; c.w = c.w || 150; }, adim(S, o) { yumus(o, S.n[o.l].ok, 3); }, tek(S, o, i, r) { if (o.a > .4) r.push({ a: o.x, ya: o.y, b: o.x + o.w, yb: o.y, t: 'n', i, o }); } };
  TUR.pencere = { kur: c => { c.a = c.ac ? 1 : 0; c.w = c.w || 130; }, adim(S, o) { yumus(o, o.ac, 6); }, tek(S, o, i, r) { if (o.a > .4) r.push({ a: o.x - o.w / 2, ya: o.y, b: o.x + o.w / 2, yb: o.y, t: 'n', i, o }); } };
  TUR.zil = { et: () => ({ u: 72 }), yap(S, o, i) { for (const j of o.ci) S.n[j].ac = !S.n[j].ac; o.s = S.t; olay(S, 'zil', { i, x: o.x, y: o.y }); } };
  TUR.camasir = { kur: c => { c.s = 9; }, adim(S, o) { o.s += DT; }, tek(S, o, i, r) { r.push({ a: o.x, ya: o.y, b: o.x + o.w, yb: o.y, t: 'camasir', i, o }); }, kon(S, o) { const k = S.k; k.vy = -Math.sqrt(2 * G * (o.H || 330)); k.yer = false; k.des = null; k.tut = 1.2; S.mur = 2; o.s = 0; o.px = k.x; olay(S, 'camasir', { x: k.x, y: o.y }); return true; } };
  const izli = (g, u = 80) => ({ kur: c => { c.ac = false; c.s = 9; }, adim(S, o) { o.s += DT; }, et: (S, o) => o.ac ? null : { u }, yap(S, o, i) { if (!S.guc[g]) { olay(S, 'gucyok', { x: o.x, y: o.y, g }); return; } o.ac = true; o.s = 0; olay(S, 'izac', { i, g, x: o.x, y: o.y }); } });
  TUR.zik = izli('zikzak');

  TUR.ay = { kur: c => { c.a = 0; }, adim(S, o) { yumus(o, hepsi(S, o.ci) && S.k.x > 4700, .5); } };

  // ---- Koca Gölge: fener kirpiden uzaklaştıkça duvardaki gölge küçülür
  TUR.golge = {
    kur: c => { Object.assign(c, { faz: 0, r: 1, tut: false, hal: 'ilk', s: 0, top: [], at: 2.5, son: 0, bas: c.fx }); },
    et: (S, o) => o.hal === 'oyna' && !o.tut ? { x: o.fx, u: 74 } : null,
    yap(S, o) { o.tut = true; olay(S, 'golge', { s: 'tut' }); },
    adim(S, o) {
      const k = S.k; o.s += DT; const hr = o.hal === 'bitti' ? .12 : 1 - .24 * o.faz - .2 * arasi((o.bas - o.fx) / 260, 0, 1); o.r += (hr - o.r) * DT * 2.4;
      if (o.son > 0) { o.son += DT; if (k.x > o.x - 70) { k.x = o.x - 70; k.vx = 0; k.yon = 1; } if (o.son > 6) S.bitti = true; return; }
      if (o.hal === 'ilk') { if (k.x > 330) { o.hal = 'oyna'; olay(S, 'golge', { s: 'ilk' }); } return; }
      if (o.hal === 'bitti') { if (k.x > o.x - 90) { o.son = .01; olay(S, 'golge', { s: 'saril' }); } return; }
      if (o.tut) {
        S.yavas = 120; const h = k.x + 66; if (h < o.fx) o.fx = Math.max(h, o.fx - 140 * DT); if (h > o.fx + 8 && k.vx > 0) { k.vx = 0; k.x = o.fx - 58; }
        if (o.fx <= o.hedef[o.faz] + 4) { o.faz++; o.tut = false; o.bas = o.fx; o.at = 1.3; o.top = []; if (o.faz >= 3) { o.hal = 'bitti'; olay(S, 'golge', { s: 'gorundu' }); } else olay(S, 'golge', { s: 'kucul', faz: o.faz }); return; }
      }
      if (o.faz > 0) { o.at -= DT; if (o.at <= 0) { o.at = o.faz === 1 ? 3.4 : 2.9; o.top.push({ x: o.x - 60, v: o.faz === 1 ? 300 : 350 }); olay(S, 'golge', { s: 'at' }); } }
      for (const t of o.top) { t.x -= t.v * DT; if (!t.in && !k.hal && Math.abs(t.x - k.x) < 46 && k.y > S.b.zem - 46) { t.in = true; k.hal = 'kum'; k.s = .7; k.vx = 0; o.tut = false; olay(S, 'golge', { s: 'urperdi' }); } } o.top = o.top.filter(t => t.x > 60);
    },
  };
  // ---- Noktalı Çizgi: kâğıt duvar yırtılır
  TUR.kagit = { kur: c => { c.ac = false; c.s = 9; }, adim(S, o) { o.s += DT; }, kat(S, o, i, r) { if (!o.ac) r.push({ x: o.x, y: o.y, w: o.w, h: o.h, t: 'kagit', i }); }, et: (S, o) => o.ac ? null : o.w > o.h ? { x: o.x + o.w / 2, u: o.w / 2, y: o.y, v: 12 } : { x: o.x + o.w / 2, y: o.y + o.h, u: 100, v: 60 }, yap(S, o, i) { if (!S.guc.noktali) { olay(S, 'gucyok', { x: o.x, y: o.y, g: 'noktali' }); return; } o.ac = true; o.s = 0; olay(S, 'yirt', { i, x: o.x + o.w / 2, y: o.y + o.h / 2 }); } };
})(typeof Dunya !== 'undefined' ? Dunya : require('./dunya.js'));
if (typeof module !== 'undefined') module.exports = typeof Dunya !== 'undefined' ? Dunya : require('./dunya.js');
