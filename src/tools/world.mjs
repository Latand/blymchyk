// node tools/world.mjs ID OUT.png WIDTH LIT SEED [secret:q]
import { createCanvas, kit, list, save } from './kit.mjs'; import fs from 'fs';
const [, , id, out, w0, l0, s0, sec] = process.argv, w = +(w0 || 1460), h = 1000, lit = +(l0 || 0), K = kit(['world/' + id + '.js'], 'WORLDS,seeded,lantern,pole,darkness'), o = K.WORLDS[id], c = createCanvas(w, h), x = c.getContext('2d'); let n = 0;
for (const f of ['fill', 'stroke', 'fillRect']) { const g = x[f].bind(x); x[f] = (...a) => { n++; return g(...a); }; }
const t0 = performance.now(), r = o.paint(x, w, h, K.seeded(+(s0 || 1))); console.log('fills and strokes', n, 'ms', Math.round(performance.now() - t0), 'posts', r.posts.length);
r.posts.forEach((p, i) => { const q = r.posts[i + 1]; if (p[1] < 560 || p[1] > 745 || p[0] < w * .05 || p[0] > w * .95) console.log('WARN post out of place', i, p); for (let j = 0; j < i; j++) if (Math.hypot(p[0] - r.posts[j][0], p[1] - r.posts[j][1]) < 60) console.log('WARN posts too close', i, j); });
for (const s of r.secrets || []) for (const p of r.posts) if (Math.hypot(s.x - p[0] - 40 * p[2], s.y - p[1] + 90 * p[2]) < 80) console.log('WARN secret on a lantern', s.id);
if (r.moon) { x.fillStyle = '#fff3cf'; x.beginPath(); x.arc(r.moon[0], r.moon[1], r.moon[2], 0, 7); x.fill(); }
if (o.live) o.live(x, w, h, 3.3);
const d = createCanvas(Math.round(w / 8), 125), spots = r.posts.slice(0, lit).map(p => [p[0] + 40 * p[2], p[1] - 90 * p[2], 330 * p[2] + 60, 1]); K.darkness(d.getContext('2d'), d.width, d.height, w, h, o.night, spots, lit >= 8 ? 1 : 0);
x.globalCompositeOperation = 'multiply'; x.imageSmoothingEnabled = true; x.drawImage(d, 0, 0, w, h); x.globalCompositeOperation = 'source-over';
for (const s of r.secrets || []) { x.save(); x.translate(s.x, s.y); x.scale(s.k, s.k); if (sec && sec.split(':')[0] === s.id) s.act(x, +sec.split(':')[1]); else s.idle(x, 1.2); x.restore(); }
r.posts.forEach((p, i) => { x.save(); x.translate(p[0], p[1]); x.scale(p[2], p[2]); K.pole(x); if (i < lit) { x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(40, -100, 0, 40, -100, 130); g.addColorStop(0, 'rgba(255,200,90,.55)'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(-90, -230, 260, 260); x.restore(); x.translate(40, -100); x.scale(.6, .6); K.lantern(x, i, 1); } x.restore(); });
save(c, out);
