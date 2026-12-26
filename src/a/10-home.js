/* The first screen: Блимчик, six lanterns to choose from, the friends. */
const SIGN = { d10: '+ −', d20: '+ −', d100: '+ −', mul: '2·3', dil: '6:2', mix: '+−·:' };
const Home = {
  btns: [], enter() {
    if (Play.st) { if (this.st) this.st.free(); const s = this.st = Play.st; Play.st = null; s.act = null; if (s.all || s.light.filter(a => a > 0).length < 2) s.light = []; s.all = 0; for (const i of [1, 4, 6]) s.light[i] = Math.max(s.light[i] || 0, .85); for (let i = 0; i < 8; i++) s.light[i] = s.light[i] || 0; s.dirty = 1; }   // the landscape she comes from stays
    if (this.follow && ['misyats','suziria','zirka'].includes(this.follow) && !this.st?.moon && WORLDS.lis) {
      this.st?.free(); this.st = new Stage(WORLDS.lis, Math.floor(Math.random()*2e9));
      for (const i of [1,4,6]) this.st.light[i] = .85;
    }
    if (!this.st) { this.st = new Stage(nextWorld(1), Math.floor(Math.random() * 2e9)); for (const i of [1, 4, 6]) this.st.light[i] = .85; } else { if (this.st.made !== `${W} ${H} ${DPR}`) this.st.size(); Air.set(this.st.o.air); } this.t0 = T; this.lt = []; this.layout(); },
  resize() { this.st.size(); Air.set(this.st.o.air); this.layout(); },
  leave() { this.follow = null; },
  showClue(c) {
    const id=this.follow, L=this.L, m=this.st.moon, age=T-this.t0;
    if (!id || Store.d.s[id] || age>15) return;
    const z=clamp(Math.min(W,H)*.54,125,210);
    if (id==='melodiia') {
      for (const q of L.chars) put(c,bit('star', this.lt[q.i] ? '#66f5c1' : '#ffe497'),q.x,L.ty-L.title*.5,L.title/110);
      const q=L.chars.find(q=>!this.lt[q.i]);
      if(q) Book.finger(c,q.x,L.ty,z,age%1);
    } else if (id==='misyats'||id==='loskit') {
      const moon=id==='misyats';
      if (moon && !m) return;
      const x=moon?m.x:L.hx,y=moon?m.y:L.hy;
      const n=moon?this.st.moonN:T-Hero.tickT<2 ? Hero.tick%5 : 0;
      for(let j=0;j<5;j++) put(c,bit('star',j<n?'#ffe575':'#8472bf'),x+(j-2)*(moon?12:18),y+(moon?m.r+11:L.hz*.48),moon ? .68 : .85);
      Book.finger(c,x,y,z*.73,age%1);
    } else if (id==='suziria') {
      const i=this.st.own.length%5;
      Book.finger(c,W*(.08+.035*i),L.hy+(.04-(i%2)*.09)*H,z*.75,age%1);
    } else if (id==='zirka' && this.st.star?.px) Book.finger(c,this.st.star.px,this.st.star.py,z*.7,age%1);
  },
  layout() {
    const up = W / H < .85, low = H < 460, L = this.L = {}, n = Sums.LEVELS.length, m = 14;
    L.r = clamp(Math.min(W, H) * .058, 21, 32);
    if (up) { L.title = clamp(W * .125, 40, 96); L.ty = Math.max(H * .1, L.title * .8); L.hz = Math.min(W * .42, H * .25); L.hx = W / 2; L.hy = L.ty + L.title * .5 + L.hz * .5; L.cols = 3; }
    else if (low) { L.title = clamp(H * .19, 44, 80); L.ty = H * .2; L.hz = H * .3; L.hx = W / 2 - wide('Блимчик', L.title) / 2 - L.hz * .5; L.hy = L.ty + 6; L.cols = 6; }
    else { L.title = clamp(H * .135, 60, 130); L.ty = H * .125; L.hz = H * .3; L.hx = W / 2; L.hy = L.ty + L.title * .45 + L.hz * .5; L.cols = 6; }
    const rows = Math.ceil(n / L.cols), top = low ? H * .4 : L.hy + L.hz * .5 + H * .015, bot = H - Math.max(m, H * .025) - L.r * 2.1, gap = low ? 4 : clamp(H * .028, 12, 30), rh = Math.min((bot - top) / rows, up ? 250 : 260), cw = Math.min((W - 2 * m) / L.cols, up ? 210 : 180), z = Math.min(cw * .8, (rh - gap - 8 - 1.55 * clamp(rh * .13, 14, 23)) / 1.3), lab = clamp(z * .19, 14, 23), hc = 1.3 * z + 8 + 1.55 * lab, all = hc * rows + gap * (rows - 1); L.cw = cw; L.z = z; L.lab = lab; L.ly = .67 * z + 8 + .775 * lab; const y0 = top + (bot - top - gap - all) / 2;
    this.btns = []; this.lv = Sums.LEVELS.map((l, i) => { const c = i % L.cols, r = Math.floor(i / L.cols), x = W / 2 + (c - (L.cols - 1) / 2) * cw, y = y0 + r * (hc + gap) + .63 * z; const o = { l, x, y, i, part: (() => { try { return clamp(Sums.part(Store.d.m, l.id) || 0); } catch (e) { return 0; } })() }; this.btns.push({ id: 'lv' + i, x, y: y + lab * .6, r: Math.min(cw * .5, (hc + gap) * .5), tap: () => { Snd.good(i); Store.d.lvl = l.id; Store.save(); Play.lvl = l.id; go(Play); } }); return o; });
    L.by = H - Math.max(m, H * .025) - L.r; this.noteR = L.r; L.px = L.r * .82; this.btns.push({ id: 'snd', x: m + L.r, y: m + L.r, r: L.r + 6, tap: () => { Store.d.snd = Store.d.snd ? 0 : 1; Store.save(); if (Store.d.snd) { Snd.on(); Snd.tap(); } else Snd.close(); } });
    L.chars = []; const w = wide('Блимчик', L.title), tx = low ? W / 2 + L.hz * .12 : W / 2; let x = tx - w / 2; if (low) L.hx = x - L.hz * .55; for (const [i, ch] of [...'Блимчик'].entries()) { const cw = wide(ch, L.title); L.chars.push({ ch, i, x: x + cw / 2, w: cw }); x += cw; }
  },
  /* a found secret is told where the book is: that is where it went */
  noteY() { return this.L.by; },
  draw(c, dt) {
    const L = this.L, st = this.st, a = back((T - this.t0) * 2.2); st.draw(c, dt); Air.draw(c, dt);
    if (feast()) bulbs(c, 14 + 2 * L.r + 16, st.moon ? st.moon.x - st.moon.r - 16 : W - 14); if (T - this.t0 > 1.2) { Ahead.start(); Ahead.step(); }
    L.chars.forEach(q => { const on = this.lt[q.i], j = on ? Math.max(0, 1 - (T - on) * 2.4) : 0; if (on) shine(c, q.x, L.ty, L.title * .7, .55); say(c, q.ch, q.x, L.ty - Math.sin(j * Math.PI) * L.title * .28 + Math.sin(T * 1.7 + q.i * .7) * 2, L.title, 'gold', .96 + .04 * a); });
    Hero.draw(c, L.hx, L.hy, L.hz * a, { look: lastTouch() });
    for (const o of this.lv) { const cur = o.l.id === Store.d.lvl, z = L.z * (cur ? 1.06 + .025 * Math.sin(T * 3.4) : .96) * (pressed === 'lv' + o.i ? .92 : 1), y = o.y + Math.sin(T * 1.5) * z * .01, on = .84 + .16 * back((T - this.t0 - .025 * o.i) * 3.2); if (on <= 0) continue; if (cur) shine(c, o.x, y, z * 1.05, .75 + .15 * Math.sin(T * 3.4)); face(c, SIGN[o.l.id] || o.l.name, o.x, y, z * on, o.i, cur ? 1 : o.part * .8); if (o.part >= .999) put(c, bit('star', '#ffd75e'), o.x + z * .4, y - z * .5, z / 70, Math.sin(T * 2) * .2); 
      const label = o.i < 3 ? '0…' + o.l.id.slice(1) : o.i === 4 ? 'ділення' : o.l.name;
      const mark = o.i < 3 ? 0 : Math.min(L.cw*.2,L.lab*1.5);
      const lw = Math.min(L.cw-4,wide(label,L.lab)+1.3*L.lab+mark);
      c.save(); c.translate(o.x,o.y+L.ly); c.scale(on,on);
      panel(c,-lw/2,-.775*L.lab,lw,1.55*L.lab,.775*L.lab,'rgba(28,20,84,.74)');
      if (mark) {
        const x=-lw/2+mark*.58+3;
        if(o.i===5) put(c,bit('star','#ffd75e'),x,0,mark/26);
        else {
          const unit=mark*.28;
          for(let j=0;j<6;j++) {
            const row=j>2;
            c.fillStyle=row && o.i===4?'#ff9dc4':'#ffda68';
            c.beginPath(); c.arc(x+(j%3-1)*unit,(row?1:-1)*unit*.61,unit*.423,0,TAU); c.fill();
          }
        }
      }
      say(c,label,mark*.5,0,Math.min(L.lab,(lw-mark-10)*100/wide(label,100)),'pale');
      c.restore();
    }
    const nF = Object.keys(Store.d.f).filter(k => PICS[k]).length, count = nF + '/' + friends().length, secrets = Object.keys(Store.d.s).filter(k=>Store.d.s[k]).length, px = L.px, r = L.r, ww = W<355 ? 0 : wide('друзі', px), nw = Math.max(px * 1.5, wide(count, px * .92) + px * .9), w = 4 * r + (ww ? ww+20 : 5) + nw + r * 3.55; this.book = { x: W / 2, y: L.by, w, h: r * 2 }; c.save(); c.translate(W / 2, L.by); const k = pressed === 'book' ? .95 : 1; c.scale(k, k); panel(c, -w / 2, -r + 3, w, r * 2, r, 'rgba(20,12,66,.5)'); panel(c, -w / 2, -r, w, r * 2, r, '#fff4cf');
    bookIcon(c, -w / 2 + r, -1, r * .93);
    const known = Object.keys(Store.d.f).filter(k => PICS[k]).slice(-1)[0] || (friends()[0] || {}).id; if (known) { const s = pic(known, r * 1.8, Store.d.f[known] ? 'full' : 'shade'); c.drawImage(s.c, -w / 2 + r * 2.1, -r * .9, s.w, s.h); } let x = -w / 2 + 4 * r + 5; if (ww) { say(c, 'друзі', x + 5 + ww / 2, 0, px, 'ink'); x += ww + 15; } panel(c, x, -px * .75, nw, px * 1.5, px * .75, INK); say(c, count, x + nw / 2, 0, px * .92, 'pale');
    this.secretX = W/2 + x + nw + 3;
    Book.mystery(c,x+nw+r,0,1.47*r);
    say(c,secrets,x+nw+2.39*r,0,px,'ink');
    c.restore();
    this.showClue(c);
    disc(c, 14 + L.r, 14 + L.r, L.r, Store.d.snd ? 'on' : 'off', { id: 'snd', dark: 1 });
  },
  key(k) { const i = k === 'ok' ? Sums.LEVELS.findIndex(l => l.id === Store.d.lvl) : k - 1, b = this.btns.find(b => b.id === 'lv' + i); if (b) b.tap(); },
  down(p) { const b = this.book; if (b && Math.abs(p.x - b.x) < b.w / 2 + 6 && Math.abs(p.y - b.y) < b.h / 2 + 8) pressed = p.k = 'book'; }, move() {}, cancel() { pressed = ''; },
  up(p) {
    pressed = ''; if (p.k === 'book') { const b = this.book; if (Math.abs(p.x - b.x) < b.w / 2 + 20 && Math.abs(p.y - b.y) < b.h) { Snd.page(); Book.tab = p.x>=this.secretX ? 1 : 0; go(Book); } return; } if (p.far) return; const L = this.L;
    // A finger on the caption or lantern base is choosing that level, too.
    const level = this.lv.find(o => Math.abs(p.x-o.x) < L.cw*.49 && p.y >= o.y-L.z*.64 && p.y <= o.y+L.ly+L.lab*.85);
    if (level) return this.btns[level.i].tap();
    if (Math.hypot(p.x - L.hx, p.y - L.hy) < L.hz * .42) return Hero.tickle(L.hx, L.hy);
    const q = L.chars.find(q => Math.abs(p.x - q.x) < q.w / 2 + 1 && Math.abs(p.y - L.ty) < L.title * .55); if (q) { this.lt[q.i] = T; Snd.kal(q.i * 2 % 11 + (q.i > 4 ? 2 : 0)); Fx.burst(q.x, L.ty, 5, { v: .5, g: 60 }); if (L.chars.every(q => this.lt[q.i])) { this.lt = []; Snd.win(); Fx.rain(70); Hero.cheer(3); found('melodiia'); } return; }
    if (this.st.touch(p.x, p.y)) return; if (p.y < H * .45 && this.st.moon) this.st.dot(p.x, p.y);
  },
};
/* a lantern with something written on it */
function face(c, s, x, y, z, tone, lit = 0, rot = 0) {
  if (!(z > .5)) return; s = String(s); const b = qz(z), k = z / b; put(c, paper(tone, 0, b), x, y, k, rot); if (lit > 0) { c.save(); c.globalAlpha *= clamp(lit); put(c, paper(tone, 1, b), x, y, k, rot); c.restore(); }
  if (s === '+ −' || s === SIGN.dil) {
    say(c,s,x,y-z*.113,b*(s===SIGN.dil ? .4 : .47),'ink',k);
    say(c,s===SIGN.dil?'3·2':'< = >',x,y+z*.22,b*(s===SIGN.dil ? .245 : .19),'ink',k);
    return;
  }
  if (s === SIGN.mix) return put(c, made('mix|' + b, b * .8, b * .8, g => {                                                       // four signs on one even grid
    g.translate(b * .4, b * .4); g.scale(b / 100, b / 100); g.strokeStyle = g.fillStyle = INK; g.lineWidth = 7.6; g.lineCap = 'round'; const p = 17.5, l = (...a) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[2], a[3]); g.stroke(); }, d = (a, q, r) => { g.beginPath(); g.arc(a, q, r, 0, TAU); g.fill(); };
    l(-p - 9.5, -p, -p + 9.5, -p); l(-p, -p - 9.5, -p, -p + 9.5); l(p - 9.5, -p, p + 9.5, -p); d(-p, p, 6.3); d(p, p - 9, 6.3); d(p, p + 9, 6.3);
  }), x, y - z * .01, k, rot);
  const px = Math.min(b * (s.length > 2 ? .41 : s.length > 1 ? .5 : .58), b * 83 / Math.max(1, wide(s, 100))); say(c, s, x, y - z * .01, px, 'ink', k, rot);
}
/* lantern i on its pole */
function hung(c, st, i, s, tone, k = 1) { const p = st.place(i), z = 62 * p.s * k, r = Math.sin(T * 1.2 + i * 1.7) * .06; shine(c, p.x, p.y, z * (1.75 + .08 * Math.sin(T * 3.1 + i * 2)), .62 * k); face(c, s, p.x + r * 20 * p.s, p.y, z, tone, 1, r); }
function bulbs(c, a, b) { const n = Math.max(4, Math.round((b - a) / (W < 500 ? 46 : 62))), y = x => 5 + Math.sin((x - a) / (b - a) * Math.PI * (W < 500 ? 2 : 4)) ** 2 * (H < 460 ? 7 : 15); c.strokeStyle = 'rgba(40,26,96,.8)'; c.lineWidth = 2; c.beginPath(); for (let x = a; x <= b; x += 8) c.lineTo(x, y(x)); c.stroke(); for (let i = 0; i < n; i++) { const x = lerp(a, b, (i + .5) / n), k = .55 + .45 * Math.sin(T * 2.4 + i * 1.9), o = ['255,120,120', '255,214,94', '120,235,170', '120,190,255', '215,150,255'][i % 5]; shine(c, x, y(x) + 7, 17, k * .8, o); c.fillStyle = `rgb(${o})`; c.globalAlpha = .55 + .45 * k; c.beginPath(); c.ellipse(x, y(x) + 7, 4.2, 6, 0, 0, TAU); c.fill(); c.globalAlpha = 1; } }
const friends = (w) => Object.values(PICS).filter(p => p.id.startsWith('f_') && (!w || p.world === w));
/* a landscape she hasn't just seen; not: one more to leave out */
function nextWorld(peek, not) { const ids = Object.keys(WORLDS), old = Store.d.w, a = ids.filter(i => i !== not && !old.slice(-Math.min(3, ids.length - 1)).includes(i)), b = ids.filter(i => i !== not), id = pick(a.length ? a : b.length ? b : ids); if (!id) return null; if (!peek) seenWorld(id); return WORLDS[id]; }
function seenWorld(id) { Store.d.w = [...Store.d.w, id].slice(-3); Store.save(); }
