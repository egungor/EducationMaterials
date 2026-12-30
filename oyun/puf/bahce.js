/* Nefes Bahçesi. Her üfleme topraktan bir çiçek büyütür: ne kadar uzun sürerse çiçek o kadar uzar, bitince açar ve "Günaydın!" der.
   Çiçekler bu telefonda saklanır: her oyun bahçeye yeni bir tarh ekler, bahçe günden güne büyür. */
const NefesBahce = (() => {
  const TUR = 3, UFLEME = 4, MOLA = 15, EN_COK = 60, RES = {}, HU = 170, RENKLER = 6, KALEM = 6;
  const ADLAR = ['c-bas', 'c-yaprak', 'c-sap', 'c-toprak', 'c-tabela', 'z-kelebek', 'z-ugur', 'z-ari', 'z-salyangoz', 'z-kirpi', 'z-kurbaga', 'cayir', 'u-doku', 'u-bulut', 'bulut0', 'bulut1', 'u-gunes-a', 'u-gunes-b', 'u-gunes-c', 'u-amca-dur', 'u-amca-uc', 'u-amca-vay', 'u-amca-uyu', 'demet'];
  const YUZ = [[-.016, -.042], [-.014, 0], [-.017, -.058], [-.019, .013], [-.054, -.014]]; // yüzün çiçek başındaki yeri
  const KONUK = [['kelebek', 'Kelebek', 1], ['ugur', 'Uğur böceği', 0], ['kirpi', 'Kirpi', 0], ['ari', 'Arı', 1], ['salyangoz', 'Salyangoz', 0], ['kurbaga', 'Kurbağa', 0]];
  const SIRA_X = [[.14, .38, .62, .86], [.1, .35, .6, .85], [.32, .52, .72, .92]], GUNAY = ['b-gun1', 'b-gun2', 'b-gun3', 'b-gun4', 'b-gun5'];
  const GOK = [[[150, 210, 242], [255, 238, 196]], [[92, 178, 238], [200, 234, 250]], [[134, 158, 228], [255, 208, 170]], [[238, 140, 134], [255, 208, 130]]];
  const yukle = () => Promise.all(ADLAR.map(a => RES[a] ? 0 : new Promise((r, x) => { const i = new Image(); i.onload = () => { RES[a] = i; r(); }; i.onerror = () => x(new Error('resim: ' + a)); i.src = 'img/' + a + '.webp'; })));
  const kar = (a, b, u) => a + (b - a) * u, sik = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), yum = u => u * u * (3 - 2 * u), kari = a => [...a].sort(() => Math.random() - .5), yay = u => u >= 1 ? 1 : 1 + Math.sin(u * 9) * (1 - u) * .35 - (1 - u) ** 3;
  let el, tuval, c, ayna, ac_, W, H, kis, yatay, guv = 0, S = null, calis = false, once = 0, desen = null, sap = null, kayit = { tarh: [] };
  try { const k = JSON.parse(localStorage.getItem('puf-bahce')); if (k && Array.isArray(k.tarh)) kayit = k; } catch (e) {}
  const yaz = () => { try { localStorage.setItem('puf-bahce', JSON.stringify(kayit)); } catch (e) {} }, bugun = () => new Date().toLocaleDateString('sv'), toplam = () => kayit.tarh.reduce((a, b) => a + b.c.length, 0);

  function basla(gez) {
    if (!gez) { if (!kayit.tarh.length || kayit.tarh.at(-1).c.length) kayit.tarh.push({ g: bugun(), c: [] }); else kayit.tarh.at(-1).g = bugun(); while (kayit.tarh.length > EN_COK) kayit.tarh.shift(); }
    const b = kayit.tarh.length - 1, renk = [...kari([0, 1, 2, 3, 4, 5]), ...kari([0, 1, 2, 3, 4, 5])];
    S = { evre: gez ? 'gez' : 'hazir', tur: 0, b, cam: b, camH: 0, kay: 0, t: 0, an: 0, havada: false, sure: 0, sayi: 0, ufak: 0, uf: [], sekil: Array.from({ length: 12 }, () => Math.random() * 5 | 0), renk, can: {}, buyu: null, tohum: [0, 0, 0, 0], esinti: 0, gun: 0, parca: [], yel: [], notaT: 0, nota: 0, sonHava: -9, yuk: 0, uzSn: Kamera.parmak ? 2.6 : sik((kayit.uzun || 2) * 1.45, 2.2, 8), mola: Kamera.parmak ? 5 : MOLA, amca: 0, tut: null };
    if (gez) { S.gun = .6; mesaj(kayit.tarh.length > 1 ? 'Kaydır, çiçeklere dokun' : 'Çiçeklere dokun', 2600); return; }
    mesaj(Kamera.parmak ? 'Parmağını basılı tut!' : 'Uzun uzun üfle, çiçek büyüsün!', 0); Ses.arp(3);
  }
  // ---- oyunun kuralları ----
  // top kaybolduysa sorulacak an mı? Molada boru zaten inik, orada sorulmaz.
  const araNe = () => S.evre === 'hazir' || S.evre === 'tur' && S.sayi < UFLEME || S.evre === 'mola' && S.hazirDe;
  function uyar() { S.uyari = true; if (S.havada) indi(S.kayip); Oyun.arat(ayna, true); mesaj('Topu sepete koy, halkaya getir', 0); }
  function top_(d, t) {
    if (!S || !calis || S.evre === 'gez') return; S.d = d;
    if (d.evre === 'kayip' || d.evre === 'ara' || d.evre === 'aday') { if (!S.kayip) S.kayip = t; } else if (S.kayip) { S.kayip = 0; if (S.uyari) { S.uyari = false; Oyun.arat(ayna, false); if (S.evre === 'tur') mesaj('Buldum, devam!', 1200); else mesaj('Buldum, hazırsan üfle!', 0); } }
    const h = d.havada && !S.uyari; if (h && !S.havada) kalkti(t); else if (!h && S.havada) indi(t); if (S.havada) S.sure = Math.max(0, t - S.bas - (d.inik || 0)); // kısa inişler üflemeye katılmaz ama onu bölmez de
  }
  const yuva = () => S.tur * UFLEME + S.sayi;
  function kalkti(t) {
    S.havada = true; S.bas = t; S.sure = 0; if (S.evre === 'mola' && S.an > S.mola) yeniTur(); if (S.evre === 'hazir') S.evre = 'tur'; if (S.evre !== 'tur' || S.sayi >= UFLEME) return;
    mesaj(''); const y = yuva(); S.tam = false; S.buyu = { y, s: S.sekil[y], c: S.renk[y], h: .12, ac: 0 };
  }
  const boyu = sn => .2 + .8 * sik(sn / S.uzSn) ** .8;
  function indi(t) {
    const sn = S.sure; S.havada = false; if (S.evre !== 'tur' || !S.buyu) return; S.sonHava = S.t;
    if (sn < .35 && ++S.ufak % 3) { mesaj(['Hop!', 'Oldu bile!', 'Püf!'][S.ufak % 3], 900); S.cek = S.buyu; S.buyu = null; return; }
    S.uf.push(+sn.toFixed(1)); ekle(boyu(sn), sn);
  }
  function ekle(h, sn) {
    const q = S.buyu, k = [q.y, q.s, q.c, +h.toFixed(2)]; S.buyu = null; kayit.tarh[S.b].c.push(k); yaz(); S.can[S.b + '-' + q.y] = { ac: 0, z: 0, konus: 0 }; S.sayi++; S.selam = 1;
    const [x, y] = bas_(S.b, k); parla(x, y, q.c, 14); Ses.arp(sn > 1 ? 4 : 2); mesaj(h > .97 ? 'Kocaman oldu!' : ['Açtı!', 'Ne güzel!', 'Bir tane daha!', 'Mis gibi!'][(S.sayi - 1) % 4], 1300);
    setTimeout(() => { if (S && S.can[S.b + '-' + q.y]) konus(S.b, k); }, 260);
  }
  let sonGun = -1;
  function konus(b, k) { let n; do n = Math.random() * GUNAY.length | 0; while (n === sonGun); sonGun = n; Ses.soyle(GUNAY[n], kar(1.24, .88, k[3])); const q = S.can[b + '-' + k[0]] || (S.can[b + '-' + k[0]] = { ac: 1, z: 0, konus: 0 }); q.konus = .85; q.z = 1; }
  function parla(x, y, r, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = kis * (.3 + Math.random() * .5); S.parca.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - kis * .25, a: Math.random() * 6, o: 1.4, r: kis * (.014 + Math.random() * .01), k: r }); } }
  function varis() { S.evre = 'varis'; S.an = 0; mesaj(''); S.amca = 1; Ses.soyle('gungun'); setTimeout(() => { if (S && S.evre === 'varis') { S.koro = 1.7; Ses.soyle('b-gunler'); } }, 1750); }
  function mola() {
    S.an = 0; S.sayi = 0; S.tur++; S.amca = 0; if (S.tur >= TUR) { bitir(); return; } S.evre = 'mola';
    panel(`<h2>Mola!</h2><p>${Kamera.parmak ? 'Parmağını çek.' : 'Boruyu indir, normal nefes al.'} Bulut çiçekleri suluyor.</p><div class="sayac"><i></i></div>`); el.querySelector('.sayac i').style.animationDuration = S.mola + 's'; const tur = S.tur; setTimeout(() => S && S.evre === 'mola' && S.tur === tur && Ses.soyle(tur === 1 ? 'b-selam' : 'beklerim'), 1100);
  }
  function yeniTur() { S.evre = 'tur'; S.hazirDe = false; S.tohum = [0, 0, 0, 0]; panel(''); }
  function bitir() {
    const T = kayit.tarh[S.b], uzun = Math.max(0, ...S.uf); S.evre = 'son'; S.an = 0; ayna.hidden = true; T.z = kayit.tarh.filter(b => b.z !== undefined).length % KONUK.length;
    if (!Kamera.parmak) { kayit.uzun = +kar(kayit.uzun || uzun, uzun, .5).toFixed(2); kayit.enUzun = Math.max(kayit.enUzun || 0, uzun); kayit.kez = (kayit.kez || 0) + 1; } yaz();
    const geri = Math.min(3, S.b); S.gezi = geri ? { n: geri, sn: 1.6 + geri * 1.1 } : null; const son = 3000 + (S.gezi ? S.gezi.sn * 1000 : 0); mesaj(KONUK[T.z][1] + ' bahçene geldi!', 2600); S.amca = 1; setTimeout(() => S && S.evre === 'son' && Ses.soyle('b-gozlerim'), 700); setTimeout(() => S && S.evre === 'son' && Ses.soyle('b-mutlu'), 2700);
    setTimeout(() => {
      if (!S || S.evre !== 'son') return; panel(`<h2>Bahçen büyüdü!</h2><p>${Kamera.parmak ? 'Çiçeklere dokun, sana selam versinler.' : 'Bugünlük bu kadar yeter. Çiçeklere dokun, sana selam versinler.'}</p><p class="kucuk">Bahçede ${toplam()} çiçek var. ${Kamera.parmak ? 'En uzun basış' : 'Bugünün en uzun nefesi'} ${uzun.toFixed(1).replace('.', ',')} saniye.</p><div class="dugmeler"><button type="button" class="ana">Ana ekran</button><button type="button" class="tekrar">Bir daha</button></div>`, 'alt');
      el.querySelector('.ana').onclick = cik; el.querySelector('.tekrar').onclick = () => { if (!Kamera.acik) { kapat(); Oyun.ac(NefesBahce, 'top'); return; } ayna.hidden = Kamera.parmak; panel(''); basla(); };
    }, son);
    setTimeout(() => { if (S && S.evre === 'son' && !Kamera.parmak) Kamera.kapat(); }, 90000); // unutulursa kamera açık kalmasın
  }
  function ilerle(dt) {
    S.t += dt; S.an += dt; const h = S.havada && S.evre === 'tur' && !!S.buyu, serbest = S.evre === 'gez' || S.evre === 'son';
    if (S.uyari && !araNe()) { S.uyari = false; Oyun.arat(ayna, false); } if (S.kayip && !S.uyari && araNe() && performance.now() / 1000 - S.kayip > 2.2) uyar();
    if (S.evre === 'tur') { if (h && S.buyu) { S.buyu.h += (boyu(S.sure) - S.buyu.h) * (1 - Math.exp(-dt * 9)); if (S.sure > S.uzSn && !S.tam) { S.tam = true; Ses.arp(5); } } if (S.sayi >= UFLEME && S.t - S.sonHava > 1.7) varis(); }
    else if (S.evre === 'varis') { if (S.an > 3.8) mola(); }
    else if (S.evre === 'mola' && S.an > S.mola && !S.hazirDe) { S.hazirDe = true; panel(''); if (S.havada) kalkti(performance.now() / 1000); else mesaj(Kamera.parmak ? 'Hazırsan dokun!' : 'Hazırsan üfle!', 0); if (S.kayip) S.kayip = performance.now() / 1000 + .8; /* boruyu kaldırmasına vakit tanı */ }
    if (S.cek) { S.cek.h -= dt * .5; if (S.cek.h < .05) S.cek = null; }
    for (let i = 0; i < UFLEME; i++) S.tohum[i] = Math.min(1, S.tohum[i] + dt * 2.2 * (S.evre === 'tur' || S.evre === 'hazir' || S.hazirDe ? 1 : 0));
    const gh = S.evre === 'gez' ? .6 : S.evre === 'son' ? 3 : S.tur + (S.evre === 'mola' ? 0 : S.sayi / UFLEME * .5); S.gun += (gh - S.gun) * (1 - Math.exp(-dt * .9)); S.esinti += ((h ? 1 : 0) - S.esinti) * (1 - Math.exp(-dt * 4)); S.yuk += ((S.evre === 'son' ? 1 : 0) - S.yuk) * (1 - Math.exp(-dt * 1.6));
    S.koro = Math.max(0, (S.koro || 0) - dt); S.selam = Math.max(0, (S.selam || 0) - dt); S.amcaY = kar(S.amcaY || 0, S.amca || h && S.sure > 1.2 ? 1 : 0, 1 - Math.exp(-dt * 5));
    if (h) { S.notaT -= dt; if (S.notaT <= 0) { S.notaT = .26; const g = [0, 2, 4, 7, 9], b = S.nota++; Ses.tin(294 * 2 ** ((g[b % 5] + 12 * Math.min(2, b / 5 | 0)) / 12), .12); } Ses.ruzgar(.08 + .1 * sik(S.sure / 2)); if (Math.random() < dt * 9) S.yel.push({ x: -40, y: H * (.32 + Math.random() * .45), v: W * (.7 + Math.random() * .5), l: W * (.12 + Math.random() * .16), t: Math.random() * 6 }); if (Math.random() < dt * 5) S.parca.push({ x: -10, y: H * (.3 + Math.random() * .4), vx: W * .45, vy: -kis * .05, a: 0, o: 2.6, r: kis * .011, k: -1 }); } else { S.nota = 0; Ses.ruzgar(0); }
    for (const q of S.yel) q.x += q.v * dt; S.yel = S.yel.filter(q => q.x < W + 80); for (const p of S.parca) { p.x += p.vx * dt; p.y += p.vy * dt + (p.k < 0 ? Math.sin(S.t * 3 + p.x * .02) * kis * .1 * dt : 0); if (p.k >= 0) { p.vy += kis * .9 * dt; p.vx *= Math.exp(-dt * 1.4); } p.a += dt * 3; p.o -= dt; } S.parca = S.parca.filter(p => p.o > 0 && p.y < H + 20 && p.x < W + 20);
    for (const k in S.can) { const q = S.can[k]; q.ac = Math.min(1, q.ac + dt * 1.7); q.z = Math.max(0, q.z - dt * 1.6); q.konus = Math.max(0, q.konus - dt); }
    // görünüş: gezinti ya da parmakla kaydırma
    if (S.gezi && S.an > 2.4 && !S.tut) { const u = (S.an - 2.4) / S.gezi.sn; S.cam = S.b - S.gezi.n * Math.sin(sik(u) * Math.PI); if (u >= 1) S.gezi = null; }
    else if (serbest && !S.tut) { S.camH *= Math.exp(-dt * 3); S.cam += S.camH * dt; const r = sik(Math.round(S.cam + S.camH * .15), 0, S.b); if (Math.abs(S.camH) < .8) S.cam += (r - S.cam) * (1 - Math.exp(-dt * 5)); S.cam = sik(S.cam, -.12, S.b + .12); }
  }
  // ---- yerler ----
  const zem = r => H * (yatay ? [.67, .79, .93] : [.69, .8, .925])[r] - S.yuk * H * (yatay ? .0 : .19), olc = r => [.84, .97, 1.1][r], boyH = r => H * (yatay ? .43 : .33) * [1, .98, .93][r];
  const xi = (b, y) => (b - S.cam + SIRA_X[y / 4 | 0][y % 4] + Math.sin(b * 7.3 + y * 4.1) * .018) * W, salla = (b, y, l) => (Math.sin(S.t * 1.3 + b * 2 + y * 1.7) * .035 + S.esinti * (.13 + .03 * Math.sin(S.t * 7 + y)) + (S.selam || S.koro ? Math.sin(S.t * 9 + y) * .03 : 0)) * l;
  function bas_(b, k) { const r = k[0] / 4 | 0, l = boyH(r) * k[3], q = S.can[b + '-' + k[0]]; return [xi(b, k[0]) + salla(b, k[0], l), zem(r) - l - (q ? Math.sin(q.z * Math.PI) * kis * .05 : 0)]; }
  // ---- çizim ----
  function cicek(b, [y, s, r, h], q, buyuyen) {
    const sr = y / 4 | 0, o = olc(sr), X = xi(b, y), Y = zem(sr); if (X < -W * .25 || X > W * 1.25) return; const l = boyH(sr) * h, sw = salla(b, y, l), zip = q ? Math.sin(q.z * Math.PI) * kis * .05 : 0, tx = X + sw, ty = Y - l - zip, mx = X - sw * .15 + Math.sin(b * 3 + y * 5) * l * .07, my = Y - l * .52, en = kis * .024 * o;
    c.lineCap = 'round'; for (const [w, st] of [[en + kis * .022, '#faf7f0'], [en + kis * .011, '#1a1c3c'], [en, sap]]) { c.lineWidth = w; c.strokeStyle = st; c.beginPath(); c.moveTo(X, Y); c.quadraticCurveTo(mx, my, tx, ty); c.stroke(); }
    const yp = (u, yon, bo) => { if (bo < .1) return; const v = 1 - u, px = v * v * X + 2 * v * u * mx + u * u * tx, py = v * v * Y + 2 * v * u * my + u * u * ty, w = kis * .125 * o * bo, i = RES['c-yaprak'], hh = w * i.height / i.width; c.save(); c.translate(px, py); c.scale(yon, 1); c.rotate(Math.sin(S.t * 1.6 + y + u * 4) * .08 - S.esinti * .15 * yon); c.drawImage(i, -w * .05, -hh * .84, w, hh); c.restore(); };
    yp(.3, -1, sik(h * 2.4 - .3)); yp(.5, 1, sik(h * 2 - .5)); if (h > .75) yp(.68, -1, sik(h * 4 - 3));
    const a = buyuyen ? 0 : q ? q.ac : 1, hs = kis * .235 * o * (.86 + .24 * h) * (buyuyen ? .42 + .16 * h : .5 + .5 * yay(sik(a * 1.5))), kon = q && q.konus > 0 || S.koro > 0; c.save(); c.translate(tx, ty); c.rotate(sw / l * .9 + (buyuyen ? Math.sin(S.t * 14) * .06 : 0) + (kon ? Math.sin(S.t * 12 + y) * .08 : 0));
    const bir = (sira, z) => c.drawImage(RES['c-bas'], s * HU, sira * HU, HU, HU, -z / 2, -z / 2, z, z);
    if (a < 1) bir(KALEM, hs); if (a > 0) { if (a < .6) { c.save(); c.beginPath(); c.arc(0, 0, hs * .75 * sik(a / .55), 0, 7); c.clip(); bir(r, hs); c.restore(); } else bir(r, hs); if (a > .3) yuz(YUZ[s][0] * hs, YUZ[s][1] * hs, hs * sik((a - .3) * 3), y, kon, b); }
    c.restore();
  }
  function yuz(x, y, z, n, kon, b) { // iki göz, bir gülücük
    const t = S.t, kirp = (t + n * .77 + b) % 4.3 < .12, mut = (n + b) % 3 === 1; c.strokeStyle = c.fillStyle = '#281a14'; c.lineCap = 'round'; c.lineWidth = z * .026;
    for (const g of [-1, 1]) { const X = x + g * z * .078; if (kirp || mut && !kon) { c.beginPath(); c.moveTo(X - z * .042, y + z * .008); c.quadraticCurveTo(X, y - (kirp ? -z * .02 : z * .062), X + z * .042, y + z * .008); c.stroke(); } else { c.beginPath(); c.ellipse(X, y - z * .006, z * .03, z * .044, 0, 0, 7); c.fill(); } }
    if (kon) { c.fillStyle = '#7a2030'; c.beginPath(); c.ellipse(x, y + z * .085, z * .042, z * (.02 + .035 * Math.abs(Math.sin(t * 13 + n))), 0, 0, 7); c.fill(); } else { c.beginPath(); c.moveTo(x - z * .046, y + z * .062); c.quadraticCurveTo(x, y + z * .105, x + z * .046, y + z * .062); c.stroke(); }
  }
  const resim = (ad, x, y, w, aci = 0, alt = false, yon = 1) => { const i = RES[ad], h = w * i.height / i.width; c.save(); c.translate(x, y); c.scale(yon, 1); if (aci) c.rotate(aci); c.drawImage(i, -w / 2, alt ? -h : -h / 2, w, h); c.restore(); };
  function ciz() {
    const t = S.t, i = Math.min(2, S.gun | 0), u = sik(S.gun - i), rn = k => 'rgb(' + GOK[i][k].map((v, j) => Math.round(kar(v, GOK[i + 1][k][j], u))).join() + ')', tep = H * (yatay ? .55 : .585) - S.yuk * H * (yatay ? 0 : .19);
    const g = c.createLinearGradient(0, 0, 0, tep + 60); g.addColorStop(0, rn(0)); g.addColorStop(1, rn(1)); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!desen) { desen = c.createPattern(RES['u-doku'], 'repeat'); sap = c.createPattern(RES['c-sap'], 'repeat'); } c.save(); c.globalAlpha = .55; c.fillStyle = desen; c.fillRect(0, 0, W, tep + 60); c.restore();
    // güneş doğudan batıya gider, sonda çayırın arkasına iner
    const gu = sik(S.gun / 3), gx = W * kar(.4, .56, gu) - S.yuk * W * .22, gy = kar(H * (yatay ? .17 : .145), tep - kis * .06, sik((S.gun - 2.1) / .9)) - Math.sin(gu * Math.PI) * H * .02; resim('u-gunes-' + (S.gun > 2.7 ? 'c' : S.evre === 'mola' && S.tur === 2 && S.an > 1.1 && S.an < 3.4 ? 'a' : 'b'), gx, gy, kis * .36, Math.sin(t * .5) * .1);
    if (S.evre === 'mola' && S.an > S.mola * .55 || S.evre === 'son' || S.gok_) { S.gok_ = Math.min(1, (S.gok_ || 0) + .01); if (S.evre === 'tur') S.gok_ = Math.max(0, S.gok_ - .02); const R = Math.min(W * .62, H * .42); c.save(); c.globalAlpha = .55 * S.gok_; c.lineWidth = R * .055; ['#e8584f', '#f5a34a', '#f7d84f', '#6cc04a', '#5b9be0', '#9a7ad6'].forEach((r, k) => { c.strokeStyle = r; c.beginPath(); c.arc(W * .55, tep + R * .25, R * (1 - k * .055), Math.PI, 0); c.stroke(); }); c.restore(); }
    const bk = (S.cam * W * .35); for (const [ad, x, y, b, v] of [['bulut0', .15, .13, .32, 6], ['bulut1', .7, .2, .26, 9], ['bulut0', 1.1, .34, .24, 5]]) resim(ad, ((x * W + t * v - bk) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * .25, H * y, kis * b);
    // Günebakan Amca çayırın arkasından bakar, demetiyle selam verir
    { const w = kis * .36, x = W * (yatay ? .8 : .79), y = tep + kis * .3 - S.amcaY * kis * .2, h = w * 744 / 470, dw = w * .62, di = RES.demet; c.save(); c.translate(x, y); c.rotate(Math.sin(t * (S.amcaY > .4 ? 5 : 1.3)) * .04); c.save(); c.translate(w * .4, -h * .64); c.rotate(.12 + Math.sin(t * (S.amcaY > .4 ? 8 : 2)) * .12); c.drawImage(di, -dw / 2, -dw * di.height / di.width * .96, dw, dw * di.height / di.width); c.restore(); c.drawImage(RES['u-amca-' + (S.evre === 'mola' && S.an > 6 ? (S.an % 5 < 3 ? 'uyu' : 'dur') : S.amcaY > .4 ? (S.t % 1.4 < .7 ? 'uc' : 'vay') : 'dur')], -w / 2, -h, w, h); c.restore(); }
    // çayır: aynalanarak yan yana dizilir, dikiş görünmez
    { const tw = Math.max(W, kis * 2.2) * 1116 / 2000, th = H - tep + 40 + S.yuk * H * .2, a = S.cam * W, n0 = Math.floor(a / tw); for (let n = n0; n * tw - a < W; n++) { c.save(); c.translate(n * tw - a, tep - th * .02); if (n % 2) { c.translate(tw, 0); c.scale(-1, 1); } c.drawImage(RES.cayir, 606, 0, 1116, RES.cayir.height, 0, 0, tw + 1, th); c.restore(); } } // 606 dip, 1722 tepe: aynalı dikişte köşe olmaz
    const b0 = Math.max(0, Math.floor(S.cam - .3)), b1 = Math.min(S.b, Math.ceil(S.cam + .3));
    for (let r = 0; r < 3; r++) {
      for (let b = b0; b <= b1; b++) { const T = kayit.tarh[b]; if (!T) continue;
        if (r === S.tur && b === S.b && ['hazir', 'tur', 'mola'].includes(S.evre)) for (let k = 0; k < UFLEME; k++) { const f = S.tohum[k], y = r * 4 + k; if (k < S.sayi || f <= 0) continue; const sira = k === S.sayi && !S.buyu && !S.havada, w = kis * .15 * olc(r) * yay(f); resim('c-toprak', xi(b, y), zem(r) - (sira ? Math.abs(Math.sin(t * 3)) * kis * .012 : 0), w * (sira ? 1.06 : .94)); if (sira) filiz(xi(b, y), zem(r) - w * .22, w); }
        for (const k of T.c) if ((k[0] / 4 | 0) === r) cicek(b, k, S.can[b + '-' + k[0]]);
        if (b === S.b) for (const q of [S.buyu, S.cek]) if (q && (q.y / 4 | 0) === r) { cicek(b, [q.y, q.s, q.c, Math.max(.06, q.h)], null, true); resim('c-toprak', xi(b, q.y), zem(r) + kis * .012, kis * .15 * olc(r)); }
        if (r === 2) tabela(b, T); if (T.z !== undefined && (r === 1 || KONUK[T.z][2] && r === 2)) konuk(b, T, r); }
    }
    for (const q of S.yel) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = Math.max(2.5, kis * .009); c.lineCap = 'round'; c.beginPath(); const y = q.y + Math.sin(q.x * .01 + q.t) * 8; c.moveTo(q.x - q.l, y); c.bezierCurveTo(q.x - q.l * .6, y - 14, q.x - q.l * .2, y + 10, q.x, y - 6); c.bezierCurveTo(q.x + 16, y - 16, q.x + 6, y - 34, q.x - 8, y - 22); c.stroke(); }
    if (S.evre === 'mola') yagmur(t);
    for (const p of S.parca) { c.save(); c.globalAlpha = sik(p.o * 1.5); c.translate(p.x, p.y); if (p.k < 0) { c.rotate(.5 + Math.sin(t * 2 + p.y) * .3); c.strokeStyle = '#faf7f0'; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, p.r * 3.4); c.lineTo(0, 0); for (let a = 0; a < 7; a++) { const z = -1.57 + (a - 3) * .36; c.moveTo(0, 0); c.lineTo(Math.cos(z) * p.r * 2, Math.sin(z) * p.r * 2); } c.stroke(); } else { c.rotate(p.a); c.fillStyle = ['#f2c230', '#f0569a', '#f0603a', '#3fa4f0', '#9a62f0', '#3fd0b4'][p.k]; c.strokeStyle = '#faf7f0'; c.lineWidth = p.r * .5; c.beginPath(); c.ellipse(0, 0, p.r, p.r * .6, 0, 0, 7); c.stroke(); c.fill(); } c.restore(); }
  }
  function filiz(x, y, w) { const s = Math.sin(S.t * 3) * .12; c.save(); c.translate(x, y); c.rotate(s); c.lineCap = 'round'; for (const [q, r] of [[w * .17, '#faf7f0'], [w * .1, '#1a1c3c'], [w * .05, '#4aa84a']]) { c.lineWidth = q; c.strokeStyle = r; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -w * .2); c.moveTo(0, -w * .18); c.quadraticCurveTo(-w * .12, -w * .2, -w * .17, -w * .34); c.moveTo(0, -w * .18); c.quadraticCurveTo(w * .12, -w * .2, w * .17, -w * .34); c.stroke(); } c.restore(); }
  function tabela(b, T) { const w = kis * .23, x = (b - S.cam + .115) * W, y = zem(2) + kis * .02, i = RES['c-tabela'], h = w * i.height / i.width; if (x < -w || x > W + w) return; c.save(); c.translate(x, y); c.rotate(-.03); c.drawImage(i, -w / 2, -h, w, h); const [, a, g] = T.g.split('-'); c.fillStyle = '#4a2c18'; c.font = `400 ${Math.round(w * .2)}px Patrick`; c.textAlign = 'center'; c.fillText(+g + ' ' + ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'][a - 1], 0, -h * .68); c.restore(); }
  function konukYer(b, T, r) { const t = S.t, gel = b === S.b && S.evre === 'son' ? yum(sik((S.an - .3) / 2.2)) : 1, ucan = KONUK[T.z][2], w = kis * .19; if (ucan) { const u = t * .55 + b; return [(b - S.cam + kar(1.2, .5 + .3 * Math.sin(u), gel)) * W, zem(1) - boyH(1) * (.62 + .26 * Math.sin(u * 1.9)), w, Math.cos(u) > 0 ? -1 : 1]; } const u = t * .12 + b * 2; return [(b - S.cam + kar(1.2, .52 + .2 * Math.sin(u), gel)) * W, zem(1) + (zem(2) - zem(1)) * .5 - Math.abs(Math.sin(t * (KONUK[T.z][0] === 'kurbaga' ? 2.6 : 5))) * kis * (KONUK[T.z][0] === 'kurbaga' ? .05 : .008), w, gel < 1 || Math.cos(u) < 0 ? 1 : -1]; }
  function konuk(b, T, r) { if (b === S.b && S.evre !== 'son' && S.evre !== 'gez' || KONUK[T.z][2] && r === 1) return; const [x, y, w, yon] = konukYer(b, T, r); resim('z-' + KONUK[T.z][0], x, y - Math.sin((S.konukZ || 0) * Math.PI) * kis * .08, w, KONUK[T.z][2] ? Math.sin(S.t * 9) * .1 : 0, !KONUK[T.z][2], yon); if (S.konukZ) S.konukZ = Math.max(0, S.konukZ - .025); }
  function yagmur(t) { const u = sik(S.an / S.mola), x = W * kar(-.35, 1.35, u), w = Math.min(W * .62, kis * .8), y = H * (yatay ? .3 : .4); c.strokeStyle = 'rgba(70,140,220,.8)'; c.lineWidth = Math.max(2.5, kis * .008); c.lineCap = 'round'; c.beginPath(); for (let n = 0; n < 34; n++) { const X = x + (((n * .618) % 1) - .5) * w * .86, q = (t * 1.5 + n * .37) % 1, Y = y + w * .1 + q * (zem(2) - y - w * .1); c.moveTo(X, Y); c.lineTo(X - 2, Y + kis * .035); } c.stroke(); resim('u-bulut', x, y, w, Math.sin(t) * .02); }
  function mesaj(m, ms = 0) { const q = el.querySelector('.mesaj'); clearTimeout(mesaj.z); q.textContent = m; q.classList.remove('gel'); if (m) { void q.offsetWidth; q.classList.add('gel'); if (ms) mesaj.z = setTimeout(() => q.textContent = '', ms); } }
  function panel(h, sinif = '') { const p = el.querySelector('.panel'); p.className = 'panel ' + sinif; p.innerHTML = h; p.hidden = !h; if (h) mesaj(''); }
  function boyutla() { const o = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; yatay = W > H * 1.05; kis = Math.min(W, H * .62, 620); tuval.width = W * o; tuval.height = H * o; c.setTransform(o, 0, 0, o, 0, 0); c.imageSmoothingQuality = 'high'; desen = null; guv = parseFloat(getComputedStyle(el).paddingTop) || 0; const b = ayna.getBoundingClientRect(); ayna.width = b.width * o; ayna.height = b.height * o; }
  function kare(ms) {
    if (!calis) return; const t = ms / 1000, dt = sik(t - once, .001, .05); once = t; ilerle(dt); if (!calis) return; ciz();
    if (!ayna.hidden && !Kamera.parmak && Kamera.acik) { Oyun.aynaCiz(ayna, ac_, t); } requestAnimationFrame(kare);
  }
  function dokun(x, y) { // çiçeğe ya da konuğa dokununca selam verir
    let en = null, u = kis * .17; for (let b = Math.max(0, Math.floor(S.cam - .3)); b <= Math.min(S.b, Math.ceil(S.cam + .3)); b++) { const T = kayit.tarh[b]; for (const k of T.c) { const [X, Y] = bas_(b, k), q = Math.hypot(x - X, y - Y); if (q < u) { u = q; en = [b, k]; } } if (T.z !== undefined) { const [X, Y, w] = konukYer(b, T), q = Math.hypot(x - X, y - (Y - (KONUK[T.z][2] ? 0 : w * .35))); if (q < u * .8) { S.konukZ = 1; Ses.arp(3); return; } } }
    if (en) konus(...en);
  }
  async function ac(kap, gez) {
    el = kap; el.innerHTML = '<canvas class="sahne-t"></canvas><canvas class="ayna sagust"></canvas><p class="mesaj" role="status"></p><div class="panel" hidden></div><button type="button" class="geri" aria-label="Ana ekrana dön"></button>';
    tuval = el.querySelector('.sahne-t'); c = tuval.getContext('2d'); ayna = el.querySelector('.ayna'); ac_ = ayna.getContext('2d'); el.querySelector('.geri').onclick = cik; ayna.onclick = e => Oyun.aynaDokun(ayna, e, () => S && araNe() && !S.uyari && S.kayip && uyar());
    const serbest = () => S && (S.evre === 'gez' || S.evre === 'son');
    tuval.onpointerdown = e => { Ses.uyan(); if (serbest()) { S.tut = { x: e.clientX, y: e.clientY, x0: e.clientX, c: S.cam, t: performance.now() }; S.camH = 0; try { tuval.setPointerCapture(e.pointerId); } catch (h) {} } else if (Kamera.parmak) Kamera.basim(true); };
    tuval.onpointermove = e => { if (!S || !S.tut) return; const dx = (e.clientX - S.tut.x) / W, n = performance.now(); S.gezi = null; S.cam = sik(S.cam - dx, -.12, S.b + .12); S.camH = kar(S.camH, -dx / Math.max(.008, (n - S.tut.t) / 1000), .4); S.tut.x = e.clientX; S.tut.t = n; };
    for (const o of ['pointerup', 'pointercancel', 'pointerleave']) tuval.addEventListener(o, e => { if (Kamera.parmak) Kamera.basim(false); if (S && S.tut) { const q = S.tut; S.tut = null; if (Math.abs(e.clientX - q.x0) < 9) { S.camH = 0; if (o === 'pointerup') dokun(e.clientX, e.clientY); } else if (performance.now() - q.t > 90) S.camH = 0; } });
    await yukle(); boyutla(); ayna.hidden = !!gez || Kamera.parmak; addEventListener('resize', boyutla); calis = true; basla(gez); Kamera.dinle = top_; once = performance.now() / 1000; requestAnimationFrame(kare);
  }
  function kapat() { calis = false; S = null; Ses.ruzgar(0); removeEventListener('resize', boyutla); Kamera.dinle = null; clearTimeout(mesaj.z); }
  function cik() { kapat(); Oyun.kapat(); }
  return { ac, kapat, yukle, gez: () => toplam() > 0, get S() { return S; } };
})();
