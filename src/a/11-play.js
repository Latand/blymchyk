/* One round: eight examples, eight lanterns, then a friend wakes. */
ART('x_tea', { name: 'летючий чайник', parts: [
  { d: S([300, 420], [250, 300], [150, 210], [60, 190], [110, 260], [70, 290], [140, 330], [110, 370], [200, 410], [220, 470]), f: '#fff4ff', f2: '#d9c4ff', w: 10 }, { d: [L([150, 262], [230, 330], [270, 400]), L([160, 340], [230, 380])], ln: '#a48be0', w: 9, tap: 1 },
  { d: S([760, 540], [850, 520], [872, 430], [930, 380], [980, 392, 1], [960, 440], [936, 560], [860, 660], [760, 680]), f: '#6fd0e8', f2: '#3f93cf' }, { d: S([250, 480], [120, 440], [60, 540], [110, 660], [230, 690], [250, 640, 1], [150, 610], [120, 550], [160, 500], [250, 540, 1]), f: '#6fd0e8', f2: '#3f93cf' },
  { d: S([240, 560], [290, 410], [420, 340], [580, 340], [710, 410], [770, 560], [730, 720], [600, 800], [400, 800], [270, 720]), f: '#8be4ee', f2: '#4aa3dd', n: 'b' }, { on: 'b', d: S([200, 700], [330, 740], [500, 760], [680, 740], [800, 690], [800, 860], [200, 860]), f: '#ffd9ec' }, { on: 'b', d: [E(330, 700, 22), E(420, 742, 18), E(600, 744, 20), E(700, 690, 22)], f: '#ff8fbd' },
  { d: S([340, 380], [360, 310], [500, 270], [640, 310], [660, 380], [500, 402]), f: '#ffd66e', f2: '#ffab4a' }, { d: E(500, 250, 40, 38), f: '#ff8fbd', f2: '#e85f9c' }, { d: [E(330, 610, 38, 22), E(660, 610, 38, 22)], f: '#ff9ab8', no: 1 }, { d: L([450, 622], [496, 652], [545, 622]), w: 12, tap: 1, ln: '#24446e' },
  { d: S([700, 440], [760, 320], [860, 230], [950, 220], [900, 290], [936, 316], [866, 356], [890, 396], [800, 430], [770, 480]), f: '#ffffff', f2: '#e2d0ff', w: 10 }, { d: [L([850, 292], [780, 360], [735, 425]), L([840, 372], [775, 412])], ln: '#a48be0', w: 9, tap: 1 },
], eyes: [{ x: 410, y: 550, r: 46, c: '#7a4fd6' }, { x: 582, y: 550, r: 46, c: '#7a4fd6' }] });

