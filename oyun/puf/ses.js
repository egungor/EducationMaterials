// Sesler: filmlerin kayıtları (ses/*.mp3) ve burada üretilen küçük efektler.
// iPhone sesi ancak bir dokunuşta açar; sessizdeyken de çalsın diye "medya" olarak tanıtılır.
const Ses = (() => {
  let ac = null, cikis = null, acik = true, sus = null, gurultu = null, konusan = null;
  const ham = {}, hazir = {};
  try { acik = localStorage.getItem('puf-ses') !== '0'; } catch (e) {}
  function medya() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (!navigator.maxTouchPoints) return;
    if (!sus) {
      const n = 8000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), y = (o, t) => [...t].forEach((h, i) => { b[o + i] = h.charCodeAt(0); });
      y(0, 'RIFF'); v.setUint32(4, 36 + n, true); y(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); y(36, 'data'); v.setUint32(40, n, true);
      sus = document.createElement('audio'); sus.loop = true; sus.setAttribute('playsinline', ''); sus.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' }));
    }
    if (sus.paused) { const p = sus.play(); if (p) p.catch(() => {}); }
  }
  // Yalnızca bir dokunuşun içinden çağrılır.
  function uyan() {
    if (!acik) return;
    medya();
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC(); const k = ac.createDynamicsCompressor(); k.threshold.value = -14; k.connect(ac.destination);
      cikis = ac.createGain(); cikis.gain.value = 1.5; cikis.connect(k);
      gurultu = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = gurultu.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  const indir = ad => ham[ad] || (ham[ad] = fetch('ses/' + ad + '.mp3').then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(() => { delete ham[ad]; return null; }));
  async function coz(ad) {
    if (hazir[ad]) return hazir[ad];
    const b = await indir(ad); if (!b || !ac) return null;
    return hazir[ad] || (hazir[ad] = await new Promise(r => ac.decodeAudioData(b.slice(0), r, () => r(null))));
  }
  // Bir replik çalar, süresini saniye olarak verir (ses yoksa 0). Aynı anda tek replik.
  async function soyle(ad, hiz = 1, bas = 0) {
    if (!acik || !ac) return 0;
    const b = await coz(ad); if (!b || !acik) return 0;
    if (konusan) try { konusan.stop(); } catch (e) {}
    const s = konusan = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = hiz; s.connect(cikis); s.start(0, bas); s.onended = () => { if (konusan === s) konusan = null; };
    return (b.duration - bas) / hiz;
  }
  // Kuşun uzayan "Mmm"si: üfleme sürdükçe döner, sözün geri kalanı soyle(ad, hiz, bas) ile eklenir.
  let mm = null, mmNo = 0;
  async function mmm(hiz = 1) {
    const no = ++mmNo; if (!acik || !ac) return; const b = await coz('mmm'); if (!b || no !== mmNo || !acik) return;
    const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = b; s.loop = true; s.loopStart = .22; s.loopEnd = 2.1; s.playbackRate.setValueAtTime(hiz * .94, t); s.playbackRate.linearRampToValueAtTime(hiz * 1.1, t + 4);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.8, t + .07); s.connect(g); g.connect(cikis); s.start(0, .22); mm = { s, g };
  }
  function mmmDur() { mmNo++; if (!mm) return; const t = ac.currentTime; mm.g.gain.setTargetAtTime(0, t, .025); mm.s.stop(t + .15); mm = null; }
  const sustur = () => { if (konusan) try { konusan.stop(); } catch (e) {} };
  function hisirti(t, sure, siddet, frekans) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = gurultu; s.loop = true; f.type = 'bandpass'; f.frequency.value = frekans; f.Q.value = .8;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(siddet, t + sure * .3); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
    s.connect(f); f.connect(g); g.connect(cikis); s.start(t, Math.random() * .5); s.stop(t + sure + .02);
  }
  function boya() { if (acik && ac) for (let i = 0; i < 9; i++) hisirti(ac.currentTime + i * .1, .1, .16, i % 2 ? 2300 : 3100); }
  function tik() {
    if (!acik || !ac) return; const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(840, t + .09);
    g.gain.setValueAtTime(.28, t); g.gain.exponentialRampToValueAtTime(.0001, t + .16); o.connect(g); g.connect(cikis); o.start(t); o.stop(t + .18);
  }
  // oyun müziği: kalimba gibi kısa notalar
  function tin(f, g = .14, ne = 0) {
    if (!acik || !ac || !isFinite(f)) return; const t = ac.currentTime + ne;
    for (const [k, v, s] of [[1, 1, .55], [3.01, .22, .16], [2, .3, .3]]) { const o = ac.createOscillator(), a = ac.createGain(); o.frequency.value = f * k; a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g * v, t + .006); a.gain.exponentialRampToValueAtTime(.0001, t + s); o.connect(a); a.connect(cikis); o.start(t); o.stop(t + s + .02); }
  }
  const arp = n => { for (let i = 0; i < n; i++) tin(523 * 2 ** ([0, 4, 7, 12, 16][i % 5] / 12), .13, i * .09); };
  let yel = null, yelG = null;
  function ruzgar(s) {
    if (!ac || (!yel && (!s || !acik))) return;
    if (!yel) { yel = ac.createBufferSource(); yel.buffer = gurultu; yel.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 620; f.Q.value = .6; yelG = ac.createGain(); yelG.gain.value = 0; yel.connect(f); f.connect(yelG); yelG.connect(cikis); yel.start(); }
    yelG.gain.setTargetAtTime(acik ? s * .5 : 0, ac.currentTime, .15);
  }
  function degistir() {
    acik = !acik; try { localStorage.setItem('puf-ses', acik ? '1' : '0'); } catch (e) {}
    if (acik) uyan(); else { if (sus) sus.pause(); if (konusan) try { konusan.stop(); } catch (e) {} }
    return acik;
  }
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) { if (sus) sus.pause(); ac.suspend().catch(() => {}); } });
  return { uyan, mmm, mmmDur, soyle, sus: sustur, indir, boya, tik, tin, arp, ruzgar, konusuyor: () => !!konusan, degistir, get acik() { return acik; } };
})();
