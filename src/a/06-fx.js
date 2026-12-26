/* Pictures kept ready, letters, light, sparks, the landscape and Блимчик. */
const FONT = 'NunitoL, NunitoC, system-ui, sans-serif', INK = '#2a1f5e', clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => { t = clamp(t); return t * t * (3 - 2 * t); }, back = t => { t = clamp(t) - 1; return 1 + t * t * (2.6 * t + 1.6); }, lerp = (a, b, t) => a + (b - a) * t, pick = a => a[Math.floor(Math.random() * a.length)];
const free = (...a) => { for (const c of a) if (c) { c.width = c.height = 0; } };

/* --- small pictures, each made once. They may take 14 million points together: Safari gives no more pictures past its limit --- */
const Cache = new Map(), qz = z => (z > 1 ? Math.round(Math.pow(2, Math.ceil(Math.log2(z) * 3 - .01) / 3)) : 1);   // sizes that grow or shrink are made in steps
function wipe() { for (const v of Cache.values()) free(v.c); Cache.clear(); made.px = 0; }
function made(key, w, h, paint, fine = 1) {
  let o = Cache.get(key); if (o) { o.t = T; return o; }
  const q = DPR * fine, need = w * h * q * q; if (Cache.size > 260 || made.px + need > 14e6) for (const [k, v] of [...Cache].sort((a, b) => a[1].t - b[1].t)) { if (T - v.t < .5 || (Cache.size < 170 && made.px + need < 9e6)) break; made.px -= v.c.width * v.c.height; free(v.c); Cache.delete(k); }
  const blank = () => newCanvas(Math.max(1, Math.ceil(w * q)), Math.max(1, Math.ceil(h * q))); let c = blank(), x = c.getContext('2d'); if (!x) { free(c); wipe(); c = blank(); x = c.getContext('2d'); }
  if (x) try { x.scale(q, q); paint(x); } catch (e) { console.error(key, e); } o = { c, w, h, t: T }; Cache.set(key, o); made.px += c.width * c.height; return o;
}
made.px = 0;
const put = (c, o, x, y, k = 1, rot = 0, kx = 1) => { if (!o || !o.c.width) return; o.t = T; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k * kx, k); c.drawImage(o.c, -o.w / 2, -o.h / 2, o.w, o.h); c.restore(); };
/* a picture from the kit, z points wide. how: '' without eyes, 'full' with eyes, 'shade' only its shape */
const pic = (id, z, how = '') => made(`p|${id}|${Math.round(z)}|${how}`, z, z, c => {
  const p = PICS[id]; if (!p) return; c.save(); c.scale(z / 1000, z / 1000); drawPic(c, p); if (how === 'full') drawEyes(c, p); c.restore();
  if (how === 'shade') { c.globalCompositeOperation = 'source-in'; const g = c.createLinearGradient(0, 0, 0, z); g.addColorStop(0, '#6e63c8'); g.addColorStop(1, '#4b40a0'); c.fillStyle = g; c.fillRect(0, 0, z, z); }
});
const paper = (tone, lit, z) => made(`l|${tone}|${lit}|${Math.round(z)}`, z * 1.14, z * 1.3, c => { c.translate(z * .57, z * .65); c.scale(z / 100, z / 100); lantern(c, tone, lit); });
const glow = (col = '255,205,110') => made('g|' + col, 128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, `rgba(${col},.95)`); g.addColorStop(.3, `rgba(${col},.42)`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
function shine(c, x, y, r, a = 1, col) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(a); const g = glow(col); c.drawImage(g.c, x - r, y - r, r * 2, r * 2); c.restore(); }

