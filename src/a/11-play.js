/* One round: eight examples, eight lanterns, then a friend wakes. */
ART('x_tea', { name: 'летючий чайник', parts: [
  { d: S([300, 420], [250, 300], [150, 210], [60, 190], [110, 260], [70, 290], [140, 330], [110, 370], [200, 410], [220, 470]), f: '#fff4ff', f2: '#d9c4ff', w: 10 }, { d: [L([150, 262], [230, 330], [270, 400]), L([160, 340], [230, 380])], ln: '#a48be0', w: 9, tap: 1 },
  { d: S([760, 540], [850, 520], [872, 430], [930, 380], [980, 392, 1], [960, 440], [936, 560], [860, 660], [760, 680]), f: '#6fd0e8', f2: '#3f93cf' }, { d: S([250, 480], [120, 440], [60, 540], [110, 660], [230, 690], [250, 640, 1], [150, 610], [120, 550], [160, 500], [250, 540, 1]), f: '#6fd0e8', f2: '#3f93cf' },
  { d: S([240, 560], [290, 410], [420, 340], [580, 340], [710, 410], [770, 560], [730, 720], [600, 800], [400, 800], [270, 720]), f: '#8be4ee', f2: '#4aa3dd', n: 'b' }, { on: 'b', d: S([200, 700], [330, 740], [500, 760], [680, 740], [800, 690], [800, 860], [200, 860]), f: '#ffd9ec' }, { on: 'b', d: [E(330, 700, 22), E(420, 742, 18), E(600, 744, 20), E(700, 690, 22)], f: '#ff8fbd' },
  { d: S([340, 380], [360, 310], [500, 270], [640, 310], [660, 380], [500, 402]), f: '#ffd66e', f2: '#ffab4a' }, { d: E(500, 250, 40, 38), f: '#ff8fbd', f2: '#e85f9c' }, { d: [E(330, 610, 38, 22), E(660, 610, 38, 22)], f: '#ff9ab8', no: 1 }, { d: L([450, 622], [496, 652], [545, 622]), w: 12, tap: 1, ln: '#24446e' },
  { d: S([700, 440], [760, 320], [860, 230], [950, 220], [900, 290], [936, 316], [866, 356], [890, 396], [800, 430], [770, 480]), f: '#ffffff', f2: '#e2d0ff', w: 10 }, { d: [L([850, 292], [780, 360], [735, 425]), L([840, 372], [775, 412])], ln: '#a48be0', w: 9, tap: 1 },
], eyes: [{ x: 410, y: 550, r: 46, c: '#7a4fd6' }, { x: 582, y: 550, r: 46, c: '#7a4fd6' }] });

