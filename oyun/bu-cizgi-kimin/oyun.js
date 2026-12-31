// Oyunun akışı: ekranlar, kayıt, sesler ve kare döngüsü.
'use strict';
{
  const SURUM = '0.4.0', $ = i => document.getElementById(i);
  const GR = [['kumsal', '1. Kumsal'], ['cayir', '2. Günaydın Çayırı'], ['sehir', '3. Yağmursuz Şehir'], ['buro', '4. Kayıp Eşya Bürosu'], ['arka', '5. Arka Sayfalar']]; let GRUP = 'kumsal', B = Bolumler.kumsal.b;
  const KIM = { cancan: ['Can Can', '#4aa8e8', 'Köprü çizer. Kulağı gizli yeri uzaktan duyar.'], amca: ['Günebakan', '#f5bd22', 'Süzülür. Şapkasını fırlatır, şapka geri döner.'], acaba: ['Acaba', '#ff8a3c', 'Kuyruğuyla asılır. Gözleri renk açar.'] };
  const SAPKA = [['mantar', 'Mantar'], ['muz', 'Muz'], ['mehtap', 'Uyku'], ['maymun', 'Maymun'], ['makarna', 'Makarna'], ['mozart', 'Mozart'], ['mucize', 'Sihirbaz'], ['cicek', 'Çiçekli'], ['ari', 'Arı'], ['salyangoz', 'Salyangoz'], ['kurbaga', 'Kurbağa'], ['saksi', 'Saksı'], ['bulut', 'Bulut'], ['tac', 'Taç'], ['ay', 'Ay'], ['corap', 'Çorap'], ['baca', 'Baca'], ['lamba', 'Lamba'], ['anten', 'Anten'], ['dosya', 'Dosya'], ['damga', 'Damga'], ['telefon', 'Telefon'], ['zarf', 'Zarf'], ['kova', 'Boya kovası']];
  const SILGI = ['maymun', 'mantar', 'mozart', 'muz', 'manti', 'makarna', 'midye-a', 'mehtap', 'mahvolduk-a', 'mucize', 'mukemmel'];
  const sahne = $('sahne'), tuval = $('tuval'), c = tuval.getContext('2d');
  let ekran = 'baslik', S = null, G = null, bi = 0, W = 1200, olcek = 1, birikim = 0, son = 0, gosterildi = new Set(), ipS = 0, seciliYuva = 0;

  // ---- kayıt: bu cihazda, üç oyuncu
  const AD = 'bu-cizgi-kimin'; let kayit = { v: 1, yuva: [null, null, null] };
  try { const k = JSON.parse(localStorage.getItem(AD)); if (k && k.v === 1 && Array.isArray(k.yuva)) kayit = k; } catch (e) {}
  // ?dene=sehir gibi bir adres o gruba kadar her şeyi açık gösterir; hiçbir şey kaydetmez, gerçek kayda dokunmaz.
  const DENE = new URLSearchParams(location.search).get('dene'), dno = GR.findIndex(q => q[0] === DENE);
  if (dno > 0) { const y = { kim: '', bolum: {}, guc: {}, sapka: '', acik: 5, ac: {}, giris: true, grup: DENE }; GR.slice(0, dno).forEach(([g], j) => { (Bolumler[g]?.b || []).forEach((b, i) => { y.bolum[g + '-' + i] = { bitti: true, esya: [] }; }); y.guc[['duz', 'kivrik', 'zikzak', 'noktali', 'yuvarlak'][j]] = true; y.ac[g] = 5; }); y.ac[DENE] = 5; kayit = { v: 1, yuva: [y, null, null] }; }
  const yaz = () => { if (dno > 0) return; try { localStorage.setItem(AD, JSON.stringify(kayit)); } catch (e) {} };
  const yuva = () => kayit.yuva[seciliYuva], bk = i => yuva().bolum[GRUP + '-' + i] || (yuva().bolum[GRUP + '-' + i] = { bitti: false, esya: [] });
  const toplam = y => Object.values(y.bolum).reduce((n, b) => n + b.esya.filter(Boolean).length, 0), acikSapka = y => Math.min(SAPKA.length, Math.floor(toplam(y) / 2));

  // gruplar: Kumsal'ın ilerlemesi eskiden beri y.acik'te durur, öbürleri y.ac[grup] içinde. Bir grup, öncekinin son bölümü bitince açılır.
  const ilerle = (g, y = yuva()) => g === 'kumsal' ? y.acik : (y.ac && y.ac[g]) || 0;
  const grupAcik = (g, y = yuva()) => { const i = GR.findIndex(q => q[0] === g); if (!Bolumler[g]) return false; if (!i) return true; const o = GR[i - 1][0]; return !!y.bolum[o + '-' + (Bolumler[o].b.length - 1)]?.bitti; };
  const ONCE = { cayir: 'Kral’ı', sehir: 'Bulut’u', buro: 'Gölge’yi', arka: 'Evrak’ı', son: 'Cetvel’i' };
  function grupSec(g) { GRUP = g; B = Bolumler[g].b; }

  // ---- ekranlar
  const EK = ['baslik', 'oyuncu', 'kahraman', 'harita', 'sapka', 'slayt', 'durak', 'yardim', 'sonuc'];
  function git(e) {
    ekran = e; for (const a of EK) $('e-' + a).hidden = a !== e; $('hud').hidden = !(e === 'oyun' || e === 'durak' || e === 'yardim' || e === 'sonuc'); Girdi.birak();
    if (e === 'oyuncu') yuvalar(); if (e === 'kahraman') kartlar(); if (e === 'harita') harita(); if (e === 'sapka') sapkalar();
    const k = $('e-' + e); if (k) { const h = k.querySelector('[data-ilk]:not([hidden])') || k.querySelector('button:not([disabled]):not(.geri)') || k.querySelector('button'); if (h) h.focus({ preventScroll: true }); } else document.activeElement?.blur?.();
  }
  function gez(y) {                                  // klavye ve oyun koluyla menüde gezinme
    if (ekran === 'oyun') return; const k = $('e-' + ekran), l = [...k.querySelectorAll('button:not([disabled])')].filter(b => !b.hidden && b.offsetParent !== null), o = document.activeElement;
    if (y === 'geri' || y === 'dur') { const g = { durak: 'surdur', yardim: 'y-hayir', sonuc: 'soncik', slayt: 'slaytileri' }[ekran]; (g ? $(g) : k.querySelector('.geri'))?.click(); return; }
    if (!l.includes(o)) { l[0]?.focus({ preventScroll: true }); return; } if (y === 'sec') { o.click(); return; }
    const r = b => { const q = b.getBoundingClientRect(), p = dondur(q.left + q.width / 2, q.top + q.height / 2); return p; }, m = r(o), d = { sol: [-1, 0], sag: [1, 0], yukari: [0, -1], asagi: [0, 1] }[y]; let en = null, ed = 1e9;
    for (const b of l) if (b !== o) { const p = r(b), a = (p[0] - m[0]) * d[0] + (p[1] - m[1]) * d[1], n = Math.abs((p[0] - m[0]) * d[1]) + Math.abs((p[1] - m[1]) * d[0]); if (a > 4 && a + n * 2.2 < ed) { ed = a + n * 2.2; en = b; } }
    if (en) { en.focus({ preventScroll: true }); if (ekran === 'sapka') en.scrollIntoView?.({ block: 'nearest' }); Ses.tik(); }
  }
  const dondur = (x, y) => sahne.classList.contains('dik') ? [y, innerWidth - x] : [x, y];
  function boyut() {
    const dik = innerHeight > innerWidth && navigator.maxTouchPoints > 0; sahne.classList.toggle('dik', dik); const w = sahne.clientWidth || innerWidth, h = sahne.clientHeight || innerHeight;
    sahne.style.fontSize = Math.max(11, Math.min(h / 23, w / 42)) + 'px'; const p = Math.min(devicePixelRatio || 1, 2, 1080 / h * 1.01 > 1 ? 2 : 1080 / h); tuval.width = Math.round(w * p); tuval.height = Math.round(h * p); olcek = tuval.height / Ciz.VH; W = tuval.width / olcek; if (S) kareCiz(0);
  }
  addEventListener('resize', boyut); addEventListener('orientationchange', () => setTimeout(boyut, 250));

  function resimli(k, kim, o = {}) { const x = k.getContext('2d'); x.clearRect(0, 0, k.width, k.height); if (kim) { const h = k.height * (kim === 'amca' ? .7 : .78); Ciz.kahraman(x, kim, k.width * (kim === 'amca' ? .44 : .52), k.height * .97, h, { yon: 1, yer: true, t: performance.now() / 1000, ...o }); } }
  const dugme = (sinif, ic, f) => { const b = document.createElement('button'); b.type = 'button'; b.className = sinif; b.innerHTML = ic; b.addEventListener('click', () => { Ses.uyan(); Ses.tik(); f(b); }); return b; };
  function yuvalar() {
    const k = $('yuvalar'); k.textContent = ''; kayit.yuva.forEach((y, i) => { if (y && !y.kim && dno <= 0) y = null; const n = y ? Object.values(y.bolum).filter(b => b.bitti).length : 0;
      const b = dugme('kart yuva', y ? `<canvas width="280" height="240"></canvas><b>${i + 1}. oyuncu</b><span>${n} bölüm, ${toplam(y)} eşya</span>` : `<i>+</i><b>${i + 1}. oyuncu</b><span>Yeni oyun</span>`, () => { seciliYuva = i; if (!y) { kayit.yuva[i] = { kim: '', bolum: {}, guc: {}, sapka: '', acik: 0, giris: false }; } if (!yuva().kim) git('kahraman'); else { const g = yuva().grup; grupSec(g && grupAcik(g) ? g : 'kumsal'); git('harita'); } });
      if (y && y.kim) { b.style.background = KIM[y.kim][1]; b.dataset.kim = y.kim; } k.append(b); });
  }
  function kartlar() { const k = $('kartlar'); k.textContent = ''; for (const a in KIM) { const b = dugme('kart', `<canvas width="384" height="344"></canvas><b>${KIM[a][0]}</b><span>${KIM[a][2]}</span>`, () => { const ilk = !yuva().giris; yuva().kim = a; yuva().giris = true; yaz(); Ses.soyle({ cancan: 'cc-ad', amca: 'gb-ad', acaba: 'ac-ad' }[a]); if (ilk) slayt('giris', () => { grupSec('kumsal'); oyna(0); }); else { const g = yuva().grup; if (g && grupAcik(g)) grupSec(g); git('harita'); } }); b.style.background = KIM[a][1]; b.dataset.kim = a; if (yuva()?.kim === a) b.dataset.ilk = ''; k.append(b); } }
  const YER = [[11, 56], [26, 62], [41, 48], [56, 61], [70, 46], [87, 38]];
  function harita() {
    const y = yuva(), k = $('sayfa'), ac = ilerle(GRUP), no = GR.findIndex(q => q[0] === GRUP); k.innerHTML = `<span class="etiket">${GR[no][1]}</span>`; k.style.backgroundImage = `url(img/h-${GRUP}${no ? '-b' : ''}.webp)`; const alt = document.createElement('p'); alt.className = 'altyazi'; let sim = null;
    B.forEach((b, i) => { const acik = i <= ac, r = bk(i), n = b.esya.length, d = dugme((r.bitti ? 'ok' : acik ? 'sim' : '') + (b.boss ? ' kral' : ''), (b.boss ? b.kisa || 'Kral' : i + 1) + (n ? `<small>${b.esya.map((_, j) => `<i class="${r.esya[j] ? 'v' : ''}"></i>`).join('')}</small>` : ''), () => oyna(i));
      d.disabled = !acik; d.style.left = YER[i][0] + '%'; d.style.top = YER[i][1] + '%'; d.setAttribute('aria-label', b.ad); const g = () => { alt.textContent = (i + 1) + '. ' + b.ad; }; d.addEventListener('focus', g); d.addEventListener('pointerenter', g); if (i === Math.min(ac, B.length - 1)) { d.dataset.ilk = ''; sim = g; } k.append(d); });
    k.append(alt); sim && sim(); const yn = $('yan'); yn.textContent = ''; for (const q of GR) if (q[0] !== GRUP) { const var_ = !!Bolumler[q[0]], a = grupAcik(q[0]), e = dugme(a ? 'acik' : '', `<span>${q[1]}<br>${a ? 'aç' : var_ ? 'önce ' + ONCE[q[0]] + ' geç' : 'yakında'}</span>`, () => { grupSec(q[0]); y.grup = q[0]; yaz(); git('harita'); }); e.disabled = !a; e.style.backgroundImage = `url(img/h-${q[0]}.webp)`; yn.append(e); }
    $('kah-degis').textContent = 'Kahraman: ' + KIM[y.kim][0]; $('sapkalar').textContent = `Şapkalar: ${acikSapka(y)} / ${SAPKA.length}`;
  }
  function sapkalar() { const y = yuva(), n = acikSapka(y), k = $('sapkaliste'); k.textContent = ''; $('sapkanot').textContent = n < SAPKA.length ? `Her iki kayıp eşya bir şapka açar. ${toplam(y)} eşya buldun.` : 'Bütün şapkalar senin!';
    [['', 'Şapkasız'], ...SAPKA].forEach((q, i) => { const a = i <= n, b = dugme('kart yuva', a ? `<canvas width="280" height="240"></canvas><b>${q[1]}</b>` : '<i>?</i>', () => { y.sapka = q[0]; yaz(); sapkalar(); }); b.disabled = !a; if (a) { b.dataset.kim = y.kim; b.dataset.sapka = q[0]; } if (y.sapka === q[0]) { b.style.background = '#ffd84a'; b.dataset.ilk = ''; } k.append(b); }); }

  // ---- ara resimler
  const SL = { giris: [['i1', 'Işıklar sönünce resimler uyanır!', 'an-uyan'], ['i2', 'Ama bu gece bir tuhaflık var. Çerçevenin alt çizgisi yok!'], ['i3', 'Geriye kalın, siyah bir ip kalmış. İpin ucunda koca bir Karalama yuvarlanıyor. Bu çizgi kimin?']], son: [['o1', 'Kral: “Ben zaten böyle emretmiştim.” Deniz: “...”'], ['o2', 'Dosyaya ilk ipucu girdi: İpin çizgisi titrek. Acaba çizenin eli mi titriyordu?'], ['i3', 'Karalama çayıra doğru yuvarlandı. Günaydın Çayırı açıldı!']],
    cayir: [['i4', 'İp çayırdan geçmiş. Öğlen olmuş ama çiçekler hâlâ uyuyor.']], sapka: [['i5', 'Çayırın ortasında koca bir şapka duruyor. Kapısı da var!']],
    son2: [['o3', 'Bulut avuç içi kadar kaldı. “Hafifledim,” dedi. “Yağınca geçiyormuş.”'], ['o4', 'Dosyaya ikinci ipucu girdi: İpin yanında minicik bir el izi var. Çizenin eli küçükmüş.'], ['i3', 'Karalama şehre doğru yuvarlandı. Yağmursuz Şehir açıldı!']],
    sehir: [['g1', 'İp geceye karışmış. Şehirde herkes uyanık, yalnız lambalar uyuyor.']], son3: [['g2', 'Koca Gölge’nin sahibi minicik bir kirpiymiş. Sarıldılar. “Ay!” “Pardon.”'], ['g3', 'Dosyaya üçüncü ipucu girdi: Çizgi hep kendi çevresinde dönmüş. Bir yere gitmek istememiş.'], ['i3', 'Karalama bir binaya girdi. Kapısında “Kayıp Eşya Bürosu” yazıyor.']],
    buro: [['r1', 'Bir kapı, bir masa, bir tabela. Tabelada 107 yazıyor. Yedi yıldır.']], son4: [['r2', 'Evrak’a yıllarca kimse sıra numarası vermemiş. 110’u alınca durdu.'], ['r3', 'Dosyaya dördüncü ipucu girdi: Adsız bir kâğıt. “Hiçbir şeye benzemiyor.” Kim yazmış bunu?'], ['i3', 'Karalama defterin arkasına kaçtı. Oraya kimse bakmıyor. Yakında!']] };
  let sl = null; function slayt(a, f) { sl = { l: SL[a], i: -1, f }; git('slayt'); ileri(); } function ileri() { sl.i++; const q = sl.l[sl.i]; if (!q) { const f = sl.f; sl = null; Ses.sus(); f(); return; } $('slaytres').src = 'img/' + q[0] + '.webp'; $('slaytyazi').textContent = q[1]; if (q[2]) Ses.soyle(q[2]); }

  // ---- bölüm
  const yaziya = m => m.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\{(yt|zip)\}/g, (_, a) => `<span class="t ${a}">${Girdi.tur === 'klavye' ? (a === 'yt' ? 'E' : 'boşluk') : ''}</span>`);
  let ipM = ''; function ipucu(m, sn = 7) { ipM = m; const e = $('ipucu'); e.hidden = !m; e.innerHTML = yaziya(m || ''); ipS = sn; }
  function oyna(i) {
    const ara = { cayir: { 0: 'cayir', 4: 'sapka' }, sehir: { 0: 'sehir' }, buro: { 0: 'buro' } }[GRUP]?.[i]; if (ara && !yuva()['g_' + ara]) { yuva()['g_' + ara] = 1; yaz(); slayt(ara, () => oyna(i)); return; }
    bi = i; const b = B[i], y = yuva(); if (!b.yol) Ciz.hazirla(b); y.son = i; yaz(); S = Dunya.olustur(b, y.kim, y.guc, bk(i).esya); G = Ciz.yeniG(); G.sapka = y.sapka; G.tur = Girdi.tur; gosterildi = new Set(); birikim = 0;
    $('bolumad').textContent = (i + 1) + '. ' + b.ad; $('yuz').style.background = `${KIM[y.kim][1]} url(img/yuz-${y.kim}.webp) center/cover`; esyaCiz(); yetenekDugme(); ipucu(b.ipucu ? b.ipucu : b.boss && b.tema ? 'Bulutun altında kıpırdamadan dur, içini döksün. Onu fasulyelerin üstüne götür.' : b.boss ? 'Bayrağa kadar hendek kaz: {yt}. Dalga gelince kayaya çık!' : i === 0 && GRUP === 'kumsal' ? 'Yürü ve {zip} ile zıpla. {yt} senin yeteneğin.' : '', b.boss ? 11 : 6); arada.n = {}; y.grup = GRUP; git('oyun'); boyut();
    for (const o of b.n) if (o.t === 'kus' && o.k !== 'merdiven') Ses.indir('m-' + o.k); Ses.indir('s-pardon');
  }
  function esyaCiz() { $('esyalar').innerHTML = S.b.esya.map((e, i) => S.esya[i] ? `<span class="v" style="background-image:url(img/${e.r}.webp)"></span>` : '<span>?</span>').join(''); }
  function yetenekDugme() { const k = $('b-yt').firstChild, x = k.getContext('2d'), y = S.kim; $('b-yt').style.background = KIM[y][1]; x.clearRect(0, 0, 150, 150); x.lineCap = 'round'; x.lineJoin = 'round';
    if (y === 'cancan') { x.save(); x.translate(75, 75); x.rotate(-.75); for (const [w, r] of [[34, '#231e26'], [22, '#ff6a3c']]) { x.lineWidth = w; x.strokeStyle = r; x.beginPath(); x.moveTo(-14, 0); x.lineTo(40, 0); x.stroke(); } x.fillStyle = '#ffe2b0'; x.strokeStyle = '#231e26'; x.lineWidth = 6; x.beginPath(); x.moveTo(-50, 0); x.lineTo(-24, -15); x.lineTo(-24, 15); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#231e26'; x.beginPath(); x.arc(-46, 0, 6, 0, 7); x.fill(); x.restore(); }
    else if (y === 'amca') Ciz.orta(x, 'amca-sapka', 75, 74, 88);
    else for (const [d, r, a] of [[-27, '#2f7fe0', 'm'], [27, '#ff7a1a', 't']]) { x.globalAlpha = S.renk === a ? 1 : .35; x.beginPath(); x.arc(75 + d, 75, S.renk === a ? 29 : 21, 0, 7); x.fillStyle = r; x.lineWidth = 8; x.strokeStyle = '#231e26'; x.fill(); x.stroke(); x.beginPath(); x.arc(75 + d, 75, 10, 0, 7); x.fillStyle = '#231e26'; x.fill(); } x.globalAlpha = 1; }

  // ---- olaylar: ses, parçacık, söz
  const sac = (x, y, n, r, g, o = {}) => { for (let i = 0; i < n; i++) G.par.push({ x: x + (Math.random() - .5) * 30, y: y + (Math.random() - .5) * 16, vx: (Math.random() - .5) * g, vy: -Math.random() * g, b: 4 + Math.random() * 6, c: r, s: .4 + Math.random() * .5, ...o }); };
  const KRAL = { ilk: 'Deniz! Sana kaç kere söyledim: Dur!', geliyor: 'Yine geliyor! Dur dedim sana!', yikildi: 'Kulem! Sen mi yaptın bunu?', dondu: ['', 'Döndü! Bir daha dönsün bakalım. Daha uzağa!', 'Hım. Kalem ayakta. Bir kere daha!'], bitti: 'Deniz beni dinledi! Yani... sizi dinledi.' };
  const ALT = [['cay', 'Çay demlenmiş. Hiç sorma.'], ['terlik', 'Terliğim! Ben de onu arıyordum.'], ['kus', 'Şşş, evladım. Uyuyor.'], ['ordek', 'Biri vak dedi. Ben demedim.'], ['saat', 'Saat kaç? Kafamdaki durmuş.']];
  // sık olan şeylerin sözü: her satır bir kez sırayla söylenir, sonra ara sıra (dörtte bir) ve karışık
  function arada(ad, kim, l, sn) { const n = arada.n[ad] = (arada.n[ad] || 0) + 1; if (n > l.length && Math.random() > .25) return -1; const i = n <= l.length ? n - 1 : Math.floor(Math.random() * l.length); soz(kim, l[i], sn); return i; } arada.n = {};
  const UYAN = ['Günaydın!', 'Beş dakika daha isterdim.', 'Rüyamda arıydım. Vızıldıyordum.', 'Kim dokundu bana?', 'Esnedim. Sana da bulaştı mı?', 'Saat kaç? Öğlen mi? Aa!'];
  const TREN = { cukur: ['Çukur. Beklerim, acelem yok.', 'Yine çukur. Yine beklerim.'], tas: ['Yolda bir taş var. Bana bakıyor.', 'Taş hâlâ bakıyor.'], duvar: ['Duvar. Selam, duvar.'], durak: ['Duraktayız. Binen var mı?', 'İkinci durak. Aynı koltuk.'], gidiyor: ['Kalktık! Sıkı tutunun!'] };
  const TERS = { 'sa-cay': 'Çayım döküldü!', 'sa-terlik': 'Başım döndü. Başım yok ama.', 'sa-saat': 'Şimdi altı mı, dokuz mu?', 'sa-ordek': 'Vak! Yani, kav!', 'sa-kus': 'Zzz... düşüyor muyum... zzz.' };
  const BULUT = { ilk: 'Ağlamıyorum! Gözüme çiçek kaçtı.', yag: ['Ağlamıyorum! Yağıyorum!', 'Bu gözyaşı değil. Yağmur provası.', 'Tamam. Biraz ağlıyorum.'], bos: ['Boşa yağdım. Fasulyeler nerede?', 'Buraya kimse bir şey ekmemiş.'], gur: ['GÜRRR! Nereye gidiyorsun?', 'GÜRRR! Beni yalnız bırakma. Yani, bırak!'], puf: ['Püüüf! Yanıma gelme!', 'Püf! Hâlâ burada mısın?'], kucul: 'Küçüldüm. Yukarı gelsene.', bitti: 'Hafifledim.' };
  const cicekSoz = (i, x, y) => { const n = arada('uyan', '#' + i, UYAN, 2.4); if (n === 0) Ses.soyle('ci-' + (1 + Math.floor(Math.random() * 5))); };
  const GUC = { zikzak: ['Zikzak Çizgi! Artık bizimlesin!', 'Artık zikzak izlere merdiven koyabilirsin. Eski sayfalarda da var!'], noktali: ['Noktalı Çizgi! Seni bulduk!', 'Artık noktalı kâğıtları yırtabilirsin. Şehir’de de vardı!'], yuvarlak: ['Yuvarlak! Dönüp durma, gel!', 'Artık ağır şeylere tekerlek takabilirsin.'] };
  // tur.js nesnelerinin sözleri. Tanıklar her sorulduğunda sıradaki sözü söyler, sonunda sonuncuyu tekrarlar.
  const TANIK = {
    semsiyeci: ['Şemsiye! Şemsiyeler bedava!', 'Yağmurluydu dediler. Kırk şemsiye getirdim.', 'Güneş için de olur. Gece ama.'], yangin: ['Ben de zikzağım. Kimse alkışlamıyor.', 'Üstelik ben daha büyüğüm!', 'Alkış mı duydum? Teşekkürler.'],
    corap: ['Eşimi gördün mü? Kırmızı çizgili, solak.', 'Çamaşır makinesinde ayrıldık.', 'Görürsen söyle: Bekliyorum.'], kumanda: ['Ben yemedim. Ama biri kanal değiştirdi.', 'Dün tamdı. Geri sarıp baktım.'], salyangozt: ['Yetişene kadar bitmişti.', 'Ay’a gidiyordum. Geçen yıl çıktım.'], kust: ['Mmmehtap! Mmmışıl mmmışıl!', 'Mmmısırıldı mı? Mmmümkün değil.'],
    kemer: ['Sıra. Numaranız?', 'Yüz yediyi bekliyoruz.', 'Yüz yedi gelmezse yüz yediyi arıyoruz.', 'Sıra. Numaranız?'],
  };
  const EVRAK = { ilk: 'Hoş geldiniz! Form 9 lütfen.', iste: ['', 'Form 9 için Form 4 lazım!', 'Form 4 için de Form 7 lazım!', 'Form 7 için Form 9... Bir dakika. Yine mi?'], yanlis: ['Bu değil! Yanlış form! Ret!', 'Okumadan imzalamam. Okudum. Bu değil!', 'Bu form çok güzel. Ama bu değil.'], sira: 'Yüz on mu? Benim... sıram mı geldi?' };
  const SAYI = { yanlis: ['Olmadı! Baştan sayalım.', 'Sıra bozuldu. Taşlar kızdı.', 'Hayır hayır. En küçükten!'], tamam: ['Sıra tamam!', 'Sayılar dizildi!'] };
  const RENK = { m: 'Mavi!', s: 'Sarı!', k: 'Kırmızı!', ms: 'Mavi ile sarı: Yeşil!', ks: 'Kırmızı ile sarı: Turuncu!', km: 'Kırmızı ile mavi: Mor!', x: 'Üçü karıştı. Çamur oldu!' }, RAD = { m: 'mavi', s: 'sarı', k: 'kırmızı', ms: 'yeşil', ks: 'turuncu', km: 'mor' }, RKOD = { m: '#4aa8e8', s: '#ffd24a', k: '#ff5b45', ms: '#5fc04a', ks: '#ff9a3c', km: '#a05ad0', x: '#7a5a3a' };
  const GOLGE = { ilk: 'BÖÖÖÖ! Çok büyüğüm!', tut: ['Dur! Fenere dokunma!', 'Yaklaşma! Yani... uzaklaşma!', 'Hayır, hayır, hayır!'], kucul: ['', 'Şey... Hâlâ büyüğüm. Az önce daha büyüktüm.', 'Bakma! Küçülüyorum!'], gorundu: 'Kaçmayın... Sarılacaktım sadece.', saril: 'Ay! Pardon. Dikenim değdi.' };
  let altNo = 0; const soz = (kim, m, s) => { G.soz = { kim, m, s: s || Math.max(3.6, m.length * .085) }; };
  function olay(e) {
    const k = S.k; switch (e.t) {
      case 'zip': Ses.kay(300, 620, .16, .13); G.ezH = -.16; sac(k.x, k.y, 4, '#ffe48a', 130); break;
      case 'indi': Ses.kay(190, 90, .1, .12); G.ezH = .22; sac(k.x, k.y, 5, '#ffe48a', 170); break;
      case 'ciz': Ses.his(.22, .3, 2600); sac(e.x, e.y, 6, '#ff6a4c', 160); break; case 'murbitti': Ses.kay(240, 170, .14, .14); arada('mur', 'k', ['Kalemim yoruldu. Yere basayım, geçer.', 'İki çizgi oldu. Yere inince yine çizerim.'], 2.6); break;
      case 'sapkaAt': { Ses.kay(420, 980, .2, .13); const a = ALT[altNo++ % ALT.length]; G.alt = 'sa-' + a[0]; if (S.b.tema === 'sapka') { G.sars = .22; if (!arada.n.ev) { arada('ev', 'k', ['Şapkayı fırlattım, ev sallandı. Demek içindeyiz!'], 3.4); break; } } if (altNo <= ALT.length && !G.soz) soz('k', a[1], 2.4); break; }
      case 'sapkaCarp': Ses.kay(230, 130, .08, .14); sac(e.x, e.y, 5, '#ffe48a', 200); break; case 'sapkaAldi': Ses.tin(660, .12); break; case 'sapkaGeldi': Ses.tin(440, .08); G.ezH = .1; break; case 'uyandi': Ses.arp(4); cicekSoz(S.n.findIndex(o => o.t === 'cicek' && o.x === e.x)); sac(e.x, e.y - 60, 12, '#ffd84a', 330); break;
      case 'renk': Ses.tin(e.r === 'm' ? 520 : 700); yetenekDugme(); break; case 'halka': Ses.tin(660, .16); if (Math.random() < .3) Ses.soyle('ac-dusme'); break; case 'tirman': Ses.kay(420, 700, .12, .09); break;
      case 'mantar': Ses.kay(180, 900, .32, .25); G.mantar[e.i] = .26; G.ezH = -.25; break; case 'muz': Ses.kay(900, 300, .3, .2); sac(k.x, k.y, 6, '#ffe14a', 260); break;
      case 'kus': G.kus[S.n.indexOf(S.n[e.i])] = 1.1; if (e.k === 'merdiven') Ses.kay(700, 1200, .2, .15); else Ses.soyle('m-' + e.k); Ses.arp(3); break;
      case 'vana': Ses.his(.7, .22, 700); Ses.kay(160, 240, .4, .12, 'square'); break; case 'cizgi': Ses.kay(e.var ? 260 : 700, e.var ? 900 : 260, .24, .2); break; case 'gucyok': Ses.kay(240, 170, .16, .14); soz('k', `Buraya ${{ duz: 'düz', kivrik: 'kıvrık', zikzak: 'zikzak', noktali: 'noktalı', yuvarlak: 'yuvarlak' }[e.g]} bir çizgi lazım. Bulunca dönerim!`, 3.2); break;
      case 'catlak': { G.yik = { i: e.i, x: e.x, s: .32 }; const s = S; k.yon = Math.sign(e.x + 20 - k.x) || 1;
        if (S.kim === 'amca') G.yik.s = .08; else if (S.kim === 'acaba') Ses.kay(300, 900, .22, .16);
        setTimeout(() => { if (S !== s) return; Ses.his(.35, .5, 500); G.sars = .25; sac(e.x + 20, e.y, 18, '#e8c25a', 420); }, G.yik.s * 1000);
        soz('k', { cancan: 'Duydum! Burası boşmuş.', amca: 'Şapkam sert çıktı, evladım.', acaba: 'Şüpheli duvar. Kuyruğum çözdü.' }[S.kim], 3); break; }
      case 'gunes': Ses.soyle('g-acele'); soz('gunes', 'Karnımı içeri çektim! Çabuk!', 3.4); break; case 'gidik': soz('gunes', 'Hihihi! Dur! Gıdıklanıyorum!', 2.4); Ses.arp(5); break;
      case 'supp': Ses.his(.4, .35, 900); sac(e.x, e.y, 12, '#8fd2f8', 420); break; case 'kovaGeldi': Ses.tin(440); sac(e.x, e.y - 40, 8, '#ffffff', 200); break;
      case 'esya': Ses.arp(5); sac(e.x, e.y, 14, '#ffd84a', 380); bk(bi).esya[e.i] = true; yaz(); esyaCiz(); break;
      case 'guc': yuva().guc[e.g] = true; yaz(); Ses.arp(5); setTimeout(() => Ses.arp(5), 420); sac(e.x, e.y, 24, '#ff6a4c', 520); if (GUC[e.g]) { soz('k', GUC[e.g][0], 3); ipucu(GUC[e.g][1], 8); } else if (e.g === 'kivrik') { soz('k', 'Kıvrık Çizgi! Yakaladım seni!', 3); ipucu('Artık kıvrık izlere yay koyabilirsin. Kumsal’da da vardı!', 7); } else { soz('k', 'Düz Çizgi! Seni bulduk!', 3); ipucu('Artık raptiyelerin arasına çizgi gerebilirsin.', 5); } break;
      case 'tabela': { G.tab = { x: e.x, s: .5 }; if (e.s === 'gun') { Ses.arp(e.n ? 5 : 2); if (e.n) { sac(e.x, e.y - 150, 12, '#ffd84a', 330); cicekSoz(e.c); } } else if (e.s === 'geri' || e.s === 'gece') { Ses.kay(520, 200, .5, .16); arada('gece', '#' + e.c, ['Oh! Yatağım hâlâ sıcak.', 'Tam uyanmıştım. Peki.', 'İyi geceler. Öğlen ama olsun.'], 2.4); } else { Ses.kay(240, 170, .16, .14); const i = S.n.findIndex(o => o.t === 'cicek' && !o.ac && o.x > e.x); arada('yok', i < 0 ? 'k' : '#' + i, ['O ğ, evladım. Az kalsın kalkıyorduk.', 'Düğün var, gün yok.', 'Davul da yok. Uyumaya devam.'], 3); } break; }
      case 'lale': Ses.kay(e.kir ? 700 : 400, e.kir ? 300 : 900, .2, .18); if (S.n[S.n[e.i].yol[0]].dur !== undefined && e.kir) arada('fren', 'ari', ['Kırmızı! Fren! Freeen!', 'Öndeki durdu, ben de durdum.'], 2.4); break;
      case 'salyangoz': if (e.s === 'son' || Math.abs(e.x - k.x) > 760) break; if (TREN[e.s] && (e.s !== 'gidiyor' || S.t > 1)) { const l = TREN[e.s], n = arada.n['t' + e.s] || 0; if (n < l.length) { arada.n['t' + e.s] = n + 1; soz('salyangoz', l[n], 2.8); } } break;
      case 'bindi': Ses.kay(200, 300, .14, .14); break; case 'yayac': Ses.kay(200, 800, .3, .2); sac(e.x, e.y - 20, 10, '#5fd0b8', 300); break;
      case 'yay': { Ses.kay(160, 260 + e.H * 1.5, .36, .26); G.ezH = -.28; const f = S.n.find(o => o.t === 'kurbaga'); if (f && Math.abs(f.x - e.x) < 500) { G.puan = 1.7; Ses.tin(880, .1, .25); if ((arada.n.puan || 0) < 2) { arada.n.puan = (arada.n.puan || 0) + 1; soz('kurbaga', arada.n.puan === 1 ? 'Dokuz buçuk!' : 'Yine dokuz buçuk!', 1.8); } } break; }
      case 'cevir': { G.cev = .55; Ses.kay(700, 180, .5, .2); Ses.his(.5, .2, 700); const l = S.n.map((o, i) => [o, i]).filter(q => q[0].t === 'sakin' && Math.abs(q[0].x - k.x) < 620 && !arada.n[q[0].r]).sort((a, b) => Math.abs(a[0].x - k.x) - Math.abs(b[0].x - k.x))[0]; if (l) { arada.n[l[0].r] = 1; soz('#' + l[1], TERS[l[0].r], 2.8); } break; }
      case 'bulut': { const m = BULUT[e.s]; if (Array.isArray(m)) arada('b' + e.s, 'bulut', m, 3); else if (m) soz('bulut', m, 3.4);
        if (e.s === 'yag') Ses.his(2.2, .3, 1500); if (e.s === 'gur') { G.sars = .4; Ses.his(.9, .5, 160); } if (e.s === 'puf') Ses.his(1.2, .35, 900);
        if (e.s === 'fasulye') { Ses.arp(5); sac(e.x, S.b.zem - 30, 14, '#7fd05a', 360); ipucu(e.faz === 1 ? 'Şimdi üflüyor. Sen yine de yanına git.' : e.faz === 2 ? 'Utandı. Ona bakınca duruyor, arkanı dönünce geliyor.' : 'Fasulyelerin üstüne zıpla, yanına çık!', 9); }
        if (e.s === 'bitti') { ipucu(''); Ses.arp(5); const s = S; setTimeout(() => { if (S === s) soz('k', { cancan: 'Avucuma sığdı! Gıdıklıyor.', amca: 'Yağ evladım, yağ. İyi gelir.', acaba: 'Dava kapandı. Hava açıldı.' }[S.kim], 2.6); }, 2300); } break; }
      case 'dustu': { Ses.his(.35, .3, 800); if (e.y > S.b.h - 60 || true) sac(k.x, k.y, 10, '#8fd2f8', 360); let h; do h = SILGI[Math.floor(Math.random() * SILGI.length)]; while (h === G.yeniSapka); G.yeniSapka = h; if (S.dus <= 2) Ses.soyle('s-pardon'); break; }
      case 'cizildi': G.sapka = G.yeniSapka || G.sapka; Ses.arp(3); { const h = G.sapka.replace(/-a$/, ''); if (S.dus > 2 || S.dus === 0) Ses.soyle('m-' + h); soz('k', 'Mmm' + h.slice(1).replace('manti', 'mantı').replace('anti', 'antı').replace('ukemmel', 'ükemmel') + '!', 1.8); }
        if (S.ayni >= 5 && (S.b.yardim || []).some(q => q[0] > S.guv.x + 80)) { S.ayni = 0; git('yardim'); } break;
      case 'kral': { const m = e.s === 'dondu' ? KRAL.dondu[e.faz] : KRAL[e.s]; G.bagir = 1.6; soz('kral', m, 3.2); if (e.s === 'yikildi') { G.sars = .4; Ses.his(.6, .5, 300); } if (e.s === 'dondu' || e.s === 'bitti') Ses.arp(5); if (e.s === 'dondu') ipucu(e.faz === 1 ? 'Bayrak ilerledi. Kum topu düşen yeri doldurur!' : 'Bir hendek daha! Toplar gölgenin düştüğü yere iner.', 7); if (e.s === 'bitti') ipucu(''); break; }
      case 'dalga': Ses.his(1.6, .4, 480); break; case 'islandi': Ses.his(.5, .4, 1000); soz('k', 'Blup!', 1.4); break; case 'kazdi': Ses.his(.16, .35, 900); break; case 'kaz': Ses.his(.3, .3, 600); break; case 'kumAt': Ses.kay(500, 200, .5, .08); break;
      case 'kumDustu': Ses.his(.2, .4, 420); sac(e.x, e.y, 10, '#e8c25a', 300); break; case 'kumDoldu': sac(e.x, S.b.zem, 8, '#e8c25a', 220); break; case 'kumlandi': soz('k', 'Kumlandım!', 1.4); break;
      case 'kapi': Ses.arp(5); break;
      case 'kapak': Ses.arp(5); Ses.his(.5, .3, 500); sac(e.x, e.y, 14, '#ffd84a', 340); break; case 'aldi': Ses.tin(620, .14); break; case 'eslesti': Ses.arp(4); sac(e.x, e.y, 14, '#ffd84a', 330); if (S.n[e.i].deger === 'tuhaf') soz('k', 'Ne olduğu belli değil. Tam yerine geldi!', 3); else if (S.n[e.i].t === 'gise') arada('ku', 'k', ['Şekli tuttu!', 'Kutusunu buldu!', 'Cuk oturdu!'], 2.2); else arada('es', 'k', ['Eşini buldu!', 'Kavuştular!', 'Tam uydu!'], 2.4); break;
      case 'uymadi': Ses.kay(240, 170, .16, .14); if (S.n[e.i].t === 'gise') { arada('ku2', 'k', ['Bu kutuya sığmadı.', 'Şekli başka. Öbür kutuya bakalım.', 'Köşesi takıldı!'], 2.6); break; } arada('uy', 'k', { cancan: ['Benziyor ama aynısı değil.', 'Biri benekli, biri değil!'], amca: ['Rengi tuttu, deseni tutmadı, evladım.', 'Bu onun eşi değil.'], acaba: ['Eşleşmedi. Benek uymuyor.', 'Yanlış çorap, doğru ip.'] }[S.kim], 3); break;
      case 'tanik': { const o = S.n[e.i], l = o.m || TANIK[o.r]; Ses.tin(500, .12); soz('#' + e.i, l[Math.min(e.no, l.length - 1)]); break; }
      case 'bocek': Ses.arp(4); sac(e.x, e.y, 8, '#ffe27a', 240); if (!arada.n.boc) { arada.n.boc = 1; ipucu('Ateş böceği seninle geliyor!', 3); } break; case 'lamba': Ses.kay(e.var ? 400 : 700, e.var ? 900 : 300, .3, .18); if (e.var) { Ses.arp(3); sac(e.x, e.y, 14, '#ffe27a', 300); } break;
      case 'zil': { Ses.tin(988, .2); Ses.tin(784, .2, .22); const l = ['Kim o?', 'Bu saatte kim o?', 'Yine mi sen? Gel, çay var.', 'Işığı ben kapattım. Uyuyorum.', 'Zil çaldı mı? Ben mi duydum?', 'Komşu! Işığın açık kalmış!'], d = bi === 3 ? 2 : bi === 4 ? 4 : 0; arada('zil', '#' + S.n[e.i].ci[0], [...l.slice(d), ...l.slice(0, d)].slice(0, 4), 2.2); break; }
      case 'sayi': if (e.var) { Ses.arp(e.son ? 5 : 2); Ses.tin(440 + 110 * S.n[S.n[e.i].l].no, .16); sac(e.x, e.y, 8, '#ffe27a', 240); if (e.son) arada('st', 'k', SAYI.tamam, 2); } else { Ses.kay(300, 140, .3, .16); if (e.n || !arada.n.sy) arada('sy', 'k', SAYI.yanlis, 2.4); } break;
      case 'kol': Ses.kay(180, 420, .2, .2, 'square'); Ses.his(.3, .3, 700); break;
      case 'kum': Ses.tin({ dur: 392, geri: 523, ileri: 784 }[e.k], .16); if (e.k === 'dur') { Ses.kay(700, 200, .25, .14); arada('kd', 'k', ['Durdu! Ben durdurdum!', 'Bekle orada.'], 1.8); } else if (e.k === 'geri') { Ses.kay(900, 250, .6, .14); arada('kg', 'k', ['Geri sarıyoruz!', '!royiras ireG'], 2); } else { Ses.kay(300, 1100, .5, .14); arada('ki', 'k', ['Vızzzt! Zaman hızlandı!', 'Bir günde üç gün geçti!'], 2); } break;
      case 'koprup': if (e.s === 'kuruldu') Ses.arp(4); else { Ses.his(.6, .5, 400); G.sars = .2; } break;
      case 'boya': Ses.kay(260, 620, .18, .18); sac(e.x, e.y - 90, 10, RKOD[e.r], 260); if (!e.ayni) soz('k', RENK[e.r], 1.9); break;
      case 'yikandi': Ses.his(.5, .35, 1300); sac(e.x, e.y - 90, 12, '#cfefff', 300); soz('k', 'Fırça tertemiz!', 1.6); break;
      case 'boyandi': Ses.arp(5); Ses.his(.4, .3, 800); sac(e.x, e.y, 26, RKOD[e.r], 480); arada('by', 'k', ['Kapı boyandı, kapı açıldı!', 'Oh! Renk geldi!', 'Yedi yıldır bunu bekliyormuş!'], 2.2); break;
      case 'renkyanlis': Ses.kay(240, 170, .16, .14); soz('k', !e.r ? 'Fırça boş. Önce kovaya batırayım.' : e.r === 'x' ? 'Çamur rengi istemiyor. Fırçayı yıkayayım.' : `Kapı ${RAD[e.ister]} istiyor. Fırçada ${RAD[e.r]} var.`, 2.8); break;
      case 'evrak': { G.bagir = e.s === 'at' || e.s === 'dustu' ? G.bagir : 1.4; if (e.s === 'ilk') soz('evrak', EVRAK.ilk, 3.4); else if (e.s === 'iste') { Ses.arp(3); G.sars = .2; soz('evrak', EVRAK.iste[e.faz], 3.4); ipucu(e.faz === 1 ? 'Damga düşerken gölgesinden kaç!' : e.faz === 2 ? 'Oklara bak. Formlar nereye gidiyor?' : 'Formlar birbirini istiyor! Çemberin dışında kırmızı bir makine var.', 9); } else if (e.s === 'yanlis') { Ses.kay(240, 140, .3, .18); arada('ey', 'evrak', EVRAK.yanlis, 2.6); } else if (e.s === 'al') { G.bagir = 0; Ses.tin(620, .14); } else if (e.s === 'fis') { G.bagir = 0; Ses.arp(4); soz('k', { cancan: 'Yüz on! Kimse ona numara vermemiş!', amca: 'Bu da onun numarası olsun, evladım.', acaba: 'Sıra fişi. Evrak’ın kendisi sırada!' }[S.kim], 3); }
        else if (e.s === 'at') Ses.kay(600, 260, .4, .08); else if (e.s === 'dustu') { Ses.his(.25, .5, 260); G.sars = .14; } else if (e.s === 'damgalandi') { G.bagir = 0; soz('k', { cancan: 'Kafama RET yazdı!', amca: 'Reddedildim, evladım.', acaba: 'Damgalandım. İtiraz ediyorum.' }[S.kim], 1.8); } else if (e.s === 'sira') { G.bagir = 0; ipucu(''); Ses.arp(5); soz('evrak', EVRAK.sira, 3.4); const s = S; setTimeout(() => { if (S === s) soz('k', { cancan: 'Evet! Sıra sende. Buyur!', amca: 'Otur evladım, bir çay iç.', acaba: 'Yüz on numara. Dosyan kapandı.' }[S.kim], 2.8); }, 3500); } break; }
      case 'camasir': Ses.kay(200, 760, .3, .24); G.ezH = -.26; break; case 'izac': Ses.kay(200, 900, .34, .2); sac(e.x, e.y - 40, 12, '#ffd84a', 320); break; case 'yirt': Ses.his(.5, .55, 2400); G.sars = .15; sac(e.x, e.y, 16, '#fff6dc', 420); arada('yirt', 'k', ['Cırrrt!', 'Buradan yırtınız. Yırttım!', 'Cart curt!'], 2); break;
      case 'golge': { const m = GOLGE[e.s]; if (e.s === 'tut') arada('gt', 'golge', m, 2.4); else if (e.s === 'kucul') { soz('golge', m[e.faz], 3); Ses.arp(4); ipucu(e.faz === 1 ? 'Diken topları yuvarlanıyor. Üstlerinden zıpla, feneri yine çek.' : 'Bir kez daha! Bayrağa kadar geri çek.', 7); } else if (e.s === 'urperdi') { soz('k', 'Ürperdim!', 1.4); Ses.kay(600, 200, .3, .14); } else if (e.s === 'at') Ses.kay(180, 120, .3, .1); else if (e.s === 'gorundu') { ipucu('Yanına git.', 6); soz('kirpi', m, 3.4); Ses.arp(5); } else if (e.s === 'saril') { ipucu(''); soz('kirpi', m, 2.6); Ses.arp(5); const s = S; setTimeout(() => { if (S === s) soz('k', { cancan: 'Sen ne kadar küçükmüşsün!', amca: 'Gel evladım. Dikenin bana işlemez.', acaba: 'Gölge büyük, sahibi küçük. Dosya kapandı.' }[S.kim], 2.8); }, 2700); } else { soz('golge', m, 3); G.sars = .4; Ses.his(.8, .5, 200); } break; }
    }
  }
  // Bir engel oynayan kahramana göre değilse nedeni bir kez söylenir.
  const DEGIL = { halka: ['acaba', { cancan: 'Bu halka kuyruk istiyor. Ben köprü çizerim.', amca: 'Halkaya kuyruk lazım, evladım. Ben süzülürüm.' }], renk: ['acaba', { cancan: 'Bu taşları ancak Acaba’nın gözleri açıyor.', amca: 'Bu taşlar Acaba’nın gözünü bekliyor, evladım.' }], ruzgar: ['amca', { cancan: 'Rüzgâr hafif. Beni kaldırmaz, Günebakan’ı kaldırır.', acaba: 'Bu rüzgâr ancak Günebakan’ı uçurur. Not aldım.' }] };
  function degil() { const k = S.k; if (G.soz || !k.yer) return; for (const o of S.n) { const q = DEGIL[o.t]; if (!q || q[0] === S.kim || arada.n['d' + o.t]) continue; const x = o.t === 'halka' ? o.x : o.x + (o.w || 120) / 2; if (Math.abs(k.x - x) < (o.t === 'halka' ? 230 : 70) && Math.abs(k.y - o.y) < 420) { arada.n['d' + o.t] = 1; soz('k', q[1][S.kim], 3.4); return; } } }
  function sozler() { const k = S.k; degil(); S.b.soz.forEach((q, i) => { if ((q[5] !== undefined && q[5] !== S.ters) || gosterildi.has(i) || k.x < q[0] || k.x > q[1] || !(k.yer || q[2] === 'sal')) return; gosterildi.add(i); const m = typeof q[3] === 'string' ? q[3] : q[3][S.kim], s = !q[4] ? '' : typeof q[4] === 'string' ? q[4] : q[4][S.kim]; if (q[2] === 'i') ipucu(m, 8); else soz(q[2], m); if (s) Ses.soyle(s); }); }
  function bitir() {
    const b = B[bi], y = yuva(), r = bk(bi), once = acikSapka(y); r.bitti = true; if (ilerle(GRUP) < bi + 1) { const n = Math.min(bi + 1, B.length - 1); if (GRUP === 'kumsal') y.acik = n; else (y.ac || (y.ac = {}))[GRUP] = n; } yaz();
    if (b.boss) { const g = GRUP; const no = GR.findIndex(q => q[0] === g), sn = GR[no + 1]?.[0]; slayt(no ? 'son' + (no + 1) : 'son', () => { if (sn && Bolumler[sn]) { grupSec(sn); y.grup = sn; yaz(); } git('harita'); }); return; }
    $('sonad').textContent = b.ad + ' bitti!'; $('sonesya').innerHTML = b.esya.map((e, i) => r.esya[i] ? `<span style="background-image:url(img/${e.r}.webp)"></span>` : '<span class="yok">?</span>').join(''); const n = b.esya.filter((_, i) => r.esya[i]).length;
    $('sonnot').textContent = n === b.esya.length ? 'Kayıp eşyaların hepsini buldun!' : `${b.esya.length - n} eşya daha saklı. Başka bir kahramanla ya da yeni bir çizgiyle dönmeyi dene.`; $('sonraki').hidden = bi + 1 >= B.length; git('sonuc');
  }
  const duraklat = m => { if (ekran !== 'oyun') return; $('durakad').textContent = B[bi].ad; $('duraknot').textContent = m || ''; $('duraknot').hidden = !m; git('durak'); };

  // ---- müzik: kısa notalardan yavaş bir döngü
  const EZ = [0, 7, 4, 7, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 7, 5, 9, 12, 9, 7, 4, 2, 4, 5, 4, 2, 7, 4, 2, 0, -1], BS = [0, 0, -3, -3, 5, 5, -5, -5]; let vur = 0, vurT = 0, muzik = true;
  function muzikAdim(dt) { if (!Ses.acik || !muzik) return; vurT -= dt; if (vurT > 0) return; vurT += .27; const i = vur++ % 64, k = (B[bi]?.boss && ekran === 'oyun' ? -4 : 0) + ({ cayir: 3, sehir: -2, buro: 5, arka: 1, son: -4 }[GRUP] || 0); if (i % 4 === 0) Ses.tin(131 * 2 ** ((BS[(i >> 3) % 8] + k) / 12), .07); if (EZ[i % 32] > -2 && (i % 32) % 3 !== 2) Ses.tin(392 * 2 ** ((EZ[i % 32] + k) / 12), .035); }

  // ---- döngü
  function kareCiz(dt) { c.setTransform(olcek, 0, 0, olcek, 0, 0); Ciz.kare(c, S, G, W, dt); }
  function dongu(ms) {
    requestAnimationFrame(dongu); const gecen = Math.min(100, ms - son || 16); son = ms; Girdi.kol(gecen); const dt = gecen / 1000;
    if (ekran === 'oyun' && S) {
      if (G.cev > 0) birikim = 0; else birikim += dt; let g = null; if (G.puan > 0) G.puan -= dt; if (G.tab) G.tab.s -= dt; while (birikim >= Dunya.DT) { birikim -= Dunya.DT; const o = g ? { ...g, zb: false, yt: false } : (g = Girdi.oku()); Dunya.adim(S, o); for (const e of S.ev.splice(0)) { olay(e); if (ekran !== 'oyun') break; } if (ekran !== 'oyun') break; }
      if (ekran === 'oyun') { sozler(); if (ipS > 0) { ipS -= dt; if (ipS <= 0) $('ipucu').hidden = true; } if (G.bagir > 0) G.bagir -= dt; for (const o of [G.kus, G.mantar]) for (const a in o) o[a] -= dt; muzikAdim(dt); if (S.bitti && S.bitis > (S.b.boss ? .3 : .7)) bitir(); }
      kareCiz(dt);
    } else if (['oyuncu', 'kahraman', 'sapka'].includes(ekran)) { for (const b of $('e-' + ekran).querySelectorAll('[data-kim]')) { const k = b.querySelector('canvas'), o = b === document.activeElement; if (k) resimli(k, b.dataset.kim, { sapka: b.dataset.sapka ?? (ekran === 'oyuncu' ? '' : yuva()?.sapka), kos: o && b.dataset.kim !== 'amca', faz: ms / 90 }); } muzikAdim(dt); }
    else if (ekran === 'harita') muzikAdim(dt);
  }

  // ---- düğmeler
  const tikla = (i, f) => $(i).addEventListener('click', () => { Ses.uyan(); Ses.tik(); f(); });
  tikla('basla', () => git('oyuncu')); tikla('tanitim', () => { location.href = 'tanitim/'; }); tikla('slaytileri', ileri); tikla('kah-degis', () => git('kahraman')); tikla('kah-geri', () => git(yuva()?.kim ? 'harita' : 'oyuncu')); tikla('sapkalar', () => git('sapka'));
  tikla('durdur', () => duraklat()); tikla('surdur', () => { git('oyun'); son = performance.now(); }); tikla('bastan', () => oyna(bi)); tikla('cik', () => { S = null; git('harita'); });
  tikla('y-evet', () => { git('oyun'); Dunya.tasi(S); }); tikla('y-hayir', () => git('oyun')); tikla('sonraki', () => oyna(bi + 1)); tikla('tekrar', () => oyna(bi)); tikla('soncik', () => { S = null; git('harita'); });
  for (const b of document.querySelectorAll('[data-git]')) b.addEventListener('click', () => { Ses.uyan(); Ses.tik(); git(b.dataset.git); });
  const sesY = () => { for (const b of document.querySelectorAll('.sesd')) b.textContent = Ses.acik ? 'Ses açık' : 'Ses kapalı'; }; for (const b of document.querySelectorAll('.sesd')) b.addEventListener('click', () => { Ses.degistir(); Ses.tik(); sesY(); }); sesY();
  const turu = t => { sahne.classList.remove('dokun', 'klavye', 'kol', 'tuslu'); sahne.classList.add(t); if (t !== 'dokun') sahne.classList.add('tuslu'); if (G) G.tur = t; if (!$('ipucu').hidden) $('ipucu').innerHTML = yaziya(ipM); };
  Girdi.kur({ turDegisti: turu, menu: gez, duraklat: () => duraklat(), kolKoptu: () => duraklat('Oyun kolunun bağlantısı kesildi. Takınca ya da ekrana dokununca sürer.'), oyunda: () => ekran === 'oyun' }); turu(Girdi.tur);
  Girdi.dokunma($('yon'), $('b-zip'), $('b-yt'), dondur);
  for (const t of ['touchstart', 'gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(t, e => { if (e.target.closest?.('#dokun, #tuval') || t !== 'touchstart') e.preventDefault(); }, { passive: false });
  addEventListener('pointerdown', () => Ses.uyan(), true); addEventListener('keydown', () => Ses.uyan(), true); document.addEventListener('visibilitychange', () => { if (document.hidden) duraklat(); });

  $('surum').textContent = 'Sürüm ' + SURUM; boyut(); git('baslik');
  Promise.all([Ciz.yukle('img/', p => { $('cubuk').firstChild.style.width = p * 100 + '%'; }), document.fonts?.load ? document.fonts.load('600 20px Mali').catch(() => {}) : 0]).then(() => { $('cubuk').hidden = true; $('basla').hidden = false; $('basla').focus({ preventScroll: true }); son = performance.now(); requestAnimationFrame(dongu); Ciz.arkadan('img/'); });
  if ('serviceWorker' in navigator && location.hostname.endsWith('github.io')) { const eski = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (eski && ekran === 'baslik') location.reload(); }); navigator.serviceWorker.register('sw.js').catch(() => {}); } // yeni sürüm inince açılış ekranı kendiliğinden yenilenir
}
