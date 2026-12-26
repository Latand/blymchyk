/* The book: friends, and little clues to the secrets until they are found. Newest friends first. Secrets keep their places. */
const ORDER = ['lis', 'more', 'zyma', 'hmary', 'pechera', 'dahy'];
/* names of the little scenes: two in every landscape */
const SCENES = { lis1: 'сова в дуплі', lis2: 'мишка вдома', more1: 'перлина', more2: 'восьминіжка', zyma1: 'сердечка', zyma2: 'зайчик у снігу', hmary1: 'хмаринка', hmary2: 'зірка у відрі', pechera1: 'кристали', pechera2: 'вагонетка', dahy1: 'сова у вікні', dahy2: 'сажотрус' };
const HUES = { lis: '96,170,140', more: '80,160,215', zyma: '150,170,235', hmary: '225,150,205', pechera: '165,115,225', dahy: '225,160,110' };
function secretCards() {
  const dg = Array.from({ length: 10 }, (_, i) => 'dg_' + i).filter(i => PICS[i]).map(i => ({ id: i, name: PICS[i].name, pic: i }));
  const sec = ORDER.filter(i => WORLDS[i]).flatMap(w => [1, 2].map(n => ({ id: w + n, name: SCENES[w + n], w })));
  return [...SECRETS.map(([id,name]) => ({id,name})), ...dg, ...sec];
}
const secretIds = secretCards().map(o=>o.id);
const Book = {
  btns: [], tab: 0, y: 0, v: 0, big: null,
  enter() {
    const spot=this.seek==='back' && this.big?.o.sec && this.big.o;
    const offset=spot && spot.y-this.L.top;
    this.y = this.v = 0; this.big = this.held = null; this.t0 = T; this.layout();
    if (this.complete && this.finale) {
      this.finale=false; this.seek=false; this.photo(); return;
    }
    if (spot && this.tab===1) {
      const card=this.sets[1].find(o=>o.id===spot.id);
      // Keep the picture under the same finger, until this page has no more clues.
      this.y=clamp(card.y0-clamp(offset,0,Math.max(0,H-this.L.top-card.h)),0,this.max);
      if (this.last.length && !this.last.some(o=>o.y0>=this.y-1 && this.L.top+o.y0+o.h-this.y<=H+1)) {
        this.firstMissing();
      }
    } else if (this.seek) this.firstMissing();
    this.seek=false;
  },
  photo() { Snd.win(); go(Parade); },
  firstMissing() {
    const a = this.sets[this.tab], o = a.find(o => !o.on);
    this.y = o ? clamp(o.y0, 0, this.max) : 0;
    this.v = 0; this.t0 = T;
  },
  resize() { this.layout(); this.y = clamp(this.y, 0, this.max); }, leave() {},
  layout() {
    const m = 14, r = clamp(Math.min(W, H) * .058, 21, 30), L = this.L = { r, m }, cols = L.cols = H < 460 || W >= 900 ? 6 : W >= 560 ? 4 : 3, g = L.g = clamp(W * .016, 9, 18), wd = Math.min(W - 2 * m, 1060); L.head = m * 2 + r * 2; L.top = L.head + g; L.cw = (wd - g * (cols - 1)) / cols; L.lab = clamp(L.cw * .125, 13, 21); L.ch = L.cw + L.lab * 1.7; L.x0 = (W - wd) / 2;
    const F = Object.keys(Store.d.f), late = a => (x,y) => a.indexOf(y.id)-a.indexOf(x.id);
    this.sets = [friends().sort((a, b) => ORDER.indexOf(a.world) - ORDER.indexOf(b.world)).map(p => ({ id: p.id, name: p.name, pic: p.id, w: p.world, on: !!Store.d.f[p.id] })).sort(late(F)), secretCards().map(o => ({ ...o, sec: 1, on: !!Store.d.s[o.id] }))];
    this.complete = this.sets.every(a=>a.every(o=>o.on));
    this.last = this.sets[this.tab].filter(o=>!o.on);
    for (const A of this.sets) { let y = 0; A.forEach((o, i) => { const c = i % cols; o.x = L.x0 + c * (L.cw + g); o.y0 = y; o.h = L.ch; if (c === cols - 1 || i === A.length - 1) y += L.ch + g; }); A.end = y; A.px = Math.min(L.lab, ...A.map(o => L.cw * .87 / wide(o.name, 1))); }
    this.max = Math.max(0, L.top + this.sets[this.tab].end - g + m - H); L.tw = Math.min(182, (W - 2 * m - 2 * r - 18) / 2); L.mid = Math.max(W / 2, m + 2 * r + L.tw + 15); this.btns = [{ id: 'x', x: m + r, y: m + r, r: r + 8, tap: () => { Snd.page(); go(Home); } }];
    if (this.complete) {
      L.mid=W/2; L.tw=Math.min(182,(W-2*(m+2*r+10)-8)/2);
      this.photoButton={ id:'photo',x:W-m-r,y:m+r,r,tap:()=>this.photo() };
      this.btns.push(this.photoButton);
    }
  },
  /* a little scene lives inside its landscape: that one is painted once, very small, to ask for it; one landscape in a frame at most */
  scene(o, clue = false) {
    const w = WORLDS[o.w]; if (!w) return null; if (!w._sc) { if (this.asked) return null; this.asked = 1; w._sc = {}; try { const c = newCanvas(2, 2).getContext('2d'); c.scale(.001, .001); const r = w.paint(c, 1460, 1000, seeded(7)), z = w.z; for (const s of r.secrets || []) if (s && s.id && s.act) w._sc[s.id] = { s, z }; } catch (e) { console.error(e); } }
    const q = w._sc[o.id]; if (!q) return null; if (!clue && !q.k) this.measure(w, q); return q;
  },
  /* how much room the scene needs, so that every one fills its circle equally */
  measure(w, q) {
    q.k = 1 / 115; q.x = q.y = 0; try { if (q.z !== undefined) w.z = q.z; const c = newCanvas(100, 100), x = c.getContext('2d', { willReadFrequently: true }); let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const t of q.s.fit ? [0, .45] : [.3, .45, .6]) { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 100, 100); x.setTransform(.2, 0, 0, .2, 50, 50); if (t) q.s.act(x, t); else q.s.still(x); const p = x.getImageData(0, 0, 100, 100).data; for (let i = 0; i < 1e4; i++) if (p[i * 4 + 3] > 90) { const X = i % 100, Y = i / 100 | 0; a = Math.min(a, X); b = Math.max(b, X); d = Math.min(d, Y); e = Math.max(e, Y); } }
      free(c); if (b > a + 3 && e > d + 3) { q.x = q.s.fit ? 0 : ((a + b + 1) / 2 - 50) * 5; q.y = ((d + e + 1) / 2 - 50) * 5; q.k = .8 / (Math.max(b - a, e - d) * 5) * 2; } } catch (e) { /* the common size */ }
  },
  /* a found secret in its circle, z wide; t: how far its scene has gone */
  icon(c, o, x, y, z, t = .45) {
    if (!o.sec) return put(c, pic(o.pic, z, o.on ? 'full' : 'shade'), x, y); const R = z * .47; if (!o.on) {
      c.save(); c.beginPath(); c.arc(x, y, z * .46, 0, TAU); c.clip(); c.globalAlpha *= .62;
      this.clue(c, o, x, y, z * .85); c.restore();
      this.mystery(c, x + z * .31, y + z * .33, z * .33); return;
    }
    const w = WORLDS[o.w]; c.save(); c.beginPath(); c.arc(x, y, R, 0, TAU); c.fillStyle = w ? mix(w.night || '#2b2a72', '#a9a0ff', .42) : '#5b51ae'; c.fill(); c.clip(); const p = z * .74;
    if (o.w) { const q = this.scene(o); if (q) { if (q.s.still) put(c, made(`st|${o.id}|${Math.round(z)}`, R * 2, R * 2, g => { g.translate(R, R); g.scale(R * q.k, R * q.k); g.translate(-q.x, -q.y); if (q.z !== undefined) w.z = q.z; g.lineJoin = g.lineCap = 'round'; q.s.still(g); }), x, y); c.translate(x, y); c.scale(R * q.k, R * q.k); c.translate(-q.x, -q.y); try { if (q.z !== undefined) w.z = q.z; q.s.act(c, t); } catch (e) { /* only a small picture */ } } }
    else if (o.pic) put(c, pic(o.pic, p, 'full'), x, y);
    else if (o.id === 'chainyk') put(c, pic('x_tea', z * .84, 'full'), x, y); else if (o.id === 'loskit') Hero.draw(c, x, y, z * .82, { bare: 1, dim: .7 });
    else if (o.id === 'misyats') { put(c, made('mi' + Math.round(z), z, z, g => { g.translate(z / 2, z / 2); g.fillStyle = '#ffe6a6'; g.beginPath(); g.arc(0, 0, z * .29, 0, TAU); g.fill(); g.strokeStyle = '#7a4a4a'; g.lineWidth = z * .025; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * z * .1, 0, z * .05, .3, Math.PI - .3); g.stroke(); } g.beginPath(); g.arc(0, z * .09, z * .045, .3, Math.PI - .3); g.stroke(); }), x, y + z * .07); cap(c, x - z * .03, y - z * .12, z * .38, -.15); }
    else if (o.id === 'suziria') { const P = [[-.3, .12], [-.14, -.16], [.05, .05], [.2, -.22], [.32, .16]]; c.strokeStyle = 'rgba(255,240,190,.7)'; c.lineWidth = Math.max(2, z * .014); c.beginPath(); P.forEach(q => c.lineTo(x + q[0] * z, y + q[1] * z)); c.stroke(); P.forEach(q => put(c, bit('star', '#fff1b8'), x + q[0] * z, y + q[1] * z, z / 120)); }
    else if (o.id === 'zirka') { const g = c.createLinearGradient(x + z * .16, y + z * .1, x - z * .36, y - z * .26); g.addColorStop(0, '#fff3c0'); g.addColorStop(1, 'rgba(255,243,192,0)'); c.strokeStyle = g; c.lineWidth = z * .07; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + z * .16, y + z * .1); c.lineTo(x - z * .36, y - z * .26); c.stroke(); put(c, bit('star', '#ffd75e'), x + z * .17, y + z * .11, z / 55); }
    else { c.translate(x,y); this.music(c,z,true); }
    c.restore();
  },
  // A melody stays recognizable even when the title cannot be read.
  music(c,z,lit=false) {
    c.save();
    for(let j=0;j<7;j++) {
      const x=(j-3)*z*.115, beat=lit ? Math.sin(4*T-j*.85) : 0;
      const y=z*(-.23+.009*(j-3)**2+.027*beat);
      put(c,bit('star',lit ? '#85ffcc' : '#ffe393'),x,y,z/170*(1+.1*beat));
    }
    c.translate(0,z*.025);
    if(lit) {
      shine(c,0,.05*z,z*.42,.42);
      c.rotate(Math.sin(3*T)*.13);
    }
    c.strokeStyle=c.fillStyle=lit ? '#ffdd69' : '#ffe393';
    c.lineWidth=z*.057; c.lineCap=c.lineJoin='round';
    c.beginPath(); c.moveTo(-z*.105,.2*z); c.lineTo(-z*.105,.018*z);
    c.lineTo(z*.16,-.03*z); c.lineTo(z*.16,z*.15); c.stroke();
    for(const [u,v] of [[-.16,.21],[.105,.16]]) {
      c.fillStyle=lit?'#ffdb73':'#ffe393';
      c.beginPath(); c.ellipse(u*z,v*z,z*.091,z*.073,-.38,0,TAU); c.fill();
      if(lit) {
        c.fillStyle='#fff6c6';
        c.beginPath(); c.ellipse((u-.018)*z,(v-.029)*z,z*.032,z*.012,-.38,0,TAU); c.fill();
      }
    }
    c.restore();
  },
  card(c, o, x, y) {
    const L = this.L, z = L.cw, q = z * .14; if (o.on) { panel(c, x, y, z, o.h, q, `rgba(${HUES[o.w] || '190,170,240'},.42)`); c.save(); c.strokeStyle = 'rgba(255,248,226,.5)'; c.lineWidth = 2; c.beginPath(); rrect(c, x + 1, y + 1, z - 2, o.h - 2, q - 1); c.stroke(); c.restore(); } else { panel(c, x, y, z, o.h, q, 'rgba(22,13,70,.4)'); panel(c, x, y, z, o.h, q, `rgba(${HUES[o.w] || '170,150,230'},.13)`); }
    if (!o.on && this.last.length<=3) {
      c.save(); c.strokeStyle='#ffdc7c'; c.lineWidth=2.5;
      c.globalAlpha=.72+.25*Math.sin(T*3);
      c.beginPath(); rrect(c,x+1,y+1,z-2,o.h-2,q); c.stroke(); c.restore();
    }
    const p = z * (o.on || o.sec ? .9 : .84); if (o.pic && !o.sec) { const key = `p|${o.pic}|${Math.round(p)}|${o.on ? 'full' : 'shade'}`; if (!Cache.has(key) && ++this.fresh > 2) return; } this.icon(c, o, x + z / 2, y + (o.on ? z * .5 : o.h / 2), p); if (!o.on && !o.sec) this.mystery(c,x+z*.82,y+o.h*.8,z*.25); if (o.on) say(c, o.name, x + z / 2, y + z + L.lab * .6, this.sets[this.tab].px, 'pale');
  },
  draw(c, dt) {
    const L = this.L, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2070'); g.addColorStop(1, '#5a3f9e'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!this.held) { this.y += this.v * dt; this.v *= Math.pow(.03, dt); if (this.y < 0) this.y += -this.y * Math.min(1, dt * 12); if (this.y > this.max) this.y += (this.max - this.y) * Math.min(1, dt * 12); }
    this.fresh = this.asked = 0; for (const o of this.sets[this.tab]) { o.y = L.top + o.y0 - this.y; if (o.y < H && o.y + o.h > 0) this.card(c, o, o.x, o.y); }
    const f = made(`head|${Math.round(L.head)}`, 8, L.head + 16, q => { const b = q.createLinearGradient(0, L.head, 0, L.head + 16); b.addColorStop(0, 'rgba(42,32,112,1)'); b.addColorStop(1, 'rgba(42,32,112,0)'); q.fillStyle = '#2a2070'; q.fillRect(0, 0, 12, L.head); q.fillStyle = b; q.fillRect(0, L.head, 12, 17); }); if (this.y > .5) { c.globalAlpha = clamp(this.y / 16); c.drawImage(f.c, 0, 0, W, f.h); c.globalAlpha = 1; }
    ['друзі', 'секрети'].forEach((title, i) => {
      const on = this.tab === i, items = this.sets[i], w = L.tw, x = L.mid + (i ? 3 : -3 - w), y = L.m + L.r, r = L.r;
      panel(c, x, L.m, w, 2 * r, r, on ? '#fff4cf' : 'rgba(255,255,255,.16)');
      const n = items.filter(o => o.on).length;
      const txt = (w > 157 ? title + ' ' : '') + n + '/' + items.length, z = Math.min(r * 1.7, w * .31);
      const px = Math.floor(Math.min(r * .8, (w - z - 14) / wide(txt, 1))), left = x + (w - z - 4 - wide(txt, px)) / 2;
      if (i && n === items.length) put(c, bit('star','#ffbb39'),left+z/2,y,z/21);
      else if (i) this.mystery(c, left + z / 2, y, z);
      else put(c, pic(PICS.f_kotyk ? 'f_kotyk' : (this.sets[0][0] || {}).pic, z, 'full'), left + z / 2, y);
      say(c, txt, left + z + 4 + wide(txt, px) / 2, y, px, on ? 'ink' : 'pale');
    });
    if (this.max > 0) {
      const rail = H-L.top-L.m, bar = Math.max(26,rail*rail/(rail+this.max));
      panel(c,W-9,L.top,5,rail,2.5,'rgba(20,10,64,.35)');
      panel(c,W-9,L.top+clamp(this.y/this.max)*(rail-bar),5,bar,2.5,'#ffdf89');
    }
    if (this.last.length && this.last.length<=3 && !this.big && !this.held && T-this.t0>3.5 && (T-this.t0)%6>3.5) {
      const o = this.last.find(o=>o.y>L.head-6 && o.y+o.h*.82<H);
      if(o) this.finger(c,o.x+L.cw*.54,o.y+o.h*.5,Math.min(200,L.cw*1.6),(T-this.t0)%1);
    }
    if (this.complete) {
      const q=this.photoButton;
      panel(c,q.x-q.r,q.y-q.r,q.r*2,q.r*2,q.r,'#ffda71');
      Parade.crown(c,q.x,q.y,q.r*1.58);
    }
    if (this.big) this.detail(c, this.big);
    disc(c, L.m + L.r, L.m + L.r, L.r, 'x', { id: 'x', dark: 1 });
  },
  mystery(c, x, y, z) {
    put(c, bit('star', '#ffbd46'), x, y, z / 21, -.16);
    say(c, '?', x, y, z * .62, 'ink');
  },
  // A fragment of the landscape before anything happens. The hidden animation never runs here.
  window(c, o, z) {
    const q = this.scene(o, true);
    if (!q) return;
    const w = WORLDS[o.w], s = q.s, key = 'peek|' + o.id + '|' + Math.round(z);
    if (!Cache.has(key) && this.asked) return;
    put(c, made(key, z, z, g => {
      this.asked = 1;
      const span = Math.min(2 * s.x, 2 * (1460 - s.x), 260 * s.k), k = z / span;
      g.beginPath(); g.arc(z / 2, z / 2, z / 2, 0, TAU); g.clip();
      g.translate(z / 2, z / 2); g.scale(k, k); g.translate(-s.x, -s.y);
      g.save(); w.paint(g, 1460, 1000, seeded(7)); g.restore();
      g.translate(s.x, s.y); g.scale(s.k, s.k); s.idle(g, 1.2);
    }), 0, 0);
  },
  // Finger tip, with one expanding ring for each tap.
  finger(c, x, y, z, u) {
    // The fingertip stays on the target. Point into the screen near an edge.
    c.save(); c.translate(x,y);
    c.scale((x+z*.3>W ? -1 : 1)*z/100,(y+z*.36>H ? -1 : 1)*z/100);
    c.globalAlpha = 1 - u; c.strokeStyle = '#fff4ae'; c.lineWidth = 1.8;
    c.beginPath(); c.arc(0, 0, 4 + u * 13, 0, TAU); c.stroke(); c.globalAlpha = 1;
    const lift = Math.sin(u * Math.PI) ** 2;
    c.translate(4 * lift, 7 * lift); c.rotate(-.46);
    c.beginPath(); c.moveTo(-2.6, 14); c.lineTo(-2.6, 2); c.bezierCurveTo(-2.6, -1.5, 2.6, -1.5, 2.6, 2);
    c.lineTo(2.6, 9); c.quadraticCurveTo(5, 7, 7, 10); c.quadraticCurveTo(10, 9, 11, 12);
    c.quadraticCurveTo(15, 12, 14, 18); c.lineTo(12, 25); c.lineTo(0, 25); c.lineTo(-8, 16);
    c.bezierCurveTo(-11, 12, -7, 10, -2.6, 14); c.closePath();
    c.fillStyle = '#fff3d6'; c.fill(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 1.45; c.stroke(); c.restore();
  },
  menuClue(c, id, z, t, i) {
    // Show the actual corner to touch, with the same mascot, title and lanterns.
    panel(c,-.46*z,-.5*z,.92*z,.93*z,.09*z,'#fff4cb');
    panel(c,-.445*z,-.485*z,.89*z,.9*z,.08*z,'#352779');
    const mx=.317*z, my=-.359*z;
    Stage.prototype.drawMoon.call({moon:{x:mx,y:my,r:z*.09},moonTap:-9,moonN:0},c);
    Hero.draw(c,0,-.14*z,z*.34,{bare:1});
    for(let j=0;j<6;j++) put(c,paper(j,+(j===0),32),(j%3-1)*z*.209,(.128+.173*(j>2))*z,z*.122/32);
    const letters=[...'Блимчик'], px=z*.103;
    let at=-wide('Блимчик',px)/2-z*.045, dx=mx;
    letters.forEach((ch,j)=>{
      const w=wide(ch,px), x=at+w/2;
      say(c,ch,x,my,px,'gold');
      if (id==='melodiia') {
        if (j===i) dx=x;
        put(c,bit('star',j<i?'#73ffd8':'#ffe393'),x,my-px*.52,z/535);
      }
      at+=w;
    });
    return id==='loskit' ? [0,-.14] : [dx/z,(my-(id==='melodiia' ? px*.52 : 0))/z];
  },
  clue(c, o, x, y, z, t = -1) {
    c.save(); c.translate(x, y);
    const demo = t >= 0, id = o.id, rep = ['loskit', 'misyats', 'suziria'].includes(id) ? 5 : id === 'melodiia' ? 7 : 1;
    const beat = Math.max(0, t - .3) * (rep === 1 ? 1 : 1.95) % (rep + .95), i = Math.min(rep - 1, Math.floor(beat));
    let dx = 0, dy = .06;
    if (demo && ['misyats','loskit','melodiia'].includes(id)) [dx,dy]=this.menuClue(c,id,z,t,i);
    else if (o.w) { this.window(c, o, z); dy = id === 'lis2' ? -.12 : -.015; }
    else if (o.pic) {
      say(c, id.slice(-1), demo ? -.25 * z : 0, 0, z * (demo ? .31 : .6), 'gold');
      if (demo) { say(c, '+1', z * .11, 0, z * .31, 'big'); dx = -.25; }
    } else if (id === 'loskit') Hero.draw(c, 0, 0, z * .94, {bare: 1});
    else if (id === 'misyats') Stage.prototype.drawMoon.call({ moon: { x: 0, y: 0, r: z * .34 }, moonTap: -9, moonN: 0 }, c);
    else if (id === 'chainyk') { dx = demo ? Math.sin(t * 2) * .17 : 0; put(c, pic('x_tea', z * .8, 'full'), z * dx, 0, 1, -.08); }
    else if (id === 'zirka') {
      dx = demo ? .42 * (beat - .5) : .1; dy = dx * .48;
      c.strokeStyle = '#ffe9a888'; c.lineCap = 'round'; c.lineWidth = z * .045; c.beginPath();
      c.moveTo((dx - .36) * z, (dy - .17) * z); c.lineTo(dx * z, dy * z); c.stroke();
      put(c, bit('star', '#ffdf75'), dx * z, dy * z, z / (demo ? 87 : 50), -.15);
    } else if (id === 'suziria') {
      const a = [[-.34, .02], [-.15, -.22], [0, .16], [.15, -.06], [.34, .08]];
      [dx, dy] = a[i];
      a.forEach(([u, v], j) => put(c, bit('star', '#ffedba'), z * u, z * v, z / (demo && j > i ? 380 : 155)));
    } else {
      this.music(c,z);
    }
    if (demo) {
      if (beat < rep) this.finger(c, dx * z, dy * z, z, beat % 1);
      if (rep === 5) for (let j = 0; j < rep; j++) put(c, bit('star', j <= i ? '#ffdb73' : '#65579e'), (j - 2) * z * .117, z * .48, z / 265);
    }
    c.restore();
  },
  hint(c, b) {
    const o = b.o, t = T - b.t, x = W / 2, z = Math.min(W * .8, H * (o.sec ? .46 : .56), 340);
    const labels = { loskit: 'Полоскочи Блимчика 5 разів', misyats: 'Торкнись місяця 5 разів', suziria: 'Торкнись неба 5 разів', zirka: 'Злови зірку в небі', chainyk: 'Злови чайник у грі', melodiia: 'Торкнись усіх літер' };
    const places = { lis: 'у лісі', more: 'в морі', zyma: 'у снігу', hmary: 'у хмарах', pechera: 'у печері', dahy: 'на дахах' };
    const title = !o.sec ? 'Засвіти 8 ліхтариків' : o.w ? 'Шукай ' + places[o.w] : labels[o.id] || 'Торкнись цифри в прикладі';
    const px = Math.min(33, H * .074, W * .88 / wide(title, 1));
    if (o.sec) {
      const y = H * .387;
      b.demo={x,y,z}; shine(c, x, y, z * .82, .23); this.clue(c, o, x, y, z, t);
      say(c, title, x, y + .58 * z + px*.72, px, 'big');
      const r = clamp(H * .077, 23, 42);
      b.play = { x, y: Math.min(H - r - 12, y + .58*z + 1.65*px + r + 12), r };
      shine(c,x,b.play.y,r*1.8,.45);
      disc(c,x,b.play.y,r,'next');
      return;
    }
    const r = clamp(H * .084, 24, 42), y = H / 2 - r * .72, a = z * .112, n = b.kept ? b.kept.n : 0;
    say(c, title, x, y - .37 * z, px, 'big');
    const lit = Math.min(8, n + Math.floor(t * 4.5 % (8 - n + 6)));
    for (let i = 0; i < 8; i++) {
      const xx = x + (i % 4 - 4) * a * 1.12, yy = y + (i < 4 ? -.73 : .73) * a;
      if (i < lit) shine(c, xx, yy, a * 1.2, .65); else c.globalAlpha = .38;
      put(c, paper(i % 5, +(i < lit), a), xx, yy); c.globalAlpha = 1;
    }
    // This is the same outline the player will see on the lantern trail.
    const xx=x+z*.31, size=z*.38;
    shine(c,xx,y,size*.9,lit===8 ? .84 : .36);
    put(c,pic(o.id,size,'shade'),xx,y,lit===8 ? 1.06 : 1);
    this.mystery(c,xx+size*.34,y+size*.33,size*.34);
    b.demo = { x, y, z };
    c.strokeStyle = '#fff4cf'; c.lineWidth = z * .019; c.lineJoin = c.lineCap = 'round'; c.beginPath();
    c.moveTo(x, y); c.lineTo(x + z * .08, y); c.moveTo(x + z * .04, y - z * .04); c.lineTo(x + z * .08, y); c.lineTo(x + z * .04, y + z * .04); c.stroke();
    const level=b.kept?.lvl || Store.d.lvl;
    const label=level[0]==='d' && level!=='dil' ? '0…'+level.slice(1) : SIGN[level];
    const bw=r*2.7;
    b.play = { x:x+bw*.38, y: y + z * .3 + r, r, left:x-bw*.86 };
    const aa=b.play;
    panel(c,aa.left,aa.y-.79*r,aa.x-aa.left,1.58*r,.79*r,'#ffd46f');
    say(c,label,x-bw*.39,aa.y,r*.54,'ink');
    shine(c,aa.x,aa.y,r*1.8,.42); disc(c,aa.x,aa.y,r,'next');

  },
  detail(c, b) {
    const o = b.o, t = back((T - b.t) * 2.6), zz = b.z = Math.min(W * .84, H * .7), px = clamp(H * .06, 24, 50), y = b.y = H * .44;
    c.fillStyle = 'rgba(20,12,66,.88)'; c.fillRect(0, 0, W, H);
    if (!o.on) return this.hint(c, b);
    shine(c, W / 2, y, zz * .8, .5);
    const q = (T - b.t - .4) / 2.8, w = Math.min(px, W * .9 / wide(o.name, 1));
    if (o.sec) { c.save(); c.translate(W / 2, y); c.scale(t, t); this.icon(c, o, 0, 0, zz * .92, q <= 0 ? 0 : q < 1 ? q : (T - b.t - 3.2) % 4.4 < 1.6 ? 0 : ((T - b.t - 4.8) % 4.4) / 2.8); c.restore(); }
    else {
      const j = Math.max(0, 1 - (T - b.hop) * 1.7);
      c.save(); c.translate(W / 2, y + Math.sin(T * 2) * 4 - Math.abs(Math.sin(j * 9)) * j * zz * .12);
      c.rotate(Math.sin(T * 1.4) * .02); c.scale(t, t); put(c, pic(o.pic, zz), 0, 0);
      c.scale(zz / 1000, zz / 1000); c.translate(-500, -500);
      drawEyes(c, PICS[o.pic], { blink: T % 3.7 < .15 || j > .4 ? 1 : 0, x: Math.sin(T * .7) * .5 }); c.restore();
    }
    say(c, o.name, W / 2, y + zz * .5 + px * .8, w, 'big', t);
  },
  show(o) { this.big = { o, t: T, hop: -9 };
    if (!o.on) { if (!o.sec) this.big.kept = Play.hold || Play.recall(); Snd.page(); return; }
    if (o.id === 'zirka') { Fx.rain(40, 'star'); Snd.magic(); } else if (o.id === 'melodiia') { Fx.rain(60); Snd.win(); } else if (o.id === 'loskit') { Hero.tickT = T + .3; Snd.giggle(); } else if (o.id === 'misyats') Snd.yawn(); else if (o.sec) Snd.magic(); else Snd.friend(); },
  key(k) { if (this.big) { this.big = null; Fx.a = []; Snd.page(); return true; } return false; },
  down(p) { this.held = p; p.stop = Math.abs(this.v) > 60; this.v = 0; this.py = p.y; this.vt = T; }, cancel() { this.held = null; }, wheel(d) { if (this.big) return; this.y = clamp(this.y + d, 0, this.max); },
  move(p) { if (this.held !== p || this.big) return; const d = this.py - p.y; this.py = p.y; this.y += d * (this.y < 0 || this.y > this.max ? .4 : 1); const k = Math.max(.008, T - this.vt); this.vt = T; this.v = this.v * .6 + d / k * .4; },
  up(p) {
    this.held = null; if (T - this.vt > .1) this.v = 0; if (p.far || p.stop) return; const L = this.L;
    if (this.big) {
      const b = this.big, a = b.play;
      if (Math.hypot(p.x - L.m - L.r, p.y - L.m - L.r) < L.r + 8) return this.key('back');
      const d = b.demo;
      if ((a && (Math.hypot(p.x-a.x,p.y-a.y)<a.r+10 ||
          (p.x>=a.left && p.x<a.x && Math.abs(p.y-a.y)<a.r))) ||
          (d && Math.abs(p.x-d.x)<d.z*.6 && Math.abs(p.y-d.y)<d.z*.6)) {
        const o = b.o;
        if (!o.sec) {
          Play.lvl = b.kept?.lvl || Store.d.lvl;
          Play.request = o.id;
          Snd.good(0); go(Play);
        } else {
          Snd.page();
          if (o.w || o.pic || o.id === 'chainyk') {
            Hunt.target = o; go(Hunt);
          } else {
            Home.follow = o.id; go(Home);
          }
        }
        return;
      }
      if (b.o.on && !b.o.sec && Math.hypot(p.x - W / 2, p.y - b.y) < b.z * .49) {
        b.hop = T; Snd.giggle(.85); Fx.burst(p.x, p.y, 8, { k: 'heart', col: '#ff9ac0' }); return;
      }
      this.key('back'); return;
    }
    if (p.y < L.head) { const i = p.x > L.mid ? 1 : 0; if (Math.abs(p.x - L.mid) < L.tw + 8 ) {
      const same = i === this.tab, before = this.y;
      this.tab = i; this.layout(); this.firstMissing();
      if (same && Math.abs(before-this.y)<2) this.y=0;
      Snd.page(); } return; }
    const o = this.sets[this.tab].find(o => p.x > o.x && p.x < o.x + L.cw && p.y > o.y && p.y < o.y + o.h); if (!o) return; this.show(o);
  },
};
