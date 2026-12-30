/* Kamera: ön kamerayı açar, her karede topu bulur (goz.js), kur ekranını ve oyundaki küçük aynayı çizer.
   Görüntü yalnızca bu cihazın belleğinde işlenir: kaydedilmez, gönderilmez. */
const Kamera = (() => {
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
  v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none'; document.body.append(v); // iPhone, sayfada olmayan videonun karelerini yenilemeyebiliyor
  const kucuk = document.createElement('canvas'), kc = kucuk.getContext('2d', { willReadFrequently: true });
  let akis = null, goz = null, acik = false, parmak = false, kilitEkran = null, kareNo = 0, son = 0, dn = 0, sonKare = 0, acildi = 0, bekci = 0, vfc = true, basili = false, basAn = 0;
  const bos = { evre: 'ara', x: 0, y: 0, r: 0, guven: 0, yukseklik: 0, havada: false, gorunur: false };
  const K = {
    video: v, get d() { return parmak ? parmakD() : goz && performance.now() - sonKare < 700 ? goz.d : bos; }, get acik() { return acik; }, get parmak() { return parmak; }, get goz() { return goz; }, dinle: null,
    async ac() {
      if (acik) return; parmak = false;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw Object.assign(new Error('yok'), { name: 'KameraYok' });
      await baglan(); acik = true; goz = null; vfc = true; sonKare = performance.now(); dongu(); clearInterval(bekci); bekci = setInterval(bak, 500); K.uyanikTut();
    },
    parmakla() { K.kapat(); parmak = acik = true; basili = false; dongu(); K.uyanikTut(); },
    kapat() { acik = false; dn++; clearInterval(bekci); if (akis) akis.getTracks().forEach(t => t.stop()); akis = null; v.srcObject = null; goz = null; if (kilitEkran) kilitEkran.release().catch(() => {}); kilitEkran = null; },
    async uyanikTut() { try { if (navigator.wakeLock && !document.hidden) kilitEkran = await navigator.wakeLock.request('screen'); } catch (e) {} },
    basim(b) { if (b && !basili) basAn = performance.now(); basili = b; },
    // ekrandaki tuvalde dokunulan yer -> video karesi
    dokun(tuval, cx, cy) { if (!goz || !v.videoWidth) return false; const b = tuval.getBoundingClientRect(), k = kirp(b.width, b.height), u = 1 - (cx - b.left) / b.width, w = (cy - b.top) / b.height; return goz.dokun((k.x + u * k.w) / v.videoWidth * goz.W, (k.y + w * k.h) / v.videoHeight * goz.H); },
    // aynalı görüntü + topun yüzü. yuz: 0 yok, 1 var
    ciz(c, w, h, t, sec = {}) {
      if (parmak) { oyuncak(c, w, h, t); return; } if (!v.videoWidth) return; const k = sec.odak ? odakKirp(w, h) : kirp(w, h);
      c.save(); c.translate(w, 0); c.scale(-1, 1); c.drawImage(v, k.x, k.y, k.w, k.h, 0, 0, w, h); c.restore();
      const d = K.d; if (d.evre === 'ara' || !d.r || (d.evre === 'kayip' && !d.gorunur)) return;
      const s = w / k.w, X = w - (d.x / goz.W * v.videoWidth - k.x) * s, Y = (d.y / goz.H * v.videoHeight - k.y) * s, R = d.r / goz.W * v.videoWidth * s * 1.06;
      if (d.evre === 'aday') { c.lineWidth = Math.max(4, R * .28); c.lineCap = 'round'; c.strokeStyle = '#faf7f0'; c.beginPath(); c.arc(X, Y, R * 1.5, 0, 7); c.stroke(); c.strokeStyle = '#d43a33'; c.beginPath(); c.arc(X, Y, R * 1.5, -1.57, -1.57 + 6.283 * d.guven); c.stroke(); return; }
      if (d.gorunur) topYuzu(c, X, Y, R, d.havada && !d.inik ? (d.sure > 1.6 ? 'vay' : 'mutlu') : 'acik', t);
    }
  };
  // topun beklendiği yeri gösteren halka
  K.halka = (c, w, h, s) => { const x = w * .5, y = h * .58, a = Math.min(w * .3, h * .24); c.save(); c.setLineDash([a * .16, a * .12]); c.lineDashOffset = -s * a * .15; c.lineCap = 'round'; for (const [z, r] of [[a * .1, '#faf7f0'], [a * .05, '#d43a33']]) { c.lineWidth = z; c.strokeStyle = r; c.beginPath(); c.ellipse(x, y, a, a * 1.05, 0, 0, 7); c.stroke(); } c.restore(); };
  async function baglan() {
    const a = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30, max: 30 } } }), iz = a.getVideoTracks()[0];
    if (akis) akis.getTracks().forEach(t => t.stop()); akis = a; v.srcObject = a; acildi = performance.now(); await v.play();
    iz.addEventListener('ended', () => { if (acik && akis === a) { K.kapat(); if (K.koptu) K.koptu(); } }); iz.addEventListener('unmute', () => { if (akis === a) v.play().catch(() => {}); });
  }
  // Bekçi: kamera görüntüsü donarsa (telefon videoyu durdurabilir) oyun "top havada" sanıp kalmasın; önce oynatmayı, olmazsa kamerayı yeniden başlatır.
  let yeniden = false;
  function bak() {
    if (!acik || parmak || document.hidden) { sonKare = performance.now(); return; } const n = performance.now(), durdu = n - sonKare; if (durdu < 1200) return;
    if (K.dinle) K.dinle({ ...bos, evre: 'kayip' }, n / 1000); v.play().catch(() => {}); vfc = false; dongu();
    if (durdu > 4000 && n - acildi > 8000 && !yeniden) { yeniden = true; acildi = n; baglan().catch(() => {}).finally(() => { yeniden = false; if (!acik && akis) { akis.getTracks().forEach(t => t.stop()); akis = null; } }); }
  }
  // parmakla oynarken köşede çizilmiş oyuncak durur, topu parmakla kalkar
  const cizim = {}; let kalk = 0;
  function oyuncak(c, w, h, t) {
    for (const a of ['boru-arka', 'boru-on', 'top-acik', 'top-mutlu']) if (!cizim[a]) { cizim[a] = new Image(); cizim[a].src = 'img/' + a + '.webp'; }
    kalk += ((basili ? 1 : 0) - kalk) * .16; c.fillStyle = '#ffb27a'; c.fillRect(0, 0, w, h); const g = w * 1.3, x = w * .5 - g * .213, y = h * .97 - g * .59, r = g * .29, z = c.globalAlpha;
    const ciz = (a, X, Y, W) => { const i = cizim[a]; if (i.complete && i.naturalWidth) c.drawImage(i, X, Y, W, W * i.naturalHeight / i.naturalWidth); };
    ciz('boru-arka', x, y, g); ciz(basili ? 'top-mutlu' : 'top-acik', w * .5 - r / 2, y - r * .42 - kalk * h * (.24 + .035 * Math.sin(t * 7)), r); ciz('boru-on', x, y, g); c.globalAlpha = z;
  }
  function parmakD() { const s = basili ? (performance.now() - basAn) / 1000 : 0; return { ...bos, evre: 'izle', gorunur: true, havada: basili && s > .06, yukseklik: basili ? 2 : 0, sure: s }; }
  function kirp(w, h) { const V = v.videoWidth, H = v.videoHeight, k = Math.max(w / V, h / H); return { w: w / k, h: h / k, x: (V - w / k) / 2, y: (H - h / k) / 2 }; }
  let od = null; // küçük ayna oyuncağı yakından izler
  function odakKirp(w, h) {
    const V = v.videoWidth, H = v.videoHeight, d = K.d, q = V / goz.W; let R = Math.max(d.r * q * 5.4, V * .17), x = (goz.bfx || d.x) * q, y = ((goz.bfy || d.y) - d.r * 2.6) * q; R = Math.min(R, V / 2, H / 2 * w / h);
    if (!od) od = { R, x, y }; for (const [a, b] of [['R', R], ['x', x], ['y', y]]) od[a] += (b - od[a]) * .12; const hh = od.R * h / w; return { w: od.R * 2, h: hh * 2, x: Math.max(0, Math.min(V - od.R * 2, od.x - od.R)), y: Math.max(0, Math.min(H - hh * 2, od.y - hh)) };
  }
  function topYuzu(c, x, y, r, ifade, t) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(t * 3) * .12); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = c.fillStyle = '#1a1c3c'; const kirpma = (t % 3.1) < .12;
    for (const s of [-1, 1]) {
      const X = s * r * .36, Y = -r * .1;
      if (ifade === 'mutlu' || kirpma) { c.lineWidth = r * .13; c.beginPath(); c.moveTo(X - r * .18, Y + r * .06); c.quadraticCurveTo(X, Y - (kirpma ? -r * .1 : r * .26), X + r * .18, Y + r * .06); c.stroke(); }
      else { c.fillStyle = '#fff'; c.lineWidth = r * .07; c.beginPath(); c.arc(X, Y, r * .25, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#1a1c3c'; c.beginPath(); c.arc(X, Y - r * .06, r * .13, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X - r * .05, Y - r * .11, r * .045, 0, 7); c.fill(); }
    }
    c.fillStyle = '#7a2030'; c.lineWidth = r * .07; c.beginPath(); if (ifade === 'mutlu') { c.moveTo(-r * .3, r * .26); c.quadraticCurveTo(0, r * .38, r * .3, r * .26); c.quadraticCurveTo(0, r * .92, -r * .3, r * .26); } else c.ellipse(0, r * .42, r * (ifade === 'vay' ? .16 : .11), r * (ifade === 'vay' ? .22 : .12), 0, 0, 7); c.fill(); c.stroke(); c.restore();
  }
  let havaBas = 0, ozet = 0;
  function isle(ms) {
    if (!acik) return; const t = ms / 1000;
    if (!parmak) {
      const V = v.videoWidth, H = v.videoHeight; if (!V || v.readyState < 2) return;
      const kisa = 240, W = V < H ? kisa : Math.min(430, Math.round(kisa * V / H)), Y = V < H ? Math.min(430, Math.round(kisa * H / V)) : kisa;
      if (!goz || goz.W !== W || goz.H !== Y) { goz = new Goz(W, Y).tasi(goz); kucuk.width = W; kucuk.height = Y; od = null; }
      const a = performance.now(); kc.drawImage(v, 0, 0, W, Y); const px = kc.getImageData(0, 0, W, Y).data;
      let oz = 0; for (let i = 1; i < px.length; i += 1372) oz = (oz * 31 + px[i]) | 0; if (oz === ozet) return; ozet = oz; // aynı kare: canlı kamerada iki kare hiç tıpatıp aynı olmaz, görüntü donmuştur; bekçi bakar
      try { goz.kare(px, t); } catch (e) { goz = new Goz(W, Y).tasi(goz); } sonKare = a; kareNo++; K.sure = (K.sure || 5) * .95 + (performance.now() - a) * .05;
      if (goz.d.havada) { if (!havaBas) havaBas = t; goz.d.sure = t - havaBas - goz.d.inik; } else { havaBas = 0; goz.d.sure = 0; }
    }
    if (K.dinle) K.dinle(K.d, t);
  }
  function dongu(no = ++dn) { // aynı anda tek döngü yürür: yenisi başlayınca eskisi durur
    if (!acik || no !== dn) return;
    if (!parmak && vfc && v.requestVideoFrameCallback) { v.requestVideoFrameCallback(() => { if (no !== dn) return; isle(performance.now()); dongu(no); }); return; }
    requestAnimationFrame(ms => { if (no !== dn) return; if (parmak || v.currentTime !== son || ms - sonKare > 45) { son = v.currentTime; isle(ms); } dongu(no); });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && acik) { K.uyanikTut(); if (!parmak) v.play().catch(() => {}); } });
  return K;
})();
