/* One canvas, one screen at a time, fingers. */
let W = 1, H = 1, DPR = 1, T = 0, scr = null, pressed = '', main, ctx, still = null, stillT = -9, prevT = 0, seen = 0, bad = 0;
const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, ptrs = new Map();
let lastP = null; const lastTouch = () => (lastP && T - lastP[2] < 2.5 ? lastP : null);
function go(s) {
  free(still); still = null; if (scr) try { const s0 = newCanvas(main.width, main.height); s0.getContext('2d').drawImage(main, 0, 0); still = s0; } catch (e) { /* no fade */ }
  try { if (scr) scr.leave(); } catch (e) { console.error(e); } scr = s; Fx.a = []; pressed = ''; for (const p of ptrs.values()) p.dead = 1; s.enter(); stillT = T;
}
/* a slow device gets a coarser picture instead of a slow game: 2, 1.5, 1.15 points of the screen */
const Pace = { cap: 2, n: 0, s: 0, see(d) { if (document.hidden || d > 400 || T - stillT < 1.5) return; this.n++; this.s += d; if (this.n >= 100) { if (this.s / this.n > 25 && DPR > 1.2) { this.cap = DPR > 1.5 ? 1.5 : 1.15; fit(); } this.n = this.s = 0; } } };
function fit() {
  const w = Math.max(280, self.innerWidth || 0), h = Math.max(240, self.innerHeight || 0), d = Math.min(Pace.cap, self.devicePixelRatio || 1); if (w === W && h === H && d === DPR) return; W = w; H = h; DPR = d; main.width = Math.round(W * DPR); main.height = Math.round(H * DPR); main.style.width = W + 'px'; main.style.height = H + 'px'; for (const v of Cache.values()) free(v.c); Cache.clear(); Fx.a = []; free(still); still = null; if (scr) scr.resize();
}
function loop(ms) {
  self.requestAnimationFrame(loop); if (ms - seen > 400) { seen = ms; if (self.innerWidth !== W || self.innerHeight !== H) { if (loop.w === self.innerWidth && loop.h === self.innerHeight) fit(); loop.w = self.innerWidth; loop.h = self.innerHeight; } }                    // a frame that changes size without saying so
  const d = ms - prevT; prevT = ms; const dt = clamp(d / 1000, 0, .05); T += dt; Pace.see(d);
  try {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; scr.draw(ctx, dt); Fx.draw(ctx, dt); drawNote(ctx);
    if (still) { const a = 1 - (T - stillT) / .3; if (a <= 0) { free(still); still = null; } else { ctx.globalAlpha = a; ctx.drawImage(still, 0, 0, W, H); ctx.globalAlpha = 1; } }
    bad = 0; if (!self.blOn) { self.blOn = 1; const m = document.getElementById('msg'); if (m && m.remove) m.remove(); }
  } catch (e) { console.error(e); if (++bad === 8 && self.blFail) { const m = document.createElement('div'); m.id = 'msg'; if (document.body && !document.getElementById('msg')) document.body.appendChild(m); self.blFail(e); } main.width = main.width; if (bad < 8 && scr !== Home) try { go(Home); } catch (z) { scr = Home; } }
}
const pos = e => { const r = main.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
function down(e) {
  if (e.button) return; e.preventDefault(); Snd.on(); const q = pos(e), p = { id: e.pointerId, x: q.x, y: q.y, x0: q.x, y0: q.y, t: T, type: e.pointerType }; lastP = [q.x, q.y, T]; try { main.setPointerCapture(e.pointerId); } catch (z) { /* fine without */ } if (ptrs.size) p.dead = 1; ptrs.set(e.pointerId, p); if (p.dead) return;
  const b = !(scr === Book && scr.big) && scr.btns.filter(b => Math.hypot(b.x - q.x, b.y - q.y) < b.r).sort((a, b) => Math.hypot(a.x - q.x, a.y - q.y) - Math.hypot(b.x - q.x, b.y - q.y))[0]; if (b) { p.btn = b; pressed = b.id; return; } scr.down(p);
}
function move(e) { const p = ptrs.get(e.pointerId); if (!p) return; e.preventDefault(); const q = pos(e); p.x = q.x; p.y = q.y; lastP = [q.x, q.y, T]; if (Math.hypot(q.x - p.x0, q.y - p.y0) > 14) p.far = 1; if (p.dead) return; if (p.btn) { pressed = Math.hypot(p.btn.x - q.x, p.btn.y - q.y) < p.btn.r * 1.5 ? p.btn.id : ''; return; } scr.move(p); }
function up(e) { const p = ptrs.get(e.pointerId); if (!p) return; e.preventDefault(); Snd.on(); ptrs.delete(e.pointerId); if (p.dead) return; if (p.btn) { pressed = ''; const q = pos(e); if (Math.hypot(p.btn.x - q.x, p.btn.y - q.y) < p.btn.r * 1.5) p.btn.tap(); return; } const q = pos(e); p.x = q.x; p.y = q.y; scr.up(p); }
function lost(e) { const p = ptrs.get(e.pointerId); if (!p) return; ptrs.delete(e.pointerId); pressed = ''; if (!p.dead && !p.btn) scr.cancel(p); }
/* iOS sometimes never says that a finger is gone: the list of real touches tells */
function prune(e) { if (!e.touches) return; const a = [...ptrs.values()].filter(p => p.type !== 'mouse'); a.slice(0, Math.max(0, a.length - e.touches.length)).forEach(p => lost({ pointerId: p.id })); }
function start() {
  main = document.getElementById('game'); ctx = main.getContext('2d'); Store.load(); Play.lvl = Store.d.lvl; fit(); go(Home);
  main.addEventListener('pointerdown', down); main.addEventListener('pointermove', move); main.addEventListener('pointerup', up); main.addEventListener('pointercancel', lost); main.addEventListener('lostpointercapture', lost);
  main.addEventListener('wheel', e => { e.preventDefault(); if (scr.wheel) scr.wheel(e.deltaY); }, { passive: false });
  for (const n of ['touchstart', 'touchmove', 'touchend', 'touchcancel', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); if (n === 'touchend') Snd.on(); if (n === 'touchstart' || n === 'touchmove') prune(e); }, { passive: false });
  let f1, f2; self.addEventListener('resize', () => { clearTimeout(f1); clearTimeout(f2); f1 = setTimeout(fit, 120); f2 = setTimeout(fit, 600); }); main.addEventListener('contextrestored', () => { for (const v of Cache.values()) free(v.c); Cache.clear(); Fx.a = []; scr.resize(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { for (const id of [...ptrs.keys()]) lost({ pointerId: id }); Store.save(); Snd.close(); } else Snd.on(); }); self.addEventListener('pagehide', () => Store.save()); self.requestAnimationFrame(loop);
}
