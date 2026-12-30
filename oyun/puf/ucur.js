/* Günebakan'ı Uçur. Top havada kaldıkça Günebakan Amca yükselir, düşünce yumuşakça süzülür.
   Üç tur, her turda en çok dört üfleme, turların arasında mola. Kaybetmek yok: dört üfleme bitince rüzgâr amcayı durağa taşır. */
const Ucur = (() => {
  const TUR = 3, UFLEME = 4, MOLA = 15, BOY = 3.2; // BOY: bir turun yüksekliği (ekran)
  const RES = {}, ADLAR = ['u-amca-dur', 'u-amca-uc', 'u-amca-vay', 'u-amca-in', 'u-amca-uyu', 'demet', 'u-gunes-a', 'u-gunes-b', 'u-gunes-c', 'u-ay', 'u-yildiz', 'u-kedi-a', 'u-kedi-b', 'u-bulut', 'u-ucurtma', 'u-doku', 'bulut0', 'bulut1', 'kuslar', 'cayir', 'cancan-a', 'cancan-b', 'cicek0', 'cicek1', 'cicek2', 'cicek3', 'cicek4', 'cicek0-c', 'cicek1-c', 'cicek2-c', 'cicek3-c', 'cicek4-c'];
  const yukle = () => Promise.all(ADLAR.map(a => RES[a] ? 0 : new Promise((r, x) => { const i = new Image(); i.onload = () => { RES[a] = i; r(); }; i.onerror = () => x(new Error('resim: ' + a)); i.src = 'img/' + a + '.webp'; })));
  // gökyüzü: yükseklik -> üst renk, alt renk
  const GOK = [[0, [120, 196, 240], [205, 234, 248]], [2.4, [70, 156, 226], [128, 200, 242]], [3.7, [84, 146, 226], [186, 190, 236]], [4.8, [150, 134, 214], [255, 178, 172]], [6.2, [240, 134, 110], [255, 206, 120]], [7.6, [96, 66, 150], [236, 130, 130]], [9.4, [20, 26, 78], [58, 60, 140]], [12, [14, 18, 60], [30, 36, 104]]];
  const kar = (a, b, u) => a + (b - a) * u, sik = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), yum = u => u * u * (3 - 2 * u);
  function renk(A) { let i = 0; while (i < GOK.length - 2 && A > GOK[i + 1][0]) i++; const u = sik((A - GOK[i][0]) / (GOK[i + 1][0] - GOK[i][0])), f = k => 'rgb(' + GOK[i][k].map((v, j) => Math.round(kar(v, GOK[i + 1][k][j], u))).join() + ')'; return [f(1), f(2)]; }
  // yol üstündekiler: ad, x (-1..1), yükseklik, derinlik (1 = amcayla aynı), boy (ekranın kısa kenarına oran)
  const YOL = [['bulut0', -.62, .75, .7, .34], ['bulut1', .7, 1.2, .8, .3], ['u-ucurtma', .62, 1.75, 1, .2], ['bulut1', -.75, 2.1, .6, .26], ['bulut0', .5, 2.7, .75, .36], ['bulut0', -.6, 3.9, .8, .38], ['bulut1', .66, 4.4, .7, .3], ['bulut1', -.3, 5.1, .55, .24], ['bulut0', .72, 5.5, .85, .34], ['bulut1', -.7, 6.9, .75, .3], ['u-yildiz', .6, 7.5, .6, .1], ['u-yildiz', -.55, 7.9, .7, .12], ['u-yildiz', .2, 8.3, .5, .08], ['u-yildiz', .75, 8.6, .75, .12], ['u-yildiz', -.8, 8.9, .6, .09], ['u-yildiz', -.35, 9.5, .7, .11], ['u-yildiz', .45, 9.8, .6, .08], ['u-yildiz', -.7, 10.1, .8, .12]];
  const SUZEN = [[1.35, -.5, 0], [2.35, .55, 2], [4.75, .5, 4], [5.6, -.55, 1], [7.3, -.5, 5]]; // kuşlar: yükseklik, x, tür
  const DURAK = [0, BOY, BOY * 2, BOY * 3];
  let el, tuval, c, ayna, ac_, W, H, kis, S = null, calis = false, once = 0, kayit = {};
  try { kayit = JSON.parse(localStorage.getItem('puf-ucur')) || {}; } catch (e) {}

  function basla() {
    S = { evre: 'hazir', tur: 0, p: 0, taban: 0, A: 0, hiz: 0, kam: -.02, t: 0, havada: false, sure: 0, sayi: 0, ufak: 0, uf: [], dolu: [], hedef: sik(kayit.hedef || 5, 2.5, 14), cicekSn: sik((kayit.uzun || 2) * .8, 1.2, 6), an: 0, soz: 0, yaprak: [], cizgi: [], nota: 0, notaT: 0, kusSoz: {}, balon: null, ifade: 'dur', sicra: 0, cek: [0, 0, 0, 0], cicekTur: 0, sonHava: -9 };
    S.mola = Kamera.parmak ? 5 : MOLA; mesaj(Kamera.parmak ? 'Parmağını basılı tut!' : 'Üfle, topu havada tut!', 0); Ses.soyle('tutun');
  }
  // ---- oyunun kuralları ----
  // top kaybolduysa sorulacak an mı? Molada boru zaten inik, orada sorulmaz.
  const araNe = () => S.evre === 'hazir' || S.evre === 'tur' && S.sayi < UFLEME || S.evre === 'mola' && S.hazirDe;
  function uyar() { S.uyari = true; if (S.havada) indi(S.kayip); Oyun.arat(ayna, true); mesaj('Topu sepete koy, halkaya getir', 0); }
  function top_(d, t) {
    if (!S || !calis) return; S.d = d;
    if (d.evre === 'kayip' || d.evre === 'ara' || d.evre === 'aday') { if (!S.kayip) S.kayip = t; } else if (S.kayip) { S.kayip = 0; if (S.uyari) { S.uyari = false; Oyun.arat(ayna, false); if (S.evre === 'tur') mesaj('Buldum, devam!', 1200); else mesaj('Buldum, hazırsan üfle!', 0); } }
    const h = d.havada && !S.uyari;
    if (h && !S.havada) kalkti(t); else if (!h && S.havada) indi(t);
    if (S.havada) S.sure = Math.max(0, t - S.bas - (d.inik || 0)); // kısa inişler üflemeye katılmaz ama onu bölmez de
  }
  function kalkti(t) { S.havada = true; S.bas = t; S.sure = 0; if (S.evre === 'mola' && S.an > S.mola) yeniTur(); if (S.evre === 'hazir') S.evre = 'tur'; if (S.evre === 'tur') { mesaj(''); S.soylendi = 0; Ses.tin(330, .16); } }
  function indi(t) {
    const sn = S.sure; S.havada = false; if (S.evre !== 'tur' || S.sayi >= UFLEME) return; S.sonHava = S.t; // dört üflemeden sonrası sayılmaz
    if (sn < .35) { S.sicra = 1; if (++S.ufak % 3) { mesaj(['Hop!', 'Oldu bile!', 'Püf!'][S.ufak % 3], 900); return; } }
    S.uf.push(+sn.toFixed(1)); const n = S.sayi++; S.dolu[S.tur * UFLEME + n] = Math.max(.35, sik(sn / S.cicekSn)); S.cek[n] = 1;
    mesaj(sn > S.cicekSn ? 'Harika!' : ['Güzel!', 'Bir daha!', 'Uçuyor!', 'Çok iyi!'][n % 4], 1300); Ses.arp(sn > 1 ? 4 : 2);
    if (sn >= S.cicekSn) Ses.soyle('gunaydin1');
  }
  function varis() {
    if (S.havada && S.sayi < UFLEME) { S.uf.push(+S.sure.toFixed(1)); S.dolu[S.tur * UFLEME + S.sayi] = 1; S.cek[S.sayi++] = 1; } // yol havadayken bittiyse o üfleme de sayılır
    S.evre = 'varis'; S.an = 0; S.vA = S.A; S.havada = false; mesaj(''); Ses.ruzgar(.5); if (S.p >= 1) Ses.soyle('gungun'); }
  function mola() {
    S.evre = 'mola'; S.an = 0; S.sayi = 0; S.p = S.taban = 0; S.tur++; S.A = DURAK[S.tur]; S.hiz = 0; Ses.ruzgar(0); Ses.arp(5);
    if (S.tur >= TUR) { bitir(); return; }
    panel(`<h2>Mola!</h2><p>${Kamera.parmak ? 'Parmağını çek, biraz dinlen.' : 'Boruyu indir, normal nefes al.'}</p><div class="sayac"><i></i></div>`); el.querySelector('.sayac i').style.animationDuration = S.mola + 's';
    setTimeout(() => S && S.evre === 'mola' && Ses.soyle(S.tur === 1 ? 'dahahizli' : 'beklerim'), 1300);
  }
  function yeniTur() { S.evre = 'tur'; S.hazirDe = false; S.cek = [0, 0, 0, 0]; S.cicekTur = S.tur; panel(''); S.kam0 = S.kam; Ses.soyle('tutun'); }
  function bitir() {
    S.evre = 'son'; S.an = 0; ayna.hidden = true; mesaj('Aya ulaştınız!', 3400); const top = S.uf.reduce((a, b) => a + b, 0), uzun = Math.max(0, ...S.uf);
    if (!Kamera.parmak) { kayit = { hedef: +sik(kar(S.hedef, top / TUR * .95, .6), 2.5, 14).toFixed(2), uzun: +kar(kayit.uzun || uzun, uzun, .5).toFixed(2), kez: (kayit.kez || 0) + 1, son: new Date().toLocaleDateString('sv') }; try { localStorage.setItem('puf-ucur', JSON.stringify(kayit)); } catch (e) {} } // parmakla oynanan, nefes kaydına karışmaz
    setTimeout(() => S && S.evre === 'son' && Ses.soyle('buradayim'), 900);
    setTimeout(() => { if (!S || S.evre !== 'son') return; panel(`<h2>Aferin size!</h2><p>${Kamera.parmak ? 'Çok güzel uçurdun!' : 'Bugünlük bu kadar yeter.'}</p><p class="kucuk">${S.uf.length} ${Kamera.parmak ? 'uçuş' : 'üfleme'}, en uzunu ${uzun.toFixed(1).replace('.', ',')} saniye</p><div class="dugmeler"><button type="button" class="ana">Ana ekran</button><button type="button" class="tekrar">Bir daha</button></div>`, 'alt'); el.querySelector('.ana').onclick = cik; el.querySelector('.tekrar').onclick = () => { if (!Kamera.acik) { kapat(); Oyun.ac(Ucur, 'top'); return; } ayna.hidden = false; panel(''); basla(); }; }, 3600);
    setTimeout(() => { if (S && S.evre === 'son' && !Kamera.parmak) Kamera.kapat(); }, 90000); // unutulursa kamera açık kalmasın
  }
  function ilerle(dt) {
    S.t += dt; S.an += dt; const h = S.havada && S.evre === 'tur' && S.sayi < UFLEME;
    if (S.uyari && !araNe()) { S.uyari = false; Oyun.arat(ayna, false); } if (S.kayip && !S.uyari && araNe() && performance.now() / 1000 - S.kayip > 2.2) uyar();
    if (S.evre === 'tur') {
      if (h) { if (!(S.d && S.d.inik)) S.p += dt / S.hedef * (.8 + .4 * sik(S.sure / 2)); S.taban = Math.max(S.taban, S.p - .05); S.cek[S.sayi] = sik(S.sure / S.cicekSn); if (S.sure > 1.8 && !S.soylendi) { S.soylendi = 1; Ses.soyle(['gungun', 'dusmedim', 'vaycanina'][S.uf.length % 3]); } }
      else { S.p = Math.max(S.taban, S.p - dt * .05); if (S.cek[S.sayi] && S.sayi < UFLEME) S.cek[S.sayi] = Math.max(0, S.cek[S.sayi] - dt * 1.5); }
      if (S.p >= 1 && !h || S.p >= 1.12) varis(); else if (S.sayi >= UFLEME && S.t - S.sonHava > .9) varis();
    } else if (S.evre === 'varis') { // yol dört üflemeden önce bittiyse kalan çiçekleri rüzgâr sırayla açtırır
      const n = S.cek.findIndex(q => q < 1); if (n >= 0 && S.an > .3) { S.cek[n] = Math.min(1, S.cek[n] + dt * 2.4); if (S.cek[n] === 1) { S.dolu[S.tur * UFLEME + n] = S.dolu[S.tur * UFLEME + n] || 1; Ses.tin(523 * 2 ** ([0, 4, 7, 12][n] / 12), .13); } }
      if (S.an > 2.6) mola();
    }
    else if (S.evre === 'mola' && S.an > S.mola && !S.hazirDe) { S.hazirDe = true; panel(''); if (S.havada) kalkti(performance.now() / 1000); else mesaj(Kamera.parmak ? 'Hazırsan dokun!' : 'Hazırsan üfle!', 0); if (S.kayip) S.kayip = performance.now() / 1000 + .8; /* boruyu kaldırmasına vakit tanı */ }
    const hed = S.evre === 'varis' ? kar(S.vA, DURAK[S.tur + 1], yum(sik(S.an / 2.4))) : DURAK[S.tur] + S.p * BOY * .8; const eski = S.A; S.A += (hed - S.A) * (1 - Math.exp(-dt * (S.evre === 'varis' ? 14 : 4))); S.hiz += ((S.A - eski) / dt - S.hiz) * Math.min(1, dt * 8);
    S.kam += (S.A - S.kam) * (1 - Math.exp(-dt * 3.2)); S.sicra = Math.max(0, S.sicra - dt * 1.6);
    S.ifade = S.evre === 'mola' ? (S.an % 5 < 2.6 ? 'uyu' : 'dur') : S.evre === 'son' ? (S.an % 4 < 2.8 ? 'uc' : 'vay') : S.evre === 'varis' ? 'uc' : h ? (S.sure > 1.7 ? 'vay' : 'uc') : S.t - S.sonHava < 1.4 ? 'in' : 'dur';
    // müzik topla birlikte tırmanır
    if (h || S.evre === 'varis') { S.notaT -= dt; if (S.notaT <= 0) { const g = [0, 2, 4, 7, 9], n = S.nota++; S.notaT = .19; const b = Math.floor(sik(S.p) * 6) + n % 4; Ses.tin(262 * 2 ** ((g[b % 5] + 12 * Math.floor(b / 5)) / 12), .13); } Ses.ruzgar(.1 + .12 * sik(S.sure / 2)); } else { S.nota = 0; if (S.evre !== 'varis') Ses.ruzgar(0); }
    // yapraklar ve hız çizgileri
    if ((h || S.evre === 'varis' || S.evre === 'son') && Math.random() < dt * (S.evre === 'son' ? 16 : 12)) S.yaprak.push(S.evre === 'son' ? { x: Math.random() * W, y: -10, vx: (Math.random() - .5) * 40, vy: 60 + Math.random() * 60, a: Math.random() * 6, o: 4, r: kis * (.012 + Math.random() * .012), k: Math.random() * 4 | 0 } : { x: W / 2 + kis * (.1 + Math.random() * .22), y: H * .4, vx: (Math.random() - .3) * 70, vy: 40 + Math.random() * 60 + S.hiz * H * .5, a: Math.random() * 6, o: 1.8, r: kis * (.012 + Math.random() * .012), k: 0 });
    for (const y of S.yaprak) { y.x += y.vx * dt + Math.sin(S.t * 3 + y.a) * 20 * dt; y.y += y.vy * dt; y.a += dt * 2; y.o -= dt; } S.yaprak = S.yaprak.filter(y => y.o > 0 && y.y < H + 20);
    if (S.hiz > .3 && Math.random() < dt * 18) S.cizgi.push({ x: Math.random() * W, y: -60, l: H * (.05 + Math.random() * .12), o: 1 }); for (const q of S.cizgi) { q.y += dt * H * (.5 + S.hiz * 1.8); if (q.y > H + 80) q.o = 0; } S.cizgi = S.cizgi.filter(q => q.o);
    for (const [i, k] of SUZEN.entries()) if (S.A > k[0] - .12 && S.A < k[0] + .5 && !S.kusSoz[i]) { S.kusSoz[i] = 1; const s = sozSec(); S.balon = { k: i, s: YAZI[s], t: 0 }; if (!Ses.konusuyor()) Ses.soyle('m-' + s, .97 + (i % 3) * .05); } if (S.balon && (S.balon.t += dt) > 1.6) S.balon = null;
  }
  // ---- çizim ----
  const Y = (a, d = 1) => H * .56 - (a - S.kam) * H * d;
  function resim(ad, x, y, w, aci = 0, al = 1, alt = false) { const i = RES[ad], h = w * i.height / i.width; if (y < -h || y > H + h * 1.2) return; c.save(); c.globalAlpha = al; c.translate(x, y); if (aci) c.rotate(aci); c.drawImage(i, -w / 2, alt ? -h : -h / 2, w, h); c.restore(); }
  let desen = null;
  function ciz() {
    const t = S.t, [u, a] = renk(S.kam + .1), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, u); g.addColorStop(1, a); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (!desen) desen = c.createPattern(RES['u-doku'], 'repeat'); const kay = (S.kam * H * .45) % 540, gece = sik((S.kam - 6.8) / 2); c.save(); c.globalAlpha = .62 - gece * .42; c.translate(0, kay - 540); c.fillStyle = desen; c.fillRect(0, 0, W, H + 1080); c.restore();
    // güneş ve ay
    const gu = DURAK[2]; resim('u-gunes-' + (S.evre === 'mola' && S.tur === 2 ? (S.an > 1.3 && S.an < 3.8 ? 'a' : 'c') : S.A > gu - .8 ? 'b' : 'c'), W / 2 - W * .27, Y(gu + .3, .8), kis * .42, Math.sin(t * .6) * .1);
    resim('u-ay', W / 2 + W * .24, Y(DURAK[3] + .27, .7), kis * .42, Math.sin(t * .7) * .06);
    for (const [ad, x, A, d, b] of YOL) { const yil = ad === 'u-yildiz'; resim(ad, W / 2 + x * W / 2 + Math.sin(t * .35 + A * 3) * kis * .03, Y(A, d) + Math.sin(t * .9 + A * 5) * kis * .008, kis * b, ad === 'u-ucurtma' ? .3 + Math.sin(t * 1.6) * .14 : yil ? Math.sin(t * 1.3 + A * 9) * .25 : 0, yil ? sik((S.kam - 6) / 1.2) : ad[0] === 'b' ? 1 - gece * .75 : 1); }
    // çayır
    const cw = Math.max(W, kis * 2.4), ch = cw * RES.cayir.height / RES.cayir.width, cy = Y(-.17); if (cy < H + ch) { const zip = Math.abs(Math.sin(t * 3)) * (S.havada && S.A < 1 ? 1 : 0) * kis * .04; c.drawImage(RES.cayir, 0, 380, 2000, 50, (W - cw) / 2, cy + ch * .87, cw, H); c.drawImage(RES.cayir, (W - cw) / 2, cy, cw, ch); resim(S.havada ? 'cancan-b' : 'cancan-a', W * .5 - Math.min(W * .32, kis * .5), cy + ch * .86 - zip, kis * .3, 0, 1, true); }
    // duraklar
    for (const i of [1, 2, 3]) { const y = Y(DURAK[i] - .17); if (y < -H * .4 || y > H * 1.4) continue; if (i === 1) resim(S.evre === 'mola' && S.an > 1.3 && S.an < 3.4 || S.evre === 'varis' ? 'u-kedi-b' : 'u-kedi-a', W / 2 - Math.min(W * .3, kis * .42), y - kis * .02 + Math.sin(t * 1.4) * 3, kis * .27, 0, 1, true); resim('u-bulut', W / 2, y + kis * .05, Math.min(W * 1.02, kis * 1.15), 0, 1); }
    for (const q of S.cizgi) { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = Math.max(2, kis * .007); c.lineCap = 'round'; c.beginPath(); c.moveTo(q.x, q.y); c.quadraticCurveTo(q.x + 3, q.y + q.l / 2, q.x, q.y + q.l); c.stroke(); }
    // kuşlar
    for (const [i, k] of SUZEN.entries()) {
      const x = W / 2 + k[1] * W / 2 + Math.sin(t * .7 + i * 2) * kis * .06, y = Y(k[0]) + Math.sin(t * 1.5 + i) * kis * .015, w = kis * .22, h = w * .7; if (y < -h || y > H + h) continue; const b = S.balon && S.balon.k === i ? S.balon : null, kare = (Math.sin(t * (8 + i)) > 0 ? 0 : 1) + (b && Math.sin(t * 22) > -.3 ? 2 : 0); c.drawImage(RES.kuslar, k[2] * 300, kare * 210, 300, 210, x - w / 2, y - h / 2, w, h);
      if (b) { const f = sik(b.t / .16), o = sik((1.6 - b.t) / .25); c.save(); c.globalAlpha = o; c.font = `700 ${Math.round(kis * .078)}px Mali`; const m = c.measureText(b.s).width / 2 + 10; c.translate(sik(x, m, W - m), y + h * .78); c.scale(f, f); c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = kis * .024; c.strokeStyle = '#faf7f0'; c.strokeText(b.s, 0, 0); c.fillStyle = '#d43a33'; c.fillText(b.s, 0, 0); c.restore(); }
    }
    amca(t);
    for (const y of S.yaprak) { c.save(); c.globalAlpha = sik(y.o * 1.5); c.translate(y.x, y.y); c.rotate(y.a); c.fillStyle = S.evre === 'son' ? ['#f2c230', '#f58c70', '#5b9be0', '#6cc04a'][y.k] : '#f2c230'; c.strokeStyle = '#faf7f0'; c.lineWidth = y.r * .5; c.beginPath(); c.ellipse(0, 0, y.r, y.r * .55, 0, 0, 7); c.stroke(); c.fill(); c.restore(); }
    cicekler(t);
  }
  function amca(t) {
    const w = kis * .4, h = w * 744 / 470, oturan = S.evre === 'mola' || S.evre === 'hazir', x = W / 2 + Math.sin(t * .8) * kis * .02 * (oturan ? .2 : 1) + kis * .06, y = Y(S.A) + (oturan ? 0 : Math.sin(t * 2.1) * kis * .012) - Math.sin(S.sicra * Math.PI) * kis * .06, a = Math.sin(t * 1.3) * .035 + sik(S.hiz * .12, -.1, .12);
    c.save(); c.translate(x, y); c.rotate(a); const e = 1 + sik(S.hiz * .05, -.03, .06); c.scale(1 / e, e);
    // demet elde: (el kutunun %90'ı, %36'sı) -> havada döner gibi sallanır
    const dw = w * (.62 + .03 * Math.min(12, S.dolu.filter(Boolean).length)), hiz = S.havada || S.evre === 'varis' ? 9 : 2.2; c.save(); c.translate(w * (.9 - .5), h * (.36 - .5)); c.rotate(.12 + Math.sin(t * hiz) * (hiz > 5 ? .2 : .08)); const di = RES.demet, dh = dw * di.height / di.width; c.drawImage(di, -dw / 2, -dh * .96, dw, dh); c.restore();
    c.drawImage(RES['u-amca-' + S.ifade], -w / 2, -h / 2, w, h); c.restore();
  }
  // üstteki dört çiçek: üfledikçe aşağıdan yukarı boyanır
  function cicekler(t) {
    if (S.evre === 'son') return; const n = UFLEME, b = Math.min(kis * .115, 64), ara = b * 1.18, x0 = W / 2 - ara * (n - 1) / 2, y0 = ust() + 12;
    for (let i = 0; i < n; i++) { const ad = 'cicek' + (i + S.cicekTur) % 5, q = S.cek[i], im = RES[ad], ih = b * 1.9, iw = ih * im.width / im.height, akt = i === S.sayi && S.havada, z = akt ? 1.08 + Math.sin(t * 9) * .04 : 1; c.save(); c.translate(x0 + i * ara, y0 + ih); c.scale(z, z); c.rotate(Math.sin(t * 1.5 + i) * .05); c.drawImage(RES[ad + '-c'], -iw / 2, -ih, iw, ih); if (q > 0) { c.beginPath(); c.rect(-iw, -ih * q, iw * 2, ih * q + 2); c.clip(); c.drawImage(im, -iw / 2, -ih, iw, ih); } c.restore(); }
  }
  let guv = 0; const ust = () => guv;
  function mesaj(m, ms = 0) { const q = el.querySelector('.mesaj'); clearTimeout(mesaj.z); q.textContent = m; q.classList.remove('gel'); if (m) { void q.offsetWidth; q.classList.add('gel'); if (ms) mesaj.z = setTimeout(() => q.textContent = '', ms); } }
  function panel(h, sinif = '') { const p = el.querySelector('.panel'); p.className = 'panel ' + sinif; p.innerHTML = h; p.hidden = !h; if (h) mesaj(''); }
  function boyutla() { const o = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; kis = Math.min(W, H * .62, 620); tuval.width = W * o; tuval.height = H * o; c.setTransform(o, 0, 0, o, 0, 0); c.imageSmoothingQuality = 'high'; desen = null; guv = parseFloat(getComputedStyle(el).getPropertyValue('padding-top')) || 0; const b = ayna.getBoundingClientRect(); ayna.width = b.width * o; ayna.height = b.height * o; }
  function kare(ms) {
    if (!calis) return; const t = ms / 1000, dt = sik(t - once, .001, .05); once = t; ilerle(dt); if (!calis) return; ciz();
    if (!ayna.hidden) { Oyun.aynaCiz(ayna, ac_, t); } requestAnimationFrame(kare);
  }
  async function ac(kap) {
    el = kap; el.innerHTML = '<canvas class="sahne-t"></canvas><canvas class="ayna"></canvas><p class="mesaj" role="status"></p><div class="panel" hidden></div><button type="button" class="geri" aria-label="Ana ekrana dön"></button>';
    tuval = el.querySelector('.sahne-t'); c = tuval.getContext('2d'); ayna = el.querySelector('.ayna'); ac_ = ayna.getContext('2d'); el.querySelector('.geri').onclick = cik; ayna.style.pointerEvents = Kamera.parmak ? 'none' : '';
    ayna.onclick = e => Oyun.aynaDokun(ayna, e, () => S && araNe() && !S.uyari && S.kayip && uyar());
    if (Kamera.parmak) { tuval.onpointerdown = e => { Ses.uyan(); Kamera.basim(true); }; for (const o of ['pointerup', 'pointercancel', 'pointerleave']) tuval.addEventListener(o, () => Kamera.basim(false)); }
    await yukle(); boyutla(); addEventListener('resize', boyutla); calis = true; basla(); Kamera.dinle = top_; once = performance.now() / 1000; requestAnimationFrame(kare);
  }
  function kapat() { calis = false; S = null; Ses.ruzgar(0); removeEventListener('resize', boyutla); Kamera.dinle = null; clearTimeout(mesaj.z); }
  function cik() { kapat(); Oyun.kapat(); }
  return { ac, kapat, yukle, get S() { return S; } };
})();
