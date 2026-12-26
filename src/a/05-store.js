/* What is kept in this browser: how the examples go, found friends and secrets. */
const Store = {
  d: null, key: 'blymchyk-1', tm: 0,
  load() {
    let o = null; try { o = JSON.parse(localStorage.getItem(this.key) || 'null'); } catch (e) { /* damaged or closed: begin afresh */ }
    const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}); o = obj(o); let m; try { m = o.m ? Sums.fix(o.m) || Sums.fresh() : Sums.fresh(); } catch (e) { m = Sums.fresh(); }
    this.d = { m, f: obj(o.f), s: obj(o.s), lvl: Sums.LEVELS.some(l => l.id === o.lvl) ? o.lvl : 'd100', snd: o.snd === 0 ? 0 : 1, n: o.n | 0, w: Array.isArray(o.w) ? o.w.slice(-3) : [], hint: o.hint | 0 };
  },
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.d)); } catch (e) { /* the game goes on without memory */ } },
  secret(id) { const n = !this.d.s[id]; this.d.s[id] = (this.d.s[id] | 0) + 1; this.save(); return n; },
};
