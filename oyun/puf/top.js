/* Canlı Top. Ekrandaki büyük top gerçek topun hareketini izler. Üfleme sürdükçe bir kuş "Mmmm…" diye uzatır; söz tamamlanınca
   top o sözün kılığına girer: Mmmantı, Mmmuz, Mmmozart… Üç tur, her turda dört üfleme, arada mola. Kısa üfleme de söz getirir. */
const CanliTop = (() => {
  const TUR = 3, UFLEME = 4, MOLA = 15, RES = {};
  // resimlerin top merkezine göre yeri: x, y, en, boy (top yarıçapı = 1). "-a" topun arkasında durur.
  const YER = { 'k-mahvolduk': [-1.56, -1.353, 3.233, 2.107], 'k-mahvolduk-a': [-1.787, -1.913, 3.627, 2.033], 'k-makarna': [-1.353, -2.267, 2.747, 3.667], 'k-mantar': [-1.613, -1.84, 3.26, 1.78], 'k-manti': [-1.193, -1.953, 2.42, 1.913], 'k-manzara': [-1.633, -1.627, 3.3, 3.16], 'k-mayista': [-1.44, -1.627, 3.42, 1.693], 'k-maymun': [-1.213, -1.553, 2.46, 2.467], 'k-maymun-a': [-1.613, -0.593, 3.427, 1.867], 'k-mehtap': [-1.807, -1.707, 3.587, 1.673], 'k-merhaba': [-2.06, -0.947, 4.173, 2.28], 'k-midye': [-1.713, -1.593, 3.56, 3.387], 'k-midye-a': [-1.713, -1.9, 3.473, 1.913], 'k-moda': [-1.14, -1.693, 2.373, 3.8], 'k-mozart': [-1.667, -1.573, 3.52, 2.947], 'k-mucize': [-1.32, -2.113, 3.373, 3.0], 'k-mucize-a': [-0.553, -2.553, 1.14, 1.333], 'k-mukemmel': [-1.187, -1.927, 2.413, 3.527], 'k-mukemmel-a': [-1.747, -0.38, 3.527, 2.073], 'k-muz': [-1.48, -2.1, 3.0, 2.66], 't-acik': [-1.147, -1.133, 2.34, 2.347], 't-bak': [-1.147, -1.133, 2.34, 2.347], 't-gidik': [-1.147, -1.133, 2.34, 2.347], 't-mmm': [-1.147, -1.133, 2.34, 2.347], 't-mutlu': [-1.147, -1.133, 2.34, 2.347], 't-uyku': [-1.147, -1.133, 2.34, 2.347], 't-vay': [-1.147, -1.133, 2.34, 2.347] };
  const BORU = ['boru-arka', 'boru-on', 'kuslar', 'u-doku', 'u-yildiz'], ADLAR = [...Object.keys(YER), ...BORU];
  // kayıtlarda uzun m'nin bittiği an (saniye): "Mmmm" döngüsünden söze buradan geçilir
  const UNLU = { merhaba: .40, manti: .44, muz: .50, makarna: .38, mahvolduk: .32, moda: .34, maymun: .43, mantar: .41, mukemmel: .43, mucize: .30, mayista: .37, midye: .38, mozart: .35, manzara: .36, mehtap: .35 };
  const RENK = [[[238, 128, 96], [250, 170, 112]], [[62, 170, 176], [122, 208, 192]], [[112, 98, 200], [160, 142, 228]], [[244, 186, 70], [252, 214, 118]]];
  const yukle = () => Promise.all(ADLAR.map(a => RES[a] ? 0 : new Promise((r, x) => { const i = new Image(); i.onload = () => { RES[a] = i; r(); }; i.onerror = () => x(new Error('resim: ' + a)); i.src = 'img/' + a + '.webp'; })));
  const kar = (a, b, u) => a + (b - a) * u, sik = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), yum = u => u * u * (3 - 2 * u), kari = a => [...a].sort(() => Math.random() - .5);
  let el, tuval, c, ayna, ac_, W, H, kis, R, G, X0, Y0, ipY, yatay, guv = 0, alt = 0, S = null, calis = false, once = 0, desen = null, kayit = {};
  try { kayit = JSON.parse(localStorage.getItem('puf-top')) || {}; } catch (e) {}
  const yaz = () => { try { localStorage.setItem('puf-top', JSON.stringify(kayit)); } catch (e) {} };

  function basla() {
    const gor = new Set(kayit.bulunan || []), sira = [...kari(KUS_SOZ.filter(s => !gor.has(s))), ...kari(KUS_SOZ.filter(s => gor.has(s)))].slice(0, TUR * UFLEME); // önce hiç görülmemiş kılıklar
    S = { evre: 'hazir', tur: 0, t: 0, an: 0, havada: false, sure: 0, sayi: 0, ufak: 0, uf: [], sira: kari(sira), asili: [], hepsi: [], kilik: '', yeni: 0, y: 0, hiz: 0, kus: null, konan: [], kelime: null, duman: null, parca: [], renk: 0, notaT: 0, nota: 0, sonHava: -9, don: 0, tamSn: Kamera.parmak ? 2.2 : sik((kayit.uzun || 2) * .85, 1.3, 4.5), mola: Kamera.parmak ? 5 : MOLA };
    mesaj(Kamera.parmak ? 'Parmağını basılı tut!' : 'Üfle, topu havada tut!', 0); Ses.arp(3);
  }
  // ---- oyunun kuralları ----
  // top kaybolduysa sorulacak an mı? Molada boru zaten inik, orada sorulmaz.
  const araNe = () => S.evre === 'hazir' || S.evre === 'tur' && S.sayi < UFLEME || S.evre === 'mola' && S.hazirDe;
  function uyar() { S.uyari = true; if (S.havada) indi(S.kayip); Oyun.arat(ayna, true); mesaj('Topu sepete koy, halkaya getir', 0); }
  function top_(d, t) {
    if (!S || !calis) return; S.d = d;
    if (d.evre === 'kayip' || d.evre === 'ara' || d.evre === 'aday') { if (!S.kayip) S.kayip = t; } else if (S.kayip) { S.kayip = 0; if (S.uyari) { S.uyari = false; Oyun.arat(ayna, false); if (S.evre === 'tur') mesaj('Buldum, devam!', 1200); else mesaj('Buldum, hazırsan üfle!', 0); } }
    const h = d.havada && !S.uyari; if (h && !S.havada) kalkti(t); else if (!h && S.havada) indi(t); if (S.havada) S.sure = Math.max(0, t - S.bas - (d.inik || 0)); // kısa inişler üflemeye katılmaz ama onu bölmez de
  }
  function kalkti(t) {
    S.havada = true; S.bas = t; S.sure = 0; if (S.evre === 'mola' && S.an > S.mola) yeniTur(); if (S.evre === 'hazir') S.evre = 'tur'; if (S.evre !== 'tur' || S.sayi >= UFLEME) return;
    mesaj(''); S.oldu = false; S.kelime = null; const n = S.sayi; if (!S.kus) S.kus = { tur: (S.tur * UFLEME + n) % 6, yan: n % 2 ? 1 : -1, x: n % 2 ? W + R * 2 : -R * 2, y: Y0 - R * 4, n }; Ses.mmm(.97 + (n % 3) * .04);
  }
  function indi(t) {
    const sn = S.sure; S.havada = false; Ses.mmmDur(); if (S.evre !== 'tur' || S.sayi >= UFLEME) return; S.sonHava = S.t; // dört üflemeden sonrası sayılmaz
    if (sn < .35 && !S.oldu && ++S.ufak % 3) { mesaj(['Hop!', 'Oldu bile!', 'Püf!'][S.ufak % 3], 900); return; }
    S.uf.push(+sn.toFixed(1)); if (!S.oldu) tamamla(); S.sayi++;
    if (S.kus) { S.konan.push({ ...S.kus, kon: 0 }); S.kus = null; }
  }
  function tamamla() {
    const s = S.sira[S.tur * UFLEME + S.sayi]; S.oldu = true; Ses.mmmDur(); Ses.soyle('m-' + s, 1, UNLU[s] - .1); S.kelime = { s, t: 0 }; S.duman = { t: 0, s }; S.asili[S.sayi] = { s, t: 0 }; S.hepsi.push(s);
    kayit.bulunan = [...new Set([...(kayit.bulunan || []), s])]; yaz(); Ses.tin(784, .1, .1); Ses.tin(1175, .1, .18);
    const [x, y] = yeri(); for (let i = 0; i < 18; i++) { const a = Math.random() * 6.28, v = R * (3 + Math.random() * 4); S.parca.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - R * 2, a: Math.random() * 6, o: 1.3, r: R * (.1 + Math.random() * .08), k: i % 4 }); }
  }
  function varis() { S.evre = 'varis'; S.an = 0; mesaj(['Çok komik!', 'Harika!', 'Yaşasın!'][S.tur], 2000); Ses.arp(5); setTimeout(() => S && S.evre === 'varis' && Ses.soyle(S.tur === 1 ? 'vaycanina' : 'yasasin'), 500); }
  function mola() {
    S.an = 0; S.sayi = 0; S.tur++; if (S.tur >= TUR) { bitir(); return; } S.evre = 'mola'; S.kilik = 'mehtap'; S.duman = { t: 0, s: 'mehtap' };
    panel(`<h2>Mola!</h2><p>${Kamera.parmak ? 'Parmağını çek, top biraz uyusun.' : 'Boruyu indir, normal nefes al. Top da uyuyor.'}</p><div class="sayac"><i></i></div>`, 'asagi'); el.querySelector('.sayac i').style.animationDuration = S.mola + 's';
    [392, 330, 294, 262, 294, 262].forEach((f, i) => Ses.tin(f, .1, 1 + i * .55));
  }
  function yeniTur() { S.evre = 'tur'; S.hazirDe = false; S.asili = []; S.konan = []; S.kilik = ''; S.duman = { t: 0, s: '' }; panel(''); }
  function bitir() {
    S.evre = 'son'; S.an = 0; S.kilik = ''; S.asili = []; S.konan = []; ayna.hidden = true; mesaj(''); const uzun = Math.max(0, ...S.uf); S.gecit = S.hepsi.map((s, i) => ({ s, i, z: 0, dedi: 0 }));
    if (!Kamera.parmak) { kayit.uzun = +kar(kayit.uzun || uzun, uzun, .5).toFixed(2); kayit.kez = (kayit.kez || 0) + 1; kayit.son = new Date().toLocaleDateString('sv'); yaz(); }
    S.hepsi.forEach((s, i) => Ses.tin(392 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + (i / 5 | 0)), .11, .15 + i * .14)); setTimeout(() => S && S.evre === 'son' && Ses.soyle('yasasin'), 2100);
    setTimeout(() => {
      if (!S || S.evre !== 'son') return; panel(`<h2>Aferin size!</h2><p>${Kamera.parmak ? 'Toplara dokun, sözlerini söylesinler.' : 'Bugünlük bu kadar yeter. Toplara dokun, sözlerini söylesinler.'}</p><p class="kucuk">${S.uf.length} ${Kamera.parmak ? 'uçuş' : 'üfleme'}, en uzunu ${uzun.toFixed(1).replace('.', ',')} saniye. Bulunan kılık: ${(kayit.bulunan || []).length} / ${KUS_SOZ.length}</p><div class="dugmeler"><button type="button" class="ana">Ana ekran</button><button type="button" class="tekrar">Bir daha</button></div>`, 'alt');
      el.querySelector('.ana').onclick = cik; el.querySelector('.tekrar').onclick = () => { if (!Kamera.acik) { kapat(); Oyun.ac(CanliTop, 'top'); return; } ayna.hidden = false; panel(''); basla(); };
    }, 2600);
    setTimeout(() => { if (S && S.evre === 'son' && !Kamera.parmak) Kamera.kapat(); }, 90000); // unutulursa kamera açık kalmasın
  }
  function dokun(x, y) { // geçitteki topa dokununca sözünü söyler
    if (!S || S.evre !== 'son') return; const r = gecitR(); let en = null, u = r * 1.9; for (const g of S.gecit) { const [X, Y] = gecitYer(g.i), q = Math.hypot(x - X, y - Y); if (q < u) { u = q; en = g; } }
    if (en) { en.z = 1; en.dedi = 1.5; for (const g of S.gecit) if (g !== en) g.dedi = 0; Ses.soyle('m-' + en.s); }
  }
  const gecitR = () => yatay ? Math.min(W / 24, H * .07) : Math.min(W / 12.6, H * .05);
  function gecitYer(i) { const n = 4, N = S.gecit.length, k = i % n, s = i / n | 0, son = Math.min(n, N - s * n), r = gecitR(); return [(yatay ? W * .74 : W / 2) + (k - (son - 1) / 2) * r * (yatay ? 3.3 : 2.98), yatay ? H * .2 + s * r * 4.1 : guv + H * .2 + s * r * 4.5]; }

  function ilerle(dt) {
    S.t += dt; S.an += dt; const h = S.havada && S.evre === 'tur' && S.sayi < UFLEME;
    if (S.uyari && !araNe()) { S.uyari = false; Oyun.arat(ayna, false); } if (S.kayip && !S.uyari && araNe() && performance.now() / 1000 - S.kayip > 2.2) uyar();
    if (S.evre === 'tur') { if (h && !S.oldu && S.sure > S.tamSn) tamamla(); if (S.sayi >= UFLEME && S.t - S.sonHava > 1.9) varis(); }
    else if (S.evre === 'varis') { if (S.an > 2.6) mola(); }
    else if (S.evre === 'mola' && S.an > S.mola && !S.hazirDe) { S.hazirDe = true; panel(''); if (S.havada) kalkti(performance.now() / 1000); else mesaj(Kamera.parmak ? 'Hazırsan dokun!' : 'Hazırsan üfle!', 0); if (S.kayip) S.kayip = performance.now() / 1000 + .8; /* boruyu kaldırmasına vakit tanı */ }
    S.renk += ((S.evre === 'varis' && S.an > .6 ? S.tur + 1 : S.tur) - S.renk) * (1 - Math.exp(-dt * 2.2));
    // topun yüksekliği: gerçek top ne kadar çıktıysa
    const yuk = !S.d ? 0 : Kamera.parmak ? (S.havada ? 3.2 + Math.sin(S.t * 5) * .5 : 0) : S.havada ? (S.d.gorunur ? Math.max(.6, S.d.yukseklik) : 7) : sik(S.d.yukseklik || 0, 0, .5), alan = Math.min(R * 5, Y0 - R * 1.4 - (yatay ? H * .16 : H * .33));
    const hed = S.evre === 'varis' ? Math.abs(Math.sin(S.an * 5.2)) * R * 1.3 : S.evre === 'mola' ? 0 : alan * (1 - Math.exp(-yuk / 2.6)), eski = S.y; S.y += (hed - S.y) * (1 - Math.exp(-dt * 11)); S.hiz += ((S.y - eski) / dt / R - S.hiz) * Math.min(1, dt * 12);
    S.don = h && S.oldu ? S.don + dt * 1.1 : S.don * Math.exp(-dt * 6); // söz tamamlandıktan sonra hâlâ havadaysa keyiften sallanır
    if (S.duman && (S.duman.t += dt) > .1 && !S.duman.oldu) { S.duman.oldu = true; S.kilik = S.duman.s; } if (S.duman && S.duman.t > .7) S.duman = null;
    if (S.kelime && (S.kelime.t += dt) > 2.2) S.kelime = null; for (const a of S.asili) if (a) a.t += dt;
    if (h) { S.notaT -= dt; if (S.notaT <= 0) { S.notaT = .24; const g = [0, 2, 4, 7, 9], b = S.nota++; Ses.tin(330 * 2 ** ((g[b % 5] + 12 * Math.min(2, b / 5 | 0)) / 12), .06); } if (S.oldu && Math.random() < dt * 9) S.parca.push({ x: Math.random() * W, y: H * .3 - R, vx: 0, vy: R * 2, a: Math.random() * 6, o: 1.6, r: R * .13, k: Math.random() * 4 | 0 }); } else S.nota = 0;
    if (S.evre === 'son' && S.an < 6 && Math.random() < dt * 16) S.parca.push({ x: Math.random() * W, y: -10, vx: (Math.random() - .5) * 40, vy: R, a: Math.random() * 6, o: 3.5, r: R * .11, k: Math.random() * 4 | 0 });
    for (const p of S.parca) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += R * 3 * dt; p.vx *= Math.exp(-dt * 1.4); p.a += dt * 3; p.o -= dt; } S.parca = S.parca.filter(p => p.o > 0 && p.y < H + 20);
    // kuşlar: konuşan topun yanında, sözünü bitiren ipte
    const [tx, ty] = yeri(), git = (k, x, y, v) => { const u = 1 - Math.exp(-dt * v); k.x += (x - k.x) * u; k.y += (y - k.y) * u; };
    if (S.kus) git(S.kus, sik(tx + S.kus.yan * R * 2.25, R, W - R), Math.max(ty - R * 1.5, ipY + R * 2.4), 4.5);
    for (const k of S.konan) { k.kon += dt; if (S.evre === 'varis' && S.an > 1.3) git(k, k.x + k.yan * W, -R * 3, 1.6); else if (k.kon > 1.2 || S.evre !== 'tur') git(k, ipX(k.n), ipSark(ipX(k.n)) - R * .32, 4); }
    if (S.gecit) for (const g of S.gecit) { g.z = Math.max(0, g.z - dt * 1.5); g.dedi = Math.max(0, g.dedi - dt); }
  }
  // ---- çizim ----
  const yeri = () => [X0 + Math.sin(S.t * 2.3) * R * .1 * sik(S.y / R), Y0 - R * .74 - S.y];
  const ipBas = () => 84, ipX = n => ipBas() + (W - ipBas() - 14) * (n + .5) / UFLEME, ipSark = x => ipY + Math.sin(sik((x - ipBas() + 20) / (W - ipBas() + 20)) * Math.PI) * R * .3;
  const parca = (ad, r) => { const q = YER[ad]; if (q) c.drawImage(RES[ad], q[0] * r, q[1] * r, q[2] * r, q[3] * r); };
  function top(s, yuz, x, y, r, aci = 0, ex = 1, ey = 1) { c.save(); c.translate(x, y); c.rotate(aci); c.scale(ex, ey); if (s) parca('k-' + s + '-a', r); parca('t-' + yuz, r); if (s) parca('k-' + s, r); c.restore(); }
  const yuzu = s => s === 'mahvolduk' ? 'vay' : s === 'moda' ? 'bak' : 'mutlu';
  function yazi(m, x, y, b, renk = '#d43a33', dal = 0) { // harf harf, kâğıt kenarlı
    c.font = `700 ${b}px Mali`; c.lineJoin = 'round'; c.textAlign = 'left'; let w = c.measureText(m).width; const en = (yatay ? W * .44 : W) - 36; if (w > en) { b *= en / w; c.font = `700 ${b}px Mali`; w = c.measureText(m).width; }
    let X = x - w / 2; const L = [...m].map((h, i) => { const q = [h, X, y + Math.sin(S.t * 9 - i * .7) * b * dal]; X += c.measureText(h).width; return q; }); c.lineWidth = b * .3; c.strokeStyle = '#faf7f0'; for (const [h, a, z] of L) c.strokeText(h, a, z); c.fillStyle = renk; for (const [h, a, z] of L) c.fillText(h, a, z);
  }
  function kus(k, boy, ac) { const w = boy, h = w * .7, t = S.t, kare = (Math.sin(t * (k.kon > 1.9 ? 2.2 : 11) + k.tur) > 0 ? 0 : 1) + (ac ? 2 : 0); c.drawImage(RES.kuslar, k.tur * 300, kare * 210, 300, 210, k.x - w / 2, k.y - h / 2, w, h); }
  function ciz() {
    const t = S.t, i = Math.min(2, Math.floor(S.renk)), u = S.renk - i, rn = k => 'rgb(' + RENK[i][k].map((v, j) => Math.round(kar(v, RENK[i + 1][k][j], u))).join() + ')';
    c.fillStyle = rn(0); c.fillRect(0, 0, W, H); const N = 14, uz = Math.hypot(W, H), hizi = t * .05; c.fillStyle = rn(1); c.beginPath(); for (let n = 0; n < N; n++) { const a = hizi + n * 6.2832 / N; c.moveTo(X0, Y0 - R); c.lineTo(X0 + Math.cos(a) * uz, Y0 - R + Math.sin(a) * uz); c.lineTo(X0 + Math.cos(a + .23) * uz, Y0 - R + Math.sin(a + .23) * uz); c.closePath(); } c.fill();
    if (!desen) desen = c.createPattern(RES['u-doku'], 'repeat'); c.save(); c.globalAlpha = .5; c.fillStyle = desen; c.fillRect(0, 0, W, H); c.restore();
    if (S.evre === 'son') { gecit(t); parcalar(); return; }
    ip(t);
    // oyuncak: borusu sola uzanır
    const g = 'boru-', bx = () => { c.save(); c.translate(X0, Y0 - G * .075); c.scale(-1, 1); }, en = RES['boru-on'].height / RES['boru-on'].width * G; bx(); c.drawImage(RES[g + 'arka'], -G * .213, 0, G, en); c.restore();
    const [x, y] = yeri(), h = S.havada && S.evre === 'tur' && S.sayi < UFLEME, yeniK = S.kelime ? S.kelime.t : 9;
    const kirp = t % 3.7 < .13, yuz = S.evre === 'mola' ? 'uyku' : S.evre === 'varis' ? (S.an % 1 < .5 ? 'gidik' : 'mutlu') : h && !S.oldu ? (S.sure < .22 ? 'acik' : 'mmm') : h ? (S.t % 1.6 < .8 ? 'gidik' : 'vay') : yeniK < 2 ? yuzu(S.kilik) : S.t - S.sonHava < .7 ? 'gidik' : kirp ? 'uyku' : S.evre === 'hazir' && t % 5 > 3.4 ? 'acik' : S.kilik ? yuzu(S.kilik) : 'bak';
    const es = sik(S.hiz * .012, -.1, .12), nefes = S.evre === 'mola' ? Math.sin(t * 1.7) * .025 : 0, tit = h && !S.oldu ? Math.sin(t * 42) * sik(S.sure / S.tamSn) * .035 : 0, buy = S.duman ? 1 + Math.sin(sik(S.duman.t / .5) * Math.PI) * .16 : 1;
    top(S.kilik, yuz, x + tit * R, y, R * (1 + (h && !S.oldu ? .1 * sik(S.sure / S.tamSn) : 0)) * buy, Math.sin(t * 2.6) * .05 * (S.y > R * .3 ? 2 : 1) + Math.sin(S.don * 6) * .22, 1 - es + nefes, 1 + es - nefes);
    bx(); c.drawImage(RES[g + 'on'], -G * .213, 0, G, en); c.restore();
    if (S.duman) { const q = S.duman.t / .7, o = 1; c.save(); c.globalAlpha = o; for (const g_ of [0, 1]) for (let n = 0; n < 10; n++) { const a = n * .698 + .3, d = n > 8 ? 0 : R * (.5 + 1.35 * Math.sqrt(q)), r = R * (.62 + .1 * (n % 3)) * (n > 8 ? Math.max(0, 1.1 - q * 3.4) : Math.max(0, 1 - q * q * 1.05)); if (r < 1) continue; c.fillStyle = '#faf7f0'; c.strokeStyle = '#1a1c3c'; c.lineWidth = R * .11; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r, 0, 7); if (g_) c.fill(); else c.stroke(); } c.restore(); }
    if (S.evre === 'mola') for (let n = 0; n < 3; n++) { const q = (t * .35 + n / 3) % 1; c.save(); c.globalAlpha = Math.sin(q * Math.PI); yazi('z', x + R * (1.15 + q * .8), y - R * (.5 + q * 1.5), R * (.3 + q * .3), '#1a1c3c'); c.restore(); }
    for (const k of S.konan) kus(k, R * (k.kon > 1.2 ? 1.25 : 1.6), false); if (S.kus) kus(S.kus, R * 1.7, (h || yeniK < .8) && Math.sin(t * 24) > -.5);
    parcalar();
    const yx = yatay ? W * .21 : W / 2, yy = yatay ? H * .62 : Math.max(ipY + R * 2.6, H * .285), b = Math.min(kis * .19, 92);
    if (h && !S.oldu) yazi('M' + 'm'.repeat(1 + Math.min(16, S.sure / .2 | 0)), yx, yy, b * .92, '#d43a33', .09);
    else if (S.kelime) { const q = S.kelime.t, f = q < .28 ? .3 + 1.0 * Math.sin(q / .28 * 1.9) / Math.sin(1.9) * .75 : 1.05 - .05 * Math.min(1, (q - .28) * 5), o = sik((2.2 - q) / .3); c.save(); c.globalAlpha = o; c.translate(yx, yy); c.scale(f, f); yazi(YAZI[S.kelime.s], 0, 0, b * 1.1, '#d43a33', q < 1 ? .05 * (1 - q) : 0); c.restore(); }
  }
  function ip(t) { // ipte dört mandal: her söz bir kılık asar
    c.lineCap = 'round'; for (const [w, r] of [[R * .13, '#faf7f0'], [R * .055, '#1a1c3c']]) { c.lineWidth = w; c.strokeStyle = r; c.beginPath(); for (let i = 0; i <= 20; i++) { const x = ipBas() - 20 + (W + 40 - ipBas()) * i / 20; i ? c.lineTo(x, ipSark(x)) : c.moveTo(x, ipSark(x)); } c.stroke(); }
    const r = Math.min((W - ipBas()) / UFLEME / 3.6, R * .5, H * .06);
    for (let n = 0; n < UFLEME; n++) {
      const x = ipX(n), y = ipSark(x), a = S.asili[n], sal = Math.sin(t * 1.8 + n * 1.3) * .07 * (S.evre === 'varis' ? 3 : 1);
      c.save(); c.translate(x, y); c.rotate(sal); c.fillStyle = ['#f2c230', '#5b9be0', '#6cc04a', '#f58c70'][n]; c.strokeStyle = '#1a1c3c'; c.lineWidth = 2;
      if (a) { const f = a.t < .35 ? 0 : a.t < .7 ? Math.sin((a.t - .35) / .35 * 1.9) / Math.sin(1.9) : 1; if (f > 0) top(a.s, yuzu(a.s), 0, r * 2.75, r * f); } else { c.save(); c.globalAlpha = .55; c.setLineDash([4, 5]); c.strokeStyle = '#faf7f0'; c.lineWidth = 3; c.beginPath(); c.arc(0, r * 1.55, r * .8, 0, 7); c.stroke(); c.restore(); }
      c.beginPath(); c.rect(-R * .06, -R * .1, R * .12, R * .34); c.fill(); c.stroke(); c.restore();
    }
  }
  function gecit(t) {
    const r = gecitR(); { c.save(); c.globalAlpha = sik(S.an * 3); yazi('Bugünün topları', yatay ? W * .27 : W / 2 + 26, yatay ? H * .12 : guv + 52, Math.min(kis * .092, 40), '#1a1c3c'); c.restore(); }
    for (const g of S.gecit) { const f = sik((S.an - .15 - g.i * .14) / .3), e = f < 1 ? Math.sin(f * 1.9) / Math.sin(1.9) : 1, [x, y] = gecitYer(g.i); if (f <= 0) continue; const zip = Math.sin(g.z * Math.PI) * r * 1.1 + Math.abs(Math.sin(t * 2.4 + g.i * .8)) * r * .12; top(g.s, g.dedi > 0 ? (S.t % .3 < .15 ? 'acik' : 'mutlu') : yuzu(g.s), x, y - zip, r * e * (1 + .18 * sik(g.dedi * 2)), Math.sin(t * 2 + g.i) * .06); }
    for (const g of S.gecit) if (g.dedi > 0) { const [x, y] = gecitYer(g.i), w = kis * .26; yazi(YAZI[g.s], sik(x, w, W - w), y + r * 1.75, Math.min(kis * .1, 44)); }
  }
  function parcalar() { for (const p of S.parca) { c.save(); c.globalAlpha = sik(p.o * 1.6); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = ['#f2c230', '#5b9be0', '#6cc04a', '#f58c70'][p.k]; c.strokeStyle = '#faf7f0'; c.lineWidth = p.r * .5; c.beginPath(); c.ellipse(0, 0, p.r, p.r * .6, 0, 0, 7); c.stroke(); c.fill(); c.restore(); } }
  function mesaj(m, ms = 0) { const q = el.querySelector('.mesaj'); clearTimeout(mesaj.z); q.textContent = m; q.classList.remove('gel'); if (m) { void q.offsetWidth; q.classList.add('gel'); if (ms) mesaj.z = setTimeout(() => q.textContent = '', ms); } }
  function panel(h, sinif = '') { const p = el.querySelector('.panel'); p.className = 'panel ' + sinif; p.innerHTML = h; p.hidden = !h; if (h) mesaj(''); }
  function boyutla() {
    const o = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; yatay = W > H * 1.05; kis = Math.min(W, H * .62, 620); tuval.width = W * o; tuval.height = H * o; c.setTransform(o, 0, 0, o, 0, 0); c.imageSmoothingQuality = 'high'; desen = null;
    guv = parseFloat(getComputedStyle(el).paddingTop) || 0; alt = parseFloat(getComputedStyle(el).paddingBottom) || 0; R = kis * (yatay ? .19 : .172); G = R * 6.1; X0 = W * .5; Y0 = H - alt - G * .59 + G * .075 - (yatay ? 0 : 16); ipY = guv + (yatay ? 26 : 46); const b = ayna.getBoundingClientRect(); ayna.width = b.width * o; ayna.height = b.height * o;
  }
  function kare(ms) {
    if (!calis) return; const t = ms / 1000, dt = sik(t - once, .001, .05); once = t; ilerle(dt); if (!calis) return; ciz();
    if (!ayna.hidden) { Oyun.aynaCiz(ayna, ac_, t); } requestAnimationFrame(kare);
  }
  async function ac(kap) {
    el = kap; el.innerHTML = '<canvas class="sahne-t"></canvas><canvas class="ayna"></canvas><p class="mesaj" role="status"></p><div class="panel" hidden></div><button type="button" class="geri" aria-label="Ana ekrana dön"></button>';
    tuval = el.querySelector('.sahne-t'); c = tuval.getContext('2d'); ayna = el.querySelector('.ayna'); ac_ = ayna.getContext('2d'); el.querySelector('.geri').onclick = cik; if (Kamera.parmak) ayna.style.display = 'none';
    ayna.onclick = e => Oyun.aynaDokun(ayna, e, () => S && araNe() && !S.uyari && S.kayip && uyar());
    tuval.onpointerdown = e => { Ses.uyan(); if (S && S.evre === 'son') dokun(e.clientX, e.clientY); else if (Kamera.parmak) Kamera.basim(true); }; if (Kamera.parmak) for (const o of ['pointerup', 'pointercancel', 'pointerleave']) tuval.addEventListener(o, () => Kamera.basim(false));
    await yukle(); boyutla(); addEventListener('resize', boyutla); calis = true; basla(); Kamera.dinle = top_; once = performance.now() / 1000; requestAnimationFrame(kare);
  }
  function kapat() { calis = false; S = null; Ses.mmmDur(); removeEventListener('resize', boyutla); Kamera.dinle = null; clearTimeout(mesaj.z); }
  function cik() { kapat(); Oyun.kapat(); }
  return { ac, kapat, yukle, get S() { return S; } };
})();
