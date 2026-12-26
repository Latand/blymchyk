/* The example shown with little lights, as a short calm film: one action, a pause, a partial result.
   h = {t, a, b, ...} comes from the example. Step 1 plays the film up to `half` and leaves the last thought to the child, after a miss we continue to `guided`, then step 2 plays it to the end. */
const bead = (d, kind) => made(`bead|${Math.round(d * 2)}|${kind}`, d * 1.3, d * 1.3, c => {
  c.translate(d * .65, d * .65); const r = d * .43; if (kind === 'no') { c.fillStyle = 'rgba(255,255,255,.1)'; c.strokeStyle = 'rgba(255,233,168,.92)'; c.lineWidth = Math.max(1.4, d * .085); c.beginPath(); c.arc(0, 0, r * .86, 0, TAU); c.fill(); c.stroke(); return; }
  const [a, b, e] = { y: ['#fff8d2', '#ffc93f', '#b3691b'], p: ['#ffe6f1', '#ff7fb2', '#a52c6c'], g: ['#e8fff5', '#62dcb4', '#1b7a64'] }[kind], g = c.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.strokeStyle = e; c.lineWidth = Math.max(1, d * .05); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
});
/* bead j (0 at the bottom) of a garland of ten: a wider gap in the middle shows five and five */
const rodY = j => 10.35 - .5 - j - (j > 4 ? .35 : 0);
/* a garland of ten: a cord, a cap, ten beads; x, y = middle of its top */
const rodPic = (d, kind) => made(`rod|${Math.round(d * 4)}|${kind}`, d * 1.3, d * 11.3, c => {
  c.translate(d * .65, d * .75); c.strokeStyle = kind === 'no' ? 'rgba(255,233,168,.5)' : '#8d6bd6'; c.lineWidth = Math.max(1.2, d * .11); c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -.2 * d); c.lineTo(0, 10.1 * d); c.stroke();
  if (kind !== 'no') { c.fillStyle = '#e9d7ff'; c.beginPath(); c.moveTo(-.2 * d, .02 * d); c.lineTo(-.13 * d, -.3 * d); c.lineTo(.13 * d, -.3 * d); c.lineTo(.2 * d, .02 * d); c.closePath(); c.fill(); }
  if (kind !== 'cord') for (let j = 0; j < 10; j++) { const s = bead(d, kind); c.drawImage(s.c, -s.w / 2, rodY(j) * d - s.h / 2, s.w, s.h); }
});
/* the script of one film, in units of one bead */
class Film {
  constructor(max = 30) { this.max = max; this.w = this.h = 0; this.els = []; this.trays = []; this.caps = []; this.marks = []; this.ticks = []; this.now = 0; this.half = 0; }
  el(type, x, y, k, a = 1, o = {}) { const e = { type, x, y, k, a, q: [], ...o }; this.els.push(e); return e; }
  bead(x, y, k, a) { return this.el('b', x, y, k, a); } rod(x, y, k, a) { return this.el('r', x, y, k, a); }
  to(e, o, d = .55, at = this.now) { e.q.push({ t: at, d, ...o }); return this; }
  text(e, s, at = this.now) { (e.nums = e.nums || []).push({ t: at, s: String(s) }); }
  /* a line of words in its own place; a new line in the same place takes over */
  cap(slot, s, gold = 0, at = this.now) { this.caps.push({ ...slot, s: String(s), gold, t: at }); return this; }
  tray(x, y, w, h) { const e = { x, y, w, h, a: 1, q: [] }; this.trays.push(e); return e; }
  mark(x, y, w, h, d = 9e9, at = this.now) { this.marks.push({ x, y, w, h, t: at, e: at + d }); }
  tick(at = this.now) { this.ticks.push(at); } wait(s) { this.now += s; return this; }
  /* the same film, k times as long */
  pace(k) { for (const e of [...this.els, ...this.trays]) { e.q.forEach(q => { q.t *= k; q.d *= k; }); (e.nums || []).forEach(q => { q.t *= k; }); } this.caps.forEach(q => { q.t *= k; }); this.marks.forEach(m => { m.t *= k; m.e *= k; }); this.ticks = this.ticks.map(t => t * k); this.now *= k; this.half *= k; if (this.guided) this.guided *= k; this.dur *= k; return this; }
  guide() { this.guided = this.now; return this; }
  stop() { this.half = this.now; return this; } end() { this.dur = this.now; if (!this.half) this.half = this.now; this.ticks.sort((a, b) => a - b); return this; }
}
const now1 = (e, t) => { let { x, y, a, k } = e, z = 1, Z = e.z || 1; for (const q of e.q) { if (t <= q.t) continue; const s = ease((t - q.t) / q.d); if (q.x !== undefined) x = lerp(x, q.x, s); if (q.y !== undefined) y = lerp(y, q.y, s) - (q.arc || 0) * Math.sin(s * Math.PI); if (q.a !== undefined) a = lerp(a, q.a, s); if (q.k && s >= .5) k = q.k; if (q.z) Z = lerp(Z, q.z, s); if (q.pop) z = 1 + .3 * Math.sin(s * Math.PI); } return { x, y, a, k, z: z * Z }; };
const ten = v => Math.floor(v / 10) * 10, eq = (...a) => a.join(' ');

