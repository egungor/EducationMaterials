/* Nerd Meltdown: sound. No recordings: every noise, voice and note is made on the spot. iOS opens audio on the first finger lift. */
(function (root) {
'use strict';
let ac = null, fxOut = null, muOut = null, on = true, music = true, noise = null, timer = 0, song = null, step = 0, nextT = 0, last = {};
// iPhones mute Web Audio while the ring switch is on silent, unless the page says that it plays media.
// Newer iOS takes that from audioSession; a silent looping <audio> clip does the same job on the others.
let hush = null, tries = 0; const touch = () => 'ontouchend' in (root.document || {}) || (root.navigator && navigator.maxTouchPoints > 0);
function media(want) {
  try { if (navigator.audioSession) navigator.audioSession.type = want ? 'playback' : 'ambient'; } catch (e) {}
  if (!touch()) return; try {
    if (want && !hush) { const n = 8000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (o, t) => { for (let i = 0; i < 4; i++) b[o + i] = t.charCodeAt(i); }; w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
      hush = document.createElement('audio'); hush.setAttribute('playsinline', ''); hush.setAttribute('x-webkit-airplay', 'deny'); hush.loop = true; hush.preload = 'auto'; hush.src = URL.createObjectURL(new Blob([b], { type: 'audio/wav' })); }
    if (hush) { if (!want) hush.pause(); else if (hush.paused) { const p = hush.play(); if (p && p.catch) p.catch(() => {}); } }
  } catch (e) {}
}
function build() {
  const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
  ac = new AC(); const cp = ac.createDynamicsCompressor(); cp.threshold.value = -15; cp.ratio.value = 5; cp.connect(ac.destination);
  fxOut = ac.createGain(); fxOut.gain.value = 1.7; fxOut.connect(cp); muOut = ac.createGain(); muOut.gain.value = music ? .62 : 0; muOut.connect(cp);
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; last = {}; nextT = 0;
}
// call only from inside a finger lift or a key press
function unlock() {
  if (!on && !music) return; media(true);
  try {
    if (ac && ac.state !== 'running' && ++tries > 3) { const old = ac; ac = null; tries = 0; try { old.close().catch(() => {}); } catch (e) {} } // a stuck engine is replaced
    if (!ac) build(); if (!ac) return;
    if (ac.state !== 'running') { const p = ac.resume(); if (p && p.then) p.then(() => { tries = 0; tick(); }, () => {}); const q = ac.createBufferSource(); q.buffer = ac.createBuffer(1, 1, 22050); q.connect(ac.destination); q.start(0); } else tries = 0;
    tick();
  } catch (e) { ac = null; }
}
const ready = () => ac && ac.state === 'running';
function tone(f, t, dur, g, type, bend, out) { const o = ac.createOscillator(), a = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (bend) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * bend), t + dur); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(g, t + .003); a.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(a); a.connect(out || fxOut); o.start(t); o.stop(t + dur + .02); }
function burst(t, dur, g, freq, q, type, bend, out) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = noise; s.loop = true; f.type = type || 'bandpass'; f.frequency.setValueAtTime(freq, t); if (bend) f.frequency.exponentialRampToValueAtTime(freq * bend, t + dur); f.Q.value = q; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(a); a.connect(out || fxOut); s.start(t, Math.random() * 1.5); s.stop(t + dur + .03); }
// a shouting voice: a buzzy throat through two moving vowel filters
const VOICE = { tim: 205, zoe: 290, astrid: 330, omar: 150, graham: 98, noor: 255 }, VOW = { a: [820, 1250], e: [530, 1850], o: [480, 850], u: [340, 720], i: [300, 2250] };
function shout(id, word, g, t) { t = t || ac.currentTime; const f0 = VOICE[id] * (.96 + Math.random() * .08), n = word.length, d = n === 1 ? .55 : .15; [...word].forEach((v, i) => { const T = t + i * d * .92, o = ac.createOscillator(), a = ac.createGain(); o.type = 'sawtooth'; const k = n === 1 ? 1.45 : 1 + (i % 2 ? .22 : -.08); o.frequency.setValueAtTime(f0 * k * .85, T); o.frequency.linearRampToValueAtTime(f0 * k * 1.12, T + d * .3); o.frequency.linearRampToValueAtTime(f0 * k * (n === 1 ? .7 : .92), T + d); const vb = ac.createOscillator(), vg = ac.createGain(); vb.frequency.value = 27; vg.gain.value = f0 * .05; vb.connect(vg); vg.connect(o.frequency); vb.start(T); vb.stop(T + d); a.gain.setValueAtTime(.0001, T); a.gain.linearRampToValueAtTime(g, T + .02); a.gain.setValueAtTime(g, T + d * .6); a.gain.linearRampToValueAtTime(.0001, T + d); VOW[v].forEach((q, j) => { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = q * (VOICE[id] > 240 ? 1.15 : 1); f.Q.value = 6; const m = ac.createGain(); m.gain.value = j ? .6 : 1; o.connect(f); f.connect(m); m.connect(a); }); a.connect(fxOut); o.start(T); o.stop(T + d + .02); }); }
const soft = (k, ms) => { const n = ac.currentTime; if (n - (last[k] || -9) < ms / 1000) return false; last[k] = n; return true; };
const S = {
  key() { const t = ac.currentTime; burst(t, .014, .5, 2600, 1.2); tone(210, t, .035, .2, 'triangle', .7); burst(t + .055, .01, .22, 3400, 1.5); },
  stretch(p) { if (!soft('st', 55)) return; const t = ac.currentTime; tone(110 + p * 170, t, .05, .05 + p * .05, 'sawtooth', 1.06); burst(t, .03, .06, 900 + p * 900, 4); },
  launch(p) { const t = ac.currentTime; tone(150, t, .28, .4, 'triangle', 2.6); tone(74, t, .16, .5, 'sine', .6); burst(t, .22, .4, 700, .8, 'bandpass', 3); },
  yell(id) { shout(id, { tim: 'e', zoe: 'a', astrid: 'i', omar: 'o', graham: 'u', noor: 'a' }[id], .5); },
  grumble(id) { const v = 'aeoui'; let w = ''; for (let i = 0; i < 4 + (Math.random() * 3 | 0); i++) w += v[Math.random() * 5 | 0]; shout(id, w, .26); },
  carton(j) { const t = ac.currentTime, g = Math.min(1, j / 9); burst(t, .09, .75 * g, 330, .9); tone(120, t, .09, .5 * g, 'sine', .6); burst(t + .01, .05, .2 * g, 1500, .7); },
  wood(j) { const t = ac.currentTime, g = Math.min(1, j / 9); tone(330 + Math.random() * 60, t, .07, .35 * g, 'triangle', .8); tone(560 + Math.random() * 90, t, .04, .2 * g); burst(t, .03, .4 * g, 1100, 1.4); },
  glass(j) { const t = ac.currentTime, g = Math.min(1, j / 8); tone(2300 + Math.random() * 500, t, .16, .12 * g); tone(3700 + Math.random() * 500, t, .1, .08 * g); },
  metal(j) { const t = ac.currentTime, g = Math.min(1, j / 10); for (const [f, d] of [[410, .3], [683, .24], [1130, .17], [1890, .1]]) tone(f * (.97 + Math.random() * .06), t, d, .15 * g, 'triangle'); burst(t, .03, .3 * g, 2300, 1); },
  shell(j) { const t = ac.currentTime, g = Math.min(1, j / 9); tone(240, t, .08, .35 * g, 'square', .7); burst(t, .05, .4 * g, 1500, 1.2); },
  bCarton() { const t = ac.currentTime; for (let i = 0; i < 4; i++) burst(t + i * .025, .08, .5, 500 + Math.random() * 900, .8); },
  bWood() { const t = ac.currentTime; for (let i = 0; i < 5; i++) { burst(t + i * .018 + Math.random() * .012, .035, .7, 900 + Math.random() * 1300, 1.8); } tone(170, t, .12, .4, 'triangle', .5); },
  bGlass() { const t = ac.currentTime; burst(t, .16, .45, 5200, .7, 'highpass'); for (let i = 0; i < 9; i++) tone(2100 + Math.random() * 3600, t + i * .028 * Math.random() * 3, .12, .1); },
  bMetal() { S.metal(12); burst(ac.currentTime, .25, .4, 600, .7); },
  bFoe(big) { const t = ac.currentTime; burst(t, .2, .7, 400, .6, 'lowpass', .5); [660, 520, 390, 250, 130].forEach((f, i) => tone(f * (big ? .6 : 1), t + .05 + i * .07, .09, .2, 'square', .8)); burst(t + .12, .3, .3, 2500, .6, 'bandpass', .4); if (big) { tone(60, t, .6, .8, 'sine', .5); burst(t, .5, .6, 200, .5, 'lowpass'); } },
  line() { const t = ac.currentTime; tone(520, t, .4, .2, 'sawtooth', 2.2); burst(t, .35, .3, 2200, 2, 'bandpass', 2); },
  acid() { const t = ac.currentTime; burst(t, .9, .35, 3200, .6, 'bandpass', .6); for (let i = 0; i < 9; i++) tone(260 + Math.random() * 500, t + i * .09, .07, .12, 'sine', 1.7); },
  heavy() { const t = ac.currentTime; tone(420, t, .35, .3, 'square', .18); tone(90, t, .4, .4, 'sine', .6); },
  slam() { const t = ac.currentTime; tone(68, t, .5, 1, 'sine', .45); burst(t, .3, .8, 180, .6, 'lowpass'); S.metal(9); },
  arc() { const t = ac.currentTime; for (let i = 0; i < 12; i++) { burst(t + i * .035, .03, .5, 2800 + Math.random() * 3000, 1.1); tone(95 * (1 + Math.random() * 1.4), t + i * .035, .03, .3, 'sawtooth'); } },
  fizzle() { const t = ac.currentTime; tone(180, t, .16, .2, 'sawtooth', .4); }, arm() { const t = ac.currentTime; tone(880, t, .06, .15, 'square'); tone(1320, t + .07, .08, .15, 'square'); },
  rewind() { const t = ac.currentTime; tone(1500, t, .32, .2, 'sawtooth', .22); burst(t, .32, .35, 3400, 2, 'bandpass', .25); for (let i = 0; i < 5; i++) burst(t + i * .06, .02, .25, 4000, 2); },
  hole() { const t = ac.currentTime; tone(210, t, 1.35, .45, 'sine', .2); tone(317, t, 1.3, .2, 'triangle', .2); burst(t, 1.35, .45, 1400, .8, 'bandpass', .12); }, holeEnd() { const t = ac.currentTime; tone(55, t, .35, .8, 'sine', 2.4); burst(t, .25, .4, 500, .7, 'bandpass', 3); },
  rocket() { const t = ac.currentTime; burst(t, 1.25, .5, 1500, .5, 'bandpass', 1.8); tone(300, t, 1.2, .14, 'sawtooth', 2); }, poof() { burst(ac.currentTime, .16, .3, 700, .6, 'bandpass', 2.2); },
  pour(n) { const t = ac.currentTime; for (let i = 0; i < 7; i++) tone(420 + i * 60 + n * 60, t + i * .045, .06, .12, 'sine', 1.4); tone(1568 * [1, 1.26, 1.5][n], t + .34, .5, .2, 'triangle'); },
  won() { const t = ac.currentTime; [[0, 0], [4, .1], [7, .2], [12, .3], [11, .48], [12, .58], [16, .72]].forEach(([k, d]) => { const f = 293.66 * Math.pow(2, k / 12); tone(f, t + d, .3, .22, 'square', 1); tone(f / 2, t + d, .3, .2, 'triangle'); }); },
  lost() { const t = ac.currentTime; [[7, 0], [6, .22], [5, .44], [0, .7]].forEach(([k, d]) => tone(196 * Math.pow(2, k / 12), t + d, .34, .26, 'sawtooth', .96)); }
};
// ---- music: a small office band (desk percussion, plucked bass, a toy organ). One tune per floor, written for this game. ----
const N = (r, k) => r * Math.pow(2, k / 12);
const SONG = {
  menu:    { bpm: 104, root: 55, bass: '0...0.3.5...5.6.7...7.5.3...2.1.', lead: '..7.....a...7...6...5.....3.....', chop: '....x.......x.......x.......x...', kick: 'x.......x..x....x.......x..x....', tick: 'x.xxx.xxx.xxx.xx' },
  archive: { bpm: 112, root: 49, bass: '0.0...3.5.....6.7.7...5.3...0...', lead: '........7.8.7...3...........0.3.', chop: '..x...x...x...x...x...x...x...x.', kick: 'x.....x.x.......x.....x.x..x....', tick: 'x.x.x.xxx.x.x.x.' },
  server:  { bpm: 126, root: 46.25, bass: '00.0..0.00.0..3.55.5..5.33.3..1.', lead: '7...a...c...a.7.........8.7.5...', chop: '....x.......x.......x.......x.x.', kick: 'x...x...x...x...x...x...x...x...', tick: '..x...x...x...x.' },
  roof:    { bpm: 98, root: 58.27, bass: '0.....4.7.....4.9.....7.5.....7.', lead: '4.7.9...b...9.7.c.......9...7...', chop: '....x..x....x.......x..x....x...', kick: 'x.........x.....x.........x.....', tick: 'x...x.x.x...x.x.' }
};
const deg = ch => ch === '.' ? null : parseInt(ch, 36);
function tick() {
  clearTimeout(timer); if (!music || !song || !ac) return; if (ac.state === 'running') {
    const m = SONG[song], d = 60 / m.bpm / 4; if (nextT < ac.currentTime) nextT = ac.currentTime + .06;
    while (nextT < ac.currentTime + .28) { const i = step % 32, bar = Math.floor(step / 32) % 4, t = nextT + (i % 2 ? d * .16 : 0), b = deg(m.bass[i]), l = deg(m.lead[i]);
      if (b !== null) { tone(N(m.root, b), t, .24, .5, 'triangle', .98, muOut); tone(N(m.root * 2, b), t, .1, .12, 'square', .98, muOut); }
      if (l !== null && bar !== 0) { const f = N(m.root * 8, l); tone(f, t, .22, .085, 'square', 1, muOut); tone(f * 1.004, t, .3, .06, 'triangle', 1, muOut); if (bar === 3) tone(f * 1.5, t, .16, .03, 'square', 1, muOut); }
      if (m.chop[i] === 'x') for (const k of [3, 7, 10]) tone(N(m.root * 4, k + (song === 'roof' ? 1 : 0)), t, .07, .045, 'sawtooth', 1, muOut);
      if (m.kick[i] === 'x') { tone(130, t, .13, .6, 'sine', .38, muOut); } if (i % 8 === 4) burst(t, .09, .26, 1700, .7, 'bandpass', .7, muOut); if (m.tick[i % 16] === 'x') burst(t, .018, .13, 6200, 1, 'highpass', 0, muOut);
      if (song !== 'roof' && bar === 3 && i === 31) tone(2093, t, .5, .06, 'triangle', 1, muOut); // the typewriter bell
      step++; nextT += d; } }
  timer = setTimeout(tick, 90);
}
root.Sound = { unlock, play(n, a, b) { if (on && ready()) try { S[n](a, b); } catch (e) { if (root.TEST) throw e; } }, song(n) { if (song !== n) { song = n; step = 0; nextT = 0; tick(); } }, set(fx, mu) { on = fx; music = mu; if (muOut) muOut.gain.setValueAtTime(mu ? .62 : 0, ac ? ac.currentTime : 0); if (!fx && !mu) media(false); }, duck(v) { if (ac && muOut && music) muOut.gain.setTargetAtTime(v ? .2 : .62, ac.currentTime, .15); }, sleep(v) { try { if (hush) v ? hush.pause() : on || music ? hush.play().catch(() => {}) : 0; } catch (e) {} if (!ac) return; const p = v ? ac.suspend() : ac.resume(); if (p && p.catch) p.catch(() => {}); if (!v) tick(); }, names: Object.keys(S), get state() { return ac ? ac.state : 'none'; } };
})(typeof window !== 'undefined' ? window : globalThis);
