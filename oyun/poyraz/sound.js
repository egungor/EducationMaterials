/* Poyraz: sesler. Kayıt yok, hepsi o anda üretilir. iOS'ta ilk dokunuşun kalkışında açılır. */
(function (root) {
'use strict';
let ac = null, out = null, on = true, noise = null;
function unlock() {
  if (!on) return;
  try {
    if (!ac) {
      const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return;
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {}
      ac = new AC(); out = ac.createGain(); out.gain.value = 1.7;
      const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 4; out.connect(cp); cp.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') { const p = ac.resume(); if (p && p.catch) p.catch(() => {}); }
  } catch (e) { ac = null; }
}
const ready = () => on && ac && ac.state === 'running';
function tone(f, t, dur, g, type, bend) { const o = ac.createOscillator(), a = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (bend) o.frequency.exponentialRampToValueAtTime(f * bend, t + dur); a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .0015); a.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(a); a.connect(out); o.start(t); o.stop(t + dur + .02); }
function burst(t, dur, g, freq, q, type) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = noise; f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(f); f.connect(a); a.connect(out); s.start(t, Math.random() * 1.5, dur + .03); }
// Kemik taşın sesi: birkaç uyumsuz, çok kısa rezonans ve ince bir temas gürültüsü
function clack(t, g, p) { p *= .97 + Math.random() * .06; tone(1850 * p, t, .045, .2 * g); tone(2930 * p, t, .032, .13 * g); tone(4710 * p, t, .018, .08 * g); tone(620 * p, t, .06, .16 * g); burst(t, .012, .5 * g, 3800 * p, .8); }
function pluck(f, t, g) { tone(f, t, .9, .13 * g, 'triangle'); tone(f * 2.01, t, .35, .05 * g); tone(f * 3.98, t, .1, .025 * g); }
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], note = k => 392 * Math.pow(2, PENTA[Math.min(k, 10)] / 12);
function gust(t, g) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), a = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(820, t + .32); f.frequency.linearRampToValueAtTime(300, t + 1); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(.3 * g, t + .28); a.gain.linearRampToValueAtTime(.0001, t + 1); s.connect(f); f.connect(a); a.connect(out); s.start(t, Math.random()); s.stop(t + 1.05); }
const S = {
  pick() { clack(ac.currentTime, .5, 1.12); }, drop() { clack(ac.currentTime, .3, .9); },
  match() { const t = ac.currentTime; clack(t, 1, 1); clack(t + .038, .55, .86); },
  no() { const t = ac.currentTime; tone(190, t, .09, .3, 'sine', .7); burst(t, .03, .22, 420, 1); },
  gust() { gust(ac.currentTime, 1); }, chain(n) { pluck(note(n - 1), ac.currentTime + .05, 1); }, breath() { const t = ac.currentTime; pluck(note(5), t + .1, .8); pluck(note(7), t + .2, .8); },
  tap() { clack(ac.currentTime, .32, .8); }, undo() { const t = ac.currentTime; clack(t, .4, .82); clack(t + .06, .4, .95); },
  deal() { const t = ac.currentTime; for (let k = 0; k < 16; k++) clack(t + k * .042 + Math.random() * .02, .22 + Math.random() * .2, .85 + Math.random() * .3); },
  win() { const t = ac.currentTime; [0, 2, 4, 5, 7, 9].forEach((k, i) => pluck(note(k), t + .1 + i * .11, 1)); pluck(note(5), t + .95, 1); pluck(note(8), t + .95, .8); gust(t, .8); },
  stuck() { const t = ac.currentTime; pluck(note(2) / 2, t, .9); pluck(note(0) / 2, t + .18, .9); }
};
root.Sound = { unlock, play(n, a) { if (ready()) try { S[n](a); } catch (e) { if (root.TEST) throw e; } }, set(v) { on = v; if (v) unlock(); }, get on() { return on; }, get state() { return ac ? ac.state : 'none'; } };
})(typeof window !== 'undefined' ? window : globalThis);