/* --- small numbers: one or two frames of ten --- */
function frames(f, n, asp, cap = 1) {
  const two = n > 10, side = two && Math.min(asp / 11.5, 1 / 4.5) > Math.min(asp / 5.6, 1 / 7), gx = side ? 5.7 : 0, gy = two && !side ? 2.55 : 0; f.max = 62; f.w = side ? 10.9 : 5.2; f.h = 2.2 + gy + (cap ? 1.55 : 0); f.trays2 = [];
  for (let k = 0; k < (two ? 2 : 1); k++) f.trays2.push(f.tray(k * gx, k * gy, 5.2, 2.2)); f.at = i => { const k = Math.floor(i / 10), j = i % 10; return [.6 + j % 5 + k * gx, .6 + Math.floor(j / 5) + k * gy]; }; f.slot = { id: 'c', x: f.w / 2, y: f.h - .55, px: 1.02, w: f.w + 1.2 };
  f.topHalf = p => side ? p.x<5.5 : p.y<2.4;
  f.gold = (k, d) => f.mark(k * gx, k * gy, 5.2, 2.2, d); return f;
}
function addSmall(a, b, asp) {
  // Match the expression on screen. If the second addend spans a full ten,
  // lay it out in sequence rather than overflowing the second tray.
  const s = a + b, f = frames(new Film(), s, asp), A = [], B = []; for (let i = 0; i < a; i++) A.push(f.bead(...f.at(i), 'y'));
  const cross = a < 10 && b <= 10 && s > 10, off = cross ? 10 : a; for (let i = 0; i < b; i++) { const [x, y] = f.at(off + i); B.push(f.bead(x, y + 1.1, 'p', 0)); }
  f.cap(f.slot, a).wait(.7); f.cap(f.slot, eq(a, '+', b)); B.forEach((e, i) => { const [x, y] = f.at(off + i); f.to(e, { x, y, a: 1 }, .4, f.now + i * (s <= 10 ? .32 : .1)); f.tick(f.now + i * (s <= 10 ? .32 : .1)); }); f.wait(b * (s <= 10 ? .32 : .1) + 1);
  if (s <= 10) { f.stop(); A.forEach((e,i)=>f.text(e,i+1)); f.wait(.6); B.forEach((e, i) => { f.text(e, a + i + 1); f.to(e, { pop: 1 }, .4); f.tick(); f.wait(.55); }); return f.cap(f.slot, eq(a, '+', b, '=', s), 1).wait(.5).end(); }
  if (cross) {
    const m = 10 - a; f.wait(.2); for (let i = 0; i < m; i++) { const [x, y] = f.at(a + i); f.to(B[b - m + i], { x, y, arc: .8 }, .8, f.now + i * .16); f.tick(f.now + i * .16 + .5); } f.wait(m * .16 + .8); f.cap(f.slot, eq(a, '+', m, '+', b-m)); f.gold(0); f.wait(1.5); f.cap(f.slot, eq(10, '+', b - m)).wait(1).stop(); f.wait(.3); return f.cap(f.slot, eq(10, '+', b - m, '=', s), 1).wait(.6).end();
  }
  if (a > 10) { const o = a - 10; f.gold(1,1.15); f.cap(f.slot,eq('10 +',o,'+',b)).wait(1.15); f.cap(f.slot, eq(10, '+', o + b)).wait(.9).stop(); f.wait(.3); return f.cap(f.slot, eq(10, '+', o + b, '=', s), 1).wait(.6).end(); }
  f.wait(.4).stop(); f.wait(.4); return f.cap(f.slot, eq(a, '+', b, '=', s), 1).wait(.6).end();
}
/* lights i from..to go away, the last one first; a clear empty ring stays */
function leave(f, E, from, to, gap = .22) { for (let i = to - 1, n = 0; i >= from; i--, n++) { const e = E[i], at = f.now + n * gap; const r = f.bead(e.x, e.y, 'no', 0); f.to(r, { a: 1 }, .3, at + .1); f.to(e, { y: e.y - 1.3, a: 0 }, .55, at); f.tick(at); r.i = i; (f.rings = f.rings || {})[i] = r; } f.wait((to - from) * gap + .5); }
function subSmall(a, b, asp, hide) {                                                                  // hide: the text with "?" while the child must find b
  const l = a - b, f = frames(new Film(), a, asp), E = []; for (let i = 0; i < a; i++) E.push(f.bead(...f.at(i), 'y')); f.crossOut=!hide; const q = hide || eq(a, '−', b); f.cap(f.slot, q).wait(1.1);
  if (a <= 10) {
    leave(f, E, l, a, .3); f.wait(.6).stop().wait(.15);
    // For 9 − ? = 7 count the empty rings. For 9 − 2 = ? count the lights.
    const rings = Object.values(f.rings || {}), target = hide ? rings : E.slice(0, l);
    for (const e of hide ? E.slice(0, l) : rings) f.to(e, { a: .32 }, .3);
    target.forEach((e, i) => {
      f.to(e, { pop: 1 }, .35, f.now + i * .1);
      if (i === target.length - 1) f.text(e, '?', f.now + i * .1);
    });
    f.wait(.4 + target.length * .1).guide().wait(.25);
    target.forEach((e, i) => { f.text(e, i + 1); f.to(e, { pop: 1 }, .35); f.tick(); f.wait(.4); });
    return f.cap(f.slot, eq(a, '−', b, '=', l), 1).wait(.6).end();
  }
  const o = a - 10;
  if (b >= 10 && l < 10 && b > o && !hide) { leave(f, E, 0, 10, .07); f.wait(.3); const m = b - 10; if (m) { f.cap(f.slot, eq(a, '− 10 =', o), 1).wait(1.4); f.cap(f.slot, eq(o, '−', m)); leave(f, E, 10 + o - m, 10 + o); f.wait(.7); } f.stop(); f.wait(.3); return f.cap(f.slot, m ? eq(o, '−', m, '=', l) : eq(a, '−', b, '=', l), 1).wait(.6).end(); }
  if (b > o) { leave(f, E, 10, a); f.cap(f.slot, hide?q:eq(a, '−', o, '−', b-o)); f.gold(0, 1.5); f.wait(1.5); f.cap(f.slot, eq(10, '−', b - o)).wait(.4); leave(f, E, l, 10); if (hide) f.cap(f.slot, eq(10, '−', b - o, '=', l), 1); f.wait(1.2); if (hide) f.cap(f.slot, eq(o, '+', b - o)).wait(.9); f.stop(); f.wait(.3); return f.cap(f.slot, hide ? eq(o, '+', b - o, '=', b) : eq(10, '−', b - o, '=', l), 1).wait(.6).end(); }
  leave(f, E, l, a); f.wait(.5); if (hide) { f.stop(); f.wait(.4); for (let i = l; i < a; i++) { f.text(f.rings[i], i - l + 1); f.tick(); f.wait(.45); } return f.cap(f.slot, eq(a, '−', b, '=', l), 1).wait(.6).end(); }
  f.gold(1,1.15); f.cap(f.slot,eq('10 +',o,'−',b)).wait(1.15); f.cap(f.slot, eq(10, '+', o - b)).wait(.9).stop(); f.wait(.4); return f.cap(f.slot, eq(a, '−', b, '=', l), 1).wait(.6).end();
}
function gapSmall(a, s, asp, first=false) {
  const b=s-a, f=frames(new Film(),s,asp), R=[];
  for(let i=0;i<a;i++) f.bead(...f.at(first?i+b:i),'y');
  for(let i=0;i<b;i++) R.push(f.bead(...f.at(first?i:i+a),'no'));
  f.cap(f.slot,first?eq('? +',a,'=',s):eq(a,'+ ? =',s)).wait(1.6);
  const fill = (n0, n1, num) => { for (let i = n0; i < n1; i++) { f.to(R[i], { k: 'p', pop: 1 }, .4); if (num) f.text(R[i], i + 1); f.tick(); f.wait(num ? .5 : .28); } };
  if (!first && a < 10 && s > 10) { const m = 10 - a; fill(0, m); f.cap(f.slot, eq(a, '+', m, '+', b-m)); f.gold(0, 1.5); f.wait(1.5); f.cap(f.slot, eq(10, '+', b - m)).wait(.4); fill(m, b); f.cap(f.slot, eq(10, '+', b - m, '=', s), 1); f.wait(1.5); f.cap(f.slot, eq(m, '+', b - m)).wait(.9).stop(); f.wait(.3); return f.cap(f.slot, eq(m, '+', b - m, '=', b), 1).wait(.6).end(); }
  f.stop(); f.wait(.3); fill(0, b, b <= 10); return f.cap(f.slot, first ? eq(b, '+', a, '=', s) : eq(a, '+', b, '=', s), 1).wait(.6).end();
}

