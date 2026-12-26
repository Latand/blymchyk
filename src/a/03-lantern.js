/* Paper lanterns, their poles, the light they give. All in units of the thing itself, origin given by the caller. */
const WORLDS = {}, WORLD = o => { WORLDS[o.id] = o; };
const TAU = Math.PI * 2;
/* a rounded rectangle added to the path; older Safari has no roundRect */
const rrect = (c, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/* the paper body: wide shoulders, narrower mouth. Box about 100 wide, 120 high, centre 0,0 */
function lanternPath(c) { c.beginPath(); c.moveTo(-26, 57); c.bezierCurveTo(-42, 40, -51, 14, -50, -12); c.bezierCurveTo(-49, -42, -30, -58, 0, -58); c.bezierCurveTo(30, -58, 49, -42, 50, -12); c.bezierCurveTo(51, 14, 42, 40, 26, 57); c.closePath(); }
const PAPER = [['#fff6d8', '#ffd98e', '#ff9d4a'], ['#ffeaf0', '#ffb3c9', '#f56f9c'], ['#e9fff2', '#a4ecc6', '#3fbf95'], ['#e8f4ff', '#a9d6ff', '#5b9cf0'], ['#f3ecff', '#cdb6ff', '#9270ea'], ['#fff0e8', '#ffb8a0', '#ee6148']];
/* lit 0..1; tone 0..5 */
function lantern(c, tone = 0, lit = 0) {
  const p = PAPER[tone % PAPER.length]; c.save(); c.lineJoin = c.lineCap = 'round';
  const g = c.createLinearGradient(0, -58, 0, 57); g.addColorStop(0, p[1]); g.addColorStop(.45, p[0]); g.addColorStop(1, p[2]); lanternPath(c); c.fillStyle = g; c.fill();
  c.save(); lanternPath(c); c.clip();
  if (lit) { const q = c.createRadialGradient(0, 34, 4, 0, 8, 78); q.addColorStop(0, 'rgba(255,255,236,.98)'); q.addColorStop(.4, 'rgba(255,232,140,.8)'); q.addColorStop(1, 'rgba(255,150,50,.15)'); c.globalAlpha = lit; c.fillStyle = q; c.fillRect(-60, -60, 120, 120); c.globalAlpha = 1; }
  c.strokeStyle = p[2]; c.globalAlpha = .3; c.lineWidth = 2.4; for (const k of [-.62, -.2, .2, .62]) { c.beginPath(); c.moveTo(k * 24, -58); c.bezierCurveTo(k * 92, -36, k * 88, 20, k * 46, 58); c.stroke(); }
  c.globalAlpha = .5; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-29, -27, 8, 17, .5, 0, TAU); c.fill(); c.restore();
  c.strokeStyle = mix(p[2], '#5a1030', .42); c.lineWidth = 4.5; lanternPath(c); c.stroke();
  c.fillStyle = mix(p[2], '#5a1030', .5); c.beginPath(); rrect(c, -28, 52, 56, 10, 5); c.fill(); c.restore();
}
/* a shepherd's crook; foot at 0,0, hook at 40,-138 */
function pole(c) {
  c.save(); c.lineCap = 'round'; const go = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -118); c.bezierCurveTo(0, -158, 40, -162, 40, -136); };
  c.fillStyle = 'rgba(20,10,50,.25)'; c.beginPath(); c.ellipse(4, 1, 18, 5, 0, 0, TAU); c.fill();
  c.strokeStyle = '#3a2350'; c.lineWidth = 10; go(); c.stroke(); c.strokeStyle = '#8a5a6e'; c.lineWidth = 5; go(); c.stroke(); c.strokeStyle = 'rgba(255,220,190,.5)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-1.5, -6); c.lineTo(-1.5, -116); c.stroke(); c.restore();
}
/* darkness as a small picture: `night` everywhere, white where lanterns burn. The engine multiplies the landscape by it. spots: [x,y,r,strength] in the units of w x h */
function darkness(c, cw, ch, w, h, night, spots, all = 0) {
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; const g = c.createLinearGradient(0, 0, 0, ch), n2 = mix(night, '#ffffff', .16); g.addColorStop(0, n2); g.addColorStop(.45, night); g.addColorStop(1, mix(night, '#0a0630', .25)); c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  c.globalCompositeOperation = 'lighter'; const kx = cw / w, ky = ch / h;
  for (const [x, y, r, a] of spots) { const q = c.createRadialGradient(x * kx, y * ky, 0, x * kx, y * ky, r * ky); q.addColorStop(0, `rgba(255,236,200,${.95 * a})`); q.addColorStop(.35, `rgba(235,190,150,${.62 * a})`); q.addColorStop(1, 'rgba(120,80,120,0)'); c.fillStyle = q; c.fillRect(0, 0, cw, ch); }
  if (all) { c.fillStyle = `rgba(255,244,226,${all * .92})`; c.fillRect(0, 0, cw, ch); }
  c.globalCompositeOperation = 'source-over';
}
