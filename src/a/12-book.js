/* The book: friends, and secrets as question marks until they are found. What she has found stands first. */
const ORDER = ['lis', 'more', 'zyma', 'hmary', 'pechera', 'dahy'];
/* names of the little scenes: two in every landscape */
const SCENES = { lis1: 'сова в дуплі', lis2: 'мишка вдома', more1: 'перлина', more2: 'восьминіжка', zyma1: 'сердечка', zyma2: 'зайчик у снігу', hmary1: 'хмаринка', hmary2: 'зірка у відрі', pechera1: 'кристали', pechera2: 'вагонетка', dahy1: 'сова у вікні', dahy2: 'сажотрус' };
const HUES = { lis: '96,170,140', more: '80,160,215', zyma: '150,170,235', hmary: '225,150,205', pechera: '165,115,225', dahy: '225,160,110' };
const Book = {
  btns: [], tab: 0, y: 0, v: 0, big: null,
  enter() { this.y = this.v = 0; this.big = null; this.t0 = T; this.layout(); }, resize() { this.layout(); this.y = clamp(this.y, 0, this.max); }, leave() {},
  layout() {
    const m = 14, r = clamp(Math.min(W, H) * .058, 21, 30), L = this.L = { r, m }, cols = L.cols = H < 460 || W >= 900 ? 6 : W >= 560 ? 4 : 3, g = L.g = clamp(W * .016, 9, 18), wd = Math.min(W - 2 * m, 1060); L.head = m * 2 + r * 2; L.top = L.head + g; L.cw = (wd - g * (cols - 1)) / cols; L.lab = clamp(L.cw * .125, 13, 21); L.ch = L.cw + L.lab * 1.7; L.x0 = (W - wd) / 2;
    const F = Object.keys(Store.d.f), S = Object.keys(Store.d.s), dg = Array.from({ length: 10 }, (_, i) => 'dg_' + i).filter(i => PICS[i]).map(i => ({ id: i, name: PICS[i].name, pic: i })), sec = ORDER.filter(i => WORLDS[i]).flatMap(w => [1, 2].map(n => ({ id: w + n, name: SCENES[w + n], w }))), late = a => (x, y) => a.indexOf(y.id) - a.indexOf(x.id);
    this.sets = [friends().sort((a, b) => ORDER.indexOf(a.world) - ORDER.indexOf(b.world)).map(p => ({ id: p.id, name: p.name, pic: p.id, w: p.world, on: !!Store.d.f[p.id] })).sort(late(F)), [...SECRETS.map(([id, name]) => ({ id, name })), ...dg, ...sec].map(o => ({ ...o, sec: 1, on: !!Store.d.s[o.id] })).sort(late(S))];
    for (const A of this.sets) { let y = 0; A.forEach((o, i) => { const c = i % cols; o.x = L.x0 + c * (L.cw + g); o.y0 = y; o.h = L.ch; if (c === cols - 1 || i === A.length - 1) y += L.ch + g; }); A.end = y; A.px = Math.min(L.lab, ...A.map(o => L.cw * .87 / wide(o.name, 1))); }
    this.max = Math.max(0, L.top + this.sets[this.tab].end - g + m - H); L.tw = Math.min(168, (W - 2 * (m * 2 + 2 * r)) / 2 - 3); this.btns = [{ id: 'x', x: m + r, y: m + r, r: r + 8, tap: () => { Snd.page(); go(Home); } }];
  },
  /* a little scene lives inside its landscape: that one is painted once, very small, to ask for it; one landscape in a frame at most */
  scene(o) {
    const w = WORLDS[o.w]; if (!w) return null; if (!w._sc) { if (this.asked) return null; this.asked = 1; w._sc = {}; try { const c = newCanvas(2, 2).getContext('2d'); c.scale(.001, .001); const r = w.paint(c, 1460, 1000, seeded(7)), z = w.z; for (const s of r.secrets || []) if (s && s.id && s.act) w._sc[s.id] = { s, z }; } catch (e) { console.error(e); } }
    const q = w._sc[o.id]; if (!q) return null; if (!q.k) this.measure(w, q); return q;
  },
  /* how much room the scene needs, so that every one fills its circle equally */
  measure(w, q) {
    q.k = 1 / 115; q.x = q.y = 0; try { if (q.z !== undefined) w.z = q.z; const c = newCanvas(100, 100), x = c.getContext('2d', { willReadFrequently: true }); let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const t of q.s.fit ? [0, .45] : [.3, .45, .6]) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 100, 100); x.setTransform(.2, 0, 0, .2, 50, 50); if (t) q.s.act(x, t); else q.s.still(x); const p = x.getImageData(0, 0, 100, 100).data; for (let i = 0; i < 1e4; i++) if (p[i * 4 + 3] > 90) { const X = i % 100, Y = i / 100 | 0; a = Math.min(a, X); b = Math.max(b, X); d = Math.min(d, Y); e = Math.max(e, Y); } }
      free(c); if (b > a + 3 && e > d + 3) { q.x = q.s.fit ? 0 : ((a + b + 1) / 2 - 50) * 5; q.y = ((d + e + 1) / 2 - 50) * 5; q.k = .8 / (Math.max(b - a, e - d) * 5) * 2; } } catch (e) { /* the common size */ }
  },
  /* a found secret in its circle, z wide; t: how far its scene has gone */
  icon(c, o, x, y, z, t = .45) {
    if (!o.sec) return put(c, pic(o.pic, z, o.on ? 'full' : 'shade'), x, y); const R = z * .47; if (!o.on) return say(c, '?', x, y, z * .5, 'pale');
    const w = WORLDS[o.w]; c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = w ? mix(w.night || '#2b2a72', '#a9a0ff', .42) : '#5b51ae'; c.fill(); c.clip(); const p = z * .74;
    if (o.w) { const q = this.scene(o); if (q) { if (q.s.still) put(c, made(`st|${o.id}|${Math.round(z)}`, R * 2, R * 2, g => { g.translate(R, R); g.scale(R * q.k, R * q.k); g.translate(-q.x, -q.y); if (q.z !== undefined) w.z = q.z; g.lineJoin = g.lineCap = 'round'; q.s.still(g); }), x, y); c.translate(x, y); c.scale(R * q.k, R * q.k); c.translate(-q.x, -q.y); try { if (q.z !== undefined) w.z = q.z; q.s.act(c, t); } catch (e) { /* only a small picture */ } } }
    else if (o.pic) put(c, pic(o.pic, p, 'full'), x, y);
    else if (o.id === 'chainyk') put(c, pic('x_tea', z * .84, 'full'), x, y); else if (o.id === 'loskit') Hero.draw(c, x, y, z * .82, { bare: 1, dim: .7 });
    else if (o.id === 'misyats') { put(c, made('mi' + Math.round(z), z, z, g => { g.translate(z / 2, z / 2); g.fillStyle = '#ffe6a6'; g.beginPath(); g.arc(0, 0, z * .29, 0, TAU); g.fill(); g.strokeStyle = '#7a4a4a'; g.lineWidth = z * .025; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * z * .1, 0, z * .05, .3, Math.PI - .3); g.stroke(); } g.beginPath(); g.arc(0, z * .09, z * .045, .3, Math.PI - .3); g.stroke(); }), x, y + z * .07); cap(c, x - z * .03, y - z * .12, z * .38, -.15); }
    else if (o.id === 'suziria') { const P = [[-.3, .12], [-.14, -.16], [.05, .05], [.2, -.22], [.32, .16]]; c.strokeStyle = 'rgba(255,240,190,.7)'; c.lineWidth = Math.max(2, z * .014); c.beginPath(); P.forEach(q => c.lineTo(x + q[0] * z, y + q[1] * z)); c.stroke(); P.forEach(q => put(c, bit('star', '#fff1b8'), x + q[0] * z, y + q[1] * z, z / 120)); }
    else if (o.id === 'zirka') { const g = c.createLinearGradient(x + z * .16, y + z * .1, x - z * .36, y - z * .26); g.addColorStop(0, '#fff3c0'); g.addColorStop(1, 'rgba(255,243,192,0)'); c.strokeStyle = g; c.lineWidth = z * .07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + z * .16, y + z * .1); c.lineTo(x - z * .36, y - z * .26); c.stroke(); put(c, bit('star', '#ffd75e'), x + z * .17, y + z * .11, z / 55); }
    else ['Б', 'л', 'и'].forEach((s, i) => say(c, s, x + (i - 1) * z * .23, y + (i % 2 ? -.07 : .06) * z, z * .34, 'gold'));
    c.restore();
  },
  card(c, o, x, y) {
    const L = this.L, z = L.cw, q = z * .14; if (o.on) { panel(c, x, y, z, o.h, q, `rgba(${HUES[o.w] || '190,170,240'},.42)`); c.save(); c.strokeStyle = 'rgba(255,248,226,.5)'; c.lineWidth = 2; c.beginPath(); rrect(c, x + 1, y + 1, z - 2, o.h - 2, q - 1); c.stroke(); c.restore(); } else { panel(c, x, y, z, o.h, q, 'rgba(22,13,70,.4)'); panel(c, x, y, z, o.h, q, `rgba(${HUES[o.w] || '170,150,230'},.13)`); }
    const p = z * (o.on || o.sec ? .9 : .84); if (o.pic && !o.sec) { const key = `p|${o.pic}|${Math.round(p)}|${o.on ? 'full' : 'shade'}`; if (!Cache.has(key) && ++this.fresh > 2) return; } this.icon(c, o, x + z / 2, y + (o.on ? z * .5 : o.h / 2), p); if (o.on) say(c, o.name, x + z / 2, y + z + L.lab * .6, this.sets[this.tab].px, 'pale');
  },
  draw(c, dt) {
    const L = this.L, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2070'); g.addColorStop(1, '#5a3f9e'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!this.held) { this.y += this.v * dt; this.v *= Math.pow(.03, dt); if (this.y < 0) this.y += -this.y * Math.min(1, dt * 12); if (this.y > this.max) this.y += (this.max - this.y) * Math.min(1, dt * 12); }
    this.fresh = this.asked = 0; for (const o of this.sets[this.tab]) { o.y = L.top + o.y0 - this.y; if (o.y < H && o.y + o.h > 0) this.card(c, o, o.x, o.y); }
    const f = made(`head|${Math.round(L.head)}`, 8, L.head + 16, q => { const b = q.createLinearGradient(0, L.head, 0, L.head + 16); b.addColorStop(0, 'rgba(42,32,112,1)'); b.addColorStop(1, 'rgba(42,32,112,0)'); q.fillStyle = '#2a2070'; q.fillRect(0, 0, 12, L.head); q.fillStyle = b; q.fillRect(0, L.head, 12, 17); }); if (this.y > .5) { c.globalAlpha = clamp(this.y / 16); c.drawImage(f.c, 0, 0, W, f.h); c.globalAlpha = 1; }
    ['друзі', 'секрети'].forEach((s, i) => { const on = this.tab === i, n = this.sets[i], w = L.tw, x = W / 2 + (i ? 3 : -3 - w), y = L.m, h = L.r * 2; panel(c, x, y, w, h, L.r, on ? '#fff4cf' : 'rgba(255,255,255,.14)'); const px = clamp(w * .15, 13, 21); say(c, `${s} ${n.filter(o => o.on).length}`, x + w / 2, y + h / 2, px, on ? 'ink' : 'pale'); }); disc(c, L.m + L.r, L.m + L.r, L.r, 'x', { id: 'x', dark: 1 });
    if (this.big) { const b = this.big, o = b.o, t = back((T - b.t) * 2.6), zz = Math.min(W * .84, H * .7), px = clamp(H * .06, 24, 50), y = H * .44; c.fillStyle = 'rgba(20,12,66,.78)'; c.fillRect(0, 0, W, H); shine(c, W / 2, y, zz * .8, .5); const q = (T - b.t - .4) / 2.8, w = Math.min(px, W * .9 / wide(o.name, 1));
      if (o.sec) { c.save(); c.translate(W / 2, y); c.scale(t, t); this.icon(c, o, 0, 0, zz * .92, q <= 0 ? 0 : q < 1 ? q : (T - b.t - 3.2) % 4.4 < 1.6 ? 0 : ((T - b.t - 4.8) % 4.4) / 2.8); c.restore(); } else put(c, pic(o.pic, zz, 'full'), W / 2, y + Math.sin(T * 2) * 4, t, Math.sin(T * 1.4) * .02);
      say(c, o.name, W / 2, y + zz * .5 + px * .8, w, 'big', t); }
  },
  show(o) { this.big = { o, t: T }; if (o.id === 'zirka') { Fx.rain(40, 'star'); Snd.magic(); } else if (o.id === 'melodiia') { Fx.rain(60); Snd.win(); } else if (o.id === 'loskit') { Hero.tickT = T + .3; Snd.giggle(); } else if (o.id === 'misyats') Snd.yawn(); else if (o.sec) Snd.magic(); else Snd.friend(); },
  key(k) { if (this.big) { this.big = null; Snd.page(); return true; } return false; },
  down(p) { this.held = p; p.stop = Math.abs(this.v) > 60; this.v = 0; this.py = p.y; this.vt = T; }, cancel() { this.held = null; }, wheel(d) { this.y = clamp(this.y + d, 0, this.max); },
  move(p) { if (this.held !== p || this.big) return; const d = this.py - p.y; this.py = p.y; this.y += d * (this.y < 0 || this.y > this.max ? .4 : 1); const k = Math.max(.008, T - this.vt); this.vt = T; this.v = this.v * .6 + d / k * .4; },
  up(p) {
    this.held = null; if (T - this.vt > .1) this.v = 0; if (this.big) { this.big = null; Snd.page(); return; } if (p.far || p.stop) return; const L = this.L;
    if (p.y < L.head) { const i = p.x > W / 2 ? 1 : 0; if (Math.abs(p.x - W / 2) < L.tw + 8 && i !== this.tab) { this.tab = i; this.y = 0; this.layout(); Snd.page(); } return; }
    const o = this.sets[this.tab].find(o => p.x > o.x && p.x < o.x + L.cw && p.y > o.y && p.y < o.y + o.h); if (!o) return; if (o.on) this.show(o); else Snd.tap();
  },
};