/* --- to a hundred: garlands of ten on the left, single lights on the right --- */
const PITCH = 1.24, ONE = 1.46, BIG = 1.27;                                                       // single lights are larger: the thinking happens there
function tensStage(f, rods, ones, capL, capR) {
  f.max = 34; const lw = Math.max(rods * PITCH, capL), rw = ones ? Math.max(5 * ONE + .3, capR) : 0, tr = ones > 10 ? 2 : 1, th = 2 * ONE + .3, top = .95; f.w = lw + (ones ? 1.3 + rw : 0); f.h = top + 10.35 + 2.1; const x0 = (lw - rods * PITCH) / 2 + PITCH / 2, ox = lw + 1.3 + (rw - 5 * ONE - .3) / 2, oy = k => top + 10.35 - th - (tr - 1 - k) * (th + .5);
  f.rodAt = r => [x0 + r * PITCH, top]; f.one = i => [ox + .15 + ONE * (i % 5 + .5), oy(Math.floor(i / 10)) + .15 + ONE * (Math.floor(i % 10 / 5) + .5)]; f.solo = (i, k, a = 1) => f.el('b', ...f.one(i), k, a, { z: BIG }); f.tr = []; if (ones) for (let k = 0; k < tr; k++) f.tr.push(f.tray(ox, oy(k), 5 * ONE + .3, th)); f.goldTray = (k, d) => f.mark(ox, oy(k), 5 * ONE + .3, th, d); f.L = { id: 'l', x: lw / 2, y: f.h - .75, px: 1.55, w: lw + .6 }; f.R = { id: 'r', x: lw + 1.3 + rw / 2, y: f.h - .75, px: 1.55, w: rw + .8 }; f.M = { id: 'm', x: f.w / 2, y: f.h - .75, px: 1.75, w: f.w };
  f.lab = (r, at = f.now, a = 1) => { const e = f.el('n', x0 + r * PITCH, .3, (r + 1) * 10 + '', 0, { px: r > 8 ? .68 : .8 }); f.to(e, { a }, .3, at); return e; }; f.join = s => { f.cap(f.L, ''); f.cap(f.R, ''); f.cap(f.M, s, 1); }; return f;
}
/* garland n turns into ten single lights, in the same places */
const rodBeads = (f, r, k, a = 0) => Array.from({ length: 10 }, (_, j) => f.bead(f.rodAt(r)[0], f.rodAt(r)[1] + rodY(j), k, a));
function addTens(a, b) {
  const Y = 'y', P = 'p', ta = a / 10 | 0, tb = b / 10 | 0, oa = a % 10, ob = b % 10, os = oa + ob, up = os >= 10 ? 1 : 0, T1 = (ta + tb) * 10, f = tensStage(new Film(), ta + tb + up, os, tb ? 5.2 : 3, oa && ob ? 7 : 3), B = [], O = [];
  for (let r = 0; r < ta; r++) { f.rod(...f.rodAt(r), Y); f.lab(r, 0); } for (let r = ta; r < ta + tb; r++) { const [x, y] = f.rodAt(r); B.push(f.rod(x + 1.1, y, P, 0)); } for (let i = 0; i < oa; i++) O.push(f.solo(i, Y)); const st = up && os > 10 ? 10 : oa; for (let i = 0; i < ob; i++) { const e = f.solo(st + i, P, 0); e.y += .9; O.push(e); }
  f.cap(f.L, ta * 10); if (oa) f.cap(f.R, oa); f.wait(1);
  if (tb) { B.forEach((e, i) => { f.to(e, { x: f.rodAt(ta + i)[0], a: 1 }, .6, f.now + i * .15); f.tick(f.now + i * .15); f.lab(ta + i, f.now + .5 + i * .15); }); f.cap(f.L, eq(ta * 10, '+', tb * 10)).wait(1.6 + tb * .15); if (os) f.cap(f.L, T1, 1).wait(1.1); }
  if (ob) {
    for (let i = 0; i < ob; i++) { const [x, y] = f.one(st + i); f.to(O[oa + i], { x, y, a: 1 }, .45, f.now + i * .07); } f.tick(); if (oa) f.cap(f.R, eq(oa, '+', ob)); else f.cap(f.R, ob); f.wait(1.5);
    if (up) {
      const m = 10 - oa; if (os > 10) { for (let i = 0; i < m; i++) { const [x, y] = f.one(oa + i); f.to(O[os - m + i], { x, y, arc: .8 }, .8, f.now + i * .12); f.tick(f.now + i * .12 + .4); } f.wait(.8 + m * .12); } f.cap(f.R, eq(oa, '+', m, '= 10'), 1); f.goldTray(0, 1.6); f.wait(1.6); if (os > 10) f.cap(f.R, eq(10, '+', os - 10)); f.wait(.8).stop(); f.wait(.5);
      const [x, y] = f.rodAt(ta + tb), ten1 = O.slice(0, oa).concat(O.slice(os > 10 ? os - m : oa, os)); ten1.forEach((e, j) => { f.to(e, { x, y: y + rodY(j), arc: 1, z: 1 }, 1, f.now + j * .05); }); f.to(f.tr[0], { a: 0 }, .5, f.now + .8); f.tick(f.now + 1); f.cap(f.R, os > 10 ? os - 10 : ''); f.wait(1.5); const cord = f.rod(x, y, 'cord', 0); f.els.unshift(f.els.pop()); f.to(cord, { a: 1 }, .3); f.lab(ta + tb); f.cap(f.L, eq(T1, '+ 10')).wait(1.3); f.cap(f.L, T1 + 10, 1).wait(1); f.join(os > 10 ? eq(T1 + 10, '+', os - 10, '=', a + b) : eq(T1, '+ 10 =', a + b)); return f.wait(.6).end();
    }
  }
  f.stop(); if (oa && ob) { f.wait(.4); f.cap(f.R, os, 1).wait(1.1); } else f.wait(.6); f.join(os ? eq(T1, '+', os, '=', a + b) : eq(ta * 10, '+', tb * 10, '=', a + b)); return f.wait(.6).end();
}
function subTens(a, b) {
  const ta = a / 10 | 0, oa = a % 10, tb = b / 10 | 0, ob = b % 10, br = oa < ob ? 1 : 0, ones = oa + br * 10, f = tensStage(new Film(), ta, ones, tb ? 5.2 : 3, ob ? 5.4 : 3), lt = ta - br - tb, lo = ones - ob, RODS = [], LAB = []; f.crossOut=true;
  for (let r = 0; r < ta; r++) { RODS.push(f.rod(...f.rodAt(r), 'y')); LAB.push(f.lab(r, 0)); } const O = []; const base = br && oa ? 10 : 0; for (let i = 0; i < oa; i++) O.push(f.solo(base + i, 'y')); f.cap(f.L, ta * 10); if (oa) f.cap(f.R, oa); f.wait(1.2); if (br && oa) { f.cap(f.R, eq(oa, '−', ob, '?')); f.wait(1.5); }
  if (br) { const r = ta - 1, B = rodBeads(f, r, 'y'); f.to(RODS[r], { a: 0 }, .15, f.now + .1); f.to(LAB[r], { a: 0 }, .2); f.mark(f.rodAt(r)[0] - .6, .85, 1.2, 10.5, .7); f.wait(.6); B.forEach((e, j) => { const [x, y] = f.one(j); e.q.unshift({ t: f.now - .55, d: .1, a: 1 }); f.to(e, { x, y, arc: .8, z: BIG }, .9, f.now + j * .05); }); f.tick(); f.wait(1.5); f.cap(f.L, (ta - 1) * 10 || ''); f.cap(f.R, oa ? eq(10, '+', oa, '=', ones) : 10, oa ? 1 : 0); f.wait(oa ? 1.7 : 1.1); O.push(...B); }
  if (tb) { if (br && oa) f.cap(f.R, ones, 1); f.cap(f.L, eq((ta - br) * 10, '−', tb * 10)).wait(.6); for (let r = ta - br - 1, n = 0; r >= lt; r--, n++) { const at = f.now + n * .3, [x, y] = f.rodAt(r); f.to(f.rod(x, y, 'no', 0), { a: 1 }, .3, at + .2); f.to(RODS[r], { y: y - 1.6, a: 0 }, .6, at); f.to(LAB[r], { a: 0 }, .3, at); f.tick(at); } f.wait(tb * .3 + 1.1); if (ones) f.cap(f.L, lt * 10 || '', 1).wait(1); }
  if (ob) { f.cap(f.R, eq(ones, '−', ob)).wait(.8); const all = O.map(e => { const l = e.q[e.q.length - 1]; return { e, x: l ? l.x : e.x, y: l ? l.y : e.y }; }).sort((p, q) => (Math.abs(q.y - p.y) > .1 ? q.y - p.y : q.x - p.x)); for (let i = 0; i < ob; i++) { const o = all[i], at = f.now + i * .2; f.to(f.el('b', o.x, o.y, 'no', 0, { z: BIG }), { a: 1 }, .3, at + .1); f.to(o.e, { y: o.y - 1.3, a: 0 }, .5, at); f.tick(at); } f.wait(ob * .2 + .9); }
  f.stop(); f.wait(.4); if (ob && lo) f.cap(f.R, lo, 1); f.wait(1.1); const l = a - b; f.join(lo && lt ? eq(lt * 10, '+', lo, '=', l) : tb && !ob ? eq(a, '−', b, '=', l) : ob ? eq(a, '−', b, '=', l) : l); return f.wait(.6).end();
}
/* a + ? = s, s over twenty: whole tens as garlands, otherwise jumps over round numbers */
function gapBig(a, s, first, minus) {                                                              // minus: s − ? = a, so at first all s are alight and some go out
  const b = s - a;
  if (b % 10 === 0) { const ta = a / 10 | 0, tb = b / 10, o = a % 10, f = tensStage(new Film(), ta + tb, o, 5.4, 3), M = []; for (let r = 0; r < ta; r++) { f.rod(...f.rodAt(r), 'y'); f.lab(r, 0); } for (let r = ta; r < ta + tb; r++) M.push(f.rod(...f.rodAt(r), minus ? 'y' : 'no')); for (let i = 0; i < o; i++) f.solo(i, 'y'); f.cap(f.M, first); f.wait(1.4); if (minus) { for (let i = tb - 1; i >= 0; i--) { f.to(M[i], { k: 'no' }, .4); f.tick(); f.wait(Math.min(.3, 1.2 / tb)); } f.wait(.8); } else f.wait(.6); f.stop(); f.wait(.4); M.forEach((e, i) => { f.to(e, { k: 'p', pop: 1 }, .5); f.to(f.el('n', f.rodAt(ta + i)[0], .3, (i + 1) * 10 + '', 0, { px: i > 8 ? .68 : .8, gold: 1 }), { a: 1 }, .3); f.tick(); f.wait(Math.min(.8, 3.6 / tb)); }); f.wait(.3); f.cap(f.M, minus ? eq(s, '−', b, '=', a) : eq(a, '+', b, '=', s), 1); return f.wait(.6).end(); }
  const n = Math.ceil(s / 10), f = new Film(34), top = .95; f.w = Math.max(n * PITCH, 9.4); f.h = top + 10.35 + 2.1; const x0 = (f.w - n * PITCH) / 2 + PITCH / 2, at = i => [x0 + (i / 10 | 0) * PITCH, top + rodY(i % 10)], slot = { id: 'm', x: f.w / 2, y: f.h - .75, px: 1.6, w: f.w }, E = [], lab = (r, t) => f.to(f.el('n', x0 + r * PITCH, .3, (r + 1) * 10 + '', 0, { px: r > 8 ? .68 : .8 }), { a: 1 }, .3, t); for (let i = 0; i < s; i++) E.push(f.bead(...at(i), i < a || minus ? 'y' : 'no')); for (let r = 0; r < (a / 10 | 0); r++) lab(r, 0);
  const J = []; let p = a; if (p % 10 && ten(p) + 10 <= s) { J.push([p, ten(p) + 10]); p = ten(p) + 10; } if (ten(s) > p) { J.push([p, ten(s)]); p = ten(s); } if (s > p) J.push([p, s]);
  f.cap(slot, first).wait(1.4); if (minus) { const g = Math.min(.14, 1.3 / b); for (let i = s - 1; i >= a; i--) { f.to(E[i], { k: 'no' }, .3); if (b < 10 || i % 10 === 0) f.tick(); f.wait(g); } f.wait(.8); } else f.wait(.4); if (J.length < 2) { f.stop(); f.wait(.4); }
  J.forEach(([u, v], j) => { const g = v - u >= 10; if (j) f.cap(slot, eq(u, '+', v - u)).wait(.5); for (let i = u; i < v; i++) { const t = f.now + (g ? Math.floor((i - u) / 10) * .55 + (i - u) % 10 * .02 : (i - u) * .16); f.to(E[i], { k: j % 2 ? 'g' : 'p', pop: 1 }, .35, t); if (!g || (i - u) % 10 === 0) f.tick(t); if (i % 10 === 9) lab(i / 10 | 0, t + .2); } f.wait((g ? (v - u) / 10 * .55 : (v - u) * .16) + .3); f.cap(slot, minus && J.length < 2 ? eq(s, '−', b, '=', a) : eq(u, '+', v - u, '=', v), 1).wait(1.3); });
  if (J.length > 1) { const p = J.map(([u, v]) => v - u).join(' + '); f.cap(slot, p).wait(1).stop(); f.wait(.4); f.cap(slot, eq(p, '=', b), 1); } return f.wait(.6).end();
}
/* rows taken as many times: running totals beside them */
function mulFilm(rows, cols) {
  const f = new Film(44), R = Math.max(1, rows), C = Math.max(1, cols), g = c => (cols > 5 && c > 4 ? .35 : 0), rw = C + g(9) + .5, all = rw + 3.25; f.w = Math.max(all, 7); f.h = R * 1.14 + 1.75; const x0 = (f.w - all) / 2+1.15, slot = { id: 'm', x: f.w / 2, y: f.h - .65, px: 1.3, w: f.w };
  f.cap(slot, eq(cols, '·', rows)); f.wait(.2); for (let r = 0; r < R; r++) {
    const y = r * 1.14 + .55, tr = f.tray(x0, y - .53, rw, 1.06), last = r === R - 1, n = f.el('n', x0 + rw + 1.1, y, last ? '?' : (r + 1) * cols + '', 0, { px: .92 }); tr.a = 0; f.to(tr, { a: 1 }, .3); if (rows) for (let j = 0; j < cols; j++) f.to(f.bead(x0 + .75 + j + g(j), y - .7, r % 2 ? 'p' : 'y', 0), { y, a: 1 }, .35); f.tick(); f.to(n, { a: 1 }, .25, f.now + .25);
    if(r>0) {
      const plus=f.el('n',x0-.6,y-.57,'+',0,{px:1.25,gold:true});
      f.to(plus,{a:1},.3);
    }
    if (last) {
      if (rows>1 && rows<=5) f.cap(slot,Array(rows).fill(cols).join(' + '));
      f.wait(1).stop(); f.wait(.4); f.to(n, { a: 0 }, .15); f.to(f.el('n', x0 + rw + 1.1, y, rows * cols + '', 0, { px: .98, gold: 1 }), { a: 1, pop: 1 }, .4, f.now + .1); f.cap(slot, eq(cols, '·', rows, '=', rows * cols), 1); } else f.wait(.6);
  } return f.wait(.7).end();
}
/* sharing: one light to each row, round after round */
function divFilm(total, by) {
  const q = Math.round(total / by), f = new Film(42), g = c => (q > 5 && c > 4 ? .35 : 0), rw = q + g(9) + .5;
  f.w = Math.max(rw+1.55, 6); f.h = by * 1.14 + 2;
  const x0 = (f.w - rw+1.55) / 2, X = j => x0 + .75 + j + g(j), slot = { id: 'm', x: f.w / 2, y: f.h - .65, px: 1.3, w: f.w + 1 };
  const row = [], rest = [], st = Math.min(.07, .25 / by);
  for (let r = 0; r < by; r++) {
    f.tray(x0, r * 1.14 + .02, rw, 1.06);
    f.el('friend',x0-.76,r*1.14+.55,r);
  }
  f.cap(slot, eq(total, ':', by)).wait(.45);
  // Each colour belongs to a recipient. Follow one share from the very first round.

  for (let j = 0; j < q; j++) {
    for (let r = 0; r < by; r++) {
      const y = r * 1.14 + .55, e = f.bead(X(j) + .5, y - .65, r % 2 ? 'p' : 'y', 0);
      f.to(e, { x: X(j), y, a: 1 }, .3, f.now + r * st);
      (r ? rest : row).push(e);
    }
    f.tick();
    f.wait(by * st + (j < 2 ? .45 : .21));
  }
  f.mark(x0,.02,rw,1.06);
  f.wait(.65).stop();
  // Magnify the chosen share, keeping its colours and its actual number of dots.
  f.share = row;
  for (const e of rest) f.to(e, { a: .32 }, .4);
  f.wait(.55);
  const start = Math.min(2, Math.max(0, q - 1));
  row.forEach((e, j) => {
    // Leave the share unnumbered while the child can still count independently.
    f.to(e, { pop: 1 }, .35); f.tick(); f.wait(j < start ? .33 : .24);
  });
  f.wait(.35).guide().wait(.25);
  if (q) { row.forEach((e,j)=>f.text(e,j+1)); f.to(row[q-1], {pop:1}, .3); f.tick(); f.wait(.32); }
  return f.wait(.2).cap(slot, eq(total, ':', by, '=', q), 1).wait(.6).end();
}
/* Two heaps. First compare the unpaired beads, then trace the sign from its wide side. */
function cmpFilm(h) {
  const side = p => (p && p.o ? { a: +p.a, o: p.o, b: +p.b } : null), S = [side(h.l), side(h.r)], v = [h.a | 0, h.b | 0], most = Math.max(...v, ...S.map(p => (p ? p.a : 0))), small = most <= 10, cols = i => Math.max(1, Math.ceil(Math.max(v[i], S[i] ? S[i].a : 0) / 10)), f = new Film(small ? 34 : 30), cw = i => Math.max(cols(i) * PITCH, S[i] ? 5.6 : 3), hh = small ? Math.max(5, most) + (most > 5 ? .35 : 0) : 10.35, mid = 3.6; f.w = cw(0) + mid + cw(1); f.h = hh + 2.1; const X = [0, cw(0) + mid], E = [[], []], slot = i => ({ id: 's' + i, x: X[i] + cw(i) / 2, y: f.h - .75, px: 1.55, w: cw(i) + 1.4 });
  for (const i of [0, 1]) { const p = S[i], n = Math.max(v[i], p ? p.a : 0), x0 = X[i] + (cw(i) - cols(i) * PITCH) / 2 + PITCH / 2; for (let k = 0; k < n; k++) { const many = p && (p.o === '·' || p.o === ':'), g = !many ? 0 : Math.floor(k / (p.o === '·' ? p.a : v[i])) % 2, e = f.bead(x0 + (k / 10 | 0) * PITCH, hh - 10.35 + rodY(k % 10), many ? (g ? 'p' : 'y') : !p || k < p.a ? 'y' : 'p', !p || k < p.a ? 1 : 0); e.side=i; E[i].push(e); } f.cap(slot(i), p ? p.a : v[i]); }
  f.wait(1.1); for (const i of [0, 1]) { const p = S[i]; if (!p) continue; f.cap(slot(i), eq(p.a, p.o, p.b)); f.wait(.5); if (p.o === '·') { f.wait(.3); for (let j = 1; j < p.b; j++) { for (let k = j * p.a; k < (j + 1) * p.a; k++) f.to(E[i][k], { a: 1, pop: 1 }, .3); f.tick(); f.wait(Math.min(.45, 2.4 / p.b)); } f.wait(.6); continue; } if (p.o === '+') { for (let k = p.a; k < v[i]; k++) f.to(E[i][k], { a: 1, pop: 1 }, .35, f.now + (k - p.a) * Math.min(.06, 1.5 / p.b)); } else if (p.o === ':') { f.wait(.8); for (let k = p.a - 1; k >= v[i]; k--) f.to(E[i][k], { k: 'no' }, .4, f.now + Math.floor((p.a - 1 - k) / v[i]) * .12); } else for (let k = p.a - 1, n = 0; k >= v[i]; k--, n++) f.to(E[i][k], { k: 'no' }, .35, f.now + n * Math.min(.33,2 / p.b)); f.tick(); f.wait(Math.min(2, p.b * .33) + 1); }
  f.wait(.65);
  const d = v[0] - v[1], common = Math.min(...v), gap = Math.min(.12, .8 / Math.max(1, Math.abs(d)));
  for (const i of [0, 1]) {
    f.cap(slot(i), v[i], 1);
    const shift = (cols(i) - Math.ceil(v[i] / 10)) * PITCH / 2;
    // Rings left by subtraction or division aren't part of the comparison.
    E[i].forEach((e, k) => {
      if (shift && k < v[i]) f.to(e, { x: e.x + shift }, .4);
      if (k >= v[i]) f.to(e, { a: 0 }, .3);
      else if (k < common) f.to(e, { k: 'y', a: d ? .6 : 1 }, .3);
      else f.to(e, { k: 'g', pop: 1 }, .4, f.now + (k - common) * gap);
    });
  }
  f.wait(.5 + Math.abs(d) * gap);
  const x = cw(0) + mid / 2, y = hh / 2;
  const trace = f.el('trace', x, y, Math.sign(d), 0);
  f.to(trace, { a: 1 }, .65); f.tick(); f.wait(.8).stop().guide().wait(.25); f.to(trace, { a: 0 }, .2);
  const sg = f.el('s', x, y, d > 0 ? '>' : d < 0 ? '<' : '=', 0);
  f.to(sg, { a: 1, pop: 1 }, .5); f.tick(); return f.wait(.8).end();
}

