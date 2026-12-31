// Son grubun (Son Sayfa) çizimleri ve oyuncunun çizdiği yüz. Kurallar tur4.js içinde.
'use strict';
(C => {
  const { TUR, ARKA, TEMA, KON, VH } = C, { koy, orta, boyali, cizgi, yuvar, serit, gozCiz, R, KREM, KOYU } = C.arac, { ek, yaz } = C.ortak;
  ek('d-son d-sonust d-ip d-ipust k-ip k-son k-sonip karalama cati bacak'); TEMA.son = ['d-son', 'd-sonust']; TEMA.ic = ['d-ip', 'd-ipust'];
  const KR = { cancan: '#4aa8e8', amca: '#f5bd22', acaba: '#ff8a3c' };
  ARKA.son = (c, V) => { const i = R['k-son']; if (i && i.width) c.drawImage(i, 0, 0, V.w, VH); serit(c, 'k-sonip', V.x * .3, V.w, 40, 480); };
  ARKA.ic = (c, V) => { const u = (V.taban - VH - V.y) * .25; c.fillStyle = '#9a91c0'; c.fillRect(0, 0, V.w, VH); serit(c, 'k-ip', V.x * .3, V.w, u - 160, 960); };

  // ---- oyuncunun çizdiği yüz. yuz: çizgiler; ilk ikisi göz, üçüncüsü ağız, sonrakiler süs. Noktalar -500..500, yarıçap 500.
  const kutu = l => { let a = 1e9, b = 1e9, e = -1e9, d = -1e9; for (const [x, y] of l) { a = Math.min(a, x); b = Math.min(b, y); e = Math.max(e, x); d = Math.max(d, y); } return [a, b, e, d]; };
  C.yuz = (c, yuz, x, y, r, t = 0, bak = [0, 0]) => {
    if (!yuz) return; const s = r / 500; c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = c.lineCap = 'round'; const yol = (l, kapa) => { c.beginPath(); l.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (l.length === 1) c.lineTo(l[0][0] + .1, l[0][1]); if (kapa) c.closePath(); };
    yuz.forEach((l, i) => {
      const [a, b, e, d] = kutu(l), w = e - a, h = d - b, or = l[l.length >> 1]; let ox = (a + e) / 2, oy = (b + d) / 2;
      if (i < 2) {                                     // göz: çizilen biçim beyaza boyanır, içine bebek konur
        const kucuk = Math.max(w, h) < 60, alan = Math.abs(l.reduce((n, q, j) => { const u = l[(j + 1) % l.length]; return n + q[0] * u[1] - u[0] * q[1]; }, 0)) / 2, ince = !kucuk && alan < Math.max(w, h) ** 2 * .16, g = kucuk ? 62 : ince ? 56 : Math.max(46, Math.min(w, h) / 2), kirp = t % 4.6 < .13; if (ince) [ox, oy] = or; c.save(); if (kirp) { c.translate(0, oy); c.scale(1, .12); c.translate(0, -oy); }
        if (ince) { for (const [m, r] of [[136, KOYU], [112, '#fff']]) { yol(l); c.lineWidth = m; c.strokeStyle = r; c.stroke(); } } else { if (kucuk) { c.beginPath(); c.arc(ox, oy, g, 0, 7); } else yol(l, true); c.lineWidth = 24; c.strokeStyle = KOYU; c.stroke(); c.fillStyle = '#fff'; c.fill(); }
        const p = g * .5; c.beginPath(); c.arc(ox + bak[0] * g * .3, oy + bak[1] * g * .3, p, 0, 7); c.fillStyle = KOYU; c.fill(); c.beginPath(); c.arc(ox + bak[0] * g * .3 - p * .3, oy + bak[1] * g * .3 - p * .35, p * .3, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore();
      } else if (i === 2) {                             // ağız: kapalı çizilmişse içi dolar, yoksa çizgi kalır
        const uc = Math.hypot(l[0][0] - l[l.length - 1][0], l[0][1] - l[l.length - 1][1]), kapali = l.length > 7 && Math.min(w, h) > 50 && uc < Math.max(w, h) * .45;
        yol(l, kapali); c.lineWidth = kapali ? 40 : 62; c.strokeStyle = KREM; c.stroke(); if (kapali) { c.fillStyle = '#8a2430'; c.fill(); c.save(); c.clip(); c.beginPath(); c.ellipse(ox, d, w * .3, h * .36, 0, 0, 7); c.fillStyle = '#ff8b8b'; c.fill(); c.restore(); yol(l, true); } c.lineWidth = kapali ? 18 : 32; c.strokeStyle = kapali ? KOYU : '#d8402c'; c.stroke();
      } else { yol(l); c.lineWidth = 48; c.strokeStyle = KREM; c.stroke(); c.lineWidth = 24; c.strokeStyle = '#4a4152'; c.stroke(); }
    }); c.restore();
  };
  const daire = (x, y, a, b = a, n = 18) => Array.from({ length: n + 1 }, (_, i) => [Math.round(x + a * Math.cos(i / n * 6.283)), Math.round(y + b * Math.sin(i / n * 6.283))]), yay = (x, y, a, b, n = 12) => Array.from({ length: n + 1 }, (_, i) => [Math.round(x + a * Math.cos(Math.PI * i / n)), Math.round(y + b * Math.sin(Math.PI * i / n))]);
  C.HAZIR = [[daire(-150, -90, 105), daire(130, -90, 82), [...yay(0, 90, 190, 150), [190, 90]]], [daire(-130, -80, 70, 120), daire(130, -80, 70, 120), yay(0, 100, 150, 90)], [daire(-160, -60, 90), daire(150, -110, 120), daire(0, 160, 70, 80)], [daire(-120, -70, 80), daire(120, -70, 80), yay(0, 110, 120, 60), [[-210, -210], [-60, -240]], [[60, -240], [210, -210]]]];
  const topak = (c, S, G, x, y, r, don, ez = 1) => { c.save(); c.translate(x, y); c.scale(2 - ez, ez); orta(c, 'karalama', 0, 0, r * 2.6, don); if (G.yuz) C.yuz(c, G.yuz, 0, 0, r * .86, S.t, [Math.max(-1, Math.min(1, (S.k.x - x) / 260)), .2]); c.restore(); };

  // ---- Dolaşık
  const ipYolu = (c, P, w = 13) => { c.lineCap = c.lineJoin = 'round'; for (const [g, r] of [[w + 9, KREM], [w, '#3a3242']]) { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let j = 1; j < P.length; j++) { const a = P[j - 1], b = P[j], s = 30 + Math.abs(b[0] - a[0]) * .1; c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + s, b[0], b[1]); } c.lineWidth = g; c.strokeStyle = r; c.stroke(); } c.lineCap = 'butt'; };
  TUR.dolas = (c, o, i, S, G) => {
    const z = S.b.zem, t = S.t, h = Dunya.TUR.dolas.hedef(S, o); const P = [[-60, z - 6], ...o.dolu, [o.x, z - o.r]];
    for (const l of Object.values(o.pin)) for (const q of l) { cizgi(c, [[q[0], q[1] + 10], [q[0], z]], 9, '#cfc6b4'); }
    ipYolu(c, P); for (const [kim, l] of Object.entries(o.pin)) for (const q of l) { const a = h && q === h, d = o.dolu.includes(q); if (a) { c.beginPath(); c.arc(q[0], q[1], 50 + 7 * Math.sin(t * 6), 0, 7); c.fillStyle = KR[kim] + '66'; c.fill(); c.lineWidth = 7; c.strokeStyle = KR[kim]; c.stroke(); } c.globalAlpha = a || d ? 1 : .45; orta(c, 'raptiye', q[0], q[1], a ? 84 : 66); c.globalAlpha = 1; if (d) { for (const r of [22, 31]) { c.beginPath(); c.ellipse(q[0], q[1] + 4, r, r * .7, .3, 0, 7); c.lineWidth = 8; c.strokeStyle = '#3a3242'; c.stroke(); } } if (a) { const y = q[1] - 76 - 7 * Math.abs(Math.sin(t * 4)); cizgi(c, [[q[0] - 16, y - 14], [q[0], y], [q[0] + 16, y - 14]], 9, KOYU); cizgi(c, [[q[0] - 16, y - 14], [q[0], y], [q[0] + 16, y - 14]], 4, KR[kim]); } }
    if (h && (h[0] < G.V.x + 40 || h[0] > G.V.x + G.V.w - 40)) { const s = h[0] < G.V.x + 40 ? -1 : 1, x = s < 0 ? G.V.x + 44 : G.V.x + G.V.w - 44, y = 300, d = 8 * Math.sin(t * 6); for (const [g, r] of [[26, KREM], [17, KOYU], [8, KR[S.kim]]]) { c.lineCap = c.lineJoin = 'round'; cizgi(c, [[x - 14 * s + d, y - 26], [x + 14 * s + d, y], [x - 14 * s + d, y + 26]], g, r); } c.lineCap = 'butt'; }
    const ez = o.dok > .3 ? .88 : 1 + .015 * Math.sin(t * 5); topak(c, S, G, o.x, z - o.r + 2, o.r, o.don, ez);
  }; KON.dolas = [-40, 200];
  // ---- Soru
  TUR.soru = (c, o, i, S, G) => {
    const z = S.b.zem, t = S.t, sal = o.hal === 'tepki' && o.sec === 0 ? Math.sin(t * 42) * 5 : 0, r = o.r * o.ol; ipYolu(c, [[-60, z - 6], [320, z + 2], [700, z - 4], [o.x, z - 30]]);
    topak(c, S, G, o.x + sal + (o.hal === 'tepki' && o.sec === 2 ? 190 * (1 - o.ol) : 0), z - r + 4, r, o.don * .4, o.hal === 'dur' ? 1 + .02 * Math.sin(t * 2) : 1);
    if (o.hal === 'tepki' && o.sec === 2) { c.save(); c.translate(o.x + 60, z + 4); c.rotate(.04); yuvar(c, -120, -230, 240, 230, 12); c.lineWidth = 14; c.strokeStyle = KREM; c.stroke(); c.lineWidth = 7; c.strokeStyle = KOYU; c.stroke(); c.fillStyle = '#fffdf6'; c.fill(); c.restore(); }
    const e = Dunya.TUR.soru.et(S, o); if (o.son > .6) return; o.tx.forEach((x, j) => { const a = e && e.j === j, w = 236, h = 108, y = z - 236 + 4 * Math.sin(t * 2 + j); boyali(c, [[x, z], [x, y + h - 6]], 9, '#c98a4a'); for (const [g, q] of [[15, KREM], [7, KOYU]]) { yuvar(c, x - w / 2, y, w, h, 20); c.lineWidth = g; c.strokeStyle = q; c.stroke(); } c.fillStyle = a ? '#ffe27a' : '#fffdf6'; c.fill(); const k = o.m[j].split(' '), n = Math.ceil(k.length / 2), L = k.length > 2 ? [k.slice(0, n).join(' '), k.slice(n).join(' ')] : [o.m[j]]; L.forEach((m, q) => yaz(c, m, x, y + h / 2 + 4 + (q - (L.length - 1) / 2) * 36, 29, KOYU)); });
  }; TUR.soru.imle = (o, S) => { const e = Dunya.TUR.soru.et(S, o); return e ? [e.x, S.b.zem - 278] : [o.x, 300]; }; KON.soru = [-60, 260];
  const TA = TUR.tanik; TUR.tanik = (c, o, i, S) => { if (o.r !== 'corapes') { TA(c, o, i, S); return; } TA(c, { ...o, r: '', boy: 96 }, i, S); koy(c, 'corap', o.x, o.y + 8, 96, 0, -1); }; Object.assign(TUR.tanik, TA);
})(typeof Ciz !== 'undefined' ? Ciz : require('./ciz.js'));
