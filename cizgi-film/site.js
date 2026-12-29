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
  let ac = null, cikis = null, olcer = null, sus = null, susSaat = 0;
  let calan = null;             // { ses, bitir, kaynak, ogeler, kare }
  let sira = 0;                 // yalnız en son dokunuş çalar
  const ham = new Map(), hazir = new Map();

  // iPhone sessizdeyken de çalsın diye ses "medya" olarak tanıtılır.
  function medya() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* eski sürüm */ }
    if (!navigator.maxTouchPoints) return;
    clearTimeout(susSaat);
    if (!sus) {
      const n = 8000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), y = (o, t) => [...t].forEach((h, i) => { b[o + i] = h.charCodeAt(0); });
      y(0, 'RIFF'); v.setUint32(4, 36 + n, true); y(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); y(36, 'data'); v.setUint32(40, n, true);
      sus = document.createElement('audio'); sus.loop = true; sus.setAttribute('playsinline', '');
      try { sus.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); } catch (e) { return; }
    }
    if (sus.paused) { const p = sus.play(); if (p) p.catch(() => {}); }
  }
  function uyan() {             // yalnızca bir dokunuşun içinden çağrılır
    medya();
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      const k = ac.createDynamicsCompressor(); k.threshold.value = -12; k.connect(ac.destination);
      cikis = ac.createGain(); cikis.gain.value = 1.35; cikis.connect(k);
      olcer = ac.createAnalyser(); olcer.fftSize = 512; olcer.connect(cikis);
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  const adres = ad => 'ses/' + ad + '.mp3';
  function indir(ad) {
    if (!ham.has(ad)) ham.set(ad, fetch(adres(ad)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).catch(() => { ham.delete(ad); return null; }));
    return ham.get(ad);
  }
  async function coz(ad) {
    if (hazir.has(ad)) return hazir.get(ad);
    const h = await indir(ad);
    if (!h || !ac) return null;
    try {
      const b = await new Promise((ol, olmaz) => { const p = ac.decodeAudioData(h.slice(0), ol, olmaz); if (p && p.then) p.then(ol, olmaz); });
      hazir.set(ad, b); return b;
    } catch (e) { return null; }
  }

  function dur() {
    sira++;
    if (!calan) return;
    const c = calan; calan = null;
    cancelAnimationFrame(c.kare);
    if (c.kaynak) { c.kaynak.onended = null; try { c.kaynak.stop ? c.kaynak.stop() : c.kaynak.pause(); } catch (e) { /* zaten bitti */ } }
    c.temizle();
    clearTimeout(susSaat); susSaat = setTimeout(() => { if (!calan && sus) sus.pause(); }, 1500);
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
    let ornek = null;
    if (b) {
      const k = ac.createBufferSource(); k.buffer = b; k.connect(olcer); k.onended = son; k.start(); c.kaynak = k;
      ornek = new Uint8Array(olcer.fftSize);
    } else {                                       // yedek yol: düz ses öğesi
      const k = new Audio(adres(ses)); k.onended = son; k.onerror = son; c.kaynak = k;
      const p = k.play(); if (p) p.catch(son);
    }
    let acik = false, degisim = 0;
    const ciz = t => {
      if (calan !== c) return;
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
  const top = document.querySelector('[data-top]');
  if (top) {
    const arka = top.querySelector('.arka'), on = top.querySelector('.on'), yuz = top.querySelector('.yuz'), R = 100 / 2.294;
    const yuzu = k => k === 'mahvolduk' ? 'vay' : k === 'moda' ? 'bak' : 'mutlu';
    const koy = (img, ad) => { const q = YER[ad]; img.hidden = !q; if (!q) return; img.src = 'img/' + ad + '.webp'; img.style.left = 50 + q[0] * R + '%'; img.style.top = 50 + q[1] * R + '%'; img.style.width = q[2] * R + '%'; };
    ['acik', 'vay', 'bak'].forEach(a => { new Image().src = 'img/top-' + a + '.webp'; });
    let topTorba = [];
    const giyin = (k, dugme) => {
      koy(arka, 'k-' + k + '-a'); koy(on, 'k-' + k);
      const b = balonu(top);
      soyle({ ses: 'm-' + k, dugme, balon: { yer: b, yazi: M.get(k) }, agiz: acik => { yuz.src = 'img/top-' + (acik ? 'acik' : yuzu(k)) + '.webp'; } });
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
  document.addEventListener('visibilitychange', () => { if (document.hidden) dur(); });
  addEventListener('pagehide', dur);

  // Bölüm yaklaşınca sesleri indirilir, üstteki yüz işaretlenir.
  const serit = document.querySelector('.serit .kay');
  if ('IntersectionObserver' in window) {
    const yakin = new IntersectionObserver(l => l.forEach(g => {
      if (!g.isIntersecting) return;
      yakin.unobserve(g.target);
      const id = g.target.id, s = (VERI.sozler[id] || []).map(x => x[0]);
      if (id === 'cicekler') s.push('ci-1', 'ci-2', 'ci-3', 'ci-4', 'ci-5');
      if (id === 'kuslar' || id === 'top') s.push(...KELIMELER.map(k => 'm-' + k));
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