const film = (h, asp) => {
  const n = v => Math.max(0, Math.round(+v || 0));
  if (h.t === 'add') { const a = n(h.a), b = n(h.b) + n(h.c); return a + b <= 20 ? addSmall(a, b, asp) : addTens(a, b); }
  if (h.t === 'sub') { const a = n(h.a), b = Math.min(a, n(h.b)); return a <= 20 ? subSmall(a, b, asp) : subTens(a, b); }
  if (h.t === 'gapadd' || h.t === 'pair') { const s = n(h.total), a = Math.min(s, n(h.a)); return s <= 20 ? gapSmall(a, s, asp, h.blankFirst) : gapBig(a, s, h.blankFirst ? eq('? +', a, '=', s) : eq(a, '+ ? =', s)); }
  if (h.t === 'gapsub') { const s = n(h.total), l = Math.min(s, n(h.left)), q = eq(s, '− ? =', l); return s <= 20 ? subSmall(s, s - l, asp, q) : gapBig(l, s, q, 1); }
  if (h.t === 'mul') return mulFilm(n(h.rows), n(h.cols)); if (h.t === 'div') return divFilm(n(h.total), Math.max(1, n(h.by))); if (h.t === 'cmp') return cmpFilm(h); return null;
};
/* a chain is played link by link */
const films = (h, asp) => { const a = [], F = h.first; if (F && F.o) { const o = String(F.o); const p = film({ t: o === '+' ? 'add' : o === '·' ? 'mul' : o === ':' ? 'div' : 'sub', a: F.a, b: F.b, rows: F.b, cols: F.a, total: F.a, by: F.b }, asp); if (p) a.push(p.dur > 5 ? p.pace(.75) : p); } const m = film(h, asp); if (m) a.push(m); return a; };