/* a small open book: where a new friend goes */
function bookIcon(c, x, y, r, n) {
  put(c, made('bk|' + Math.round(r), r * 2.4, r * 2.4, g => { g.translate(r * 1.2, r * 1.2); g.fillStyle = 'rgba(20,12,66,.5)'; g.beginPath(); g.arc(0, r * .1, r, 0, TAU); g.fill(); g.fillStyle = '#fff4cf'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.scale(r / 10, r / 10); g.lineWidth = 1.3; g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -2.6); g.quadraticCurveTo(s * 3, -4.6, s * 5.8, -3.4); g.lineTo(s * 5.8, 3.2); g.quadraticCurveTo(s * 3, 2, 0, 4); g.closePath(); g.fillStyle = s < 0 ? '#ffd9a0' : '#ffe9c4'; g.fill(); g.stroke(); } }), x, y);
  if (n) { const px = r * .8, w = Math.max(px * 1.4, wide(n, px) + px * .7); panel(c, x + r * .75 - w / 2, y + r * .72 - px * .68, w, px * 1.36, px * .68, INK); say(c, n, x + r * .75, y + r * .72, px, 'pale'); }
}
const EDGE = 16;                                                                                      // one margin for everything on this screen
const Play = {
  btns: [], lvl: 'd100', hold: null,
  enter() {
    if (Home.st) { Home.st.free(); Home.st = null; } if (this.st) this.st.free(); const kept = this.hold || this.recall(), old = kept && kept.lvl === this.lvl ? kept : null; this.hold = null; this.fly = []; this.bigDigit = null; this.tea = null; this.ex = null; this.F = null; this.phase = 'ask'; this.peekT = -9; this.trail = null; this.drag = null; this.oops = null;
    const target = this.request || old?.target;
    this.request = null;
    const chosen = friends().find(p => p.id === target && !Store.d.f[p.id] && WORLDS[p.world]);
    // Choosing a silhouette moves the same unfinished puzzle, including lit lamps.
    if (chosen || old) Ahead.drop();
    const change = chosen && chosen.world !== old?.o.id;
    if (change) seenWorld(chosen.world);
    if (old) {                                                                                         // she comes back to a round that was not finished
      this.st = new Stage(change ? WORLDS[chosen.world] : old.o, old.seed); this.n = old.n; this.lamps = old.lamps.map(l => ({ v: l.v, tone: l.tone, on: T - 9 })); this.st.light = this.lamps.map(() => 1); this.teaAt = old.teaAt; this.pals = change ? [] : old.pals; this.goal = chosen || this.chooseFriend(); this.stand(); this.ask(old.ex); return;
    }
    this.st = chosen ? new Stage(WORLDS[chosen.world], Math.floor(Math.random()*2e9)) : Ahead.take(); this.n = 0; this.lamps = []; this.teaAt = Math.random() < .4 ? 2 + Math.floor(Math.random() * 5) : 99; const w = this.st.o.id;
    this.goal = chosen || this.chooseFriend(); this.pals = friends(w).filter(p => Store.d.f[p.id]).sort(() => Math.random() - .5).slice(0, 2).map(p => ({ p, hop: -9 })); this.stand(); try { Sums.start(Store.d.m, this.lvl); } catch (e) { console.error(e); } this.ask();
  },
  leave() {
    Help.close(); this.drag = null; const n = this.n + (this.phase === 'right' ? 1 : 0); if (this.phase === 'end' || n >= 8 && this.phase === 'right') this.wake();                                          // all lanterns burn: the friend is hers even if she goes away now
    else if (this.phase !== 'friend') { this.hold = this.half(); this.keep(this.hold); } Store.save();
  },
  /* a round begun: kept while she looks round the game, and for the rest of the day when the page is closed */
  half() {
    const lamps = this.lamps.filter(l => l && l.on); for (const f of this.fly) if (!f.ghost) lamps.push({ v: f.total || f.v, tone: f.tone });
    return lamps.length ? { target: this.goal?.id, lvl: this.lvl, o: this.st.o, seed: this.st.seed, n: lamps.length, lamps, teaAt: this.teaAt, pals: this.pals, ex: this.phase === 'ask' && !this.miss ? this.ex : null } : null;
  },
  KEY: 'blymchyk-1-round',
  keep(h) { try { localStorage.setItem(this.KEY, h ? JSON.stringify({ at: Date.now(), target: h.target, lvl: h.lvl, o: h.o.id, seed: h.seed, lamps: h.lamps.map(l => [l.v, l.tone]), ex: h.ex }) : ''); } catch (e) { /* only for this visit then */ } },
  recall() {
    try {
      const h = JSON.parse(localStorage.getItem(this.KEY) || 'null'), o = h && WORLDS[h.o], e = h && h.ex; if (!o || !(Date.now() - h.at < 16 * 36e5) || !isFinite(h.seed) || !Array.isArray(h.lamps) || !h.lamps.length || h.lamps.length > 7) return null;
      const lamps = h.lamps.map(l => ({ v: String(l[0]).slice(0, 5), tone: (l[1] | 0) % 5 })); return { target: h.target, lvl: h.lvl, o, seed: h.seed, n: lamps.length, lamps, teaAt: 99, pals: [], ex: e && Array.isArray(e.show) && Array.isArray(e.full) && Array.isArray(e.opts) && Array.isArray(e.good) && e.help ? e : null };
    } catch (e) { return null; }
  },
  resize() { this.st.size(); Air.set(this.st.o.air); this.stand(); this.layout(); },
  /* a place on firm ground for each friend who came to look, away from lanterns and poles */
  stand() {
    const st = this.st, P = st.pals || [], free1 = (x, y, z) => st.posts.every((p, i) => { const l = st.place(i), hx = x, hy = y - z * .62; return Math.hypot(l.x - hx, l.y - hy) > 48 * p.s + z * .16 && !(Math.abs(p.x - x) < 26 * p.s + z * .22 && p.y > y - z * .7 && p.y - 140 * p.s < y); }), used = [];
    this.pals.forEach((q, n) => {
      let best = null; for (const p of [...P.slice(n), ...P.slice(0, n)]) if (!used.includes(p) && p.x > 0 && p.x < W) { best = { x: p.x, y: p.y, z: 165 * p.s }; used.push(p); break; }
      if (!best && !n) { const at = n ? [5, 4, 6, 3, 7] : [2, 1, 3, 0, 4]; out: for (const k of [165, 135, 112]) for (const i of at) for (const d of [-62, 105, -120, 150, 48]) { const p = st.posts[i], z = k * p.s, x = p.x + d * p.s; if (x > z * .5 && x < W - z * .5 && free1(x, p.y, z) && !used.some(u => Math.hypot(u.x - x, u.y - p.y) < z)) { best = { x, y: p.y, z }; used.push(best); break out; } } }
      Object.assign(q, best || { z: 0 }); if (best) { let m = 1e9; st.posts.forEach((p, i) => { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < m) { m = d; q.at = i; } }); }
    });
  },
  noteY(px) {
    const L = this.L; let y = this.phase === 'friend' ? H * .045 + px : L.ty + L.fs * .62 + px * 1.5; const a = this.st.act, s = a && a.s; if (s && Math.abs(s.py - y) < 100 * s.pk + px * 1.3) y = s.py + 105 * s.pk + px * 1.4 < H - px * 1.5 ? s.py + 105 * s.pk + px * 1.4 : s.py - 115 * s.pk - px * 1.4; const k = this.tea; if (k && k.y1 && T > k.t && Math.abs(k.y1 - y) < H * .09 + px * 1.6) y = k.y1 + clamp(H * .16, 62, 120) * .5 + px * 1.8; return clamp(y, px * 1.3, H - px * 1.3);
  },
  ask(again) {
    let e = again || null; for (let k = 0; k < 3 && !e; k++) try { e = Sums.next(Store.d.m, this.lvl, Math.random, this.n); if (!e || !e.opts || !e.good) e = null; } catch (z) { console.error(z); }
    if (!e) { const a = 2 + Math.floor(Math.random() * 7), b = 1 + Math.floor(Math.random() * 8), r = a + b; e = { kind: 'sum', show: [a, '+', b, '=', '?'].map(String), full: [a, '+', b, '=', r].map(String), opts: [r + 1, r, r + 2, r - 1].map(String), good: [1], help: { t: 'add', a, b } }; }
    this.ex = e; this.t0 = T; this.miss = 0; this.missT = -9; this.marked = 0; this.aided = e.sawHelp ? 1 : 0; this.skipHint=!!e.check; this.sel = -1; this.selT = -9; this.tip = -1; this.pairRight=false; this.filled = null; this.typed = ''; this.bigDigit = null; this.drag = null; this.pa = null; this.oops = null; Help.close(); this.tone = Math.floor(Math.random() * 6); this.own = !!e.own && e.kind !== 'pair' && e.good.length === 1; this.phase = 'ask'; this.touched = T; this.deal(); this.layout(); if (this.n === this.teaAt) this.tea = { t: T + 1.5, y: H * (.36 + Math.random() * .06), poured: 0 }; this.keep(this.half()); Store.save();
  },
  /* the lanterns to choose from: the answers, or the ten digits when she writes the answer herself */
  deal() { const s = this.tone, a = this.own ? [...'1234567890'] : this.ex.opts; this.dealT = T; this.o = a.map((v, i) => ({ v: String(v), i, tone: (i + s) % 5, off: 0, wob: -9, dx: 0, dy: 0 })); },
  layout() {
    const m = EDGE, r = clamp(Math.min(W, H) * .052, 20, 29), up = W / H < .85, low = H < 460, e = this.ex, L = this.L = { r, up, low }; this.bigDigit = null; if (!e) return; const n = this.o.length, own = this.own, rows = own && up ? 2 : 1, k = n / rows, gap = own ? clamp(W * .012, 5, 14) : clamp(W * .022, 7, 34), z = L.z = Math.min(own ? H * (up ? .12 : low ? .2 : .15) : low ? H * .22 : H * .185, (W - 2 * m - (k - 1) * gap) / k / 1.02); L.oy = H - (low ? 8 : Math.max(10, H * .022)) - z * .64; L.top = L.oy - (rows - 1) * z * 1.32;
    this.o.forEach((o, i) => { const c = i % k; o.cx = o.x = W / 2 + (c - (k - 1) / 2) * (z * 1.02 + gap); o.cz = z; o.cy = o.y = i < k && rows > 1 ? L.top : L.oy; });
    /* the example always stands in the middle; both sides keep the same room */
    const moon = this.st.moon, side = up ? m : Math.max(m + 2 * r + 14, moon ? W - moon.x + moon.r + 22 : 0); L.hz = up ? Math.min(W * .36, H * (own ? .16 : .19)) : low ? H * .36 : H * .27; const cap = up ? H * .13 : low ? H * .23 : H * .17, room = up ? W - 2 * m : W - 2 * side - L.hz * .86 - 16, vals = this.o.length && e.kind !== 'cmp' ? (own ? [e.opts[e.good[0]]] : e.opts).map(String) : [], hw = own ? Math.max(1,String(vals[0]).length*.68) : clamp(Math.max(0, ...vals.map(v => wide(v, 1))) + .06, 1, 1.3);
    const set = fs => { let x = 0; const a = e.show.map((s, i) => { const hole = s === '?', w = hole ? fs * hw : wide(s, fs), q = { s, hole, i, w, x: x + w / 2 }; x += w + fs * .27; return q; }); return [a, x - fs * .27]; }; let fs = cap, [tk, w] = set(100); fs = Math.min(cap, room / w * 100); [tk, w] = set(fs); L.fs = fs; L.w = w; L.hw = hw;
    let x0; if (up) { L.hx = W / 2; L.hy = Math.max(L.hz * .53, m + r); L.ty = L.hy + L.hz * .47 + fs * .68; x0 = W / 2 - w / 2; } else { const all = L.hz * .86 + 16 + w, l = (W - all) / 2; L.hx = l + L.hz * .43; L.ty = low ? H * .19 : H * .185; L.hy = L.ty + (low ? 2 : 0); x0 = l + L.hz * .86 + 16; } tk.forEach(q => { q.x += x0; }); this.tk = tk; L.x0 = x0;
    L.br = clamp(L.hz * .16, 16, 25); L.bx = L.hx + L.hz * (up ? .5 : .34); L.by = L.hy + L.hz * .36;
    this.digits = []; for (const q of tk) if (!q.hole) { let x = q.x - wide(q.s, fs) / 2; for (const ch of q.s) { const cw = wide(ch, fs); if (/\d/.test(ch)) this.digits.push({ d: ch, x: x + cw / 2, w: cw, q }); x += cw; } }
    const top = Math.max(L.ty + fs * .66, L.hy + (up ? 0 : L.hz * .5)) + 6, bot = L.top - z * .74, hw1 = Math.min(W - 2 * m, 800), hh = Math.min(bot - top, up ? 430 : 380); L.help = { x: (W - hw1) / 2, y: top + (bot - top - hh) / 2, w: hw1, h: hh };
    if (low && !up) { const t = Math.max(L.ty + fs * .62, L.hy + L.hz * .47), x = W * .46, zz = Math.min(H * .27, (W - x - m - (k - 1) * 8) / k / 1.02); L.help = { x: m, y: t, w: x - m - 12, h: H - t - 8 }; const cols = own ? 5 : k, hz = own ? Math.min((W - x - m - 32) / 5 / 1.02, (H - t - 14) / 2.64) : zz, wd = cols * hz * 1.02 + (cols - 1) * 8; this.o.forEach((o, i) => { o.hx = (x + W - m - wd) / 2 + hz * .51 + i % cols * (hz * 1.02 + 8); o.hy = H - 8 - hz * .64 - (own && i < 5 ? hz * 1.32 : 0); o.hz = hz; o.cx = o.hx; o.cy = o.hy; o.cz = hz; }); }
    this.btns = [{ id: 'x', x: m + r, y: m + r, r: r + 8, tap: () => { if (this.phase === 'friend' && T - this.F.t < 1.1) return; Snd.page(); go(Home); } }]; if (this.phase === 'friend') this.last();
  },
  draw(c, dt) {
    const st = this.st, L = this.L, fr = this.phase === 'friend' ? ease((T - this.F.t) * 2.5) : 0; st.draw(c, dt);
    for (const p of this.pals) {
      const l = p.z && this.lamps[p.at], a = l && l.on ? back((T - l.on - .8) * 2) : 0; if (a <= 0 || fr >= 1) continue; const z = p.z, j = Math.max(0, 1 - (T - p.hop) * 1.8), y = p.y - Math.abs(Math.sin(j * 9)) * j * z * .3; c.save(); c.globalAlpha = (1 - fr) * clamp(a) * .9; c.fillStyle = 'rgba(20,10,50,.3)'; c.beginPath(); c.ellipse(p.x, p.y, z * .3, z * .055, 0, 0, TAU); c.fill(); c.globalAlpha = 1 - fr; put(c, pic(p.p.id, z, 'full'), p.x, y - z * .44 + (1 - a) * z * .3, a); c.restore();
    }
    st.poles(c, this.phase==='ask' ? .46 : 1); this.lamps.forEach((l, i) => {
      if (!l || !l.on) return; const a = ease((T - l.on) / 1.1), v = st.light[i] || 0; if (v !== a && (a >= 1 || Math.abs(a - v) > .04)) { st.light[i] = a; st.dirty = 1; }
      const w = T - (l.sw || -9), p = st.place(i); c.save(); if (w < 1.6) { c.translate(p.x, p.y - 40 * p.s); c.rotate(Math.sin(w * 9) * .42 * (1 - w / 1.6)); c.translate(-p.x, 40 * p.s - p.y); } hung(c, st, i, fr > .5 ? '' : l.v, l.tone); c.restore();
    });
    if (this.phase !== 'ask' && this.n >= 8 && st.all < 1 && T > this.endT) { const v = clamp((T - this.endT) / 1.4); if (v >= 1 || v - st.all > .04) { st.all = v; st.dirty = 1; } } Air.draw(c, dt); this.kettle(c, dt);
    this.trail = null;
    if (!Help.h && !this.bigDigit && !this.drag && this.goal && (this.phase === 'ask' || this.phase === 'right')) this.drawTrail(c);
    if (this.phase !== 'friend') { Help.draw(c, L.help, dt); this.sum(c); this.answers(c, dt); }
    for (const f of this.fly) { if (T < f.t) continue; const q = clamp((T - f.t) / f.d), p = st.place(f.i), s = ease(q), x = lerp(f.x, p.x, s), y = lerp(f.y, p.y, s) - Math.sin(q * Math.PI) * H * .13, z = lerp(f.z, 62 * p.s, s) * (1 + .12 * Math.sin(Math.min(1, q * 4) * Math.PI)); shine(c, x, y, z * 1.4, .8); face(c, f.v, x, y, z, f.tone, 1, Math.sin(q * 9) * .1); if (!f.ghost && Math.random() < 30 * dt) Fx.add({ x, y: y + z * .5, vy: 40, vx: (Math.random() - .5) * 30, s: .5, d: .8, b: bit('dot', '#ffdf7a') }); if (q >= 1) { f.done = 1; if (!f.ghost) { this.lamps[f.i] = { v: f.total || f.v, tone: f.tone, on: T }; Snd.land(f.i); Fx.burst(x, y, 12, { v: .7 }); } } } this.fly = this.fly.filter(f => !f.done);
    if (this.phase === 'right' && T > this.go) { this.n++; if (this.n < 8) this.ask(); else { this.phase = 'end'; this.endT = T + .45; this.won = 0; Help.close(); } }
    if (this.phase === 'end') { if (!this.won && T > this.endT) { this.won = 1; Snd.win(); Fx.rain(60); Hero.cheer(2.2); } if (T > this.endT + 2) this.wake(); }
    if (this.phase === 'friend') { this.showFriend(c); if (T - this.F.t > 1.2) { Ahead.start(); Ahead.step(); } if (this.out && T - this.out > .62 && scr === this) return go(Play); }
    const waiting=this.lvl==='d10' && !Store.d.n ? 5 : 14;
    if (this.phase === 'ask' && !Help.h && T-this.touched>waiting && !this.idled && !this.drag && !this.skipHint) { this.idled = 1; this.help(1); this.touched = T; } else if (this.phase === 'ask' && !Help.board?.order.length && Help.rest() > 14 && Help.step < 2 && T - this.touched > 22) this.help(2); if (this.phase !== 'ask' || T - this.touched < 3) this.idled = 0;
    disc(c, EDGE + L.r, EDGE + L.r, L.r, 'x', { id: 'x', dark: 1 });
  },
  // Miniature lanterns match the eight posts. Touching the strip previews the journey.
  drawTrail(c) {
    const L = this.L, size = clamp(Math.min(H * .045, W * .084), 22, 40);
    const dock = L.low && !L.up;
    const x = dock ? W*.23 : L.up ? W/2 : L.x0 + L.w/2, y = dock ? L.oy : L.ty + L.fs * (L.up ? .68 : .59) + size * .61 + (L.up ? 4 : 1);
    if (this.st.secrets.some(s=>Math.abs(s.px-x)<3.5*size+25 && Math.abs(s.py-y)<size*.6+18)) return;
    // Leave the poles themselves free for swinging a lit lantern.
    if (!L.up && this.st.posts.some((_, i) => { const p=this.st.place(i); return Math.abs(p.x-x)<3.5*size + p.s*34 && Math.abs(p.y-y)<size*.55+p.s*38; })) return;
    if ((!dock && y + size * .6 > L.top - L.z * .74) || (this.tea && this.tea.x && Math.abs(y-this.tea.y1)<size*1.6 && Math.abs(this.tea.x-x)<size*4.6)) return;
    const age = T - this.peekT, wave = age < 1.8, n = this.lamps.filter(o => o && o.on).length;
    this.trail = { x, y, size };
    c.save(); c.translate(x,y);
    panel(c,-3.48*size,-.53*size,6.96*size,1.06*size,.53*size,'rgba(26,16,77,.73)');
    for (let i=0;i<8;i++) {
      const xx = (i*.63-3)*size, lit = i<n, high = wave && Math.abs(age-i*.12) < .17;
      c.save(); c.translate(xx,high ? -size*.14 : 0);
      if (lit || high) {
        shine(c,0,0,size*.63,.6);
        put(c, paper(lit ? this.lamps[i].tone : 0, 1, 32), 0,0,size*(high ? .59 : .47)/32);
      } else {
        c.scale(size*.0044,size*.0044); lanternPath(c); c.strokeStyle='#d5cbff'; c.lineWidth=10; c.stroke();
      }
      c.restore();
    }
    c.scale(size/100,size/100);
    c.beginPath(); c.moveTo(194,0); c.lineTo(227,0); c.moveTo(213,-14); c.lineTo(227,0); c.lineTo(213,14);
    c.strokeStyle='#ffdf89'; c.lineCap='round'; c.lineJoin='round'; c.lineWidth=9; c.stroke();
    const jump = wave ? Math.sin(Math.PI*clamp((age-1)*1.4)) : 0;
    panel(c,238,-50-jump*12,100,100,50,'#fff1bd');
    put(c,pic(this.goal.id,52,Store.d.f[this.goal.id] ? 'full' : 'shade'),288,-jump*12,1.85+jump*.28);
    c.restore();
  },
  help(step) { if (!this.miss) {
      this.aided=1; this.ex.sawHelp=true;
      this.keep(this.half());
    } if (this.ex.kind === 'pair') {
      if(!this.ex.good.includes(this.sel)) { this.sel=-1; this.tip=this.ex.good[0]; }
    } Help.open(this.aid(), step || (this.miss > 1 ? 2 : 1)); Snd.lift(); },
  /* the example itself */
  sum(c) {
    const L = this.L, a = this.phase === 'end' ? 1 - ease((T - this.endT + .4) * 3) : 1, fs = L.fs, dy = 0, idleT = this.phase === 'ask' && !Help.h ? T - this.touched : 0; let hx = L.hx, hy = L.hy; if (this.phase === 'end') { const q = clamp((T - this.endT + .3) / 2.1), s = Math.sin(q * Math.PI); hx = lerp(L.hx, W / 2, s) + Math.sin(q * TAU) * W * .2; hy = L.hy + s * H * .22 + Math.sin(q * TAU * 2) * H * .06; }
    if (this.phase === 'end') hy = Math.max(hy, L.hz * .58);
    /* a mistake: he comes a little closer, tilts his head, nods, and they look at the lights together */
    const mt = T - this.missT, kind = this.phase === 'ask' && mt < 2.2 ? ease(mt * 4) * (1 - ease((mt - 1.7) * 2)) : 0, nod = mt > .6 && mt < 1.7 ? Math.sin((mt - .6) / 1.1 * TAU * 2) : 0, B = Help.box, sees = Help.h && B && Help.rest() < 0; if (kind) { hx += kind * L.hz * .05; hy += kind * L.hz * (.03 + .03 * nod); }
    const idle = idleT > 8 ? Math.sin(idleT * 7) * .1 * (idleT % 5 < 1 ? 1 : 0) : 0, d = this.drag; Hero.draw(c, hx, hy, L.hz, { look: this.phase !== 'ask' ? null : sees ? [B[0] + B[2] / 2, B[1] + B[3] / 2] : lastTouch() || [W / 2, L.oy], rot: idle + kind * .13 });
    if (this.phase === 'ask' || this.phase === 'right') { const r = L.br, call = idleT > (Store.d.n ? 7 : 1.8) ? .5 + .5 * Math.sin(T * 5) : 0, k = (1 + .22 * call) * (pressed === 'help' ? .9 : 1); if (call) shine(c, L.bx, L.by, r * 2.6, .8 * call); put(c, made(`q|${Math.round(r)}|${Help.h ? 1 : 0}`, r * 2.3, r * 2.4, g => { g.translate(r * 1.15, r * 1.12); g.fillStyle = 'rgba(20,12,66,.5)'; g.beginPath(); g.arc(0, r * .1, r, 0, TAU); g.fill(); g.fillStyle = Help.h ? '#ffd75e' : '#fff6da'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); }), L.bx, L.by, k); c.save(); c.translate(L.bx,L.by); c.scale(k*r/22,k*r/22);
      // The lamp offers help, while the large question mark is the missing number.
      c.strokeStyle=INK; c.lineWidth=2.3; c.lineJoin=c.lineCap='round';
      c.beginPath();
      if (Help.h) {
        c.moveTo(-7,-7); c.lineTo(7,7); c.moveTo(7,-7); c.lineTo(-7,7); c.lineWidth=3.4; c.stroke();
      } else {
        c.moveTo(-4,6); c.bezierCurveTo(-4,2,-8,2,-8,-4); c.arc(0,-4,8,Math.PI,2*Math.PI);
        c.bezierCurveTo(8,2,4,2,4,6); c.closePath(); c.fillStyle='#ffcd3e'; c.fill(); c.stroke();
        c.beginPath(); c.moveTo(-3,10); c.lineTo(3,10); c.moveTo(-1,13); c.lineTo(1,13); c.stroke();
        c.beginPath(); c.moveTo(-4,-4); c.lineTo(-2,-7); c.strokeStyle='white'; c.stroke();
        c.beginPath(); for(const i of [-1,1]) { c.moveTo(i*11,-10); c.lineTo(i*13,-12); c.moveTo(i*12,-2); c.lineTo(i*15,-2); }
        c.strokeStyle='#ce6d14'; c.stroke();
      }
      c.restore(); }
    if (a <= 0) return; c.save(); c.globalAlpha = a; let hole = 0;
    for (const q of this.tk) {
      if (!q.hole) { const far = this.phase === 'ask' && Help.h && Help.list.length > 1 && Help.i === 0 && q.i > 2 ? Help.a * .62 : 0; c.globalAlpha = a * (1 - far); if (this.bigDigit && this.bigDigit.q === q) this.digit(c, q); else {
          // Only after a mistake: show which quantity changed since the model.
          const changed=this.miss && T-this.missT<2.8 && this.ex.changed?.includes(q.i);
          say(c,q.s,q.x,L.ty+dy,fs,changed?'gold':'big');
        }
        c.globalAlpha=a; continue; }
      const v = this.filled ? this.filled[hole] : this.own ? this.typed : hole === (this.pairRight?1:0) && this.sel >= 0 ? this.o[this.sel].v : '', done = this.filled || v && !this.own; hole++; const max = fs * (L.hw - .02), px = v ? fs * Math.min(1, max / wide(v, fs)) : fs;
      if (done) { const k = this.filled ? back((T - this.fillT) * 4) : back((T - this.selT) * 4); say(c, v, q.x, L.ty + dy, px, 'gold', .6 + .4 * k); continue; }
      if(this.own) {
        // Every key is one digit. Show all of the slots before the first tap.
        const n=String(this.ex.opts[this.ex.good[0]]).length;
        const step=Math.min(fs*.78,q.w/n), w=step*.91, h=fs*.9;
        for(let j=0;j<n;j++) {
          const x=q.x+(j-(n-1)/2)*step, y=L.ty+dy;
          const focus=j===v.length, filled=j<v.length;
          c.save();
          if(focus) shine(c,x,y,fs*.95,.45);
          panel(c,x-w*.5,y-h*.5,w,h,step*.23,filled?'#ffda75':'#29195e');
          c.strokeStyle=focus?'#ffeb9e':filled?'#fff5c7':'#978bc7';
          c.lineWidth=clamp(fs*.045,1.8,3.5);
          if(!filled) c.setLineDash([step*.14,step*.12]);
          c.stroke();
          if(filled) say(c,v[j],x,y,Math.min(step*1.12,fs*.78),'ink');
          else if(focus) say(c,'?',x,y,step*.86,'pale');
          else panel(c,x-w*.25,y+h*.24,w*.5,fs*.045,2,'#a497ce');
          c.restore();
        }
        continue;
      }
      const near = d && d.p.far && Math.hypot(d.p.x - q.x, d.p.y - L.ty) < fs * .95, s = made(`hole|${Math.round(fs)}`, fs * 1.3, fs * 1.4, g => { g.translate(fs * .65, fs * .7); g.scale(fs / 122, fs / 122); lanternPath(g); g.fillStyle = 'rgba(30,18,86,.42)'; g.fill(); g.lineWidth = 6.5; g.strokeStyle = '#ffe9a8'; g.setLineDash && g.setLineDash([15, 11]); g.lineCap = 'round'; g.stroke(); }); shine(c, q.x, L.ty + dy, fs * (near ? 1.1 : .8), near ? .75 : .3 + .16 * Math.sin(T * 4)); const ask = this.sel >= 0 ? .07 : .025; put(c, s, q.x, L.ty + dy, 1 + ask * Math.sin(T * 5) + (near ? .1 : 0)); const op = this.oops && T - this.oops.t < 1.1 ? this.oops : 0, was = op && (T - op.t) / 1.1;
      if (op) { c.globalAlpha = a * (1 - ease((was - .55) * 2.2)); say(c, op.v, q.x + Math.sin(was * 30) * fs * .05 * (1 - was), L.ty + dy, Math.min(fs * .72, fs * .84 / wide(op.v, 1)), 'pale'); c.globalAlpha = a; }
      else say(c, '?', q.x, L.ty + dy, fs * .58, 'pale');
    }
    c.restore();
  },
  /* a digit that was touched comes alive for a moment */
  digit(c, q) {
    const b = this.bigDigit, L = this.L, t = (T - b.t) / 2.1; if (t >= 1) { this.bigDigit = null; say(c, q.s, q.x, L.ty, L.fs, 'big'); return; } const k = t < .14 ? back(t / .14) : t > .88 ? (1 - t) / .12 : 1;
    if(Help.h) {
      say(c,q.s,q.x,L.ty,L.fs,'big');
      const z=Math.min(60,L.hz*.62);
      put(c,pic('dg_'+b.d.d,z,'full'),L.hx-L.hz*.5,L.hy,z*k/Math.ceil(z),.12*Math.sin(T*6));
      return;
    }
    for (const d of this.digits) if (d.q === q && d !== b.d) say(c, d.d, d.x, L.ty, L.fs, 'big'); if (q.s.length > 3) for (const w of q.s.split(' ')) if (!/\d/.test(w)) say(c, w, q.x, L.ty, L.fs, 'big');
    const z = Math.min(L.fs * 1.36, W * .4); c.save(); c.translate(clamp(b.d.x, z * .46, W - z * .46), L.ty + L.fs * .62); c.scale(1 + .05 * Math.sin(T * 13) * k, 1 - .05 * Math.sin(T * 13) * k); c.rotate(Math.sin(T * 6) * .07); const s = pic('dg_' + b.d.d, z, 'full'); if (PICS['dg_' + b.d.d]) c.drawImage(s.c, -z * k / 2, -z * k * .9, z * k, z * k); c.restore();
  },
  /* Reward a completed count. Only the child can send up a lantern. */
  tells() { return this.phase === 'ask' && !this.own && (Help.ready && Help.board.done && (this.miss || T-Help.board.touchAt>3.5) || this.miss > 1 && (Help.h ? Help.over(2) : T - this.missT > 9) || this.miss > 0 && this.o.filter(o => !o.off).length <= this.ex.good.length); },
  answers(c, dt) {
    const L = this.L, e = this.ex, vis = this.phase === 'ask' ? 1 : 0, still = Help.h ? Math.min(Help.rest() - 1.2, T - this.touched) : T - this.touched - 10, wait = still > 0 && still < 1.2, tells = this.tells(), later = [], one = o => {
      const a = vis ? back((T - Math.max(this.t0, this.dealT) - .15 - o.i * (this.own ? .03 : .06)) * 3.2) : 1 - ease((T - this.fillT) * 4), sel = this.sel === o.i; if (a <= 0 || o.gone) return; const mv = L.low && !L.up ? 1 : 0, z = o.cz = lerp(L.z, o.hz || L.z, mv), w = T - o.wob < .5 ? Math.sin((T - o.wob) * 38) * (1 - (T - o.wob) * 2) * .16 : 0, held = this.drag && this.drag.o === o;
      if (!held) { const s = Math.pow(.0005, dt); o.dx *= s; o.dy *= s; } const X = (o.cx = lerp(o.x, o.hx || o.x, mv)) + o.dx; let y = (o.cy = (mv ? lerp(o.y, o.hy || o.y, mv) : o.y)) + Math.sin(T * 1.6) * z * .01 + o.off * z * .05 - (sel ? z * .2 : 0) + o.dy; if (wait && !o.off) { const h = still - o.i * (this.own ? .06 : .13); if (h > 0 && h < .5) y -= Math.sin(h * TAU) * z * .12; }
      if (this.own) {
        // Keycaps distinguish composing a number from choosing a whole lantern.
        const press=pressed==='o'+o.i && !held;
        c.save(); c.translate(X,y); c.scale(a,a);
        const w=z*.96, h=z*1.03, r=z*.26;
        panel(c,-w/2,-h/2+z*.09,w,h,r,'#332274');
        panel(c,-w/2,-h/2+z*.055,w,h,r,'#9a8cce');
        if(press) c.translate(0,z*.07);
        panel(c,-w/2,-h/2,w,h,r,press||held?'#ffe292':'#fff6d9');
        c.strokeStyle='#fffcf0'; c.lineWidth=1.8; c.stroke();
        say(c,o.v,0,0,z*.77,'ink');
        c.restore();
        return;
      }
      const k = a * (pressed === 'o' + o.i && !held ? .93 : 1) * (o.off ? .9 : 1) * (held ? 1.06 : 1), tell = tells && e.good.includes(o.i) && this.sel!==o.i || this.tip === o.i && Help.h && this.sel < 0; c.save(); c.globalAlpha = o.off ? .5 : 1; if (!o.off) shine(c, X, y, z * (tell ? 1.25 : .95), tell ? .6 + .3 * Math.sin(T * 5) : sel || held ? .8 : .3); face(c, o.v, X, y, z * k, o.tone, sel || held ? 1 : tell ? .5 : 0, w + (held ? clamp(o.dx / 900, -.2, .2) : 0)); if (o.off) { c.globalAlpha = .45; put(c, made(`dim|${Math.round(z)}`, z * 1.14, z * 1.3, g => { g.translate(z * .57, z * .65); g.scale(z / 100, z / 100); lanternPath(g); g.fillStyle = '#3a3178'; g.fill(); }), X, y, k, w); } c.restore();
    };
    for (const o of this.o) if (Math.abs(o.dx) + Math.abs(o.dy) > 2) later.push(o); else one(o); later.forEach(one);
  },
  down(p) {
    this.touched = T; if (this.phase !== 'ask' || Help.press(p)) return; const L = this.L; if (Math.hypot(p.x - L.bx, p.y - L.by) < Math.max(30, L.br + 10)) { p.h = 1; pressed = 'help'; return; }
    for (const o of this.o) if (Math.abs(p.x-o.cx)<o.cz*.56 && Math.abs(p.y-o.cy)<o.cz*.72) {
      if(o.off) {
        if(Help.h && Help.board) Help.board.nudge=T;
        p.panel=true; return;
      }
      p.o=o; pressed='o'+o.i;
    }
  },
  move(p) { this.touched = T; if (p.counting) return p.counting.swipe(p); const o = p.o; if (!o || o.off || this.phase !== 'ask' || !p.far) return; if (!this.drag) { this.drag = { o, p }; Snd.lift(); } if (this.drag.o === o) { o.dx = p.x - p.x0; o.dy = p.y - p.y0; } },
  cancel() { pressed = ''; this.drag = null; },
  up(p) {
    pressed = ''; const L = this.L, d = this.drag; this.drag = null;
    if (p.restart) {
      if(!p.far && Help.h) { Help.again(); Snd.tap(); }
      return;
    }
    if(p.panel) return;
    if (p.o) {
      const o = p.o; if (this.phase !== 'ask' || T - this.t0 < .25 || o.off) return; const drop = d && d.o === o && (p.y < L.top - L.z * .95 || this.tk.some(q => q.hole && Math.hypot(p.x - q.x, p.y - L.ty) < L.fs * .95));
      if (this.own && p.far) {
        // In landscape the top row of keys is already above L.top.
        // A sideways swipe must never count as dropping a digit.
        if (!this.tk.some(q=>q.hole && Math.hypot(p.x-q.x,p.y-L.ty)<L.fs*.95)) return;
        this.choose(o); return;
      }
      if (drop || Math.abs(p.x - o.cx) < o.cz * .8 && Math.abs(p.y - o.cy) < o.cz) this.choose(o); return;
    }
    const star = !Help.h && this.st.star;
    if (star && !p.far && Math.hypot(p.x-star.px,p.y-star.py)<23) {
      this.st.touch(p.x,p.y); return;
    }
    if (p.h) { if (Math.hypot(p.x - L.bx, p.y - L.by) < 60) { if (Help.h) { this.skipHint=true; Help.close(); } else this.help(); } return; } if (p.far) return;
    if (this.phase === 'friend') { const f = this.F; if (Math.hypot(p.x - W / 2, p.y - f.y) < f.z * .48) { f.hop = T; Snd.giggle(.85); Fx.burst(p.x, p.y, 8, { k: 'heart', col: '#ff9ac0' }); return; } if (!this.swing(p)) this.st.touch(p.x, p.y); return; }
    if (this.phase === 'ask' && Math.hypot(p.x - L.hx, p.y - L.hy) < L.hz * .52) { if (Help.h) { this.skipHint=true; Help.close(); } else this.help(); Hero.tickT = T - .1; return; }
    const under = this.st.spot(p.x,p.y);
    if (under && Math.hypot(p.x-under.px,p.y-under.py)<Math.max(18,58*under.pk)
        && Math.abs(p.y-L.ty)>L.fs*.64) {
      this.st.touch(p.x,p.y); return;
    }
    const tr = this.trail;
    if (tr && this.phase === 'ask' && Math.abs(p.x-tr.x)<tr.size*3.55 && Math.abs(p.y-tr.y)<Math.max(20,tr.size*.56)) {
      this.peekT=T; Snd.lift(); Fx.burst(tr.x+tr.size*2.88,tr.y,5,{k:'heart',col:'#ff9ac0'}); return;
    }
    const t = this.tea; if (t && t.x && Math.hypot(p.x - t.x, p.y - t.y1) < 60) { if (!t.poured) { t.poured = T; Snd.magic(); found('chainyk'); } return; }
    if (this.phase === 'ask') {
      const h = this.tk.find(q => q.hole && Math.abs(p.x - q.x) < q.w * .6 && Math.abs(p.y - L.ty) < L.fs * .7); if (h) { if (this.own && this.typed) { this.typed = this.typed.slice(0,-1); Snd.tap(); } else if (this.sel >= 0 && h === this.tk.filter(q=>q.hole)[this.pairRight?1:0]) { this.unpick(); Snd.tap(); } else if (!Help.h) this.help(); else { if(Help.board) Help.board.nudge=T; Snd.tap(); } return; }
      const g = this.digits.find(d => Math.abs(p.x - d.x) < d.w / 2 + 2 && Math.abs(p.y - L.ty) < L.fs * .6); if (g && PICS['dg_' + g.d]) { if(!Help.h) this.help(); if (this.bigDigit?.d !== g) { this.bigDigit = { d: g, q: g.q, t: T }; Snd.magic(); Fx.burst(g.x, L.ty, 8, { v: .8 }); found('dg_' + g.d); } return; }
      if(Math.abs(p.y-L.ty)<L.fs*.64 && p.x>L.x0-8 && p.x<L.x0+L.w+8) {
        if(!Help.h) this.help();
        else if(Help.board) Help.board.nudge=T;
        return;
      }
    }
    for (const q of this.pals) { const l = q.z && this.lamps[q.at]; if (l && l.on && Math.hypot(p.x - q.x, p.y - q.y + q.z * .44) < q.z * .45) { q.hop = T; Snd.giggle(1.2); return; } }
    if (this.swing(p) || this.st.touch(p.x, p.y)) return;
    if (this.phase==='ask' && !Help.h && this.st.posts.some((post,i)=>
      !this.lamps[i]?.on && (
        Math.hypot(p.x-post.x-30*post.s,p.y-post.y+115*post.s)<Math.max(25,post.s*53) ||
        Math.abs(p.x-post.x)<19 && p.y<=post.y+10 && p.y>post.y-145*post.s))) {
      this.help(); return;
    }
    const inRow = Math.abs(p.y - L.ty) < L.fs * .75 && p.x > L.x0 - 20 && p.x < L.x0 + L.w + 20; if (!inRow && p.y < L.ty + L.fs * .6 && this.st.moon) this.st.dot(p.x, p.y);
  },
  /* a burning lantern swings and rings its note */
  swing(p) { const i = this.lamps.findIndex((l, i) => { const q = l && l.on && this.st.place(i); return q && Math.hypot(p.x - q.x, p.y - q.y) < Math.max(24, 42 * q.s); }); if (i < 0) return false; this.lamps[i].sw = T; const q = this.st.place(i); Snd.kal(i); Fx.burst(q.x, q.y, 5, { v: .5, g: 60, s: .7 }); return true; },
  key(k) {
    if (this.phase === 'friend') { if (k === 'ok') { const b = this.btns.find(b => b.id === 'next'); if (b) b.tap(); } return; } if (this.phase !== 'ask' || T - this.t0 < .25) return; this.touched = T;
    if (this.own) { if (k === 'del') this.typed = this.typed.slice(0, -1); else if (typeof k === 'number') this.type(String(k)); return; } if (typeof k !== 'number' || k < 1) return; const o = this.o[k - 1]; if (o && !o.off) this.choose(o);
  },
  aid() {
    const e = this.ex, h = e.help;
    if (h?.t==='gapadd' && e.show[0]==='?') return this.pa ||= {...h,blankFirst:true};
    if (e.kind !== 'pair') return h; const total = +((h && h.total) || e.show[e.show.length - 1]), a = +this.o[this.sel>=0 && !this.pairRight ? this.sel : e.good[0]].v; return this.pa && this.pa.a === a && this.pa.total === total ? this.pa : this.pa = { t: 'pair', a, total };
  },
  mark(ok) { if (this.marked) return; this.marked = 1; try { Sums.mark(Store.d.m, this.ex, ok, T - this.t0, !!this.aided); } catch (e) { console.error(e); } Store.save(); if (!ok) this.keep(this.half()); },
  type(d) {
    const e = this.ex, v = String(e.opts[e.good[0]]); if (this.typed.length >= v.length) return; this.typed += d; this.selT = T; Snd.kal(+d); if (this.typed.length < v.length) return; if (this.typed === v) return this.yes([e.good[0]], v);
    const t = this.typed; this.missT = T; Snd.bad(); this.miss = 1; this.mark(false); this.oops = { v: t, t: T }; const hole = this.tk.find(q => q.hole); Fx.smoke(hole.x, this.L.ty - this.L.fs * .4);                    // her number stays among the usual answers, but its light is out
    this.own = false; this.typed = ''; this.deal(); let bad = this.o.find(o => o.v === t); if (!bad && +t >= 0) { bad = this.o.filter(o => !e.good.includes(o.i)).sort((a, b) => Math.abs(b.v - v) - Math.abs(a.v - v))[0]; if (bad) bad.v = String(+t); } if (bad) { bad.off = 1; bad.wob = T + .5; } this.layout(); Help.open(this.aid(), 1);
  },
  unpick() {
    this.sel=-1; this.pairRight=false;
    if (Help.h && this.ex.kind==='pair') this.help();
  },
  choose(o) {
    const e = this.ex; this.touched = T; if (this.miss && T - this.missT < .28) return; if (this.own) return this.type(o.v);
    if (e.kind === 'pair') {
      if (this.sel===o.i) {
        if(T-this.selT<.35) return;
        // Repeating the same lantern often means 'what else goes here?'.
        // Keep a useful choice. Tapping its filled slot still takes it out.
        if (!e.good.includes(o.i)) { this.unpick(); Snd.tap(); return; }
        if (!Help.h) this.help();
        else if (Help.board) Help.board.nudge=T;
        this.selT=T;
        return;
      }
      if (this.sel<0) {
        if(Help.h && !e.good.includes(o.i)) return this.no(o);
        // Place the counted complement in the same hole as the picture.
        this.pairRight=!!Help.h && o.i===e.good[1];
        this.sel=o.i; this.selT=T; Snd.lift();
        if (Help.h) Help.open(this.aid(),this.miss>1?2:1);
        return;
      }
      const a=this.sel;
      if (e.good.includes(a) && e.good.includes(o.i)) return this.yes(this.pairRight?[o.i,a]:[a,o.i]);
      // Keep a usable summand in the first slot, whichever order it arrived in.
      this.sel=e.good.includes(a) ? a : e.good.includes(o.i) ? o.i : -1;
      if (this.sel<0) this.tip=e.good[0];
      else this.selT=T;
      this.no(e.good.includes(o.i) ? this.o[a] : o);
      return;
    }
    if (e.good.includes(o.i)) this.yes([o.i]); else this.no(o);
  },
  yes(a, own) {
    this.mark(this.miss===0);
    Sums.practice(Store.d.m,this.ex,!!(this.miss || this.aided));
    Store.save();
    this.phase = 'right'; this.fillT = T; this.filled = own ? [own] : a.map(i => this.o[i].v); this.sel = -1; const show = this.miss > 0 && Help.h; if (show) Help.finish(); else Help.close(); Snd.good(this.n); Hero.cheer(); const L = this.L, h0 = this.tk.find(q => q.hole); this.tk.forEach(q => { if (q.hole) Fx.burst(q.x, L.ty, 9, { v: .8 }); });
    // Two summands fly to one post. Land their sum with the second lantern.
    const total = a.length===2 ? String(Number(this.filled[0])+Number(this.filled[1])) : null;
    if (own) this.fly.push({ i: this.n, v: own, tone: this.tone % 5, x: h0.x, y: L.ty, z: L.fs * .8, t: T + .35, d: .95 }); else a.forEach((i, k) => { const o = this.o[i]; o.gone = 1; this.fly.push({ i: this.n, v: o.v, tone: o.tone, x: o.cx + o.dx, y: o.cy + o.dy, z: o.cz, t: T + .22 + k * .12, d: .95, total, ghost: k < a.length-1 }); }); this.go = T + (show ? 3 : 1.55);
    if(this.n<7) this.keep(this.half());
  },
  no(o) { o.off = 1; o.wob = T; this.miss++; this.missT = T; this.mark(false); Snd.bad(); Fx.smoke(o.cx + o.dx, o.cy + o.dy - this.L.z * .5); Help.open(this.aid(), Math.min(2, this.miss)); },
  kettle(c, dt) { const t = this.tea; if (!t || T < t.t) return; const q = (T - t.t) / 15, z = clamp(H * .16, 62, 120); if (q > 1) { this.tea = null; return; } const pour = t.poured && T - t.poured < 2.2, x = t.x = -z + (W + 2 * z) * q, y = t.y1 = t.y + Math.sin(T * 1.6) * 12; put(c, pic('x_tea', z, 'full'), x, y, 1, pour ? .5 : Math.sin(T * 2) * .08); if (pour && Math.random() < 42 * dt) Fx.add({ x: x + z * .42, y: y + z * .12, vx: 40 + Math.random() * 50, vy: 0, g: 260, vr: 4, s: .7, d: 1.6, b: bit(pick(['star', 'heart']), pick(COLS)) }); },
  /* the end of the round */
  // Use the landscape seed so the silhouette survives pausing or reloading.
  chooseFriend() {
    const here = friends(this.st.o.id), all = here.length ? here : friends(), F = Store.d.f;
    const visits = Math.min(...all.map(p => F[p.id] | 0));
    const few = all.filter(p => (F[p.id] | 0) === visits);
    return few[Math.floor(seeded(this.st.seed + 131)() * few.length)];
  },
  wake() {
    const F = Store.d.f, p = this.goal || this.chooseFriend(), isNew = p && !F[p.id]; if (p) F[p.id] = (F[p.id] | 0) + 1; Store.d.n++; this.next = null;
    if (isNew && friends().every(p=>F[p.id]) && allSecrets()) Book.finale = true;
    try { if (Sums.done(Store.d.m, this.lvl)) { const a = Sums.after(this.lvl); if (a && a !== this.lvl) this.next = Sums.LEVELS.find(l => l.id === (a.id || a)); } } catch (e) { console.error(e); } if (Book.finale) this.next = null;
    Store.save(); this.phase = 'friend'; this.keep(null); this.out = 0; this.F = { p, isNew, t: T, hop: -9 }; Snd.friend(); this.last();
  },
  last() {
    const L = this.L, F = this.F, r = F.r = clamp(Math.min(W, H) * .085, 30, 48), low = L.low, by = low ? H - 10 - r : H - Math.max(14, H * .035) - r; F.np = clamp(Math.min(W * .1, H * .075), 26, 54);
    if (low) { F.z = H * .5; F.y = H * .46; F.ty = 26; const nw = wide((F.p || {}).name || '', F.np), more = this.next ? r * 2 + 20 : 0, all = nw + 24 + 2 * r + more, x = (W - all) / 2; F.nx = x + nw / 2; F.ny = by; F.b = [{ x: x + nw + 24 + r, y: by }]; if (this.next) F.b.push({ x: x + nw + 24 + 3 * r + 20, y: by }); }
    else { F.z = Math.min(W * .78, H * .5); F.y = (by - r * 1.2 - F.np * 1.6) * .54 + L.r * .6; F.ty = Math.max(EDGE + L.r, F.y - F.z * .5 - F.np * .55); F.nx = W / 2; F.ny = by - r - F.np * .95; F.b = [{ x: this.next ? W / 2 - r * 1.7 : W / 2, y: by }]; if (this.next) F.b.push({ x: W / 2 + r * 1.7, y: by }); }
    const left = secretIds.filter(id=>!Store.d.s[id]).length;
    F.nearly=left>0 && (left<=3 || friends().every(p=>Store.d.f[p.id]));
    const early = () => T - F.t < 1.1; this.btns = this.btns.filter(b => b.id === 'x'); this.btns.push({id:'album',x:W-EDGE-30,y:EDGE+30,r:34,tap:()=>{
      if (this.out) return;
      Snd.page(); Book.tab=F.nearly ? 1 : 0; Book.seek=true; go(Book);
    }});
    this.btns.push({ id: 'next', x: F.b[0].x, y: by, r: r + 8, tap: () => {
      if (early()) return;
      // The familiar next button must not skip the first group photo.
      if (Book.finale) { Book.tab=0; go(Book); return; }
      if (this.out || !F.isNew) return go(Play); Snd.tap(); this.out = T; } }); if (this.next) this.btns.push({ id: 'lvl', x: F.b[1].x, y: by, r: r + 8, tap: () => { if (early()) return; Snd.good(3); Store.d.lvl = this.lvl = this.next.id; Store.save(); go(Play); } });
  },
  showFriend(c) {
    const F = this.F, t = T - F.t, a = back(t * 1.7), L = this.L, foot = F.y + F.z * .44, veil = ease(t * 3) * (.5 - .16 * ease((t - 3) / 2)); c.save(); c.globalAlpha = veil; c.fillStyle = '#1b1150'; c.fillRect(0, 0, W, H); c.globalAlpha = ease(t * 2) * .4 * (this.out ? 1 - ease((T - this.out) * 3) : 1); c.translate(W / 2, F.y); c.rotate(T * .12); const g = c.createRadialGradient(0, 0, F.z * .3, 0, 0, F.z * .95); g.addColorStop(0, '#fff0b8'); g.addColorStop(1, 'rgba(255,240,184,0)'); c.fillStyle = g; for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, F.z * .95, q, q + .2); c.fill(); } c.restore(); shine(c, W / 2, F.y, F.z * .85, .55 * ease(t * 2)); if (F.isNew && t < 1.6 && Math.random() < 18 * DT) Fx.burst(W / 2 + (Math.random() - .5) * F.z * 1.2, F.y + (Math.random() - .5) * F.z, 6);
    /* a soft cloud of light to stand on */
    put(c, made('cloud|' + Math.round(F.z), F.z * 1.7, F.z * .3, g => { const w = F.z * 1.7, h = F.z * .3; g.translate(w / 2, h * .5); for (const [x, y, rx, ry, al] of [[0, 0, .5, .46, .5], [-.2, .06, .24, .3, .45], [.2, .06, .24, .3, .45], [0, -.05, .3, .26, .7]]) { g.save(); g.translate(x * w, y * h); g.scale(rx * w, ry * h); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(255,244,214,${al})`); q.addColorStop(.6, `rgba(255,232,190,${al * .5})`); q.addColorStop(1, 'rgba(255,226,180,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); } }), W / 2, foot, clamp(a));
    const o = this.out ? ease((T - this.out) / .55) : 0, bx = W - EDGE - 30, by = EDGE + 30;
    if (F.p) { const j = Math.max(0, 1 - (T - F.hop) * 1.7), z = F.z, X = lerp(W / 2, bx, o), y = lerp(F.y - Math.abs(Math.sin(j * 9)) * j * F.z * .12, by, o) - Math.sin(o * Math.PI) * H * .06, sz = a * lerp(1, 44 / z, o), rot = Math.sin(T * 1.3) * .02 + o * .6; bookIcon(c, bx, by, pressed === 'album' ? 25 : 28, Object.keys(Store.d.f).filter(k=>PICS[k]).length); if (o < .97) { put(c, pic(F.p.id, z), X, y, sz, rot); c.save(); c.translate(X, y); c.rotate(rot); c.scale(sz * z / 1000, sz * z / 1000); c.translate(-500, -500); if (a > .1) drawEyes(c, F.p, { blink: T % 3.7 < .15 || j > .4 ? 1 : 0, x: Math.sin(T * .7) * .5 }); c.restore(); } if (!this.out) say(c, F.p.name, F.nx, F.ny, F.np, 'big', a); }
    if (!this.out && F.nearly) {
      const x=bx-23, y=by-21;
      shine(c,x,y,28,.5+.22*Math.sin(4*T));
      Book.mystery(c,x,y,25+2*Math.sin(4*T));
      if (t>3 && t%6<2) Book.finger(c,bx,by,140,t%1);
    }
    if (Book.finale && !this.out) {
      Parade.crown(c,bx,by-25,29);
      shine(c,bx,by,48,.27+.12*Math.sin(4*T));
      if (t>1.1) Book.finger(c,bx,by,clamp(.46*W,120,200),t%1);
    }
    const hz = F.z * (L.up ? .34 : .42), hx = Math.max(EDGE + hz * .4, W / 2 - .64 * F.z); Hero.draw(c, hx, foot + F.z * .03 - hz * .42, hz, { look: [W / 2, F.y] });                         // in front, so that no tail or wing hides him
    if (F.isNew && !this.out) {
      const n = friends().filter(p => Store.d.f[p.id]).length, total = friends().length;
      const txt = (n === total ? 'Усі друзі! ' : 'Новий друг! ') + n + '/' + total;
      const size = Math.min(F.np * (L.low ? .8 : .72), (W-160)*100/wide(txt,100));
      say(c, txt, W/2, F.ty, size, 'gold', back((t-.3)*2));
      if(n === total) {
        for (const dir of [-1,1]) put(c,bit('star','#ffd75e'), W/2+dir*F.z*.46,F.y-F.z*.32,1.45+.1*Math.sin(3*T), dir*.2);
        shine(c, bx, by, 46, .25+.15*Math.sin(T*4));
      }
    } const k = back((t - .8) * 2.6); if (k > 0) { const b = F.b[0]; shine(c, b.x, b.y, F.r * 1.7, .3 + .15 * Math.sin(T * 4)); c.save(); c.translate(b.x, b.y); c.scale(k, k); disc(c, 0, 0, F.r, 'next', { id: 'next' }); c.restore(); if (this.next) { const q = F.b[1], z = F.r * 1.75, i = Sums.LEVELS.indexOf(this.next); shine(c, q.x, q.y, z, .5); face(c, SIGN[this.next.id] || '', q.x, q.y, z * k, i, .6);
      if (i<3 && k>.85) {
        const px=F.r*.51;
        for (const [x,id] of [[b.x,this.lvl],[q.x,this.next.id]]) {
          const y=q.y+F.r*.74;
          panel(c,x-F.r*.94,y-px*.68,F.r*1.88,px*1.36,px*.65,INK);
          say(c,'0…'+id.slice(1),x,y,px,'pale');
        }
      } } }
  },
};
