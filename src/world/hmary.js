/* Хмари: islands that float above a sea of clouds. See DESIGN.md, landscape contract. */
{
  const P = Math.PI;
  const al = (h, a) => { const q = rgb(h); return `rgba(${q[0]},${q[1]},${q[2]},${a})`; };
  const lin = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((q, i) => Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(i / (s.length - 1), q)); return g; };
  const soft = (c, x, y, r, col, a = 1, ky = 1, mode) => { c.save(); if (mode) c.globalCompositeOperation = mode; c.translate(x, y); c.scale(1, ky); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, al(col, a)); g.addColorStop(.45, al(col, a * .45)); g.addColorStop(1, al(col, 0)); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
  const path = (c, p, z = 1) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (z) c.closePath(); };
  const flow = (c, p, z = 1, on) => { if (!on) c.beginPath(); const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (z) { const s = m(p[n - 1], p[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } c.closePath(); } else { c.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n - 1; i++) { const e = i === n - 2 ? p[n - 1] : m(p[i], p[i + 1]); c.quadraticCurveTo(p[i][0], p[i][1], e[0], e[1]); } } };
  const fil = (c, f) => { c.fillStyle = f; c.fill(); }, ink = (c, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.stroke(); };
  /* billows: one silhouette, then every billow gets its own shade and a lit rim on the upper left */
  const hsh = (x, y) => { const s = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return s - Math.floor(s); };
  const puffs = (c, li, p, ky = 1, y0, y1) => {
    if (y0 === undefined) { y0 = Math.min(...li.map(q => q[1] - q[2] * ky)); y1 = Math.max(...li.map(q => q[1] + q[2] * ky)); }
    c.beginPath(); for (const [x, y, r] of li) { c.moveTo(x + r, y); c.ellipse(x, y, r, r * ky, 0, 0, TAU); } fil(c, lin(c, 0, y0, 0, y1, p.top, p.low));
    for (const [x, y, r, k = 1] of li) {
      const u = Math.max(0, Math.min(1, (y - y0) / (y1 - y0))), b = mix(p.top, p.low, u), hi = mix(b, p.lit, k * (1 - u * .35)), sh = mix(b, p.shade, .2 + u * .45), n = r > 9 ? 5 : 3, h = hsh(x, y);
      c.save(); c.translate(x, y); c.scale(1, ky); c.beginPath(); c.arc(0, 0, r, 0, TAU); for (let i = 0; i < n; i++) { const a = -P * (.04 + .92 * (i + .5 + (hsh(x + i, y) - .5) * .6) / n), q = r * (.26 + .2 * hsh(x, y + i)), d = r * (.76 + .1 * h); c.moveTo(Math.cos(a) * d + q, Math.sin(a) * d); c.arc(Math.cos(a) * d, Math.sin(a) * d, q, 0, TAU); }
      const g = c.createRadialGradient(-r * .42, -r * .72, 0, -r * .3, -r * .5, r * 1.62); g.addColorStop(0, hi); g.addColorStop(.26, mix(hi, b, .35)); g.addColorStop(.52, al(mix(b, sh, .5), .95)); g.addColorStop(.74, al(sh, .55)); g.addColorStop(1, al(sh, 0)); fil(c, g); c.restore();
    }
  };
  /* a heaped cloud standing on y */
  const heap = (R, x, y, W, H) => {
    const li = [], n = Math.max(4, Math.round(W / H * 3.2)), pk = .3 + R() * .4, pw = .7 + R() * .5;
    for (let i = 0; i < n; i++) { const u = (i + .5) / n, e = Math.pow(Math.max(.02, 1 - Math.abs(u - pk) / (u < pk ? pk : 1 - pk)), pw) * (.8 + R() * .3), r = H * (.17 + e * .15 + R() * .05), top = y - H * e + r * .7, X = x - W / 2 + u * W;
      for (let k = 0; k < 4; k++) { const a = -P * (.12 + .76 * (k + R()) / 4), q = r * (.3 + R() * .24); li.push([X + Math.cos(a) * r * .86, top + Math.sin(a) * r * .8, q, .9]); }
      li.push([X, top, r, 1]); for (let Y = top + r * .8; Y < y; Y += r * .85) { const d = (Y - top) / H; li.push([X + (R() - .5) * r * (1.2 + d * 2) + (u - pk) * H * d * .5, Y, r * (.8 + R() * .5), .75]); } }
    return li.sort((a, b) => a[1] - b[1]);
  };
  /* a band of the cloud sea: heaps in places, calm in others. o.at(x) gives the height of the top edge */
  const sea = (c, R, w, y, H, p, o = {}) => {
    const li = [], f1 = R() * 9, f2 = R() * 9, k = o.k || 1, at = o.at || (() => y), wl = o.wl || 3.4; let x = -H * .6;
    while (x < w + H * .6) { const m = Math.pow(.5 + .5 * Math.sin(x / (H * wl) + f1), 1.6), m2 = .5 + .5 * Math.sin(x / (H * 1.27) + f2), Y = at(x), r = H * (.24 + m * .3 + m2 * .12 + R() * .1);
      if (R() < .25 + m * .7) li.push([x + (R() - .5) * r, Y - H * (m * .38 + m2 * .1) + r * .35, r * (.45 + R() * .3), (.6 + m * .4) * k]);
      li.push([x, Y + r * .6 - m * H * .22, r, (.45 + m * .55) * k]); if (R() < .6) li.push([x + (R() - .5) * r * 1.4, Y + r * 1.25 + R() * H * .15, r * (.7 + R() * .5), (.3 + m * .4) * k]); x += r * (.75 + R() * .5); }
    li.sort((a, b) => a[1] - b[1]); c.beginPath(); c.moveTo(-9, 1000); for (let X = -9; X <= w + 40; X += 24) c.lineTo(X, at(X) + H * .2); c.lineTo(w + 40, 1000); c.closePath(); fil(c, lin(c, 0, y, 0, y + H, p.top, p.low)); puffs(c, li, p, o.ky || .72, y - H * .5, y + H * 1.1); c.fillStyle = lin(c, 0, y + H * .15, 0, y + H * 1.05, al(p.fog, 0), p.fog); c.fillRect(0, y + H * .15, w, H * .91); c.fillStyle = o.fill ? lin(c, 0, y + H, 0, 1000, p.fog, o.fill) : p.fog; c.fillRect(0, y + H * 1.05, w, 1000);
  };
  const tree = (c, R, x, y, h, p, slim) => {
    const l = (R() - .5) * h * .16; c.beginPath(); c.moveTo(x - h * .055, y); c.quadraticCurveTo(x - h * .02, y - h * .25, x + l - h * .025, y - h * .55); c.lineTo(x + l + h * .03, y - h * .55); c.quadraticCurveTo(x + h * .02, y - h * .2, x + h * .07, y); c.closePath(); fil(c, lin(c, x - h * .06, 0, x + h * .06, 0, p.wood || '#b98a78', '#5f4068'));
    const li = []; if (slim) for (let i = 0; i < 7; i++) { const u = i / 6; li.push([x + l + (R() - .5) * h * .07, y - h + u * h * .72 + h * .06, h * (.07 + .11 * Math.sin(P * (.15 + u * .7))), .9]); }
    else { const n = 8 + (R() * 3 | 0); for (let i = 0; i < n; i++) { const a = -P * (i / (n - 1)) * 1.12 + P * .06, q = .25 + R() * .06; li.push([x + l + Math.cos(a) * h * q * 1.15, y - h * .64 + Math.sin(a) * h * q, h * (.12 + R() * .07), .95]); } li.push([x + l - h * .1, y - h * .66, h * .2, .8], [x + l + h * .12, y - h * .6, h * .2, .8], [x + l, y - h * .52, h * .17, .7]); }
    puffs(c, li.sort((a, b) => a[1] - b[1]), p, slim ? 1.25 : .92);
  };
  /* a cottage turned a little to the left. About 90 wide, 95 high */
  const house = (c, R, x, y, s, wall, roof, smoke) => {
    c.save(); c.translate(x, y); c.scale(s * (R() < .5 ? -1 : 1), s); c.lineJoin = c.lineCap = 'round'; const dk = mix(roof, '#3a1a5a', .55), sh = mix(wall, '#6a4a9a', .42);
    path(c, [[4, 0], [4, -37], [42, -34], [42, -2]]); fil(c, lin(c, 4, 0, 42, 0, mix(wall, sh, .7), sh));
    path(c, [[-36, 2], [-36, -36], [-16, -68], [5, -36], [5, 1]]); fil(c, lin(c, 0, -60, 0, 0, mix(wall, '#ffffff', .4), wall));
    c.fillStyle = mix(roof, '#c06a6a', .5); c.fillRect(20, -84, 10, 24); c.fillStyle = dk; c.fillRect(18, -87, 14, 5);
    c.beginPath(); c.moveTo(-18, -73); c.quadraticCurveTo(8, -68, 33, -72); c.quadraticCurveTo(38, -46, 50, -29); c.quadraticCurveTo(28, -26, 9, -29); c.quadraticCurveTo(0, -56, -18, -73); c.closePath(); fil(c, lin(c, -10, -72, 40, -28, mix(roof, '#ffffff', .22), mix(roof, dk, .35)));
    c.beginPath(); for (let i = 1; i < 4; i++) { const q = i / 4; for (let j = 0; j < 5; j++) { const X = -14 + q * 21 + j * (9.6 + q * .4), Y = -72 + q * 43; c.moveTo(X, Y); c.quadraticCurveTo(X + 4.5, Y + 5, X + 9, Y); } } ink(c, al(dk, .5), 1.6);
    c.beginPath(); c.moveTo(-42, -31); c.quadraticCurveTo(-25, -52, -17, -73); c.quadraticCurveTo(-3, -56, 9, -29); ink(c, dk, 6.5); ink(c, mix(roof, '#ffffff', .3), 3);
    const win = (X, Y, a, b) => { soft(c, X, Y, a * 3, '#ffcf6a', .5); c.beginPath(); rrect(c, X - a / 2, Y - b / 2, a, b, a * .3); fil(c, lin(c, 0, Y - b / 2, 0, Y + b / 2, '#fff3b8', '#ffb347')); ink(c, dk, 1.8); c.beginPath(); c.moveTo(X, Y - b / 2); c.lineTo(X, Y + b / 2); c.moveTo(X - a / 2, Y); c.lineTo(X + a / 2, Y); ink(c, dk, 1.1); };
    win(-15.5, -43, 9, 11); win(23, -17, 12, 13); c.beginPath(); c.moveTo(-24, 2); c.lineTo(-24, -17); c.arc(-16, -17, 8, P, 0); c.lineTo(-8, 1); c.closePath(); fil(c, lin(c, -24, 0, -8, 0, '#5fb0a8', '#3a6f96')); ink(c, dk, 1.8); c.beginPath(); c.arc(-11.5, -11, 1.4, 0, TAU); fil(c, '#ffe08a');
    c.restore();
  };
  const FL = ['#ffd45e', '#ff8fb0', '#ffffff', '#c9a2ff', '#ff9a6a'];
  const flowers = (c, R, pts, r) => { const col = R() * 5 | 0; for (const k of [0, 1, 2]) { c.beginPath(); pts.forEach((q, i) => { if (i % 3 === k) { const z = r * (.7 + R() * .6); c.moveTo(q[0] + z, q[1]); c.arc(q[0], q[1], z, 0, TAU); } }); fil(c, FL[(col + k) % 5]); } };
  const tufts = (c, pts, h, col) => { c.beginPath(); for (const [x, y, k = 1] of pts) for (const d of [-1, -.3, .5, 1.1]) { c.moveTo(x + d * h * .16, y); c.quadraticCurveTo(x + d * h * .2, y - h * .5 * k, x + d * h * .55, y - h * k * (1 - Math.abs(d) * .25)); } ink(c, col, Math.max(1, h * .13)); };
  /* a floating island: x, y the middle of its meadow, W and D half width and half depth of the meadow, H the rock below */
  const island = (c, R, x, y, W, D, H, p, z = 0) => {
    const n = 15, tip = (R() - .5) * .5, bot = []; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, e = Math.pow(Math.max(0, 1 - Math.abs((u - tip) / (u < tip ? 1 + tip : 1 - tip))), .8); bot.push([x + u * W * (.97 - e * .04), y + D * .3 + H * e * (i % 2 ? .82 + R() * .22 : .58 + R() * .24) + 4]); }
    const hz = q => mix(q, p.haze, z), hi = hz(p.rock[0]), md = hz(p.rock[1]), lo = hz(p.rock[2]);
    c.save(); path(c, [[x - W, y], ...bot, [x + W, y]]); fil(c, lin(c, x - W * .5, y, x + W * .3, y + H, hi, [.45, md], lo)); c.clip();
    c.beginPath(); for (let i = 0; i < n; i += 2) { const a = bot[i], b = bot[i + 1], m = bot[Math.min(n, i + 2)]; c.moveTo(a[0], y); c.lineTo(b[0], b[1] + 2); c.lineTo(m[0] + W * .03, y + D); } fil(c, al(lo, .42));
    c.beginPath(); for (let i = 1; i < n; i += 2) { const b = bot[i], a = b[0] - W * .11; c.moveTo(a, y + D * .5); c.lineTo(b[0] - W * .015, y + D * .4); c.lineTo(b[0], b[1]); c.lineTo(a + W * .035, y + D + (b[1] - y) * (.3 + R() * .3)); c.closePath(); } fil(c, al(mix(hi, '#fff0d8', .4), .5));
    c.beginPath(); for (let i = 0; i < 9; i++) { const X = x + (R() * 2 - 1) * W * .85, Y = y + D + R() * H * .5, l = W * (.05 + R() * .14); c.moveTo(X, Y); c.quadraticCurveTo(X + l * .5, Y + 3, X + l, Y - 2); } ink(c, al(lo, .5), Math.max(1, H * .012));
    c.fillStyle = lin(c, 0, y + D * .4, 0, y + D + H * .28, al(mix(lo, '#241248', .4 * (1 - z)), .75), al(lo, 0)); c.fillRect(x - W, y, W * 2, D + H * .3);
    c.fillStyle = lin(c, x, 0, x + W, 0, al(lo, 0), al(lo, .6)); c.fillRect(x, y, W, H + D * 2); c.fillStyle = lin(c, 0, y + H * .35, 0, y + H * 1.1, al(p.haze, 0), al(p.haze, .55)); c.fillRect(x - W, y, W * 2, H * 1.2 + D); c.restore();
    c.beginPath(); for (let i = 0; i < 4; i++) { const X = x + (R() * 2 - 1) * W * .6, q = y + H * (.25 + .3 * R()), l = H * (.15 + R() * .2); c.moveTo(X, q); c.quadraticCurveTo(X + 6 * (R() - .5), q + l * .5, X + (R() - .5) * W * .1, q + l); } ink(c, al(lo, .5), Math.max(1, W * .008));
    const g0 = hz(p.grass[0]), g1 = hz(p.grass[1]), g2 = hz(p.grass[2]), up = [], dn = [], m = Math.max(10, Math.round(W / 11)); for (let i = 0; i <= 10; i++) { const u = -1 + i / 5; up.push([x + u * W * 1.02, y - D * Math.sqrt(Math.max(0, 1 - u * u)) * (.88 + R() * .2)]); }
    for (let i = 0; i <= m; i++) { const u = 1 - i / m * 2; dn.push([x + u * W * 1.02, y + D * Math.sqrt(Math.max(0, 1 - u * u)) + (i % 2 ? D * .1 : D * (.35 + R() * .5)) + 2]); }
    flow(c, [...up, ...dn]); fil(c, lin(c, x - W * .3, y + D * 1.4, x - W * .1, y + D * .4, g2, g1)); flow(c, [...up, ...dn.map((q, i) => [q[0], y + D * Math.sqrt(Math.max(0, 1 - Math.pow(1 - i / m * 2, 2))) * .9 - 1])]); fil(c, lin(c, x - W * .6, y - D, x + W * .5, y + D, g0, [.55, g1], mix(g1, g2, .6)));
    c.save(); c.clip(); for (let i = 0; i < 3; i++) soft(c, x - W * (.7 - i * .45) + R() * W * .3, y - D * .1 + R() * D * .4, W * .34, mix(g0, '#fff6b0', .4 * (1 - z)), .5, D / W); c.restore();
  };
  const onTop = (R, x, y, W, D, n) => Array.from({ length: n }, () => { const u = R() * 1.8 - .9; return [x + u * W, y + (R() * 1.7 - .8) * D * Math.sqrt(1 - u * u)]; });
  /* water that falls into the air and turns into mist */
  const fall = (c, R, x, y, b, len, mist, z = 0) => {
    const col = mix('#dff6ff', mist, z * .6); c.beginPath(); c.moveTo(x - b, y); c.bezierCurveTo(x - b * 1.1, y + 6, x - b * 1.2, y + len * .4, x - b * 1.9, y + len); c.lineTo(x + b * 1.9, y + len); c.bezierCurveTo(x + b * 1.2, y + len * .4, x + b * 1.1, y + 6, x + b, y); c.closePath(); fil(c, lin(c, 0, y, 0, y + len, al(mix('#8fd3f0', mist, z * .6), .95), [.5, al(col, .7)], al(col, 0)));
    c.beginPath(); for (let i = 0; i < 7; i++) { const u = (i + R()) / 3.5 - 1, a = y + R() * len * .3, l = len * (.3 + R() * .4); c.moveTo(x + u * b * .8, a); c.quadraticCurveTo(x + u * b, a + l * .5, x + u * b * 1.35, a + l); } ink(c, 'rgba(255,255,255,.55)', Math.max(1, b * .16)); c.beginPath(); c.ellipse(x, y, b * 1.1, b * .3, 0, 0, TAU); fil(c, al('#ffffff', .85));
    soft(c, x, y + len * .92, b * 4.2, '#ffffff', .55, .55); soft(c, x + b, y + len * 1.05, b * 5, mist, .6, .5);
  };
  /* a rope bridge between two points */
  const bridge = (c, a, b, sag, col, k = 1) => {
    const at = (t, up = 0) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t) - up], n = Math.max(6, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (9 * k)));
    const rope = up => { const m = at(.5, up); c.moveTo(...at(0, up)); c.quadraticCurveTo(2 * m[0] - (a[0] + b[0]) / 2, 2 * m[1] - (a[1] + b[1]) / 2 + up, ...at(1, up)); };
    c.beginPath(); for (let i = 1; i < n; i++) { const q = at(i / n), r = at(i / n, 15 * k); c.moveTo(...q); c.lineTo(...r); } rope(15 * k); ink(c, al(col[1], .85), 1.3 * k); c.beginPath(); rope(0); ink(c, col[1], 6 * k); c.beginPath(); for (let i = 0; i < n; i++) { c.moveTo(...at((i + .16) / n, .8 * k)); c.lineTo(...at((i + .84) / n, .8 * k)); } ink(c, col[0], 3.6 * k); c.beginPath(); for (const q of [a, b]) { c.moveTo(q[0], q[1] + 4 * k); c.lineTo(q[0], q[1] - 20 * k); } ink(c, col[1], 4 * k);
  };
  const millTower = (c, x, y, s) => {
    c.save(); c.translate(x, y); c.scale(s, s); path(c, [[-25, 2], [-15, -74], [15, -74], [25, 2]]); fil(c, lin(c, -24, 0, 24, 0, '#fff1dc', [.45, '#f2cfc0'], '#9a78b8'));
    c.beginPath(); for (const [X, Y, l] of [[-18, -14, 9], [-4, -22, 8], [8, -10, 9], [-12, -44, 7], [4, -52, 8], [9, -34, 8], [-20, -30, 6]]) { c.moveTo(X, Y); c.lineTo(X + l, Y); } ink(c, 'rgba(120,70,130,.4)', 2);
    c.beginPath(); c.ellipse(0, -76, 21, 5, 0, 0, TAU); fil(c, '#7a4a78'); c.beginPath(); c.moveTo(-19, -77); c.bezierCurveTo(-18, -96, -8, -104, 0, -108); c.bezierCurveTo(8, -104, 18, -96, 19, -77); c.closePath(); fil(c, lin(c, -18, 0, 18, 0, '#ff9a86', [.5, '#d95f7c'], '#7d3a80'));
    c.beginPath(); c.moveTo(-8, 2); c.lineTo(-8, -14); c.arc(0, -14, 8, P, 0); c.lineTo(8, 2); fil(c, '#4f8fa0'); ink(c, '#6a3f70', 2); for (const Y of [-38, -60]) { soft(c, 1, Y, 18, '#ffcf6a', .6); c.beginPath(); c.arc(1, Y, 4.6, 0, TAU); fil(c, '#ffe28a'); ink(c, '#6a3f70', 1.8); } c.restore();
  };
  const sails = (c, x, y, s, a) => {
    c.save(); c.translate(x, y - 88 * s); c.scale(s, s); c.rotate(a); c.beginPath(); for (let i = 0; i < 4; i++) { const q = i * P / 2, C = Math.cos(q), S1 = Math.sin(q), t = (u, v) => [u * C - v * S1, u * S1 + v * C]; [[12, 2], [58, 2], [60, 19], [16, 15]].forEach((e, j) => j ? c.lineTo(...t(...e)) : c.moveTo(...t(...e))); c.closePath(); } fil(c, '#fff3e0'); ink(c, '#b06a80', 1.6);
    c.beginPath(); for (let i = 0; i < 4; i++) { const q = i * P / 2, C = Math.cos(q), S1 = Math.sin(q), t = (u, v) => [u * C - v * S1, u * S1 + v * C]; for (const u of [24, 36, 48]) { c.moveTo(...t(u, 2)); c.lineTo(...t(u + 1, 17)); } c.moveTo(0, 0); c.lineTo(...t(61, 1)); } ink(c, '#8f4f78', 2); c.beginPath(); c.arc(0, 0, 5.5, 0, TAU); fil(c, '#6a3a6a'); c.restore();
  };
  const BAL = [['#ff8a7a', '#ffe3b0'], ['#5fc4c0', '#fff0c8'], ['#b487f0', '#ffd0e4'], ['#ffb84e', '#fff2d8']];
  const balloon = (c, x, y, s, k) => {
    const [a, b] = BAL[k % 4], env = () => { c.beginPath(); c.moveTo(-9, 34); c.bezierCurveTo(-18, 18, -38, 4, -38, -18); c.bezierCurveTo(-38, -44, -20, -56, 0, -56); c.bezierCurveTo(20, -56, 38, -44, 38, -18); c.bezierCurveTo(38, 4, 18, 18, 9, 34); c.closePath(); };
    c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-8, 33); c.lineTo(-7, 50); c.moveTo(8, 33); c.lineTo(7, 50); ink(c, '#7a4a78', 1.2); env(); fil(c, a);
    c.beginPath(); c.moveTo(0, -56); c.bezierCurveTo(-34, -52, -30, 6, -5, 34); c.lineTo(-1.5, 34); c.bezierCurveTo(-16, 6, -16, -46, 0, -56); c.bezierCurveTo(16, -46, 16, 6, 1.5, 34); c.lineTo(5, 34); c.bezierCurveTo(30, 6, 34, -52, 0, -56); fil(c, b);
    env(); fil(c, lin(c, -36, -40, 34, 8, 'rgba(255,255,255,.4)', [.4, 'rgba(255,255,255,0)'], 'rgba(90,30,120,.42)')); c.beginPath(); rrect(c, -8, 49, 16, 12, 3); fil(c, '#c98a5e'); ink(c, '#7a4a58', 1.6); c.restore();
  };
  /* a small ship that sails the clouds */
  const ship = (c, x, y, s, d, p) => { c.save(); c.translate(x, y); c.scale(s * d, s); c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-3, -8); c.lineTo(-3, -72); c.moveTo(-26, -10); c.lineTo(-24, -44); c.moveTo(24, -12); c.lineTo(48, -24); ink(c, '#8a5470', 2.6);
    c.beginPath(); c.moveTo(0, -70); c.quadraticCurveTo(30, -50, 32, -20); c.quadraticCurveTo(14, -12, 0, -17); c.closePath(); c.moveTo(-6, -64); c.quadraticCurveTo(-8, -36, -20, -20); c.lineTo(-6, -17); c.closePath(); c.moveTo(-26, -44); c.quadraticCurveTo(-24, -26, -38, -15); c.lineTo(-27, -13); c.closePath(); fil(c, lin(c, -20, -60, 26, -14, '#fff8e6', '#f2b4b8')); c.beginPath(); c.moveTo(9, -58); c.quadraticCurveTo(14, -38, 9, -15); c.moveTo(20, -48); c.quadraticCurveTo(25, -34, 22, -15); ink(c, 'rgba(190,90,120,.45)', 1.6);
    c.beginPath(); c.moveTo(-3, -72); c.quadraticCurveTo(-14, -80, -22, -74); c.quadraticCurveTo(-14, -72, -3, -66); fil(c, '#ff8a7a'); c.beginPath(); c.moveTo(-42, -15); c.quadraticCurveTo(-10, -4, 38, -14); c.quadraticCurveTo(28, 8, 14, 13); c.lineTo(-26, 13); c.quadraticCurveTo(-38, 4, -42, -15); c.closePath(); fil(c, lin(c, 0, -14, 0, 14, '#e09a76', '#8a5480')); c.beginPath(); c.moveTo(-39, -7); c.quadraticCurveTo(-8, 4, 34, -6); ink(c, '#ffe0a8', 2.4); c.beginPath(); for (const X of [-24, -10, 5, 18]) { c.moveTo(X + 2.4, 4); c.arc(X, 4, 2.4, 0, TAU); } fil(c, '#ffe28a'); c.restore(); };
  const PAL = [
    { sky: ['#3c4a9e', '#6a62b6', '#c07fbc', '#ffb795'], sun: '#ffe0a0', haze: '#d79cc8', far: { top: '#f0b0c0', low: '#a583c6', shade: '#8a6cc0', lit: '#ffe0c8', fog: '#d9a0c6' }, mid: { top: '#f8c6cc', low: '#a98cd0', shade: '#8a70c4', lit: '#fff0dc', fog: '#b79ad6' }, near: { top: '#fff0ea', low: '#b4a0e0', shade: '#8878cc', lit: '#ffffff', fog: '#9c8cd4' }, deep: '#5a55a8' },
    { sky: ['#1f5a92', '#3b88ae', '#8cc0bc', '#ffd9a4'], sun: '#fff0b8', haze: '#a6cccf', far: { top: '#cfe0d0', low: '#7cb0c4', shade: '#5f9abb', lit: '#fff2cc', fog: '#a4cfd0' }, mid: { top: '#e2ecdc', low: '#7fb0cc', shade: '#6398c4', lit: '#fff8e0', fog: '#8cbcd4' }, near: { top: '#fbfaf0', low: '#96bce0', shade: '#6c94cc', lit: '#ffffff', fog: '#7ca6d2' }, deep: '#3f6aa8' },
    { sky: ['#4a3a90', '#8a4fa6', '#e07a9c', '#ffc07c'], sun: '#ffe49a', haze: '#eb9cae', far: { top: '#ffb09a', low: '#c47ab4', shade: '#a664b0', lit: '#ffe2b4', fog: '#ea9cae' }, mid: { top: '#ffc8b0', low: '#b885c8', shade: '#9a6cc0', lit: '#fff0cc', fog: '#c890c4' }, near: { top: '#fff0e2', low: '#c0a0dc', shade: '#9478c8', lit: '#ffffff', fog: '#a88ad0' }, deep: '#6650a4' },
  ];
  const GRASS = [['#d8ec8a', '#7fc67e', '#2f8a86'], ['#e8e88a', '#9cc66a', '#4a8a78'], ['#b8f0b0', '#5cbf9a', '#2a7a90']];
  const TREES = [{ top: '#ffd0e0', low: '#c86aa8', shade: '#a04a98', lit: '#fff4f0' }, { top: '#a8dc8c', low: '#2f8f8a', shade: '#22707e', lit: '#f0ffb8' }, { top: '#ffd88a', low: '#e07a6a', shade: '#b8507a', lit: '#fff6cc' }, { top: '#8ce0c4', low: '#3a80a8', shade: '#2c6494', lit: '#e8ffe0' }];
  const ROOF = ['#e8706a', '#4f9fb8', '#a878d8', '#f0a04e'], WALL = ['#fff0d8', '#ffdcc8', '#e8f0f0', '#fbe0ee'];
  /* where a friend may stand: feet at x, y on sound ground, the body clear of lanterns, poles and secrets. o.ok(x, y, s) returns a merit, 0 where there is no ground */
  const places = (P0, w, sec, o) => {
    const clear = (x, y, s) => { const l = x - 75 * s, r = x + 75 * s, t = y - 165 * s, out = (X, Y) => Math.hypot(Math.max(l - X, 0, X - r), Math.max(t - Y, 0, Y - y)); return l > 3 && r < w - 3 && P0.every(p => { const k = p[2]; return out(p[0] + 40 * k, p[1] - 95 * k) > 52 * k && !(p[0] + 9 > l && p[0] - 9 < r && p[1] + 3 > t && p[1] - 150 * k < y); }) && sec.every(q => out(q[0], q[1]) > q[2]); }, li = [];
    for (let s = o.max || 1.1; s > .79; s -= .05) for (let y = o.y0 || 604; y <= (o.y1 || 748); y += 6) for (let x = w * .085; x <= w * .915; x += w < 1000 ? 4 : 9) { if (!clear(x, y, s)) continue; const m = o.ok(x, y, s); if (m > 0) li.push([x, y, +s.toFixed(2), m + s]); }
    li.sort((a, b) => b[3] - a[3]); const a = li[0]; if (!a) return []; const b = li.filter(q => Math.abs(q[0] - a[0]) > 85 * (a[2] + q[2])).sort((p, q) => q[3] + Math.min(.5, Math.abs(q[0] - a[0]) / w) - p[3] - Math.min(.5, Math.abs(p[0] - a[0]) / w))[0]; return [a, b].filter(Boolean).map(q => q.slice(0, 3));
  };
  let Z = null;
  WORLD({
    id: 'hmary', name: 'хмари', air: 'stars', night: '#43489a', glow: '#ffd27a',
    get z() { return Z; }, set z(v) { Z = v; },
    paint(c, w, h, R) {
      c.lineCap = c.lineJoin = 'round'; const pk = a => a[R() * a.length | 0], p = pk(PAL), G1 = pk(GRASS), left = R() < .5, sl = w < 700 ? .8 : 1, z = Z = { mills: [], bal: [], falls: [], tiny: [] };
      p.rock = [['#f0c0a8', '#a8789c', '#5a4a92'], ['#e8c8b0', '#94809c', '#4a5a94'], ['#ffc0a0', '#b0708c', '#64408a']][R() * 3 | 0]; p.grass = G1; const br = ['#f0c08c', '#7a4a70'];
      /* sky */
      c.fillStyle = lin(c, 0, 0, 0, 640, [0, p.sky[0]], [.36, p.sky[1]], [.66, p.sky[2]], [.92, p.sky[3]]); c.fillRect(0, 0, w, h); const sx = w * (left ? .72 : .28); soft(c, sx, 540, 420 + w * .12, p.sun, .85, .62); soft(c, sx, 560, 260, '#ffffff', .35, .5);
      for (let i = 0, n = 2 + w / 500; i < n; i++) { const x = (i + R()) / n * w, y = 110 + R() * 210, l = 150 + R() * 200, a = .1 + R() * .08; for (let k = 0; k < 4; k++) { const X = x + (R() - .5) * l * .9, Y = y + k * 9 - (X - x) * .06, L = l * (.35 + R() * .5); flow(c, [[X - L, Y + 5], [X - L * .3, Y - 4 - R() * 4], [X + L * .4, Y - 5], [X + L, Y - 11], [X + L * .3, Y + 4], [X - L * .4, Y + 6]]); fil(c, lin(c, X - L, 0, X + L, 0, al(p.far.lit, 0), [.45, al(p.far.lit, a)], al(p.far.lit, 0))); } }
      /* cloud towers far away: the big one stands under the calm side of the sky, small ones answer it */
      const T = [[left ? .8 : .2, 1], [left ? .3 : .7, .55]]; if (w > 900) T.push([left ? .55 : .45, .4], [left ? .05 : .95, .7]); if (w > 1800) T.push([left ? .42 : .58, .75], [left ? .67 : .33, .5]);
      T.sort((a, b) => a[1] - b[1]).forEach(([u, k]) => { const H = 90 + k * 130 + R() * 30, W = (150 + k * 230) * (w < 700 ? .72 : 1) * (.9 + R() * .3), x = u * w + (R() - .5) * 60, f = 1 - k * .7, q = { top: mix(p.far.top, p.sky[2], f * .5), low: mix(p.far.low, p.sky[3], .2 + f * .3), shade: p.far.shade, lit: mix(p.far.lit, p.sky[3], f * .5) }; puffs(c, heap(R, x, 560, W, H), q, .95); });
      c.fillStyle = lin(c, 0, 420, 0, 580, al(p.haze, 0), al(p.haze, .8)); c.fillRect(0, 420, w, 170);
      /* tiny islands in the haze */
      for (let i = 0, n = w < 700 ? 1 : w < 1800 ? 3 : 5; i < n; i++) { const x = w * (i + .2 + R() * .6) / n, y = 395 + R() * 90, W = 22 + R() * 20; z.tiny.push([x, y - W * .5]); island(c, R, x, y, W, 5, W * 1.1, p, .62); tree(c, R, x - W * .3, y, W * 1.1, { top: mix(p.far.top, p.far.low, .4), low: mix(p.far.shade, p.far.low, .4), shade: p.far.shade, lit: p.far.lit }, R() < .5); if (R() < .6) fall(c, R, x + W * .5, y + 3, 2.4, 46, p.haze, .5); }
      sea(c, R, w, 545, 70, { ...p.far }, { ky: .6, k: .8 });
      return finish(c, w, h, R, p, z, { pk, left, sl, br, sx });
    },
    live(c, w, h, t) {
      if (!Z) return; for (const m of Z.mills) sails(c, m[0], m[1], m[2], t * .32 + m[0]);
      Z.bal.forEach((b, i) => balloon(c, b[0] + Math.sin(t * .23 + i * 2) * 8, b[1] + Math.sin(t * .6 + i) * 6, b[2], b[3]));
      c.beginPath(); for (const [x, y, b, l] of Z.falls) for (let i = 0; i < 3; i++) { const q = (t * .55 + i / 3 + x * .013) % 1, u = (i - 1) * b * .55; c.moveTo(x + u * (1 + q * .4), y + q * l * .7); c.lineTo(x + u * (1 + q * .4 + .1), y + q * l * .7 + l * .1); } ink(c, 'rgba(255,255,255,.7)', 2);
    },
  });
  const finish = (c, w, h, R, p, z, o) => {
    const { pk, left, sl, br } = o, wide = w > 1000, thin = w < 700, rr = (a, b) => a + R() * (b - a);
    /* the path of the lanterns: a long slow wave, up on the meadows, down on the clouds */
    let posts, turf; const room = (x, y, s) => posts.every(q => Math.abs(q[0] - x) > 104 * s + 12 || q[1] < y - 40) ? 1 + (y - 734) / 60 + (wide ? .4 * Math.min(1, Math.abs(x / w - .5) / .3) : 0) : 0;
    for (let k = 0; k < 16; k++) { posts = []; const ph = w < 1000 ? R() * TAU : (R() * 4 | 0) * P / 2 + .35, st = w < 1000 ? (thin ? rr(.8, .92) : rr(.95, 1.1)) : (R() < .5 ? 1 : -1) * P / 2 * rr(.9, 1); for (let i = 0; i < 8; i++) { const y = 652 + 59 * Math.cos(ph + i * st) + rr(-6, 6); posts.push([w * (.085 + .80 * i / 7) + (wide ? rr(-22, 22) : rr(-3, 3)), y, (.8 + (y - 590) / 150 * .3) * (thin ? .9 : 1)]); } turf = places(posts, w, [], { y0: 734, y1: 746, max: thin ? .95 : 1.05, ok: room }); if (turf.length > (thin ? 0 : 1)) break; }
    /* islands of the middle distance */
    const n = w < 700 ? 2 : w < 1000 ? 3 : w < 1800 ? 4 : 6, mids = [], job = ['mill', 'house', 'grove', 'house', 'mill', 'grove'], big = left ? 0 : 1, sw = R() < .5 ? 1 : 0;
    for (let i = 0; i < n; i++) { const B = i % 2 === big, W = (B ? rr(104, 122) : rr(62, 76)) * (wide ? 1.18 : w < 700 ? .84 : .96), x = w * (i + .5) / n + rr(-.1, .1) * w / n; mids.push({ x: Math.max(W + 14, Math.min(w - W - 14, x)), y: B ? rr(426, 442) : rr(446, 492), W, D: W * .13, H: W * rr(.85, 1.1), B, j: B ? job[(i % 4 < 2 ? 0 : 1) ^ sw] : job[i % 4 < 2 ? 1 : 2] }); }
    const lamp = (x, y) => Math.min(...posts.map(q => Math.hypot(x - q[0] - 40 * q[2], y - q[1] + 95 * q[2]))), [, home, hs] = mids.flatMap(m => [-1, 1].map(s => { const X = m.x + s * (m.W + 20), g = Math.min(200, ...mids.filter(e => e !== m).map(e => Math.abs(X - e.x) - e.W)); return [Math.min(lamp(X, m.y + 4), 125) + (m.B ? 22 : 0) + ((m.x < w / 2) === left ? 14 : 0) + Math.min(0, g - 30) * 2 - (X < w * .07 || X > w * .93 ? 999 : 0), m, s]; })).sort((a, b) => b[0] - a[0])[0], hx = home.x + hs * (home.W + 20), hy = home.y + 4;
    mids.forEach((m, i) => { const q = mids[i + 1]; if (q && !(m === home && hs > 0) && !(q === home && hs < 0) && q.x - q.W - m.x - m.W < 330 && q.x - q.W - m.x - m.W > 24) z.tiny.push([(m.x + q.x) / 2, (m.y + q.y) / 2 + 14]), bridge(c, [m.x + m.W * .93, m.y], [q.x - q.W * .93, q.y], 16 + (q.x - m.x) * .05, br.map(e => mix(e, p.haze, .25)), .8); });
    const T1 = pk(TREES), T2 = pk(TREES), tint = (t, k) => ({ top: mix(t.top, p.haze, k), low: mix(t.low, p.haze, k), shade: mix(t.shade, p.haze, k), lit: mix(t.lit, p.haze, k * .5) });
    for (const m of [...mids].sort((a, b) => a.y - b.y)) {
      soft(c, m.x, m.y + m.H, m.W * 1.1, p.haze, .5, .5); island(c, R, m.x, m.y, m.W, m.D, m.H, p, .22); const f = m.x > w / 2 ? -1 : 1, k = m.W / 100;
      if (m.j === 'mill') { tree(c, R, m.x - f * m.W * .66, m.y - 2, 44 * k, tint(T1, .2)); tree(c, R, m.x - f * m.W * .42, m.y - 5, 60 * k, tint(T2, .2), 1); millTower(c, m.x + f * m.W * .16, m.y - 2, .72 * k); z.mills.push([m.x + f * m.W * .16, m.y - 2, .72 * k]); tree(c, R, m.x + f * m.W * .52, m.y + 3, 32 * k, tint(T1, .15)); fall(c, R, m.x - f * m.W * .55, m.y + m.D * .75, 7 * k, 130 * k, p.haze); z.falls.push([m.x - f * m.W * .55, m.y + m.D * .75, 7 * k, 130 * k]); }
      else if (m.j === 'house') { const s = m.B ? .82 * k : .72 * k * 1.2; tree(c, R, m.x + f * m.W * .3, m.y - 5, 74 * k, tint(T2, .2), R() < .5); house(c, R, m.x - f * m.W * .12, m.y + 1, s, pk(WALL), pk(ROOF)); tree(c, R, m.x + f * m.W * .62, m.y + 1, 46 * k, tint(T1, .15)); if (m.B) { house(c, R, m.x - f * m.W * .62, m.y + 3, s * .7, pk(WALL), pk(ROOF)); fall(c, R, m.x + f * m.W * .42, m.y + m.D * .85, 6 * k, 120 * k, p.haze); z.falls.push([m.x + f * m.W * .42, m.y + m.D * .85, 6 * k, 120 * k]); } }
      else { [[-.6, 50, 1], [-.2, 74, 0], [.24, 58, 1], [.6, 44, 0]].forEach(([u, H, s]) => tree(c, R, m.x + u * m.W, m.y - 3 + Math.abs(u) * 5, H * k * rr(.85, 1.1), tint(u < 0 ? T1 : T2, .18), s)); }
      tufts(c, onTop(R, m.x, m.y, m.W, m.D, 14), 7, al(p.grass[2], .55)); flowers(c, R, onTop(R, m.x, m.y + 2, m.W, m.D, 16), 1.9);
    }
    /* secrets find a free piece of air */
    const free = (x, y) => Math.min(Math.hypot(x - hx, y - hy) - 20, ...z.tiny.map(q => Math.hypot(x - q[0], y - q[1]) + (thin ? 20 : 45)), ...posts.map(q => Math.hypot(x - q[0] - 40 * q[2], y - q[1] + 95 * q[2])), ...mids.map(m => Math.max(Math.abs(x - m.x) - m.W + 40, (m.j === 'grove' ? m.y - 95 : m.y - 120) - y + 40, y - m.y - m.H * .6 + 40) * 1.6)); let sc = [-1, w / 2, 440];
    for (let x = w * .11; x < w * .9; x += 17) for (let y = 385; y < 480; y += 12) { const f = Math.min(150, free(x, y)) - Math.abs(x / w - .5) * 20; if (f > sc[0]) sc = [f, x, y]; }
    { const sky = (x, y, r) => Math.min(free(x, y) - r, Math.hypot(x - sc[1], y - sc[2]) - 90 - r), try1 = (y0, y1, r) => { let b = [18, 0, 0]; for (let i = 0; i < 40; i++) { const x = rr(w * .08, w * .92), y = rr(y0, y1), f = sky(x, y, r); if (f > b[0]) b = [f, x, y]; } return b[1] ? b : null; }, dk = mix(p.sky[1], '#4a3a90', .5); const pal = [['#ff8a9c', '#ffd36a', '#8fe0d0'], ['#ffd36a', '#b89cff', '#ff9a7a'], ['#8fd0ff', '#ff9cc0', '#fff0b0']][R() * 3 | 0];
      const gm = mids.filter(m => m.j !== 'mill'), m = gm[R() * gm.length | 0]; if (m && R() < .75) { const f = m.x < w / 2 ? 1 : -1; let b = null; for (let i = 0; i < 30; i++) { const X = m.x + f * rr(30, wide ? 190 : 90), Y = rr(346, 376); if (X > w * .06 && X < w * .94 && sky(X, Y + 30, 26) > 6 && Math.abs(X - hx) > 95 && (!b || Math.abs(X - m.x) > Math.abs(b[0] - m.x))) b = [X, Y]; } if (b) { kite(c, m.x + f * m.W * .8, m.y - 6, b[0], b[1], thin ? .5 : .66, pal); z.tiny.push([b[0], b[1]]); z.kite = b[0]; } }
      if (wide) for (let i = 0, n = 1 + (w > 1800 ? 1 : 0); i < n; i++) { const b = try1(352, 420, 30); if (b) { plane(c, b[1], b[2], rr(.5, .62), R() < .5 ? -1 : 1, dk); z.tiny.push([b[1], b[2]]); } } }
    c.beginPath(); c.moveTo(hx - hs * 44, home.y + 3); c.lineTo(hx - hs * 40, home.y - 44); c.lineTo(hx + hs * 3, home.y - 50); c.moveTo(hx - hs * 41, home.y - 18); c.lineTo(hx - hs * 16, home.y - 46); ink(c, br[1], 5.5); c.beginPath(); c.moveTo(hx - hs * 43, home.y); c.lineTo(hx - hs * 39.5, home.y - 44); c.lineTo(hx + hs * 2, home.y - 50); ink(c, br[0], 2.2);
    /* balloons and the ship look for free air as well */
    const best = (y, dist) => { let b = [-1e9, w / 2]; for (let x = w * .07; x < w * .94; x += 13) { const f = dist(x, y); if (f > b[0]) b = [f, x]; } return b[1]; }, near = (x, l, k = 1) => Math.min(400, ...l.map(q => Math.abs(x - q) * k));
    const skyw = [sc[1], hx, ...(z.kite ? [z.kite] : []), ...mids.filter(m => m.j === 'mill').map(m => m.x)]; for (let i = 0; i < (w > 1800 ? 2 : 1); i++) { const x = best(0, X => near(X, skyw) - (w > 1800 ? near(X, mids.map(m => m.x)) * -.2 : 0)); z.bal.push([x, w < 700 ? 338 : rr(350, 372), (w < 700 ? .5 : .8) * (i ? .72 : 1), (z.bal[0] ? z.bal[0][3] + 1 : R() * 4 | 0)]); skyw.push(x); }
    /* the cloud sea of the middle, then the meadows with lanterns, then the cloud road */
    const ox = best(0, X => Math.min(near(X, z.falls.map(q => q[0]), 1.6), near(X, posts.map(q => q[0] + 28 * q[2]), 2), near(X, mids.filter(m => m.y + m.H > 530).map(m => m.x), 1.2))); ship(c, ox, 556, w < 700 ? .62 : .8, left ? 1 : -1, p);
    sea(c, R, w, 590, 80, p.mid, { ky: .62, k: .9 });
    const gr = []; posts.forEach((q, i) => { if (q[1] < 672) { const g = gr[gr.length - 1]; if (g && g.i === i - 1) { g.l.push(q); g.i = i; } else gr.push({ i, l: [q] }); } });
    const ys = gr.map(g => { const x0 = g.l[0][0], x1 = g.l[g.l.length - 1][0], pad = wide ? 105 : w > 700 ? 50 : 40, a = Math.min(...g.l.map(q => q[1])), b = Math.max(...g.l.map(q => q[1])), W = Math.min((x1 - x0) / 2 + pad, 330), D = Math.max((b - a) / 2 + 16, 20); return { x: (x0 + x1) / 2 + 10, y: (a + b) / 2, W, D, H: 120, l: g.l }; });
    if (ys.length > 1 && wide) for (let i = 0; i < ys.length - 1; i++) { const a = ys[i], b = ys[i + 1], g = b.x - b.W - a.x - a.W; if (g > 40 && g < 460) bridge(c, [a.x + a.W * .95, a.y - 4], [b.x - b.W * .95, b.y - 4], 34, br, 1.25); }
    for (const m of ys) {
      soft(c, m.x, m.y + 60, m.W * 1.25, p.mid.shade, .45, .3); const back = m.y - m.D * .72, gap = X => Math.min(...m.l.map(q => Math.min(Math.abs(X - q[0] - 30 * q[2]), 400))), spots = []; for (let u = -.86; u <= .87; u += .06) spots.push([m.x + u * m.W, gap(m.x + u * m.W), u]);
      island(c, R, m.x, m.y, m.W, m.D, m.H, p); const bs = spots.filter(s => Math.abs(s[2]) < .72).sort((a, b) => b[1] - a[1])[0], used = [];
      if (bs && bs[1] > 62) { used.push([bs[0], 62]); }
      for (let i = 0; i < (wide ? 7 : 3); i++) { const s = pk(spots); if (gap(s[0]) < 26 || used.some(e => Math.abs(e[0] - s[0]) < e[1])) continue; used.push([s[0], 34]); tree(c, R, s[0], m.y - m.D * Math.sqrt(1 - s[2] * s[2]) * .8 + 4, rr(52, 100) * sl, R() < .55 ? T1 : T2, R() < .4); }
      if (bs && bs[1] > 62) { house(c, R, bs[0], back + 9, rr(.98, 1.12), pk(WALL), pk(ROOF)); const X = bs[0], Y = back + 15; c.beginPath(); for (let i = -7; i < 8; i++) { if (Math.abs(i + 1) < 2 || Math.abs(X + i * 9 - m.x) > m.W * .8) continue; c.moveTo(X + i * 9, Y + 8 - Math.abs(i) * .5); c.lineTo(X + i * 9, Y - 6 - Math.abs(i) * .5); } const xa = Math.max(X - 64, m.x - m.W * .82), xb = Math.min(X + 64, m.x + m.W * .82); if (xa < X - 22) { c.moveTo(xa, Y - 2); c.lineTo(X - 20, Y); } if (xb > X + 10) { c.moveTo(X + 8, Y); c.lineTo(xb, Y - 2); } ink(c, '#fff0e0', 2.8); flowers(c, R, Array.from({ length: 24 }, () => [Math.max(m.x - m.W * .82, Math.min(m.x + m.W * .82, X + rr(-66, 66))), Y + rr(-3, 5)]), 2.8); }
      tufts(c, onTop(R, m.x, m.y, m.W, m.D, 12 + m.W / 8 | 0), 10, al(p.grass[2], .6)); tufts(c, onTop(R, m.x, m.y, m.W, m.D, 8 + m.W / 12 | 0), 9, al('#f4ffb0', .55)); flowers(c, R, onTop(R, m.x, m.y + 3, m.W, m.D, 10 + m.W / 8 | 0), 2.7);
    }
    /* the road: a garden path on the meadows, trodden cloud between them */
    const isl = x => Math.max(0, ...ys.map(m => { const u = Math.abs(x - m.x) / m.W; return u < .8 ? 1 : u > 1.12 ? 0 : (1.12 - u) / .32; })), a = [[-90, posts[0][1] + 24], ...posts.map(q => [q[0] + 4, q[1] + 3]), [w + 90, posts[7][1] + 20]];
    const road = x => { let i = 0; while (i < a.length - 2 && a[i + 1][0] < x) i++; const t = Math.max(0, Math.min(1, (x - a[i][0]) / (a[i + 1][0] - a[i][0]))), s = t * t * (3 - 2 * t); return a[i][1] + (a[i + 1][1] - a[i][1]) * s; };
    const rib = (d, W, col) => { const u = [], v = []; for (let X = -80; X <= w + 80; X += 9) { const Y = road(X), W1 = W * (.62 + (Y - 580) / 170 * .5) * (1 + .13 * Math.sin(X * .05) + .1 * Math.sin(X * .021 + 2)); u.push([X, Y - W1 + d]); v.unshift([X, Y + W1 + d]); } flow(c, [...u, ...v]); fil(c, col); };
    c.save(); c.beginPath(); for (const m of ys) { c.moveTo(m.x + m.W * .99, m.y); c.ellipse(m.x, m.y, m.W * .99, m.D * .98, 0, 0, TAU); } c.clip(); rib(4, 17, al(p.grass[2], .5)); rib(0, 15, lin(c, 0, 580, 0, 750, '#fff0cc', '#f6d8b4')); rib(-4, 6, 'rgba(255,255,255,.45)');
    c.beginPath(); for (let i = 0; i < w / 14; i++) { const X = R() * w, Y = road(X) + rr(-7, 9); c.moveTo(X + 6, Y); c.ellipse(X, Y, rr(3, 6), rr(1.6, 2.6), 0, 0, TAU); } fil(c, 'rgba(176,120,130,.35)'); c.restore();
    const bank = x => { const s = isl(x), m = ys.reduce((q, e) => Math.abs(x - e.x) < Math.abs(x - q.x) ? e : q, ys[0]); return (road(x) - 9) * (1 - s) + (m.y + m.D + 44) * s; };
    sea(c, R, w, 700, 78, { ...p.near, fog: mix(p.near.low, p.near.top, .3) }, { ky: .5, k: .9, at: bank, wl: 2.2 });
    for (let X = -20; X < w + 20; X += 26) { const s = 1 - isl(X); if (s > .15) soft(c, X, road(X) + 6, 46, mix('#ffffff', p.sun, .25), .5 * s, .34); }
    c.beginPath(); for (let X = 10; X < w; X += 34) if (isl(X) < .1) { const Y = road(X) + (X / 34 % 2 | 0 ? 3 : 8); c.moveTo(X + 8, Y); c.ellipse(X, Y, 7, 2.6, .1, 0, TAU); } fil(c, al(p.near.shade, .34));
    for (const q of posts) { const li = [], s = q[2]; for (let i = 0; i < 6; i++) li.push([q[0] - 30 * s + i * 12 * s + rr(-3, 3), q[1] + 13 * s + rr(-2, 3), rr(6, 12) * s, .9]); if (isl(q[0]) < .5) puffs(c, li, p.near, .6); else { tufts(c, li.map(e => [e[0], e[1] + 1]), 9, p.grass[2]); flowers(c, R, li.map(e => [e[0] + 3, e[1] - 5]), 2.6); } }
    /* a small island or two of turf float in front of the road: room for one to stand */
    for (const [X, Y, s] of turf) { const W = 104 * s, D = 21 * s, y = Y - 4; soft(c, X, Y + 46, W * 1.3, p.near.shade, .6, .4); island(c, R, X, y, W, D, 78 * s, p); tufts(c, onTop(R, X, y, W, D, 16), 9, al(p.grass[2], .6)); const e = Array.from({ length: 22 }, (_, i) => { const u = (i % 2 ? 1 : -1) * rr(.7, .93); return [X + u * W, y + D * rr(-.3, .3)]; }); tufts(c, e, 12, p.grass[2]); flowers(c, R, e.map(q => [q[0] + rr(-4, 4), q[1] - rr(2, 9)]), 2.9); puffs(c, [[-.62, 30, 26], [.55, 34, 30], [-.1, 46, 32], [.9, 30, 18], [-.98, 32, 17]].map(([u, v, r]) => [X + u * W, y + D + v * s, r * s, .8]).sort((a, b) => a[1] - b[1]), p.near, .6); }
    sea(c, R, w, 805, 100, { top: mix(p.near.top, p.near.shade, .28), low: mix(p.near.low, p.deep, .3), shade: mix(p.near.shade, p.deep, .4), lit: mix(p.near.lit, p.near.low, .12), fog: mix(p.near.low, p.deep, .45) }, { ky: .55, k: .85 });
    sea(c, R, w, 905, 130, { top: mix(p.near.low, p.deep, .25), low: mix(p.near.low, p.deep, .72), shade: p.deep, lit: mix(p.near.low, p.near.top, .3), fog: mix(p.near.low, p.deep, .8) }, { ky: .5, k: .6, fill: p.deep });
    { let b = [-1, w * .1]; for (const u of thin ? [.2, .32, .68, .8] : wide ? [.09, .13, .87, .91, .5] : [.13, .5, .87]) { const f = Math.min(...turf.map(t => Math.abs(t[0] - u * w)), 260) + (u === .5 ? -90 : 0) + R() * 60; if (f > b[0]) b = [f, u * w]; } if (R() < .75) { const s = thin ? .6 : .8, y = 862 + rr(-6, 10); whale(c, b[1], y, s, b[1] < w / 2 ? 1 : -1, p); puffs(c, [[-88, 26, 26], [-52, 34, 32], [-10, 32, 34], [34, 36, 34], [74, 28, 26]].map(([u, v, r]) => [b[1] + u * s, y + v * s, r * s * 1.1, .8]), { top: mix(p.near.low, p.deep, .22), low: mix(p.near.low, p.deep, .62), shade: mix(p.near.shade, p.deep, .7), lit: mix(p.near.low, p.near.top, .4) }, .55); } }
    /* a corner of our own meadow, close to the eye */
    for (const s of w > 1000 ? [-1, 1] : [left ? 1 : -1]) { const X = s < 0 ? -10 : w + 10, W = (w < 700 ? 200 : 300) * rr(.9, 1.15), d = -s, g = q => mix(p.grass[q], p.deep, .38); soft(c, X, 940, W * .9, p.deep, .5, .35); flow(c, [[X - d * 60, 900], [X + d * W * .2, 915], [X + d * W * .55, 948], [X + d * W * .85, 985], [X + d * W, 1040], [X - d * 60, 1060]]); fil(c, lin(c, 0, 900, 0, 1000, g(1), g(2))); c.save(); c.clip(); soft(c, X + d * W * .2, 915, W * .5, g(0), .5, .3); c.restore(); const top = Array.from({ length: 26 }, () => { const u = Math.pow(R(), 1.3); return [X + d * u * W * .82, 912 + u * u * 80 + rr(0, 26), rr(.7, 1.5)]; }); tufts(c, top, 26, g(2)); tufts(c, top.slice(0, 12).map(q => [q[0] + 7, q[1] + 3, q[2] * .8]), 24, mix(p.grass[0], p.deep, .2)); flowers(c, R, top.map(q => [q[0] + rr(-8, 8), q[1] - rr(6, 24)]), 4.6); }
    const st = hs, nap = R() < .5 ? ['#c9b8f2', '#8f7fd8'] : ['#b8d0f6', '#7a94dc'];
    return { posts, pals: turf, moon: [w * (left ? rr(.1, .16) : rr(.84, .9)), rr(120, 160), w < 700 ? 50 : 62], secrets: [
      { id: 'hmary1', x: sc[1], y: sc[2], k: w < 700 ? .5 : .62, ms: 3000, idle: (g, t) => napper(g, nap, 0, t), act: (g, q) => napper(g, nap, q, 1.2) },
      { id: 'hmary2', x: hx, y: hy, k: w < 700 ? .5 : .58, ms: 2800, idle: (g, t) => bucket(g, 0, t, st), act: (g, q) => bucket(g, q, 1.2, st) } ] };
  };
  /* little finds. A whale made of cloud comes up to breathe stars; kites and paper planes are out for a flight */
  const whale = (c, x, y, s, m, p) => {
    c.save(); c.translate(x, y); c.scale(s * m, s); c.lineCap = c.lineJoin = 'round'; const a = mix(p.near.lit, '#8fb4ff', .42), b = mix(p.near.low, '#5a78d8', .5), k = mix(p.deep, '#3a3a90', .4); soft(c, -4, -20, 120, '#ffffff', .3, .7);
    const bd = S([-92, 20], [-90, -26], [-58, -58], [-8, -62], [38, -42], [66, -26], [80, -50], [70, -76, 1], [96, -72], [106, -58], [120, -70], [142, -66, 1], [124, -40], [100, -22], [84, 6], [40, 30]); trail(c, [bd]); fil(c, lin(c, -40, -64, 10, 30, mix(a, '#ffffff', .35), [.5, a], b)); ink(c, al(k, .55), 3.4); c.save(); trail(c, [bd]); c.clip(); flow(c, [[-110, -6], [-70, 2], [-30, 2], [10, -8], [40, -4], [30, 40], [-110, 40]]); fil(c, lin(c, 0, -8, 0, 30, '#ffffff', mix(p.near.lit, b, .35))); c.beginPath(); for (let i = 0; i < 6; i++) { c.moveTo(-88 + i * 15, 2 + i % 2 * 2); c.quadraticCurveTo(-82 + i * 16, 14, -84 + i * 18, 30); } ink(c, al(b, .5), 2.4); flow(c, [[-84, -30], [-58, -52], [-20, -57], [16, -48], [-20, -50], [-56, -44]]); fil(c, 'rgba(255,255,255,.6)'); c.beginPath(); for (const [X, Y, r] of [[4, -44, 4], [18, -36, 3], [32, -30, 3.6], [14, -26, 2.4]]) { c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } fil(c, 'rgba(255,255,255,.55)'); c.restore();
    c.beginPath(); c.arc(-56, -14, 7, 3.5, 5.9); ink(c, '#2f2a6a', 3.6); c.beginPath(); c.arc(-76, 0, 9, .2, 1.5); ink(c, '#2f2a6a', 2.8); c.beginPath(); c.ellipse(-46, -4, 8, 5, 0, 0, TAU); fil(c, 'rgba(255,130,160,.5)'); flow(c, [[-22, -2], [-8, 2], [10, 20], [2, 32], [-20, 22], [-30, 8]]); fil(c, b); ink(c, al(k, .5), 2.6);
    c.beginPath(); c.moveTo(-34, -64); c.bezierCurveTo(-36, -86, -58, -88, -60, -76); c.moveTo(-34, -64); c.bezierCurveTo(-32, -88, -10, -90, -8, -78); ink(c, 'rgba(255,255,255,.85)', 5); for (const [X, Y, r, q] of [[-66, -96, 8, .2], [-34, -108, 10, 0], [0, -98, 7, -.3]]) { star(c, X, Y, r, q); fil(c, '#ffe79a'); } c.restore();
  };
  const kite = (c, x, y, X, Y, s, col) => {                      // held at x, y; flies at X, Y
    c.save(); c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + X) / 2, y + (Y - y) * .15, X, Y + 6 * s); ink(c, 'rgba(255,248,230,.75)', 1.5); c.translate(X, Y); c.rotate(X > x ? .35 : -.35); c.scale(s, s); const T = [];
    c.beginPath(); c.moveTo(0, 34); c.bezierCurveTo(-22, 54, 20, 66, -4, 92); ink(c, '#fff0dc', 2.4); for (const [a, b, r] of [[-7, 50, .5], [7, 66, -.4], [2, 82, .5]]) { c.save(); c.translate(a, b); c.rotate(r); path(c, [[0, 0], [-10, -6], [-10, 6]]); fil(c, col[1]); path(c, [[0, 0], [10, -6], [10, 6]]); fil(c, col[2]); c.restore(); }
    const pl = [[[0, -38], [-25, -6], [0, -6]], [[0, -38], [25, -6], [0, -6]], [[-25, -6], [0, 34], [0, -6]], [[25, -6], [0, 34], [0, -6]]]; pl.forEach((q, i) => { path(c, q); fil(c, [col[0], col[1], col[2], col[0]][i]); }); path(c, [[0, -38], [25, -6], [0, 34], [-25, -6]]); ink(c, '#5a3a78', 3); c.beginPath(); c.moveTo(0, -38); c.lineTo(0, 34); c.moveTo(-25, -6); c.lineTo(25, -6); ink(c, 'rgba(90,58,120,.6)', 2); c.beginPath(); for (const e of [-1, 1]) { c.moveTo(e * 8 + 2.6, -13); c.ellipse(e * 8, -13, 2.6, 3.4, 0, 0, TAU); } fil(c, '#3a2460'); c.beginPath(); c.arc(0, -4, 6, .3, P - .3); ink(c, '#3a2460', 2.4); c.restore();
  };
  const plane = (c, x, y, s, m, dk) => { c.save(); c.translate(x, y); c.scale(s * m, s); c.lineCap = c.lineJoin = 'round'; c.setLineDash([2, 9]); c.beginPath(); c.moveTo(-34, 6); c.bezierCurveTo(-70, 22, -74, -22, -98, -2); c.bezierCurveTo(-116, 14, -130, 6, -140, -4); ink(c, 'rgba(255,255,255,.7)', 2.6); c.setLineDash([]); path(c, [[34, -14], [-30, -10], [-12, 0]]); fil(c, '#ffffff'); path(c, [[34, -14], [-12, 0], [-14, 16], [-4, 5]]); fil(c, mix('#ffffff', dk, .4)); path(c, [[34, -14], [-4, 5], [10, 14]]); fil(c, '#f0ecff'); path(c, [[34, -14], [-30, -10], [-12, 0], [-14, 16], [-4, 5], [10, 14]]); ink(c, al(dk, .7), 2.4); c.restore(); };
  const ez = (q, a, b) => { const t = Math.max(0, Math.min(1, (q - a) / (b - a))); return t * t * (3 - 2 * t); };
  /* a very small cloud asleep. It wakes, breathes in, sneezes a rainbow, and sleeps again */
  const napper = (c, col, q, t) => {
    const on = q > 0 && q < 1, wake = on ? ez(q, .04, .12) - ez(q, .84, .95) : 0, inh = on ? ez(q, .14, .3) - ez(q, .31, .36) : 0, bow = on ? ez(q, .32, .46) * (1 - ez(q, .72, .86)) : 0, br = 1 + Math.sin(t * 1.6) * .015 * (1 - wake) + inh * .12;
    c.save(); c.lineCap = c.lineJoin = 'round';
    if (bow > .01) ['#ff8fa0', '#ffc36a', '#fff09a', '#9ce8b4', '#92c4ff', '#c8a4ff'].forEach((k, i) => { c.globalAlpha = bow * .92; c.beginPath(); c.arc(26, 8, 80 - i * 6.4, P * 1.12, P * (1.12 + .84 * Math.min(1, bow * 1.15))); ink(c, k, 7); }); c.globalAlpha = 1; if (bow > .8) { c.globalAlpha = (bow - .8) * 5; c.beginPath(); for (const [x, y, r] of [[76, 6, 11], [90, 2, 14], [103, 6, 11], [90, 11, 12]]) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } fil(c, '#ffffff'); c.globalAlpha = 1; }
    c.translate(-14, 14 - inh * 6); c.scale(br, br * (1 + inh * .06)); if (on) c.rotate(-.1 * inh + .12 * (ez(q, .3, .34) - ez(q, .36, .5)));
    const B = () => { c.beginPath(); c.moveTo(-46, 30); c.bezierCurveTo(-76, 30, -78, -8, -50, -10); c.bezierCurveTo(-50, -36, -20, -44, -8, -28); c.bezierCurveTo(6, -52, 44, -40, 40, -12); c.bezierCurveTo(70, -14, 74, 28, 46, 30); c.closePath(); };
    B(); fil(c, lin(c, 0, -44, 0, 32, mix(col[0], '#ffffff', .22), [.55, mix(col[0], col[1], .25)], mix(col[1], '#4a3a90', .15))); ink(c, mix(col[1], '#3a2a80', .25), 2.4);
    c.beginPath(); c.moveTo(-58, 6); c.quadraticCurveTo(-56, -4, -44, -3); c.moveTo(-42, -16); c.quadraticCurveTo(-36, -32, -20, -28); c.moveTo(4, -32); c.quadraticCurveTo(16, -40, 28, -30); ink(c, 'rgba(255,255,255,.55)', 5);
    c.beginPath(); c.ellipse(-31, 14, 8, 5, 0, 0, TAU); c.moveTo(35, 14); c.ellipse(27, 14, 8, 5, 0, 0, TAU); fil(c, 'rgba(255,130,170,.55)');
    const dk = '#3a2a6a'; if (wake > .5 && inh < .6 && !(q > .31 && q < .4)) { for (const X of [-18, 14]) { c.beginPath(); c.ellipse(X, 3, 6.5, 8 * wake, 0, 0, TAU); fil(c, dk); c.beginPath(); c.arc(X + 2.2, 0, 2.6, 0, TAU); fil(c, '#fff'); } } else { c.beginPath(); for (const X of [-18, 14]) { c.moveTo(X - 7, 3); c.quadraticCurveTo(X, on && inh > .3 ? -4 : 9, X + 7, 3); } ink(c, dk, 3.2); }
    c.beginPath(); if (on && q > .14 && q < .4) { c.ellipse(-2, 16, 4 + inh * 3, 3 + inh * 6, 0, 0, TAU); fil(c, '#8a3a72'); } else { c.moveTo(-7, 13); c.quadraticCurveTo(-2, 18 + bow * 3, 3, 13); ink(c, dk, 2.8); } c.restore();
    if (!on) { const f = t * .4 % 1; c.globalAlpha = Math.sin(P * f) * .8; c.beginPath(); c.arc(44 + f * 14, -24 - f * 30, 3 + f * 5, 0, TAU); ink(c, '#f4eeff', 2.4); c.globalAlpha = 1; } else if (q > .32 && q < .6) { c.globalAlpha = 1 - ez(q, .34, .6); c.beginPath(); for (let i = 0; i < 9; i++) { const a = i * .5 - 1.6, d = 20 + ez(q, .32, .6) * (50 + i * 5), X = -14 + Math.cos(a) * d, Y = 30 + Math.sin(a) * d * .7; c.moveTo(X + 3.5, Y); c.arc(X, Y, 3.5, 0, TAU); } fil(c, '#ffffff'); c.globalAlpha = 1; }
  };
  const star = (c, x, y, r, a) => { c.beginPath(); const l = []; for (let i = 0; i < 10; i++) { const q = a - P / 2 + i * P / 5, d = i % 2 ? r * .56 : r; l.push([x + Math.cos(q) * d, y + Math.sin(q) * d]); } flow(c, l.flatMap((e, i) => i % 2 ? [e] : [e, e])); };
  /* a bucket on a rope with a star that fell in. It jumps out, somersaults and hides again */
  const bucket = (c, q, t, d) => {
    const on = q > 0 && q < 1, sw = Math.sin(t * .9) * .05 + (on ? Math.sin(q * 30) * .14 * (1 - q) * ez(q, 0, .08) : 0), up = on ? Math.sin(P * Math.max(0, Math.min(1, (q - .12) / .7))) : 0, pe = on ? 0 : Math.max(0, Math.sin(t * .7)) * 5;
    c.save(); c.lineCap = c.lineJoin = 'round'; c.translate(0, -92); c.rotate(sw); c.translate(0, 92);
    soft(c, 0, -14, 62, '#ffe27a', .75); c.beginPath(); c.moveTo(0, -92); c.lineTo(0, -40); c.moveTo(-25, -6); c.quadraticCurveTo(0, -74, 25, -6); ink(c, '#6a4458', 3.4); c.beginPath(); c.ellipse(0, -6, 27, 8, 0, 0, TAU); fil(c, '#5a3350');
    const X = Math.sin(up * 2.4) * d * 34 * (up > 0 ? 1 : 0), Y = -14 - pe - up * 70; star(c, X, Y, 23, on ? ez(q, .12, .82) * TAU * 2 : Math.sin(t * .7) * .12); fil(c, lin(c, X - 14, Y - 18, X + 12, Y + 18, '#fffbd0', '#ffc64a')); ink(c, '#d9843c', 2.6);
    c.beginPath(); for (const s of [-1, 1]) { c.moveTo(X + s * 6 + 2.4, Y - 1); c.ellipse(X + s * 6, Y - 1, 2.4, 3.4, 0, 0, TAU); } fil(c, '#5a2f50'); if (up > .1) { c.beginPath(); c.arc(X, Y + 3, 4, .2, P - .2); ink(c, '#5a2f50', 2); c.beginPath(); for (let i = 0; i < 6; i++) { const f = (q * 3 + i / 6) % 1, r = 3.4 * (1 - f); c.moveTo(X + Math.cos(i * 2.1) * (18 + f * 34) + r, Y + 12 + f * 44); c.arc(X + Math.cos(i * 2.1) * (18 + f * 34), Y + 12 + f * 44, r, 0, TAU); } fil(c, '#ffe98a'); }
    c.beginPath(); c.moveTo(-27, -6); c.bezierCurveTo(-14, 4, 14, 4, 27, -6); c.lineTo(21, 32); c.quadraticCurveTo(0, 41, -21, 32); c.closePath(); fil(c, lin(c, -26, 0, 26, 0, '#e8a878', [.5, '#b8785e'], '#7a4a68')); ink(c, '#5a3350', 3);
    c.beginPath(); c.moveTo(-24, 8); c.quadraticCurveTo(0, 18, 24, 8); c.moveTo(-22, 25); c.quadraticCurveTo(0, 34, 22, 25); ink(c, '#8fb4d8', 4.2); c.restore();
  };
}
