// Sesler: filmlerin kayıtları (ses/*.mp3) ve burada üretilen küçük efektler.
// iPhone sesi ancak bir dokunuşta açar; sessizdeyken de çalsın diye "medya" olarak tanıtılır.
// Kilit, arama ya da başka uygulama ses motorunu durdurabilir; motor "çalışıyor" görünüp takılı da kalabilir. Oyun sırasında
// kimse ekrana dokunmadığı için bekçi motorun saatine bakar: önce sürdürür, olmazsa yeniler. O sırada replikler düz ses öğesinden çalar.
const Ses = (() => {
  let ac = null, cikis = null, acik = true, gurultu = null;
  let oge = null, sessizlik = '';                 // sessiz döngü; motor takılıyken replikleri de o söyler
  let konusan = null, soz = null, sozNo = 0;      // soz: { ad, hiz, bitis }
  let yenile = false, durgun = 0, denendi = false, sonSaat = 0, uyandi = 0, bekci = 0;
  const simdi = () => performance.now();
  const ham = {}, hazir = {};
  try { acik = localStorage.getItem('bu-cizgi-kimin-ses') !== '0'; } catch (e) {}
  function medya() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (!navigator.maxTouchPoints || (oge && konusan === oge)) return;
    if (!sessizlik) {
      const n = 8000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), y = (o, t) => [...t].forEach((h, i) => { b[o + i] = h.charCodeAt(0); });
      y(0, 'RIFF'); v.setUint32(4, 36 + n, true); y(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); y(36, 'data'); v.setUint32(40, n, true);
      sessizlik = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
    }
    ogeAl(); if (!oge.loop) { oge.loop = true; oge.playbackRate = 1; oge.src = sessizlik; }
    if (oge.paused) { const p = oge.play(); if (p) p.catch(() => {}); }
  }
  function ogeAl() { if (!oge) { oge = document.createElement('audio'); oge.setAttribute('playsinline', ''); } return oge; }
  function kur() {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ac = new AC(); } catch (e) { ac = null; return; }
    const a = ac, k = a.createDynamicsCompressor(); k.threshold.value = -14; k.connect(a.destination);
    cikis = a.createGain(); cikis.gain.value = 1.5; cikis.connect(k); let calisti = a.state === 'running';
    a.onstatechange = () => { if (a.state === 'running') calisti = true; else if (calisti && a === ac) yenile = true; };
    if (!gurultu) { gurultu = a.createBuffer(1, a.sampleRate, a.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (!bekci) bekci = setInterval(bak, 500);
  }
  function birak() {                              // motoru ve ona bağlı sesleri bırak
    const a = ac; ac = cikis = null; yel = yelG = null; if (konusan !== oge) konusan = null;
    if (a) { a.onstatechange = null; try { const p = a.close(); if (p) p.catch(() => {}); } catch (e) {} }
  }
  function surdur() { uyandi = simdi(); durgun = 0; sonSaat = ac.currentTime; if (ac.state !== 'running') { const p = ac.resume(); if (p) p.catch(() => {}); } }
  // Yalnızca bir dokunuşun içinden çağrılır.
  function uyan() {
    if (!acik) return;
    medya();
    if (ac && (yenile || durgun || ac.state === 'closed' || ac.state === 'interrupted')) birak();
    if (!ac) kur(); if (!ac) return;
    yenile = denendi = false; surdur();
  }
  function bak() {
    if (!ac || !acik || document.hidden) return;
    const s = ac.currentTime; if (s - sonSaat > .05) { durgun = 0; denendi = false; sonSaat = s; return; }
    sonSaat = s; if (simdi() - uyandi < 700) return;
    durgun++; if (durgun !== 2 || denendi) { if (durgun % 4 === 1 && ac.state !== 'running') { const p = ac.resume(); if (p) p.catch(() => {}); } return; }
    denendi = true; const k = konusan && konusan !== oge && soz; birak(); kur(); if (!ac) return; surdur(); durgun = 1; // yürüdüğü görülene dek takılı sayılır
    if (k) yedek(k.ad, k.hiz, 0);
  }
  // Motor ses verebilir mi? Dokunuştan hemen sonra açılmasına vakit tanınır.
  const oynar = () => acik && !!ac && !durgun && (ac.state === 'running' || simdi() - uyandi < 1500);
  const indir = ad => ham[ad] || (ham[ad] = fetch('ses/' + ad + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => { delete ham[ad]; return null; }));
  const enCok = (soz, ms) => new Promise(r => { const s = setTimeout(r, ms, null); soz.then(d => { clearTimeout(s); r(d); }, () => { clearTimeout(s); r(null); }); });
  async function coz(ad) {
    if (hazir[ad]) return hazir[ad];
    const b = await enCok(indir(ad), 8000); if (!b) { delete ham[ad]; return null; } if (!ac) return null;
    const a = ac, h = await enCok(new Promise(r => a.decodeAudioData(b.slice(0), r, () => r(null))), 1000);
    return hazir[ad] || (h && (hazir[ad] = h));
  }
  // Bir replik çalar, süresini saniye olarak verir (ses yoksa 0). Aynı anda tek replik.
  async function soyle(ad, hiz = 1, bas = 0) {
    if (!acik || !ac) return 0;
    const no = ++sozNo, b = await coz(ad); if (!acik || no !== sozNo) return 0;
    kes(); if (!b || !oynar()) return yedek(ad, hiz, b ? b.duration / hiz : 0);
    const s = konusan = ac.createBufferSource(), sn = (b.duration - bas) / hiz; soz = { ad, hiz, bitis: simdi() + sn * 1000 + 500 };
    s.buffer = b; s.playbackRate.value = hiz; s.connect(cikis); s.start(0, bas); s.onended = () => { if (konusan === s) konusan = null; };
    return sn;
  }
  function yedek(ad, hiz, sn) {
    const k = konusan = ogeAl(), son = () => { if (konusan === k && soz === z) { kes(); } }, z = soz = { ad, hiz, bitis: simdi() + (sn || 4) * 1000 + 500 };
    k.loop = false; k.src = 'ses/' + ad + '.mp3'; k.preservesPitch = false; k.playbackRate = hiz; k.onended = k.onerror = son;
    const p = k.play(); if (p) p.catch(son); return sn;
  }
  function kes() {
    const k = konusan; konusan = null; if (!k) return;
    if (k === oge) { k.onended = k.onerror = null; k.pause(); if (acik && !document.hidden) medya(); } else try { k.stop(); } catch (e) {}
  }
  const sustur = () => { sozNo++; kes(); };
  function hisirti(t, sure, siddet, frekans) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = gurultu; s.loop = true; f.type = 'bandpass'; f.frequency.value = frekans; f.Q.value = .8;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(siddet, t + sure * .3); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
    s.connect(f); f.connect(g); g.connect(cikis); s.start(t, Math.random() * .5); s.stop(t + sure + .02);
  }
  // kısa bir ses: frekans f1'den f2'ye kayar
  function kay(f1, f2, sn, g = .2, tur = 'triangle', ne = 0) {
    if (!oynar()) return; const t = ac.currentTime + ne, o = ac.createOscillator(), a = ac.createGain(); o.type = tur; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + sn);
    a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + .008); a.gain.exponentialRampToValueAtTime(.0001, t + sn); o.connect(a); a.connect(cikis); o.start(t); o.stop(t + sn + .02);
  }
  const his = (sure, siddet, frekans, ne = 0) => { if (oynar()) hisirti(ac.currentTime + ne, sure, siddet, frekans); };
  const tik = () => kay(420, 840, .16, .24);
  // oyun müziği: kalimba gibi kısa notalar
  function tin(f, g = .14, ne = 0) {
    if (!oynar() || !isFinite(f)) return; const t = ac.currentTime + ne;
    for (const [k, v, s] of [[1, 1, .55], [3.01, .22, .16], [2, .3, .3]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f * k; a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g * v, t + .006); a.gain.exponentialRampToValueAtTime(.0001, t + s); o.connect(a); a.connect(cikis); o.start(t); o.stop(t + s + .02); }
  }
  const arp = n => { for (let i = 0; i < n; i++) tin(523 * 2 ** ([0, 4, 7, 12, 16][i % 5] / 12), .13, i * .09); };
  let yel = null, yelG = null;
  function ruzgar(s) {
    if (!ac || (!yel && (!s || !oynar()))) return;
    if (!yel) { yel = ac.createBufferSource(); yel.buffer = gurultu; yel.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .6; yelG = ac.createGain(); yelG.gain.value = 0; yel.connect(f); f.connect(yelG); yelG.connect(cikis); yel.start(); }
    yelG.gain.setTargetAtTime(acik ? s * .5 : 0, ac.currentTime, .15);
  }
  function degistir() {
    acik = !acik; try { localStorage.setItem('bu-cizgi-kimin-ses', acik ? '1' : '0'); } catch (e) {}
    if (acik) uyan(); else { sustur(); if (oge) oge.pause(); }
    return acik;
  }
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) { yenile = true; sustur(); if (oge) oge.pause(); ac.suspend().catch(() => {}); } else if (acik) { medya(); surdur(); }
  });
  return { uyan, soyle, sus: sustur, indir, tik, kay, his, tin, arp, ruzgar, konusuyor: () => !!konusan && simdi() < soz.bitis, degistir, get acik() { return acik; } };
})();
