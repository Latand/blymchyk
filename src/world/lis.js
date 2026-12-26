{
const T = Math.PI * 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)), al = (q, a) => `rgba(${rgb(q)},${a})`;
const vg = (c, y0, y1, ...s) => { const g = c.createLinearGradient(0, y0, 0, y1); s.forEach((v, i) => Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(i / (s.length - 1), v)); return g; };
const hg = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
const rad = (c, x, y, r0, r, ...s) => { const g = c.createRadialGradient(x, y, r0, x, y, r); s.forEach((v, i) => Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(i / (s.length - 1), v)); return g; };
const put = (c, d, f) => { trail(c, [].concat(d)); c.fillStyle = f; c.fill(); };
const line = (c, d, col, w) => { trail(c, [].concat(d)); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const glow = (c, x, y, r, col, a, k = 1) => { c.save(); c.translate(x, y); c.scale(1, k); c.fillStyle = rad(c, 0, 0, 0, r, al(col, a), al(col, a * .45), al(col, a * .13), al(col, 0)); c.fillRect(-r, -r, r * 2, r * 2); c.restore(); };
const obj = (c, d, f, f2, w = 4, ln) => { d = [].concat(d); volume(c, d, f, f2); if (w) outline(c, d, ln || darker(f2 || f, .56), w); };
const inside = (c, d, fn) => { c.save(); trail(c, [].concat(d)); c.clip(); fn(); c.restore(); };
/* a leaf-shaped dab of the brush, added to the current path */
const dab = (c, x, y, l, b, a) => { const X = Math.cos(a), Y = Math.sin(a), mx = x + X * l * .45, my = y + Y * l * .45; c.moveTo(x, y); c.quadraticCurveTo(mx + Y * b, my - X * b, x + X * l, y + Y * l); c.quadraticCurveTo(mx - Y * b, my + X * b, x, y); };
const dot = (c, x, y, r, k = 1) => { c.moveTo(x + r, y); c.ellipse(x, y, r, r * k, 0, 0, T); };
/* a ribbon of changing width along a smooth line: points [x, y, half width] */
const limb = (pts, sx = 1, sy = 1) => {
  const q = [], n = pts.length, a = [], b = []; for (let i = 0; i < n - 1; i++) { const p = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n - 1, i + 2)]], m = Math.max(3, Math.ceil(Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) / 9)); for (let j = 0; j < m + (i === n - 2 ? 1 : 0); j++) { const t = j / m; q.push([0, 1, 2].map(k => .5 * (2 * p[1][k] + (p[2][k] - p[0][k]) * t + (2 * p[0][k] - 5 * p[1][k] + 4 * p[2][k] - p[3][k]) * t * t + (3 * p[1][k] - p[0][k] - 3 * p[2][k] + p[3][k]) * t * t * t))); } }
  q.forEach((v, i) => { const u = q[Math.max(0, i - 1)], r = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(r[0] - u[0], r[1] - u[1]) || 1, nx = -(r[1] - u[1]) / l * v[2] * sx, ny = (r[0] - u[0]) / l * v[2] * sy; a.push([v[0] + nx, v[1] + ny]); b.unshift([v[0] - nx, v[1] - ny]); }); return { p: a.concat(b), z: true, mid: q };
};
/* a gentle random line, about -1..1 */
const wave = (R, l) => { const k = [1, 2.1, 3.7, 7.3].map((f, i) => [T * f / l * (.8 + .4 * R()), R() * T, [.62, .26, .14, .05][i]]); return x => k.reduce((s, v) => s + Math.sin(x * v[0] + v[1]) * v[2], 0); };
const hill = (w, f, bot = 1010, st = 9) => { const p = []; for (let x = -20; x <= w + 20; x += st) p.push([x, f(x)]); p.push([w + 20, bot], [-20, bot]); return { p, z: true }; };
/* eight places along a path: one long bend on a wide sheet, there and back on a narrow one */
const way = (w, R) => {
  const P = [], j = a => (R() - .5) * a, size = y => .72 + (y - 565) / 180 * .4; let mid;
  if (w < 1000) { const fl = R() < .5; [[.095, 734], [.27, 723], [.44, 735], [.61, 722], [.85, 588], [.635, 574], [.415, 584], [.2, 570]].forEach(([u, y]) => { const Y = y + j(10), s = size(Y), x = u * w + j(8); P.push([fl ? w - x - 75 * s + 20 : x, Y, s]); });
    const o = P.map(p => [p[0], p[1] + 15 * p[2], 17 * p[2]]), e = fl ? -1 : 1, X = u => fl ? w - u * w : u * w; mid = [[X(-.12), 768, 20], ...o.slice(0, 4), [X(.8), 716, 18], [X(.93), 672, 16], [X(1.02), 632, 14], [X(.97), 606, 13], ...o.slice(4), [X(.06), 566, 9], [X(-.1), 556, 8]]; return { P, mid, fl }; }
  const ph = R() * T, fr = .92 + R() * .3; for (let i = 0; i < 8; i++) { const y = 652 + 76 * Math.sin(ph + i * fr) + j(14), Y = cl(y, 568, 738); P.push([w * (.085 + .8 * i / 7) + j(w * .02), Y, size(Y)]); }
  const e = (i, x) => { const y = cl(652 + 76 * Math.sin(ph + i * fr), 568, 738); return [x, y + 15, 17 * size(y)]; }; mid = [e(-1.6, -w * .1), e(-.6, w * .01), ...P.map(p => [p[0], p[1] + 15 * p[2], 17 * p[2]]), e(7.8, w * .985), e(8.8, w * 1.1)]; return { P, mid, fl: R() < .5 };
};
const lampFar = (P, x, y) => Math.min(...P.map(p => Math.hypot(x - p[0] - 40 * p[2], y - p[1] + 90 * p[2])));      // to the nearest lantern
const footFar = (P, x, y) => Math.min(...P.map(p => Math.hypot(x - p[0], (y - p[1]) * 1.6)));
/* where a friend may stand: feet at x, y on sound ground, the body clear of lanterns, poles and secrets. o.ok(x, y, s) returns a merit, 0 where there is no ground */
const places = (P0, w, sec, o) => {
  const clear = (x, y, s) => { const l = x - 75 * s, r = x + 75 * s, t = y - 165 * s, out = (X, Y) => Math.hypot(Math.max(l - X, 0, X - r), Math.max(t - Y, 0, Y - y)); return l > 3 && r < w - 3 && P0.every(p => { const k = p[2]; return out(p[0] + 40 * k, p[1] - 95 * k) > 52 * k && !(p[0] + 9 > l && p[0] - 9 < r && p[1] + 3 > t && p[1] - 150 * k < y); }) && sec.every(q => out(q[0], q[1]) > q[2]); }, li = [];
  for (let s = o.max || 1.1; s > .79; s -= .05) for (let y = o.y0 || 604; y <= (o.y1 || 748); y += 6) for (let x = w * .085; x <= w * .915; x += w < 1000 ? 4 : 9) { if (!clear(x, y, s)) continue; const m = o.ok(x, y, s); if (m > 0) li.push([x, y, +s.toFixed(2), m + s]); }
  li.sort((a, b) => b[3] - a[3]); const a = li[0]; if (!a) return []; const b = li.filter(q => Math.abs(q[0] - a[0]) > 85 * (a[2] + q[2])).sort((p, q) => q[3] + 1.6 * Math.min(.55, Math.abs(q[0] - a[0]) / w) - p[3] - 1.6 * Math.min(.55, Math.abs(p[0] - a[0]) / w))[0]; return [a, b].filter(Boolean).map(q => q.slice(0, 3));
};
/* the same on open ground: near the path, in the right perspective, off(x, y) is the distance from the path, below -90 no ground */
const stand = (P, w, sec, off) => places(P, w, sec, { ok: (x, y, s) => { const d = off(x, y); return d < -90 ? 0 : 3 - Math.abs(s - .8 - (y - 604) / 144 * .3) * 6 - Math.min(1.4, Math.abs(d - 4) / 60) + (y - 604) / 400; } });
/* does a pole or its lantern cross this box? */
const crossed = (P, x0, y0, x1, y1) => P.some(p => { const s = p[2]; return p[0] + 72 * s > x0 && p[0] - 10 * s < x1 && p[1] - 150 * s < y1 && p[1] - (p[0] + 8 * s > x0 ? 0 : 58 * s) > y0; });
/* The evening forest: old trees, mushroom houses, a brook under a little bridge. */
const SKY = [
  { s: ['#24407e', '#3f5aa6', '#8f74bd', '#ee9fae', '#ffd49a'], fog: '#d99cc0', far: '#8a83c4', g: ['#7fae7c', '#3f8f80', '#2b6474', '#24406a'], path: ['#ffe0b0', '#d99f8e'], water: ['#ffd9b8', '#7cc0d8', '#3a6fa8'],
    trees: [['#1d4560', '#2f7f7c', '#63b587', '#d2e59a'], ['#26406e', '#41739c', '#74b2b6', '#c8ecc4'], ['#5b2f6e', '#a24f8a', '#e07f94', '#ffc79a']], gold: ['#7d3d63', '#d8705f', '#f7ae5e', '#ffe39a'] },
  { s: ['#173f66', '#2a6b88', '#5fa3a2', '#c9cf9d', '#ffe6a6'], fog: '#a6cdb4', far: '#5f9ba6', g: ['#a3bf75', '#4f9a78', '#2a6c70', '#1d4560'], path: ['#ffedbc', '#dcb088'], water: ['#fff0c0', '#7fd0c8', '#2f7c98'],
    trees: [['#143f56', '#1f7a78', '#4fb489', '#c6e88f'], ['#2c3f74', '#4a6aa8', '#7fa6d0', '#d3e6d8'], ['#7a3a4e', '#c9655a', '#f29a62', '#ffd98a']], gold: ['#8a5a3a', '#dc9a48', '#f8cc62', '#fff0a4'] },
  { s: ['#33297a', '#5a3f9e', '#a35fb4', '#f08fa6', '#ffce95'], fog: '#c98cc6', far: '#8a6fc0', g: ['#8fa886', '#4a8590', '#345a86', '#2e3a74'], path: ['#ffd9b8', '#cf93a0'], water: ['#ffc9b8', '#8fa8e4', '#4a5cb0'],
    trees: [['#2b2f6e', '#3f6494', '#5f9fae', '#b4e2c0'], ['#4a2a78', '#7d4fae', '#b981d0', '#f3c6e0'], ['#1f4a66', '#2d8480', '#6cbf90', '#dcec9e']], gold: ['#7a2f66', '#cf5a80', '#f78f80', '#ffd49a'] },
];
let Z = {};

