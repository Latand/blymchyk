/* Печера: crystals round an underground lake. See DESIGN.md, landscape contract. */
{
  const P = Math.PI;
  const al = (h, a) => { const q = rgb(h); return `rgba(${q[0]},${q[1]},${q[2]},${a})`; };
  const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((q, i) => Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(i / (s.length - 1), q)); return g; };
  const soft = (c, x, y, r, col, a = 1, ky = 1, mode) => { c.save(); if (mode) c.globalCompositeOperation = mode; c.translate(x, y); c.scale(1, ky); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, al(col, a)); g.addColorStop(.45, al(col, a * .45)); g.addColorStop(1, al(col, 0)); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
  const path = (c, p, z = 1) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (z) c.closePath(); };
  const flow = (c, p, z = 1, on) => { if (!on) c.beginPath(); const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (z) { const s = m(p[n - 1], p[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } c.closePath(); } else { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n - 1; i++) { const e = i === n - 2 ? p[n - 1] : m(p[i], p[i + 1]); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } } };
  const fil = (c, f) => { c.fillStyle = f; c.fill(); }, ink = (c, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.stroke(); };
  const star4 = (c, x, y, r) => { c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); };
  /* one crystal: foot at x, y, leaning by a; three faces, light runs down the left edge */
  const crystal = (c, x, y, l, b, a, p, z = 0, hz = '#ffffff') => {
    const m = q => z ? mix(q, hz, z) : q, t = b * (1.15 + (l / b) * .06), k = b * .16, s = a > 0 ? 1 : -1; c.save(); c.translate(x, y); c.rotate(a);
    const T = [k, -l], A = [-b, -l + t * 1.15], B = [-b * .28, -l + t * .82], C = [b * .52, -l + t * .95], D = [b, -l + t * 1.3], e = b * .82;
    path(c, [T, A, [-e, 0], [e, 0], D]); fil(c, lin(c, 0, -l, 0, 0, m(p.c), m(p.d)));
    path(c, [T, A, [-e, 0], [-e * .3, 0], B]); fil(c, lin(c, 0, -l, 0, 0, m(p.a), [.55, m(p.b)], m(p.d))); path(c, [T, B, [-e * .3, 0], [e * .5, 0], C]); fil(c, lin(c, 0, -l, 0, 0, m(p.b), [.4, m(p.c)], [.8, m(p.d)], m(p.d)));
    path(c, [T, C, [e * .5, 0], [e, 0], D]); fil(c, lin(c, 0, -l, 0, 0, m(p.d), [.7, m(p.e)], m(p.e)));
    if (b > 5) { path(c, [[-b * .2, -l * .62], [b * .34, -l * .5], [b * .42, -l * .3], [-b * .22, -l * .4]]); path2(c, [[-b * .7, -l * .36], [-b * .38, -l * .42], [-b * .36, -l * .2], [-b * .72, -l * .12]]); fil(c, al(m(p.a), .32)); c.beginPath(); c.moveTo(T[0], T[1]); c.lineTo(B[0], B[1]); c.lineTo(-e * .3, -l * .1); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.lineTo(C[0], C[1]); ink(c, al('#ffffff', (p.i || .62) * (1 - z)), Math.max(.8, b * .07)); }
    c.restore();
  };
  const path2 = (c, p) => { p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };
  /* a family of crystals: one leader, a few followers, small ones at the feet */
  const cluster = (c, R, x, y, h, n, p, o = {}) => {
    const z = o.z || 0, hz = o.hz || '#ffffff', ln = o.lean || 0; soft(c, x, y - h * .35, h * 1.05, z ? mix(p.g, hz, z) : p.g, .5 * (1 - z * .5)); const li = [];
    for (let i = 0; i < n; i++) { const s = i ? (i % 2 ? -1 : 1) : (R() - .5) * .3, q = i ? .34 + R() * .5 * (1 - i / n * .5) : 1, k = i ? .35 + (i / n) * .65 : 0; li.push([x + s * k * h * .42, y + R() * h * .03, h * q, h * (.085 + R() * .045) * (.6 + q * .5), ln + s * k * (.55 + R() * .35)]); }
    li.sort((a, b) => b[2] - a[2]); for (const q of li) crystal(c, q[0], q[1], q[2], q[3], q[4], p, z, hz);
    if (!o.bare) { const m = o.few ? 3 : 5 + (R() * 3 | 0); for (let i = 0; i < m; i++) { const u = (i + .5) / m * 2 - 1 + (R() - .5) * .2; crystal(c, x + u * h * .46, y + h * .035 + (1 - Math.abs(u)) * h * .03, h * (.1 + R() * .15), h * (.03 + R() * .022), u * .8 + (R() - .5) * .3, R() < .7 ? p : o.p2 || p, z, hz); } }
    if (o.tips) o.tips.push([li[0][0] + Math.sin(li[0][4]) * li[0][2] * .8, li[0][1] - Math.cos(li[0][4]) * li[0][2] * .8]);
  };
  const CR = { am: { a: '#f6e2ff', b: '#d3a4ff', c: '#a86cf0', d: '#7440cc', e: '#4e2a9c', g: '#b47cff' }, tu: { a: '#e8fff4', b: '#8cf0e0', c: '#3cc4cc', d: '#2388b0', e: '#1c5a94', g: '#5ce8e0' }, ro: { a: '#fff0ee', b: '#ffb4c8', c: '#f4749e', d: '#c8488c', e: '#8a2f80', g: '#ff8cb4' }, go: { a: '#fffbe0', b: '#ffe08c', c: '#ffb250', d: '#e07a50', e: '#a4486c', g: '#ffc870' } };
  /* rocks: a lump with planes; the light comes from the upper left */
  const rock = (c, R, x, y, W, H, p, z = 0, hz = '#ffffff') => {
    const m = q => mix(q, hz, z), n = 7, t = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; t.push([x + u * W * (.96 + R() * .06), y - H * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), .6) * (.78 + R() * .3)]); }
    path(c, [[x - W, y], ...t, [x + W, y]]); fil(c, lin(c, x - W * .6, y - H, x + W * .4, y, m(p.r0), [.5, m(p.r1)], m(p.r2)));
    c.beginPath(); for (let i = 1; i < n; i += 1 + (R() * 2 | 0)) { const a = t[i], b = t[i + 1], q = a[0] + W * (.02 + R() * .1), e = y - H * R() * .4; path2(c, [a, b, [b[0] + W * .04, e], [q, e + H * .16]]); } fil(c, al(m(p.r2), .38)); c.beginPath(); for (let i = 1; i < n - 1; i += 2) { const a = t[i], b = t[i + 1]; path2(c, [a, b, [(a[0] + b[0]) / 2 - W * .05, a[1] + H * (.12 + R() * .16)]]); } fil(c, al(m(mix(p.r0, '#ffffff', .3)), .5));
  };
  const spike = (R, x, y, l, b) => [[x - b, y], [x - b * .52, y + l * .3], [x - b * .24, y + l * .62], [x - b * .04, y + l], [x + b * .1, y + l * .98], [x + b * .3, y + l * .55], [x + b * .6, y + l * .26], [x + b, y]];
  /* cushions of moss that glow a little: [x, y, size] */
  const glowMoss = (c, R, pts, r, col) => { for (const [x, y, k = 1] of pts) soft(c, x, y - r * .3, r * 3.6 * k, col[1], .4, .55);
    for (const [x, y, k = 1] of pts) { const W = r * 1.7 * k * (.8 + R() * .5), H = r * .85 * k * (.8 + R() * .5), t = [], n = 9; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; t.push([x + u * W, y - H * Math.pow(1 - u * u, .55) * (i % 2 ? .82 : 1.08) - 1]); } flow(c, [...t, [x + W * .6, y + H * .34], [x, y + H * .2], [x - W * .5, y + H * .38]]); fil(c, lin(c, x - W * .3, y - H, x + W * .2, y + H * .3, mix(col[1], col[0], .45), [.5, col[1]], col[2])); }
    c.beginPath(); for (const [x, y, k = 1] of pts) for (let i = 0; i < 9; i++) { const X = x + (R() * 2 - 1) * r * 1.3 * k, Y = y - r * k * R() * .5; c.moveTo(X, Y); c.lineTo(X + r * .06, Y - r * .3); } ink(c, al(col[2], .7), Math.max(1, r * .1)); c.beginPath(); for (const [x, y, k = 1] of pts) for (let i = 0; i < 6; i++) { const X = x + (R() * 2 - 1) * r * 1.4 * k, Y = y - r * k * (.55 + R() * .7), q = r * (.07 + R() * .08); c.moveTo(X + q, Y); c.arc(X, Y, q, 0, TAU); } fil(c, col[0]); };
  const shroom = (c, x, y, h, p, lean = 0) => { const X = x + lean * h * .3, r = h * .42; soft(c, X, y - h * .8, h * 1.1, p[1], .5); c.beginPath(); c.moveTo(x - h * .09, y); c.quadraticCurveTo(x - h * .02, y - h * .4, X - h * .06, y - h * .78); c.lineTo(X + h * .07, y - h * .78); c.quadraticCurveTo(x + h * .09, y - h * .4, x + h * .11, y); c.closePath(); fil(c, lin(c, x - h * .1, 0, x + h * .1, 0, '#fff4ea', '#b48ccc'));
    c.beginPath(); c.moveTo(X - r, y - h * .72); c.bezierCurveTo(X - r * 1.02, y - h * 1.02, X - r * .4, y - h * 1.16, X, y - h * 1.16); c.bezierCurveTo(X + r * .4, y - h * 1.16, X + r * 1.02, y - h * 1.02, X + r, y - h * .72); c.quadraticCurveTo(X, y - h * .6, X - r, y - h * .72); c.closePath(); fil(c, lin(c, X - r, y - h * 1.1, X + r * .6, y - h * .65, p[0], [.5, p[1]], p[2])); c.beginPath(); for (const [u, v, q] of [[-.4, .95, .1], [.15, 1.04, .08], [.5, .86, .07], [-.08, .82, .07]]) { c.moveTo(X + u * r + q * h, y - v * h); c.ellipse(X + u * r, y - v * h, q * h, q * h * .7, 0, 0, TAU); } fil(c, 'rgba(255,255,255,.75)'); };
  const ladder = (c, x0, y0, x1, y1, b, col) => { const l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * b, ny = (x1 - x0) / l * b, n = Math.round(l / (b * 1.5)); c.beginPath(); for (const s of [-1, 1]) { c.moveTo(x0 + nx * s, y0 + ny * s); c.lineTo(x1 + nx * s * .85, y1 + ny * s * .85); } for (let i = 1; i < n; i++) { const t = i / n, X = x0 + (x1 - x0) * t, Y = y0 + (y1 - y0) * t; c.moveTo(X - nx, Y - ny); c.lineTo(X + nx, Y + ny); } ink(c, col[1], b * .55); ink(c, col[0], b * .3); };
  const PAL = [
    { wall: ['#2a3a7a', '#3a569c', '#5a90c4'], v1: '#8ccbe0', v2: '#5684c4', glow: '#d0fff0', deep: '#26306e', r0: '#b8b4e4', r1: '#6c74b8', r2: '#3a3f86', path: ['#f2e2ee', '#b4a4d4'], lake: ['#a8f0e4', '#4fb8c8', '#2c6ea4'], big: ['am', 'tu', 'ro'], arch: 'ro' },
    { wall: ['#3a2f78', '#5a479c', '#9468bc'], v1: '#e2a2cc', v2: '#9768c0', glow: '#ffe0d2', deep: '#33276c', r0: '#d8b4dc', r1: '#8a68ac', r2: '#4c3a84', path: ['#ffe8dc', '#cda0c4'], lake: ['#f8c8dc', '#9a88d4', '#4c58a8'], big: ['tu', 'ro', 'am'], arch: 'tu' },
    { wall: ['#1d4478', '#276c98', '#4aa4b0'], v1: '#80d0c0', v2: '#3c94ac', glow: '#f2ffca', deep: '#1d3a70', r0: '#acd0d8', r1: '#5c8cb0', r2: '#2f4f88', path: ['#fbf0d8', '#a8bcc4'], lake: ['#d4f4d0', '#58b4b8', '#2a6a98'], big: ['ro', 'am', 'tu'], arch: 'am' },
  ];
  /* the water at our feet is turquoise in every palette: rim, shallow, deep, bottom */
  const POOL = ['#a4f8e6', '#3fb6bd', '#237a9c', '#1b3a72'];
  const MOSS = [['#f4ffc0', '#a8f08c', '#3fa88a'], ['#e0fff0', '#7cf0c0', '#2a94a0'], ['#fff4b0', '#d4e870', '#5aa06c']], SHR = [['#fff0c8', '#ff9c8c', '#c84c8c'], ['#e4fff8', '#74dce8', '#3a78c8'], ['#ffe8ff', '#d88cf4', '#7a48c0']], WOOD = ['#e8b088', '#6a4270'];
  /* one stalactite, added to the current path: it flares into the ceiling and swells a little on its way down */
  const stal = (c, x, y, l, b) => { c.moveTo(x - b * 2.1, y - b * .7); c.bezierCurveTo(x - b * 1.1, y - b * .3, x - b * .95, y + l * .12, x - b * .72, y + l * .3); c.bezierCurveTo(x - b * .66, y + l * .42, x - b * .4, y + l * .5, x - b * .36, y + l * .64); c.quadraticCurveTo(x - b * .2, y + l * .84, x, y + l); c.quadraticCurveTo(x + b * .16, y + l * .82, x + b * .34, y + l * .6); c.bezierCurveTo(x + b * .42, y + l * .46, x + b * .74, y + l * .36, x + b * .8, y + l * .24); c.bezierCurveTo(x + b * .98, y + l * .1, x + b * 1.2, y - b * .3, x + b * 2.2, y - b * .7); c.closePath(); };
  /* light and dark side of a stalactite, rings where the stone grew */
  const stalLight = (c, li, lt, dk) => {
    c.beginPath(); for (const [x, y, l, b] of li) { c.moveTo(x - b * 1.2, y - b * .4); c.bezierCurveTo(x - b * .8, y + l * .1, x - b * .62, y + l * .26, x - b * .5, y + l * .36); c.quadraticCurveTo(x - b * .24, y + l * .6, x - b * .05, y + l * .9); c.quadraticCurveTo(x - b * .1, y + l * .5, x - b * .14, y + l * .34); c.quadraticCurveTo(x - b * .3, y + l * .1, x - b * 1.2, y - b * .4); } fil(c, lt);
    c.beginPath(); for (const [x, y, l, b] of li) { c.moveTo(x + b * 1.5, y - b * .5); c.bezierCurveTo(x + b * .9, y, x + b * .84, y + l * .2, x + b * .72, y + l * .28); c.bezierCurveTo(x + b * .5, y + l * .42, x + b * .36, y + l * .5, x + b * .3, y + l * .62); c.quadraticCurveTo(x + b * .14, y + l * .8, x, y + l); c.quadraticCurveTo(x + b * .1, y + l * .5, x + b * .3, y + l * .26); c.quadraticCurveTo(x + b * .5, y + l * .05, x + b * 1.5, y - b * .5); } fil(c, dk);
    c.beginPath(); for (const [x, y, l, b] of li) for (const [v, q] of [[.3, .66], [.44, .52], [.6, .32], [.74, .2]]) { c.moveTo(x - b * q, y + l * v); c.quadraticCurveTo(x, y + l * v + b * .3, x + b * q, y + l * v - b * .04); } ink(c, dk, 1.6);
  };
  /* where a friend may stand: feet at x, y on sound ground, the body clear of lanterns, poles and secrets. o.ok(x, y, s) returns a merit, 0 where there is no ground */
  const places = (P0, w, sec, o) => {
    const clear = (x, y, s) => { const l = x - 75 * s, r = x + 75 * s, t = y - 165 * s, out = (X, Y) => Math.hypot(Math.max(l - X, 0, X - r), Math.max(t - Y, 0, Y - y)); return l > 3 && r < w - 3 && P0.every(p => { const k = p[2]; return out(p[0] + 40 * k, p[1] - 95 * k) > 52 * k && !(p[0] + 9 > l && p[0] - 9 < r && p[1] + 3 > t && p[1] - 150 * k < y); }) && sec.every(q => out(q[0], q[1]) > q[2]); }, li = [];
    for (let s = o.max || 1.1; s > .79; s -= .05) for (let y = o.y0 || 604; y <= (o.y1 || 748); y += 6) for (let x = w * .085; x <= w * .915; x += w < 1000 ? 4 : 9) { if (!clear(x, y, s)) continue; const m = o.ok(x, y, s); if (m > 0) li.push([x, y, +s.toFixed(2), m + s]); }
    li.sort((a, b) => b[3] - a[3]); const a = li[0]; if (!a) return []; const b = li.filter(q => Math.abs(q[0] - a[0]) > 85 * (a[2] + q[2])).sort((p, q) => q[3] + Math.min(.5, Math.abs(q[0] - a[0]) / w) - p[3] - Math.min(.5, Math.abs(p[0] - a[0]) / w))[0]; return [a, b].filter(Boolean).map(q => q.slice(0, 3));
  };
  let Z = null;
  WORLD({
    id: 'pechera', name: 'печера', air: 'sparks', night: '#4b53ab', glow: '#ffd27a',
    get z() { return Z; }, set z(v) { Z = v; },
    paint(c, w, h, R) {
      c.lineCap = c.lineJoin = 'round'; const rr = (a, b) => a + R() * (b - a), pk = a => a[R() * a.length | 0], p = pk(PAL), wide = w > 1000, thin = w < 700, z = Z = { tips: [], drips: [], lake: [], pool: [] }, HZ = 552, side = R() < .5 ? -1 : 1;
      const k1 = CR[p.big[0]], k2 = CR[p.big[1]], k3 = CR[p.big[2]], ms = pk(MOSS), sr = pk(SHR), hz = mix(p.v1, p.glow, .3);
      /* the path of the lanterns along the shore: a long, lazy wave */
      const st = thin ? rr(.86, .96) : rr(1.02, 1.24), landings = () => places(posts, w, [], { y0: 734, y1: 746, max: thin ? .95 : 1.05, ok: (x, y, s) => { const e = Math.abs(x / w - .5); return 1 + (y - 734) / 60 + (wide ? .3 * Math.min(1, e / .3) : 0); } }).sort((q, e) => q[0] - e[0]); let ph, posts, quay;
      for (let k = 0; k < 12; k++) { ph = R() * TAU; posts = []; for (let i = 0; i < 8; i++) { const y = 634 + 38 * Math.sin(ph + i * st) + rr(-5, 5); posts.push([w * (.085 + .8 * i / 7) + (wide ? rr(-20, 20) : rr(-2, 2)), y, (.8 + (y - 592) / 90 * .22) * (thin ? .92 : 1.02)]); } quay = landings(); if (quay.length > (thin ? 0 : 1)) break; }
      const yy = i => 636 + 38 * Math.sin(ph + i * st), a = [[-w * .16, yy(-2.2)], [-w * .035, yy(-1.1)], ...posts.map(q => [q[0] + 4, q[1] + 2]), [w * 1.0, yy(8.1)], [w * 1.12, yy(9.2)]], road = x => { let i = 0; while (i < a.length - 2 && a[i + 1][0] < x) i++; const t = Math.max(0, Math.min(1, (x - a[i][0]) / (a[i + 1][0] - a[i][0]))), g = j => { const u = a[Math.max(0, j - 1)], v = a[Math.min(a.length - 1, j + 1)]; return (v[1] - u[1]) / (v[0] - u[0]) * (a[i + 1][0] - a[i][0]); }, t2 = t * t, t3 = t2 * t; return a[i][1] * (2 * t3 - 3 * t2 + 1) + g(i) * (t3 - 2 * t2 + t) + a[i + 1][1] * (3 * t2 - 2 * t3) + g(i + 1) * (t3 - t2); };
      const lamp = (x, y) => Math.min(...posts.map(q => Math.hypot(x - q[0] - 40 * q[2], y - q[1] + 95 * q[2])));
      /* quay: two flat landings of rock in front of the path, where somebody can stand */
      /* the arch of crystal stands between the cart and the stone egg and frames the light at the end of the cave */
      const ax = w * (thin ? .5 + rr(-.02, .02) : .5 + side * rr(-.02, .045)), aw = thin ? w * .8 : w < 1000 ? 440 : w > 1800 ? 560 : 500, ah = thin ? 206 : w < 1000 ? 216 : 232;
      const vs = [ax + rr(-14, 14)]; if (wide) vs.push(w * (side < 0 ? rr(.84, .9) : rr(.1, .16))); if (w > 1800) vs.push(w * (side < 0 ? rr(.12, .18) : rr(.82, .88)));
      c.fillStyle = lin(c, 0, 0, 0, 640, p.wall[0], [.5, p.wall[2]], [.85, mix(p.wall[2], p.glow, .7)], p.glow); c.fillRect(0, 0, w, h); vs.forEach((x, i) => soft(c, x, 500, i ? 250 : 360, mix(p.glow, '#ffffff', .4), .95, .8));
      /* veils of rock, one behind the other: a ceiling, pillars that hold it, a few faint teeth in families */
      const veil = (Y, amp, col, cols, len, fam, sh) => {
        const f = R() * 9, g = R() * 9, ce = x => { let y = Y + amp * (Math.sin(x / 210 + f) * .6 + Math.sin(x / 83 + g) * .4); for (const v of vs) y -= amp * 1.5 * Math.exp(-Math.pow((x - v) / 230, 2)); return y; }, F = lin(c, 0, 0, 0, HZ + 20, p.wall[0], [.45, mix(p.wall[1], col, .4)], mix(col, p.glow, .12));
        for (const [X, b] of cols) { const T0 = ce(X) - 46, L = [], G1 = []; for (let i = 0; i <= 14; i++) { const y = T0 + (HZ + 26 - T0) * i / 14, u = i / 14 * 2 - 1.12, q = b * (.4 + (u < 0 ? 2.1 : 1) * Math.pow(Math.abs(u), 2.6)) + rr(-1, 1) * b * .05; L.push([X - q, y]); G1.unshift([X + q, y]); }
          path(c, [...L, ...G1]); fil(c, F); c.save(); path(c, [...L, ...G1]); c.clip(); c.fillStyle = lin(c, X - b * 2.4, 0, X + b * 2.4, 0, al(sh, 0), [.36, al(sh, .5)], [.5, al(sh, .1)], [.72, al(p.deep, .3)], al(p.deep, 0)); c.fillRect(X - b * 4, T0, b * 8, HZ - T0 + 30); c.beginPath(); for (let i = 0; i < 6; i++) { const x0 = X + rr(-.36, .3) * b, y0 = T0 + rr(40, 90), y1 = HZ - rr(10, 60); c.moveTo(x0 + (x0 - X) * 1.5, y0); c.quadraticCurveTo(x0, (y0 + y1) / 2, x0 + (x0 - X) * .8, y1); } ink(c, al(p.deep, .16), 3); c.restore(); }
        c.beginPath(); c.moveTo(-20, -20); for (let x = -20; x <= w + 30; x += 14) c.lineTo(x, ce(x) + rr(-2, 2)); c.lineTo(w + 30, -20); c.closePath(); const T1 = []; for (let i = 0; i < fam; i++) { const X = w * (i + rr(.1, .9)) / fam, l = len * rr(.7, 1.1); T1.push([X, ce(X) - 4, l, l * .13 + 4]); for (let k = 0, m = 2 + R() * 3 | 0; k < m; k++) { const x = X + (k % 2 ? 1 : -1) * (16 + k * 13) * rr(.7, 1.2), q = l * rr(.22, .5); T1.push([x, ce(x) - 3, q, q * .13 + 3]); } } for (const q of T1) stal(c, ...q); fil(c, F);
        stalLight(c, T1.filter(q => q[2] > len * .5), al(sh, .22), al(p.deep, .08));
      };
      const cl = (n, b0, b1) => Array.from({ length: n }, (_, i) => { let x = w * (i + rr(.15, .85)) / n; for (const v of vs) if (Math.abs(x - v) < aw * .56) x = v + (x < v ? -1 : 1) * aw * rr(.56, .64); return [x, rr(b0, b1)]; });
      veil(388, 26, p.v1, cl(thin ? 2 : w / 380 | 0, 16, 28), 58, Math.round(w / 260), '#ffffff'); c.fillStyle = lin(c, 0, 380, 0, 560, al(p.glow, 0), al(p.glow, .5)); c.fillRect(0, 380, w, 180);
      /* giants in the haze, then the second veil */
      const G2 = []; vs.forEach((v, i) => { G2.push([v + rr(-46, 46), rr(100, 140) * (thin ? .8 : 1), [k2, k3, k1][i], .55]); if (!thin) G2.push([v + (R() < .5 ? -1 : 1) * rr(120, 170), rr(60, 90), [k3, k1, k2][i], .5]); });
      const seed2 = G2.map(() => R() * 1e9 | 0), giants = g => G2.forEach((q, i) => cluster(g, seeded(seed2[i]), q[0], HZ + 4, q[1], 6, q[2], { z: q[3], hz, few: 1 })); giants(c);
      veil(300, 34, p.v2, cl(thin ? 1 : w / 620 | 0, 30, 44), 84, Math.round(w / 480) + 1, p.glow);
      /* a shaft of light from a crack in the roof */
      const bx = vs[0], bd = side * (thin ? 110 : 210); for (const [o1, o2, q] of [[-26, 30, .2], [-8, 16, .2], [34, 44, .13]]) { path(c, [[bx + bd + o1 * .5, -10], [bx + bd + o2 * .5, -10], [bx + o2 * 3, HZ], [bx + o1 * 3, HZ]]); fil(c, lin(c, 0, 0, 0, HZ, al(p.glow, 0), [.25, al(p.glow, q * .4)], [.75, al(p.glow, q)], al(p.glow, q * .4))); }
      const sa = R() * 1e9 | 0, ka = CR[p.arch], gate = g => arch(g, seeded(sa), ax, HZ + 6, aw, ah, ka, hz, thin); z.tips.push(...gate(c));
      return shore(c, w, R, p, z, { rr, pk, wide, thin, HZ, side, k1, k2, k3, ms, sr, hz, posts, road, lamp, vs, giants, gate, quay, ax, aw, ah });
    },
    live(c, w, h, t) {
      if (!Z) return; c.beginPath(); for (const [x, y, l, k] of Z.lake) { const q = Math.sin(t * .9 + k * 7), L = l * (.6 + .4 * q); c.moveTo(x - L, y); c.quadraticCurveTo(x, y + 2 * q, x + L, y); } ink(c, 'rgba(255,255,255,.55)', 2);
      c.beginPath(); for (const [x, y, l, k] of Z.pool) { const q = Math.sin(t * 1.1 + k * 9), L = l * (.55 + .45 * q), X = x + Math.sin(t * .5 + k * 5) * 6; c.moveTo(X - L, y); c.quadraticCurveTo(X, y + 3 * q, X + L, y); } ink(c, 'rgba(255,226,170,.5)', 2.4);
      Z.tips.forEach((s, i) => { const q = Math.max(0, Math.sin(t * 1.3 + i * 2.4)); if (q > .15) { c.beginPath(); star4(c, s[0], s[1], 5 + 11 * q); c.globalAlpha = q; fil(c, '#ffffff'); c.globalAlpha = 1; } });
      for (const [x, y, e, k] of Z.drips) { const q = (t * .28 + k) % 1; if (q < .35) { const Y = y + (e - y) * Math.pow(q / .35, 2); c.beginPath(); c.ellipse(x, Y, 2.2, 5, 0, 0, TAU); fil(c, '#e8ffff'); } else if (q < .75) { const u = (q - .35) / .4; c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(x, e, 4 + u * 30, 1.2 + u * 7, 0, 0, TAU); ink(c, '#ffffff', 2); c.globalAlpha = 1; } }
    },
  });
  /* a gate of living crystal: a band of facets bent into an arch, crystals growing out of it, light inside. Returns where it twinkles */
  const arch = (c, R, x, y, W, H, k, hz, thin) => {
    const n = 15, rx = W / 2, sk = (R() < .5 ? -1 : 1) * rx * (.06 + R() * .06), th = W * (thin ? .074 : .084), z = .1, m = q => mix(q, hz, z), f = R() * 9, B = u => 1.25 - .5 * Math.sin(P * u) + .14 * Math.sin(u * 9 + f), at = (a, d) => [x + Math.cos(a) * (rx + d * th) + sk * Math.sin(a), y - Math.pow(Math.max(0, Math.sin(a)), .8) * (H + d * th)], tips = [];
    soft(c, x, y - H * .5, W * .84, k.g, .6, .74); soft(c, x, y - H * .28, W * .5, '#ffffff', .5, .8);
    const A = [], O = [], M = [], I = []; for (let i = 0; i <= n; i++) { const u = i / n, a = P - P * u + (i && i < n ? (R() - .5) * .11 : 0), b = B(u); A.push(a); O.push(at(a, (.42 + R() * .42) * b)); M.push(at(a, (-.12 + R() * .24) * b)); I.push(at(a, (-.55 - R() * .22) * b)); }
    /* families of crystals growing outwards and up, bare stone between them */
    const sp = []; for (const [u0, q] of [[.13, .8], [.31, 1.15], [.52, .92], [.7, 1.2], [.88, .75]]) { const u = u0 + (R() - .5) * .07, L = th * q * (thin ? 1.4 + R() * .5 : 1.75 + R() * .6), m1 = 2 + R() * 3 | 0; for (let j = 0; j <= m1; j++) { const v = u + (j ? (j % 2 ? 1 : -1) * (.022 + .017 * j) : 0), a = P - P * v, e = at(a, .16), nr = Math.atan2(Math.cos(a) * H, Math.sin(a) * rx), l = j ? L * (.3 + R() * .42) : L; sp.push([e[0], e[1], l, l * (j ? .19 : .15) + 2, nr * .78 + (j ? (v - u) * 6 : 0) + (R() - .5) * .16, !j]); } }
    sp.sort((a, b) => b[2] - a[2]); for (const q of sp) { crystal(c, q[0], q[1], q[2], q[3], q[4], k, z, hz); if (q[5]) tips.push([q[0] + Math.sin(q[4]) * q[2] * .84, q[1] - Math.cos(q[4]) * q[2] * .84]); }
    /* the band itself: outer facets catch the light, inner ones glow */
    const T = [k.a, k.b, k.c, k.d, k.e]; for (let i = 0; i < n; i++) { const a = (A[i] + A[i + 1]) / 2, l = Math.max(0, -(Math.cos(a) * .72) + Math.sin(a) * .5), o = m(mix(T[3], T[0], Math.min(1, l * .85 + R() * .24))), e = m(mix(T[2], T[1], Math.max(0, Math.min(1, .5 + Math.cos(a) * .5 + (R() - .5) * .4)))), q = R() < .5;
      path(c, [O[i], O[i + 1], q ? M[i + 1] : M[i]]); fil(c, o); path(c, q ? [O[i], M[i + 1], M[i]] : [O[i + 1], M[i + 1], M[i]]); fil(c, mix(o, m(T[3]), .22 + R() * .2)); path(c, [M[i], M[i + 1], I[i + 1], I[i]]); fil(c, lin(c, (M[i][0] + M[i + 1][0]) / 2, (M[i][1] + M[i + 1][1]) / 2, (I[i][0] + I[i + 1][0]) / 2, (I[i][1] + I[i + 1][1]) / 2, m(mix(T[3], T[2], .5)), e)); }
    c.beginPath(); for (const q of [O, M]) q.forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); for (let i = 1; i < n; i++) { c.moveTo(O[i][0], O[i][1]); c.lineTo(M[i][0], M[i][1]); c.lineTo(I[i][0], I[i][1]); } ink(c, 'rgba(255,255,255,.45)', 1.6); path(c, I, 0); ink(c, al('#ffffff', .35), 9); path(c, I, 0); ink(c, '#fffdf0', 2.6);
    for (const s of [-1, 1]) { const g = R() < .5 ? .5 : .36; cluster(c, R, x + s * (rx + th * .1), y + 4, H * (thin ? .8 : 1) * g, 6, k, { z, hz, few: 1, lean: s * .16 }); }
    return tips.sort((a, b) => a[1] - b[1]).slice(0, 3);
  };
  const shore = (c, w, R, p, z, o) => {
    const { rr, pk, wide, thin, HZ, side, k1, k2, k3, ms, sr, hz, posts, road, lamp, vs, giants, gate, quay, ax, aw } = o;
    /* middle distance: a rock stack that carries the stone egg, a trestle with the little railway */
    const spot = (y, x0, x1, bad = []) => { let b = [-1e9, 0]; for (let x = x0; x <= x1; x += 9) { const f = Math.min(lamp(x, y), 140) - Math.abs((x - x0) / (x1 - x0) - .5) * 8 - (thin ? 0 : Math.max(0, aw * .5 + 70 - Math.abs(x - ax)) * (w < 1000 ? .12 : .7)); if (f > b[0]) b = [f, x]; } return b[1]; };
    const dk = thin ? 440 : 470, cx = side < 0 ? spot(dk - 20, w * .1, w * .42) : spot(dk - 20, w * .58, w * .9), gy = thin ? 412 : 436, gx = side < 0 ? spot(gy, w * .56, w * .92) : spot(gy, w * .08, w * .44), e0 = side < 0 ? -30 : w + 30, e1 = cx - side * Math.min(w * .13, 150);
    const mid = g => {
      const Q = seeded(o.posts.length + (gx | 0)), W = thin ? 58 : 84;
      /* trestle */
      const x0 = Math.min(e0, e1), x1 = Math.max(e0, e1), n = Math.max(2, Math.round((x1 - x0) / 74)); rock(g, Q, e1, HZ + 8, W * .8, HZ - dk - 2, p, .2, hz); g.beginPath(); for (let i = 0; i <= n; i++) { const X = x0 + (x1 - x0) * i / n; g.moveTo(X - 3, dk + 8); g.lineTo(X - 11, HZ + 4); g.moveTo(X + 3, dk + 8); g.lineTo(X + 11, HZ + 4); g.moveTo(X - 7, dk + 40); g.lineTo(X + 7, dk + 40); if (i < n) { const s = (x1 - x0) / n; g.moveTo(X + 6, dk + 12); g.lineTo(X + s - 9, HZ - 8); g.moveTo(X + s - 6, dk + 12); g.lineTo(X + 9, HZ - 8); } } ink(g, mix(WOOD[1], hz, .2), 5); ink(g, mix(WOOD[0], hz, .15), 2);
      g.beginPath(); g.moveTo(x0, dk + 7); g.lineTo(x1, dk + 7); ink(g, mix(WOOD[1], hz, .15), 9); g.beginPath(); for (let X = x0 + 4; X < x1; X += 13) { g.moveTo(X, dk + 5); g.lineTo(X + 8, dk + 5); } ink(g, WOOD[0], 4.5); g.beginPath(); g.moveTo(x0, dk - 1); g.lineTo(x1, dk - 1); ink(g, mix(p.r2, '#241a50', .3), 3.6); ink(g, '#e4e8ff', 1.3);
      /* stack */
      rock(g, Q, gx + W * .5, HZ + 6, W * .8, (HZ - gy) * .55, p, .16, hz); rock(g, Q, gx - W * .15, HZ + 8, W, HZ - gy - 22, p, .1, hz);
      cluster(g, Q, gx + W * .78, HZ - (HZ - gy) * .42, W * .75, 5, k3, { z: .08, hz, lean: .25 });
    };
    mid(c);
    /* a ladder from the water to the stone egg */
    { const W = thin ? 58 : 84, lx = gx + (side < 0 ? -1 : 1) * W * .66; { const k = thin ? .5 : .62; path(c, [[gx - 62 * k, gy + 31 * k], [gx - 20 * k, gy + 25 * k], [gx + 34 * k, gy + 26 * k], [gx + 64 * k, gy + 33 * k], [gx + 84 * k, gy + 62 * k], [gx + 112 * k, gy + 104 * k], [gx + 20 * k, gy + 110 * k], [gx - 104 * k, gy + 100 * k], [gx - 80 * k, gy + 60 * k]]); fil(c, lin(c, gx - 60 * k, gy + 20 * k, gx + 50 * k, gy + 80 * k, mix(p.r0, '#ffffff', .2), [.5, p.r1], p.r2)); glowMoss(c, R, [[gx - 60 * k, gy + 44 * k, .8], [gx + 58 * k, gy + 42 * k, .7]], 12, ms); } ladder(c, lx + (side < 0 ? -16 : 16), HZ + 2, lx, gy + 30, 7, WOOD); }
    /* the lake with everything mirrored in it */
    const ed = x => road(x) - 34; c.save(); c.beginPath(); c.moveTo(-9, HZ); c.lineTo(w + 9, HZ); c.lineTo(w + 9, 760); c.lineTo(-9, 760); c.closePath(); c.clip(); c.fillStyle = lin(c, 0, HZ, 0, 730, p.lake[0], [.4, p.lake[1]], p.lake[2]); c.fillRect(0, HZ, w, 210);
    vs.forEach(v => soft(c, v, HZ, 190, mix(p.glow, '#ffffff', .4), .8, .5)); c.save(); c.globalAlpha = .62; c.translate(0, HZ * 1.82 + 2); c.scale(1, -.82); if (!wide) giants(c); gate(c); mid(c); c.restore(); c.fillStyle = lin(c, 0, HZ, 0, 740, al(p.lake[0], .1), [.5, al(p.lake[1], .5)], al(p.lake[2], .92)); c.fillRect(0, HZ, w, 210);
    c.beginPath(); for (let i = 0; i < w / 9; i++) { const u = R(), y = HZ + 3 + u * u * 110, l = 8 + u * 46 * R(), x = R() * w; c.moveTo(x - l, y); c.quadraticCurveTo(x, y + 1.5, x + l, y); } ink(c, 'rgba(255,255,255,.26)', 1.7); c.beginPath(); for (let i = 0; i < w / 26; i++) { const v = pk(vs), u = R(), y = HZ + 3 + u * 60, l = 6 + R() * 22, x = v + (R() + R() - 1) * (60 + u * 80); c.moveTo(x - l, y); c.lineTo(x + l, y); } ink(c, al(mix(p.glow, '#ffffff', .6), .8), 2.2); c.restore();
    for (let i = 0; i < 7; i++) { const x = R() * w, y = HZ + 8 + R() * 40; if (ed(x) > y + 12) z.lake.push([x, y, rr(14, 34), R()]); } c.beginPath(); c.moveTo(0, HZ); c.lineTo(w, HZ); ink(c, al(mix(p.glow, '#ffffff', .5), .55), 2.4);
    /* families of crystals behind the path: masses with calm water between them */
    const free = X => Math.min(...posts.map(q => Math.abs(X - q[0] - 30 * q[2]))), ms1 = [[side < 0 ? .93 : .07, 1, k1]]; if (thin) ms1[0][1] = .7; ms1.push([side < 0 ? .05 : .95, thin ? .5 : .68, k2]); if (wide) ms1.push([side < 0 ? .74 : .26, .4, k3]); if (w > 1800) ms1.push([side < 0 ? .3 : .7, .5, k1]);
    for (const [u, s, k] of ms1) { let x = u * w, b = -1; for (let X = u * w - w * .04; X <= u * w + w * .04; X += 8) { const f = Math.min(free(X), 70); if (f > b) { b = f; x = X; } } const H = s * (thin ? 170 : 225) * rr(.92, 1.1), y = ed(x) + 16; rock(c, R, x, y + 14, H * .55, H * .16, p); cluster(c, R, x + rr(-6, 6), y, H, s > .6 ? 10 : 7, k, { p2: k3, lean: rr(-.1, .1) }); if (s > .9) cluster(c, R, x + (R() < .5 ? -1 : 1) * H * .5, y + 6, H * .42, 6, R() < .5 ? k : k3, { lean: rr(-.2, .2) }); }
    /* the shore itself */
    const top = []; for (let X = -20; X <= w + 20; X += 13) top.push([X, ed(X) + rr(-3, 4)]); c.beginPath(); c.moveTo(-20, 800); top.forEach(q => c.lineTo(q[0], q[1])); c.lineTo(w + 20, 800); c.closePath(); fil(c, lin(c, 0, 570, 0, 800, mix(p.r0, p.r1, .35), [.5, p.r1], mix(p.r1, p.r2, .75)));
    c.beginPath(); top.forEach((q, i) => i ? c.lineTo(q[0], q[1] + 3) : c.moveTo(q[0], q[1] + 3)); ink(c, al(p.r2, .35), 7); c.beginPath(); top.forEach((q, i) => i ? c.lineTo(q[0], q[1] - 1) : c.moveTo(q[0], q[1] - 1)); ink(c, 'rgba(255,255,255,.6)', 2.4);
    const hw = X => 25 * (1 + .09 * Math.sin(X * .05) + .08 * Math.sin(X * .021 + 2)) * (.86 + (road(X) - 590) / 90 * .24), rib = (d, k, col) => { const u = [], v = []; for (let X = -80; X <= w + 80; X += 9) { const Y = road(X) + 1, W1 = hw(X) * k; u.push([X, Y - W1 + d]); v.unshift([X, Y + W1 + d]); } flow(c, [...u, ...v]); fil(c, col); };
    rib(2, 1.08, al(p.r2, .3)); rib(0, 1, lin(c, 0, 570, 0, 710, p.path[0], mix(p.path[0], p.path[1], .55))); rib(-9, .42, 'rgba(255,255,255,.3)');
    /* flat stones trodden into it, then pebbles */
    c.beginPath(); for (let X = 8; X < w; X += rr(34, 70)) { const q = rr(9, 16), v = rr(-.6, .62), Y = road(X) + v * hw(X), n = 6, a0 = R(); for (let i = 0; i <= n; i++) { const a = (i / n + a0) * TAU, e = i % n ? .86 + .22 * Math.abs(Math.sin(i * 2.3 + X)) : 1; i ? c.lineTo(X + Math.cos(a) * q * e, Y + Math.sin(a) * q * .4 * e) : c.moveTo(X + Math.cos(a) * q * e, Y + Math.sin(a) * q * .4 * e); } } fil(c, al(mix(p.path[0], p.path[1], 1), .55)); ink(c, al('#ffffff', .3), 1.4);
    c.beginPath(); for (let i = 0; i < w / 8; i++) { const X = R() * w, Y = road(X) + rr(-.8, .85) * hw(X), q = rr(1.8, 4.6); c.moveTo(X + q, Y); c.ellipse(X, Y, q, q * .42, 0, 0, TAU); } fil(c, al(p.r2, .2));
    return cliff(c, w, R, p, z, { ...o, cx, dk, gx, gy, ed, hw, free });
  };
  /* the rock falls from the path into the turquoise water; the lanterns are mirrored there */
  const cliff = (c, w, R, p, z, o) => {
    const { rr, pk, wide, thin, HZ, side, k1, k2, k3, ms, sr, posts, road, vs, quay, cx, dk, gx, gy, ed, hw, free } = o, f1 = R() * 9, f2 = R() * 9;
    const lip = X => road(X) + hw(X) + 5 + 2.4 * Math.sin(X * .09) + 2 * Math.sin(X * .037 + 1), wl = X => 782 + 9 * Math.sin(X / 170 + f1) + 4 * Math.sin(X / 53 + f2), W0 = POOL.map((q, i) => mix(q, p.lake[Math.min(2, i)], i < 3 ? .14 : 0));
    c.fillStyle = lin(c, 0, 760, 0, 1000, W0[1], [.24, mix(W0[1], W0[2], .62)], [.55, mix(W0[2], W0[3], .45)], mix(W0[3], p.deep, .3)); c.fillRect(0, 756, w, 244);
    /* masses of rock, broad and narrow, some set back */
    const bl = []; let X0 = -40; while (X0 < w + 40) { const s = (R() < .4 ? rr(26, 46) : rr(62, 122)) * (thin ? .8 : 1); bl.push([X0, X0 + s, rr(-6, 8), R()]); X0 += s; }
    /* their shadow in the water comes first */
    path(c, [[-40, 770], ...bl.flatMap(([a, b, d, q]) => { const y = wl((a + b) / 2) + d, l = 30 + q * 34; return [[a + 4, y + l * .8], [(a + b) / 2, y + l], [b - 4, y + l * .7]]; }), [w + 60, 770]]); fil(c, lin(c, 0, 776, 0, 862, al(mix(p.r2, W0[3], .4), .7), al(mix(p.r2, W0[3], .4), 0)));
    path(c, [[-40, 640], ...bl.map(([a]) => [a, lip(a)]), [w + 60, 640], ...bl.map(([a, b, d]) => [a, wl(a) + d - 6]).reverse()]); fil(c, mix(p.r1, p.r2, .7));
    for (const [a, b, d, q] of bl) {
      const s = b - a, y0 = lip(a), y1 = lip(b), xm = a + s * (.3 + q * .4), ym = lip(xm), yb = wl((a + b) / 2) + d, H = yb - ym, br = 5 + q * 6, lt = mix(p.r0, p.r1, .42 + q * .4), e = (q * 7) % 1, st = ym + H * (.36 + e * .26);
      path(c, [[a, y0], [xm, ym], [b, y1], [b, yb - H * .1], [b - s * .12, yb], [a + s * .1, yb + 2], [a - 1, yb - H * .12]]); fil(c, lin(c, a, y0, a + s * .35, yb, lt, [.5, p.r1], [.84, mix(p.r1, p.r2, .62)], mix(p.r2, W0[1], .32)));
      /* planes: the side turned from the light, a slab that sticks out, a chip on the shoulder */
      path(c, [[xm, ym + br], [b, y1 + br], [b, yb - H * .1], [b - s * .12, yb], [xm + s * (.2 - e * .3), yb - H * .04], [xm - s * (.12 - e * .2), st]]); fil(c, al(p.r2, .3 + q * .14));
      if (s > 54 && e > .3) { const l = a + s * (.02 + e * .1), r = xm + s * (.2 + q * .2), y = st + H * (e - .3) * .5; path(c, [[l, y], [l + (r - l) * .4, y - 7], [r, y - 2], [r + 5, y + H * .26], [r - 4, yb - 2], [l + 4, yb], [l - 3, y + H * .2]]); fil(c, lin(c, l, y, r, yb, mix(p.r0, p.r1, .62 + e * .2), [.55, mix(p.r1, p.r2, .16)], mix(p.r1, p.r2, .75))); path(c, [[l, y], [l + (r - l) * .4, y - 7], [r, y - 2], [r - 1, y + 5], [l + (r - l) * .42, y + 1], [l + 1, y + 8]]); fil(c, al(mix(p.r0, '#ffffff', .2), .46)); }
      path(c, [[a, y0], [xm, ym], [b, y1], [b - 2, y1 + br * .8], [xm, ym + br], [a + 2, y0 + br * .9]]); fil(c, al(mix(p.r0, '#ffffff', .4), .78));
    }
    /* cracks, wet light from below, the line of the water */
    c.beginPath(); for (const [a, b, , q] of bl) { const s = b - a, x = a + s * (.55 + q * .3), y = lip(x) + 18 + q * 20; if (q > .35) { c.moveTo(x, y); c.lineTo(x + 5 - q * 8, y + 16); c.lineTo(x + 5, y + 28 + q * 20); } } ink(c, al(p.r2, .5), 1.6);
    const wy = []; for (let X = -30; X <= w + 40; X += 13) { const q = bl.find(e => X < e[1]) || bl[bl.length - 1]; wy.push([X, wl(X) + q[2] * .6 + 2 + 1.6 * Math.sin(X * .3)]); }
    path(c, [[-40, 712], [w + 40, 712], ...[...wy].reverse()]); fil(c, lin(c, 0, 712, 0, 790, al(W0[0], 0), al(W0[0], .32)));
    flow(c, wy, 0); ink(c, al(W0[0], .3), 8); flow(c, wy, 0); ink(c, al('#f4fff8', .62), 2);
    /* stones at the foot of the rock */
    for (let i = 0; i < w / 150; i++) { const X = w * (i + R()) / (w / 150), H = rr(9, 22), y = wl(X) + 6; rock(c, R, X, y, H * rr(1.3, 2), H, { r0: mix(p.r0, p.r1, .3), r1: mix(p.r1, p.r2, .3), r2: p.r2 }); c.beginPath(); c.ellipse(X, y + 1, H * 2, 2.6, 0, 0, TAU); ink(c, al('#f4fff8', .5), 1.6); }
    /* landings: a flat shelf of rock at the edge of the water, two steps up to the path */
    for (const [X, Y, s] of quay) {
      const W = 92 * s, y0 = Y - 21, y1 = Y + 13, yb = 806 + rr(-3, 4), yr = lip(X), e = R() * 9, rim = (u, v) => u * (1 + .05 * Math.sin(v * 3 + e)), front = [[X - rim(W * 1.02, 1), Y - 3], [X - rim(W * .82, 2), y1 - 1], [X - W * .3, y1 + 4], [X + W * .24, y1 + 5], [X + rim(W * .8, 3), y1], [X + rim(W * 1.04, 4), Y - 4]], n = Math.max(0, Math.round((y0 - yr - 4) / 25));
      soft(c, X, yb + 8, W * 1.7, W0[3], .5, .2);
      for (let i = 0; i < n; i++) { const t = i / n, y = yr + (y0 - yr) * t, b = W * (.27 + .2 * t + .03 * Math.sin(i * 2.6 + e)), h = (y0 - yr) / n; path(c, [[X - b * 1.06, y + h + 2], [X - b * 1.02, y + h * .36], [X + b, y + h * .36], [X + b * 1.08, y + h + 2]]); fil(c, lin(c, X - b, 0, X + b, 0, mix(p.r0, p.r1, .75), mix(p.r1, p.r2, .7))); path(c, [[X - b * .92, y], [X + b * .9, y - 1], [X + b * 1.03, y + h * .4], [X - b * 1.04, y + h * .44]]); fil(c, lin(c, X - b, y, X + b, y + h, mix(p.r0, '#ffffff', .3), mix(p.r0, p.r1, .4))); }
      path(c, [...front, [X + W * .9, yb - 6], [X + W * .56, yb + 2], [X + W * .1, yb - 3], [X - W * .4, yb + 3], [X - W * .86, yb - 5]]); fil(c, lin(c, X - W, y1, X + W * .7, yb, mix(p.r0, p.r1, .4), [.45, p.r1], p.r2)); path(c, [front[3], front[4], front[5], [X + W * .9, yb - 6], [X + W * .56, yb + 2], [X + W * .34, y1 + 20]]); fil(c, al(p.r2, .5)); path(c, [front[1], front[2], [X - W * .36, y1 + 22], [X - W * .4, yb + 3], [X - W * .62, yb - 2]]); fil(c, al(p.r2, .22));
      path(c, [...front, [X + W * .78, y0 + 1], [X + W * .3, y0 - 3], [X - W * .34, y0 - 2], [X - W * .8, y0 + 2]]); fil(c, lin(c, X - W, y0, X + W, y1, mix(p.path[0], '#ffffff', .3), [.6, mix(p.path[0], p.r0, .35)], mix(p.path[1], p.r0, .4))); path(c, front, 0); ink(c, 'rgba(255,255,255,.75)', 2.6);
      c.beginPath(); for (let i = 0; i < 7; i++) { const x = X + rr(-.7, .7) * W, y = Y + rr(-14, 8), q = rr(4, 11); c.moveTo(x - q, y); c.quadraticCurveTo(x, y + 3, x + q, y - 1); } ink(c, al(p.r2, .24), 1.8); c.beginPath(); c.moveTo(X - W * .94, yb - 4); c.quadraticCurveTo(X, yb + 9, X + W * .98, yb - 5); ink(c, al(W0[0], .4), 8); ink(c, al('#f4fff8', .9), 2.4);
      glowMoss(c, R, [[X - W * .84, Y - 6, .8], [X - W * .62, y1 + 12, .55]], 13, ms); if (R() < .6) shroom(c, X + W * .86, Y - 5, 34 * s, sr, .5); else cluster(c, R, X + W * .86, Y, 44 * s, 5, k2, { bare: 1 });
    }
    /* warm light of every lantern on the water, broken by the ripples; calm in between */
    c.save(); c.globalCompositeOperation = 'lighter'; for (const [x, y, s] of posts) { const X = x + 40 * s; soft(c, X, 846, 104 * s, '#ff9c4a', .3, .9); } c.restore();
    for (const [x, , s] of posts) { const X = x + 40 * s; c.beginPath(); for (let i = 0; i < 11; i++) { const Y = 806 + i * 9.5 + rr(-2, 2), l = 27 * s * Math.sin(P * (.2 + i / 14)) * rr(.55, 1.15), x0 = X + rr(-7, 7) * (1 + i * .1); c.moveTo(x0 - l, Y); c.quadraticCurveTo(x0, Y + 3.4, x0 + l, Y); c.quadraticCurveTo(x0, Y - 2.2, x0 - l, Y); } fil(c, lin(c, 0, 800, 0, 915, 'rgba(255,238,180,.85)', [.5, 'rgba(255,204,124,.5)'], 'rgba(255,170,96,.1)')); }
    c.beginPath(); for (let i = 0; i < w / 13; i++) { const u = R(), Y = 800 + u * u * 176, x = R() * w, l = 7 + u * 40 * R(); c.moveTo(x - l, Y); c.quadraticCurveTo(x, Y + 2, x + l, Y); } ink(c, al(W0[0], .2), 1.8);
    for (let i = 0; i < 6; i++) { const q = posts[(i * 3 + 1) % 8]; z.pool.push([q[0] + 40 * q[2] + rr(-16, 16), 814 + i * 15, rr(16, 30), R()]); }
    return life(c, w, R, p, z, { ...o, lip, wl, W0 });
  };
  const life = (c, w, R, p, z, o) => {
    const { rr, pk, wide, thin, HZ, side, k1, k2, k3, ms, sr, posts, road, quay, cx, dk, gx, gy, ed, hw, free, lip, wl, W0 } = o, f1 = R() * 9;
    /* small life of the shore */
    let nsh = 0; for (let X = w * .02; X < w * .98; X += rr(30, w > 1800 ? 64 : 50)) { const q = R(); if (Math.min(...posts.map(e => Math.abs(X - e[0]))) < 22) continue; const by = quay.some(e => Math.abs(X - e[0]) < 105 * e[2]); if (q < .28) glowMoss(c, R, [[X, ed(X) + 11, rr(.6, 1)], [X + rr(16, 28), ed(X + 20) + 12, rr(.5, .8)]], 13, ms); else if (q < .46) { if (!by) glowMoss(c, R, [[X, lip(X) + 5, rr(.8, 1.2)], [X + rr(14, 26), lip(X + 20) + 7, rr(.5, .8)]], 13, ms); } else if (q < .58 && nsh < w / 200) { nsh++; const s = rr(24, 36) * (thin ? .85 : 1), y = ed(X) + 12; shroom(c, X, y, s, sr, -.5); shroom(c, X + s * .7, y + 4, s * .62, sr, .6); shroom(c, X - s * .6, y + 5, s * .42, sr, -.8); } else if (q < .76 && !by) { const y = wl(X) + rr(0, 8); rock(c, R, X, y + 6, rr(18, 30), rr(10, 18), p); cluster(c, R, X, y - 3, rr(30, 52), 5, pk([k1, k2, k3]), { bare: 1 }); c.beginPath(); c.ellipse(X, y + 7, 34, 4, 0, 0, TAU); ink(c, al(W0[0], .6), 1.8); } }
    /* the near ceiling: a solid dark mass with three great stalactites, eight middling ones and nothing in the way of the numbers */
    const N = mix(p.wall[0], p.deep, .5), eg = thin ? 92 : 250, fr = x => { const u = Math.min(x, w - x) / eg; return 50 + 124 * Math.exp(-u * u * 1.5) + 9 * Math.sin(x / 71 + f1) + 6 * Math.sin(x / 31); }, Fn = lin(c, 0, 0, 0, 340, N, mix(p.wall[1], N, .35)); c.beginPath(); c.moveTo(-20, -20); for (let x = -20; x <= w + 20; x += 10) c.lineTo(x, fr(Math.max(0, Math.min(w, x)))); c.lineTo(w + 20, -20); c.closePath();
    const sp = [], sx = u => side < 0 ? u : w - u, add = (x, l, b) => sp.push([x, fr(x) - 6, l, b]); add(sx(thin ? 26 : 92), thin ? 150 : 196, thin ? 17 : 27); add(sx(w - (thin ? 30 : 74)), thin ? 118 : 158, thin ? 15 : 24); add(sx(thin ? 74 : 226), thin ? 92 : 128, thin ? 12 : 19);
    for (const [s, u, l] of [[0, 8, .5], [0, 158, .46], [0, 296, .5], [0, 372, .3], [1, 6, .44], [1, 146, .5], [1, 214, .36], [1, 318, .3]]) { const x = sx(s ? w - u * eg / 250 : u * eg / 250) + rr(-5, 5), q = 130 * l * (thin ? .8 : 1) * rr(.85, 1.15); add(x, q, q * .12 + 4); } if (wide) for (const u of [.36, .47, .63]) add(w * (u + rr(-.03, .03)), rr(18, 30), 6);
    for (const q of sp) stal(c, ...q); fil(c, Fn); stalLight(c, sp.slice(0, 3), al(p.wall[2], .34), al(p.deep, .5)); stalLight(c, sp.slice(3, 11), al(p.wall[2], .24), al(p.deep, .32));
    for (const s of sp.slice(0, 11)) if (z.drips.length < 3 && ed(s[0]) > HZ + 24 && Math.abs(s[0] - gx) > 90 && Math.abs(s[0] - cx) > 90 && R() < .6) z.drips.push([s[0], s[1] + s[2], HZ + rr(10, 18), R()]);
    /* the water grows dark towards us; clusters of light on small rocks at the sides */
    c.fillStyle = lin(c, 0, 850, 0, 1000, al(p.deep, 0), al(p.deep, .6)); c.fillRect(0, 850, w, 150);
    const dim = (k, t = .16) => ({ ...Object.fromEntries(Object.entries(k).map(([e, v]) => [e, mix(v, p.deep, t)])), i: .5 }), dp = { r0: mix(p.r0, p.deep, .2), r1: mix(p.r1, p.deep, .35), r2: mix(p.r2, p.deep, .5) };
    for (const s of [-1, 1]) { const X = s < 0 ? 0 : w, main = s === side, k = main ? k2 : k1, H = thin ? (main ? 132 : 104) : main ? 214 : 158, col = main ? k.c : sr[1]; soft(c, X, 950, H * 1.9, col, .42, .5);
      c.beginPath(); for (let i = 0; i < 9; i++) { const Y = 926 + i * 8, l = H * rr(.2, .5), x = X - s * H * rr(.5, 1.5); c.moveTo(x - l, Y); c.quadraticCurveTo(x, Y + 3, x + l, Y); } ink(c, al(k.b, .4), 2.2);
      rock(c, R, X - s * H * .1, 1016, H * 1.1, H * .5, dp); rock(c, R, X - s * H * .95, 1014, H * .42, H * .24, dp);
      if (main) { cluster(c, R, X - s * H * .24, 1002 - H * .24, H, 8, dim(k), { p2: dim(k3), lean: -s * .2, tips: z.tips }); shroom(c, X - s * H * .98, 996 - H * .1, H * .32, sr, -s * .4); shroom(c, X - s * H * .82, 998 - H * .12, H * .2, sr, s * .5); }
      else { for (const [u, v, q, l] of [[.62, .34, .5, -.5], [.12, .42, .92, .3], [.36, .4, .7, -.2], [.86, .16, .34, -.7], [.5, .24, .3, .5]]) shroom(c, X - s * H * u, 1000 - H * v, H * q, sr, -s * l); cluster(c, R, X - s * H * 1.12, 1006 - H * .1, H * .34, 5, dim(k3), { bare: 1 }); }
      glowMoss(c, R, [[X - s * H * .34, 1000 - H * .16, 1.1], [X - s * H * .74, 1004 - H * .08, .9]], thin ? 14 : 19, ms.map(q => mix(q, p.deep, .2))); }
    return { posts, moon: null, pals: quay, secrets: [{ id: 'pechera1', x: gx, y: gy, k: thin ? .5 : .62, ms: 3000, idle: (g, t) => egg(g, 0, t, k1, k3), act: (g, q) => egg(g, q, 1.2, k1, k3) }, { id: 'pechera2', x: cx, y: dk - 26, k: thin ? .52 : .62, ms: 3200, idle: (g, t) => cart(g, 0, t, k2, k3), act: (g, q) => cart(g, q, 1.2, k2, k3) }] };
  };
  const ez = (q, a, b) => { const t = Math.max(0, Math.min(1, (q - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* a stone egg with a crack of light. It opens, the crystals inside ring, it closes */
  const egg = (c, q, t, k, k3) => {
    const on = q > 0 && q < 1, op = on ? ez(q, .08, .3) * (1 - ez(q, .76, .94)) : 0, gl = .5 + .2 * Math.sin(t * 1.4) + op * .5, sh = on && q < .1 ? Math.sin(q * 200) * 2 : 0; c.save(); c.translate(sh, 0); c.lineCap = c.lineJoin = 'round';
    soft(c, 0, -4, 74 + op * 26, k.g, Math.min(1, gl));
    if (op > .02) { c.beginPath(); c.ellipse(0, 22, 44, 14, 0, 0, TAU); fil(c, k.e); for (const [x, l, b, a] of [[-24, 46, 8, -.5], [24, 44, 8, .52], [-11, 62, 10, -.2], [12, 58, 9, .24], [0, 74, 11, .02]]) crystal(c, x, 26, l * (.45 + .55 * op), b, a * op, k); }
    for (const s of [-1, 1]) { c.save(); c.translate(s * op * 12, 34); c.rotate(s * op * 1.02); c.translate(0, -34); const X = v => s * v; c.beginPath(); c.moveTo(X(1), -42); c.bezierCurveTo(X(30), -44, X(50), -14, X(46), 12); c.bezierCurveTo(X(42), 32, X(18), 36, X(1), 35); c.lineTo(X(6), 22); c.lineTo(X(-3), 10); c.lineTo(X(6), -4); c.lineTo(X(-2), -18); c.lineTo(X(5), -30); c.closePath();
      fil(c, s < 0 ? lin(c, -46, -30, 4, 30, '#b4b0e0', [.5, '#7c78b8'], '#4c4688') : lin(c, 0, -30, 46, 30, '#8a86c4', [.5, '#605a9c'], '#38316e')); ink(c, '#2e2760', 2.6); if (op > .02) { c.beginPath(); c.moveTo(X(5), -28); c.lineTo(X(-1), -18); c.lineTo(X(8), -4); c.lineTo(X(0), 10); c.lineTo(X(8), 22); ink(c, k.b, 5); } c.restore(); }
    if (op < .5) { c.globalAlpha = 1 - op * 2; c.beginPath(); c.moveTo(1, -42); c.lineTo(5, -30); c.lineTo(-2, -18); c.lineTo(6, -4); c.lineTo(-3, 10); c.lineTo(6, 22); c.lineTo(1, 34); ink(c, k.b, 5); ink(c, '#ffffff', 2); c.globalAlpha = 1; }
    c.beginPath(); for (const [x, y, l] of [[-30, -14, 10], [-22, 6, 8], [20, 18, 9], [26, -8, 7]]) if (!op) { c.moveTo(x, y); c.lineTo(x + l, y - 3); } ink(c, 'rgba(255,255,255,.35)', 2.6);
    if (op > .3) for (let i = 0; i < 3; i++) { const f = (q * 2.6 + i / 3) % 1, x = (i - 1) * 30 + Math.sin(f * 6 + i) * 7, y = -42 - f * 52; c.globalAlpha = op * Math.sin(P * f); c.beginPath(); c.ellipse(x, y, 6, 4.6, -.4, 0, TAU); fil(c, [k3.b, '#fff2a8', k.a][i]); c.beginPath(); c.moveTo(x + 5, y - 2); c.lineTo(x + 5, y - 20); c.quadraticCurveTo(x + 13, y - 17, x + 13, y - 9); ink(c, [k3.b, '#fff2a8', k.a][i], 2.6); } c.globalAlpha = 1; c.restore();
  };
  /* a mine cart full of crystals. A mole with a lamp looks out, looks round, waves and hides */
  const cart = (c, q, t, k, k3) => {
    const on = q > 0 && q < 1, up = on ? ez(q, .1, .26) * (1 - ez(q, .8, .93)) : 0, look = on ? Math.sin(ez(q, .3, .74) * P * 3) : 0, jig = on ? Math.sin(q * 90) * 1.6 * (1 - ez(q, .1, .2)) : Math.max(0, Math.sin(t * .8) - .9) * Math.sin(t * 40) * 6; c.save(); c.lineCap = c.lineJoin = 'round'; soft(c, 0, -22, 66, k.g, .5);
    if (up > .01) {
      c.save(); c.beginPath(); c.rect(-100, -160, 200, 154); c.clip(); c.translate(look * 5, 58 - up * 58); c.rotate(look * .07); const lm = [look * 6, -72];
      { const A = -P / 2 + look * 1.05, g = c.createRadialGradient(lm[0], lm[1], 4, lm[0], lm[1], 74); g.addColorStop(0, 'rgba(255,244,180,.85)'); g.addColorStop(1, 'rgba(255,236,150,0)'); c.globalAlpha = up; c.beginPath(); c.moveTo(lm[0], lm[1] + 4); c.arc(lm[0], lm[1] + 4, 74, A - .34, A + .34); c.closePath(); fil(c, g); c.globalAlpha = 1; }
      c.beginPath(); c.moveTo(-27, 4); c.bezierCurveTo(-36, -34, -30, -66, 0, -67); c.bezierCurveTo(30, -66, 36, -34, 27, 4); c.closePath(); fil(c, lin(c, -28, -60, 26, 0, '#b896cc', [.5, '#8662a4'], '#583c80')); ink(c, '#3e2860', 2.6);
      const wv = -28 - Math.abs(Math.sin(q * 40)) * 8 * up; c.beginPath(); c.moveTo(22, -14); c.quadraticCurveTo(38, -18, 40, wv); ink(c, '#583c80', 11); ink(c, '#8662a4', 7); c.beginPath(); c.ellipse(40, wv - 5, 7, 8, .3, 0, TAU); fil(c, '#ffb8b4'); ink(c, '#7a3c68', 1.8);
      c.beginPath(); c.ellipse(look * 5, -26, 17, 12.5, 0, 0, TAU); fil(c, '#ecd4ec'); c.beginPath(); c.ellipse(look * 9, -34, 8.5, 6.5, 0, 0, TAU); fil(c, '#ff8fa8'); ink(c, '#a83c70', 1.6); c.beginPath(); c.ellipse(look * 9 - 2, -36.5, 2.6, 1.6, 0, 0, TAU); fil(c, '#fff'); c.beginPath(); c.moveTo(look * 7 - 6, -22); c.quadraticCurveTo(look * 7, -16, look * 7 + 6, -22); ink(c, '#5a2c5c', 2.2);
      const bl = on && (q > .5 && q < .54); c.beginPath(); for (const s of [-1, 1]) { const X = s * 13 + look * 4; if (bl) { c.moveTo(X - 4, -44); c.lineTo(X + 4, -44); } else { c.moveTo(X + 4.2, -45); c.ellipse(X, -45, 4.2, 5, 0, 0, TAU); } } if (bl) ink(c, '#22143c', 2.4); else { fil(c, '#22143c'); c.beginPath(); for (const s of [-1, 1]) { const X = s * 13 + look * 4 + 1.4; c.moveTo(X + 1.6, -47); c.arc(X, -47, 1.6, 0, TAU); } fil(c, '#fff'); }
      c.beginPath(); c.moveTo(-32, -52); c.bezierCurveTo(-30, -84, 30, -84, 32, -52); c.quadraticCurveTo(0, -61, -32, -52); c.closePath(); fil(c, lin(c, -28, -78, 24, -54, '#fff0a0', [.5, '#ffc23e'], '#e0813a')); ink(c, '#8a4040', 2.6); c.beginPath(); c.arc(lm[0], lm[1] + 4, 7.5, 0, TAU); fil(c, '#fffce0'); ink(c, '#8a4040', 2.2); c.restore();
    }
    c.save(); c.rotate(jig * .012); const u = 1 - up * .45; for (const [m, L] of [[k, [[-20, 34, 8, -.42], [19, 32, 8, .45], [10, 25, 6.5, .2]]], [k3, [[-3, 40, 9, -.05], [-12, 24, 6, -.2]]]]) for (const s of [0, 1]) { c.beginPath(); for (const [x, l, b, a] of L) { const C = Math.cos(a), S1 = Math.sin(a), t = ([X, Y]) => [x + X * C - Y * u * S1, X * S1 + Y * u * C]; path2(c, (s ? [[b * .12, -l], [-b * .2, -l + b], [-b * .2, 4], [b, 4], [b, -l + b * 1.4]] : [[b * .12, -l], [-b, -l + b * 1.2], [-b, 4], [-b * .1, 4], [-b * .1, -l + b]]).map(t)); } fil(c, s ? lin(c, 0, -36, 0, 0, m.c, m.d) : lin(c, 0, -38, 0, 0, m.a, m.b)); }
    path(c, [[-42, -9], [42, -9], [31, 25], [-31, 25]]); fil(c, lin(c, -42, 0, 42, 0, '#c8a0a8', [.45, '#8c6488'], '#4e3466')); c.moveTo(-15, -4); c.lineTo(-12, 24); c.moveTo(15, -4); c.lineTo(12, 24); ink(c, '#38224e', 3); c.beginPath(); c.moveTo(-44, -9); c.lineTo(44, -9); ink(c, '#38224e', 8.5); ink(c, '#e8c0b0', 4.4); c.restore();
    c.beginPath(); for (const x of [-19, 19]) { c.moveTo(x + 11, 30); c.arc(x, 30, 11, 0, TAU); } fil(c, '#4a3262'); ink(c, '#e8c0b0', 2.4); c.beginPath(); for (const x of [-19, 19]) { c.moveTo(x + 3.4, 30); c.arc(x, 30, 3.4, 0, TAU); } fil(c, '#ffe0a8'); c.restore();
  };
}
