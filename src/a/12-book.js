/* The book: friends, and secrets as question marks until they are found. */
const ORDER = ['lis', 'more', 'zyma', 'hmary', 'pechera', 'dahy'];
/* names of the little scenes; a landscape can also name its own: { id, name, ... } */
const SCENES = { lis1: 'сова в дуплі', lis2: 'мишка вдома', hmary1: 'веселка', hmary2: 'зірка у відрі', more1: 'перлина', more2: 'восьминіжка', pechera1: 'кристали', pechera2: 'вагонетка' };
const Book = {
  btns: [], tab: 0, y: 0, v: 0, big: null,
  enter() { this.y = this.v = 0; this.big = null; this.t0 = T; this.layout(); }, resize() { this.layout(); this.y = clamp(this.y, 0, this.max); }, leave() {},
  worldName: id => (WORLDS[id] || {}).name || '',
  layout() {
    const m = 14, r = clamp(Math.min(W, H) * .058, 21, 30), L = this.L = { r, m }; L.top = m * 2 + r * 2; const cols = L.cols = clamp(Math.floor((W - m) / 128), 3, 6), g = L.g = clamp(W * .016, 9, 18), wd = Math.min(W - 2 * m, 1060); L.cw = (wd - g * (cols - 1)) / cols; L.lab = clamp(L.cw * .125, 13, 21); L.ch = L.cw + L.lab * 1.9; L.x0 = (W - wd) / 2;
    const dg = Array.from({ length: 10 }, (_, i) => 'dg_' + i).filter(i => PICS[i]).map(i => ({ id: i, name: PICS[i].name, pic: i })), sec = []; for (const o of Object.values(WORLDS)) for (const s of this.scene(o)) sec.push({ id: s.id, name: s.name || SCENES[s.id] || o.name, s, o });
    this.sets = [friends().sort((a, b) => ORDER.indexOf(a.world) - ORDER.indexOf(b.world)).map(p => ({ id: p.id, name: p.name, pic: p.id, on: !!Store.d.f[p.id] })), [...SECRETS.map(([id, name]) => ({ id, name })), ...dg, ...sec].map(o => ({ ...o, on: !!Store.d.s[o.id] }))]; this.sets[1].sort((a, b) => b.on - a.on);
    const n = this.sets[this.tab].length; this.max = Math.max(0, Math.ceil(n / cols) * (L.ch + g) + L.top + m - H); L.tw = Math.min(168, (W - 2 * (m * 2 + 2 * r)) / 2 - 3); this.btns = [{ id: 'x', x: m + r, y: m + r, r: r + 8, tap: () => { Snd.page(); go(Home); } }];
  },
  /* the little scenes live inside the landscapes: ask each one for them once */
  scene(o) { if (o._sc) return o._sc; o._sc = []; try { const c = newCanvas(2, 2).getContext('2d'); c.scale(.001, .001); const r = o.paint(c, 1460, 1000, seeded(7)); o._sc = (r.secrets || []).filter(s => s && s.id && s.act); } catch (e) { console.error(e); } return o._sc; },
  icon(c, o, x, y, z) {
    if (o.pic) return put(c, pic(o.pic, z, o.on ? 'full' : 'shade'), x, y); if (!o.on) return say(c, '?', x, y, z * .55, 'pale');
    if (o.s) { c.save(); c.beginPath(); c.arc(x, y, z * .47, 0, TAU); c.fillStyle = mix(o.o.night || '#2b2a72', '#a9a0ff', .42); c.fill(); c.clip(); c.translate(x, y + z * .05); c.scale(z / 230, z / 230); try { o.s.act(c, .45); } catch (e) { /* only a small picture */ } c.restore(); return; }
    if (o.id === 'chainyk') put(c, pic('x_tea', z, 'full'), x, y); else if (o.id === 'loskit') Hero.draw(c, x, y, z * .95, { bare: 1, dim: .7 });
    else if (o.id === 'misyats') { put(c, made('mi' + Math.round(z), z, z, g => { g.translate(z / 2, z / 2); g.fillStyle = '#ffe6a6'; g.beginPath(); g.arc(0, 0, z * .32, 0, TAU); g.fill(); g.strokeStyle = '#7a4a4a'; g.lineWidth = z * .025; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * z * .1, 0, z * .05, .3, Math.PI - .3); g.stroke(); } g.beginPath(); g.arc(0, z * .09, z * .045, .3, Math.PI - .3); g.stroke(); }), x, y + z * .05); cap(c, x - z * .03, y - z * .17, z * .42, -.15); }
    else if (o.id === 'suziria') { const P = [[-.3, .12], [-.14, -.16], [.05, .05], [.2, -.22], [.32, .16]]; c.strokeStyle = 'rgba(255,240,190,.7)'; c.lineWidth = 2; c.beginPath(); P.forEach(q => c.lineTo(x + q[0] * z, y + q[1] * z)); c.stroke(); P.forEach(q => put(c, bit('star', '#fff1b8'), x + q[0] * z, y + q[1] * z, z / 120)); }
    else if (o.id === 'zirka') { c.save(); const g = c.createLinearGradient(x + z * .16, y + z * .1, x - z * .36, y - z * .26); g.addColorStop(0, '#fff3c0'); g.addColorStop(1, 'rgba(255,243,192,0)'); c.strokeStyle = g; c.lineWidth = z * .07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + z * .16, y + z * .1); c.lineTo(x - z * .36, y - z * .26); c.stroke(); put(c, bit('star', '#ffd75e'), x + z * .17, y + z * .11, z / 55); c.restore(); }
    else { ['Б', 'л', 'и'].forEach((s, i) => say(c, s, x + (i - 1) * z * .25, y + (i % 2 ? -.09 : .06) * z, z * .36, 'gold')); }
  },
  draw(c, dt) {
    const L = this.L, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2070'); g.addColorStop(1, '#5a3f9e'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!this.held) { this.y += this.v * dt; this.v *= Math.pow(.03, dt); if (this.y < 0) this.y += -this.y * Math.min(1, dt * 12); if (this.y > this.max) this.y += (this.max - this.y) * Math.min(1, dt * 12); }
    const A = this.sets[this.tab], z = L.cw; let made1 = 0;
    A.forEach((o, i) => { const x = L.x0 + (i % L.cols) * (L.cw + L.g), y = L.top + Math.floor(i / L.cols) * (L.ch + L.g) - this.y; o.x = x; o.y = y; if (y > H || y + L.ch < 0) return; panel(c, x, y, L.cw, L.ch, L.cw * .14, o.on ? 'rgba(255,248,226,.2)' : 'rgba(18,10,62,.34)'); const key = `p|${o.pic}|${Math.round(z * .9)}|${o.on ? 'full' : 'shade'}`; if (o.pic && !Cache.has(key) && ++made1 > 2) return; this.icon(c, o, x + z / 2, y + z * .5, z * .9); say(c, o.on ? o.name : '?', x + z / 2, y + z + L.lab * .72, Math.min(L.lab, z * .88 / Math.max(1, wide(o.on ? o.name : '?', 1))), 'pale'); });
    c.fillStyle = '#2a2070'; c.globalAlpha = .93; c.fillRect(0, 0, W, L.top - 6); c.globalAlpha = 1; ['друзі', 'секрети'].forEach((s, i) => { const on = this.tab === i, n = this.sets[i], w = L.tw, x = W / 2 + (i ? 3 : -3 - w), y = L.m, h = L.r * 2; panel(c, x, y, w, h, L.r, on ? '#fff4cf' : 'rgba(255,255,255,.14)'); const px = clamp(w * .15, 13, 21); say(c, `${s} ${n.filter(o => o.on).length}`, x + w / 2, y + h / 2, px, on ? 'ink' : 'pale'); }); disc(c, L.m + L.r, L.m + L.r, L.r, 'x', { id: 'x', dark: 1 });
    if (this.big) { const b = this.big, t = back((T - b.t) * 2.6), zz = Math.min(W * .84, H * .7); c.fillStyle = 'rgba(20,12,66,.78)'; c.fillRect(0, 0, W, H); shine(c, W / 2, H * .44, zz * .8, .5); put(c, pic(b.o.pic, zz, 'full'), W / 2, H * .44 + Math.sin(T * 2) * 4, t, Math.sin(T * 1.4) * .02); say(c, b.o.name, W / 2, H * .44 + zz * .5 + clamp(H * .06, 24, 50) * .8, clamp(H * .06, 24, 50), 'big', t); }
  },
  down(p) { this.held = p; this.v = 0; this.py = p.y; this.vt = T; }, cancel() { this.held = null; }, wheel(d) { this.y = clamp(this.y + d, 0, this.max); },
  move(p) { if (this.held !== p || this.big) return; const d = this.py - p.y; this.py = p.y; this.y += d * (this.y < 0 || this.y > this.max ? .4 : 1); const k = Math.max(.008, T - this.vt); this.vt = T; this.v = this.v * .6 + d / k * .4; },
  up(p) {
    this.held = null; if (T - this.vt > .1) this.v = 0; if (this.big) { this.big = null; Snd.page(); return; } if (p.far) return; const L = this.L;
    if (p.y < L.top - 6) { const i = p.x > W / 2 ? 1 : 0; if (Math.abs(p.x - W / 2) < L.tw + 8 && i !== this.tab) { this.tab = i; this.y = 0; this.layout(); Snd.page(); } return; }
    const o = this.sets[this.tab].find(o => p.x > o.x && p.x < o.x + L.cw && p.y > o.y && p.y < o.y + L.ch); if (!o) return; if (o.on && o.pic) { this.big = { o, t: T }; Snd.friend(); } else Snd.tap();
  },
};