/* --- trees --- */
function crown(c, x, y, rx, ry, p, R, o = {}) {
  const n = o.n || 9, r0 = Math.min(rx, ry), B = [[x, y, r0 * .62]], l = o.l || cl(r0 * .12, 5, 12);
  for (let i = 0; i < n; i++) { const a = i / n * T + R() * .5, u = .62 + R() * .22, r = r0 * (.4 + R() * .2); B.push([x + Math.cos(a) * (rx - r * .7) * u * 1.15, y + Math.sin(a) * (ry - r * .5) * u, r]); }
  B.sort((a, b) => a[1] - b[1] + (a[0] - b[0]) * .15);
  c.fillStyle = p[0]; c.beginPath(); for (const b of B) { dot(c, b[0], b[1] + l * .3, b[2] * .96); for (let i = 0; i < 20; i++) { const a = R() * T; dab(c, b[0] + Math.cos(a) * b[2] * .85, b[1] + Math.sin(a) * b[2] * .85, l * 1.5, l * .55, a + (R() - .5)); } } c.fill();
  for (const b of B) {
    const [X, Y, r] = b, m = Math.round(cl(r * r / l / l * 3.2, 24, 95));
    c.fillStyle = rad(c, X - r * .42, Y - r * .55, r * .08, r * 1.55, [0, p[2]], [.38, mix(p[1], p[2], .35)], [.72, p[1]], [1, p[0]]);
    c.beginPath(); for (let i = 0; i < m; i++) { const a = R() * T, u = Math.sqrt(R()) * r * .98, X1 = X + Math.cos(a) * u, Y1 = Y + Math.sin(a) * u * .94; dab(c, X1, Y1, l * (.8 + R() * .8), l * .5, .9 + (R() - .5) * 1.8 + Math.cos(a) * -.6); } c.fill();
    c.fillStyle = al(p[3], .85); c.beginPath(); for (let i = 0; i < m * .2; i++) { const a = 3.95 + (R() - .5) * 2, u = r * (.35 + R() * .55); dab(c, X + Math.cos(a) * u, Y + Math.sin(a) * u, l * (.6 + R() * .5), l * .36, .7 + (R() - .5) * 1.6); } c.fill();
  }
}
const bark = (c, d, b, R, x, y, w, h) => inside(c, d, () => {
  c.fillStyle = al(b[2], .55); c.beginPath(); for (let i = 0; i < h / 7; i++) { const X = x + (R() - .55) * w, Y = y + R() * h; dab(c, X, Y, 14 + R() * h * .16, 1.6 + R() * 2.2, 1.57 + (X - x) / w * .5 + (R() - .5) * .2); } c.fill();
  c.fillStyle = al(b[3], .6); c.beginPath(); for (let i = 0; i < h / 11; i++) { const X = x - w * (.12 + R() * .38), Y = y + R() * h; dab(c, X, Y, 9 + R() * h * .1, 1.3 + R() * 1.6, 1.57 + (X - x) / w * .5); } c.fill();
});
/* a broad old tree on winding roots */
function oak(c, x, y, H, p, R, o = {}) {
  const w = H * (o.w || .1), b = o.b || ['#8a6a86', '#5d4672', '#38305c', '#d9a99a'], k = R() < .5 ? -1 : 1, W = o.rx || H * .42, top = y - H * .56;
  const tr = [limb([[x, y + w * .1, w * 1.05], [x + k * w * .1, y - H * .1, w * .66], [x - k * w * .25, y - H * .34, w * .52], [x + k * w * .1, top, w * .46], [x, y - H * .8, w * .15]]), limb([[x - k * w * .1, y - H * .4, w * .34], [x - W * .4, y - H * .62, w * .24], [x - W * .66, y - H * .74, w * .08]]), limb([[x + k * w * .1, y - H * .42, w * .34], [x + W * .36, y - H * .6, w * .24], [x + W * .64, y - H * .72, w * .08]]),
    limb([[x - w * .4, y - w * .55, w * .34], [x - w * 1.3, y + w * .1, w * .2], [x - w * 2.1, y + w * .28, w * .03]]), limb([[x + w * .4, y - w * .5, w * .34], [x + w * 1.4, y + w * .14, w * .2], [x + w * 2.3, y + w * .32, w * .03]]), limb([[x, y - w * .2, w * .3], [x + k * w * .4, y + w * .3, w * .16], [x + k * w * 1, y + w * .5, w * .02]])];
  c.fillStyle = 'rgba(30,20,80,.26)'; c.beginPath(); c.ellipse(x + w * .6, y + w * .25, w * 2.6, w * .5, 0, 0, T); c.fill();
  crown(c, x, y - H * .74, W * .95, H * .2, [mix(p[0], '#1c1458', .2), p[0], mix(p[0], p[1], .6), p[1]], R, { n: 7, l: o.l });
  const f = hg(c, x - w, 0, x + w, 0, b[0], b[1], b[2]); line(c, tr, darker(b[2], .3), 3); for (const t of tr) put(c, t, f); bark(c, tr, b, R, x, y - H * .7, w * 2.2, H * .75);
  crown(c, x - W * .5, y - H * .74, W * .5, H * .15, p, R, { n: 6, l: o.l }); crown(c, x + W * .52, y - H * .7, W * .48, H * .145, p, R, { n: 6, l: o.l }); crown(c, x, y - H * .86, W * .62, H * .15, p, R, { n: 7, l: o.l }); if (o.mid) o.mid(x, y - H * .53, w);
}
function spruce(c, x, y, H, p, R) {
  const W = H * (.15 + R() * .11), n = Math.round(8 + H / 50), lean = (R() - .5) * H * .08;
  c.fillStyle = 'rgba(30,20,80,.22)'; c.beginPath(); c.ellipse(x + W * .3, y, W * 1.1, W * .2, 0, 0, T); c.fill(); put(c, limb([[x, y + 4, H * .022], [x, y - H * .3, H * .014]]), '#4a3560');
  c.fillStyle = p[0]; c.beginPath(); dab(c, x + lean * .9, y - H * .86, H * .15, H * .012, -1.57); c.fill();
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), Y = y - H * (.08 + .83 * t), hw = W * Math.pow(1 - t, .85) * (.74 + R() * .42) + 2, X = x + lean * t, th = H * .15 * (1 - t * .55), m = Math.round(7 + hw / 6);
    for (const q of [0, 1]) {
      c.fillStyle = q ? hg(c, X - hw, 0, X + hw * .5, 0, mix(p[2], p[3], .35), al(p[1], .9), al(p[1], 0)) : hg(c, X - hw, Y - th, X + hw, Y, p[1], mix(p[0], p[1], .45), p[0]); c.beginPath();
      for (let j = 0; j <= m; j++) { const u = -1 + 2 * j / m + (R() - .5) * .22; if (q && (u > .3 || R() < .25)) continue; const ax = X + u * hw * .22, ay = Y - th * (q ? .72 : 1), bx = X + u * hw * (q ? .9 : 1), by = Y + (1 - u * u) * th * .3 + th * .3 * (R() - .35) - (q ? th * .2 : 0); dab(c, ax, ay, Math.hypot(bx - ax, by - ay), (q ? .035 : .1) * H * (1 - t * .6), Math.atan2(by - ay, bx - ax)); } c.fill();
    }
  }
}
function birch(c, x, y, H, p, R) {
  const k = R() < .5 ? -1 : 1, w = H * .026, tr = limb([[x, y + 3, w * 1.5], [x + k * w, y - H * .3, w], [x - k * w * .8, y - H * .62, w * .7], [x + k * w * 1.4, y - H * .95, w * .16]]), at = t => tr.mid[Math.round((tr.mid.length - 1) * t)];
  c.fillStyle = 'rgba(30,20,80,.2)'; c.beginPath(); c.ellipse(x + w * 3, y + 2, w * 8, w * 1.4, 0, 0, T); c.fill();
  const tw = [], C = []; for (let i = 0; i < 9; i++) { const q = at(.42 + i * .062), s = i % 2 ? 1 : -1, l = H * (.23 - i * .014) * (.8 + R() * .4), e = [q[0] + s * l, q[1] - l * .42]; tw.push(limb([[q[0], q[1], w * .36], [q[0] + s * l * .5, q[1] - l * .34, w * .24], [...e, w * .08]])); C.push([e[0], e[1], H * (.085 - i * .003)]); } C.push([at(1)[0], at(1)[1], H * .075], [at(.8)[0], at(.8)[1] + 4, H * .08]);
  const leaves = (list, q) => { for (const [X, Y, r] of list) { c.fillStyle = q ? al(p[3], .9) : rad(c, X - r * .3, Y - r * .5, 2, r * 1.6, p[2], p[1], p[0]); c.beginPath(); for (let i = 0; i < (q ? 10 : 46); i++) { const a = R() * T, u = Math.sqrt(R()) * r * (q ? .8 : 1.15); dab(c, X + Math.cos(a) * u * 1.15 - (q ? r * .25 : 0), Y + Math.sin(a) * u * .85 - (q ? r * .3 : 0), H * .021 * (.7 + R() * .6), H * .011, 1.2 + (R() - .5) * 1.8); } c.fill(); } };
  leaves(C.filter((_, i) => i % 3 === 0)); put(c, tw, '#7d6a94'); line(c, tr, '#5b4a7e', 2.4); put(c, tr, hg(c, x - w * 1.4, 0, x + w * 1.6, 0, '#fff6ea', '#e6d6e4', '#9a8cc0'));
  inside(c, tr, () => { c.fillStyle = '#4e3f6c'; c.beginPath(); for (let i = 0; i < H / 11; i++) { const q = at(R() * .95), s = R() < .5 ? -1 : 1; dab(c, q[0] + s * w * 1.1, q[1], -s * w * (.7 + R() * 1.1) * 1, .9 + R() * 1.4, (R() - .5) * .3); } c.fill(); });
  leaves(C.filter((_, i) => i % 3)); leaves(C, 1);
}
function willow(c, x, y, H, p, R) {
  const k = R() < .5 ? -1 : 1, w = H * .055, W = H * .36, tr = [limb([[x, y + 4, w * 1.5], [x + k * w * .5, y - H * .22, w * .8], [x - k * w * .3, y - H * .5, w * .6], [x + k * W * .3, y - H * .78, w * .2]]), limb([[x - w * .5, y - w * .9, w * .5], [x - w * 1.5, y + w * .1, w * .26], [x - w * 2.5, y + w * .3, w * .03]]), limb([[x + w * .5, y - w * .9, w * .5], [x + w * 1.6, y + w * .1, w * .26], [x + w * 2.7, y + w * .34, w * .03]]), limb([[x, y - H * .4, w * .5], [x - k * W * .3, y - H * .66, w * .3], [x - k * W * .6, y - H * .74, w * .1]])];
  c.fillStyle = 'rgba(30,20,80,.22)'; c.beginPath(); c.ellipse(x + w, y + 4, W * .8, W * .13, 0, 0, T); c.fill();
  const strands = (n, a, col, l0) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const u = -1 + 2 * i / (n - 1) + (R() - .5) * .08, X = x + u * W * .92, Y = y - H * (.62 + .3 * Math.sqrt(Math.max(0, 1 - u * u))) + R() * 12, l = H * (.4 + .2 * Math.sin(i * 1.7) + .12 * R()) * a * (1 - .25 * Math.abs(u)), s = u * W * .16; for (let d = 0; d < l; d += l0 * .62) { const t = d / l; dab(c, X + s * Math.sin(t * 1.6), Y + d, l0 * (1.15 - t * .5), l0 * .32, 1.57 + (Math.round(d / l0 / .62) % 2 ? .45 : -.45) * (1 - t * .4)); } } c.fill(); };
  strands(26, 1.05, vg(c, y - H * .9, y - H * .1, p[1], p[0]), H * .036); line(c, tr, '#3a2c5c', 3); for (const t of tr) put(c, t, hg(c, x - w, 0, x + w, 0, '#8f7096', '#5a4676', '#38305c')); bark(c, tr, ['', '', '#38305c', '#d9a99a'], R, x, y - H * .5, w * 2, H * .5);
  strands(17, .8, vg(c, y - H * .92, y - H * .25, p[2], p[1]), H * .034); crown(c, x, y - H * .84, W * .95, H * .13, p, R, { n: 8, l: H * .024 }); strands(9, .6, vg(c, y - H * .9, y - H * .3, p[3], p[2]), H * .028);
}