/* --- letters --- */
let ruler = null; const wide = (s, px) => { ruler = ruler || newCanvas(8, 8).getContext('2d'); ruler.font = `900 100px ${FONT}`; return ruler.measureText(s).width * px / 100; };
/* big: white with a dark edge; gold; ink: dark, on paper; soft: small words on the landscape */
function word(s, px, how = 'big') {
  s = String(s); px = Math.round(px); const w = wide(s, px) + px * .5;
  return made(`w|${s}|${px}|${how}`, w, px * 1.5, c => {
    c.font = `900 ${px}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; const x = w / 2, y = px * 1.1;
    if (how === 'ink') { c.fillStyle = INK; c.fillText(s, x, y); return; } if (how === 'pale') { c.fillStyle = '#fff'; c.fillText(s, x, y); return; }
    const e = how === 'soft' ? .2 : .17; c.strokeStyle = 'rgba(28,18,82,.55)'; c.lineWidth = px * e; c.strokeText(s, x, y + px * .06); c.strokeStyle = '#2b1f6b'; c.strokeText(s, x, y);
    if (how === 'gold') { const g = c.createLinearGradient(0, y - px * .75, 0, y); g.addColorStop(0, '#fff3b0'); g.addColorStop(1, '#ffb938'); c.fillStyle = g; } else c.fillStyle = '#fff'; c.fillText(s, x, y);
  });
}
const say = (c, s, x, y, px, how, k = 1, rot = 0) => put(c, word(s, px, how), x, y, k, rot);   // x, y = the middle of the letters

/* --- buttons: one family. Cream discs with a dark sign --- */
function disc(c, x, y, r, sign, o = {}) {
  const on = pressed === o.id && o.id ? 1 : 0, s = made(`b|${r}|${sign}|${o.dark ? 1 : 0}`, r * 2.3, r * 2.4, g => {
    g.translate(r * 1.15, r * 1.12); if (!o.dark) { g.fillStyle = 'rgba(20,12,66,.5)'; g.beginPath(); g.arc(0, r * .1, r, 0, TAU); g.fill(); } const f = g.createLinearGradient(0, -r, 0, r); f.addColorStop(0, '#fffdf2'); f.addColorStop(1, '#ffe6b0'); g.fillStyle = o.dark ? 'rgba(62,48,140,.9)' : f; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); if (o.dark) { g.strokeStyle = 'rgba(255,244,207,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r - 1, 0, TAU); g.stroke(); }
    g.strokeStyle = g.fillStyle = o.dark ? '#fff6da' : INK; g.lineCap = g.lineJoin = 'round'; g.lineWidth = r * .17; const u = r / 10, ln = (...p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0] * u, q[1] * u) : g.moveTo(q[0] * u, q[1] * u)); g.stroke(); };
    if (sign === 'x') { ln([-3.4, -3.4], [3.4, 3.4]); ln([3.4, -3.4], [-3.4, 3.4]); }
    else if (sign === 'next') { ln([-4.6, 0], [4.4, 0]); ln([.4, -4.2], [4.6, 0], [.4, 4.2]); }
    else if (sign === 'on' || sign === 'off') { g.beginPath(); g.moveTo(-5.4 * u, -1.9 * u); g.lineTo(-3 * u, -1.9 * u); g.lineTo(.2 * u, -4.8 * u); g.lineTo(.2 * u, 4.8 * u); g.lineTo(-3 * u, 1.9 * u); g.lineTo(-5.4 * u, 1.9 * u); g.closePath(); g.fill(); g.lineWidth = r * .13; if (sign === 'on') { for (const q of [3, 5.6]) { g.beginPath(); g.arc(.6 * u, 0, q * u, -.8, .8); g.stroke(); } } else { ln([2.8, -1.8], [6.2, 1.8]); ln([6.2, -1.8], [2.8, 1.8]); } }
  }); put(c, s, x, y + r * .08, on ? .92 : 1);
}
const panel = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fill(); };

/* --- sparks --- */
const COLS = ['#ffd75e', '#ff8fb8', '#8ff0c8', '#8fc8ff', '#c9a6ff'];
const bit = (k, col) => made(`f|${k}|${col}`, 24, 24, c => {
  c.translate(12, 12); c.fillStyle = col; c.beginPath();
  if (k === 'star') { for (let i = 0; i < 10; i++) { const r = i % 2 ? 4.6 : 10.5, a = i * Math.PI / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.lineJoin = 'round'; c.lineWidth = 2; c.strokeStyle = col; c.stroke(); }
  else if (k === 'heart') { c.moveTo(0, 9); c.bezierCurveTo(-14, -1, -8, -12, 0, -5); c.bezierCurveTo(8, -12, 14, -1, 0, 9); }
  else if (k === 'smoke') { const g = c.createRadialGradient(0, 0, 0, 0, 0, 11); g.addColorStop(0, 'rgba(190,185,225,.75)'); g.addColorStop(1, 'rgba(190,185,225,0)'); c.fillStyle = g; c.arc(0, 0, 11, 0, TAU); }
  else if (k === 'drop') { c.arc(0, 0, 8, 0, TAU); c.globalAlpha = .35; c.fill(); c.globalAlpha = 1; c.lineWidth = 1.6; c.strokeStyle = col; c.stroke(); c.beginPath(); c.arc(-3, -3, 1.8, 0, TAU); c.fillStyle = '#fff'; }
  else if (k === 'petal') c.ellipse(0, 0, 9, 5, .5, 0, TAU);
  else if (k === 'dot') { const g = c.createRadialGradient(0, 0, 0, 0, 0, 11); g.addColorStop(0, '#fff'); g.addColorStop(.3, col); g.addColorStop(1, 'rgba(255,220,130,0)'); c.fillStyle = g; c.arc(0, 0, 11, 0, TAU); }
  else c.rect(-6, -4, 12, 8);
  c.fill();
}, k === 'star' || k === 'heart' ? 2.5 : 1);
const Fx = {
  a: [], keep: [], add(o) { if (this.a.length < 190) this.a.push({ vx: 0, vy: 0, g: 0, r: 0, vr: 0, s: 1, t: 0, d: 1, ...o }); },
  burst(x, y, n = 16, o = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = (60 + Math.random() * 190) * (o.v || 1); this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, g: o.g ?? 190, r: a, vr: (Math.random() - .5) * 7, s: (.4 + Math.random() * .6) * (o.s || 1), d: .7 + Math.random() * .7, b: bit(o.k || 'star', o.col || pick(COLS)) }); } },
  smoke(x, y) { for (let i = 0; i < 6; i++) this.add({ x: x + (Math.random() - .5) * 26, y, vy: -30 - Math.random() * 30, vx: (Math.random() - .5) * 18, s: .9 + Math.random(), d: .9, b: bit('smoke', '#ccc') }); },
  rain(n = 46, k) { for (let i = 0; i < n; i++) this.add({ x: Math.random() * W, y: -20 - Math.random() * H * .5, vy: 90 + Math.random() * 130, vx: (Math.random() - .5) * 40, vr: (Math.random() - .5) * 6, r: Math.random() * 6, s: .5 + Math.random() * .6, d: 4.5, rain: 1, b: bit(k || pick(['star', 'conf', 'heart', 'conf']), pick(COLS)) }); },
  /* what falls or bursts goes behind faces and words: keep holds [x, y, half width, half height] of this frame */
  draw(c, dt) {
    const F = scr === Play && Play.phase === 'friend' && !Play.out ? Play.F : null, K = this.keep; this.keep = []; if (F) K.push([W / 2, F.y, F.z * .44, F.z * .46], [W / 2, F.ty, F.np * 3, F.np * .6], [F.nx, F.ny, F.np * 3, F.np * .6]); const all = F && T - F.t < 2.4;
    this.a = this.a.filter(p => (p.t += dt) < p.d); for (const p of this.a) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; let a = clamp((1 - p.t / p.d) * 2.5); if (p.rain || all) for (const [x, y, rx, ry] of K) a *= clamp((Math.hypot((p.x - x) / rx, (p.y - y) / ry) - .85) * 4); if (a <= .01) continue; c.globalAlpha = a; put(c, p.b, p.x, p.y, p.s, p.r); } c.globalAlpha = 1;
  },
};
/* what drifts in the air of each landscape */
const Air = {
  a: [], kind: '', set(kind) { this.kind = kind; this.a = Array.from({ length: Math.round(clamp(W * H / 26000, 12, 26)) }, () => ({ x: Math.random(), y: Math.random(), p: Math.random() * TAU, v: .5 + Math.random(), s: .35 + Math.random() * .65 })); },
  draw(c, dt) {
    const K = this.kind, up = K === 'bubbles' ? -1 : 1, fall = { snow: 26, petals: 22, bubbles: 30, sparks: 5 }[K] || 0, b = K === 'snow' ? bit('dot', '#eaf4ff') : K === 'bubbles' ? bit('drop', '#c9f2ff') : K === 'petals' ? null : K === 'sparks' ? bit('star', '#c9f0ff') : K === 'stars' ? bit('star', '#fff1b8') : bit('dot', '#ffdf7a');
    for (const p of this.a) {
      p.y += up * fall * p.v * dt / H; if (p.y > 1.05) { p.y = -.05; p.x = Math.random(); } if (p.y < -.05) { p.y = 1.05; p.x = Math.random(); } const wander = fall ? 14 : 34, tw = .5 + .5 * Math.sin(T * (1.1 + p.v) + p.p * 3);
      c.globalAlpha = fall && K !== 'sparks' ? .75 : tw * .85; put(c, b || bit('petal', p.v > 1 ? '#ffc4dc' : '#fff0f6'), p.x * W + Math.sin(T * .5 * p.v + p.p) * wander, p.y * H + (fall ? 0 : Math.cos(T * .4 * p.v + p.p) * wander), p.s * (K === 'stars' || K === 'sparks' ? .45 : .8), K === 'petals' ? T * p.v + p.p : 0);
    } c.globalAlpha = 1;
  },
};

/* --- the landscape --- */
const PLAIN = { id: '', name: '', air: 'fireflies', night: '#2b2a72', glow: '#ffd27a', paint(c, w, h, R) {                      // only if every real one is missing
  const g = c.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#4b57c8'); g.addColorStop(1, '#f7a6c6'); c.fillStyle = g; c.fillRect(0, 0, w, h); const a = R() * 6;
  [['#7f86dc', 470], ['#5a9fb8', 560], ['#4aa58a', 650], ['#2f6b6a', 790]].forEach(([f, y], n) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w + 20; x += 20) c.lineTo(x, y + Math.sin(x / 150 + n * 2 + a) * 24); c.lineTo(w, h); c.fill(); });
  return { posts: Array.from({ length: 8 }, (_, i) => [w * (.09 + .82 * i / 7), i % 2 ? 610 : 715, i % 2 ? .8 : 1]), moon: [w * .85, 130, 50], secrets: [] }; } };
function moonAge(d = Date.now()) { const a = (d / 86400000 - 10962.76) % 29.530588; return a < 0 ? a + 29.530588 : a; }              // days since the new moon
/* where the 1000 units of a landscape lie on this screen: a tall screen gets more sky above, a low one more ground below */
const view = () => { const k0 = Math.min(H / 1000, W / 590), low = H < 460 && W / 590 > 1.1 * k0, k = low ? 1.07 * k0 : k0, oy = low ? -.12 * H : H - 1000 * k; return { k, oy, w: W / k, top: Math.max(0, oy / k), made: `${W} ${H} ${DPR}` }; };
const good = r => r && Array.isArray(r.posts) && r.posts.length >= 8 && r.posts.every(p => p[0] >= 0 && p[1] > 0);
const sheet = v => { const c = newCanvas(Math.round(W * DPR), Math.round(H * DPR)), x = c.getContext('2d'); x.setTransform(DPR * v.k, 0, 0, DPR * v.k, 0, v.oy * DPR); return [c, x]; };
/* the added sky or ground: one calm colour taken from the edge of the painting, which melts into it */
function extend(c, v) {
  if (Math.abs(v.oy) < .5) return; const x = c.getContext('2d'), sky = v.oy > 0, y0 = (sky ? v.oy : H + v.oy) * DPR, soft = (sky ? 60 : 95) * v.k * DPR, end = sky ? 0 : c.height, e = newCanvas(16, 1), ex = e.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0);
  let col = '#2b2a72'; try { ex.drawImage(c, c.width * .25, y0 + (sky ? 4 * v.k * DPR + 1 : -8 * v.k * DPR - 3), c.width * .5, 2, 0, 0, 16, 1); const d = ex.getImageData(0, 0, 16, 1).data, s = [0, 0, 0]; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n++; for (const j of [0, 1, 2]) s[j] += d[i + j]; } if (n) col = hex(s.map(q => q / n)); } catch (z) { /* the common night colour */ } free(e);
  x.globalCompositeOperation = 'destination-out'; let g = x.createLinearGradient(0, y0, 0, y0 + (sky ? soft : -soft)); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; const a = y0 + (sky ? soft : -soft); x.fillRect(0, Math.min(a, end), c.width, Math.abs(a - end));
  x.globalCompositeOperation = 'destination-over'; g = x.createLinearGradient(0, y0, 0, end); g.addColorStop(0, col); g.addColorStop(1, mix(col, '#0a0630', sky ? .25 : .45)); x.fillStyle = g; x.fillRect(0, Math.min(a, end), c.width, Math.abs(a - end)); x.globalCompositeOperation = 'source-over';
}
/* The next landscape, painted a little in every frame while she looks at something else. */
const PROPS = { globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', lineDashOffset: 0, miterLimit: 10 };
function recorder(real) {
  const ops = [], st = [], o = { ops, save() { st.push({ ...s }); ops.push('save', []); }, restore() { if (st.length) s = st.pop(); ops.push('restore', []); } }; let s = { ...PROPS };
  for (const n of ['createLinearGradient', 'createRadialGradient', 'createPattern']) o[n] = (...a) => real[n](...a);
  for (const n of ['translate', 'scale', 'rotate', 'transform', 'beginPath', 'closePath', 'moveTo', 'lineTo', 'bezierCurveTo', 'quadraticCurveTo', 'arc', 'arcTo', 'ellipse', 'rect', 'clip', 'fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'setLineDash', 'drawImage']) o[n] = (...a) => { ops.push(n, a); };
  for (const p in PROPS) Object.defineProperty(o, p, { get: () => s[p], set(v) { s[p] = v; ops.push(p, v); } }); return o;
}
const Ahead = {
  j: null,
  start() {
    if (this.j) return; const here = scr && scr.st && scr.st.o.id, o = nextWorld(1, here), v = view(), seed = Math.floor(Math.random() * 2e9); if (!o || o.id === here) { this.j = { bad: 1 }; return; }
    try { const [c, x] = sheet(v), rec = recorder(x), r = o.paint(rec, v.w, 1000, seeded(seed), v.top); if (!good(r)) throw new Error('no posts'); this.j = { o, seed, c, x, r, v, z: o.z, ops: rec.ops, i: 0 }; } catch (e) { console.warn('not ahead', o.id, e.message); this.j = { bad: 1 }; }
  },
  step(n = 40) {
    const j = this.j; if (!j || j.bad || j.done) return; const { x, ops } = j;
    for (; j.i < ops.length; j.i += 2) { const f = ops[j.i], a = ops[j.i + 1]; if (typeof x[f] === 'function') { x[f](...a); if ((f === 'fill' || f === 'stroke' || f === 'fillRect') && --n <= 0) { j.i += 2; break; } } else x[f] = a; }
    if (j.i >= ops.length) { extend(j.c, j.v); j.ops = null; j.done = 1; }
  },
  /* the prepared landscape, or a new one at once */
  take() {
    const j = this.j, full = j?.o && friends(j.o.id).every(p => Store.d.f[p.id]);
    if (j && !j.bad && !(full && friends().some(p => !Store.d.f[p.id])) && j.v.made === view().made) { try { this.step(1e9); this.j = null; seenWorld(j.o.id); return new Stage(j.o, j.seed, j); } catch (e) { console.error(e); this.j = j; } }
    this.drop(); return new Stage(nextWorld(), Math.floor(Math.random() * 2e9));
  },
  drop() { if (this.j) free(this.j.c); this.j = null; },
};
class Stage {
  constructor(world, seed, pre) { this.o = world || PLAIN; this.seed = seed; this.light = []; this.all = 0; this.t0 = T; this.star = null; this.nextStar = T + 7 + Math.random() * 14; this.own = []; this.moonTap = 0; this.moonN = 0; this.act = null; this.size(pre); Air.set(this.o.air); }
  size(pre) {
    const v = view(); this.k = v.k; this.oy = v.oy; this.w = v.w; this.made = v.made; free(this.lit, this.base, this.dk); this.act = null;
    const paint = o => { const [c, x] = sheet(v); x.save(); let r; try { r = o.paint(x, v.w, 1000, seeded(this.seed), v.top); x.restore(); if (!good(r)) throw new Error('no posts'); } catch (e) { free(c); throw e; } extend(c, v); return [c, r, o.z]; };
    let c, r, z; if (pre) ({ c, r, z } = pre); else try { [c, r, z] = paint(this.o); } catch (e) { console.error(this.o.id, e); this.o = PLAIN; [c, r] = paint(PLAIN); }
    this.z = z; this.lit = c; this.r = r; this.posts = r.posts.slice(0, 8).map(p => ({ x: p[0] * this.k, y: this.oy + p[1] * this.k, s: p[2] * this.k })); this.secrets = (r.secrets || []).map(s => ({ ...s, px: s.x * this.k, py: this.oy + s.y * this.k, pk: s.k * this.k }));
    this.pals = (Array.isArray(r.pals) ? r.pals : []).filter(p => p && p[0] >= 0).map(p => ({ x: p[0] * this.k, y: this.oy + p[1] * this.k, s: (p[2] || 1) * this.k }));   // where friends can stand
    this.base = newCanvas(c.width, c.height); this.dk = newCanvas(Math.max(32, Math.round(W / 6)), Math.max(32, Math.round(H / 6))); this.dirty = 1;
    const mr = clamp(Math.min(W, H) * .062, 22, 46); this.moon = r.moon ? { x: W - mr - Math.max(16, W * .025), y: mr * 1.75 + Math.max(8, H * .008), r: mr } : null;
  }
  place(i) { const p = this.posts[i]; return { x: p.x + 40 * p.s, y: p.y - 96 * p.s, s: p.s }; }                                        // where lantern i hangs
  bake() {
    const x = this.dk.getContext('2d'), sp = this.light.map((a, i) => { const p = this.place(i); return [p.x, p.y, 340 * p.s + 60 * this.k, a]; }).filter(s => s[3] > 0); darkness(x, this.dk.width, this.dk.height, W, H, this.o.night || '#2b2a72', sp, this.all);
    const b = this.base.getContext('2d'); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, this.base.width, this.base.height); b.drawImage(this.lit, 0, 0); b.globalCompositeOperation = 'multiply'; b.imageSmoothingEnabled = true; b.drawImage(this.dk, 0, 0, this.base.width, this.base.height); this.dirty = 0;
  }
  draw(c, dt) {
    if (this.dirty) this.bake(); c.drawImage(this.base, 0, 0, W, H); const lit = Math.max(this.all, this.light.reduce((a, b) => a + b, 0) / 9);
    if (this.z !== undefined) this.o.z = this.z;                                                  // the book or the next landscape may have painted this one elsewhere
    if (this.o.live && !this.still) { c.save(); c.translate(0, this.oy); c.scale(this.k, this.k); c.globalAlpha = .45 + .55 * lit; try { this.o.live(c, this.w, 1000, T); } catch (e) { console.error(e); this.still = 1; } c.restore(); }
    for (const s of this.secrets) {
      if (s.bad) continue;
      c.save(); c.translate(s.px,s.py); c.scale(s.pk,s.pk);
      try {
        const q = (T - s.started)*1000/(s.ms || 2600);
        if (q<1) s.act(c,q);
        else {
          if (this.act?.s===s) this.act=null;
          s.idle(c,T);
        }
      } catch(e) { console.error(e); s.bad=true; }
      c.restore();
      if (!Store.d.s[s.id] && scr===Play && !Help.h && Play.phase==='ask') {
        const phase=(T-this.t0-(s.id.endsWith('1')?3:5.5))%11;
        if (phase>0 && phase<1.55) {
          const a=Math.sin(phase/1.55*Math.PI);
          shine(c,s.px,s.py,Math.max(35,105*s.pk),a*.36);
          put(c,bit('star','#ffdd7e'),s.px,s.py-40*s.pk,a*.85,phase*1.8);
        }
      }
      // A second discovery may arrive before the first animation ends.
      const age=T-s.started;
      if (age>=0 && age<1.6) {
        const x=clamp(s.px,18,W-18), y=Math.max(24,s.py-65*s.pk-18-age*8);
        put(c,bit('star','#ffda5c'),x,y,1.12*back(age*5)*clamp(3.2-age*2),-.12);
      }
    }
    if (this.moon) { this.drawMoon(c); this.sky(c, dt); }
    this.own.forEach((s, i) => { if (i) { const q = this.own[i - 1]; c.strokeStyle = `rgba(255,240,190,${s.done ? .9 : .4})`; c.lineWidth = 1.6; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(s.x, s.y); c.stroke(); } }); this.own.forEach(s => { shine(c, s.x, s.y, 20, .7 + .3 * Math.sin(T * 3 + s.x)); put(c, bit('star', '#fff1b8'), s.x, s.y, .75 * back((T - s.t) * 3)); }); if (this.own.length && (this.own[0].done || Home.follow!=='suziria') && T - this.own[this.own.length - 1].t > 9) this.own = [];
  }
  poles(c, empty=1) { const a=c.globalAlpha; this.posts.forEach((p, i) => { c.globalAlpha=a*(this.light[i]?1:empty); const s = made('pole|' + Math.round(p.s * 100), 170 * p.s, 200 * p.s, g => { g.translate(85 * p.s, 180 * p.s); g.scale(p.s, p.s); pole(g); }); c.drawImage(s.c, p.x - 85 * p.s, p.y - 180 * p.s, s.w, s.h); }); c.globalAlpha=a; }
  drawMoon(c) {
    const { x, y, r } = this.moon, day = moonAge() / 29.530588, up = day < .5, f = (1 - Math.cos(day * TAU)) / 2, awake = T - this.moonTap < 3, nap = this.moonN >= 5; shine(c, x, y, r * 2.7, .5, '255,240,200');
    const m = made(`moon|${Math.round(r)}`, r * 2.2, r * 2.2, g => {
      g.translate(r * 1.1, r * 1.1); const q = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); q.addColorStop(0, '#fffbe6'); q.addColorStop(1, '#ffe2a0'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(214,160,90,.26)'; for (const [a, b, d] of [[.55, -.4, .17], [-.62, .36, .13], [.3, .66, .12], [-.12, -.74, .1], [.72, .22, .08]]) { g.beginPath(); g.arc(a * r, b * r, d * r, 0, TAU); g.fill(); }
      g.beginPath(); const side = up ? -1 : 1; g.arc(0, 0, r * 1.02, -Math.PI / 2, Math.PI / 2, side < 0); const k = Math.cos(day * TAU); g.ellipse(0, 0, Math.abs(k) * r * 1.02, r * 1.02, 0, Math.PI / 2, -Math.PI / 2, (k > 0) === (side < 0)); g.closePath(); g.fillStyle = `rgba(58,48,128,${.62 - .2 * f})`; g.fill();   // the part the sun does not reach tonight
    });
    if (this.moonN && !nap && !Store.d.s.misyats) progressStars(c,x,y+r+11,this.moonN,12);
    const rock = awake ? Math.sin(T * 9) * .1 * (1 - (T - this.moonTap) / 3) : Math.sin(T * .6) * .03; put(c, m, x, y, 1, rock);
    c.save(); c.translate(x, y); c.rotate(rock); c.scale(r, r); c.strokeStyle = '#7a4a4a'; c.fillStyle = '#7a4a4a'; c.lineCap = 'round'; c.lineWidth = .075;
    if (awake && !nap) { for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .3, -.08, .09, .13, 0, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, .2, .24, .25, Math.PI - .25); c.stroke(); } else { for (const s of [-1, 1]) { c.beginPath(); c.arc(s * .3, -.12, .13, .3, Math.PI - .3); c.stroke(); } c.beginPath(); c.arc(0, .2, .13, .35, Math.PI - .35); c.stroke(); } c.fillStyle = 'rgba(255,130,120,.4)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .52, .16, .14, .09, 0, 0, TAU); c.fill(); }
    c.restore(); if (nap) { cap(c, x - r * .08, y - r * .62, r * 1.25, -.18 + rock); const q = T % 2.4 / 2.4; c.globalAlpha = Math.sin(q * Math.PI); say(c, 'з', x - r * (1 + q * .6), y + r * (.4 - q * .9), r * (.5 + q * .4), 'pale'); c.globalAlpha = 1; }
  }
  sky(c, dt) {
    if (!this.star && T > this.nextStar) this.star = { x: W*.22, y: H*.105, t: T, d: this.chasing ? 4.6 : 2.8 }; const s = this.star; if (!s) return; const q = (T - s.t) / s.d; if (q >= 1) { this.star = null; this.nextStar = T + (this.chasing ? .8 : 16 + Math.random() * 26); return; }
    s.px = s.x + q * W * .42; s.py = s.y + q * H * .17; c.save(); const a = Math.sin(q * Math.PI), g = c.createLinearGradient(s.px, s.py, s.px - W * .16, s.py - H * .065); g.addColorStop(0, `rgba(255,246,205,${a})`); g.addColorStop(1, 'rgba(255,246,205,0)'); c.strokeStyle = g; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(s.px, s.py); c.lineTo(s.px - W * .16, s.py - H * .065); c.stroke(); c.globalAlpha = a; shine(c, s.px, s.py, 26, a); put(c, bit('star', '#fff3c0'), s.px, s.py, this.chasing ? 1.7 : 1.25, T * 2); c.restore();
  }
  /* a finger on the landscape; true if something answered */
  touch(x, y) {
    const s0 = this.star; if (s0 && Math.hypot(x - s0.px, y - s0.py) < 62) { this.star = null; this.nextStar = T + 25; Fx.burst(x, y, 22); Fx.rain(40, 'star'); Snd.magic(); found('zirka'); return true; }
    const m = this.moon; if (m && Math.hypot(x - m.x, y - m.y) < m.r + 14) { this.moonTap = T; this.moonN++; if (this.moonN === 5) { Snd.yawn(); found('misyats'); } else Snd.kal(this.moonN + 2); return true; }
    const target = this.spot(x,y);
    if (target) {
      if (T-target.started<.32) return true;
      target.started=T; this.act={s:target,t:T};
      Snd.magic(); Fx.burst(x,y,7,{v:.6}); found(target.id);
      return true;
    }
    return false;
  }
  spot(x,y) {
    let best, radius = Infinity;
    for (const s of this.secrets) {
      const d = Math.hypot(x-s.px,y-s.py);
      if (!s.bad && d<Math.max(36,85*s.pk) && d<radius) { best=s; radius=d; }
    }
    return best;
  }
  /* a star of her own in the empty sky; five of them make a constellation */
  dot(x, y) { if (this.own.length && this.own[0].done) this.own = []; this.own.push({ x, y, t: T }); Snd.kal(this.own.length * 2); Fx.burst(x, y, 5, { v: .4, g: 60, s: .7 }); if (this.own.length === 5) { this.own.forEach(s => { s.done = 1; Fx.burst(s.x, s.y, 5, { v: .5, g: 40 }); }); Snd.magic(); found('suziria'); } }
  free() { free(this.lit, this.base, this.dk); }
}
/* a night cap: x, y = the middle of its brim */
function cap(c, x, y, w, rot = 0) {
  const w0 = w; w = qz(w); const s = made('cap|' + w, w * 1.8, w * 1.5, g => { g.scale(w / 100, w / 100); g.translate(72, 118); g.lineJoin = g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = '#4b2a86'; const f = g.createLinearGradient(0, -90, 0, 0); f.addColorStop(0, '#8f6cf0'); f.addColorStop(1, '#6b46d6'); g.fillStyle = f; const go = () => { g.beginPath(); g.moveTo(-44, -4); g.bezierCurveTo(-42, -60, -10, -96, 34, -82); g.bezierCurveTo(66, -72, 82, -44, 80, -16); g.bezierCurveTo(68, -40, 52, -50, 40, -46); g.bezierCurveTo(46, -30, 46, -16, 44, -4); g.closePath(); }; go(); g.fill(); g.save(); go(); g.clip(); g.fillStyle = '#ffd75e'; for (const [a, b] of [[-22, -34], [8, -62], [16, -26], [44, -62]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 7, t = i * Math.PI / 5 - 1.57; g.lineTo(a + Math.cos(t) * r, b + Math.sin(t) * r); } g.closePath(); g.fill(); } g.restore(); go(); g.stroke();
    g.fillStyle = '#fff6e6'; g.beginPath(); g.arc(80, -8, 12, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-44, -13); g.quadraticCurveTo(0, -1, 44, -13); g.quadraticCurveTo(58, 0, 44, 11); g.quadraticCurveTo(0, 22, -44, 11); g.quadraticCurveTo(-58, 0, -44, -13); g.closePath(); g.fill(); g.stroke(); });
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(w0 / w, w0 / w); c.drawImage(s.c, -w * .72, -w * 1.18, s.w, s.h); c.restore();
}

/* --- Блимчик --- */
const Hero = {
  happy: -9, tick: 0, tickT: -9, sneeze: -9, hue: 0, blinkAt: 2, look: [0, 0], TINT: ['255,214,110', '150,240,190', '255,160,205', '150,205,255', '205,170,255'],
  cheer(d = 1.3) { this.happy = T + d; },
  draw(c, x, y, z, o = {}) {
    const p = PICS.hero, up = T < this.happy, hp = up && PICS.hero_happy, id = hp ? 'hero_happy' : 'hero', bob = Math.sin(T * 2.1) * z * .03, hop = up ? -Math.abs(Math.sin((this.happy - T) * 7)) * z * .1 : 0, tk = T - this.tickT, sq = tk < .5 ? Math.sin(tk * 26) * .09 * (1 - tk * 2) : 0; let sn = T - this.sneeze; sn = sn < .6 ? (sn < .34 ? sn * .5 : -(.6 - sn) * .7) : 0;
    const late = night() && !o.bare; if (late) { z *= .9; y += z * .07; } y += bob + hop; Fx.keep.push([x, y - z * .04, z * .4, z * .42]); shine(c, x, y + z * .1, z * .92, (.5 + .12 * Math.sin(T * 2.6)) * (o.dim || 1), this.TINT[this.hue]);
    if (!p) { c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(x, y, z * .3, 0, TAU); c.fill(); c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * z * .1, y - z * .03, z * .04, 0, TAU); c.fill(); } return; }
    c.save(); c.translate(x, y); c.rotate(Math.sin(T * 1.3) * .035 + sn * .5 + (o.rot || 0)); c.scale(1 + sq + sn * .3, 1 - sq + sn * .2); const fl = Math.abs(Math.sin(T * (up || o.fast ? 17 : 8)));
    for (const [w, px] of [['hero_wl', 400], ['hero_wr', 600]]) if (PICS[w]) { const s = pic(w, qz(z)), k = .55 + .45 * fl; c.save(); c.translate((px - 500) / 1000 * z, z * .02); c.scale(k, .92 + .08 * fl); c.globalAlpha = .94; c.drawImage(s.c, -px / 1000 * z, -z * .52, z, z); c.restore(); }
    c.drawImage(pic(id, qz(z)).c, -z / 2, -z / 2, z, z); if (T > this.blinkAt + .16) this.blinkAt = T + 1.6 + Math.random() * 3.4; const bl = T > this.blinkAt ? 1 : 0, l = this.look, tx = o.look ? clamp((o.look[0] - x) / 200, -1, 1) : 0, ty = o.look ? clamp((o.look[1] - y) / 160, -1, 1) : 0; const f = 1 - Math.pow(.0018, DT); l[0] += (tx - l[0]) * f; l[1] += (ty - l[1]) * f;
    c.save(); c.translate(-z / 2, -z / 2); c.scale(z / 1000, z / 1000); drawEyes(c, PICS[id].eyes ? PICS[id] : p, { x: l[0], y: l[1], blink: tk < .7 || sn ? 1 : bl }); c.restore();
    const e = p.eyes || []; if (late && e.length > 1) { const ex = (e[0].x + e[1].x) / 2, ey = Math.min(e[0].y, e[1].y), er = Math.max(e[0].r, e[1].r); cap(c, (ex + (p.cap ? p.cap[0] : 0) - 500) / 1000 * z, (ey - er * (p.cap ? p.cap[1] : 2.75) - 500) / 1000 * z, z * .29, -.06); } c.restore();
  },
  tickle(x, y) { if (T - this.tickT > 8) this.tick = 0; this.tickT = T; this.tick++; if (this.tick % 5 === 0) { this.sneeze = T; Snd.sneeze(); setTimeout(() => { Fx.burst(x, y, 26, { v: 1.3 }); this.hue = (this.hue + 1) % 5; }, 340); found('loskit'); } else { Snd.giggle(1 + this.tick * .05); Fx.burst(x, y, 5, { k: 'heart', col: '#ff9ac0', v: .6, g: 40 }); } },
};
const night = () => { const h = new Date().getHours(); return h >= 20 || h < 6; }, feast = () => { const d = new Date(), m = d.getMonth(), a = d.getDate(); return (m === 11 && a > 18) || (m === 0 && a < 9); };

/* --- secrets: found ones are shown in the book --- */
const SECRETS = [['loskit', 'лоскіт'], ['misyats', 'сонний місяць'], ['zirka', 'зірка впала'], ['suziria', 'сузір’я'], ['melodiia', 'мелодія'], ['chainyk', 'летючий чайник']];
function progressStars(c,x,y,n,gap) {
  panel(c,x-2.7*gap,y-.62*gap,5.4*gap,1.24*gap,.62*gap,'rgba(32,17,84,.84)');
  for(let i=0;i<5;i++) put(c, bit('star',i<n?'#ffe575':'#9482c6'),x+(i-2)*gap,y,gap/23);
}
function secretScore() { return secretIds.reduce((n,id) => n+Number(!!Store.d.s[id]),0)+'/'+secretIds.length; }
function allSecrets() { return secretIds.every(id=>Store.d.s[id]); }
const Note = { t: -9, s: '' };
function found(id) { if (Store.secret(id)) { Note.add = T-Note.t < 1.6 ? Note.add+1 : 1; Note.t=T; Note.s = '+'+Note.add+'   ' + secretScore(); Note.id=id;
    if (allSecrets()) { Book.finale=friends().every(p=>Store.d.f[p.id]); Fx.rain(60,'star'); Snd.win(); } setTimeout(() => Snd.friend(), 500); } }
function drawNote(c) { if(scr===Play && Help.h && Note.id?.startsWith('dg_')) return; if(scr === Book || (scr === Hunt && Hunt.won)) return; const q = (T - Note.t) / 2.2; if (q < 0 || q > 1) return; const a = q < .12 ? back(q / .12) : q > .85 ? (1 - q) / .15 : 1, r = scr.noteR || clamp(H * .045, 17, 28), px = Math.min(r, 28), ww = wide(Note.s, px) + px * 1.6, w = Math.max(ww + px * 1.5, scr === Home && Home.book ? Home.book.w : 0), x = W / 2, y = scr.noteY ? scr.noteY(r) : Math.max(px * 1.3, H * .045); c.save(); c.globalAlpha = clamp(a); c.translate(x, y); c.scale(a, a); panel(c, -w / 2, -r, w, r * 2, r, '#fff4cf'); put(c, bit('star', '#ffb938'), -ww / 2 + px * .5, 0, px / 15, T * 2); say(c, Note.s, px * .8, 0, px, 'ink'); c.restore(); }
