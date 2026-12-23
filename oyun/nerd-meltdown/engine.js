/* Nerd Meltdown: the simulation. No drawing, no DOM. Units are metres, y points up, the floor is y = 0. */
(function (root) {
'use strict';
const pl = root.planck || require('./planck.min.js'), V = (x, y) => new pl.Vec2(x, y);
// how long after the first bump a tap still works
const WIN = { tim: 0, zoe: 2, astrid: 1.2, omar: 1.2, graham: 1.2, noor: 1.2 };
const DT = 1 / 60, GRAV = 9, W = 12.5, SX = 1.75, SY = 2.15, VMAX = 13.6;

// keep: how much speed a head keeps after smashing through; cond: conducts Omar's arc
const MAT = {
  carton: { d: .32, f: .6, r: .04, hp: 4.2, thr: 1.0, keep: .78, cost: 12, soft: 1 },
  file:   { d: .42, f: .6, r: .04, hp: 5, thr: 1.1, keep: .75, cost: 18, soft: 1 },
  wood:   { d: .62, f: .62, r: .06, hp: 12, thr: 1.6, keep: .5, cost: 45, soft: 1 },
  glass:  { d: .8, f: .45, r: .04, hp: 3.2, thr: .9, keep: .82, cost: 90, soft: 1 },
  metal:  { d: 1.5, f: .5, r: .08, hp: 60, thr: 3, keep: .2, cost: 160, cond: 1 },
  tank:   { d: 1.1, f: .5, r: .1, hp: 5, thr: 1.4, keep: .4, cost: 75, cond: 1 }
};
const FOE = {
  router:  { w: 1.0, h: .56, d: .7, hp: 4.5, thr: 1.1, cost: 250 },
  printer: { w: 1.4, h: 1.1, d: .75, hp: 11, thr: 1.3, cost: 600 },
  copier:  { w: 2.0, h: 2.0, d: .8, hp: 42, thr: 1.6, cost: 2400 },
  drone:   { w: 1.15, h: .5, d: .6, hp: 4, thr: .8, cost: 800, hover: 1 }
};
const HEAD = {
  tim:    { r: .46, d: 1.45 }, zoe: { r: .46, d: 1.45 }, astrid: { r: .5, d: 1.25 },
  omar:   { r: .46, d: 1.45 }, graham: { r: .56, d: 1.35 }, noor: { r: .47, d: 1.4 }
};

const rot = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
// distance from a point to an oriented box or ball
function gapTo(o, x, y) {
  const p = o.b.getPosition(), dx = x - p.x, dy = y - p.y;
  if (o.r) return Math.max(0, Math.hypot(dx, dy) - o.r);
  const [u, v] = rot(dx, dy, -o.b.getAngle());
  return Math.hypot(Math.max(0, Math.abs(u) - o.w / 2), Math.max(0, Math.abs(v) - o.h / 2));
}
function corners(o) { const p = o.b.getPosition(); if (o.r) return [[p.x, p.y]]; const a = o.b.getAngle(); return [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1], [1, 0], [-1, 0]].map(([i, j]) => { const q = rot(i * o.w / 2, j * o.h / 2, a); return [q[0] + p.x, q[1] + p.y]; }); }
function gapBetween(a, b) { let m = 99; for (const q of corners(a)) m = Math.min(m, gapTo(b, q[0], q[1])); for (const q of corners(b)) m = Math.min(m, gapTo(a, q[0], q[1])); return m; }

class Sim {
  constructor(level) {
    this.level = level; this.w = new pl.World({ gravity: V(0, -GRAV), allowSleep: true });
    this.t = 0; this.n = 0; this.objs = []; this.heads = []; this.fx = []; this.ev = []; this.cost = 0; this.broken = {}; this.live = false; this.state = 'aim';
    this.queue = level.heads.slice(); this.used = 0; this.cur = null; this.hits = [];
    const st = this.st = this.w.createBody(); st.o = { kind: 'ground' };
    const box = (x, y, w, h) => st.createFixture({ shape: new pl.Box(w / 2, h / 2, V(x, y)), friction: .8, restitution: .05 });
    if (level.floor === 'roof') box(5.5, -1.5, 14, 3); else { box(W / 2, -1.5, W + 6, 3); box(W + .5, 10, 1, 40); box(-1.5, 10, 1, 40); }
    this.statics = level.statics || []; for (const s of this.statics) box(s.x, s.y + s.h / 2, s.w, s.h);
    this.zones = level.zones || [];
    for (const d of level.items) this.add(d);
    for (const o of this.objs) if (o.hang) this.rope(o);
    this.w.on('post-solve', (c, imp) => this.post(c, imp)); this.w.on('pre-solve', c => this.pre(c));
    this.settle();
  }
  add(d) {
    const foe = FOE[d.k], m = foe || MAT[d.k], w = d.w || m.w, h = d.h || m.h, r = d.r || 0;
    const b = this.w.createBody({ type: 'dynamic', position: V(d.x, d.y + (r || h / 2)), angle: d.a || 0, angularDamping: r ? .6 : .15, linearDamping: .02 });
    b.createFixture({ shape: r ? new pl.Circle(r) : new pl.Box(w / 2 - .005, h / 2 - .005), density: m.d, friction: m.f || .6, restitution: m.r || .05 });
    const o = { id: this.objs.length, kind: foe ? 'foe' : 'block', k: d.k, w, h, r, m, b, hp: m.hp, max: m.hp, dead: false, cond: foe ? 1 : m.cond, v: d.v || 0, hurt: -9, hang: d.hang, seed: (this.objs.length * 7919 + 13) % 997 };
    if (foe && foe.hover) { o.hover = { x: d.x, y: d.y + h / 2, dx: d.dx || 0, dy: d.dy || 0, T: d.T || 4 }; b.setGravityScale(0); b.setFixedRotation(true); }
    b.o = o; this.objs.push(o); return o;
  }
  rope(o) { o.ropes = o.hang.map(([ax, ay, lx, ly]) => { const p = o.b.getPosition(), at = V(p.x + lx, p.y + ly); this.w.createJoint(new pl.DistanceJoint({ collideConnected: true }, this.st, o.b, V(ax, ay), at)); return { ax, ay, lx, ly }; }); }
  settle() { this.live = false; for (let i = 0; i < 90; i++) this.w.step(DT, 10, 8); for (const o of this.objs) { o.x0 = o.b.getPosition().x; o.y0 = o.b.getPosition().y; o.hp = o.max; } this.ev.length = 0; this.live = true; }
  foes() { let n = 0; for (const o of this.objs) if (o.kind === 'foe' && !o.dead) n++; return n; }
  next() { return this.queue[this.used]; }
  canAim() { if (this.state !== 'aim') return false; const c = this.cur; return !c || c.dead || (c.hitT >= 0 && this.t - c.hitT > (c.tap || c.id === 'tim' ? 1 : WIN[c.id] + .05) && !c.busy && !(c.power && c.power.k === 'armed')) || this.t - c.t0 > 7; }

  launch(vx, vy, x, y) {
    const id = this.queue[this.used++], H = HEAD[id];
    const b = this.w.createBody({ type: 'dynamic', bullet: true, position: V(x === undefined ? SX : x, y === undefined ? SY : y), angularDamping: 1.2, linearDamping: 0 });
    b.createFixture({ shape: new pl.Circle(H.r), density: H.d, friction: .5, restitution: .22 });
    b.setLinearVelocity(V(vx, vy)); b.setAngularVelocity(-1.2);
    const h = { kind: 'head', id, b, r: H.r, t0: this.t, hitT: -1, tap: false, power: null, busy: false, dead: false, trail: [], cond: 0, mult: 1.15, scale: 1 };
    b.o = h; this.heads.push(h); this.cur = h; this.ev.push({ t: 'launch', id, x: SX, y: SY, v: Math.hypot(vx, vy) }); return h;
  }

  canTap() { const h = this.cur; return !!(h && !h.dead && !h.tap && this.state !== 'lost' && (h.hitT < 0 || this.t - h.hitT <= WIN[h.id])); }
  // ---- powers: one tap per head ----
  tap() {
    const h = this.cur; if (!h || h.dead || h.tap || this.state === 'lost') return false;
    const p = h.b.getPosition(), v = h.b.getLinearVelocity(), hit = h.hitT >= 0;
    if (h.id === 'zoe') { // works before or after the crash
      if (!this.canTap()) return false;
      h.tap = true; if (hit) this.rewind(h); else { h.power = { k: 'armed' }; this.ev.push({ t: 'arm', x: p.x, y: p.y }); } return true;
    }
    if (!this.canTap()) return false;
    h.tap = true;
    if (h.id === 'tim') { const s = Math.hypot(v.x, v.y) || 1, k = Math.max(s, 11.5) / s; h.b.setLinearVelocity(V(v.x * k, v.y * k)); h.b.setGravityScale(0); h.b.setAngularVelocity(0); h.power = { k: 'line', t: this.t, x: p.x, y: p.y, a: Math.atan2(v.y, v.x) }; h.mult = 1.5; h.busy = true; this.ev.push({ t: 'line', x: p.x, y: p.y, a: h.power.a }); }
    if (h.id === 'astrid') { h.power = { k: 'acid', t: this.t, end: this.t + .95 }; h.busy = true; if (hit) h.b.setLinearVelocity(V(v.x + 3, v.y)); this.ev.push({ t: 'acid', x: p.x, y: p.y }); }
    if (h.id === 'graham') { const f = h.b.getFixtureList(); f.setDensity(HEAD.graham.d * 5.5); h.b.resetMassData(); h.b.setLinearVelocity(V(v.x * .22, -14)); h.power = { k: 'heavy', t: this.t }; h.mult = .55; this.ev.push({ t: 'heavy', x: p.x, y: p.y }); }
    if (h.id === 'omar') { h.power = { k: 'arc', t: this.t }; this.arc(h); }
    if (h.id === 'noor') { h.b.setType('static'); h.busy = true; h.power = { k: 'hole', t: this.t, end: this.t + 1.35, x: p.x, y: p.y }; this.ev.push({ t: 'hole', x: p.x, y: p.y }); }
    return true;
  }
  rewind(h) { // Ctrl+Z: she goes back along her own path, the damage stays
    const hitN = h.hitN, back = Math.max(0, hitN - 24), tr = h.trail, from = h.b.getPosition();
    h.power = { k: 'rewind', t: this.t, dur: .32, path: tr.slice(back).map(q => [q[0], q[1]]).concat([[from.x, from.y]]), to: tr[back] }; h.busy = true; h.b.setActive(false); this.ev.push({ t: 'rewind', x: from.x, y: from.y });
  }
  arc(h) {
    const p = h.b.getPosition(), pool = this.objs.filter(o => !o.dead && o.cond), links = [], done = new Set();
    let first = null, best = 3.1; for (const o of pool) { const g = gapTo(o, p.x, p.y) - (o.kind === 'foe' ? .35 : 0); if (g < best) { best = g; first = o; } }
    if (!first) { this.ev.push({ t: 'fizzle', x: p.x, y: p.y }); return; }
    const q = [first]; done.add(first); links.push([p.x, p.y, first]);
    while (q.length) { const a = q.shift(); for (const o of pool) if (!done.has(o) && gapBetween(a, o) < .75) { done.add(o); q.push(o); links.push([a.b.getPosition().x, a.b.getPosition().y, o]); } }
    const pts = links.map(l => { const e = l[2].b.getPosition(); return [l[0], l[1], e.x, e.y]; }); this.ev.push({ t: 'arc', x: p.x, y: p.y, links: pts });
    for (const o of done) { o.hurt = this.t; o.zap = this.t; const s = o.b.getMass(); o.b.applyLinearImpulse(V((o.b.getPosition().x > p.x ? .9 : -.9) * s, 1.6 * s), o.b.getPosition(), true); if (o.kind === 'foe') this.harm(o, 14, 'arc'); else if (o.k === 'tank') this.harm(o, 9, 'arc'); }
  }

  pre(c) { // acid: soft things are eaten, not bumped into
    const a = c.getFixtureA().getBody().o, b = c.getFixtureB().getBody().o; const h = a.kind === 'head' ? a : b.kind === 'head' ? b : null; if (!h) return; const o = h === a ? b : a;
    if (o.dead || (h.power && h.power.k === 'acid' && this.t < h.power.end && o.m && o.m.soft)) { c.setEnabled(false); if (!o.dead) this.hits.push([o, 999, h, 'acid']); }
  }
  post(c, imp) {
    if (!this.live) return; const j = Math.max(imp.normalImpulses[0] || 0, imp.normalImpulses[1] || 0); if (j < .35) return;
    const a = c.getFixtureA().getBody().o, b = c.getFixtureB().getBody().o; let q = null;
    const at = () => q || (q = (c.getWorldManifold(null) || { points: [a.b ? a.b.getPosition() : b.b.getPosition()] }).points[0]);
    for (const [o, s] of [[a, b], [b, a]]) {
      if (o.kind === 'head' && o.hitT < 0) { o.hitNow = true; }
      if (o.m && !o.dead) { const k = s.kind === 'head' ? s.mult : s.rocket ? 2 : s.kind === 'ground' ? .8 : .75; if (j * k > o.m.thr) this.hits.push([o, (j * k - o.m.thr), s, 'hit']); }
    }
    if (j > .9) { const e = at(); this.ev.push({ t: 'bump', x: e.x, y: e.y, j, a: a.k || a.kind, b: b.k || b.kind, head: a.kind === 'head' || b.kind === 'head' }); }
  }
  harm(o, dmg, why) {
    if (o.dead) return false; o.hp -= dmg; o.hurt = this.t; if (o.hover && !o.fell) { o.fell = true; o.b.setGravityScale(1); o.b.setFixedRotation(false); o.b.setAngularVelocity(1.5); }
    if (o.hp > 0) return false;
    if (o.k === 'tank' && !o.rocket && why !== 'acid') { o.rocket = this.t + 1.25; o.hp = 1; this.ev.push({ t: 'rocket', x: o.b.getPosition().x, y: o.b.getPosition().y }); return false; }
    this.kill(o, why); return true;
  }
  kill(o, why) { const p = o.b.getPosition(), v = o.b.getLinearVelocity(); o.dead = true; o.why = why; this.cost += o.m.cost; this.broken[o.k] = (this.broken[o.k] || 0) + 1; this.ev.push({ t: 'break', k: o.k, foe: o.kind === 'foe', x: p.x, y: p.y, a: o.b.getAngle(), w: o.r ? o.r * 2 : o.w, h: o.r ? o.r * 2 : o.h, vx: v.x, vy: v.y, cost: o.m.cost, why, o }); this.gone = this.gone || []; this.gone.push(o); }

  step() {
    this.t += DT; this.n++; this.hits.length = 0;
    for (const o of this.objs) { if (o.dead) continue; const b = o.b;
      if (o.hover && !o.fell) { const q = o.hover, a = this.t / q.T * Math.PI * 2, tx = q.x + Math.sin(a) * q.dx, ty = q.y + Math.sin(a) * q.dy + Math.sin(this.t * 2 + o.id) * .06, p = b.getPosition(); b.setLinearVelocity(V((tx - p.x) * 6, (ty - p.y) * 6)); b.setAwake(true); }
      if (o.rocket) { if (this.t > o.rocket) { this.kill(o, 'spent'); continue; } const a = b.getAngle(), m = b.getMass(); b.applyForceToCenter(V(-Math.sin(a) * 42 * m, Math.cos(a) * 42 * m), true); b.applyTorque(Math.sin(this.t * 23 + o.id) * 2.2 * m, true); }
    }
    for (const h of this.heads) { if (h.dead) continue; const b = h.b, p = b.getPosition(), v = b.getLinearVelocity(); h.pvx = v.x; h.pvy = v.y; h.hitNow = false; if (h.trail.length < 900 && !(h.power && h.power.k === 'rewind')) h.trail.push([p.x, p.y, v.x, v.y]); this.power(h); }
    for (const z of this.zones) { const push = (b, k) => { const p = b.getPosition(); if (Math.abs(p.x - z.x) < z.w / 2 && p.y > z.y && p.y < z.y + z.h) { const m = b.getMass(); b.applyForceToCenter(V((z.fx || 0) * m * k, (z.fy || 0) * m * k), true); } }; for (const h of this.heads) if (!h.dead && b2(h.b)) push(h.b, h.power && h.power.k === 'heavy' ? .1 : 1); }
    this.w.step(DT, 10, 8);
    this.after(); this.sweep(); this.judge();
  }
  power(h) {
    const P = h.power; if (!P) return; const b = h.b;
    if (P.k === 'line' && this.t - P.t > 1.3) { b.setGravityScale(1); h.busy = false; P.k = 'spent'; }
    if (P.k === 'acid' && this.t > P.end) { h.busy = false; P.k = 'spent'; }
    if (P.k === 'armed' && h.hitT >= 0 && this.t - h.hitT > .3) this.rewind(h);
    if (P.k === 'rewind') { const u = Math.min(1, (this.t - P.t) / P.dur), path = P.path, i = (1 - u) * (path.length - 1), a = path[Math.floor(i)], c = path[Math.min(path.length - 1, Math.floor(i) + 1)], f = i % 1; P.at = [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f];
      if (u >= 1) { const q = P.to; b.setTransform(V(q[0], q[1]), 0); b.setActive(true); b.setAwake(true); b.setLinearVelocity(V(q[2] * 1.12, q[3] * 1.12)); b.setAngularVelocity(-2); h.power = { k: 'again' }; h.mult = 1.45; h.hitT = -1; h.busy = false; h.second = true; } }
    if (P.k === 'hole') {
      for (const o of this.objs) { if (o.dead) continue; const p = o.b.getPosition(), dx = P.x - p.x, dy = P.y - p.y, d = Math.hypot(dx, dy) || .01; if (d > 3.3) continue; if (o.hover && !o.fell) { o.fell = true; o.b.setFixedRotation(false); o.b.setGravityScale(1); }
        const m = o.b.getMass(), k = 34 * m * Math.pow(1 - d / 3.3, .55); o.b.applyForceToCenter(V(dx / d * k, dy / d * k), true); if (gapTo(o, P.x, P.y) < .5) this.harm(o, o.kind === 'foe' ? .28 : .34, 'hole'); }
      if (this.t > P.end) { this.ev.push({ t: 'holeEnd', x: P.x, y: P.y }); this.drop(h); }
    }
  }
  after() {
    const ate = [];
    for (const [o, d, s, why] of this.hits) { if (o.dead) continue; const died = this.harm(o, d, why); if (died && s.kind === 'head' && !s.dead) ate.push([s, o]); }
    for (const [h, o] of ate) { if (h.power && h.power.k === 'hole') continue; const k = h.power && h.power.k === 'acid' ? .97 : h.power && h.power.k === 'heavy' ? .85 : (o.m.keep || .35), v = h.b.getLinearVelocity(), nx = h.pvx * k, ny = h.pvy * k; if (Math.hypot(nx, ny) > Math.hypot(v.x, v.y)) h.b.setLinearVelocity(V(nx, ny)); h.pvx *= k; h.pvy *= k; }
    for (const h of this.heads) if (!h.dead && h.hitNow && h.hitT < 0) { h.hitT = this.t; h.hitN = h.trail.length; if (h.power && h.power.k === 'line') { h.b.setGravityScale(1); h.busy = false; h.power.k = 'spent'; } if (h.power && h.power.k === 'heavy') { const p = h.b.getPosition(); this.ev.push({ t: 'slam', x: p.x, y: p.y }); for (const o of this.objs) { if (o.dead) continue; const q = o.b.getPosition(), d = Math.hypot(q.x - p.x, q.y - p.y); if (d < 2.6) { const m = o.b.getMass(); o.b.applyLinearImpulse(V(Math.sign(q.x - p.x) * 1.6 * m * (1 - d / 2.6), 2.2 * m * (1 - d / 2.6)), q, true); } } } this.ev.push({ t: 'hitHead', id: h.id, x: h.b.getPosition().x, y: h.b.getPosition().y }); }
  }
  drop(h) { h.dead = true; h.busy = false; const p = h.b.getPosition(); this.ev.push({ t: 'poof', id: h.id, x: p.x, y: p.y, r: h.r }); this.w.destroyBody(h.b); h.px = p.x; h.py = p.y; }
  sweep() {
    if (this.gone) { for (const o of this.gone) { const p = o.b.getPosition(); o.px = p.x; o.py = p.y; this.w.destroyBody(o.b); } this.gone = null; }
    for (const o of this.objs) if (!o.dead) { const p = o.b.getPosition(); if (p.y < -5 || p.x < -4 || p.x > W + 7) this.kill(o, 'fell'); }
    if (this.gone) { for (const o of this.gone) this.w.destroyBody(o.b); this.gone = null; }
    for (const h of this.heads) if (!h.dead && !h.busy) { const p = h.b.getPosition(); if (p.y < -5 || p.x < -3 || p.x > W + 6) { this.drop(h); continue; } const v = h.b.getLinearVelocity(), slow = Math.hypot(v.x, v.y) < .35; h.still = slow ? (h.still || 0) + 1 : 0; if (h.hitT >= 0 && !(h.power && h.power.k === 'armed') && (this.t - h.hitT > 3.2 || h.still > 50)) this.drop(h); }
  }
  calm() { for (const o of this.objs) if (!o.dead) { if (o.rocket) return false; if (o.hover && !o.fell) continue; const v = o.b.getLinearVelocity(); if (o.b.isAwake() && Math.hypot(v.x, v.y) > .18) return false; } return true; }
  judge() {
    if (this.state !== 'aim') return;
    if (!this.foes()) { this.state = 'won'; this.ev.push({ t: 'won' }); return; }
    if (this.used >= this.queue.length && this.cur && this.cur.dead) { this.endT = this.endT || this.t; if (this.calm() ? this.t - this.endT > .7 : this.t - this.endT > 5) { this.state = 'lost'; this.ev.push({ t: 'lost' }); } }
  }
}
const b2 = b => b.isActive();
// the short aim preview
function path(vx, vy, T, x, y) { const o = []; for (let t = 0; t <= T; t += DT * 2) o.push([(x === undefined ? SX : x) + vx * t, (y === undefined ? SY : y) + vy * t - GRAV * t * t / 2]); return o; }
root.Engine = { Sim, MAT, FOE, HEAD, W, SX, SY, VMAX, DT, GRAV, path, gapTo };
if (typeof module !== 'undefined') module.exports = root.Engine;
})(typeof window !== 'undefined' ? window : globalThis);