/* --- small things, foot at 0,0 --- */
const CAPS = [['#ff8a8f', '#c23a72', '#fff0d8'], ['#6fd8cf', '#2a7c9c', '#f4ffe0'], ['#ffc065', '#e0603f', '#fff6d0'], ['#c39bff', '#6a45b4', '#ffe9f6'], ['#ffa3c8', '#a03c9a', '#fff3e0']];
function mushHouse(c, R, cap, kind) {                          // about 210 wide, 230 high
  const K = CAPS[cap % 5]; c.fillStyle = 'rgba(30,20,80,.3)'; c.beginPath(); c.ellipse(14, 0, 98, 15, 0, 0, T); c.fill();
  const stem = S([-50, -8], [-58, -30], [-44, -78], [-40, -130], [40, -130], [45, -78], [62, -32], [54, -6], [0, 4]); obj(c, stem, '#fff3dc', '#e2b9a8', 4, '#8a5570');
  inside(c, stem, () => { c.fillStyle = 'rgba(150,90,120,.35)'; c.beginPath(); for (let i = 0; i < 16; i++) dab(c, -46 + R() * 100, -118 + R() * 70, 16 + R() * 26, 2, 1.57 + (R() - .5) * .2); c.fill(); c.fillStyle = 'rgba(110,60,120,.32)'; c.fillRect(-80, -140, 160, 34); });
  const y = kind ? -240 : -212, cp = kind === 1 ? S([-108, -100], [-98, -132], [-62, -160], [-34, -205], [6, -250], [34, -212], [60, -164], [98, -134], [110, -100], [60, -92], [0, -88], [-60, -92]) : S([-116, -104], [-112, -138], [-78, -186], [-10, -212], [66, -194], [108, -146], [118, -104], [62, -92], [0, -88], [-62, -92]);
  if (kind !== 1) { obj(c, S([36, -182], [38, -236], [62, -236], [64, -170]), '#d59a92', '#8a5078', 4); obj(c, S([31, -232], [33, -244], [67, -244], [69, -232]), '#eab4a0', '#a8627e', 3.5); }
  obj(c, cp, K[0], K[1], 5);
  inside(c, cp, () => { const g = [[-62, -146, 17], [-8, -180, 20], [52, -152, 23], [92, -118, 13], [-92, -116, 12], [-22, -128, 11], [18, -120, 7], [30, -205, 8]]; for (const s of [0, 1]) { c.fillStyle = s ? K[2] : darker(K[1], .35); c.beginPath(); for (const q of g) dot(c, q[0] + (s ? 0 : 2), q[1] + (s ? 0 : 3), q[2] * .9, .8); c.fill(); } c.fillStyle = al('#ffffff', .3); c.beginPath(); c.ellipse(-52, -170, 34, 11, -.7, 0, T); c.fill(); c.fillStyle = al(K[1], .55); c.beginPath(); c.ellipse(0, -84, 122, 20, 0, 0, T); c.fill(); });
  const dr = S([-20, 0, 1], [-22, -46], [0, -70], [22, -46], [20, 0, 1]); glow(c, 0, -34, 62, '#ffcf70', .5); obj(c, dr, '#c98458', '#8a4a50', 4, '#5c2c4a'); inside(c, dr, () => { c.fillStyle = 'rgba(80,30,60,.4)'; for (const X of [-8, 6]) c.fillRect(X, -80, 2, 90); });
  c.fillStyle = '#ffe08a'; c.beginPath(); dot(c, 0, -47, 6.5); c.fill(); c.fillStyle = '#ffdc80'; c.beginPath(); dot(c, 13, -26, 2.6); c.fill();
  const wn = E(-37, -72, 10.5, 12); obj(c, wn, '#fff2a8', '#ffb84e', 3.6, '#7a4260'); line(c, [L([-37, -84], [-37, -60]), L([-47, -72], [-27, -72])], '#7a4260', 2.2);
  obj(c, S([-30, 2], [-26, -6], [26, -6], [32, 3], [0, 9]), '#cdbcd8', '#8b7cae', 3); 
}
function shroom(c, x, y, s, K, R) {                             // a small glowing one
  const k = (R() - .5) * 8; c.save(); c.translate(x, y); c.scale(s, s); glow(c, k, -24, 46, K[0], .5);
  put(c, limb([[0, 1, 5], [k * .4, -12, 3.6], [k, -26, 4]]), hg(c, -5, 0, 6, 0, '#fff8e6', '#dcaec4')); const cp = R() < .5 ? S([k - 19, -22], [k - 14, -36], [k, -43], [k + 15, -36], [k + 20, -22], [k, -18]) : S([k - 13, -20], [k - 9, -38], [k, -52], [k + 9, -38], [k + 14, -20], [k, -16]);
  put(c, cp, vg(c, -48, -16, mix(K[0], '#ffffff', .25), K[0], K[1])); line(c, cp, darker(K[1], .5), 1.8); c.fillStyle = K[2]; c.beginPath(); dot(c, k - 7, -30, 2.8, .8); dot(c, k + 3, -36, 3.2, .8); dot(c, k + 10, -27, 2.4, .8); c.fill(); c.restore();
}
function hut(c, R, cap) {                                       // tree house, floor at 0,0, about 150 wide
  const K = [['#ff9d7a', '#b8446c'], ['#7fc6d8', '#3a62a4'], ['#ffc873', '#cf6a4a'], ['#b79af0', '#6146a8']][cap % 4];
  obj(c, G([-78, -2], [80, -2], [76, 9], [-74, 9]), '#c98d68', '#8a5262', 3.5); put(c, [G([-52, 8], [-42, 8], [-14, 40], [-20, 42]), G([52, 8], [42, 8], [14, 40], [20, 42])], '#7a4a62');
  const wl = G([-44, -70], [46, -74], [50, -2], [-48, -2]); obj(c, wl, '#eab98c', '#b87468', 4, '#6a3454'); inside(c, wl, () => { c.fillStyle = 'rgba(110,50,80,.4)'; for (let i = 0; i < 8; i++) c.fillRect(-50 + i * 13 + (i % 3), -80, 1.8, 90); });
  const rf = S([-66, -58, 1], [-34, -92], [-4, -134, 1], [34, -96], [70, -62, 1], [0, -70]); obj(c, rf, K[0], K[1], 4.5); inside(c, rf, () => { c.strokeStyle = al(darker(K[1], .4), .6); c.lineWidth = 2; c.beginPath(); for (let r = 0; r < 6; r++) for (let i = -7; i < 7; i++) { const X = i * 13 + (r % 2) * 6.5, Y = -128 + r * 13; c.moveTo(X + 6.5, Y); c.arc(X, Y, 6.5, 0, Math.PI); } c.stroke(); });
  glow(c, -16, -36, 50, '#ffd070', .55); const w1 = E(-16, -38, 13, 14); obj(c, w1, '#fff4b0', '#ffb648', 4, '#6a3454'); line(c, [L([-16, -52], [-16, -24]), L([-29, -38], [-3, -38])], '#6a3454', 2.4);
  const d = S([14, -2, 1], [13, -34], [25, -48], [37, -34], [37, -2, 1]); obj(c, d, '#9a5f6a', '#6a3a5c', 3.5); c.fillStyle = '#ffdc80'; c.beginPath(); dot(c, 32, -22, 2.4); c.fill();
  c.strokeStyle = '#8a5262'; c.lineWidth = 3; c.beginPath(); for (const X of [-74, -60, 58, 75]) { c.moveTo(X, 0); c.lineTo(X, -22); } c.moveTo(-78, -21); c.lineTo(-54, -20); c.moveTo(54, -20); c.lineTo(80, -21); c.stroke();
}
const fern = (c, x, y, l, a0, a1, n, R) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + .5) / n + (R() - .5) * .16, L1 = l * (.7 + R() * .4), bend = Math.cos(a) * 1.5 + (R() - .5) * .3, m = 13; let X = x, Y = y, A = a; for (let j = 0; j < m; j++) { const t = j / m, s = L1 * .27 * Math.pow(Math.sin(Math.PI * (.14 + t * .84)), .8); if (j > 1) { dab(c, X, Y, s, s * .15, A - 1.12 + t * .4); dab(c, X, Y, s, s * .15, A + 1.12 - t * .4); } dab(c, X, Y, L1 / m * 1.35, l * .012, A); X += Math.cos(A) * L1 / m; Y += Math.sin(A) * L1 / m; A += bend / m; } } };
const tuft = (c, x, y, h, n, R) => { for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5; dab(c, x + u * h * .7, y, h * (.6 + R() * .5) * (1 - Math.abs(u) * .5), h * .075, -1.57 + u * 1.5 + (R() - .5) * .2); } };
const stoneD = (x, y, r, R) => S(...[0, 1, 2, 3, 4, 5, 6].map(i => { const a = i / 7 * T, k = .86 + R() * .24; return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * .6 * k - r * .1]; }));