const Play = {
  btns: [], lvl: 'd100',
  enter() {
    if (Home.st) { Home.st.free(); Home.st = null; } const w = nextWorld(); if (this.st) this.st.free(); this.st = new Stage(w, Math.floor(Math.random() * 2e9)); this.n = 0; this.lamps = []; this.fly = []; this.phase = 'ask'; this.bigDigit = null; this.tea = null; this.teaAt = Math.random() < .4 ? 2 + Math.floor(Math.random() * 5) : 99; this.pals = [];
    const kn = friends(w && w.id).filter(p => Store.d.f[p.id]).sort(() => Math.random() - .5).slice(0, 2); kn.forEach((p, i) => this.pals.push({ p, at: i ? 5 : 2, hop: -9 })); try { Sums.start(Store.d.m, this.lvl); } catch (e) { console.error(e); } this.ask();
  },
  leave() { Help.close(); Store.save(); }, resize() { this.st.size(); Air.set(this.st.o.air); this.layout(); }, noteY(px) { return this.phase === 'friend' ? H * .045 + px : this.L.ty + this.L.fs * .62 + px * 1.5; },
  ask() {
    let e = null; for (let k = 0; k < 3 && !e; k++) try { e = Sums.next(Store.d.m, this.lvl, Math.random, this.n); if (!e || !e.opts || !e.good) e = null; } catch (z) { console.error(z); }
    if (!e) { const a = 2 + Math.floor(Math.random() * 7), b = 1 + Math.floor(Math.random() * 8), r = a + b; e = { kind: 'sum', show: [a, '+', b, '=', '?'].map(String), full: [a, '+', b, '=', r].map(String), opts: [r + 1, r, r + 2, r - 1].map(String), good: [1], help: { t: 'add', a, b } }; }
    this.ex = e; this.t0 = T; this.miss = 0; this.marked = 0; this.aided = 0; this.sel = -1; this.filled = null; this.right = -1; Help.close(); const s = Math.floor(Math.random() * 5); this.o = e.opts.map((v, i) => ({ v: String(v), i, tone: (i + s) % 5, off: 0, wob: -9 })); this.phase = 'ask'; this.touched = T; this.layout(); if (this.n === this.teaAt) this.tea = { t: T + 1.5, y: H * (.36 + Math.random() * .06), poured: 0 };
  },
  layout() {
    const m = 14, r = clamp(Math.min(W, H) * .052, 20, 29), up = W / H < .85, low = H < 460, e = this.ex, L = this.L = { r, up, low }; if (!e) return; const k = this.o.length, gap = clamp(W * .022, 7, 34), z = L.z = Math.min(low ? H * .27 : H * .185, (W - 2 * m - (k - 1) * gap) / k / 1.02); L.oy = H - Math.max(10, H * .022) - z * .64;
    this.o.forEach((o, i) => { o.cx = o.x = W / 2 + (i - (k - 1) / 2) * (z * 1.02 + gap); o.cz = z; o.y = L.oy; });
    L.hz = up ? Math.min(W * .36, H * .19) : low ? H * .36 : H * .27; const cap = up ? H * .13 : low ? H * .23 : H * .17, mr = this.st.moon ? this.st.moon.r * 2 + Math.max(16, W * .025) + 8 : m, room = up ? W - 2 * m - 6 : W - m - 2 * r - mr - L.hz * .86 - 14, set = fs => { let x = 0; const a = e.show.map((s, i) => { const hole = s === '?', w = hole ? fs * .98 : wide(s, fs), q = { s, hole, i, w, x: x + w / 2 }; x += w + fs * .27; return q; }); return [a, x - fs * .27]; }; let fs = cap, [tk, w] = set(100); fs = Math.min(cap, room / w * 100); [tk, w] = set(fs); L.fs = fs; L.w = w;
    let x0; if (up) { L.hx = W / 2; L.hy = Math.max(L.hz * .53, m + r); L.ty = L.hy + L.hz * .47 + fs * .68; x0 = W / 2 - w / 2; } else { const all = L.hz * .86 + 18 + w; let l = (W - all) / 2; l = clamp(l, m + 2 * r - 2, Math.max(m + 2 * r - 2, W - mr - all)); L.hx = l + L.hz * .43; L.ty = low ? H * .19 : H * .185; L.hy = L.ty + (low ? 2 : 0); x0 = l + L.hz * .86 + 18; } tk.forEach(q => { q.x += x0; }); this.tk = tk;
    this.digits = []; for (const q of tk) if (!q.hole) { let x = q.x - wide(q.s, fs) / 2; for (const ch of q.s) { const cw = wide(ch, fs); if (/\d/.test(ch)) this.digits.push({ d: ch, x: x + cw / 2, w: cw, q }); x += cw; } }
    const top = Math.max(L.ty + fs * .66, L.hy + (up ? 0 : L.hz * .5)) + 6, bot = L.oy - z * .74, hw = Math.min(W - 20, 780), hh = Math.min(bot - top, up ? 400 : 330); L.help = { x: (W - hw) / 2, y: top + (bot - top - hh) / 2, w: hw, h: hh };
    if (low) { const t = Math.max(L.ty + fs * .62, L.hy + L.hz * .47), x = W * .44, zz = Math.min(z, (W - x - 14 - (k - 1) * 8) / k / 1.02); L.help = { x: 14, y: t, w: x - 28, h: H - t - 8 }; this.o.forEach((o, i) => { o.hx = x + zz * .51 + i * (zz * 1.02 + 8); o.hz = zz; }); }
    this.btns = [{ id: 'x', x: m + r, y: m + r, r: r + 8, tap: () => { Snd.page(); go(Home); } }]; if (this.phase === 'friend') this.last();
  },
  draw(c, dt) {
    const st = this.st, L = this.L, e = this.ex; st.draw(c, dt);
    for (const p of this.pals) { const a = this.lamps[p.at] && this.lamps[p.at].on ? back((T - this.lamps[p.at].on - .8) * 2) : 0; if (a <= 0) continue; const q = st.posts[p.at], z = 165 * q.s, j = Math.max(0, 1 - (T - p.hop) * 1.8), x = p.x = q.x - 62 * q.s, y = p.y = q.y - z * .42 - Math.abs(Math.sin(j * 9)) * j * z * .3; p.z = z; put(c, pic(p.p.id, z, 'full'), clamp(x, z * .5, W - z * .5), y + (1 - a) * z * .3, a); }
    st.poles(c); this.lamps.forEach((l, i) => { if (!l.on) return; const a = ease((T - l.on) / 1.1); if (st.light[i] !== a) { st.light[i] = a; st.dirty = 1; } hung(c, st, i, l.v, l.tone); });
    if (this.phase !== 'ask' && this.n >= 8 && st.all < 1 && T > this.endT) { st.all = clamp((T - this.endT) / 1.4); st.dirty = 1; } Air.draw(c, dt); this.kettle(c);
    if (this.phase !== 'friend') { Help.draw(c, L.help, dt); this.sum(c); this.answers(c); }
    for (const f of this.fly) { const q = clamp((T - f.t) / f.d), p = st.place(f.i), s = ease(q), x = lerp(f.x, p.x, s), y = lerp(f.y, p.y, s) - Math.sin(q * Math.PI) * H * .13, z = lerp(f.z, 62 * p.s, s) * (1 + .12 * Math.sin(Math.min(1, q * 4) * Math.PI)); if (T < f.t) continue; shine(c, x, y, z * 1.4, .8); face(c, f.v, x, y, z, f.tone, 1, Math.sin(q * 9) * .1); if (!f.ghost && Math.random() < .5) Fx.add({ x, y: y + z * .5, vy: 40, vx: (Math.random() - .5) * 30, s: .5, d: .8, b: bit('dot', '#ffdf7a') }); if (q >= 1) { f.done = 1; if (!f.ghost) { this.lamps[f.i] = { v: f.v, tone: f.tone, on: T }; Snd.land(f.i); Fx.burst(x, y, 12, { v: .7 }); } } } this.fly = this.fly.filter(f => !f.done);
    if (this.phase === 'right' && T > this.go) { this.n++; if (this.n < 8) this.ask(); else { this.phase = 'end'; this.endT = T + .45; this.won = 0; } }
    if (this.phase === 'end') { if (!this.won && T > this.endT) { this.won = 1; Snd.win(); Fx.rain(60); Hero.cheer(2.2); } if (T > this.endT + 2) this.wake(); }
    if (this.phase === 'friend') this.showFriend(c);
    disc(c, 14 + L.r, 14 + L.r, L.r, 'x', { id: 'x', dark: 1 });
  },
  /* the example itself */
  sum(c) {
    const L = this.L, a = this.phase === 'end' ? 1 - ease((T - this.endT + .4) * 3) : ease((T - this.t0) * 4), fs = L.fs, dy = (1 - ease((T - this.t0) * 4)) * -14, hero = { look: this.phase === 'ask' ? lastTouch() || [W / 2, L.oy] : null }; let hx = L.hx, hy = L.hy; if (this.phase === 'end') { const q = clamp((T - this.endT + .3) / 2.1), s = Math.sin(q * Math.PI); hx = lerp(L.hx, W / 2, s) + Math.sin(q * TAU) * W * .2; hy = L.hy + s * H * .22 + Math.sin(q * TAU * 2) * H * .06; }
    const idle = this.phase === 'ask' && T - this.touched > 8 ? Math.sin((T - this.touched) * 7) * .1 * ((T - this.touched) % 5 < 1 ? 1 : 0) : 0; Hero.draw(c, hx, hy, L.hz, { ...hero, rot: idle }); if (this.phase === 'ask' || this.phase === 'right') { const r = clamp(L.hz * .125, 11, 19), x = L.hx + L.hz * .4, y = L.hy + L.hz * .34; c.fillStyle = 'rgba(20,12,66,.5)'; c.beginPath(); c.arc(x, y + 2, r, 0, TAU); c.fill(); c.fillStyle = Help.h ? '#ffd75e' : '#fff6da'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); say(c, '?', x, y, r * 1.35, 'ink'); }
    if (a <= 0) return; c.save(); c.globalAlpha = a; let hole = 0;
    for (const q of this.tk) { if (!q.hole) { if (this.bigDigit && this.bigDigit.q === q) this.digit(c, q); else say(c, q.s, q.x, L.ty + dy, fs, 'big'); continue; } const v = this.filled ? this.filled[hole] : hole === 0 && this.sel >= 0 ? this.o[this.sel].v : ''; hole++; if (v) { const k = this.filled ? back((T - this.fillT) * 4) : 1; say(c, v, q.x, L.ty + dy, fs * Math.min(1, fs * 1.25 / wide(v, fs)), 'gold', .6 + .4 * k); } else { const s = made(`hole|${Math.round(fs)}`, fs * 1.3, fs * 1.4, g => { g.translate(fs * .65, fs * .7); g.scale(fs / 122, fs / 122); lanternPath(g); g.fillStyle = 'rgba(30,18,86,.42)'; g.fill(); g.lineWidth = 6.5; g.strokeStyle = '#ffe9a8'; g.setLineDash && g.setLineDash([15, 11]); g.lineCap = 'round'; g.stroke(); }); shine(c, q.x, L.ty + dy, fs * .8, .3 + .16 * Math.sin(T * 4)); put(c, s, q.x, L.ty + dy, 1 + .025 * Math.sin(T * 4)); say(c, '?', q.x, L.ty + dy, fs * .58, 'pale'); } }
    c.restore();
  },
  /* a digit that was touched comes alive for a moment */
  digit(c, q) {
    const b = this.bigDigit, L = this.L, t = (T - b.t) / 2.1; if (t >= 1) { this.bigDigit = null; say(c, q.s, q.x, L.ty, L.fs, 'big'); return; } const k = t < .14 ? back(t / .14) : t > .88 ? (1 - t) / .12 : 1; for (const d of this.digits) if (d.q === q && d !== b.d) say(c, d.d, d.x, L.ty, L.fs, 'big'); if (q.s.length > 3) for (const w of q.s.split(' ')) if (!/\d/.test(w)) say(c, w, q.x, L.ty, L.fs, 'big');
    const z = Math.min(L.fs * 1.75, W * .4); c.save(); c.translate(clamp(b.d.x, z * .46, W - z * .46), L.ty + L.fs * .62); c.scale(1 + .05 * Math.sin(T * 13) * k, 1 - .05 * Math.sin(T * 13) * k); c.rotate(Math.sin(T * 6) * .07); const s = pic('dg_' + b.d.d, z, 'full'); if (PICS['dg_' + b.d.d]) c.drawImage(s.c, -z * k / 2, -z * k * .9, z * k, z * k); c.restore();
  },
  answers(c) {
    const L = this.L, e = this.ex, vis = this.phase === 'ask' ? 1 : 0, wait = T - this.touched > 8 && (T - this.touched) % 5 < 1.2;
    for (const o of this.o) {
      const a = vis ? back((T - this.t0 - .15 - o.i * .06) * 3.2) : 1 - ease((T - this.fillT) * 4), sel = this.sel === o.i; if (a <= 0 || o.gone) continue; const mv = L.low ? ease(Help.a) : 0, z = o.cz = lerp(L.z, o.hz || L.z, mv), X = o.cx = lerp(o.x, o.hx || o.x, mv), w = T - o.wob < .5 ? Math.sin((T - o.wob) * 38) * (1 - (T - o.wob) * 2) * .16 : 0; let y = o.y + Math.sin(T * 1.6 + o.i * 1.3) * z * .022 + o.off * z * .05 - (sel ? z * .2 : 0); if (wait && !o.off) { const h = ((T - this.touched) % 5) - o.i * .13; if (h > 0 && h < .5) y -= Math.sin(h * TAU) * z * .12; }
      const k = a * (pressed === 'o' + o.i ? .93 : 1) * (o.off ? .9 : 1), tell = this.miss > 1 && e.good.includes(o.i) && vis; c.save(); c.globalAlpha = o.off ? .5 : 1; if (!o.off) shine(c, X, y, z * (tell ? 1.25 : .95), tell ? .6 + .3 * Math.sin(T * 5) : sel ? .8 : .3); face(c, o.v, X, y, z * k, o.tone, sel ? 1 : tell ? .5 : 0, w); if (o.off) { c.globalAlpha = .45; put(c, made(`dim|${Math.round(z)}`, z * 1.14, z * 1.3, g => { g.translate(z * .57, z * .65); g.scale(z / 100, z / 100); lanternPath(g); g.fillStyle = '#3a3178'; g.fill(); }), X, y, k, w); } c.restore();
    }
  },
  down(p) { this.touched = T; if (this.phase === 'ask') for (const o of this.o) if (!o.off && Math.abs(p.x - o.cx) < o.cz * .56 && Math.abs(p.y - o.y) < o.cz * .72) { p.o = o; pressed = 'o' + o.i; } }, move() {}, cancel() { pressed = ''; },
  up(p) {
    pressed = ''; const L = this.L; if (p.o) { if (Math.abs(p.x - p.o.cx) < L.z * .8 && Math.abs(p.y - p.o.y) < L.z && T - this.t0 > .25) this.choose(p.o); return; } if (p.far) return;
    if (this.phase === 'friend') { const f = this.F; if (Math.hypot(p.x - W / 2, p.y - f.y) < f.z * .45) { f.hop = T; Snd.giggle(.85); Fx.burst(p.x, p.y, 8, { k: 'heart', col: '#ff9ac0' }); } return; }
    if (this.phase === 'ask' && Math.hypot(p.x - L.hx, p.y - L.hy) < L.hz * .52) { if (Help.h) Help.close(); else { this.aided = 1; Help.open(this.aid(), this.miss > 1 ? 2 : 1); } Snd.lift(); Hero.tickT = T - .1; return; }
    const t = this.tea; if (t && t.x && Math.hypot(p.x - t.x, p.y - t.y1) < 60) { if (!t.poured) { t.poured = T; Snd.magic(); found('chainyk'); } return; }
    const d = this.phase === 'ask' && this.digits.find(d => Math.abs(p.x - d.x) < d.w / 2 + 2 && Math.abs(p.y - L.ty) < L.fs * .6); if (d && PICS['dg_' + d.d]) { if (!this.bigDigit) { this.bigDigit = { d, q: d.q, t: T }; Snd.magic(); Fx.burst(d.x, L.ty, 8, { v: .8 }); found('dg_' + d.d); } return; }
    for (const q of this.pals) if (q.z && Math.hypot(p.x - q.x, p.y - q.y) < q.z * .45) { q.hop = T; Snd.giggle(1.2); return; }
    if (Help.h && p.y > L.help.y) return; if (this.st.touch(p.x, p.y)) return; if (p.y < L.ty + L.fs * .6 && this.st.moon) this.st.dot(p.x, p.y);
  },
  aid() { const e = this.ex, h = e.help; if (e.kind !== 'pair' || this.sel < 0) return h; const total = +((h && h.total) || e.show[e.show.length - 1]); return this.pa && this.pa.a === +this.o[this.sel].v && this.pa.total === total ? this.pa : this.pa = { t: 'pair', a: +this.o[this.sel].v, total }; },
  mark(ok) { if (this.marked) return; this.marked = 1; try { Sums.mark(Store.d.m, this.ex, ok, this.aided ? 60 : T - this.t0); } catch (e) { console.error(e); } Store.save(); },
  choose(o) {
    const e = this.ex; if (e.kind === 'pair') { if (this.sel === o.i) { this.sel = -1; Snd.tap(); return; } if (this.sel < 0) { this.sel = o.i; Snd.lift(); if (Help.h) Help.open(this.aid(), this.miss > 1 ? 2 : 1); return; } const a = this.sel; if (e.good.includes(a) && e.good.includes(o.i)) return this.yes([a, o.i]); const bad = e.good.includes(a) ? o : e.good.includes(o.i) ? this.o[a] : o; if (bad.i === a) this.sel = o.i; return this.no(bad); }
    if (e.good.includes(o.i)) this.yes([o.i]); else this.no(o);
  },
  yes(a) {
    this.mark(this.miss === 0); this.phase = 'right'; this.fillT = T; this.filled = a.map(i => this.o[i].v); this.sel = -1; Help.close(); Snd.good(this.n); Hero.cheer(); const L = this.L; this.tk.forEach(q => { if (q.hole) Fx.burst(q.x, L.ty, 9, { v: .8 }); });
    a.forEach((i, k) => { const o = this.o[i]; o.gone = 1; this.fly.push({ i: this.n, v: o.v, tone: o.tone, x: o.cx, y: o.y, z: o.cz, t: T + .22 + k * .12, d: .95, ghost: k > 0 }); }); this.go = T + 1.55;
  },
  no(o) { o.off = 1; o.wob = T; this.miss++; this.mark(false); Snd.bad(); Fx.smoke(o.cx, o.y - this.L.z * .5); if (this.miss === 1 || this.miss === 2) Help.open(this.aid(), Math.min(2, this.miss)); if (this.o.filter(q => !q.off).length === this.ex.good.length) this.miss = 2; },
  kettle(c) { const t = this.tea; if (!t || T < t.t) return; const q = (T - t.t) / 15, z = clamp(H * .16, 62, 120); if (q > 1) { this.tea = null; return; } const pour = t.poured && T - t.poured < 2.2, x = t.x = -z + (W + 2 * z) * q, y = t.y1 = t.y + Math.sin(T * 1.6) * 12; put(c, pic('x_tea', z, 'full'), x, y, 1, pour ? .5 : Math.sin(T * 2) * .08); if (pour && Math.random() < .7) Fx.add({ x: x + z * .42, y: y + z * .12, vx: 40 + Math.random() * 50, vy: 0, g: 260, vr: 4, s: .7, d: 1.6, b: bit(pick(['star', 'heart']), pick(COLS)) }); },
  /* the end of the round */
  wake() {
    const w = this.st.o.id, all = friends(w), F = Store.d.f, nw = all.filter(p => !F[p.id]), few = (all.length ? all : friends()).slice().sort((a, b) => (F[a.id] | 0) - (F[b.id] | 0)), any = friends().filter(p => !F[p.id]), p = nw.length ? pick(nw) : few[0] || any[0] || null, isNew = p && !F[p.id]; if (p) F[p.id] = (F[p.id] | 0) + 1; Store.d.n++; this.next = null;
    try { if (Sums.done(Store.d.m, this.lvl)) { const a = Sums.after(this.lvl); if (a && a !== this.lvl) this.next = Sums.LEVELS.find(l => l.id === (a.id || a)); } } catch (e) { console.error(e); } if (this.next) Store.d.lvl = this.next.id; Store.save(); this.phase = 'friend'; this.F = { p, isNew, t: T, hop: -9 }; Snd.friend(); this.last();
  },
  last() {
    const L = this.L, F = this.F, r = F.r = clamp(Math.min(W, H) * .085, 30, 48), low = L.low; F.z = Math.min(W * .78, H * (low ? .62 : .5)); F.np = clamp(Math.min(W * .1, H * .075), 26, 54); const by = H - Math.max(14, H * .035) - r; F.y = low ? H * .4 : (by - r * 1.2 - F.np * 1.6) * .54 + (L.r) * .6; F.ny = low ? by : by - r - F.np * .95; const bx = low ? W / 2 + F.np * 4.2 + r : W / 2; F.b = [{ x: this.next && !low ? bx - r * 1.7 : bx, y: by }]; if (this.next) F.b.push({ x: low ? bx + r * 2.9 : bx + r * 1.7, y: by });
    this.btns = this.btns.filter(b => b.id === 'x'); this.btns.push({ id: 'next', x: F.b[0].x, y: by, r: r + 8, tap: () => { Snd.tap(); go(Play); } }); if (this.next) this.btns.push({ id: 'lvl', x: F.b[1].x, y: by, r: r + 8, tap: () => { Snd.good(3); this.lvl = this.next.id; go(Play); } });
  },
  showFriend(c) {
    const F = this.F, t = T - F.t, a = back(t * 1.7), L = this.L; c.save(); c.globalAlpha = ease(t * 3) * .16; c.fillStyle = '#1b1150'; c.fillRect(0, 0, W, H); c.globalAlpha = ease(t * 2) * .4; c.translate(W / 2, F.y); c.rotate(T * .12); const g = c.createRadialGradient(0, 0, F.z * .3, 0, 0, F.z * .95); g.addColorStop(0, '#fff0b8'); g.addColorStop(1, 'rgba(255,240,184,0)'); c.fillStyle = g; for (let i = 0; i < 12; i++) { const q = i / 12 * TAU; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, F.z * .95, q, q + .2); c.fill(); } c.restore(); shine(c, W / 2, F.y, F.z * .85, .55 * ease(t * 2)); if (F.isNew && t < 1.6 && Math.random() < .3) Fx.burst(W / 2 + (Math.random() - .5) * F.z * 1.2, F.y + (Math.random() - .5) * F.z, 6);
    if (F.p) { const j = Math.max(0, 1 - (T - F.hop) * 1.7), y = F.y + Math.sin(T * 1.8) * F.z * .012 - Math.abs(Math.sin(j * 9)) * j * F.z * .12, z = F.z; put(c, pic(F.p.id, z), W / 2, y, a, Math.sin(T * 1.3) * .02); c.save(); c.translate(W / 2, y); c.rotate(Math.sin(T * 1.3) * .02); c.scale(a * z / 1000, a * z / 1000); c.translate(-500, -500); if (a > .1) drawEyes(c, F.p, { blink: T % 3.7 < .15 || j > .4 ? 1 : 0, x: Math.sin(T * .7) * .5 }); c.restore(); say(c, F.p.name, W / 2, F.ny, F.np, 'big', a); }
    if (F.isNew) say(c, 'новий друг!', W / 2, Math.max(14 + L.r, F.y - F.z * .5 - F.np * .55), F.np * .72, 'gold', back((t - .3) * 2) * (1 + .03 * Math.sin(T * 5))); const k = back((t - .7) * 2.4); if (k > 0) { const b = F.b[0]; shine(c, b.x, b.y, F.r * 1.7, .3 + .15 * Math.sin(T * 4)); c.save(); c.translate(b.x, b.y); c.scale(k, k); disc(c, 0, 0, F.r, 'next', { id: 'next' }); c.restore(); if (this.next) { const q = F.b[1], z = F.r * 1.75, i = Sums.LEVELS.indexOf(this.next); shine(c, q.x, q.y, z, .5); face(c, SIGN[this.next.id] || '', q.x, q.y, z * k, i, .6); } }
    Hero.draw(c, clamp(W / 2 - F.z * .56, L.hz * .3, W), F.y + F.z * .22, L.hz * .6, { look: [W / 2, F.y] });
  },
};