const Help = {
  h: null, t: 0, step: 1, a: 0, list: [], n: 0,
  open(h, step = 1) {
    if (!h) return;
    const guided = Play.miss > 0;
    if(this.h===h && this.board?.order.length && !this.board.done && step>1) {
      // A mistaken answer while counting is not a reason to erase the child's work.
      this.board.nudge=T;
      step=1;
    }
    if (this.h !== h) { this.board=null; this.replay=null; this.ready=false; this.t = 0; this.n = -1; this.last = null; this.step = step; this.h = h; }
    else {
      // A hint may have been sitting open for a while. Resume from its last visible frame.
      if (step > this.step || guided && !this.guided) this.t = Math.min(this.t, this.end());
      this.step = Math.max(step, this.step);
    }
    this.guided = guided;
    if(this.board && guided && this.step===1) this.board.nudge=T;
    if (this.board?.order.length && this.step===1) this.t=Math.max(this.t,this.end());
  },
  close() { this.h = this.replay = null; this.ready=false; },
  again() {
    this.t=0; this.n=-1; this.ready=false; this.replay=null;
    this.board=null; this.last=null;
  },
  // A touch on a bead counts it. Only the arrow starts the film over.
  press(p) {
    if(!this.h || Play.phase!=='ask') return false;
    const r=this.replay, B=this.box;
    if (r && Math.hypot(p.x-r.x,p.y-r.y)<=r.r+5) {
      p.restart=true; return true;
    }
    if (!B || p.x<B[0] || p.x>B[0]+B[2] || p.y<B[1] || p.y>B[1]+B[3]) return false;
    p.panel=true;
    if(this.board && this.i===this.list.length-1 && Play.phase==='ask') {
      // The visible operation settles where the lights belong, even when a
      // beginner reaches out before the entrance animation has ended.
      // Even after a second miss, let the player try it by hand.
      if(this.step===2) { this.step=1; this.t=this.end(); }
      if(!this.ready && !this.board.f.trays2) this.t=Math.max(this.t,this.end());
      this.board.mark(p.x,p.y);
      p.counting=this.board;
      p.cx=p.x; p.cy=p.y;
    }
    return true;
  },
  /* how long the film lasts for this step */
  end(step = this.step) { const L = this.list; if (!L.length) return 0; let s = 0; for (let i = 0; i < L.length - 1; i++) s += L[i].dur + 1.6; const f = L[L.length - 1]; return s + (step > 1 ? f.dur : this.guided && f.guided || f.half); },
  over(s = 0) { return !!this.h && this.step > 1 && this.last === this.h && this.t > this.end() + s; },
  /* seconds since the film came to rest (below 0: still playing) */
  rest() { return this.h && this.last === this.h ? this.t - this.end() : -9; },
  finish() { if (!this.h) return; this.step = 2; if (this.last === this.h) this.t = Math.max(this.t, this.end(2)); },
  draw(c, R, dt) {
    this.a = clamp(this.a + (this.h ? dt * 5 : -dt * 7)); const pad = Math.min(R.w, R.h) > 260 ? 20 : 13, w = R.w - 2 * pad, hh = R.h - 2 * pad, asp = Math.round(w / Math.max(1, hh) * 20) / 20;
    if (this.h && (this.last !== this.h || this.asp !== asp)) { this.asp = asp; this.last = this.h; try {
      this.list=films(this.h,asp);
      const f=this.list[this.list.length-1];
      this.board=f ? new CountBoard(this.h,f,this.board?.order) : null;
    } catch (e) { console.error('help', this.h, e); this.list = []; } } if (!this.a || !this.list.length) return;
    const first = this.list[0];
    const speed = (this.guided || first?.share) && first && this.t < first.half ? (first.share ? 1.7 : first.guided ? 1.35 : 1) : 1;
    this.t += dt * speed; const lim = this.end(), t = Math.min(this.t, lim); let i = 0, s = 0; while (i < this.list.length - 1 && t > s + this.list[i].dur + 1.6) { s += this.list[i].dur + 1.6; i++; } this.i = i; const f = this.list[i], q = t - s, tick = f.ticks.filter(x => x <= q).length + i * 1000; if (tick > this.n) { if (this.n >= 0 || tick % 1000) Snd.bead(tick % 1000); this.n = tick; }
    const d = Math.min(w / f.w, hh / f.h, f.max), fw = f.w * d, fh = f.h * d, x0 = R.x + (R.w - fw) / 2, y0 = R.y + (R.h - fh) / 2; c.save(); c.globalAlpha = this.a; const z = .94 + .06 * ease(this.a), cx = R.x + R.w / 2, cy = R.y + R.h / 2; c.translate(cx, cy); c.scale(z, z); c.translate(-cx, -cy);
    /* the panel glides from one size to the next */ const B = [x0 - pad, y0 - pad, fw + 2 * pad, fh + 2 * pad]; if (!this.box || this.a < .3 || this.bw !== W) { this.box = B; this.bw = W; } else this.box = this.box.map((v, k) => v + (B[k] - v) * Math.min(1, dt * 7)); const [bx, by, bw, bh] = this.box; panel(c, bx, by, bw, bh, 26, 'rgba(255,233,168,.5)'); panel(c, bx + 2.5, by + 2.5, bw - 5, bh - 5, 23.5, '#21175c');
    if(this.board && f===this.board.f) this.board.layout(x0,y0,d);
    this.ready=!!this.h && this.step===1 && this.t>=lim && f===this.board?.f;
    const early=this.h && this.step===1 && !this.ready && f===this.board?.f && f.trays2;
    if(this.board && f===this.board.f) {
      this.board.trays=this.step===1 && f.trays2?.length===2 &&
        ['add','sub'].includes(this.h?.t) &&
        /^10 [+] [0-9]+$/.test(f.caps.filter(k=>k.t<=q).at(-1)?.s);
      for(const cell of this.board.cells) {
        const v=early && now1(cell.e,q);
        cell.pending=v && (v.a<.55 || Math.hypot(v.x-cell.v.x,v.y-cell.v.y)>.42);
      }
    }
    this.replay=null;
    c.globalAlpha = this.a * Math.min(1, i ? ease(q * 3) : 1) * (i < this.list.length - 1 ? 1 - ease((q - f.dur - 1.2) * 3) : 1); this.paint(c, f, q, d, x0, y0, this.t - lim);
    if(this.ready || (early && this.board.order.length)) this.board.draw(c,this.t-lim);
    // During subtraction the animated finger shows what the demonstration
    // removes. Once it stops, the counting hand points at what remains.
    if(this.h && f.crossOut && f.rings && q<f.half && !this.ready) {
      const next=Object.values(f.rings).find(r=>q>=r.q[0].t-.30 && q<r.q[0].t);
      if(next) {
        const beat=clamp((q-next.q[0].t+.30)/.30);
        Book.finger(c,x0+next.x*d,y0+next.y*d,clamp(d*2.3,76,128),beat);
      }
    }
    if (f.share?.length && q > f.half && d < 28 && this.step===2) {
      const count = f.share.length, zoom = ease((q-f.half)*2.3);
      const unit = lerp(d, Math.min(38,(R.w-16)/(count+.9)),zoom);
      const y = lerp(y0+.55*d,cy,zoom), width = (count+.68)*unit;
      c.globalAlpha *= zoom;
      panel(c,cx-width/2,y-.72*unit,width,1.44*unit,.72*unit,'#ffd75e');
      panel(c,cx-width/2+2,y-.72*unit+2,width-4,1.44*unit-4,.66*unit,'#382471');
      f.share.forEach((e,j)=>{
        const x=cx+(j-(count-1)/2)*unit, dot=bead(unit,'y');
        const label=(e.nums||[]).filter(a=>a.t<=q).pop()?.s;
        put(c,dot,x,y,now1(e,q).z);
        if (label) say(c,label,x,y,unit*(label.length>1 ? .52 : .67),'ink');
      });
    }
    c.globalAlpha = this.a;
    if (this.h && this.t>lim+.15 && Play.phase==='ask') {
      const r=clamp(Math.min(W,H)*.052,17,23);
      // Landscape layouts have the help switch just above the panel.
      const x=clamp(bx+bw-5,r+5,W-r-5), y=clamp(by+3,r+4,H-r-4);
      this.replay={x,y,r};
      c.save(); c.translate(x,y);
      c.fillStyle='#382573'; c.lineWidth=2; c.strokeStyle='#ffdf83';
      c.beginPath(); c.arc(0,0,r,0,TAU); c.fill(); c.stroke();
      c.scale(r/18,r/18); c.lineCap=c.lineJoin='round'; c.lineWidth=2.7;
      c.beginPath(); c.arc(0,0,8,-.65,Math.PI*1.18); c.stroke();
      c.beginPath(); c.moveTo(-6.6,-10); c.lineTo(-7.2,-3.8); c.lineTo(-1.4,-5); c.stroke();
      c.restore();
    }
    c.restore();
  },
  paint(c, f, t, d, x0, y0, rest) {
    const A = c.globalAlpha, X = v => x0 + v * d, Y = v => y0 + v * d;
    for (const e of f.trays) { const a = now1(e, t).a; if (a <= .01) continue; c.globalAlpha = A * a; panel(c, X(e.x), Y(e.y), e.w * d, e.h * d, Math.min(.5, e.h / 2) * d, 'rgba(225,215,255,.14)'); }
    for (const m of f.marks) { const a = ease((t - m.t) * 4) * (1 - ease((t - m.e) * 3)); if (a <= .01) continue; const r = Math.min(.5, m.h / 2) * d; c.globalAlpha = A * a * .3; panel(c, X(m.x), Y(m.y), m.w * d, m.h * d, r, '#ffd75e'); c.globalAlpha = A * a; c.strokeStyle = '#ffd75e'; c.lineWidth = Math.max(2, d * .1); c.stroke(); }
    for (const e of f.els) {
      const s = now1(e, t); if (s.a <= .01) continue; c.globalAlpha = A * s.a; const x = X(s.x), y = Y(s.y), z = s.z * (s.k === 'no' ? 1 + .045 * Math.sin(T * 4) : 1);
      if (this.ready && (e.type==='b' || e.type==='r')) {
        const cell=this.board.byElement.get(e);
        if(cell && !cell.wanted) c.globalAlpha*=s.k==='no' ? .3 : .45;
      }
      if(e.type==='b' && s.k==='no' && f.crossOut) {
        // Mark every removed light as soon as it leaves, not several seconds later.
        const r=d*z*.21;
        c.save(); c.globalAlpha=A*Math.min(.29,s.a*.36);
        put(c,bead(d*z,'no'),x,y);
        c.globalAlpha=A*s.a*.8; c.strokeStyle='#cda3c9'; c.lineWidth=Math.max(1.8,d*.062);
        c.lineCap='round'; c.beginPath(); c.moveTo(x-r,y-r); c.lineTo(x+r,y+r); c.stroke();
        c.restore(); continue;
      }
      if(e.type==='friend') {
        // The same amount goes to each friend. Count a single friend's share.
        const p=friends()[e.k];
        if(p) put(c,pic(p.id,48,'full'),x,y,1.22*d/48);
        continue;
      }
      if (e.type === 'trace') {
        if(s.k && s.a>.03) {
          // A little creature opens its mouth towards the larger group.
          c.save(); c.translate(x,y); c.scale(-s.k*d,d);
          const open=.72+.3*Math.cos(T*3.5);
          c.lineJoin=c.lineCap='round';
          c.beginPath(); c.moveTo(1.13,-open); c.lineTo(-1.05,0);
          c.lineTo(1.13,open); c.quadraticCurveTo(.43,.16,1.13,-open);
          c.fillStyle='#55205d'; c.fill(); c.strokeStyle='#93f5bc'; c.lineWidth=.24;
          c.beginPath(); c.moveTo(1.13,-open); c.lineTo(-1.05,0);
          c.lineTo(1.13,open); c.stroke();
          for(const a of [-.58,.02]) {
            c.fillStyle='#effff5'; c.beginPath(); c.arc(a,-.85,.31,0,TAU); c.fill();
            c.fillStyle='#221651'; c.beginPath(); c.arc(a+.12,-.83,.145,0,TAU); c.fill();
          }
          c.restore(); continue;
        }
        const dir = s.k || 1, left = x - dir * 1.2 * d, right = x + dir * 1.2 * d;
        c.save(); c.strokeStyle = s.k ? '#72f5c7' : '#ffd75e'; c.lineWidth = .24 * d; c.lineCap = 'round';
        c.setLineDash([.27 * d, .39 * d]);
        for (const side of [-1, 1]) {
          const dy = side * d * (s.k ? 1.07 : .46);
          c.beginPath(); c.moveTo(left, y + dy);
          c.lineTo(lerp(left, right, s.a), y + dy * (s.k ? 1 - s.a : 1)); c.stroke();
        }
        c.restore();
      } else if (e.type === 'r') { const p = rodPic(d, s.k); c.drawImage(p.c, x - p.w / 2, y - .75 * d, p.w, p.h); } else if (e.type === 'n') {
        // Keep the running row labels out of a child's free count. Restore
        // them when the whole array has been fitted together in row order.
        if (this.ready && this.h.t==='mul' && s.k!=='+' && !this.board.grouped &&
            this.board.order.length && (!this.board.done || this.board.order.some((id,j)=>id!==j))) continue;
        const total=this.ready && this.board.done && s.k==='?';
        say(c,total ? String(this.board.totals[0]) : s.k,x,y,e.px*d,e.gold||total?'gold':'pale',s.z);
      } else if (e.type === 's') { shine(c, x, y, d * 2.2, .5 * s.a); say(c, s.k, x, y, d * 4.6, 'gold', s.z); }
      else { const b = e.z ? BIG : 1, p = bead(d * b, s.k), v = z / b; c.drawImage(p.c, x - p.w / 2 * v, y - p.h / 2 * v, p.w * v, p.h * v); let n = ''; for (const q of e.nums || []) if (t >= q.t) n = q.s; if (n && !(this.ready && (this.board.order.length || n==='?' || f.crossOut || this.h.t==='add'))) say(c, n, x, y, d * (n.length > 1 ? .46 : .52), s.k === 'no' ? 'pale' : 'ink'); }
    }
    if (this.ready && !this.board.compare && this.board.showSum()) { c.globalAlpha=A; return; }
    const last = {}; for (const q of f.caps) if (q.t <= t) last[q.id] = q; if (last.m && last.m.s && (last.l || last.r)) { if (last.l && last.m.t >= last.l.t) last.l = 0; if (last.r && last.m.t >= last.r.t) last.r = 0; }
    for (const q of Object.values(last)) { if (!q || !q.s) continue; const px = Math.min(q.px, q.w / wide(q.s, 1)) * d, k = Math.min(1, .7 + .3 * back((t - q.t) * 4)); c.globalAlpha = A * ease((t - q.t) * 6 + (q.t ? .3 : 1)); say(c, q.s, X(q.x), Y(q.y), px, q.gold ? 'gold' : 'pale', q.t ? k : 1); }
    c.globalAlpha = A;
  },
};
