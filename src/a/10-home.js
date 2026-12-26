/* The first screen: Блимчик, six lanterns to choose from, the friends. */
const SIGN = { d10: '10', d20: '20', d100: '100', mul: '2·3', dil: '6:2', mix: '+−·:' };
const Home = {
  btns: [], enter() { if (Play.st) { Play.st.free(); Play.st = null; } if (!this.st) { this.st = new Stage(nextWorld(1), Math.floor(Math.random() * 2e9)); for (const i of [1, 4, 6]) this.st.light[i] = .85; } else { if (this.st.made !== `${W} ${H} ${DPR}`) this.st.size(); Air.set(this.st.o.air); } this.t0 = T; this.lt = []; this.layout(); },
  resize() { this.st.size(); Air.set(this.st.o.air); this.layout(); }, leave() {},
  layout() {
    const up = W / H < .85, low = H < 460, L = this.L = {}, n = Sums.LEVELS.length, m = 14;
    L.r = clamp(Math.min(W, H) * .058, 21, 32);
    if (up) { L.title = clamp(W * .145, 44, 104); L.ty = Math.max(H * .1, L.title * .8); L.hz = Math.min(W * .42, H * .25); L.hx = W / 2; L.hy = L.ty + L.title * .5 + L.hz * .5; L.cols = 3; }
    else if (low) { L.title = clamp(H * .19, 44, 80); L.ty = H * .2; L.hz = H * .36; L.hx = W / 2 - wide('Блимчик', L.title) / 2 - L.hz * .5; L.hy = L.ty + H * .01; L.cols = 6; }
    else { L.title = clamp(H * .135, 60, 130); L.ty = H * .125; L.hz = H * .3; L.hx = W / 2; L.hy = L.ty + L.title * .45 + L.hz * .5; L.cols = 6; }
    const rows = Math.ceil(n / L.cols), top = low ? H * .4 : L.hy + L.hz * .5 + H * .015, bot = H - Math.max(m, H * .025) - L.r * 2.1, rh = Math.min((bot - top) / rows, up ? 230 : 250), cw = Math.min((W - 2 * m) / L.cols, up ? 210 : 180), z = Math.min(cw * .8, (rh - (low ? 26 : 34)) / 1.24), lab = clamp(z * .2, 15, 24); L.z = z; L.lab = lab; const y0 = top + ((bot - top) - rh * rows) * .45;
    this.btns = []; this.lv = Sums.LEVELS.map((l, i) => { const c = i % L.cols, r = Math.floor(i / L.cols), x = W / 2 + (c - (L.cols - 1) / 2) * cw, y = y0 + r * rh + (rh - lab * 1.7) / 2; const o = { l, x, y, i, part: (() => { try { return clamp(Sums.part(Store.d.m, l.id) || 0); } catch (e) { return 0; } })() }; this.btns.push({ id: 'lv' + i, x, y: y + lab * .6, r: Math.min(cw * .5, rh * .5), tap: () => { Snd.good(i); Store.d.lvl = l.id; Store.save(); Play.lvl = l.id; go(Play); } }); return o; });
    L.by = H - Math.max(m, H * .025) - L.r; L.bw = Math.max(180, L.r * 7.4); this.btns.push({ id: 'snd', x: m + L.r, y: m + L.r, r: L.r + 6, tap: () => { Store.d.snd = Store.d.snd ? 0 : 1; Store.save(); if (Store.d.snd) { Snd.on(); Snd.tap(); } else Snd.close(); } });
    L.chars = []; const w = wide('Блимчик', L.title), tx = low ? W / 2 + L.hz * .12 : W / 2; let x = tx - w / 2; if (low) L.hx = x - L.hz * .55; for (const [i, ch] of [...'Блимчик'].entries()) { const cw = wide(ch, L.title); L.chars.push({ ch, i, x: x + cw / 2, w: cw }); x += cw; }
  },
  draw(c, dt) {
    const L = this.L, st = this.st, a = back((T - this.t0) * 2.2); st.draw(c, dt); Air.draw(c, dt);
    if (feast()) bulbs(c);
    L.chars.forEach(q => { const on = this.lt[q.i], j = on ? Math.max(0, 1 - (T - on) * 2.4) : 0; if (on) shine(c, q.x, L.ty, L.title * .7, .55); say(c, q.ch, q.x, L.ty - Math.sin(j * Math.PI) * L.title * .28 + Math.sin(T * 1.7 + q.i * .7) * 2, L.title, 'gold', .96 + .04 * a); });
    Hero.draw(c, L.hx, L.hy, L.hz * a, { look: lastTouch() });
    for (const o of this.lv) { const cur = o.l.id === Store.d.lvl, z = L.z * (cur ? 1.06 + .025 * Math.sin(T * 3.4) : .96) * (pressed === 'lv' + o.i ? .92 : 1), y = o.y + Math.sin(T * 1.5 + o.i) * z * .025, on = back((T - this.t0 - .08 * o.i) * 2.6); if (on <= 0) continue; if (cur) shine(c, o.x, y, z * 1.05, .75 + .15 * Math.sin(T * 3.4)); face(c, SIGN[o.l.id] || o.l.name, o.x, y, z * on, o.i, cur ? 1 : o.part * .8); if (o.part >= .999) put(c, bit('star', '#ffd75e'), o.x + z * .4, y - z * .5, z / 70, Math.sin(T * 2) * .2); say(c, o.l.name, o.x, o.y + L.z * .62 + L.lab * .75, L.lab, 'soft', on); }
    const nF = Object.keys(Store.d.f).filter(k => PICS[k]).length, all = friends().length, w = L.bw; this.book = { x: W / 2, y: L.by, w, h: L.r * 2 }; c.save(); c.translate(W / 2, L.by); const k = pressed === 'book' ? .95 : 1; c.scale(k, k); panel(c, -w / 2, -L.r + 3, w, L.r * 2, L.r, 'rgba(20,12,66,.5)'); panel(c, -w / 2, -L.r, w, L.r * 2, L.r, '#fff4cf');
    const known = Object.keys(Store.d.f).filter(k => PICS[k]).slice(-1)[0] || (friends()[0] || {}).id; if (known) { const s = pic(known, L.r * 1.9, Store.d.f[known] ? 'full' : 'shade'); c.drawImage(s.c, -w / 2 + L.r * .15, -L.r * .95, s.w, s.h); } say(c, 'друзі', L.r * .55 - wide(nF + '', L.r * .8) * .5, 0, L.r * .82, 'ink'); say(c, nF, w / 2 - L.r * .95, 0, L.r * .82, 'ink'); c.restore();
    disc(c, 14 + L.r, 14 + L.r, L.r, Store.d.snd ? 'on' : 'off', { id: 'snd', dark: 1 });
  },
  down(p) { const b = this.book; if (b && Math.abs(p.x - b.x) < b.w / 2 + 6 && Math.abs(p.y - b.y) < b.h / 2 + 8) pressed = p.k = 'book'; }, move() {}, cancel() { pressed = ''; },
  up(p) {
    pressed = ''; if (p.k === 'book') { const b = this.book; if (Math.abs(p.x - b.x) < b.w / 2 + 20 && Math.abs(p.y - b.y) < b.h) { Snd.page(); go(Book); } return; } if (p.far) return; const L = this.L;
    if (Math.hypot(p.x - L.hx, p.y - L.hy) < L.hz * .42) return Hero.tickle(L.hx, L.hy);
    const q = L.chars.find(q => Math.abs(p.x - q.x) < q.w / 2 + 1 && Math.abs(p.y - L.ty) < L.title * .55); if (q) { this.lt[q.i] = T; Snd.kal(q.i * 2 % 11 + (q.i > 4 ? 2 : 0)); Fx.burst(q.x, L.ty, 5, { v: .5, g: 60 }); if (L.chars.every(q => this.lt[q.i])) { this.lt = []; Snd.win(); Fx.rain(70); Hero.cheer(3); found('melodiia'); } return; }
    if (this.st.touch(p.x, p.y)) return; if (p.y < H * .45 && this.st.moon) this.st.dot(p.x, p.y);
  },
};
/* a lantern with something written on it */
function face(c, s, x, y, z, tone, lit = 0, rot = 0) {
  s = String(s); put(c, paper(tone, 0, z), x, y, 1, rot); if (lit > 0) { c.save(); c.globalAlpha *= clamp(lit); put(c, paper(tone, 1, z), x, y, 1, rot); c.restore(); }
  if (s === SIGN.mix) { [...s].forEach((q, i) => say(c, q, x + (i % 2 ? 1 : -1) * z * .16, y + (i > 1 ? .19 : -.17) * z, z * .44, 'ink')); return; } const px = z * (s.length > 2 ? .41 : s.length > 1 ? .5 : .58); say(c, s, x, y - z * .01, px, 'ink', 1, rot);
}
/* lantern i on its pole */
function hung(c, st, i, s, tone, k = 1) { const p = st.place(i), z = 62 * p.s * k, r = Math.sin(T * 1.2 + i * 1.7) * .06; shine(c, p.x, p.y, z * (1.75 + .08 * Math.sin(T * 3.1 + i * 2)), .62 * k); face(c, s, p.x + r * 20 * p.s, p.y, z, tone, 1, r); }
function bulbs(c) { const n = Math.max(8, Math.round(W / 62)), y = x => 5 + Math.sin(x / W * Math.PI * 4) ** 2 * 15; c.strokeStyle = 'rgba(40,26,96,.8)'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 12) c.lineTo(x, y(x)); c.stroke(); for (let i = 0; i <= n; i++) { const x = (i + .5) / (n + 1) * W, k = .55 + .45 * Math.sin(T * 2.4 + i * 1.9), o = ['255,120,120', '255,214,94', '120,235,170', '120,190,255', '215,150,255'][i % 5]; shine(c, x, y(x) + 7, 17, k * .8, o); c.fillStyle = `rgb(${o})`; c.globalAlpha = .55 + .45 * k; c.beginPath(); c.ellipse(x, y(x) + 7, 4.2, 6, 0, 0, TAU); c.fill(); c.globalAlpha = 1; } }
const friends = (w) => Object.values(PICS).filter(p => p.id.startsWith('f_') && (!w || p.world === w));
/* a landscape she hasn't just seen */
function nextWorld(peek) { const ids = Object.keys(WORLDS), old = Store.d.w, a = ids.filter(i => !old.slice(-Math.min(3, ids.length - 1)).includes(i)), id = pick(a.length ? a : ids); if (!id) return null; if (!peek) { Store.d.w = [...old, id].slice(-3); Store.save(); } return WORLDS[id]; }
