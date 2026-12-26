/* The example shown with little lights: frames of ten, garlands of ten, rows. h = {t, a, b, ...} from the example, step 1 shows, step 2 counts. */
const bead = (d, kind) => made(`bead|${Math.round(d * 2)}|${kind}`, d * 1.3, d * 1.3, c => {
  c.translate(d * .65, d * .65); const r = d * .43; if (kind === 'no') { c.fillStyle = 'rgba(255,255,255,.07)'; c.strokeStyle = 'rgba(225,215,255,.55)'; c.lineWidth = Math.max(1.2, d * .06); c.setLineDash && c.setLineDash([d * .15, d * .12]); c.beginPath(); c.arc(0, 0, r * .9, 0, TAU); c.fill(); c.stroke(); return; }
  const [a, b, e] = { y: ['#fff8d2', '#ffc93f', '#b3691b'], p: ['#ffe6f1', '#ff7fb2', '#a52c6c'] }[kind], g = c.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.strokeStyle = e; c.lineWidth = Math.max(1, d * .05); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke();
});
const Help = {
  h: null, t: 0, step: 1, a: 0,
  open(h, step = 1) { if (!h) return; if (this.h !== h || this.step !== step) { this.t = 0; this.n = -1; } this.h = h; this.step = step; }, close() { this.h = null; },
  draw(c, R, dt) {
    this.a = clamp(this.a + (this.h ? dt * 5 : -dt * 7)); if (this.h) this.last = this.h; const h = this.last; if (!this.a || !h) return; this.t += dt;
    c.save(); c.globalAlpha = this.a; const g = 14; c.translate(R.x + R.w / 2, R.y + R.h / 2); c.scale(.94 + .06 * ease(this.a), .94 + .06 * ease(this.a)); c.translate(-R.x - R.w / 2, -R.y - R.h / 2);
    let S = null; try { S = this.plan(h, { x: R.x + g, y: R.y + g, w: R.w - 2 * g, h: R.h - 2 * g }); } catch (e) { console.error('help', h, e); }
    if (S) { const pad = 14, x0 = Math.max(R.x, S.box[0] - pad), y0 = Math.max(R.y, S.box[1] - pad), x1 = Math.min(R.x + R.w, S.box[2] + pad), y1 = Math.min(R.y + R.h, S.box[3] + pad); panel(c, x0, y0, x1 - x0, y1 - y0, 22, 'rgba(24,16,74,.84)'); S.paint(c); } c.restore();
  },
  B(c, x, y, d, k, a = 1, num) { if (a <= 0) return; const A = c.globalAlpha; c.globalAlpha = A * a; const s = bead(d, k); c.drawImage(s.c, x - s.w / 2, y - s.h / 2, s.w, s.h); if (num) say(c, num, x, y, d * .5, 'ink'); c.globalAlpha = A; },
  tick(i) { if (i > this.n) { this.n = i; Snd.bead(i); } },
  /* garlands of ten on the left, single lights in frames on the right */
  tens(R, tens, ones, cap) {
    const nt = Math.max(1, tens), fr = ones > 10 ? 2 : 1, cw = nt * 1.22 + (ones ? 1.7 + 5 * 1.42 : 0), rows = 10.2 + (cap ? 2.1 : 0), d = Math.min(R.w / cw, R.h / rows, 30), w = cw * d, x0 = R.x + (R.w - w) / 2 + d * .61, y0 = R.y + (R.h - rows * d) / 2 + d * .55, ox = x0 + nt * 1.22 * d + d * 1.5, H1 = 10 * d, fh = 2 * 1.42 * d, gap = d * .8, oy = y0 - d * .5 + (H1 - (fr * fh + (fr - 1) * gap)) / 2 + d * .71;
    return { d, box: [x0 - d * .6, y0 - d * .5, x0 - d * .6 + w, y0 - d * .5 + rows * d], rod: (r, j) => [x0 + r * 1.22 * d, y0 + (9 - j) * d], one: n => [ox + (n % 5) * 1.42 * d, oy + Math.floor(n / 10) * (fh + gap) + Math.floor((n % 10) / 5) * 1.42 * d],
      rails: (c, n) => { for (let r = 0; r < n; r++) panel(c, x0 + (r * 1.22 - .54) * d, y0 - .56 * d, 1.08 * d, 10.12 * d, .5 * d, 'rgba(225,215,255,.13)'); },
      frames: (c, n = fr) => { if (ones) for (let f = 0; f < n; f++) { c.strokeStyle = 'rgba(225,215,255,.38)'; c.lineWidth = 1.5; const x = ox - .71 * d, y = oy - .71 * d + f * (fh + gap); c.strokeRect(x, y, 5 * 1.42 * d, fh); } }, capY: y0 + H1 + d * .75, tx: x0 + (nt - 1) * .61 * d, ox: ox + 2 * 1.42 * d };
  },
  /* one or two frames of ten with large places */
  frame(R, n) {
    const f = n > 10 ? 2 : 1, side = R.w > R.h * 1.9 || f === 1, cw = (side ? f * 5 + (f - 1) * .5 : 5), ch = (side ? 2 : f * 2 + (f - 1) * .4), d = Math.min(R.w / cw, R.h / ch, 66), x0 = R.x + (R.w - cw * d) / 2, y0 = R.y + (R.h - ch * d) / 2, at = i => { const k = Math.floor(i / 10), j = i % 10; return [x0 + (side ? k * 5.5 * d : 0) + (j % 5 + .5) * d, y0 + (side ? 0 : k * 2.4 * d) + (Math.floor(j / 5) + .5) * d]; };
    return { d: d * .84, at, box: [x0, y0, x0 + cw * d, y0 + ch * d], frames: c => { c.strokeStyle = 'rgba(225,215,255,.45)'; c.lineWidth = 2; for (let k = 0; k < f; k++) { const [x, y] = at(k * 10); c.strokeRect(x - d / 2, y - d / 2, 5 * d, 2 * d); c.globalAlpha *= .5; c.beginPath(); for (let i = 1; i < 5; i++) { c.moveTo(x - d / 2 + i * d, y - d / 2); c.lineTo(x - d / 2 + i * d, y + 1.5 * d); } c.moveTo(x - d / 2, y + d / 2); c.lineTo(x + 4.5 * d, y + d / 2); c.stroke(); c.globalAlpha *= 2; } } };
  },
  plan(h, R) {
    const t = this.t, two = this.step > 1, B = this.B, go = (a, d = .5) => ease((t - a) / d), n0 = v => Math.max(0, v | 0), self = this;
    if (h.t === 'add') {
      const a = n0(h.a), b = n0(h.b) + n0(h.c), s = a + b;
      if (s <= 20) { const F = this.frame(R, s); return { box: F.box, paint(c) { F.frames(c); for (let i = 0; i < s; i++) { const [x, y] = F.at(i), k = two ? clamp((t - .3 - i * .22) * 6) : 1; if (i < a) { B(c, x, y, F.d, 'y', two ? .45 + .55 * k : 1, two && k > .5 ? i + 1 : 0); } else { const q = two ? 1 : go(.55 + (i - a) * .12, .45), y1 = y + (1 - q) * F.d * 1.2; B(c, x, y1, F.d, 'p', two ? .45 + .55 * k : q, two && k > .5 ? i + 1 : 0); if (!two && q > .5) self.tick(i); } if (two && k > .5) self.tick(i); } } }; }
      const ta = a / 10 | 0, tb = b / 10 | 0, oa = a % 10, ob = b % 10, os = oa + ob, up = os >= 10 ? 1 : 0, P = this.tens(R, ta + tb + up, os, 1);
      return { box: P.box, paint(c) {
        P.frames(c); P.rails(c, ta + tb); for (let r = 0; r < ta + tb; r++) for (let j = 0; j < 10; j++) { const [x, y] = P.rod(r, j); B(c, x, y, P.d, r < ta ? 'y' : 'p', r < ta ? 1 : go(.3 + (r - ta) * .12, .3)); }
        const m = go(1.3, .7), f = up ? go(2.7, .9) : 0;
        for (let i = 0; i < os; i++) { const A = i < oa, s0 = P.one(A ? i : os > 10 ? 10 + i - oa : i), e = P.one(i); let x = A ? e[0] : lerp(s0[0], e[0], m), y = A ? e[1] : lerp(s0[1], e[1], m); if (up && i < 10 && f > 0) { const q = P.rod(ta + tb, i); x = lerp(x, q[0], f); y = lerp(y, q[1], f) - Math.sin(f * Math.PI) * P.d; } B(c, x, y, P.d, A ? 'y' : 'p', A ? 1 : go(.7, .3)); }
        if (up && f <= 0 && m >= 1) { const [x, y] = P.one(0); c.strokeStyle = '#ffd75e'; c.lineWidth = 3; c.strokeRect(x - .71 * P.d, y - .71 * P.d, 7.1 * P.d, 2.84 * P.d); } if (up && f > .98) self.tick(4);
        const px = P.d * 1.25, T1 = (ta + tb) * 10, full = two && t > (up ? 3.7 : 1.6); say(c, full ? T1 + up * 10 : tb && ta ? `${ta * 10} + ${tb * 10}` : T1 || (up ? 10 : ''), P.tx, P.capY, px, 'pale'); if (os) say(c, full ? os - up * 10 : oa && ob ? `${oa} + ${ob}` : os, P.ox, P.capY, px, 'pale');
      } };
    }
    if (h.t === 'sub') {
      const a = n0(h.a), b = Math.min(a, n0(h.b)), l = a - b;
      if (a <= 20) { const F = this.frame(R, a); return { box: F.box, paint(c) { F.frames(c); for (let i = 0; i < a; i++) { const [x, y] = F.at(i), q = i < l ? 0 : go(.7 + (a - 1 - i) * .13, .5), k = two && i < l ? clamp((t - 1.2 - b * .13 - i * .22) * 6) : 0; if (q > 0) B(c, x, y, F.d, 'no', q); if (q < 1) B(c, x + q * F.d * .5, y - q * F.d * 1.5, F.d, 'y', 1 - q, k > .5 ? i + 1 : 0); if (q > .1 && q < .9) self.tick(a - i); if (k > .5) self.tick(100 + i); } } }; }
      const ta = a / 10 | 0, oa = a % 10, tb = b / 10 | 0, ob = b % 10, br = oa < ob ? 1 : 0, ones = oa + br * 10, P = this.tens(R, ta, Math.max(ones, 1), 1), lt = ta - br - tb, lo = ones - ob;
      return { box: P.box, paint(c) {
        P.frames(c, ones > 10 ? 2 : 1); P.rails(c, ta); const f = br ? go(.7, .9) : 0, t1 = br ? 2 : .8, t2 = t1 + .3 + tb * .25;
        for (let r = 0; r < ta - br; r++) { const q = r < lt ? 0 : go(t1 + (ta - br - 1 - r) * .22, .45); for (let j = 0; j < 10; j++) { const [x, y] = P.rod(r, j); if (q > 0) B(c, x, y, P.d, 'no', q * .7); B(c, x, y - q * P.d * 2, P.d, 'y', 1 - q); } if (q > .1 && q < .9) self.tick(r + 20); }
        for (let i = 0; i < ones; i++) { let [x, y] = P.one(i); const fromRod = br && i >= oa, q = i < lo ? 0 : go(t2 + (ones - 1 - i) * .12, .4); if (fromRod) { const s = P.rod(ta - 1, i - oa); x = lerp(s[0], x, f); y = lerp(s[1], y, f) - Math.sin(f * Math.PI) * P.d; } if (q > 0) B(c, x, y, P.d, 'no', q * .7); B(c, x, y - q * P.d * 1.4, P.d, fromRod ? 'p' : 'y', 1 - q); if (q > .1 && q < .9) self.tick(60 - i); }
        const px = P.d * 1.25, end = two && t > t2 + ob * .12 + .4, w = br && f > .9 ? 1 : 0, T1 = (ta - w) * 10, O1 = oa + w * 10; say(c, end ? lt * 10 || '' : tb && T1 ? `${T1} − ${tb * 10}` : T1 || '', P.tx, P.capY, px, 'pale'); if (O1) say(c, end ? lo : ob && (!br || w) ? `${O1} − ${ob}` : O1, P.ox, P.capY, px, 'pale');
      } };
    }
    if (h.t === 'gapadd' || h.t === 'gapsub' || h.t === 'pair') {
      const s = n0(h.total), a = Math.min(s, n0(h.t === 'gapadd' ? h.a : h.t === 'gapsub' ? h.left : h.a)), rest = s - a;
      if (s <= 20) { const F = this.frame(R, s); return { box: F.box, paint(c) { F.frames(c); for (let i = 0; i < s; i++) { const [x, y] = F.at(i), k = two && i >= a ? clamp((t - .4 - (i - a) * .3) * 6) : 0; B(c, x, y, F.d, i < a || !a ? 'y' : 'no', i < a || !a ? 1 : .75 + .25 * Math.sin(t * 5)); if (k > 0 && a) { B(c, x, y, F.d, 'p', k, i - a + 1); if (k > .5) self.tick(i - a); } } } }; }
      const P = this.tens(R, Math.ceil(s / 10), 0, 0); return { box: P.box, paint(c) { P.rails(c, Math.ceil(s / 10)); for (let i = 0; i < s; i++) { const [x, y] = P.rod(i / 10 | 0, i % 10), on = i < a || !a, k = two && !on ? clamp((t - .4 - (i - a) * .06) * 6) : 0; B(c, x, y, P.d, on ? 'y' : 'no', on ? 1 : .75 + .25 * Math.sin(t * 5)); if (k > 0) { B(c, x, y, P.d, 'p', k); if (k > .5) self.tick(i - a); } } } };
    }
    if (h.t === 'mul' || h.t === 'div') {
      const mul = h.t === 'mul', rows = Math.max(1, n0(mul ? h.rows : h.by)), cols = Math.max(1, mul ? n0(h.cols) : Math.round(h.total / h.by)), d = Math.min((R.w) / (cols + (mul ? 2.6 : .8)), R.h / (rows * 1.12), 44), w = (cols + (mul ? 2.6 : .8)) * d, ht = rows * 1.12 * d, x0 = R.x + (R.w - w) / 2, y0 = R.y + (R.h - ht) / 2;
      return { box: [x0, y0, x0 + w, y0 + ht], paint(c) { for (let r = 0; r < rows; r++) { const y = y0 + (r + .5) * 1.12 * d; panel(c, x0, y - d * .52, (cols + .5) * d, d * 1.04, d * .4, 'rgba(255,255,255,.1)'); for (let j = 0; j < cols; j++) { const k = mul ? go(.15 + r * (two ? .5 : .16), .25) : clamp((t - .3 - (j * rows + r) * Math.min(.14, 5 / (rows * cols))) * 7); B(c, x0 + (j + .75) * d, y - (1 - k) * d * .7, d * .92, r % 2 ? 'p' : 'y', k); if (k > .5) self.tick(mul ? r : j * rows + r); } if (mul) { const k = go(.2 + r * (two ? .5 : .16), .25); if (two || r === rows - 1 && 0) { const A = c.globalAlpha; c.globalAlpha = A * k; say(c, (r + 1) * cols, x0 + (cols + 1.65) * d, y, d * .82, 'pale'); c.globalAlpha = A; } } } } };
    }
    if (h.t === 'cmp') {
      const v = [n0(h.a), n0(h.b)], wd = R.w / 2 - 10, need = k => (k > 10 ? Math.ceil(k / 10 - .001) : 0), big = Math.max(...v), rods = Math.max(1, Math.ceil(big / 10)), d = Math.min(wd / (rods * 1.22), R.h / 12.4, 30), w = rods * 1.22 * d, tot = 2 * w + 3 * d, x0 = R.x + (R.w - tot) / 2, y0 = R.y + (R.h - 12.2 * d) / 2;
      return { box: [x0, y0, x0 + tot, y0 + 12.2 * d], paint(c) { v.forEach((m, s) => { const bx = x0 + s * (w + 3 * d); for (let i = 0; i < m; i++) { const k = clamp((t - (i / 10 | 0) * .1) * 5); B(c, bx + ((i / 10 | 0) + .61) * 1.22 * d - .14 * d, y0 + (9.5 - i % 10) * d, d, s ? 'p' : 'y', k); } say(c, m, bx + w / 2, y0 + 11.3 * d, d * 1.5, 'pale'); }); } };
    }
    return null;
  },
};
