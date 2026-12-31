// Oyunun resmi: kuralların durumunu (S) okur, tuvale çizer. Oyunun gidişini değiştirmez.
'use strict';
const Ciz = (() => {
  const KREM = '#f7f4ec', KOYU = '#231e26', VH = 660, R = {}, desen = {};
  const RES = ('cancan-govde cancan-bacak0 cancan-bacak1 acaba-govde acaba-bacak0 acaba-bacak1 amca-govde amca-bas amca-sapka sa-cay sa-terlik sa-ordek sa-saat sa-kus demet kuyruk kus0 kus1 kus3 gunes gunes-b yildiz corap kumanda ucurtma muz top papyon silgi cicekbas cicekuyur kirpi bulut ' +
    's-mantar s-muz s-makarna s-maymun s-mozart s-mehtap s-mucize s-mukemmel s-manti s-mahvolduk-a s-midye-a kova raptiye vana sal halka kapi mantar muzkabuk makarna mnok direk duvar tas-m tas-t isin raf kaya kale kule dalga kumtopu bayrak cukur kazyeri duzcizgi ' +
    'midye sapka fener catal anahtar kitap gozluk semsiye d-kum d-kumust f-gok f-pembe f-deniz f-deniz2 f-su pusula simit ' +
    'd-toprak d-cim d-tahta f-hasir c-gok c-gri c-tepe c-tepe2 c-tepe3 tabela lale-k lale-y kovan ariyan tren durak diken tas kutu cali kivrikcizgi yaprak fas fasyap bulutg damla kordon masa koltuk avize tablo pencere kapi-c kurbaga ' +
    'gunluk dugme maske bal ehliyet tarak bilet valiz duduk toka yoyo madalya kasik yumak mendil s-tac s-cicek s-ari s-kurbaga s-salyangoz s-bulut s-saksi').split(' ');
  // kahraman çizimleri: çerçeve boyu 300; bacakların döndüğü noktalar; başın yeri (şapka için)
  const KH = {
    cancan: { w: 140, h: 300, o: .47, piv: [[60, 260], [80, 260]], bas: [72, 72, 110] },
    acaba: { w: 176, h: 300, o: .455, piv: [[64, 241], [93, 241]], bas: [92, 46, 122] },
    amca: { w: 185, h: 280, o: .455, bas: [104, 40, 84] },
  };
  // şapka: [baş genişliğine oranı, tabanının alından uzaklığı (oran)]
  const SAPKA = { mantar: [1.3, .1], muz: [1.12, .45], makarna: [1.22, .72], maymun: [1.2, .75], mozart: [1.35, .6], mehtap: [1.3, .06], mucize: [1.2, .02], mukemmel: [1.1, .04], manti: [1.2, .1], 'midye-a': [1.2, .06], 'mahvolduk-a': [1.35, .22], tac: [1.02, .06], cicek: [1.25, .12], ari: [1.2, .2], kurbaga: [1.25, .2], salyangoz: [1.05, .12], bulut: [1.35, .1], saksi: [1.0, .06] };
  const TEMA = { cayir: ['d-toprak', 'd-cim'], gri: ['d-toprak', 'd-cim'], sapka: ['d-tahta', ''] };
  const TUR = {}, ARKA = {}, EK = [];                 // resim.js: sonraki grupların nesneleri, arka planları ve resim adları
  const arkadan = kok => Promise.all(EK.filter(a => !R[a]).map(a => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { R[a] = i; r(); }; i.src = kok + a + '.webp'; })));
  const yukle = (kok, ilerle) => { let n = 0; return Promise.all(RES.map(a => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { R[a] = i; ilerle && ilerle(++n / RES.length); r(); }; i.src = kok + a + '.webp'; }))); };
  const koy = (c, a, x, y, h, aci = 0, sx = 1, sy = 1) => { const i = R[a]; if (!i || !i.width) return; const w = i.width * h / i.height; c.save(); c.translate(x, y); if (aci) c.rotate(aci); c.scale(sx, sy); c.drawImage(i, -w / 2, -h, w, h); c.restore(); };
  const orta = (c, a, x, y, h, aci = 0, s = 1) => { const i = R[a]; if (!i || !i.width) return; const w = i.width * h / i.height; c.save(); c.translate(x, y); if (aci) c.rotate(aci); c.scale(s, s); c.drawImage(i, -w / 2, -h / 2, w, h); c.restore(); };
  const rast = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) - .5; };
  function des(c, a) { if (!desen[a] && R[a]) { desen[a] = c.createPattern(R[a], 'repeat'); } return desen[a] || '#eab932'; }

  // ---- arazi yolları (bölüm başında bir kez)
  function kutuYol(q, s) { const p = new Path2D(), [x, y, w, h] = q, a = 46; const n = (v, i) => v + rast(s + i) * 3; p.moveTo(x + 10, y);
    for (let i = a; i < w - 10; i += a) p.lineTo(x + i, n(y, i)); p.quadraticCurveTo(x + w, y, x + w, y + 12); for (let i = a; i < h - 10; i += a) p.lineTo(n(x + w, i + 7), y + i); p.lineTo(x + w - 4, y + h); p.lineTo(x + 4, y + h); for (let i = h - a; i > 12; i -= a) p.lineTo(n(x, i + 3), y + i); p.quadraticCurveTo(x, y, x + 10, y); p.closePath(); return p; }
  function ustYol(q, s) { const p = new Path2D(), [x, y, w] = q; p.moveTo(x - 1, y - 5); for (let i = 34; i < w; i += 34) p.lineTo(x + i, y - 6 + rast(s + i) * 4); p.lineTo(x + w + 1, y - 5); const m = Math.max(2, Math.round(w / 22)); for (let i = m; i >= 0; i--) p.lineTo(x + w * i / m, y + (i % 2 ? 22 : 9) + rast(s + i * 3) * 5); p.closePath(); return p; }
  function hazirla(b) { b.yol = b.yer.filter((q, i) => !(b.boss && !b.tema && i) && !q[4]).map((q, i) => [kutuYol(q, i * 31), ustYol(q, i * 17), q]); b.ek = []; for (const [, , q] of b.yol) for (const [, , p] of b.yol) if (Math.abs(q[0] + q[2] - p[0]) < 3) { const y = Math.max(q[1], p[1]) + 14, h = Math.min(q[1] + q[3], p[1] + p[3]) - y; if (h > 0) b.ek.push([p[0] - 8, y, 16, h]); } }

  function arazi(c, b, V) {
    c.lineJoin = 'round'; const yol = b.yol.filter(p => p[2][0] < V.x + V.w + 40 && p[2][0] + p[2][2] > V.x - 40);
    for (const [w, r] of [[24, KREM], [12, KOYU]]) { c.lineWidth = w; c.strokeStyle = r; for (const p of yol) c.stroke(p[0]); }
    if (b.oncesi) b.oncesi(c, V); const D = TEMA[b.tema] || ['d-kum', 'd-kumust']; c.fillStyle = des(c, D[0]); for (const p of yol) c.fill(p[0]); for (const q of b.ek) c.fillRect(...q); // yan yana duran iki parçanın arasındaki dikiş
    if (D[1]) { c.lineWidth = 9; c.strokeStyle = KOYU; for (const p of yol) c.stroke(p[1]); c.fillStyle = des(c, D[1]); for (const p of yol) c.fill(p[1]); }
    for (const q of b.yer) if (q[4]) dik(c, q[4], q[0] + q[2] / 2, b.yuz ? q[1] - 4 : q[1] + q[3] + 4, (q[3] + 8) * 1.06, b.yuz);
    for (const q of b.tek) if (!b.boss || b.tema) { const i = R.raf; if (i) c.drawImage(i, q[0] - 9, q[1] - 9, q[2] + 18, 46); }
  }
  function serit(c, a, x0, W, y, h) { const i = R[a]; if (!i || !i.width) return; const w = i.width * h / i.height; let x = -(((x0 % w) + w) % w); for (; x < W; x += w - .5) c.drawImage(i, x, y, w, h); }
  // b.yuz: şapkanın içi ters dönmüşse duran eşyalar tavandan sarkar
  const dik = (c, a, x, y, h, ters) => koy(c, a, x, y, h, 0, 1, ters ? -1 : 1);
  function arka(c, V, S) {
    const W = V.w, k = V.x, y = V.y, T = S.b.tema; if (ARKA[T]) { ARKA[T](c, V, S); return; } if (T === 'sapka') {
      const g = R['f-hasir']; if (g && g.width) { c.save(); c.translate(0, -y * .5); serit(c, 'f-hasir', k * .5, W, 0, 740); c.restore(); } c.save(); c.translate(-k, -y); for (const q of S.b.sus) if (q.x > k - 300 && q.x < k + W + 300) { c.save(); c.translate(q.x, q.y); if (S.ters) c.scale(1, -1); orta(c, q.r, 0, 0, q.h); c.restore(); } c.restore(); return; }
    if (T) { const g = T === 'gri' ? R['c-gri'] : R['c-gok'], u = (V.taban - VH - y) * .22; if (g) c.drawImage(g, 0, 0, W, VH); for (let i = 0; i < 6; i++) { const w = W + 400, x = ((i * 470 + 120 - k * (.1 + i * .012) + S.t * (4 + i)) % w + w) % w - 200; orta(c, 'bulut', x, 70 + (i * 97) % 210 + u * .5, 50 + (i * 19) % 40); }
      serit(c, 'c-tepe', k * .1, W, 270 + u * .7, 400); serit(c, 'c-tepe2', k * .2, W, 370 + u, 400); serit(c, 'c-tepe3', k * .34, W, 470 + u * 1.2, 360); return; }
    if (R['f-gok']) c.drawImage(R['f-gok'], 0, 0, W, VH);
    const u = (V.taban - VH - y) * .25; // yukarı çıktıkça ufuk aşağı iner
    serit(c, 'f-pembe', k * .08, W, 190 + u * .6, 420); if (!S.n.some(o => o.t === 'gunes')) for (const s of S.b.sus) if (s[0] === 'gunes') orta(c, 'gunes', s[1] - k, 300 + u, 300);
    for (let i = 0; i < 5; i++) { const w = W + 400, x = ((i * 530 + 160 - k * (.1 + i * .012) + S.t * (4 + i)) % w + w) % w - 200; orta(c, 'bulut', x, 60 + (i * 83) % 190 + u * .5, 46 + (i * 17) % 34); }
    serit(c, 'f-deniz', k * .16, W, 330 + u, 420); serit(c, 'f-deniz2', k * .28 + Math.sin(S.t * .5) * 12, W, 440 + u * 1.2, 360);
  }
  function su(c, V, o, t) {
    const x0 = Math.max(o.x, V.x - 20), x1 = Math.min(o.x + o.w, V.x + V.w + 20); if (x1 <= x0) return; c.save(); c.beginPath(); c.rect(x0, o.y - 40, x1 - x0, 1400); c.clip();
    c.translate(x0, 0); serit(c, 'f-su', x0 + Math.sin(t * .8) * 16, x1 - x0, o.y - 20 + Math.sin(t * 1.7) * 3, 225); c.fillStyle = '#2f8fd4'; c.fillRect(0, o.y + 200, x1 - x0, 1200); c.restore();
  }

  // ---- kahraman
  function kahraman(c, kim, x, y, H, o = {}) {        // o: { yon, faz, yer, egik, bas (ezilme), sapka, t, ters }
    const q = KH[kim], s = q.o * H / 140; c.save(); c.translate(x, y); if (o.ters) { c.translate(0, -62 * H / 140); c.rotate(Math.PI + (o.aci || 0)); c.translate(0, 62 * H / 140); }
    c.scale((o.yon || 1) * (1 + (o.bas || 0)), 1 - (o.bas || 0)); c.rotate(o.egik || 0);
    const t = o.t || 0, ciz = (a, dx = 0, dy = 0) => { const i = R[a]; if (i && i.width) c.drawImage(i, -q.w * s / 2 + dx, -q.h * s + dy, q.w * s, q.h * s); };
    if (kim === 'amca') {
      const b = Math.sin(t * 3) * 3 - 7; c.translate(0, b); const d = R.demet; if (d) { c.save(); c.translate(q.w * s * .37, -q.h * s * .8); c.rotate(.12 + Math.sin(t * 2.2) * .07 + (o.suz ? Math.sin(t * 14) * .05 : 0)); const h = 86 * H / 140; c.drawImage(d, -h * .47, -h, h * .94, h); c.restore(); } ciz(o.bos ? 'amca-bas' : 'amca-govde'); if (o.bos && !o.sapka && o.alt) { const i = R[o.alt], h = 50 * H / 140; if (i && i.width) c.drawImage(i, -q.w * s / 2 + 103 * s - h * i.width / i.height / 2, -q.h * s + 58 * s - h, h * i.width / i.height, h); }
    } else {
      const f = o.faz || 0, g = o.yer === false ? .5 : o.kos ? .62 : 0; const kuyruk = () => { const k = R.kuyruk; if (k) { c.save(); c.translate(-9 * s / .455, -42 * s / .455); c.rotate(-.12 + Math.sin(t * 3.2) * .14 + (o.vur || 0) * 2.5); const h = (62 + (o.vur || 0) * 34) * H / 140; c.drawImage(k, -h * .93, -h * .96, h * .96, h); c.restore(); } };
      if (kim === 'acaba' && !o.ters && !o.vur) kuyruk();
      const zip = o.kos && o.yer !== false ? -Math.abs(Math.sin(f)) * 5 : 0; c.translate(0, zip);
      for (let i = 0; i < 2; i++) { const p = q.piv[i], a = o.yer === false ? (i ? -.42 : .38) : Math.sin(f + i * Math.PI) * g, px = -q.w * s / 2 + p[0] * s, py = -q.h * s + p[1] * s; c.save(); c.translate(px, py); c.rotate(a); c.translate(-px, -py); ciz(kim + '-bacak' + i); c.restore(); }
      ciz(kim + '-govde'); if (kim === 'acaba' && !o.ters && o.vur) kuyruk();
    }
    if (o.sapka) { const a = o.sapka, v = SAPKA[a], i = R['s-' + a]; if (v && i) { const w = q.bas[2] * v[0] * s, h = w * i.height / i.width; c.drawImage(i, -q.w * s / 2 + q.bas[0] * s - w / 2, -q.h * s + q.bas[1] * s - h + q.bas[2] * v[1] * s, w, h); } }
    c.restore();
  }

  // ---- yazılı balonlar
  function sar(c, t, g) { const o = []; for (const s of t.split('\n')) { let l = ''; for (const k of s.split(' ')) { const y = l ? l + ' ' + k : k; if (l && c.measureText(y).width > g) { o.push(l); l = k; } else l = y; } o.push(l); } return o; }
  function yuvar(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function balon(c, t, x, y, uc, V, boy = 25) {
    c.font = `600 ${boy}px Mali, sans-serif`; const L = sar(c, t, 330), w = Math.max(...L.map(s => c.measureText(s).width)) + 40, h = L.length * boy * 1.24 + 26; x = Math.max(w / 2 + 12, Math.min(V.w - w / 2 - 12, x)); y = Math.max(h + 12, y); const ux = Math.max(x - w / 2 + 34, Math.min(x + w / 2 - 34, uc[0]));
    c.lineJoin = 'round'; for (const [k, r] of [[12, KREM], [6, KOYU]]) { c.lineWidth = k; c.strokeStyle = r; yuvar(c, x - w / 2, y - h, w, h, 22); c.stroke(); if (uc.yok) continue; c.beginPath(); c.moveTo(ux - 13, y - 4); c.lineTo(uc[0], uc[1]); c.lineTo(ux + 13, y - 4); c.stroke(); }
    c.fillStyle = uc.yok ? '#fff3cf' : '#fffdf6'; yuvar(c, x - w / 2, y - h, w, h, 22); c.fill(); if (!uc.yok) { c.beginPath(); c.moveTo(ux - 13, y - 5); c.lineTo(uc[0], uc[1]); c.lineTo(ux + 13, y - 5); c.closePath(); c.fill(); }
    c.fillStyle = KOYU; c.textAlign = 'center'; c.textBaseline = 'middle'; L.forEach((s, i) => c.fillText(s, x, y - h + 14 + boy * 1.24 * (i + .5)));
  }
  // düğme resmi: parmak, klavye tuşu ya da oyun kolunun dört düğmesi
  function tus(c, x, y, tur, kim, s = 1, hangi = 'yetenek') {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineWidth = 5; c.strokeStyle = KOYU;
    if (tur === 'kol') { for (const [dx, dy, a] of [[0, 15, 'zipla'], [15, 0, 'yetenek'], [-15, 0, ''], [0, -15, '']]) { c.beginPath(); c.arc(dx, dy, a === hangi ? 11 : 7, 0, 7); c.fillStyle = a === hangi ? (hangi === 'zipla' ? '#66bc42' : '#ff6a4c') : '#d8d4c8'; c.lineWidth = a === hangi ? 5 : 3; c.stroke(); c.fill(); } }
    else { const w = tur === 'klavye' ? 44 : 50; if (tur === 'klavye') yuvar(c, -22, -22, w, 44, 10); else { c.beginPath(); c.arc(0, 0, 25, 0, 7); } c.fillStyle = { cancan: '#4aa8e8', amca: '#f5bd22', acaba: '#ff8a3c' }[kim]; c.stroke(); c.fill();
      if (tur === 'klavye') { c.fillStyle = '#fff'; c.font = '700 27px Mali, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('E', 0, 2); } else { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-5, 11); c.lineTo(-5, -9); c.arc(-1, -9, 4, Math.PI, 0); c.lineTo(3, 0); c.lineTo(11, 3); c.lineTo(9, 13); c.closePath(); c.fill(); } }
    c.restore();
  }
  const cizgi = (c, p, w, r, d) => { c.beginPath(); c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]); c.lineWidth = w; c.strokeStyle = r; c.setLineDash(d || []); c.stroke(); c.setLineDash([]); };
  const boyali = (c, p, w, r) => { c.lineCap = 'round'; c.lineJoin = 'round'; cizgi(c, p, w + 18, KREM); cizgi(c, p, w + 9, KOYU); cizgi(c, p, w, r); cizgi(c, p.map(q => [q[0], q[1] - w * .22]), w * .18, 'rgba(255,255,255,.5)'); c.lineCap = 'butt'; };
  const cbol = o => o.hedef.length > 1 ? o.hedef[(o.i + 1) % o.hedef.length] : o.hedef[0];

  function nesne(c, o, i, S, G) {
    const t = S.t, V = G.V; const uz = o.kx || o.genis ? 0 : Math.abs((o.x || 0) - V.x - V.w / 2); if (uz > V.w && !['rap', 'sal', 'ariyol', 'diken', 'bulut'].includes(o.t)) return;
    switch (o.t) {
      case 'kova': if (!(o.yok > 0)) koy(c, o.gor || 'kova', o.x, o.y + (o.gor ? 7 : 9), o.gor ? 102 : 104, (o.vx || 0) * .0004); break;
      case 'vana': orta(c, 'vana', o.x, o.y - 62, 150); break;
      case 'sal': { const h = 78, w = 420 / 180 * h; c.save(); c.translate(o.x + o.w / 2, o.y - 13); c.scale(o.w * 1.12 / w, 1); c.drawImage(R.sal, -w / 2, -2, w, h); c.restore(); break; }
      case 'halka': { if (S.kim !== 'acaba') c.globalAlpha = .55; cizgi(c, [[o.x, o.y - 900], [o.x, o.y - 26]], 5, KOYU); orta(c, 'halka', o.x, o.y, 84); c.globalAlpha = 1; break; }
      case 'kus': { koy(c, 'direk', o.x, o.y + 6, 116); const v = G.kus && G.kus[i] > 0; koy(c, ['kus1', 'kus3'][(t * (v ? 9 : 2.2) + i | 0) % 2], o.x, o.y - 98 - (v ? 12 * Math.abs(Math.sin(t * 12)) : 0), 46);
        c.font = '600 21px Mali, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const y = 'Mmm' + o.k.slice(1), w = c.measureText(y).width + 24; yuvar(c, o.x - w / 2, o.y - 190, w, 34, 12); c.lineWidth = 5; c.strokeStyle = KOYU; c.stroke(); c.fillStyle = S.n[o.nok].k === o.k ? '#ffe27a' : '#fffdf6'; c.fill(); c.fillStyle = KOYU; c.fillText(y, o.x, o.y - 172); break; }
      case 'mnok': { orta(c, 'mnok', o.x, o.y + 6, 56); const s = Math.min(1, o.s * 5), e = s < 1 ? s : 1 + .06 * Math.sin(t * 5) * Math.exp(-o.s * 2);
        if (o.k === 'mantar') { const z = G.mantar && G.mantar[i] > 0 ? 1 - .35 * Math.sin(G.mantar[i] * 12) : 1; koy(c, 'mantar', o.x, o.y + 6, 124 * e, 0, 2 - z, z); }
        if (o.k === 'muz') koy(c, 'muzkabuk', o.x, o.y + 12, 56 * e); if (o.k === 'merdiven') { for (const d of [-60, 60]) boyali(c, [[o.x + d - 40, o.y - 4], [o.x + d + 40, o.y - 4]], 6, '#c98a4a'); boyali(c, [[o.x - 100, o.y - 8], [o.x + 100, o.y - 8]], 8, '#c98a4a'); boyali(c, [[o.x - 100, o.y - 34], [o.x + 100, o.y - 34]], 8, '#c98a4a'); for (let j = -3; j < 4; j++) cizgi(c, [[o.x + j * 28, o.y - 32], [o.x + j * 28, o.y - 8]], 6, '#8a5a30'); }
        if (o.k === 'makarna') { const h = (o.y - o.ust) * s, m = R.makarna, w = 46; c.save(); c.beginPath(); c.rect(o.x - 40, o.ust - 60, 80, h + 50); c.clip(); for (let y = o.ust - 60; y < o.ust + h; y += 99) c.drawImage(m, o.x - w / 2 + Math.sin(t * 1.6 + y * .01) * 3, y, w, 100); c.restore(); orta(c, 'bulut', o.x, o.ust - 62, 62); } break; }
      case 'rap': { const h = cbol(o); if (S.guc.duz && !(o.i >= 0 && o.hedef.length === 1)) cizgi(c, [[o.x, o.y - 2], h], 5, 'rgba(255,255,255,.6)', [14, 14]);
        if (o.i >= 0) { const e = Math.min(1, o.s / .25), q = o.hedef[o.i], p = [o.x + (q[0] - o.x) * e, o.y + (q[1] - o.y) * e]; boyali(c, [[o.x, o.y + 7], [p[0], p[1] + 7]], 14, '#ff6a4c'); }
        for (const q of o.hedef) orta(c, 'raptiye', q[0], q[1] + 4, 58); orta(c, 'raptiye', o.x, o.y + 2, 66); break; }
      case 'ruzgar': { c.save(); c.globalAlpha = S.kim === 'amca' ? .85 : .4; for (let j = 0; j < 7; j++) { const x = o.x + 16 + (j * 53) % (o.w - 30), L = o.y - o.ust, y = o.y - ((t * 190 + j * 137) % L); c.beginPath(); for (let u = 0; u < 60; u += 6) { const X = x + 7 * Math.sin(u * .12 + j), Y = y - u; u ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.lineWidth = 5; c.strokeStyle = '#fff'; c.lineCap = 'round'; c.stroke(); } c.restore(); break; }
      case 'cicek': if (S.b.tema) { const u = o.ac || o.cy < o.y - 3, y = o.cy, al = o.y + 10; if (!o.yatak || u) { boyali(c, [[o.x, al], [o.x + 7 * Math.sin(t + o.x), (al + y) / 2], [o.x, y + 50]], 13, '#3fa03a'); if (al - y > 170) for (const s of [-1, 1]) { const h = y + 120 + (s > 0 ? 46 : 0); orta(c, 'yaprak', o.x + s * 36, h, 40, s * -.3, s); } }
        if (u) orta(c, 'cicekbas', o.x, y + 50, 152, Math.sin(t * 2 + o.x) * .04); else { const h = o.yatak ? y - 26 : o.y - 58; if (!o.yatak) orta(c, 'fasyap', o.x, h + 40, 58); orta(c, 'cicekuyur', o.x, h, o.yatak ? 96 : 104, .2 + Math.sin(t * 1.3 + o.x) * .06); if (o.yatak) orta(c, 'fasyap', o.x, y + 14, 64); c.fillStyle = '#fff'; c.strokeStyle = KOYU; c.lineWidth = 5; c.font = '700 26px Mali, sans-serif'; c.textAlign = 'center'; const z = h - 48 - (t * 12 + o.x) % 18; c.strokeText('z z z', o.x + 56, z); c.fillText('z z z', o.x + 56, z); } break; }
        { const y = o.ac ? o.cy : o.y - 58; boyali(c, [[o.x, o.y + 4], [o.x + 5 * Math.sin(t), (o.y + y) / 2], [o.x, y + 30]], 12, '#3fa03a'); if (o.ac) orta(c, 'cicekbas', o.x, y + 48, 150, Math.sin(t * 2) * .04); else { orta(c, 'cicekuyur', o.x, y, 92, .25 + Math.sin(t * 1.3) * .06); c.fillStyle = '#fff'; c.font = '700 24px Mali, sans-serif'; c.fillText('z z z', o.x + 58, y - 40 - (t * 12) % 16); } break; }
      case 'renk': { const a = S.kim === 'acaba' && S.renk === o.r, w = o.w || 120, r = o.r === 'm' ? '#2f86f5' : '#ff8a2a'; if (a) c.drawImage(R['tas-' + o.r], o.x - 9, o.y - 11, w + 18, 50); else { c.setLineDash([13, 10]); yuvar(c, o.x, o.y, w, 30, 12); c.lineWidth = 5; c.strokeStyle = r; c.stroke(); c.setLineDash([]); } break; }
      case 'catlak': if (o.acik) { const y = G.yik; if (y && y.i === i && y.s > 0) c.drawImage(R.duvar, o.x - 10 + Math.sin(t * 95) * 6, o.y - 8, o.w + 20, o.h + 16); } else { c.drawImage(R.duvar, o.x - 10, o.y - 8, o.w + 20, o.h + 16); if (S.kim === 'cancan' && Math.abs(S.k.x - o.x) < 420) { for (let j = 0; j < 3; j++) { const r = ((t * 46 + j * 26) % 78); c.beginPath(); c.arc(o.x + o.w / 2, o.y + o.h / 2, 14 + r, -.7, .7); c.arc(o.x + o.w / 2, o.y + o.h / 2, 14 + r, Math.PI - .7, Math.PI + .7); c.globalAlpha = 1 - r / 78; c.lineWidth = 5; c.strokeStyle = '#fff'; c.stroke(); } c.globalAlpha = 1; } } break;
      case 'tabela': { const h = 196, w = h * 420 / 320; koy(c, 'tabela', o.x, o.y + 8, h); const son = G.tab && G.tab.x === o.x && G.tab.s > 0 ? Math.sin(G.tab.s * 30) * 4 : 0; let b = 44; c.font = `700 ${b}px Mali, sans-serif`; const g = c.measureText(o.m).width; if (g > w - 52) { b *= (w - 52) / g; c.font = `700 ${b}px Mali, sans-serif`; } c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = KOYU; c.fillText(o.m, o.x + son, o.y + 8 - h + 53); break; }
      case 'lale': koy(c, S.n[o.yol[0]].kir ? 'lale-k' : 'lale-y', o.x, o.y + 10, 168, Math.sin(t * 1.6) * .03); break;
      case 'ariyol': { const kapali = o.kir && o.dur === undefined; c.save(); c.globalAlpha = kapali ? .28 : .9; c.lineCap = 'round'; cizgi(c, o.p.map(q => [q[0], q[1] + 26]), 7, '#fff', [2, 24]); c.restore(); if (o.isik) koy(c, o.kir ? 'lale-k' : 'lale-y', o.isik[0], o.isik[1] + 10, 120); for (const q of [o.p[0], o.p[o.p.length - 1]]) orta(c, 'kovan', q[0], q[1] + 8, 132);
        for (const q of o.a) if (q.s >= 0) { const e = Math.min(1, q.s / 60, (o.L - q.s) / 60); c.globalAlpha = Math.max(0, e); orta(c, 'ariyan', 0, 0, 0); c.save(); c.translate(q.x, q.y + 21 + (q.mx || q.my ? 0 : 2 * Math.sin(t * 6 + q.x))); c.scale(-1, 1); orta(c, 'ariyan', 0, 0, 112, Math.sin(t * 9 + q.x * .02) * .03); c.restore(); } c.globalAlpha = 1; break; }
      case 'salyangoz': { const g = o.neden ? 0 : Math.sin(t * 5) * .018; koy(c, 'tren', o.x + 58, o.y + 12, 122, 0, -(1 + g), 1 - g); break; }
      case 'durak': koy(c, 'durak', o.x, o.y + 10, 178); break;
      case 'diken': for (let x = o.x + 60; x < o.x + o.w + 60; x += 150) koy(c, 'diken', Math.min(x, o.x + o.w - 80), o.y + 16, 70); break;
      case 'kurbaga': { koy(c, 'kurbaga', o.x, o.y + 8, 84, 0, 1 + .02 * Math.sin(t * 3), 1 - .02 * Math.sin(t * 3)); if (G.puan > 0) { boyali(c, [[o.x + 46, o.y - 30], [o.x + 46, o.y - 110]], 6, '#c98a4a'); yuvar(c, o.x + 2, o.y - 168, 90, 62, 12); c.fillStyle = '#fffdf6'; c.lineWidth = 6; c.strokeStyle = KOYU; c.stroke(); c.fill(); c.fillStyle = KOYU; c.font = '700 38px Mali, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('9,5', o.x + 47, o.y - 135); } break; }
      case 'kordon': { cizgi(c, [[o.x, 118], [o.x + 5 * Math.sin(t * 1.4), 640]], 7, KOYU); cizgi(c, [[o.x, 118], [o.x + 5 * Math.sin(t * 1.4), 640]], 3, '#ffd24a'); orta(c, 'kordon', o.x + 4 * Math.sin(t * 1.4), o.y - 132, 100, Math.sin(t * 1.4) * .05); break; }
      case 'sakin': dik(c, o.r, o.x, o.y + (S.ters ? -5 : 5), 76, S.ters); break;
      case 'yay': { const ters = o.yuz !== undefined && o.yuz !== S.ters; c.save(); c.translate(o.x, o.y); if (ters) c.scale(1, -1); const ez = o.ac ? 1 + .55 * Math.exp(-o.s * 5) * Math.sin(o.s * 26) : 1, H = 32 * ez, p = []; for (let i = 0; i <= 40; i++) { const u = i / 40; p.push([34 * Math.sin(u * Math.PI * 6), 2 - H * u]); }
        if (o.ac) { boyali(c, p, 8, '#4fc4aa'); boyali(c, [[-36, -H - 2], [36, -H - 2]], 9, '#ffd24a'); } else { const v = S.guc.kivrik; const z = []; for (let i = 0; i < 6; i++) z.push([i % 2 ? 26 : -26, -4 - i * 9]); c.lineJoin = 'round'; c.lineCap = 'round'; c.globalAlpha = v ? .8 + .2 * Math.sin(t * 5) : .8; cizgi(c, z, 13, KOYU); cizgi(c, z, 6, v ? '#7ff0d4' : '#fffdf6', v ? [] : [13, 11]); c.globalAlpha = 1; c.lineCap = 'butt'; for (const x of [-44, 44]) orta(c, 'raptiye', x, 0, 34); } c.restore(); break; }
      case 'bulut': bulut(c, o, S, G); break;
      case 'cizgi': if (!o.al) { orta(c, o.g + 'cizgi', o.x, o.y + Math.sin(t * 3) * 7, 82, Math.sin(t * 1.4) * .1); } break;
      case 'gunes': { const g = o.gul > 0 ? Math.sin(t * 30) * 5 : 0; c.save(); c.translate(o.x + g, o.y); const i2 = R[o.gul > 0 || o.tut > 0 || (t % 5) < .15 ? 'gunes' : 'gunes-b'], s = o.tut > 0 ? .93 : 1 + .02 * Math.sin(t * 1.05); c.scale(s, s); c.beginPath(); c.arc(0, 0, 232, 0, 7); c.clip(); c.drawImage(i2, -345, -362, 690, 724); c.restore();
        o.isin.forEach((q, j) => { const a = j * Math.PI / 8; cizgi(c, [[o.x + 226 * Math.cos(a), o.y + 226 * Math.sin(a)], [q.x, q.y + 14]], 12, '#f79a12'); }); for (const q of o.isin) c.drawImage(R.isin, q.x - 68, q.y - 14, 136, 58); break; }
      case 'kral': kral(c, o, S, G); break;
      default: TUR[o.t]?.(c, o, i, S, G);
    }
  }
  function bulut(c, o, S, G) {
    const z = S.b.zem, t = S.t; o.fx.forEach((x, i) => { const g = o.fas[i], y = z - (z - o.fy[i]) * Math.min(1, g); koy(c, 'fas', x, z + 40, 78); if (g > 0) { boyali(c, [[x, z + 2], [x + 9 * Math.sin(t + i), (z + y) / 2], [x, y + 20]], 13, '#3fa03a'); for (let h = z - 50, s = 1; h > y + 50; h -= 62, s = -s) orta(c, 'yaprak', x + s * 34, h, 40, -s * .3, s); orta(c, 'fasyap', x, y + 18, 84 * Math.min(1, .4 + g)); } else if (o.faz < 3) { orta(c, 'mnok', x, z - 40 + 5 * Math.sin(t * 4 + i), 0); } });
    const yag = o.hal === 'yag', gul = o.son > 0 || o.faz >= 3, r = o.r * (1 + o.sis * .28 + Math.sin(t * 2) * .012 + (o.pufS > .9 ? .1 * (1.8 - o.pufS) : 0)), H = 330 * r, sal = o.pufS > 0 || o.sis > .7 ? Math.sin(t * 40) * 3 : 0, x = o.x + sal, y = o.y + (gul ? Math.sin(t * 2) * 6 : 0);
    if (yag) for (let i = 0; i < 26; i++) { const u = (t * 1.5 + rast(i * 3.7) + 1) % 1, dx = rast(i * 9.1) * 230 * r; orta(c, 'damla', x + dx, y + H * .3 + (z - y - H * .3) * u, 26); }
    if (o.dol > 0 && !yag && o.faz < 3) { c.beginPath(); c.arc(x, y - H * .5 - 8, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, o.dol / 1.5)); c.lineWidth = 9; c.strokeStyle = KOYU; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#7fd8ff'; c.stroke(); }
    orta(c, 'bulutg', x, y, H); const bx = Math.max(-1, Math.min(1, (S.k.x - x) / 260)), G2 = 34 * r;
    for (const s of [-1, 1]) { const ex = x + s * 62 * r, ey = y - 12 * r; if (gul || (yag && o.s > 1.6)) { c.beginPath(); c.arc(ex, ey, G2 * .7, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 9 * r + 2; c.strokeStyle = KOYU; c.lineCap = 'round'; c.stroke(); c.lineCap = 'butt'; } else if (o.utan) { c.beginPath(); c.arc(ex, ey - 6 * r, G2 * .7, .15, Math.PI - .15); c.lineWidth = 8 * r + 2; c.strokeStyle = KOYU; c.stroke(); } else { gozCiz(c, ex, ey, G2, bx, .5); c.save(); c.beginPath(); c.arc(ex, ey, G2 - 2, 0, 7); c.clip(); c.fillStyle = 'rgba(110,200,250,.85)'; c.fillRect(ex - G2, ey + G2 * (.66 - .5 * Math.min(1, o.dol / 1.5)), G2 * 2, G2 * 2); c.restore(); cizgi(c, [[ex + s * 34 * r, ey - 52 * r], [ex - s * 18 * r, ey - (40 + 14 * (o.pufS > 0)) * r + 6 * r]], 7 * r + 2, KOYU); }
      c.beginPath(); c.ellipse(x + s * 118 * r, y + 34 * r, 25 * r, 18 * r, 0, 0, 7); c.fillStyle = 'rgba(255,150,165,.75)'; c.fill(); }
    c.beginPath(); c.lineWidth = 7 * r + 2; c.strokeStyle = KOYU; c.lineCap = 'round'; if (gul) c.arc(x, y + 34 * r, 24 * r, .2, Math.PI - .2); else if (o.pufS > 0) c.arc(x, y + 48 * r, 15 * r, 0, 7); else { const m = y + 50 * r; c.moveTo(x - 30 * r, m); c.quadraticCurveTo(x - 15 * r, m - 16 * r, x, m); c.quadraticCurveTo(x + 15 * r, m + 14 * r, x + 30 * r, m - 2 * r); } c.stroke(); c.lineCap = 'butt';
    if (o.pufS > 0 && o.pufS < 1.1) { const s = Math.sign(S.k.x - o.x) || 1; c.save(); c.globalAlpha = .8; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const u = (t * 1.6 + i * .21) % 1, X = x + s * (90 + u * 520), Y = z - 180 + (i * 47) % 170; cizgi(c, [[X, Y], [X + s * 60, Y + 5 * Math.sin(t * 9 + i)]], 6, '#fff'); } c.restore(); }
  }
  const gozCiz = (c, x, y, r, bx, by) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#fff'; c.lineWidth = 5; c.strokeStyle = KOYU; c.stroke(); c.fill(); c.beginPath(); c.arc(x + bx * r * .42, y + by * r * .42, r * .52, 0, 7); c.fillStyle = KOYU; c.fill(); c.beginPath(); c.arc(x + bx * r * .42 - r * .16, y + by * r * .42 - r * .2, r * .16, 0, 7); c.fillStyle = '#fff'; c.fill(); };
  function kral(c, o, S, G) {
    const z = S.b.zem, t = S.t, f = Dunya.BAYRAK[Math.min(o.faz, 2)], B = Dunya.bagli(o), bagir = G.bagir > 0, mut = o.son > 0; const sal = bagir ? Math.sin(t * 40) * 4 : 0;
    for (const q of S.b.tek) c.drawImage(R.kaya, q[0] - 10, q[1] - 14, q[2] + 20, z - q[1] + 26);
    const ku = (x, ok, h) => { koy(c, 'kule', x, z + 14, ok ? h : h * .38); }; ku(1322, o.kule >= 2, 330); ku(1676, o.kule >= 3, 330); koy(c, 'kale', 1500 + sal, z + 62, 560);
    const dx = Math.max(-1, Math.min(1, (S.k.x - 1450) / 300)), dy = .35; for (const s of [-1, 1]) { gozCiz(c, 1500 + sal + s * 50, z - 262, 33, dx, dy); cizgi(c, mut ? [[1500 + sal + s * 80, z - 312], [1500 + sal + s * 28, z - 318]] : [[1500 + sal + s * 84, z - 322], [1500 + sal + s * 24, z - 298]], 9, KOYU); }
    c.beginPath(); if (mut) { c.arc(1500 + sal, z - 188, 34, .1, Math.PI - .1); c.lineWidth = 8; c.strokeStyle = KOYU; c.stroke(); } else { c.ellipse(1500 + sal, z - 158, 36, bagir ? 32 : 9, 0, 0, 7); c.fillStyle = '#5a1f28'; c.lineWidth = 7; c.strokeStyle = KOYU; c.stroke(); c.fill(); if (bagir) { c.beginPath(); c.ellipse(1500 + sal, z - 140, 20, 10, 0, 0, 7); c.fillStyle = '#ff7b7b'; c.fill(); } }
    if (o.ilk) return; const kx = o.kx, yk = z + 26;
    if (B > 0) { c.lineCap = 'round'; const p = [[330, yk], [kx[Math.min(B, f + 1) - 1], yk]]; cizgi(c, p, 34, KOYU); cizgi(c, p, 24, '#4fb0ea'); c.lineCap = 'butt'; }
    kx.forEach((x, i) => { if (o.kaz[i]) { if (i >= B) { c.globalAlpha = .9; c.beginPath(); c.ellipse(x, yk, 44, 14, 0, 0, 7); c.fillStyle = '#a8792c'; c.lineWidth = 6; c.strokeStyle = KOYU; c.stroke(); c.fill(); c.globalAlpha = 1; } else orta(c, 'cukur', x, yk + 4, 46); } else if (i <= f && !mut) orta(c, 'kazyeri', x, yk + 4, 44, 0, 1 + .05 * Math.sin(t * 5 + i)); });
    if (!mut) koy(c, 'bayrak', kx[f] + 58, z + 14, 112);
    for (const q of o.top) { if (!q.in) { const p = q.s / 1.25, x = 1440 + (q.x - 1440) * p, y = z - 330 + (330) * p - Math.sin(Math.PI * p) * 170; c.beginPath(); c.ellipse(q.x, z + 6, 46 * (.4 + .6 * p), 12 * (.4 + .6 * p), 0, 0, 7); c.fillStyle = 'rgba(60,40,10,.4)'; c.fill(); orta(c, 'kumtopu', x, y, 72, t * 8); } }
  }
  function onde(c, S, G) { for (const o of S.n) if (o.t === 'kral' && o.dalga) koy(c, 'dalga', o.dalga.x - 90, S.b.zem + 34, 300); }

  // ---- bir kare. G: çizimin kendi belleği (kamera, parçacıklar, balon)
  function kare(c, S, G, W, dt) {
    const k = S.k, b = S.b, V = G.V; if (!b.yol) hazirla(b); V.w = W; V.taban = b.h; const sil = k.hal === 'silgi', p = sil ? 1 - k.s / Dunya.SILGI : 0, hx = sil && p > .45 ? S.guv.x : k.x, hy = sil && p > .45 ? S.guv.y : Math.min(k.y, b.h + 40);
    if (!sil) G.bakis += ((k.yon * Math.min(1, Math.abs(k.vx) / 200)) * W * .09 - G.bakis) * Math.min(1, dt * 1.6);
    let tx = hx - W * (b.boss ? .5 : .43) + G.bakis, ty = hy - VH * .66; if (b.boss) { const bl = b.tema && S.n.find(o => o.t === 'bulut'); tx = Math.max(0, Math.min(b.w - W, bl ? hx + Math.max(-W * .3, Math.min(W * .3, (bl.x - hx) * .5)) - W / 2 : (hx + 1350) / 2 - W / 2 + 120)); }
    if (b.boss) tx = Math.max(hx - W + 150, Math.min(hx - 150, tx)); tx = Math.max(0, Math.min(b.w - W, tx)); if (W >= b.w) tx = (b.w - W) / 2; ty = Math.max(b.tav ?? -170, Math.min(b.h - VH, ty)); const hiz = G.ilk ? 1 : Math.min(1, dt * (sil ? 5 : 7)); G.ilk = false; V.x += (tx - V.x) * hiz; V.y += (ty - V.y) * Math.min(1, hiz * (k.yer || sil ? .8 : .55)); if (k.y - V.y > VH * .84) V.y = k.y - VH * .84 < b.h - VH ? k.y - VH * .84 : b.h - VH;
    c.save(); if (G.cev > 0) { const e = -Math.cos(Math.PI * (1 - G.cev / .55)); G.cev -= dt; c.fillStyle = '#4a2c10'; c.fillRect(0, 0, W, VH); c.translate(0, VH / 2); c.scale(1, Math.abs(e) < .03 ? .03 : e); c.translate(0, -VH / 2); }
    arka(c, V, S); if (G.sars > 0) { G.sars -= dt; c.translate(rast(S.t * 90) * 12, rast(S.t * 70 + 5) * 12); } c.translate(-V.x, -V.y);
    for (const o of S.n) if (o.t === 'su') su(c, V, o, S.t); if (b.boss && !b.tema) su(c, V, { x: -400, w: 760, y: b.zem + 6 }, S.t);
    for (const s of b.sus) if (s[0] === 'cali') koy(c, 'cali', s[1], s[2] + 10, 92);
    if (b.kapi) koy(c, b.kapiR || (b.tema ? 'kapi-c' : 'kapi'), b.kapi[0], b.kapi[1] + 12, 214); if (b.kapiT) koy(c, 'kapi-c', b.kapiT[0], b.h - b.kapiT[1] - 12, 214, 0, 1, -1);
    S.n.forEach((o, i) => { if (o.t === 'gunes' || o.t === 'ruzgar' || TUR[o.t]?.arkada) nesne(c, o, i, S, G); }); arazi(c, b, V);
    S.n.forEach((o, i) => { if (o.t !== 'gunes' && o.t !== 'ruzgar' && !TUR[o.t]?.arkada) nesne(c, o, i, S, G); });
    for (const q of S.ciz) boyali(c, [[q.x + 12, q.y + 9], [q.x + 46, q.y + 6], [q.x + 92, q.y + 11], [q.x + Dunya.CIZIK - 12, q.y + 8]], 13, '#ff6a4c');
    b.esya.forEach((e, i) => { if (S.esya[i] || (S.sapka && S.sapka.esya.includes(i))) return; const y = e.y + Math.sin(S.t * 2.6 + i) * 6; c.beginPath(); c.arc(e.x, y, 38, 0, 7); c.fillStyle = 'rgba(255,236,150,.92)'; c.lineWidth = 11; c.strokeStyle = KREM; c.stroke(); c.lineWidth = 5; c.strokeStyle = KOYU; c.stroke(); c.fill(); orta(c, e.r, e.x, y, 56, Math.sin(S.t * 1.7 + i) * .12); });

    // kahraman ve Silgi
    G.faz += Math.abs(k.vx) * dt * .036; G.ez += ((G.ezH || 0) - G.ez) * Math.min(1, dt * 16); if (Math.abs((G.ezH || 0)) > .001) G.ezH *= Math.max(0, 1 - dt * 9);
    const op = { yon: k.yon, faz: G.faz, yer: k.yer, kos: k.yer && Math.abs(k.vx) > 30, egik: k.hal === 'tirman' ? .3 : k.it ? .16 : Math.max(-.14, Math.min(.14, Math.abs(k.vx) * .00026)), bas: G.ez + (k.yer ? 0 : Math.max(-.1, Math.min(.06, -Math.abs(k.vy) * .00012))) + (k.hal === 'kaz' ? .12 * Math.abs(Math.sin(k.s * 16)) : 0), sapka: G.sapka, t: S.t, suz: k.suz, bos: !!S.sapka, alt: G.alt, vur: S.kim === 'acaba' && G.yik && G.yik.s > -.18 ? Math.sin(Math.min(1, (.32 - G.yik.s) / .5) * Math.PI) : 0 };
    if (G.yik) G.yik.s -= dt;
    if (k.hal === 'halka') { const o = S.n[k.hedef]; op.ters = true; op.aci = k.a; op.yer = false; op.egik = op.bas = 0; const kx = k.x, ky = k.y - 118; c.lineCap = 'round'; const e = [[o.x - 16, o.y + 26], [o.x + 14, o.y - 12], [o.x + 20, o.y + 24], [(o.x + kx) / 2 + 8, (o.y + ky) / 2 + 8], [kx, ky + 26]]; for (const [w, r, d] of [[30, KREM], [22, KOYU], [14, '#ffd02a'], [14, '#231e26', [13, 24]], [14, '#f58430', [13, 61]]]) { c.beginPath(); c.moveTo(e[0][0], e[0][1]); c.bezierCurveTo(e[1][0] - 40, e[1][1] - 26, e[2][0] + 34, e[2][1] - 20, e[3][0], e[3][1]); c.lineTo(e[4][0], e[4][1]); c.lineWidth = w; c.strokeStyle = r; c.setLineDash(d || []); c.stroke(); } c.setLineDash([]); c.lineCap = 'butt'; }
    if (k.hal === 'dalga') { op.egik = S.t * 7; op.yer = false; }
    if (!sil) kahraman(c, S.kim, k.x, k.y + 3, 140, op);
    else if (p < .45) { const q = p / .45, y = Math.min(k.y, V.y + VH - 30); c.globalAlpha = Math.max(0, 1 - q * 1.3); kahraman(c, S.kim, k.x, y, 140, { ...op, yer: false }); c.globalAlpha = 1; koy(c, 'silgi', k.x + 60 * Math.sin(q * 22), y + 20, 170, Math.sin(q * 22) * .2); }
    else { const q = Math.min(1, (p - .45) / .5), H = 150 * q, x = S.guv.x, y = S.guv.y; c.save(); c.beginPath(); c.rect(x - 130, y - H, 260, H + 12); c.clip(); kahraman(c, S.kim, x, y + 3, 140, { yon: k.yon, yer: true, sapka: G.yeniSapka, t: S.t }); c.restore(); const u = [x + Math.sin(S.t * 34) * 46, y - H]; c.save(); c.translate(u[0], u[1]); c.rotate(-.7); boyali(c, [[10, 0], [84, 0]], 12, '#ff6a3c'); boyali(c, [[0, 0], [5, 0]], 6, '#ffe2b0'); c.restore(); }
    if (k.hal === 'kum') { c.globalAlpha = .9; c.beginPath(); c.ellipse(k.x, k.y - 12, 62, 34, 0, Math.PI, 0); c.fillStyle = des(c, 'd-kum'); c.lineWidth = 6; c.strokeStyle = KOYU; c.stroke(); c.fill(); c.globalAlpha = 1; }
    if (S.sapka) { const p = S.sapka; for (const i of p.esya) orta(c, b.esya[i].r, p.x, p.y + 30, 50, Math.sin(S.t * 9) * .3); orta(c, 'amca-sapka', p.x, p.y, 74, S.t * 15 * p.yon); }
    onde(c, S, G);
    for (const o of G.par) { o.s -= dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vy += (o.g ?? 700) * dt; c.globalAlpha = Math.max(0, Math.min(1, o.s * 3)); if (o.r) orta(c, o.r, o.x, o.y, o.b, o.s * 6); else { c.beginPath(); c.arc(o.x, o.y, o.b, 0, 7); c.fillStyle = o.c; c.lineWidth = 3; c.strokeStyle = KOYU; c.stroke(); c.fill(); } } c.globalAlpha = 1; G.par = G.par.filter(o => o.s > 0);
    c.restore();

    // ekrana göre: düğme işareti ve balon
    const e = k.hal || S.bitti ? -1 : Dunya.etkilesim(S); if (e >= 0) { let x, y; if (e >= 10000) { x = S.n[Math.floor((e - 10000) / 100)].kx[(e - 10000) % 100]; y = b.zem - 172; } else { const o = S.n[e]; x = o.kon ? o.kon[0] : o.w && o.h ? o.x : o.x; y = (o.kon ? o.kon[1] - 175 : o.t === 'catlak' ? o.y - 34 : o.y - ({ kus: 232, tabela: 226, lale: 196, kordon: 214, yay: 196 }[o.t] ?? TUR[o.t]?.isaret ?? 176)); if (TUR[o.t]?.imle) [x, y] = TUR[o.t].imle(o, S); } const ya = G.soz && G.soz.kim === 'k' && !sil ? 84 : 0; tus(c, x - V.x + ya, y - V.y + (ya ? 70 : 0) + Math.sin(S.t * 5) * 5, G.tur, S.kim, 1.15); }
    const s = G.soz; if (s) { s.s -= dt; const a = s.kim; let u = null; if (a === 'an') { const e = [W / 2, 0]; e.yok = true; balon(c, s.m, W / 2, 172, e, V); } else if (a === 'k') u = [hx - V.x, hy - 150 - V.y]; else if (a === 'sal') { const o = S.n.filter(o => o.t === 'sal').sort((m, n) => Math.abs(m.x - k.x) - Math.abs(n.x - k.x))[0]; u = [o.x + 80 - V.x, o.y + 6 - V.y]; } else if (a === 'gunes') { const o = S.n.find(o => o.t === 'gunes'), q = b.sus.find(q => q[0] === 'gunes'); u = o ? [Math.max(120, Math.min(W - 120, o.x - V.x)), o.y - 40 - V.y] : [q[1] - V.x, 270]; } else if (a[0] === '#' || KON[a]) { const o = a[0] === '#' ? S.n[+a.slice(1)] : a === 'ari' ? S.n.filter(o => o.t === 'ariyol').flatMap(o => o.a.filter(q => q.s >= 0)).sort((m, n) => Math.hypot(m.x - k.x, m.y - k.y) - Math.hypot(n.x - k.x, n.y - k.y))[0] : S.n.find(o => o.t === (a === 'kirpi' ? 'golge' : a)), q = KON[a[0] === '#' ? o.t : a] || [0, 80]; if (o && a === 'golge') u = [Math.min(W - 60, 1380 - V.x), b.zem - 300 * o.r - V.y]; else if (o && a === 'bulut' && o.r < .5) u = [o.x - V.x, o.y - 66 - V.y]; else if (o) u = [o.x + q[0] - V.x, (o.t === 'cicek' ? (o.ac || o.yatak ? o.cy + 64 : o.y - 20) : o.y) - (a[0] === '#' && S.ters ? -80 : q[1] * (a === 'bulut' ? S.n[0].r : 1)) - V.y]; } else if (a === 'kral') u = [1400 - V.x, b.zem - 190 - V.y];
      if (u && !(sil && a === 'k')) balon(c, s.m, a === 'kral' ? u[0] - 190 : a === 'bulut' && S.n[0].r >= .5 ? u[0] - (u[0] > 330 ? 170 : -330) : u[0] + (a === 'sal' ? 0 : 40), a === 'kral' ? u[1] - 60 : a === 'bulut' && S.n[0].r >= .5 ? Math.max(150, u[1] - 6) : Math.max(96, u[1] - (a === 'sal' ? 150 : 34)), u, V); if (s.s <= 0) G.soz = null; }
  }
  const KON = { ari: [30, -6], salyangoz: [104, 104], kurbaga: [0, 78], bulut: [-90, -70], sakin: [0, 80], cicek: [0, 90] };
  const yeniG = () => ({ V: { x: 0, y: 0, w: 1200, taban: 720 }, ilk: true, bakis: 0, faz: 0, ez: 0, ezH: 0, par: [], soz: null, sapka: '', yeniSapka: '', kus: {}, mantar: {}, bagir: 0, sars: 0, tur: 'dokun' });
  const arac = { koy, orta, boyali, cizgi, yuvar, rast, des, dik, serit, gozCiz, balon, R, KREM, KOYU };
  return { TUR, ARKA, EK, TEMA, KON, arac, arkadan, yukle, hazirla, kare, kahraman, yeniG, tus, orta, koy, balon, R, VH, KH, SAPKA };
})();
if (typeof module !== 'undefined') module.exports = Ciz;
