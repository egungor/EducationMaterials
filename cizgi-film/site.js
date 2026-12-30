// Can Çizdi, Canlandı: karakterlere dokununca konuşurlar.
// Kural: ses yalnızca bir dokunuşla başlar ve aynı anda tek ses çalar.
{
  const VERI = JSON.parse(document.getElementById('veri').textContent);
  // Canlı Top'un kılıklarının yeri: x, y, en, boy (topun yarıçapı cinsinden, merkeze göre)
  const YER = { 'k-mahvolduk': [-1.56, -1.353, 3.233, 2.107], 'k-mahvolduk-a': [-1.787, -1.913, 3.627, 2.033], 'k-makarna': [-1.353, -2.267, 2.747, 3.667], 'k-mantar': [-1.613, -1.84, 3.26, 1.78], 'k-manti': [-1.193, -1.953, 2.42, 1.913], 'k-manzara': [-1.633, -1.627, 3.3, 3.16], 'k-mayista': [-1.44, -1.627, 3.42, 1.693], 'k-maymun': [-1.213, -1.553, 2.46, 2.467], 'k-maymun-a': [-1.613, -0.593, 3.427, 1.867], 'k-mehtap': [-1.807, -1.707, 3.587, 1.673], 'k-merhaba': [-2.06, -0.947, 4.173, 2.28], 'k-midye': [-1.713, -1.593, 3.56, 3.387], 'k-midye-a': [-1.713, -1.9, 3.473, 1.913], 'k-moda': [-1.14, -1.693, 2.373, 3.8], 'k-mozart': [-1.667, -1.573, 3.52, 2.947], 'k-mucize': [-1.32, -2.113, 3.373, 3.0], 'k-mucize-a': [-0.553, -2.553, 1.14, 1.333], 'k-mukemmel': [-1.187, -1.927, 2.413, 3.527], 'k-mukemmel-a': [-1.747, -0.38, 3.527, 2.073], 'k-muz': [-1.48, -2.1, 3.0, 2.66] };
  const M = new Map(VERI.M), KELIMELER = VERI.M.map(k => k[0]);
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
  const hepsi = (s, k = document) => [...k.querySelectorAll(s)];

  /* ---------- Ses ---------- */
  // iPhone kilitlenince, telefon çalınca ya da başka uygulamaya geçilince tarayıcının ses motoru
  // "çalışıyor" görünüp takılı kalabilir. Bu yüzden sayfa gizlenince motor bırakılır, kesinti
  // görülürse sonraki dokunuşta yenilenir, çalarken takılırsa söz yedek öğeden baştan çalar.
  let ac = null, olcer = null, bozuk = false, yokla = null;   // yokla: motorun saati son dokunuştan beri yürümüş mü
  let oge = null, sessizlik = '', susSaat = 0;   // oge: sessiz döngü; takılmada sözü de o çalar
  let calan = null;             // { ses, bitir, kaynak, ogeler, kare }
  let sira = 0;                 // yalnız en son dokunuş çalar
  const TAKILDI = 600, INMEDI = 8000;            // bu kadar ms ilerlemeyen ses takılmış sayılır
  const ham = new Map(), hazir = new Map();

  // iPhone sessizdeyken de çalsın diye ses "medya" olarak tanıtılır. Dokunuşta çalınan öğe
  // sonradan da izinli kalır; yedek yol bu yüzden aynı öğeyi kullanır.
  function medya() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* eski sürüm */ }
    clearTimeout(susSaat);
    if (!navigator.maxTouchPoints) return;
    if (!oge) {
      const n = 8000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), y = (o, t) => [...t].forEach((h, i) => { b[o + i] = h.charCodeAt(0); });
      y(0, 'RIFF'); v.setUint32(4, 36 + n, true); y(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); y(36, 'data'); v.setUint32(40, n, true);
      try { sessizlik = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); } catch (e) { return; }
      oge = document.createElement('audio'); oge.setAttribute('playsinline', '');
    }
    if (!oge.loop) { oge.loop = true; oge.src = sessizlik; }
    if (oge.paused) { const p = oge.play(); if (p) p.catch(() => {}); }
  }
  function birak() {            // motoru at; sonraki dokunuş yenisini kurar
    const a = ac; ac = olcer = null; bozuk = false;
    if (a) { a.onstatechange = null; try { const p = a.close(); if (p) p.catch(() => {}); } catch (e) { /* zaten kapalı */ } }
  }
  function uyan() {             // yalnızca bir dokunuşun içinden çağrılır
    medya();
    if (ac && yokla && performance.now() - yokla.an > 300 && ac.currentTime - yokla.saat < (performance.now() - yokla.an) / 2000) bozuk = true;
    if (ac && (bozuk || ac.state === 'closed' || ac.state === 'interrupted')) birak();
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ac = new AC(); } catch (e) { ac = null; return; }
      const a = ac, k = a.createDynamicsCompressor(); k.threshold.value = -12; k.connect(a.destination);
      const cikis = a.createGain(); cikis.gain.value = 1.35; cikis.connect(k);
      olcer = a.createAnalyser(); olcer.fftSize = 512; olcer.connect(cikis);
      let calisti = a.state === 'running';
      a.onstatechange = () => { if (a.state === 'running') calisti = true; else if (calisti && a === ac) bozuk = true; };
    }
    if (ac.state !== 'running') { const p = ac.resume(); if (p) p.catch(() => {}); }
    yokla = { an: performance.now(), saat: ac.currentTime };
  }
  const adres = ad => 'ses/' + ad + '.mp3';
  function indir(ad) {
    if (!ham.has(ad)) ham.set(ad, fetch(adres(ad)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(() => { ham.delete(ad); return null; }));
    return ham.get(ad);
  }
  const enCok = (soz, ms) => new Promise(r => { const s = setTimeout(r, ms, null); soz.then(d => { clearTimeout(s); r(d); }, () => { clearTimeout(s); r(null); }); });
  async function coz(ad) {      // çözülmüş ses; inmez ya da çözülmezse null
    if (hazir.has(ad)) return hazir.get(ad);
    const a = ac, h = await enCok(indir(ad), INMEDI);
    if (!h) { ham.delete(ad); return null; }
    if (!a) return null;
    const b = await enCok(new Promise((ol, olmaz) => { const p = a.decodeAudioData(h.slice(0), ol, olmaz); if (p && p.then) p.then(ol, olmaz); }), 1000);
    if (b) hazir.set(ad, b); else if (a === ac) bozuk = true;
    return b;
  }

  function kes(c) {
    const k = c.kaynak; c.kaynak = null;
    if (!k) return;
    k.onended = k.onerror = null;
    try { if (k.stop) { k.stop(); k.disconnect(); } else k.pause(); } catch (e) { /* zaten bitti */ }
  }
  function dur() {
    sira++;
    if (!calan) return;
    const c = calan; calan = null;
    cancelAnimationFrame(c.kare);
    kes(c);
    c.temizle();
    clearTimeout(susSaat); susSaat = setTimeout(() => { if (!calan && oge) oge.pause(); }, 20000);
  }

  // ses: dosya adı, kim: konuşan, dugme: basılan düğme, balon: { yer, yazi }, agiz: her karede (açık mı)
  async function soyle({ ses, kim, dugme, balon, agiz, bitince }) {
    dur(); uyan();
    const no = sira;
    const ogeler = kim ? hepsi('[data-kisi="' + kim + '"]') : [];
    const dugmeler = dugme ? [dugme] : [];
    if (kim) dugmeler.push(...hepsi('.soz[data-ses="' + ses + '"]').filter(d => d !== dugme));
    dugmeler.forEach(d => d.classList.add('calan'));
    ogeler.forEach(o => o.classList.add('konusuyor'));
    if (balon) {
      const y = balon.yer; y.textContent = balon.yazi;
      if (balon.ad) { const b = document.createElement('b'); b.textContent = balon.ad; y.prepend(b, ' '); }
      y.hidden = false; y.parentNode.classList.add('dolu');
    }
    const c = calan = { ses, kim, kaynak: null, kare: 0, temizle() {
      dugmeler.forEach(d => d.classList.remove('calan'));
      ogeler.forEach(o => { o.classList.remove('konusuyor', 'agiz'); const g = o.querySelector('.govde'); g.style.removeProperty('--gx'); g.style.removeProperty('--gy'); });
      if (balon) { balon.yer.hidden = true; balon.yer.parentNode.classList.remove('dolu'); }
      if (agiz) agiz(false, true);
      if (bitince) bitince();
    } };
    const b = await coz(ses);
    if (no !== sira) return;                       // bu arada başka yere dokunuldu
    const son = () => { if (calan === c) dur(); };
    let ornek = null, saat = null, bitis = Infinity;             // saat: sesin kendi saati
    let sonSaat = -1, onceki = 0, durgun = 0;                    // durgun: saat kaç ms'dir ilerlemiyor
    const yedek = () => {                          // düz ses öğesi: motor takılınca ya da çözülemeyince
      kes(c); ornek = null; bitis = Infinity; sonSaat = -1; durgun = 0;
      const k = c.kaynak = oge || new Audio();
      k.loop = false; k.src = adres(ses); k.onended = k.onerror = son; saat = () => k.currentTime;
      const p = k.play(); if (p) p.catch(() => { if (c.kaynak === k) son(); });
    };
    if (b && ac) {
      const a = ac, k = a.createBufferSource(); k.buffer = b; k.connect(olcer); k.onended = son; c.kaynak = k;
      ornek = new Uint8Array(olcer.fftSize); saat = () => a.currentTime; bitis = a.currentTime + b.duration + 1;
      try { k.start(); } catch (e) { yedek(); }
    } else yedek();
    let acik = false, degisim = 0;
    const ciz = t => {
      if (calan !== c) return;
      const simdi = saat();
      durgun = simdi === sonSaat ? durgun + Math.min(t - onceki, 50) : 0; sonSaat = simdi; onceki = t;
      if (simdi > bitis) { son(); return; }        // bitti ama haber gelmedi
      if (durgun > (ornek ? TAKILDI : INMEDI)) {
        if (!ornek) { son(); return; }             // yedek de ilerlemiyor: balon ekranda kalmasın
        birak(); yedek();
      }
      let g = .12;
      if (ornek) { olcer.getByteTimeDomainData(ornek); let s = 0; for (const o of ornek) { const f = (o - 128) / 128; s += f * f; } g = Math.sqrt(s / ornek.length); }
      const yeni = ornek ? g > (acik ? .05 : .075) : t % 260 < 150;
      if (yeni !== acik && t - degisim > 70) { acik = yeni; degisim = t; ogeler.forEach(o => o.classList.toggle('agiz', acik)); if (agiz) agiz(acik, false); }
      if (!azHareket.matches) { const e = Math.min(g, .3) * .16; ogeler.forEach(o => { const y = o.querySelector('.govde').style; y.setProperty('--gy', (1 + e).toFixed(3)); y.setProperty('--gx', (1 - e * .6).toFixed(3)); }); }
      c.kare = requestAnimationFrame(ciz);
    };
    c.kare = requestAnimationFrame(ciz);
  }

  /* ---------- Dokunuşlar ---------- */
  const kacinci = {};
  const karistir = d => { d = [...d]; for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };
  const balonu = oge => { const s = oge.closest('[data-sahne]'); return s && s.querySelector('.balon'); };

  // Replik düğmesi: çal, yeniden basınca sus.
  hepsi('.soz').forEach(d => d.addEventListener('click', () => {
    if (d.classList.contains('calan')) { dur(); return; }
    const { ses, kim } = d.dataset;
    const tarh = kim === 'cicekler' && document.querySelector('.tarh');
    if (tarh) tarh.classList.add('hepsi');
    const b = kim === 'anlatici' ? { yer: document.querySelector('.kapak .balon'), yazi: VERI.anlatici } : null;
    soyle({ ses, kim, dugme: d, balon: b, bitince: tarh ? () => tarh.classList.remove('hepsi') : null });
    const i = (VERI.sozler[kim] || []).findIndex(s => s[0] === ses); if (i >= 0) kacinci[kim] = i + 1;
  }));

  // Söz balonuna dokununca susar.
  document.querySelector('.kapak .balon').addEventListener('click', dur);

  // Karakterin kendisi: her dokunuşta sıradaki repliği söyler.
  hepsi('[data-kisi]').forEach(o => o.addEventListener('click', () => {
    const kim = o.dataset.kisi, l = VERI.sozler[kim], n = (kacinci[kim] || 0) % l.length;
    kacinci[kim] = n + 1;
    const b = o.classList.contains('h') ? balonu(o) : null;
    soyle({ ses: l[n][0], kim, balon: b && { yer: b, ad: VERI.adlar[kim], yazi: l[n][1] } });
  }));

  // Çiçekler
  hepsi('.cicek').forEach(o => o.addEventListener('click', () => {
    const b = balonu(o); o.classList.add('konusuyor');
    soyle({ ses: o.dataset.ses, balon: { yer: b, yazi: o.dataset.soz }, bitince: () => o.classList.remove('konusuyor') });
    o.classList.add('konusuyor');
  }));

  // Kuşlar: yalnızca M ile başlayan kelimeler
  let torba = [];
  const kelimeCek = () => { if (!torba.length) torba = karistir(KELIMELER); return torba.pop(); };
  hepsi('.kus').forEach(o => {
    const i = o.querySelector('i');
    o.addEventListener('click', () => {
      const k = kelimeCek();
      soyle({ ses: 'm-' + k, balon: { yer: balonu(o), yazi: M.get(k) }, agiz: (acik) => i.style.setProperty('--k', acik ? 2 : 0) });
    });
  });

  // Canlı Top: söylediği kelimenin kılığına girer
  let topHazirla = () => {};
  const top = document.querySelector('[data-top]');
  if (top) {
    const kap = top.querySelector('.topg'), ilkYuz = top.querySelector('.yuz'), R = 100 / 2.294;
    const yuzu = k => k === 'mahvolduk' ? 'vay' : k === 'moda' ? 'bak' : 'mutlu';
    // Her kılık parçası ve yüz kendi yerinde, kendi ölçüsünde durur; değişirken yalnız görünürlük değişir.
    const katman = (ad, q, once) => {
      const i = new Image(); i.alt = ''; i.className = 'gizli';
      if (q) { i.style.left = 50 + q[0] * R + '%'; i.style.top = 50 + q[1] * R + '%'; i.style.width = q[2] * R + '%'; } else i.classList.add('yuz');
      kap.insertBefore(i, once);
      i.src = 'img/' + ad + '.webp';
      const yuklendi = () => new Promise((ol, olmaz) => { if (i.complete) i.naturalWidth ? ol() : olmaz(); else { i.onload = ol; i.onerror = olmaz; } });
      return { i, hazir: i.decode ? i.decode().catch(yuklendi) : yuklendi() };
    };
    const kiliklar = new Map(), yuzler = { mutlu: ilkYuz };
    const kilik = k => {        // parçaları iner ve çözülür; olmazsa sonraki istekte yeniden denenir
      if (!kiliklar.has(k)) {
        const p = [];
        if (YER['k-' + k + '-a']) p.push(katman('k-' + k + '-a', YER['k-' + k + '-a'], kap.firstChild));
        p.push(katman('k-' + k, YER['k-' + k], null));
        kiliklar.set(k, { p, hazir: Promise.all(p.map(x => x.hazir)).catch(e => { p.forEach(x => x.i.remove()); kiliklar.delete(k); throw e; }) });
      }
      return kiliklar.get(k);
    };
    const yuzleriAc = () => ['acik', 'vay', 'bak'].forEach(a => { const y = katman('top-' + a, null, ilkYuz.nextSibling); y.hazir.then(() => { yuzler[a] = y.i; }, () => y.i.remove()); });
    let yuz = ilkYuz, ustte = null, kilikNo = 0, hazirlandi = false;
    const yuzVer = a => { const y = yuzler[a] || (a !== 'acik' && ilkYuz); if (!y || y === yuz) return; y.classList.remove('gizli'); yuz.classList.add('gizli'); yuz = y; };
    const giydir = k => {       // önü, arkası ve eskisi aynı anda değişir
      const no = ++kilikNo, y = kilik(k), degis = yeni => { if (no !== kilikNo || yeni === ustte) return; if (ustte) ustte.p.forEach(x => x.i.classList.add('gizli')); if (yeni) yeni.p.forEach(x => x.i.classList.remove('gizli')); ustte = yeni; };
      y.hazir.then(() => degis(y), () => degis(null));
    };
    topHazirla = () => { if (hazirlandi) return; hazirlandi = true; yuzleriAc(); KELIMELER.forEach(k => kilik(k).hazir.catch(() => {})); };
    let topTorba = [];
    const giyin = (k, dugme) => {
      giydir(k); topHazirla();
      const b = balonu(top);
      soyle({ ses: 'm-' + k, dugme, balon: { yer: b, yazi: M.get(k) }, agiz: acik => yuzVer(acik ? 'acik' : yuzu(k)) });
      yuzVer(yuzu(k));
    };
    const dugmeler = hepsi('.kelime');
    dugmeler.forEach(d => d.addEventListener('click', () => giyin(d.dataset.kelime, d)));
    top.addEventListener('click', () => { if (!topTorba.length) topTorba = karistir(KELIMELER); const k = topTorba.pop(); giyin(k, dugmeler.find(d => d.dataset.kelime === k)); });
  }

  // Konuşmayanlar: ses yok, yalnızca kıpırdarlar.
  hepsi('[data-sessiz]').forEach(o => { let s = 0; o.addEventListener('click', () => { dur(); clearTimeout(s); o.classList.add('oynuyor'); s = setTimeout(() => o.classList.remove('oynuyor'), 1400); }); });

  /* ---------- Bu ses kimin? ---------- */
  {
    const cal = document.getElementById('bilmece-cal'), yazi = cal.querySelector('span'), kutu = document.querySelector('.secenek'), sonuc = document.querySelector('.sonuc');
    const adiGecen = ['ac-ad', 'cc-ad', 'cc-iki', 'gb-ad', 'gb-cicek', 's-ben', 'k-sira', 'ci-hep', 'cc-gidik'];
    const kisiler = Object.keys(VERI.sozler).filter(k => VERI.sozler[k].length > 1);
    let soru = null, bekleyen = [];
    const caldir = () => soyle({ ses: soru.ses, dugme: cal });
    const yeni = () => {
      if (!bekleyen.length) bekleyen = karistir(kisiler);
      const kim = bekleyen.pop(), l = VERI.sozler[kim].filter(s => !adiGecen.includes(s[0]));
      soru = { kim, ses: l[Math.floor(Math.random() * l.length)][0], bitti: false };
      const uc = karistir([kim, ...karistir(kisiler.filter(k => k !== kim)).slice(0, 2)]);
      kutu.replaceChildren(...uc.map(k => {
        const d = document.createElement('button'), i = new Image(192, 192); d.type = 'button'; i.src = 'img/yuz-' + k + '.webp'; i.alt = ''; d.append(i, VERI.adlar[k]);
        d.addEventListener('click', () => {
          if (soru.bitti || d.disabled) return;
          if (k !== soru.kim) { d.classList.add('yanlis'); d.disabled = true; sonuc.textContent = 'Bu o değil. Bir daha dinle.'; caldir(); return; }
          soru.bitti = true; d.classList.add('dogru'); sonuc.textContent = 'Bildin! Bu ses: ' + VERI.adlar[k] + '.'; yazi.textContent = 'Yeni ses'; dur();
        });
        return d;
      }));
      kutu.hidden = false; sonuc.textContent = ''; yazi.textContent = 'Sesi dinle';
    };
    cal.addEventListener('click', () => { if (cal.classList.contains('calan')) { dur(); return; } if (!soru || soru.bitti) yeni(); caldir(); });
  }

  /* ---------- Sayfa ---------- */
  // Gizlenince motor bırakılır: dönüşteki ilk dokunuş, sayfa yeni açılmış gibi temiz başlar.
  const gizlendi = () => { dur(); clearTimeout(susSaat); if (oge) oge.pause(); birak(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) gizlendi(); });
  addEventListener('pagehide', gizlendi);

  // Bölüm yaklaşınca sesleri indirilir, üstteki yüz işaretlenir.
  const serit = document.querySelector('.serit .kay');
  if ('IntersectionObserver' in window) {
    const yakin = new IntersectionObserver(l => l.forEach(g => {
      if (!g.isIntersecting) return;
      yakin.unobserve(g.target);
      const id = g.target.id, s = (VERI.sozler[id] || []).map(x => x[0]);
      if (id === 'cicekler') s.push('ci-1', 'ci-2', 'ci-3', 'ci-4', 'ci-5');
      if (id === 'kuslar' || id === 'top') s.push(...KELIMELER.map(k => 'm-' + k));
      if (id === 'top') topHazirla();
      s.forEach(indir);
    }), { rootMargin: '400px 0px' });
    const burada = new IntersectionObserver(l => l.forEach(g => {
      const a = serit.querySelector('a[href="#' + g.target.id + '"]');
      if (!a) return;
      if (g.isIntersecting) { a.setAttribute('aria-current', 'true'); serit.scrollTo({ left: a.offsetLeft - (serit.clientWidth - a.offsetWidth) / 2, behavior: azHareket.matches ? 'auto' : 'smooth' }); } else a.removeAttribute('aria-current');
    }), { rootMargin: '-45% 0px -54% 0px' });
    hepsi('main > section').forEach(b => { yakin.observe(b); burada.observe(b); });
    setTimeout(() => ['an-uyan', ...Object.values(VERI.sozler).filter(l => l.length).map(l => l[0][0])].forEach(indir), 600);
  }
}
