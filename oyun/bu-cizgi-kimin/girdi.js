// Kumanda: dokunmatik düğmeler, klavye ve oyun kolu. Oyun yalnız Girdi.oku() sonucunu görür.
'use strict';
const Girdi = (() => {
  const bas = { sol: 0, sag: 0, zip: 0, yt: 0 }, tek = { zip: false, yt: false };  // bas: hangi kaynaktan basılı (bit)
  const TUS = { ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag', Space: 'zip', ArrowUp: 'zip', KeyW: 'zip', KeyE: 'yt', KeyX: 'yt', ShiftLeft: 'yt', ShiftRight: 'yt' };
  let tur = navigator.maxTouchPoints && matchMedia('(pointer: coarse)').matches ? 'dokun' : 'klavye', turDegisti = () => {}, menu = () => {}, duraklat = () => {}, kolKoptu = () => {}, oyunda = () => false;
  function turu(t) { if (t !== tur) { tur = t; turDegisti(t); } }
  function ver(ad, bit, on) { const o = bas[ad]; if (on) { bas[ad] |= bit; if (!o && ad in tek) tek[ad] = true; } else bas[ad] &= ~bit; }
  const birak = () => { for (const a in bas) bas[a] = 0; tek.zip = tek.yt = false; kolX = 0; };

  // ---- klavye
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const yaz = /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '');
    if (oyunda()) { const a = TUS[e.code]; if (e.code === 'Escape' || e.code === 'KeyP') { turu('klavye'); if (!e.repeat) duraklat(); e.preventDefault(); } else if (a) { turu('klavye'); if (!e.repeat) ver(a, 1, true); e.preventDefault(); } return; }
    if (yaz) return; const y = { ArrowLeft: 'sol', ArrowRight: 'sag', ArrowUp: 'yukari', ArrowDown: 'asagi', KeyA: 'sol', KeyD: 'sag', KeyW: 'yukari', KeyS: 'asagi', Escape: 'geri' }[e.code];
    if (y) { turu('klavye'); menu(y); e.preventDefault(); } else if (e.code === 'Space' || e.code === 'KeyE') { turu('klavye'); if (!e.repeat) menu('sec'); e.preventDefault(); }
  });
  addEventListener('keyup', e => { const a = TUS[e.code]; if (a) ver(a, 1, false); });
  addEventListener('blur', birak);

  // ---- oyun kolu
  let kolX = 0, onceki = [], kolVar = -1, tekrar = 0, yonE = '';
  const DUG = { zip: [0], yt: [1, 2], dur: [9, 8], sol: [14], sag: [15], yukari: [12], asagi: [13] };
  function kol(ms) {
    let g = null; try { for (const p of navigator.getGamepads?.() || []) if (p && p.connected && (p.index === kolVar || !g)) g = p; } catch (e) { return; }
    if (!g) { if (kolVar >= 0) { kolVar = -1; onceki = []; kolX = 0; for (const a in bas) ver(a, 2, false); kolKoptu(); } return; }
    if (g.index !== kolVar) { kolVar = g.index; onceki = g.buttons.map(b => b.pressed); }
    const b = i => !!g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > .5), yeni = i => b(i) && !onceki[i], var_ = l => l.some(b), yenisi = l => l.some(yeni);
    let x = Math.abs(g.axes[0] || 0) > .3 ? g.axes[0] : 0, y = Math.abs(g.axes[1] || 0) > .5 ? g.axes[1] : 0; if (var_(DUG.sol)) x = -1; if (var_(DUG.sag)) x = 1; if (var_(DUG.yukari)) y = -1; if (var_(DUG.asagi)) y = 1;
    if (x || y || g.buttons.some((_, i) => yeni(i))) turu('kol');
    if (oyunda()) { kolX = x ? Math.sign(x) * Math.min(1, .35 + Math.abs(x) * .7) : 0; ver('zip', 2, var_(DUG.zip)); ver('yt', 2, var_(DUG.yt)); if (yenisi(DUG.dur)) duraklat(); yonE = 'x'; }
    else { kolX = 0; ver('zip', 2, false); ver('yt', 2, false); const h = Math.abs(x) > Math.abs(y) ? (x < 0 ? 'sol' : 'sag') : y ? (y < 0 ? 'yukari' : 'asagi') : ''; tekrar -= ms;
      if (yonE === 'x') { if (!h) yonE = ''; } else if (h && (h !== yonE || tekrar <= 0)) { menu(h); tekrar = h !== yonE ? 420 : 170; yonE = h; } else if (!h) yonE = '';
      if (yenisi([0])) menu('sec'); else if (yenisi([1])) menu('geri'); else if (yenisi(DUG.dur)) menu('dur'); }
    onceki = g.buttons.map((_, i) => b(i));
  }

  // ---- dokunmatik: solda yön alanı (parmak kaydırılabilir), sağda iki düğme
  function dokunma(alan, zip, yt, dondur) {
    const par = new Map(), bak = () => { let s = 0, d = 0; for (const v of par.values()) v < 0 ? s = 1 : d = 1; ver('sol', 4, s); ver('sag', 4, d); alan.dataset.yon = s ? 'sol' : d ? 'sag' : ''; };
    const yer = e => { const k = alan.querySelector('i').getBoundingClientRect(), m = dondur(k.left + k.width / 2, k.top + k.height / 2), p = dondur(e.clientX, e.clientY); par.set(e.pointerId, p[0] - m[0]); bak(); };
    alan.addEventListener('pointerdown', e => { turu('dokun'); try { alan.setPointerCapture(e.pointerId); } catch (x) {} yer(e); e.preventDefault(); }); alan.addEventListener('pointermove', e => { if (par.has(e.pointerId)) yer(e); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) alan.addEventListener(t, e => { par.delete(e.pointerId); bak(); });
    for (const [el, a] of [[zip, 'zip'], [yt, 'yt']]) { el.addEventListener('pointerdown', e => { turu('dokun'); try { el.setPointerCapture(e.pointerId); } catch (x) {} ver(a, 4, true); el.classList.add('basili'); e.preventDefault(); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, () => { ver(a, 4, false); el.classList.remove('basili'); }); }
  }
  function oku() { const g = { x: kolX || (bas.sag ? 1 : 0) - (bas.sol ? 1 : 0), zip: !!bas.zip, zb: tek.zip, yt: tek.yt }; tek.zip = tek.yt = false; return g; }
  return { oku, kol, birak, dokunma, kur(o) { ({ turDegisti = turDegisti, menu = menu, duraklat = duraklat, kolKoptu = kolKoptu, oyunda = oyunda } = o); }, get tur() { return tur; }, get kolVar() { return kolVar >= 0; } };
})();
