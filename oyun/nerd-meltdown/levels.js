/* Nerd Meltdown: 24 rooms on three floors. x is the centre of a piece, y is its underside. */
(function (root) {
'use strict';
const L = [];
function level(name, heads, par, fn, o) {
  const items = [], statics = [], zones = [];
  const b = {
    put(k, x, y, w, h, e) { items.push(Object.assign({ k, x, y, w, h, v: items.length }, e)); return y + h; },
    foe(k, x, y, e) { items.push(Object.assign({ k, x, y }, e)); },
    roll(x, y, r, k) { items.push({ k: k || 'file', x, y, r, v: items.length }); return y + 2 * r; },
    // two posts and a lintel; returns the height of the top
    gate(k, x, y, w, h, t, k2) { t = t || .28; b.put(k, x - w / 2 + t / 2, y, t, h); b.put(k, x + w / 2 - t / 2, y, t, h); return b.put(k2 || k, x, y + h, w + .2, t); },
    stack(k, x, y, w, h, n) { for (let i = 0; i < n; i++) y = b.put(k, x + (i % 2 ? .04 : -.04), y, w, h); return y; },
    row(k, x, y, w, h, n, step) { for (let i = 0; i < n; i++) b.put(k, x + i * step, y, w, h); return y + h; },
    tank(x, y, a) { items.push(a ? { k: 'tank', x, y, w: .46, h: 1.05, a } : { k: 'tank', x, y, w: .46, h: 1.05 }); return y + 1.05; },
    ledge(x, y, w, h) { statics.push({ x, y, w, h: h || .35 }); return y + (h || .35); },
    fan(x, y, w, h, fx, fy) { zones.push({ x, y, w, h, fx, fy }); }
  };
  fn(b); L.push(Object.assign({ id: L.length, name, heads, par, items, statics, zones, floor: L.length < 8 ? 'archive' : L.length < 16 ? 'server' : 'roof' }, o));
}
const { PI } = Math;

// ---------- 1. Archive ----------
level('Paper jam', ['tim', 'tim', 'tim'], 1, b => {
  let y = b.put('carton', 8, 0, 1.5, 1.1); b.put('carton', 9.6, 0, 1.2, .9); y = b.put('carton', 8, y, 1.2, .9); b.foe('router', 8, y); b.foe('router', 9.6, .9);
});
level('Shelf life', ['tim', 'tim', 'tim'], 2, b => {
  const y = b.gate('carton', 8.6, 0, 2.7, 1.5, .42, 'wood'); b.foe('printer', 8.6, 0); b.foe('router', 8.6, y); b.put('carton', 6.2, 0, .9, .9); b.put('carton', 10.9, 0, .9, .9);
});
level('Undo', ['zoe', 'zoe', 'tim', 'zoe'], 2, b => {
  b.stack('carton', 6.9, 0, 1, .8, 3);
  const y = b.gate('carton', 9.6, 0, 2.5, 1.4, .42, 'wood'); b.foe('printer', 9.6, 0); b.foe('router', 9.6, y); b.put('carton', 11.6, 0, .9, 1.3);
});
level('Filing system', ['tim', 'zoe', 'tim', 'zoe', 'tim'], 3, b => {
  let y = b.ledge(7.4, 1.9, 3.4); for (let i = 0; i < 5; i++) b.put('file', 6.1 + i * .62, y, .26, 1.35); b.foe('router', 11, 0); y = b.put('carton', 9.9, 0, .9, 1.1);
  b.put('file', 6.2, 0, .4, 1.3); b.foe('router', 7.4, 0); b.foe('router', 9.9, y);
});
level('Top drawer', ['zoe', 'tim', 'zoe', 'tim', 'zoe'], 4, b => {
  let y = b.gate('file', 9, 0, 2.6, 1.45, .4, 'wood'); b.foe('printer', 9, 0); let z = b.gate('file', 9, y, 2.3, 1.3, .34, 'wood'); b.foe('router', 9, y); b.gate('carton', 9, z, 1.9, 1, .4, 'wood'); b.foe('router', 9, z);
  b.put('file', 11.2, 0, .5, 1.6);
});
level('Acid test', ['astrid', 'astrid', 'tim'], 2, b => {
  for (const x of [7.2, 7.65]) b.stack('wood', x, 0, .42, 1.1, 2); b.put('wood', 9.1, 2.2, 4.4, .4); b.stack('wood', 10.8, 0, .42, 1.1, 2); b.foe('printer', 9.2, 0); b.foe('router', 9.2, 2.6); b.put('carton', 7.7, 2.6, .9, .8); b.put('carton', 10.6, 2.6, .9, .8);
});
level('Roll call', ['astrid', 'tim', 'zoe', 'tim', 'astrid'], 4, b => {
  const y = b.ledge(6.8, 3.2, 2.6); b.roll(6.2, y, .5); b.roll(7.3, y, .5); b.put('file', 7.95, y, .2, .4);
  let z = b.gate('wood', 9.3, 0, 2.3, 1.4); b.foe('printer', 9.3, 0); b.foe('router', 9.3, z); b.stack('carton', 11.4, 0, 1, .9, 2); b.foe('router', 11.4, 1.8); b.foe('router', 6.8, 0);
});
level('The big copier', ['astrid', 'zoe', 'tim', 'zoe', 'astrid'], 4, b => {
  b.stack('wood', 7, 0, .5, 1.1, 2); b.foe('copier', 9.2, 0); b.stack('wood', 11.3, 0, .5, 1.1, 2); let y = b.put('wood', 9.15, 2.2, 5, .32); y = b.gate('carton', 9.15, y, 2.2, 1.25, .45, 'wood'); b.foe('printer', 9.15, 2.52); b.foe('router', 9.15, y);
});

// ---------- 2. Server room ----------
level('Short circuit', ['omar', 'omar', 'tim'], 1, b => {
  b.stack('carton', 6.8, 0, .9, .9, 2); let y = b.put('metal', 8.4, 0, 1, 1.5); b.foe('router', 8.4, y); b.put('metal', 9.6, 0, .9, .6); b.foe('router', 9.6, .6); y = b.put('metal', 10.9, 0, 1, 2.1); b.foe('router', 10.9, y);
});
level('Glass ceiling', ['zoe', 'omar', 'tim', 'zoe'], 3, b => {
  let y = b.gate('glass', 7.6, 0, 2.2, 1.6, .24); b.foe('printer', 7.6, 0); let z = b.gate('glass', 10.4, 0, 2.2, 1.6, .24); b.foe('printer', 10.4, 0); z = b.put('wood', 9, y, 4.6, .3); b.gate('glass', 9, z, 1.9, 1.2, .24); b.foe('router', 9, z);
});
level('Updraft', ['tim', 'omar', 'zoe'], 2, b => {
  b.fan(5.6, 0, 1.6, 9, 0, 13); let y = b.ledge(9.6, 4.6, 3.6); b.foe('printer', 9.8, y); b.stack('glass', 8.3, y, .4, .8, 2); b.foe('router', 11, y); b.stack('metal', 8.6, 0, .9, 1.1, 2); b.foe('router', 10, 0);
});
level('Kilogram force', ['graham', 'graham', 'omar'], 2, b => {
  let y = b.gate('wood', 7.4, 0, 2.1, 1.3); b.foe('router', 7.4, 0); y = b.put('wood', 7.4, y, 2.3, .3); let z = b.gate('metal', 10.4, 0, 2.4, 1.6, .3, 'wood'); b.foe('printer', 10.4, 0); b.put('carton', 10.4, z, 1.4, .8); b.stack('glass', 8.95, 0, .3, 1.2, 2);
});
level('Mind the gap', ['graham', 'zoe', 'omar', 'tim'], 3, b => {
  let y = b.stack('metal', 6.6, 0, 1.1, 1.2, 2); b.foe('router', 6.6, y); let z = b.gate('glass', 10.2, 0, 2.6, 1.5, .26, 'wood'); b.foe('printer', 10.2, 0); z = b.gate('glass', 10.2, z, 2.2, 1.3, .26, 'wood'); b.foe('printer', 10.2, 1.78); b.foe('router', 10.2, z); b.foe('router', 8.4, 0);
});
level('In case of fire', ['tim', 'omar', 'graham'], 2, b => {
  let y = b.put('metal', 6.9, 0, 1.2, 1); b.tank(7.0, y + .29, -PI / 2); b.stack('glass', 8.6, 0, .3, 1.1, 2); let z = b.gate('wood', 10.2, 0, 2.3, 1.5); b.foe('printer', 10.2, 0); b.tank(9.6, z); b.foe('router', 10.7, z); b.foe('router', 5.4, 0);
});
level('Cold aisle', ['zoe', 'graham', 'omar', 'tim'], 3, b => {
  const y = b.ledge(8, 2.7, 4.2); b.foe('router', 9.4, 0); b.foe('printer', 7.6, 0); b.stack('glass', 6.2, 0, .3, 1.2, 2); b.stack('metal', 6.8, y, .8, 1, 2); b.foe('printer', 8.3, y); b.stack('glass', 9.7, y, .3, .9, 2); b.foe('router', 11.6, 0);
});
level('Core dump', ['zoe', 'graham', 'omar', 'astrid'], 3, b => {
  b.stack('metal', 6.9, 0, .6, 1.2, 2); b.foe('copier', 8.7, 0); b.stack('metal', 10.5, 0, .6, 1.2, 2); let y = b.put('wood', 8.7, 2.4, 4.4, .32); b.stack('glass', 7.2, y, .3, 1, 1); b.stack('glass', 10.2, y, .3, 1, 1); b.foe('printer', 8.7, y); let z = b.put('wood', 8.7, y + 1.1, 3.6, .28); b.foe('router', 7.8, z); b.foe('router', 9.6, z); b.tank(11.7, 0);
});

// ---------- 3. Rooftop ----------
level('Event horizon', ['noor', 'noor', 'tim'], 1, b => {
  b.stack('carton', 7.2, 0, .8, .8, 2); b.foe('router', 7.2, 1.6); b.foe('router', 8.4, 0); b.stack('carton', 9.6, 0, .8, .8, 3); b.foe('router', 9.6, 2.4); b.foe('router', 10.8, 0);
});
level('Delivery window', ['tim', 'zoe', 'omar', 'tim'], 3, b => {
  b.foe('drone', 7, 4.4); b.foe('drone', 9.6, 6, { dx: 1.1, T: 5 }); let y = b.gate('wood', 9.4, 0, 2.4, 1.5); b.foe('printer', 9.4, 0); b.foe('router', 9.4, y);
});
level('Hanging by a thread', ['zoe', 'astrid', 'noor', 'tim'], 3, b => {
  const hang = (x, y, w) => { b.put('wood', x, y, w, .26, { hang: [[x - w / 2 + .15, 11, -w / 2 + .15, .13], [x + w / 2 - .15, 11, w / 2 - .15, .13]] }); return y + .26; };
  let y = hang(7.1, 3.6, 2.4); b.foe('printer', 7.1, y); y = hang(10.3, 5.2, 2.4); b.foe('router', 9.9, y); b.put('carton', 10.9, y, .7, .7); b.stack('metal', 9.6, 0, .9, 1, 2); b.foe('router', 9.6, 2); b.foe('router', 11.2, 0);
}, { beam: 11 });
level('Headwind', ['tim', 'graham', 'zoe'], 2, b => {
  b.fan(7, 3.2, 7, 6, -5, 0); let y = b.stack('wood', 8.6, 0, 1.4, .5, 3); b.foe('printer', 8.6, y); b.stack('glass', 7.2, 0, .3, 1.3, 2); b.foe('router', 10.4, 0); y = b.stack('carton', 11.5, 0, .9, .9, 2); b.foe('router', 11.5, y);
});
level('Water tower', ['zoe', 'graham', 'tim'], 2, b => {
  let y = b.gate('wood', 10.6, 0, 2.2, 2, .3); b.foe('router', 10.6, 0); let z = b.gate('metal', 10.6, y, 2, 1.5, .3, 'wood'); b.foe('printer', 10.6, y); y = b.gate('wood', 10.6, z, 1.8, 1.2, .28); b.foe('router', 10.6, z); b.put('carton', 10.6, y, 1.2, .8); b.stack('carton', 7.3, 0, 1, .9, 2); b.foe('router', 7.3, 1.8);
});
level('Air traffic', ['tim', 'noor', 'omar', 'zoe', 'tim'], 4, b => {
  b.foe('drone', 6.8, 5.6, { dy: 1.2, T: 5 }); b.foe('drone', 9.2, 3.6, { dx: 1.2, T: 6 }); b.foe('drone', 11.2, 6.6, { dy: .9, T: 4 }); let y = b.stack('metal', 10.4, 0, 1, 1.1, 1); b.foe('printer', 10.4, y); b.tank(9.2, 0); b.stack('glass', 8, 0, .3, 1.2, 2); b.foe('router', 6.8, 0);
});
level('House of cards', ['noor', 'tim', 'astrid', 'graham', 'zoe'], 3, b => {
  let y = 0; for (const [n, w] of [[3, 1.5], [2, 1.5], [1, 1.5]]) { const x0 = 9 - (n - 1) * .85; for (let i = 0; i <= n; i++) b.put(i % 2 ? 'glass' : 'file', x0 - .85 + i * 1.7, y, .26, 1.3); for (let i = 0; i < n; i++) { b.put('wood', x0 + i * 1.7, y + 1.3, 1.68, .24); if (n !== 2) b.foe(n === 3 && i === 1 ? 'printer' : 'router', x0 + i * 1.7, y); else b.foe('router', x0 + i * 1.7, y); } y += 1.54; }
});
level('Meltdown', ['omar', 'noor', 'graham', 'zoe'], 3, b => {
  b.foe('copier', 7.6, 0); b.foe('copier', 10.6, 0); b.stack('wood', 9.1, 0, .5, 1, 2); let y = b.put('wood', 8.4, 2, 2.9, .3); b.put('wood', 11, 2, 2, .3); b.stack('glass', 7.3, 2.3, .28, 1.1, 1); b.stack('glass', 9.5, 2.3, .28, 1.1, 1); b.foe('printer', 8.4, 2.3); let z = b.put('metal', 8.4, 3.4, 2.7, .3); b.foe('router', 7.7, z); b.foe('router', 9.1, z); b.tank(11, 2.3); b.foe('drone', 10.8, 5.4, { dx: .9, T: 5 });
});
root.LEVELS = L; if (typeof module !== 'undefined') module.exports = L;
})(typeof window !== 'undefined' ? window : globalThis);