WORLD({ id: 'lis', name: 'ліс', air: 'fireflies', night: '#4b4cb2', glow: '#ffd27a',
  get z() { return Z; }, set z(v) { Z = v; },
  paint(c, w, h, R) {
    const V = SKY[Math.floor(R() * 3)], Q = (a, b) => a + (b - a) * R(), pick = a => a[Math.floor(R() * a.length)], { P, mid, fl } = way(w, R), wide = w >= 1000, fogT = (q, t) => q.map(v => mix(v, V.fog, t));
    c.lineJoin = c.lineCap = 'round'; const sx = wide ? w * (fl ? Q(.34, .42) : Q(.58, .66)) : w * .5;                         // where the low sun is
    c.fillStyle = vg(c, 0, 560, [0, V.s[0]], [.34, V.s[1]], [.6, V.s[2]], [.82, V.s[3]], [1, V.s[4]]); c.fillRect(0, 0, w, h); glow(c, sx, 470, 420, V.s[4], .75, .62); glow(c, sx, 480, w * .7, V.s[3], .35, .3);
    // trunks of the farthest trees dissolve upwards in the mist
    for (const [n, a, ww, y1] of [[w / 52, .2, 7, 470], [w / 120, .3, 14, 500]]) { c.fillStyle = vg(c, 210, 500, al(V.far, 0), al(V.far, a * .5), al(V.far, a * 2.2)); c.beginPath(); for (let i = 0; i < n; i++) { const x = (i + Q(.05, .95)) / n * w, q = ww * Q(.5, 1.2), b = Q(-16, 16); if (Math.abs(x - sx) < 60) continue; c.moveTo(x - q, y1); c.quadraticCurveTo(x - q * .6 + b * .3, 360, x - q * .6 + b, 200); c.lineTo(x + q * .6 + b, 200); c.quadraticCurveTo(x + q * .6 + b * .3, 360, x + q, y1); for (let j = 0; j < 4; j++) { const Y = Q(270, 400), z = j % 2 ? 1 : -1; dab(c, x + b * .6, Y, q * Q(5, 9), q * .35, -1.57 + z * Q(.5, 1.1)); } } c.fill(); }
    // three veils of treetops
    [[420, 26, .74, 30], [452, 30, .5, 38], [494, 26, .28, 46]].forEach(([y0, a, f, s], k) => {
      const W = wave(R, 700), t = V.trees[k % 2], col = mix(mix(t[1], V.far, .6), V.fog, f), lit = mix(mix(t[2], V.far, .4), V.fog, f * .8), top = x => y0 + W(x) * a - 26 * Math.pow(Math.abs(x - sx) / w * 1.7, 1.4), tips = [];
      for (let x = -30; x < w + 40; x += s * Q(.3, .62)) tips.push([x, top(x) + Q(-8, 14), s * Q(.7, 1.25), Math.sin(x / 170 + k * 2) + Q(-.5, .5) > .35]);
      c.fillStyle = vg(c, y0 - 70, y0 + 100, col, mix(col, V.fog, .55)); c.beginPath(); c.moveTo(-20, y0 + 150); for (let x = -20; x <= w + 20; x += 24) c.lineTo(x, top(x) + 2); c.lineTo(w + 20, y0 + 150); c.closePath();
      for (const [x, y, r, fir] of tips) if (fir) { const H = r * 2.7; for (let i = 0; i < 6; i++) { const q = r * .5 * (i + 1) / 6, Y = y - H + H * (i + 1.5) / 6; c.moveTo(x, Y - H / 3.4); c.quadraticCurveTo(x + q * .3, Y - 4, x + q, Y + 2); c.lineTo(x - q, Y + 2); c.quadraticCurveTo(x - q * .3, Y - 4, x, Y - H / 3.4); } c.rect(x - r * .3, y - 6, r * .6, 120); } else { for (let i = 0; i < 9; i++) { const A = Q(3, 6.4), X = x + Math.cos(A) * r * .52, Y = y + Math.sin(A) * r * .5; dot(c, X, Y, r * Q(.16, .3)); dab(c, X, Y, r * .4, r * .13, A + Q(-.5, .5)); } dot(c, x, y, r * .55); c.rect(x - r * .6, y, r * 1.2, 120); } c.fill();
      c.fillStyle = al(lit, .55); c.beginPath(); for (const [x, y, r, fir] of tips) for (let i = 0; i < 5; i++) fir ? dab(c, x - r * .02, y - r * 2.35 + i * r * .44, r * (.14 + i * .055), r * .05, 2.2) : dab(c, x + Q(-.6, .2) * r, y - r * Q(.1, .6), r * .24, r * .08, Q(.4, 1.6)); c.fill();
      glow(c, sx, y0 + 60, w * .55, V.s[4], .4 - k * .08, .16);
    });
    // light falls through the crowns
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = sx - 200 + i * 95 + Q(-25, 25), b = Q(16, 40); for (let j = 0; j < 6; j++) { const d = j * b * .16; c.fillStyle = vg(c, 230, 610, al(V.s[4], 0), al(V.s[4], .026), al(V.s[4], 0)); c.beginPath(); c.moveTo(x + 60 + d, 220); c.lineTo(x + 60 + b - d, 220); c.lineTo(x - 90 + b * 2.4 - d * 2, 640); c.lineTo(x - 110 + d * 2, 640); c.fill(); } } c.restore();

    // a second row of trees, half lost in the haze
    { const B = []; for (let i = 0, n = Math.round(w / 95); i < n; i++) { const x = (i + Q(.1, .9)) / n * w, e = Math.abs(x - sx) / w; if (e < (wide ? .1 : .13) || Math.sin(x / 130 + R()) < -.6) continue; B.push([x, Q(536, 556), Q(150, 215) + e * 90, R()]); } B.sort((a, b) => a[1] - b[1]); for (const [x, y, H, k] of B) { const t = Q(.42, .58), q = p => p.map(v => mix(mix(v, V.far, .35), V.fog, t)); k < .55 ? spruce(c, x, y, H, q(V.trees[0]), R) : k < .8 ? oak(c, x, y, H * .9, q(V.trees[2]), R, { rx: H * .3, w: .05, l: 8, b: q(['#8a6a86', '#5d4672', '#38305c', '#d9a99a']) }) : birch(c, x, y, H, q(V.gold), R); } c.fillStyle = vg(c, 440, 550, al(V.fog, 0), al(mix(V.fog, V.s[4], .4), .5)); c.fillRect(0, 440, w, 110); glow(c, sx, 505, w * .34, V.s[4], .6, .22); }

    // the clearing
    const gW = wave(R, 900), gt = x => 536 + gW(x) * 14 - 8 * Math.pow(Math.abs(x - sx) / w * 2, 1.5), ground = hill(w, gt); put(c, ground, vg(c, 520, 1000, [0, mix(V.g[0], V.s[4], .3)], [.2, V.g[0]], [.45, V.g[1]], [.72, V.g[2]], [1, V.g[3]]));
    const bx = wide ? sx : (P[2][0] + P[3][0]) / 2, near = P.map(p => p[0]).sort((a, b) => a - b); let bc = bx; if (wide) { let i = 0; while (i < 6 && P[i + 1][0] < bx) i++; bc = (P[i][0] + P[i + 1][0]) / 2; }   // the brook passes between two lanterns
    const bg = fl ? w * .475 : w * .525, br = wide ? [[bc + 26, 518, 3], [bc + 24, 546, 6], [bc - 14, 582, 12], [bc + 14, 622, 17], [bc, 690, 25], [bc - 60, 770, 40], [bc + 20, 870, 62], [bc - 40, 1020, 92]] : [[bg, 520, 4], [bg, 548, 6], [bg + 2, 580, 9], [bc + (bg - bc) * .8, 610, 12], [bc + 26, 650, 17], [bc, 722, 24], [bc - 44, 800, 38], [bc + 30, 900, 58], [bc - 10, 1020, 84]], brook = limb(br, 1, .5);
    const bX = y => { let b = brook.mid[0]; for (const q of brook.mid) if (Math.abs(q[1] - y) < Math.abs(b[1] - y)) b = q; return b; }, offB = (x, y) => { const q = bX(y); return Math.abs(x - q[0]) - q[2]; }, offP = (x, y) => { let d = 1e9; for (const q of road.mid) d = Math.min(d, Math.hypot((x - q[0]) * .55, y - q[1]) - q[2]); return d; }, road = limb(mid, 1.5, .92);
    inside(c, ground, () => {
      for (let i = 0; i < w / 90; i++) { const x = Q(0, w), y = Q(560, 960); glow(c, x, y, Q(90, 200), R() < .55 ? V.g[0] : V.g[3], .28 * (y < 760 ? 1 : .5), .22); }
      for (const [y0, a] of [[588, .5], [640, .42], [700, .34]]) { const W = wave(R, 620), f = x => y0 + W(x) * 26, H = hill(w, f, y0 + 110); put(c, H, vg(c, y0 - 24, y0 + 90, al(mix(V.g[0], V.s[4], .35), a), al(V.g[1], 0))); }
      const bW = wave(R, 800), bank = x => 806 + bW(x) * 26; put(c, hill(w, bank), vg(c, 780, 1000, [0, mix(V.g[2], V.g[1], .55)], [.16, V.g[2]], [1, V.g[3]])); c.fillStyle = mix(V.g[2], V.g[1], .55); c.beginPath(); for (let x = -5; x < w + 10; x += Q(4, 22)) if (Math.sin(x / 60) + Math.sin(x / 23) > -.6) tuft(c, x, bank(x) + 5, Q(12, 24), 4, R); c.fill();
      // the path, then the water
      const re = limb(mid.map(q => [q[0], q[1] + 3, q[2] + 4]), 1.5, .92); put(c, re, al(darker(V.g[2], .2), .3)); put(c, road, vg(c, 560, 780, V.path[0], V.path[1]));
      inside(c, road, () => { c.fillStyle = al(darker(V.path[1], .5), .28); c.beginPath(); for (const q of road.mid) for (let i = 0; i < 2; i++) { const x = q[0] + Q(-14, 14), y = q[1] + q[2] * Q(-.8, .9); if (R() < .5) dot(c, x, y, Q(2, 6) * q[2] / 16, .5); } c.fill(); c.fillStyle = al('#fff6dc', .5); c.beginPath(); for (const q of road.mid) if (R() < .6) dot(c, q[0] + Q(-9, 9), q[1] - q[2] * Q(.1, .8), Q(2, 5) * q[2] / 16, .4); c.fill(); });
      const be = limb(br.map(q => [q[0], q[1], q[2] + 3 + q[2] * .16]), 1, .5); put(c, be, vg(c, 540, 760, al(V.g[2], .25), al(darker(V.g[2], .4), .9))); put(c, brook, vg(c, 540, 1000, [0, V.water[0]], [.3, V.water[1]], [.75, V.water[2]], [1, mix(V.water[2], '#241a5c', .3)]));
      inside(c, brook, () => { for (const [n, col, a] of [[70, mix(V.water[2], '#1c1458', .2), .35], [80, '#ffffff', .5]]) { c.fillStyle = al(col, a); c.beginPath(); for (let i = 0; i < n; i++) { const y = 545 + Math.pow(R(), 1.3) * 450, q = bX(y), l = q[2] * Q(.25, .8); dab(c, q[0] + Q(-1, .5) * q[2], y, l, 1 + q[2] * .035, Q(-.08, .08)); } c.fill(); } });
    });
    // grass leans over the edges of the path and the water
    for (const [q, a, z] of [[mix(V.g[1], V.g[2], .5), 1, 0], [mix(V.g[0], V.s[4], .25), .85, 2]]) { c.fillStyle = al(q, a); c.beginPath(); for (const [i, m] of road.mid.entries()) { if ((i + z) % 2 || offB(m[0], m[1]) < 14) continue; const y = m[1] + m[2] * .98; if (Math.sin(i * .7) > -.5) tuft(c, m[0] + Q(-6, 6), y + 4, m[2] * Q(.5, 1), 4, R); if (Math.sin(i * .9 + 2) > -.2) tuft(c, m[0] + Q(-6, 6), m[1] - m[2] * .85, m[2] * Q(.4, .8), 4, R); } for (const [i, m] of brook.mid.entries()) { if (offP(m[0], m[1]) < 12) continue; for (const k of [-1, 1]) if (Math.sin(i * .8 + k * 2 + z) > -.35) tuft(c, m[0] + k * (m[2] * 1.14 + 3), m[1] + 3, 8 + m[2] * Q(.24, .5), 5, R); } c.fill(); }
    // grass in drifts
    const drift = (n, y0, y1, col, a, hh) => { c.fillStyle = al(col, a); c.beginPath(); for (let i = 0; i < n; i++) { const y = Q(y0, y1), x = Q(-10, w + 10); if (Math.sin(x / 83 + y / 31) + Math.sin(x / 47 - y / 19) < .25 || offB(x, y) < 8 || offP(x, y) < 5) continue; tuft(c, x, y, hh * (y - 430) / 260 * Q(.7, 1.2), 5, R); } c.fill(); };
    drift(w / 3.2, 548, 780, V.g[2], .55, 17); drift(w / 5, 548, 770, mix(V.g[0], '#fff3b0', .35), .8, 15);

    // the trees behind the path: groups with clearings between them
    const T3 = [], gold = V.gold, tr = V.trees, lampX = P.map(p => p[0] + 40 * p[2]); let hx, hb = -1;
    const lo = wide ? (fl ? .72 : .12) : (fl ? .62 : .14), hi = wide ? (fl ? .88 : .28) : (fl ? .86 : .38), HY = 428; for (let i = 0; i < 60; i++) { const x = w * Q(lo, hi), d = Math.min(...lampX.map((X, j) => Math.hypot(x - X, HY - P[j][1] + 90 * P[j][2]))); if (d > hb) { hb = d; hx = x; } }
    for (let i = 0, n = wide ? Math.round(w / 270) : 3; i < n; i++) { const X = (i + Q(.25, .75)) / n * w, e = Math.abs(X - sx) / w, k = [0, 1, 2, 3, 0][(i + Math.floor(R() * 2) + (fl ? 2 : 0)) % 5], put3 = (x, H, q) => { if (Math.abs(x - hx) > 100 && offB(x, 548) > 20 && Math.abs(x - sx) > (wide ? 105 : 50)) T3.push([x, gt(x) + Q(3, 20), H, q]); };
      put3(X, Q(215, 270) + e * (wide ? 100 : 40), k); if (k < 2) { put3(X + Q(38, 60), Q(140, 200), k); if (wide) put3(X - Q(40, 66), Q(170, 240), k); } else put3(X + Q(80, 100) * (R() < .5 ? 1 : -1), Q(130, 180), 0); }
    T3.sort((a, b) => a[1] - b[1]);
    for (const [x, y, H, k] of T3) { if (k === 0) spruce(c, x, y, H, fogT(R() < .7 ? tr[0] : tr[1], .1), R); if (k === 1) birch(c, x, y, H * .95, fogT(gold, .06), R); if (k === 2) oak(c, x, y, H * .95, fogT(tr[2], .1), R, { rx: H * .3, w: .055, l: 8 }); if (k === 3) willow(c, x, y, H * .95, fogT(tr[1], .06), R); for (const [q, d] of [[mix(V.g[1], V.g[2], .4), 0], [mix(V.g[0], V.s[4], .3), 3]]) { c.fillStyle = q; c.beginPath(); for (let i = 0; i < 7; i++) tuft(c, x + (i - 3) * Q(3, 7), y + 6 + d + Q(-2, 3), Q(9, 17), 4, R); c.fill(); } }
    const hc = Math.floor(R() * 4), oakH = 330, oy = gt(hx) + 16; Z = { m: [] };
    oak(c, hx, oy, oakH, tr[0], R, { rx: wide ? 185 : 140, w: .125, l: 11, mid: (x, y) => { const k = fl ? -1 : 1, X = x + k * (wide ? 74 : 62); c.save(); c.translate(X, y); c.scale(.78, .78); hut(c, R, hc); c.restore(); const L0 = X + k * 50 - 6; c.strokeStyle = '#e9c79c'; c.lineWidth = 2; c.beginPath(); c.moveTo(L0, y + 5); c.lineTo(L0 + 3, oy + 2); c.moveTo(L0 + 13, y + 5); c.lineTo(L0 + 16, oy + 4); for (let i = 1; i < 14; i++) { const Y = y + 5 + i * (oy - y - 5) / 14; c.moveTo(L0 + i * .2, Y); c.lineTo(L0 + 13 + i * .2, Y + 1); } c.stroke();
      const lp = fogT(tr[0], 0); crown(c, X - k * 66, y - 22, 34, 24, lp, R, { n: 4, l: 9 }); crown(c, X + k * 44, y - 88, 30, 22, lp, R, { n: 4, l: 9 }); } });
    // the hollow
    const hk = .3; c.fillStyle = '#d9a88c'; c.beginPath(); c.ellipse(hx, HY, 21, 25, 0, 0, T); c.fill(); c.strokeStyle = '#4a2c50'; c.lineWidth = 3; c.stroke(); c.fillStyle = vg(c, HY - 20, HY + 20, '#2a1848', '#5a3058'); c.beginPath(); c.ellipse(hx, HY + 1, 15.5, 19.5, 0, 0, T); c.fill();

    // things on the ground
    const hs = wide ? .5 : .42, spot = (n, y0, y1, r, m) => { let b = null, bs = -1e9; for (let i = 0; i < n; i++) { const x = Q(Math.max(w * .06, r), w - Math.max(w * .06, r)), y = Q(y0, y1), s = Math.min(lampFar(P, x, y - 20) - m, 60) + Math.min(footFar(P, x, y) - r * .8, 30) + Math.min(offB(x, y) - r * .8, 10) * 2 + Math.min(offB(x, y - 72) - 34, 0) * 3 + Math.min(offP(x, y) - 2, 12) * (wide ? 2.5 : .4) - (crossed(P, x - r - 4, y - 124, x + r + 4, y + 4) ? 160 : 0) - (wide && pals.some(q => Math.abs(x - q[0]) < 75 * q[2] + r && y > q[1] - 165 * q[2] && y - r * 2 < q[1]) ? 200 : 0); if (s > bs) { bs = s; b = [x, y]; } } return b; };
    const X = u => fl ? w - u * w : u * w, nook = [X(fl ? 50 / w : 52 / w), 550], pals = stand(P, w, [[hx, HY, 30], ...(wide ? [] : [[nook[0], nook[1] - 45, 60]])], (x, y) => offB(x, y) > 58 ? offP(x, y) : -99), [mx, my] = wide ? spot(500, 640, 739, 56, 100) : nook, cap = Math.floor(R() * 5), things = [[my, () => { c.save(); c.translate(mx, my); c.scale(hs, hs); mushHouse(c, R, cap, R() < .5 ? 1 : 0); c.restore(); }]];
    const used = [[mx, my, 100], [hx, oy, 60], ...pals.flatMap(q => [30, -14, -70, -135].map(d => [q[0], q[1] + d * q[2], 74 * q[2]]))], room = (x, y, r) => offB(x, y) > r * .7 && offP(x, y) > r * .25 && footFar(P, x, y) > r + 16 && used.every(u => Math.hypot(x - u[0], (y - u[1]) * 1.7) > r + u[2]);
    if (wide) for (let i = 0; i < Math.round(w / 420); i++) for (let j = 0; j < 30; j++) { const x = Q(60, w - 60), y = Q(565, 690); if (room(x, y, 42) && lampFar(P, x, y - 30) > 62) { used.push([x, y, 80]); const s = .26 + (y - 560) / 130 * .16, k = Math.floor(R() * 5), q = R() < .5 ? 1 : 0; things.push([y, () => { c.save(); c.translate(x, y); c.scale(s, s); mushHouse(c, R, k, q); c.restore(); }]); break; } }
    { const f0 = Math.floor(R() * FINDS.length); for (let i = 0; i < (wide ? 2 : 1); i++) for (let j = 0; j < 60; j++) { const f = FINDS[(f0 + i) % FINDS.length], x = Q(44, w - 44), y = Q(wide ? 590 : 640, 752), s = (y - 380) / 330 * (wide ? .62 : .52), m = R() < .5 ? -1 : 1; if (!room(x, y, 40) || offB(x, y) < 66 || lampFar(P, x, y - 34) < 62 || crossed(P, x - 40, y - (f === FINDS[3] ? 100 : 46), x + 40, y + 4)) continue; used.push([x, y, 48]); things.push([y, () => { c.save(); c.translate(x, y); c.scale(s * m, s); f(c, R); c.restore(); }]); break; } }
    for (let i = 0; i < w / 60; i++) { const x = Q(10, w - 10), y = Q(556, 775); if (!room(x, y, 16)) continue; used.push([x, y, 18]); const s = (y - 380) / 330, k = R(); if (k < .42) { const K = pick(CAPS); things.push([y, () => { for (let j = 0, n = 2 + R() * 3; j < n; j++) shroom(c, x + (j - 1) * 17 * s, y + (j % 2) * 7 * s, s * Q(.5, .95), K, R); }]); } else if (k < .72) things.push([y, () => { for (const [q, a] of [[tr[0][0], .8], [tr[0][2], 1]]) { c.fillStyle = al(q, a); c.beginPath(); fern(c, x + (a < 1 ? 3 : 0), y, 44 * s, -2.75, -.4, 7, R); c.fill(); } }]); else things.push([y, () => { const r = 15 * s * Q(.7, 1.3), d = [stoneD(x, y, r, R), stoneD(x + r * 1.2, y + r * .2, r * .6, R)]; for (const q of d) obj(c, q, '#b9b2dc', '#6d68a4', 2.2); c.fillStyle = al(tr[0][2], .9); c.beginPath(); for (let j = 0; j < 9; j++) dab(c, x + Q(-.7, .3) * r, y - r * Q(.4, .62), r * .4, r * .12, Q(.2, 2.6)); c.fill(); }]); }
    // stones along the water, a way across it
    for (let i = 0; i < 13; i++) { const y = 566 + i * i * 2.5 + Q(0, 14), q = bX(y), s = R() < .5 ? 1 : -1; if (offP(q[0], y) < 14) continue; for (let j = 0, n = 1 + Math.floor(R() * 3.4); j < n; j++) { const r = (3 + q[2] * .2) * Q(.5, 1.25) * (j ? .7 : 1.15), Y = y + j * r * .8 + Q(-2, 2), X = bX(Y)[0] + s * (bX(Y)[2] + r * Q(-.7, .7)); things.push([Y, () => { c.fillStyle = al('#1c1458', .25); c.beginPath(); c.ellipse(X + 2, Y + r * .45, r * 1.15, r * .3, 0, 0, T); c.fill(); obj(c, stoneD(X, Y, r, R), mix('#c9bfe6', V.fog, .25), mix(V.g[3], '#8f82b8', .55), 2); }]); } }
    for (const [i, q] of brook.mid.entries()) if (offP(q[0], q[1]) < -5 && !(i % 1) && !(Z.b || []).some(b => Math.abs(b - q[1]) < 60)) { (Z.b = Z.b || []).push(q[1]); const s = q[2]; let r = road.mid[0]; for (const v of road.mid) if (Math.hypot(v[0] - q[0], v[1] - q[1]) < Math.hypot(r[0] - q[0], r[1] - q[1])) r = v; const y = r[1]; things.push([y + 12, () => { if (wide) bridge(c, q[0], y, s + 24, s * .8); else for (let k = -1; k < 2; k++) obj(c, stoneD(q[0] + k * s * .72, y + (k ? 0 : 3), s * .34, R), '#e6d8e8', '#8f82b8', 2.4); }]); }
    if (R() < .7) { const y = Q(790, 830), q = bX(y), z = q[2] / 62, x = q[0] - q[2] * .1; things.push([y, () => { c.save(); c.translate(x, y); c.scale(z * (fl ? -1 : 1), z); c.fillStyle = 'rgba(20,20,80,.3)'; c.beginPath(); c.ellipse(2, 4, 34, 5, 0, 0, T); c.fill(); const k = '#6a5a9c'; put(c, G([-2, -8], [-2, -40], [20, -8]), '#d8d0f4'); put(c, G([-2, -8], [-2, -40], [-20, -8]), '#ffffff'); line(c, G([-20, -8], [-2, -40], [20, -8]), k, 2.4); const b = G([-38, -14], [-20, 4], [20, 4], [38, -14], [2, -9]); put(c, b, vg(c, -14, 4, '#ffffff', '#c8c0ec')); line(c, b, k, 2.6); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-34, 6); c.quadraticCurveTo(0, 12, 36, 6); c.stroke(); c.restore(); }]); }
    things.sort((a, b) => a[0] - b[0]).forEach(q => q[1]());

    // near ground: calm, darker, plants only at the edges
    c.fillStyle = vg(c, 745, 1000, al(V.g[3], 0), al(mix(V.g[3], '#1c1458', .35), .55)); c.fillRect(0, 745, w, 260);
    drift(w / 9, 800, 940, V.g[2], .7, 14); const edge = (x, y, l, n, q, a) => { c.fillStyle = al(q, a); c.beginPath(); fern(c, x, y, l, -2.9, -.25, n, R); c.fill(); }, dk = mix(tr[0][0], '#1c1458', .3);
    for (const [x, s] of [[-6, 1], [w + 6, 1], ...(wide ? [[w * Q(.12, .2), .62], [w * Q(.8, .9), .66]] : [])]) { edge(x + 8, 1012, 170 * s, 9, dk, .95); edge(x, 1016, 150 * s, 9, tr[0][1], .9); }
    c.fillStyle = al(dk, .9); c.beginPath(); for (let i = 0; i < w / 14; i++) { const x = Q(-10, w + 10); if (offB(x, 1000) > 0) tuft(c, x, 1012, Q(24, 58), 6, R); } c.fill(); c.fillStyle = al(tr[0][2], .75); c.beginPath(); for (let i = 0; i < w / 40; i++) { const x = Q(-10, w + 10); if (offB(x, 1000) > 0) tuft(c, x, 1014, Q(20, 46), 5, R); } c.fill();
    for (let i = 0, n = Math.round(w / 210) + 1; i < n; i++) { const X = (i + Q(0, 1)) / n * w, K = [pick(CAPS)[0], '#fff2c8', V.s[4]][i % 3]; if (offB(X, 980) < 30) continue; c.strokeStyle = al(tr[0][1], .9); c.lineWidth = 2; const F = []; for (let j = 0; j < 9; j++) { const u = (R() + R() - 1), x = X + u * 74, y = 985 - (1 - Math.abs(u)) * Q(10, 62); F.push([x, y, Q(4.5, 8)]); } c.beginPath(); for (const [x, y] of F) { c.moveTo(x + 4, 1008); c.quadraticCurveTo(x + 5, y + 20, x, y); } c.stroke();
      c.fillStyle = K; c.beginPath(); for (const [x, y, z] of F) for (let j = 0; j < 5; j++) dab(c, x, y, z * 1.5, z * .85, j / 5 * T + x); c.fill(); c.fillStyle = i % 3 === 1 ? '#ffb04e' : '#fff6cf'; c.beginPath(); for (const [x, y, z] of F) dot(c, x, y, z * .36); c.fill(); }
    // one dark trunk close by, at the edge of a wide view: it leans out of the picture long before the top
    if (wide) { const X = fl ? -16 : w + 16, k = fl ? 1 : -1, b = ['#5a4a80', '#372c62', '#1f1a4a', '#8a78a8'].map(v => mix(v, V.s[0], .3)), D = [limb([[X - k * 74, 300, 30], [X - k * 40, 400, 34], [X - k * 8, 500, 38], [X + k * 4, 660, 46], [X, 820, 58], [X, 930, 84], [X, 1050, 150]]), limb([[X + k * 20, 830, 26], [X + k * 74, 948, 20], [X + k * 170, 1010, 12]])]; for (const d of D) put(c, d, hg(c, X - 40, 0, X + 80, 0, ...(fl ? [b[2], b[1], b[0]] : [b[2], b[1], b[1]]))); bark(c, D, b, R, X + k * 14, 330, 70, 670);
      c.fillStyle = al(mix(tr[0][1], V.s[0], .3), .9); c.beginPath(); for (let i = 0; i < 90; i++) { const y = 700 + R() * 290, q = D[0].mid.reduce((m, v) => Math.abs(v[1] - y) < Math.abs(m[1] - y) ? v : m); dab(c, q[0] + k * q[2] * Q(.55, 1), y, Q(8, 17), 4, 1.57 + Q(-.6, .6)); } c.fill();
      for (let i = 0; i < 5; i++) { const y = 520 + i * 31 + Q(0, 10), r = Q(15, 27) * (1 - i * .06), K = CAPS[(hc + 1) % 5], q = D[0].mid.reduce((m, v) => Math.abs(v[1] - y) < Math.abs(m[1] - y) ? v : m), x = q[0] + k * (q[2] - 5), cp = S([x - k * 4, y - 6, 1], [x + k * r * .7, y - r * .42], [x + k * r * 1.15, y + 1], [x + k * r * .5, y + 6], [x - k * 4, y + 9, 1]); put(c, cp, vg(c, y - 10, y + 9, mix(K[0], V.s[1], .2), mix(K[1], V.s[0], .3))); line(c, cp, darker(K[1], .6), 2); } }
    Z.br = brook.mid; Z.g = V;
    return { posts: P, pals, moon: [fl ? w * (wide ? .14 : .2) : w * (wide ? .86 : .8), wide ? 170 : 150, wide ? 62 : 50], secrets: [{ id: 'lis1', x: hx, y: HY, k: .5, ms: 2800, idle: owl, act: owl }, { id: 'lis2', x: mx, y: my, k: hs, ms: 3000, idle: door, act: door }].map((s, i) => i ? { ...s, idle: (c, t) => door(c, 0, t), act: (c, q) => door(c, q, 0), still: c => mushHouse(c, seeded(3), cap, 0) } : { ...s, idle: (c, t) => owl(c, 0, t), act: (c, q) => owl(c, q, 0), still: hollow }) };
  },
  live(c, w, h, t) {
    if (!Z.br) return; c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); for (let i = 0; i < 12; i++) { const q = Z.br[Math.floor((i + .5) / 12 * Z.br.length)], a = (t * .22 + i * .37) % 1, l = q[2] * .7 * Math.sin(a * 3.14); dab(c, q[0] + (a - .6) * q[2], q[1] + a * 12, l, 1 + q[2] * .03, 0); } c.fill();
  },
});
function bridge(c, x, y, W, H) {
  const z = cl((y - 420) / 270, .5, 1.05), up = u => y - 6 - H * .55 * (1 - u * u), pl = []; c.fillStyle = 'rgba(30,20,80,.3)'; c.beginPath(); c.ellipse(x, y + 16, W * .9, 9, 0, 0, T); c.fill();
  const rail = (dy, col) => { c.strokeStyle = darker(col, .55); c.lineWidth = 6.5 * z; const go = () => { c.beginPath(); for (let i = -10; i <= 10; i++) c.lineTo(x + i / 10 * W, up(i / 10) + dy * z - 24 * z); for (const u of [-1, -.5, 0, .5, 1]) { c.moveTo(x + u * W, up(u) + dy * z); c.lineTo(x + u * W, up(u) + dy * z - 30 * z); } }; go(); c.stroke(); c.strokeStyle = col; c.lineWidth = 3.6 * z; go(); c.stroke(); };
  rail(-9, '#c08a74'); for (let i = -9; i < 9; i++) { const a = i / 9, b = (i + .86) / 9; pl.push(G([x + a * W, up(a) - 10], [x + b * W, up(b) - 10], [x + b * W, up(b) + 13 * z], [x + a * W, up(a) + 13 * z])); } put(c, pl.map(q => TF(q, 0, 4)), '#5c3458'); put(c, pl, vg(c, y - H, y + 14, '#ffd8a4', '#cf8f78')); rail(14, '#eab48c');
}
/* little finds, one or two in a picture; foot at 0,0, about 110 wide */
const FINDS = [
  c => {                                                        // a fox asleep in its own tail
    const k = '#7a3448'; c.fillStyle = 'rgba(30,20,80,.3)'; c.beginPath(); c.ellipse(8, 2, 58, 10, 0, 0, T); c.fill();
    obj(c, S([-46, -6], [-50, -30], [-26, -52], [10, -58], [42, -42], [52, -16], [40, 2], [0, 6]), '#ffa862', '#dc6c50', 3.6, k); c.strokeStyle = al(k, .4); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(18, -46); c.quadraticCurveTo(34, -34, 30, -18); c.stroke();
    const tl = S([46, -20], [54, -2], [30, 9], [-6, 11], [-36, 8], [-58, -4, 1], [-34, -14], [-4, -10], [24, -10]); obj(c, tl, '#ffb574', '#e07a54', 3.6, k); inside(c, tl, () => put(c, S([-64, -20], [-30, -18], [-24, -8], [-32, -1], [-22, 5], [-34, 16], [-66, 14]), '#fff3e2'));
    const hd = S([-58, -20, 1], [-46, -34], [-40, -56, 1], [-26, -44], [-14, -45], [0, -58, 1], [4, -36], [2, -20], [-14, -8], [-32, -8]); obj(c, hd, '#ffb06a', '#e8784f', 3.6, k); inside(c, hd, () => put(c, [S([-60, -18], [-44, -26], [-30, -18], [-28, -2], [-60, 0]), S([4, -30], [-10, -24], [-18, -14], [-10, 0], [10, -6])], '#fff3e2')); put(c, [S([-39, -50, 1], [-36, -42], [-31, -43]), S([-2, -51, 1], [-9, -44], [-2, -40])], '#8a3a50');
    c.strokeStyle = '#4a2040'; c.lineWidth = 3; c.beginPath(); c.arc(-34, -27, 5, .3, 2.84); c.moveTo(-6, -25); c.arc(-11, -27, 5, .3, 2.84); c.stroke(); put(c, E(-55, -20, 4.6, 3.8), '#4a2040'); c.fillStyle = 'rgba(255,120,120,.45)'; c.beginPath(); dot(c, -8, -17, 5, .7); c.fill();
  },
  (c, R) => {                                                    // somebody has laid out tea on a checked cloth
    const cl = S([-66, -4, 1], [-34, -26, 1], [58, -24, 1], [70, 4, 1], [0, 9]); obj(c, cl, '#fff6ea', '#ecc9d8', 3, '#8a4a6c'); inside(c, cl, () => { c.strokeStyle = 'rgba(232,86,124,.55)'; c.lineWidth = 5; c.beginPath(); for (let i = -4; i < 6; i++) { c.moveTo(i * 17 + 10, -30); c.lineTo(i * 19 - 8, 12); } for (const y of [-19, -9, 2]) { c.moveTo(-74, y); c.lineTo(76, y); } c.stroke(); });
    c.strokeStyle = '#6a3c50'; c.lineWidth = 7; const h = () => { c.beginPath(); c.moveTo(-42, -32); c.bezierCurveTo(-40, -72, -4, -72, -2, -32); c.stroke(); }; h(); c.strokeStyle = '#e0a878'; c.lineWidth = 3.6; h(); obj(c, S([-48, -34, 1], [-42, -8, 1], [-22, -5], [-2, -8, 1], [4, -34, 1], [-22, -31]), '#e8b080', '#a8654f', 3, '#6a3c50'); c.strokeStyle = 'rgba(106,60,80,.45)'; c.lineWidth = 2; c.beginPath(); for (const y of [-26, -18, -11]) { c.moveTo(-45, y); c.quadraticCurveTo(-22, y + 3, 1, y); } for (const x of [-34, -22, -10]) { c.moveTo(x, -31); c.lineTo(x + (x + 22) * -.12, -7); } c.stroke();
    obj(c, S([14, -28, 1], [16, -12], [28, -8], [40, -12], [42, -28, 1], [28, -25]), '#a8ecdf', '#3fa0a8', 3, '#2c5f78'); c.strokeStyle = '#2c5f78'; c.lineWidth = 3; c.beginPath(); c.arc(43, -20, 6, -1.3, 1.5); c.stroke(); c.fillStyle = '#b5604e'; c.beginPath(); c.ellipse(28, -27, 12, 3, 0, 0, T); c.fill(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(24, -34); c.bezierCurveTo(18, -42, 30, -46, 24, -56); c.moveTo(33, -34); c.bezierCurveTo(28, -42, 38, -46, 33, -54); c.stroke();
    obj(c, S([46, -4], [47, -13], [56, -13], [64, -13], [65, -4], [56, 1]), '#ff8a8a', '#cf3f5c', 2.6); c.fillStyle = '#5fae6c'; c.beginPath(); dab(c, 56, -13, 11, 4, -.7); c.fill();
  },
  c => {                                                         // a snail with a lit window in its shell
    c.fillStyle = 'rgba(30,20,80,.3)'; c.beginPath(); c.ellipse(4, 3, 54, 8, 0, 0, T); c.fill(); const k = '#6a3c60'; c.strokeStyle = k; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-42, -34); c.lineTo(-50, -56); c.moveTo(-34, -34); c.lineTo(-32, -58); c.stroke(); obj(c, [E(-50, -58, 5.4, 5.8), E(-32, -60, 5.4, 5.8)], '#fff6e4', '#ffe0b8', 2.6, k); put(c, [E(-51, -58, 2.4, 2.8), E(-33, -60, 2.4, 2.8)], '#2a1840');
    obj(c, S([-54, -26], [-46, -40], [-32, -38], [-24, -20], [0, -10], [40, -8], [62, 2, 1], [20, 6], [-30, 6], [-48, -4]), '#ffe3b4', '#e8a488', 3.4, k); c.strokeStyle = k; c.lineWidth = 2.4; c.beginPath(); c.arc(-44, -24, 5, .3, 2.2); c.stroke(); c.fillStyle = 'rgba(255,110,120,.45)'; c.beginPath(); dot(c, -35, -22, 4.6, .8); c.fill();
    const sh = S([-26, -16], [-24, -50], [4, -72], [36, -60], [46, -30], [34, -8], [2, -4]); obj(c, sh, '#c9a4ff', '#7a5ad0', 3.8, '#46307c'); inside(c, sh, () => { c.strokeStyle = 'rgba(70,48,124,.65)'; c.lineWidth = 3.4; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 13 + 2.4, r = 3 + i * .62; c.lineTo(11 + Math.cos(a) * r, -34 + Math.sin(a) * r); } c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-6, -58, 13, 5, -.6, 0, T); c.fill(); }); glow(c, 11, -34, 30, '#ffd27a', .6); const wn = E(11, -34, 9, 9.6); put(c, wn, '#ffe9a0'); line(c, [wn, L([11, -43], [11, -25]), L([2, -34], [20, -34])], '#46307c', 2.6);
  },
  c => {                                                         // a bird house on a birch pole, its owner on the roof
    c.fillStyle = 'rgba(30,20,80,.28)'; c.beginPath(); c.ellipse(5, 1, 20, 5, 0, 0, T); c.fill(); obj(c, G([-5, 0], [-4, -92], [5, -92], [6, 0]), '#fff4ea', '#bfa8c8', 2.8, '#5c3a60'); c.fillStyle = '#5c3a60'; c.beginPath(); for (const [x, y] of [[-4, -20], [1, -38], [-3, -58], [0, -74]]) dab(c, x, y, 6, 1.6, 0); c.fill();
    obj(c, G([-22, -88], [-22, -122], [0, -140], [22, -122], [22, -88]), '#8fe0d8', '#3f94ae', 3.4, '#28506e'); put(c, E(0, -112, 8, 8.6), '#2a2450'); line(c, E(0, -112, 8, 8.6), '#fff0c8', 2.4); line(c, L([0, -97], [0, -92]), '#28506e', 3); obj(c, S([-31, -115, 1], [0, -147, 1], [31, -115, 1], [26, -110], [0, -134, 1], [-26, -110]), '#ff9a9a', '#d0506c', 3.2);
    obj(c, S([-15, -140], [-17, -152], [-7, -161], [5, -156], [10, -147], [26, -148, 1], [10, -135], [-4, -132]), '#ffe08a', '#f0a04c', 2.8, '#8a4a40'); put(c, G([-17, -152], [-25, -149], [-16, -147]), '#ff7f5a'); put(c, E(-9, -152, 1.9, 2.2), '#2a1840'); c.fillStyle = '#e08a48'; c.beginPath(); dab(c, -4, -146, 16, 6, .25); c.fill();
  },
];
/* secrets */
const bump = (q, a, b, e = .12) => cl(Math.min((q - a) / e, (b - q) / e), 0, 1), ease = u => u * u * (3 - 2 * u);
function owl(c, q, t) {
  const u = ease(bump(q, .04, .96, .16)), bl = t % 4.2 < .14 || (t % 4.2 > .3 && t % 4.2 < .42), look = q ? Math.sin(cl((q - .22) / .56, 0, 1) * T) : 0;
  c.save(); c.beginPath(); c.moveTo(-31, 6); c.bezierCurveTo(-31, 34, -16, 41, 0, 41); c.bezierCurveTo(16, 41, 31, 34, 31, 6); c.lineTo(80, -110); c.lineTo(-80, -110); c.closePath(); c.clip();
  if (u) { const k = 1 + u * .18, flap = Math.sin(q * 75) * bump(q, .4, .62, .05); c.translate(look * 5, 60 - u * 66); c.rotate(look * .13); c.scale(k, k); c.lineWidth = 3.6; c.strokeStyle = '#5a2f52'; c.lineJoin = 'round';
    const g = c.createLinearGradient(0, -46, 0, 50); g.addColorStop(0, '#f6cf9f'); g.addColorStop(1, '#a8688a'); c.fillStyle = g; trail(c, [S([-28, 60], [-35, 6], [-33, -20], [-38, -52, 1], [-17, -41], [-5, -45], [0, -50, 1], [5, -45], [17, -41], [38, -52, 1], [33, -20], [35, 6], [28, 60])]); c.fill(); c.stroke();
    c.fillStyle = '#ffe9cb'; trail(c, [S([-20, 60], [-22, 16], [0, 4], [22, 16], [20, 60])]); c.fill(); c.fillStyle = '#d79a86'; c.beginPath(); for (let i = 0; i < 7; i++) dab(c, -12 + i % 3 * 12 - (i > 2 && i < 5 ? -6 : 0), 14 + Math.floor(i / 3) * 10, 8, 5, 1.57); c.fill();
    for (const z of [-1, 1]) { c.save(); c.translate(z * 28, 4); c.rotate(z * (-.12 - Math.max(0, flap) * .9)); c.fillStyle = '#c07f86'; trail(c, [S([0, -8, 1], [z * 13, 4], [z * 13, 24], [z * 6, 42, 1], [z * 1, 30], [z * -4, 34, 1], [z * -5, 10])]); c.fill(); c.stroke(); c.restore(); }
    c.fillStyle = '#fff1dc'; c.beginPath(); c.ellipse(-14, -16, 17, 18, .15, 0, T); c.ellipse(14, -16, 17, 18, -.15, 0, T); c.fill(); const b = q > .46 && q < .5 ? .12 : 1, e = look * 4; c.fillStyle = '#2a1840'; c.beginPath(); c.ellipse(-13 + e, -15, 9.5, 10.5 * b, 0, 0, T); c.ellipse(13 + e, -15, 9.5, 10.5 * b, 0, 0, T); c.fill(); if (b === 1) { c.fillStyle = '#fff'; c.beginPath(); dot(c, -10 + e, -19, 3.6); dot(c, 16 + e, -19, 3.6); dot(c, -16 + e, -11, 1.6); dot(c, 10 + e, -11, 1.6); c.fill(); } c.fillStyle = '#ff9f4a'; c.beginPath(); dab(c, 0, -9, 13, 6, 1.57); c.fill(); }
  c.restore(); if (u) { const f = cl((q - .42) / .44, 0, 1); if (f > 0 && f < 1) { c.save(); c.translate(44 + Math.sin(f * 9) * 12, -30 + f * 86); c.rotate(Math.sin(f * 9) * .7); c.globalAlpha = Math.min(1, (1 - f) * 4, f * 8); c.fillStyle = '#ffd9ae'; c.beginPath(); dab(c, -10, 0, 22, 8, 0); c.fill(); c.restore(); } } else { c.fillStyle = '#ffe9a0'; c.beginPath(); c.ellipse(-9, 4, 5, bl ? .8 : 5.6, 0, 0, T); c.ellipse(10, 4, 5, bl ? .8 : 5.6, 0, 0, T); c.fill(); if (!bl) { c.fillStyle = '#2a1840'; c.beginPath(); dot(c, -9 + Math.sin(t * .7) * 1.6, 4, 2.4); dot(c, 10 + Math.sin(t * .7) * 1.6, 4, 2.4); c.fill(); } }
}
const DOOR = S([-20, 0, 1], [-22, -46], [0, -70], [22, -46], [20, 0, 1]);
function door(c, q, t) {
  const o = q ? ease(bump(q, .02, .98, .12)) : 0, m = q ? ease(bump(q, .14, .86, .13)) : 0, d = DOOR, k = '#5a3050';
  if (!o) { const a = .35 + .3 * Math.sin(t * 1.7); c.fillStyle = `rgba(255,236,150,${a})`; c.beginPath(); c.ellipse(-37, -72, 8, 9.5, 0, 0, T); dot(c, 0, -47, 5.5); c.fill(); return; }
  c.save(); c.lineJoin = c.lineCap = 'round'; trail(c, [d]); c.clip(); const g = c.createRadialGradient(0, -26, 2, 0, -26, 48); g.addColorStop(0, '#fff6c0'); g.addColorStop(1, '#ff9f4a'); c.fillStyle = g; c.fillRect(-30, -76, 60, 80); c.fillStyle = 'rgba(176,84,70,.55)'; c.fillRect(-24, -9, 48, 12); c.fillStyle = '#c8705a'; c.fillRect(-19, -46, 14, 3); c.fillStyle = '#fff3dc'; c.fillRect(-17, -51, 4, 5); c.fillRect(-11, -50, 4, 4); c.restore();
  const l = c.createRadialGradient(0, -20, 0, 0, -20, 95); l.addColorStop(0, `rgba(255,220,120,${.5 * o})`); l.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = l; c.fillRect(-95, -115, 190, 190);
  c.save(); c.globalAlpha = o; c.lineJoin = 'round'; line(c, d, '#5c2c4a', 4.5); if (o > .5) { const w = 12 * (o * 2 - 1), lf = S([-20, 0, 1], [-22, -46], [-21 - w * .4, -57], [-22 - w, -50], [-21 - w, 5, 1]); put(c, lf, '#b0684e'); line(c, lf, '#5c2c4a', 3); } c.restore();
  // the mouse of the house: big ears, a scarf, a red cap
  const x = m * 33, hop = Math.abs(Math.sin(m * 9.4)) * 5 * (m < 1 ? 1 : 0), wv = Math.sin(q * 60) * bump(q, .34, .68, .06), bl = q > .3 && q < .325 || q > .6 && q < .625, F = '#f1e4f8', F2 = '#c4a6d8'; c.save(); if (m < 1) { c.beginPath(); c.rect(-22, -90, 160, 110); c.clip(); } c.translate(x, 6 - hop); c.scale(.86, .86); c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = k; c.lineWidth = 6.4; const tl = () => { c.beginPath(); c.moveTo(12, -6); c.bezierCurveTo(30, 2, 38, -10, 30, -20); c.bezierCurveTo(26, -27, 34, -32, 38, -28); c.stroke(); }; tl(); c.strokeStyle = '#ffb8c4'; c.lineWidth = 3; tl();
  const ob = (e, a, b, w = 3) => { trail(c, [e]); const h = c.createLinearGradient(0, -70, 0, 4); h.addColorStop(0, a); h.addColorStop(1, b); c.fillStyle = h; c.fill(); c.strokeStyle = k; c.lineWidth = w; c.stroke(); };
  ob(E(-8, -1, 8, 4.6), '#ffc4cc', '#f08ca0'); ob(E(9, -1, 8, 4.6), '#ffc4cc', '#f08ca0'); ob(S([-14, -2], [-18, -14], [-11, -28], [11, -28], [18, -14], [14, -2], [0, 1]), F, F2); c.fillStyle = '#fff8f0'; c.beginPath(); c.ellipse(0, -11, 9, 10, 0, 0, T); c.fill();
  c.save(); c.translate(-14, -22); c.rotate(-1.1 - wv * .4); ob(S([-4, 3], [-5, -9], [0, -17], [5, -9], [4, 3]), F, F2, 2.8); c.restore(); ob(S([11, -22], [18, -18], [19, -10], [13, -9], [8, -15]), F, F2, 2.8);
  for (const s of [-1, 1]) { ob(S([s * 13, -44], [s * 15, -60], [s * 27, -64], [s * 34, -54], [s * 28, -42], [s * 18, -38]), F, F2); c.fillStyle = '#ffb4c2'; c.beginPath(); c.ellipse(s * 24, -52, 6.4, 7.4, s * .4, 0, T); c.fill(); }
  ob(S([-23, -36], [-20, -52], [0, -60], [20, -52], [23, -36], [13, -24], [0, -20], [-13, -24]), '#fbf2fc', '#d9bee6'); ob(S([-13, -26], [0, -20], [13, -26], [15, -20], [0, -13], [-15, -20]), '#59d0c4', '#2a94a0', 2.6);
  const cp = S([-20, -50, 1], [-11, -70], [12, -86, 1], [13, -66], [20, -50, 1], [0, -57]); ob(cp, '#ff7f92', '#d63f66'); c.strokeStyle = '#fff4e4'; c.lineWidth = 6; c.beginPath(); c.moveTo(-19, -50); c.quadraticCurveTo(0, -58, 19, -50); c.stroke(); ob(E(14, -87, 5, 5), '#ffffff', '#ffe8d0', 2.2);
  if (bl) { c.strokeStyle = '#2a1840'; c.lineWidth = 2.6; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 9 - 4, -39); c.quadraticCurveTo(s * 9, -36, s * 9 + 4, -39); } c.stroke(); } else { c.fillStyle = '#2a1840'; c.beginPath(); for (const s of [-1, 1]) c.moveTo(s * 9 + 4.6, -40), c.ellipse(s * 9, -40, 4.6, 5.8, 0, 0, T); c.fill(); c.fillStyle = '#fff'; c.beginPath(); for (const s of [-1, 1]) { dot(c, s * 9 + 1.6, -42.4, 2); dot(c, s * 9 - 1.8, -37.6, 1); } c.fill(); }
  c.fillStyle = 'rgba(255,120,150,.45)'; c.beginPath(); dot(c, -16, -33, 4, .7); dot(c, 16, -33, 4, .7); c.fill(); c.fillStyle = '#ff6f8f'; c.beginPath(); c.ellipse(0, -33.5, 3.4, 2.6, 0, 0, T); c.fill(); c.strokeStyle = k; c.lineWidth = 2; c.beginPath(); c.moveTo(-4.5, -29); c.quadraticCurveTo(-1.5, -26.5, 0, -30); c.quadraticCurveTo(1.5, -26.5, 4.5, -29); c.stroke(); c.lineWidth = 1.3; c.beginPath(); for (const s of [-1, 1]) { c.moveTo(s * 13, -32); c.lineTo(s * 24, -34); c.moveTo(s * 13, -30); c.lineTo(s * 23, -27); } c.stroke(); c.restore();
  if (o < 1) { c.save(); trail(c, [d]); c.clip(); c.fillStyle = '#a4624f'; c.fillRect(-24, -74, 46 * (1 - o), 78); c.restore(); }
}
/* what stands behind a scene when the book shows it by itself */
function hollow(c) { put(c, S([-80, 130], [-58, 30], [-64, -40], [-58, -150], [58, -150], [62, -30], [58, 30], [82, 130]), hg(c, -56, 0, 56, 0, '#8a6a9c', '#5c4480', '#3f2f68')); c.strokeStyle = 'rgba(40,24,80,.45)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (const [x, y] of [[-46, -30], [-43, 30], [44, -46], [47, 16]]) { c.moveTo(x, y); c.quadraticCurveTo(x + 4, y + 16, x, y + 34); } c.stroke(); const r = E(0, 0, 42, 50); put(c, r, '#d9a88c'); line(c, r, '#4a2c50', 5); put(c, E(0, 2, 31, 39), vg(c, -40, 40, '#2a1848', '#5a3058')); }
}
