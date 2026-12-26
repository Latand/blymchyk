// Examples: what to ask, with which wrong answers, and what to ask next. Contract: MATH.md. Pure logic, chance only from R.
const Sums = (() => {
  const P = '+', N = '−', T = '·', D = ':';
  const ROUND = 8, MEM = 60;

  // ---------- small helpers ----------
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const r2 = x => Math.round(x * 100) / 100;
  const I = (R, a, b) => a + Math.min(b - a, Math.floor(R() * (b - a + 1)));     // whole number a..b
  const one = (R, list) => list[I(R, 0, list.length - 1)];
  const calc = (a, o, b) => o === P ? a + b : o === N ? a - b : o === T ? a * b : a / b;
  function weigh(R, list, w) {                                                   // one of the list by weight, -1 when all weights are 0
    let sum = 0;
    const ws = list.map((x, i) => { const v = Math.max(0, w(x, i) || 0); sum += v; return v; });
    if (!(sum > 0)) return -1;
    let t = R() * sum, last = -1;
    for (let i = 0; i < ws.length; i++) if (ws[i] > 0) { last = i; t -= ws[i]; if (t < 0) return i; }
    return last;
  }
  function mix(R, list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = I(R, 0, i); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // ---------- a raw example: only numbers. null = these numbers don't suit, draw again ----------
  const sum = (a, o, b) => ({ k: 'sum', a, o, b });
  const gap = (hole, a, o, b) => ({ k: 'gap', hole, a, o, b });                  // hole 0: ? o b = c, hole 1: a o ? = c
  const chain = (a, ...rest) => ({ k: 'chain', a, rest });                       // rest: o, b, o, c ...
  const eitherWay = (R, a, o, b) => R() < .5 ? sum(a, o, b) : sum(b, o, a);

  function versus(R, expr, top, far = 1, even = .42) {                           // expression ? number; plain numbers are never equal, so expressions are a bit oftener
    const v = expr.length > 1 ? calc(...expr) : expr[0];
    const rel = expr.length > 1 && R() < even ? 0 : one(R, [-1, 1]);
    const d = R() < .3 ? far : R() < .65 ? 1 : 2;
    const w = v + rel * d;
    if (w < 1 || w > top) return null;
    return R() < .3 ? { k: 'cmp', l: [w], r: expr } : { k: 'cmp', l: expr, r: [w] };
  }
  function pair(R, total, x, near) {                                             // five numbers, exactly one pair makes the total
    const y = total - x;
    if (x === y || x < 1 || y < 1) return null;
    const set = [x, y];
    const pool = mix(R, near(x, y));
    for (const v of pool) {
      if (set.length === 5) break;
      if (v < 1 || v >= total || set.includes(v) || set.includes(total - v) || v * 2 === total && set.includes(v)) continue;
      set.push(v);
    }
    return set.length === 5 ? { k: 'pair', total, x: Math.min(x, y), y: Math.max(x, y), set } : null;
  }

  // ---------- wrong answers that children really give ----------
  const swap = v => v > 9 && v < 100 && v % 11 && v % 10 ? v % 10 * 10 + Math.floor(v / 10) : -1;
  function slips(a, o, b, ans) {
    const e = [], tens = ans >= 12 || a >= 20;
    if (o === P) {
      const carry = a % 10 + b % 10 >= 10;
      if (a > 9 || b > 9) e.push([ans - 10, carry ? 6 : 2.5, carry], [ans + 10, 3], [swap(ans), 1.5]);   // third: the mistake of this kind of example, must be there
      if (carry) e.push([ans + 1, 3], [ans - 1, 3]); else e.push([ans + 1, 2], [ans - 1, 2]);
      e.push([Math.abs(a - b), 1.2]);                                            // took away instead
      if (a > 9 && b < 10 && a % 10) e.push([a + b * 10, 2]);                    // the ones went to the tens
      if (b > 9 && b % 10 === 0 && a % 10) e.push([a + b / 10, 2.5]);            // the tens went to the ones
      if (a % 10 === 0 && b < 10) e.push([a / 10 + b, 1]);
    } else if (o === N) {
      const borrow = a % 10 < b % 10;
      e.push([ans + 1, 3], [ans - 1, 3], [a + b, 1.5]);
      if (tens) e.push([ans + 10, borrow ? 6 : 2.5, borrow], [ans - 10, 2.5], [swap(ans), 1]);
      if (borrow && a > 9) e.push([(Math.floor(a / 10) - Math.floor(b / 10)) * 10 + b % 10 - a % 10, 5, b > 9]);  // 72 − 38 = 46
      if (b < 10 && a > 9) e.push([a - b * 10, 1.5]);
      if (b > 9 && b % 10 === 0 && a % 10) e.push([a - b / 10, 2.5]);
      e.push([b, .6]);
    } else if (o === T) {
      e.push([a * (b + 1), 4], [a * (b - 1), 4], [(a + 1) * b, 4], [(a - 1) * b, 4], [a + b, a + b > 7 ? 1.5 : .8],
        [ans + 1, 1.2], [ans - 1, 1.2], [ans + 2, 1], [ans - 2, 1], [ans + 10, ans > 11 ? 1.2 : 0], [ans - 10, 1.2], [swap(ans), 1]);
    } else {
      e.push([ans + 1, 4], [ans - 1, 4], [ans + 2, 2], [ans - 2, 2], [b, 2], [a - b, a - b < 13 ? 1.5 : 0], [ans + 3, .7], [ans - 3, .7]);
    }
    return e;
  }

  function options(R, st, q) {
    const { ans, errs, cap, unit, low } = q;
    const must = q.must && R() < .92 ? errs.filter(e => e[2] && e[0] >= low && e[0] <= cap && e[0] !== ans && e[0] % unit === 0).map(e => e[0]) : [];
    const below = must.some(v => v < ans), above = must.some(v => v > ans);
    const down = Math.floor((ans - low) / unit), up = Math.floor((cap - ans) / unit);
    const n = st && st.k || [0, 0, 0, 0], least = Math.min(...n);
    // how many wrong answers are smaller than the right one: kept even, so its place by size tells nothing
    const k = Math.max(0, weigh(R, [0, 1, 2, 3], j => j <= down && 3 - j <= up && (!must.length || below && j > 0 || above && j < 3) ? Math.exp(-1.6 * (n[j] - least)) : 0));
    const side = sign => {
      const m = new Map();
      const add = (v, w) => {
        if (v % 1 || v < low || v > cap || (v - ans) * sign <= 0 || v % unit) return;
        if (Math.abs(v - ans) > 12 * unit && v < ans * .4) return;               // too small to be believed
        if (!w || ans < 10 && v > ans + 12) return;
        m.set(v, Math.max(m.get(v) || 0, w));
      };
      errs.forEach(([v, w]) => add(v, w));
      if (ans > 20 && unit === 1) errs.forEach(([v, w]) => { if (w >= 2.5) [-10, -1, 1, 10].forEach(d => { if (v + d !== ans && !m.has(v + d)) add(v + d, .7); }); });   // a slip on top of a slip
      [[1, .5], [2, .5], [10, unit > 1 || ans < 12 ? 0 : .5], [3, .12], [11, ans < 25 ? 0 : .2], [9, ans < 25 ? 0 : .2]].forEach(([d, w]) => w && add(ans + sign * d * unit, w));
      for (let d = 4; d < 9 && m.size < 3; d++) add(ans + sign * d * unit, .01);
      return [...m];
    };
    const lo = side(-1), hi = side(1);
    let best = null, bad = 99;
    const calm = R() < .8, shy = R() < .55;                                                       // now and then the commonest last digit is a wrong one
    const near = (v, all, d) => all.includes(v - d) || all.includes(v + d);
    for (let t = 0; t < 14 && bad > 0; t++) {
      const set = [];
      for (const [list, need] of [[lo, k], [hi, 3 - k]]) {
        const l = list.slice();
        const m = l.filter(z => must.includes(z[0]) && !set.some(v => must.includes(v)));
        let j = 0;
        if (need && m.length) { const z = m[Math.max(0, weigh(R, m, y => y[1]))]; set.push(z[0]); l.splice(l.indexOf(z), 1); j = 1; }
        for (; j < need && l.length; j++) { const x = weigh(R, l, z => z[1]); set.push(l[x][0]); l.splice(x, 1); }
      }
      // the right answer must not be the only one of its kind
      let p = set.length < 3 ? 20 : 0;
      if (must.length && !set.some(v => must.includes(v))) p += 6;
      const alone = f => set.every(v => f(v) !== f(ans));
      if (unit === 1) {
        if (alone(v => v % 10 === 0)) p += 3;
        if (alone(v => v % 2)) p += 1;
        const like = x => set.filter(v => v % 10 === x % 10).length, mine = like(ans);
        if (mine > 1 || shy && ans > 11 && mine && !set.some(v => v % 10 !== ans % 10 && like(v) > 1)) p += .8;
      }
      if (alone(v => v > 9) && ans !== 10) p += 2;
      if (ans > 20 && unit === 1) {                                              // the one with most neighbours 1 and 10 away must not be the right one too often
        const all = set.concat(ans), ties = v => near(v, all, 1) + near(v, all, 10), mine = ties(ans);
        if (calm && mine && set.every(v => ties(v) < mine)) p += .9;
      }
      if (p < bad) { bad = p; best = set; }
    }
    const opts = mix(R, [ans, ...best]);
    return { opts: opts.map(String), good: [opts.indexOf(ans)], rank: k };
  }

  // ---------- from numbers to an example ----------
  const CAP = { d10: 10, d20: 20, d100: 100, mul: 110, dil: 13 };
  const side = e => e.join(' ');
  function build(step, q, R, st) {
    const lv = step.lv, ex = { step: step.id, key: '', kind: q.k, show: [], full: [], opts: [], good: [], help: null };
    let ans, errs = [], low = 1, cap = CAP[lv], rank = -1;
    if (q.k === 'cmp') {
      const v = [q.l, q.r].map(e => e.length > 1 ? calc(...e) : e[0]);
      ex.show = [side(q.l), '?', side(q.r)];
      ex.opts = ['<', '=', '>'];
      ex.good = [v[0] < v[1] ? 0 : v[0] === v[1] ? 1 : 2];
      ex.full = [ex.show[0], ex.opts[ex.good[0]], ex.show[2]];
      ex.key = ex.show.join('').replace(/ /g, '');
      const part = e => e.length > 1 ? { a: e[0], o: e[1], b: e[2] } : null;
      ex.help = { t: 'cmp', a: v[0], b: v[1], l: part(q.l), r: part(q.r) };
      return { ex, rank, ans: -1 };
    }
    if (q.k === 'pair') {
      const s = mix(R, q.set), g = [s.indexOf(q.x), s.indexOf(q.y)].sort((a, b) => a - b);
      ex.show = ['?', P, '?', '=', '' + q.total];
      ex.opts = s.map(String);
      ex.good = g;
      ex.full = [ex.opts[g[0]], P, ex.opts[g[1]], '=', '' + q.total];
      ex.key = q.x + P + q.y + '=' + q.total;
      ex.help = { t: 'pair', total: q.total };
      return { ex, rank, ans: q.total };
    }
    if (q.k === 'sum') {
      const { a, o, b } = q;
      ans = calc(a, o, b);
      errs = slips(a, o, b, ans);
      if (o === N) low = 0;
      ex.show = ['' + a, o, '' + b, '=', '?'];
      ex.key = a + o + b;
      ex.help = o === P ? { t: 'add', a, b } : o === N ? { t: 'sub', a, b } : o === T ? { t: 'mul', rows: b, cols: a } : { t: 'div', total: a, by: b };
    } else if (q.k === 'gap') {
      const { a, o, b, hole } = q, c = calc(a, o, b);
      ans = hole ? b : a;
      ex.show = ['' + a, o, '' + b, '=', '' + c];
      ex.show[hole * 2] = '?';
      ex.key = ex.show.join('');
      const seen = hole ? a : b;
      if (o === P) {
        errs = slips(c, N, seen, ans).concat([[c, 1]]);
        ex.help = { t: 'gapadd', a: seen, total: c };
      } else if (o === N) {
        errs = hole ? slips(a, N, c, ans) : slips(c, P, b, ans).concat([[Math.abs(c - b), 3]]);
        ex.help = hole ? { t: 'gapsub', total: a, left: c } : { t: 'add', a: c, b };
      } else if (o === T) {
        errs = slips(c, D, seen, ans);
        ex.help = { t: 'div', total: c, by: seen };
      } else {
        errs = hole ? slips(a, D, c, ans) : slips(c, T, b, ans);
        ex.help = hole ? { t: 'div', total: a, by: c } : { t: 'mul', rows: b, cols: c };
      }
      if (o === T || o === D && hole) cap = CAP.dil; else if (o === D) cap = CAP.mul;
    } else {
      let v = q.a, prev = v;
      ex.show = ['' + v];
      for (let i = 0; i < q.rest.length; i += 2) {
        const o = q.rest[i], b = q.rest[i + 1];
        prev = v;
        v = calc(v, o, b);
        ex.show.push(o, '' + b);
      }
      ans = v;
      const o = q.rest[q.rest.length - 2], b = q.rest[q.rest.length - 1], same = lv === 'mul' && q.rest.every((x, i) => i % 2 ? x === q.a : x === P);
      errs = same ? slips(q.rest.length / 2 + 1, T, q.a, ans) : slips(prev, o, b, ans).concat([[prev, 1.5]]);   // forgot the last one
      ex.key = ex.show.join('');
      ex.show.push('=', '?');
      ex.help = same ? { t: 'mul', rows: q.rest.length / 2 + 1, cols: q.a } : o === P ? { t: 'add', a: prev, b } : { t: 'sub', a: prev, b };
      if (!same) ex.help.first = { a: q.a, o: q.rest[0], b: q.rest[1] };          // what is done before
    }
    if (cap > 100 && ans < 88) cap = 100;
    const o = options(R, st, { ans, errs, must: q.k === 'sum', cap, unit: step.ten ? 10 : 1, low: step.ten && low ? 10 : low });
    ex.opts = o.opts;
    ex.good = o.good;
    ex.full = ex.show.map(t => t === '?' ? '' + ans : t);
    return { ex, rank: o.rank, ans };
  }

  // ---------- the steps ----------
  const STEP = {}, LIST = {};
  // sec: answered within this many seconds counts as quick. w: how often (1 usual). pre: the smaller brick when it fails twice. ten: every answer is a whole ten
  function add(lv, name, kind, sec, raw, more) {
    const s = Object.assign({ id: lv + '-' + name, lv, kind, sec, raw, w: 1, pre: null, ten: false }, more);
    s.make = (R, st) => build(s, draw(s, R), R, st).ex;
    STEP[s.id] = s;
    (LIST[lv] = LIST[lv] || []).push(s);
  }
  function draw(s, R) {
    for (let i = 0; i < 500; i++) { const q = s.raw(R); if (q) return q; }
    throw new Error('no numbers for ' + s.id);
  }
  const coin = R => R() < .5;

  // up to 10
  add('d10', 'add5', 'sum', 5, R => { const c = I(R, 2, 5), a = I(R, 1, c - 1); return sum(a, P, c - a); });
  add('d10', 'sub5', 'sum', 5, R => { const c = I(R, 2, 5), a = I(R, 1, c - 1); return sum(c, N, a); }, { pre: 'd10-add5' });
  add('d10', 'step', 'sum', 5, R => { const b = I(R, 1, 2); return coin(R) ? sum(I(R, 4, 10 - b), P, b) : sum(I(R, 6, 10), N, b); }, { pre: 'd10-add5' });
  add('d10', 'look', 'cmp', 6, R => R() < .35 ? versus(R, [I(R, 2, 9)], 10, 3) : versus(R, coin(R) ? [I(R, 1, 4), P, I(R, 1, 4)] : [I(R, 4, 9), N, I(R, 1, 3)], 10, 3));
  add('d10', 'add', 'sum', 6, R => { const c = I(R, 6, 9), a = I(R, 2, c - 2); return sum(a, P, c - a); }, { pre: 'd10-step' });
  add('d10', 'sub', 'sum', 6, R => { const c = I(R, 6, 9), a = I(R, 2, c - 1); return sum(c, N, a); }, { pre: 'd10-step' });
  add('d10', 'zero', 'sum', 5, R => { const a = I(R, 2, 10); return R() < .35 ? sum(a, N, a) : R() < .5 ? eitherWay(R, a, P, 0) : sum(a, N, 0); }, { w: .2 });
  add('d10', 'ten', 'sum', 6, R => { const a = I(R, 1, 9); return coin(R) ? sum(a, P, 10 - a) : sum(10, N, a); }, { pre: 'd10-step' });
  add('d10', 'pair', 'pair', 9, R => { const t = R() < .6 ? 10 : I(R, 7, 9); return pair(R, t, I(R, 1, t - 1), () => [1, 2, 3, 4, 5, 6, 7, 8, 9]); }, { pre: 'd10-ten' });
  add('d10', 'gap', 'gap', 8, R => {
    const c = R() < .4 ? 10 : I(R, 4, 9), a = I(R, 1, c - 1), f = R();
    return f < .45 ? gap(1, a, P, c - a) : f < .7 ? gap(0, a, P, c - a) : gap(1, c, N, a);
  }, { pre: 'd10-ten' });
  add('d10', 'chain', 'chain', 9, R => {
    const a = I(R, 1, 5), b = I(R, 1, 4), c = I(R, 1, 4), f = R();
    if (f < .45) return a + b + c <= 10 && a + b + c > 4 ? chain(a, P, b, P, c) : null;
    if (f < .75) { const t = I(R, 6, 10); return t - b - c > 0 ? chain(t, N, b, N, c) : null; }
    const t = I(R, 5, 10); return b !== c && t - b + c <= 10 ? chain(t, N, b, P, c) : null;
  }, { w: .7, pre: 'd10-add' });

  // up to 20
  add('d20', 'teen', 'sum', 6, R => { const u = I(R, 1, 9), f = R(); return f < .5 ? eitherWay(R, 10, P, u) : f < .8 ? sum(10 + u, N, u) : sum(10 + u, N, 10); }, { pre: 'd10-ten' });
  add('d20', 'one', 'sum', 7, R => {
    const u = I(R, 1, 8), b = I(R, 1, 9 - u);
    if (coin(R)) return R() < .75 ? sum(10 + u, P, b) : sum(b, P, 10 + u);
    return sum(10 + u + b, N, b);
  }, { pre: 'd10-add' });
  add('d20', 'look', 'cmp', 7, R => R() < .3 ? versus(R, [I(R, 9, 19)], 20, 3) : versus(R, coin(R) ? [10 + I(R, 0, 5), P, I(R, 1, 4)] : [10 + I(R, 4, 9), N, I(R, 1, 4)], 20, 3));
  add('d20', 'full', 'sum', 7, R => { const u = I(R, 1, 9); return coin(R) ? eitherWay(R, 10 + u, P, 10 - u) : sum(20, N, u); }, { pre: 'd10-ten' });
  add('d20', 'double', 'sum', 6, R => { const a = I(R, 5, 10); return R() < .65 ? sum(a, P, a) : sum(2 * a, N, a); });
  add('d20', 'via', 'chain', 9, R => {                                           // 8 + 2 + 5 and 14 − 4 − 3: the way through ten
    if (R() < .55) { const a = I(R, 5, 9), c = I(R, 1, 8); return chain(a, P, 10 - a, P, c); }
    const u = I(R, 1, 8), c = I(R, 1, 8); return chain(10 + u, N, u, N, c);
  }, { w: .8, pre: 'd10-ten' });
  add('d20', 'nine', 'sum', 8, R => { const a = R() < .55 ? 9 : 8, b = I(R, 12 - a, 9); return eitherWay(R, a, P, b); }, { pre: 'd20-via' });
  add('d20', 'over', 'sum', 8, R => { const a = I(R, 4, 9), b = I(R, 11 - a, 9); return b > 2 ? sum(a, P, b) : null; }, { pre: 'd20-via' });
  add('d20', 'back', 'sum', 9, R => { const c = I(R, 11, 18), b = I(R, c - 9, 9); return sum(c, N, b); }, { pre: 'd20-via' });
  add('d20', 'pair', 'pair', 11, R => { const t = R() < .5 ? 20 : I(R, 11, 18); return pair(R, t, I(R, 2, t - 2), (x, y) => [x + 1, x - 1, y + 1, y - 1, x + 2, y - 2, x + 10, y - 10, I(R, 2, 18), I(R, 2, 18)]); }, { pre: 'd20-full' });
  add('d20', 'gap', 'gap', 10, R => {
    const f = R(), a = I(R, 3, 14), b = I(R, 2, 9), c = a + b;
    if (c < 11 || c > 20) return null;
    return f < .4 ? gap(1, a, P, b) : f < .6 ? gap(0, a, P, b) : f < .85 ? gap(1, c, N, b) : gap(0, c, N, b);
  }, { pre: 'd20-over' });
  add('d20', 'teens', 'sum', 9, R => { const b = I(R, 11, 18), a = I(R, b + 1, 20); return sum(a, N, b); }, { pre: 'd20-one' });
  add('d20', 'chain', 'chain', 12, R => {
    const a = I(R, 3, 12), b = I(R, 2, 8), c = I(R, 2, 8), f = R();
    if (f < .5) return a + b + c <= 20 && a + b + c > 10 ? chain(a, P, b, P, c) : null;
    if (a + b > 20 || b === c || a + b < 11 || a + b - c < 2) return null;
    return f < .8 ? chain(a, P, b, N, c) : a + 8 - b + c <= 20 && a + 8 - b > 0 ? chain(a + 8, N, b, P, c) : null;
  }, { w: .6, pre: 'd20-over' });

  // up to 100
  const tens = (R, a, b) => 10 * I(R, a, b);
  add('d100', 'tens', 'sum', 7, R => { const c = I(R, 3, 10), a = I(R, 1, c - 1) * 10; return coin(R) ? sum(a, P, c * 10 - a) : sum(c * 10, N, a); }, { ten: true, pre: 'd10-add' });
  add('d100', 'ones', 'sum', 7, R => { const t = tens(R, 2, 9), u = I(R, 1, 9), f = R(); return f < .5 ? sum(t, P, u) : f < .6 ? sum(u, P, t) : f < .85 ? sum(t + u, N, u) : sum(t + u, N, t); }, { pre: 'd20-teen' });
  add('d100', 'look', 'cmp', 8, R => {
    if (R() < .45) {
      const v = I(R, 21, 98), s = swap(v), w = R() < .5 && s > 9 ? s : R() < .5 ? v + 10 * one(R, [-1, 1]) + I(R, -2, 2) : v + one(R, [-1, 1]);
      return w > 11 && w < 100 && w !== v ? { k: 'cmp', l: [v], r: [w] } : null;
    }
    return versus(R, [tens(R, 2, 9), P, I(R, 1, 9)], 99, 10);
  });
  add('d100', 'one', 'sum', 8, R => {
    const t = tens(R, 2, 9), u = I(R, 1, 8), b = I(R, 1, 9 - u);
    return R() < .5 ? (R() < .85 ? sum(t + u, P, b) : sum(b, P, t + u)) : sum(t + u + b, N, b);
  }, { pre: 'd20-one' });
  add('d100', 'more', 'sum', 10, R => {
    const u = I(R, 1, 9), x = tens(R, 1, 8) + u, y = tens(R, 1, 8);
    if (x + y > 99) return null;
    return coin(R) ? (R() < .8 ? sum(x, P, y) : sum(y, P, x)) : sum(x + y, N, y);
  }, { pre: 'd100-tens' });
  add('d100', 'two', 'sum', 13, R => {
    const u = I(R, 1, 8), v = I(R, 1, 9 - u), a = tens(R, 1, 8) + u, b = tens(R, 1, 8) + v;
    if (a + b > 99) return null;
    return coin(R) ? sum(a, P, b) : sum(a + b, N, b);
  }, { pre: 'd100-one' });
  add('d100', 'tenpair', 'pair', 10, R => { const t = R() < .55 ? 100 : tens(R, 7, 9); return pair(R, t, tens(R, 1, t / 10 - 1), () => [10, 20, 30, 40, 50, 60, 70, 80, 90]); }, { w: .7, pre: 'd100-tens' });
  add('d100', 'full', 'sum', 8, R => { const t = tens(R, 2, 9), u = I(R, 1, 9); return coin(R) ? sum(t + u, P, 10 - u) : sum(t + 10, N, u); }, { pre: 'd20-full' });
  add('d100', 'gap', 'gap', 12, R => {
    const t = tens(R, 2, 8), u = I(R, 1, 8), b = I(R, 1, 9 - u), f = R(), g = R();
    if (f < .3) return g < .5 ? gap(1, t + u, P, b) : g < .7 ? gap(0, t + u, P, b) : gap(1, t + u + b, N, b);          // 43 + ? = 48
    if (f < .55) return g < .7 ? gap(1, t + u, P, 10 - u) : gap(1, t + 10, N, u);                                    // 47 + ? = 50
    if (f < .75) { const x = tens(R, 1, 7); return t + x <= 100 ? (g < .6 ? gap(1, t, P, x) : gap(1, t + x, N, x)) : null; }   // 30 + ? = 80
    const x = tens(R, 1, 7); return t + u + x < 100 ? (g < .6 ? gap(1, t + u, P, x) : gap(1, t + u + x, N, x)) : null;        // 43 + ? = 63
  }, { pre: 'd100-full' });
  add('d100', 'via', 'chain', 13, R => {                                         // 47 + 3 + 5 and 52 − 2 − 5: the way through a whole ten
    const t = tens(R, 2, 8), u = I(R, 1, 9), c = I(R, 2, 9);
    return R() < .55 ? chain(t + u, P, 10 - u, P, c) : chain(t + u, N, u, N, c);
  }, { w: .8, pre: 'd100-full' });
  add('d100', 'over', 'sum', 11, R => { const t = tens(R, 1, 8), u = I(R, 2, 9), b = I(R, 11 - u, 9); return b > 1 && t + u > 14 ? (R() < .85 ? sum(t + u, P, b) : sum(b, P, t + u)) : null; }, { pre: 'd100-via' });
  add('d100', 'under', 'sum', 12, R => { const t = tens(R, 2, 9), u = I(R, 1, 8), b = I(R, u + 1, 9); return sum(t + u, N, b); }, { pre: 'd100-via' });
  add('d100', 'cmp', 'cmp', 13, R => {
    const t = tens(R, 2, 8), u = I(R, 1, 9), b = I(R, 2, 9), x = tens(R, 1, 6), f = R();
    return versus(R, f < .3 ? [t + u, P, b] : f < .6 ? [t + u, N, b] : f < .8 ? [t + u, P, x] : [t, P, x], 100, 10);
  }, { pre: 'd100-look' });
  add('d100', 'carry', 'sum', 17, R => { const u = I(R, 2, 9), v = I(R, 10 - u, 9), a = tens(R, 1, 8) + u, b = tens(R, 1, 8) + v; return a + b < 100 && v > 0 ? sum(a, P, b) : null; }, { pre: 'd100-over' });
  add('d100', 'borrow', 'sum', 18, R => { const u = I(R, 0, 8), v = I(R, u + 1, 9), b = tens(R, 1, 8) + v, a = tens(R, 3, 9) + u; return a - b > 2 ? sum(a, N, b) : null; }, { pre: 'd100-under' });
  add('d100', 'pair', 'pair', 16, R => {
    const near = (x, y) => [x + 1, x - 1, y + 1, y - 1, x + 10, x - 10, y + 10, y - 10, x + 2, y - 2];
    if (R() < .5) { const t = tens(R, 3, 9); return pair(R, t, I(R, 1, 9), (x, y) => [x + 1, x - 1, y + 1, y - 1, x + 2, x - 2, y - 10, y - 2]); }   // 43 + 7 = 50
    const x = I(R, 11, 89); return x % 10 ? pair(R, 100, x, near) : null;                                             // 64 + 36 = 100
  }, { w: .8, pre: 'd100-full' });
  add('d100', 'hundred', 'sum', 15, R => { const x = I(R, 3, 97); return x % 10 === 0 || x < 11 && R() < .4 ? null : R() < .65 ? sum(100, N, x) : sum(x, P, 100 - x); }, { w: .8, pre: 'd100-full' });
  add('d100', 'gap2', 'gap', 19, R => {
    const a = I(R, 12, 79), b = I(R, 4, 48), c = a + b, f = R();
    if (c > 99 || a % 10 === 0 || b % 10 === 0 || a % 10 + b % 10 < 10) return null;
    return f < .35 ? gap(1, a, P, b) : f < .5 ? gap(0, a, P, b) : f < .75 ? gap(1, c, N, b) : gap(0, c, N, b);
  }, { pre: 'd100-gap' });
  add('d100', 'chain', 'chain', 16, R => {
    const t = tens(R, 2, 8), u = I(R, 1, 9), x = tens(R, 1, 5), f = R();
    if (f < .35) return t + 10 + x <= 100 ? chain(t + u, P, 10 - u, P, x) : null;                                     // 27 + 3 + 40
    if (f < .6) return t - x > 0 ? chain(t + u, N, u, N, x) : null;                                                   // 64 − 4 − 20
    const y = tens(R, 1, 6), v = I(R, 2, 9);
    if (f < .8) return t + y <= 90 ? chain(t, P, y, P, v) : null;                                                     // 30 + 40 + 8
    return t + y <= 100 && x !== y && t + y - x > 0 ? chain(t, P, y, N, x) : null;                                    // 50 + 40 − 20
  }, { w: .6, pre: 'd100-full' });

  // times: the easy tables first
  const row = k => R => eitherWay(R, k, T, k > 5 && k < 10 && R() < .8 ? I(R, 3, 9) : I(R, 2, 10));
  const pre = { 3: 'mul-2', 4: 'mul-2', 6: 'mul-3', 7: 'mul-5', 8: 'mul-4', 9: 'mul-10' };
  const table = k => add('mul', '' + k, 'sum', k < 6 || k === 10 ? 7 : 9, row(k), { pre: pre[k] || 'mul-same' });
  add('mul', 'same', 'chain', 11, R => { const a = I(R, 2, 5), n = I(R, 3, 4), c = [a]; for (let i = 1; i < n; i++) c.push(P, a); return chain(...c); }, { w: .5, pre: 'd20-double' });
  [2, 10, 5].forEach(table);
  add('mul', 'one', 'sum', 6, R => R() < .7 ? eitherWay(R, I(R, 2, 10), T, 1) : eitherWay(R, I(R, 2, 10), T, 0), { w: .15 });
  [3, 4].forEach(table);
  add('mul', 'look', 'cmp', 11, R => { const a = one(R, [2, 3, 4, 5, 10]), b = I(R, 2, 9); return versus(R, coin(R) ? [a, T, b] : [b, T, a], 100, a, .34); }, { pre: 'mul-5' });
  add('mul', 'gap', 'gap', 11, R => { const a = one(R, [2, 3, 4, 5, 10]), b = I(R, 2, 9); return gap(I(R, 0, 1), ...(coin(R) ? [a, T, b] : [b, T, a])); }, { pre: 'mul-3' });
  [6, 7, 8, 9].forEach(table);
  add('mul', 'gap2', 'gap', 13, R => { const a = I(R, 6, 9), b = I(R, 3, 9); return gap(I(R, 0, 1), ...(coin(R) ? [a, T, b] : [b, T, a])); }, { pre: 'mul-gap' });
  add('mul', 'hard', 'sum', 10, R => sum(I(R, 6, 9), T, I(R, 6, 9)), { pre: 'mul-6' });

  // divided by
  const share = k => add('dil', '' + k, 'sum', k < 6 || k === 10 ? 8 : 10, R => { const q = k > 5 && k < 10 && R() < .8 ? I(R, 3, 9) : I(R, 2, 10); return sum(k * q, D, k); }, { pre: 'mul-' + k });
  [2, 10, 5].forEach(share);
  add('dil', 'one', 'sum', 7, R => { const a = I(R, 2, 10); return coin(R) ? sum(a, D, a) : sum(a, D, 1); }, { w: .15 });
  [3, 4].forEach(share);
  add('dil', 'look', 'cmp', 12, R => { const a = one(R, [2, 3, 4, 5, 10]), b = I(R, 2, 9); return versus(R, [a * b, D, a], 12, 3, .34); }, { pre: 'dil-5' });
  add('dil', 'gap', 'gap', 12, R => { const a = one(R, [2, 3, 4, 5, 10]), b = I(R, 2, 9); return R() < .6 ? gap(1, a * b, D, a) : gap(0, a * b, D, a); }, { pre: 'dil-3' });
  [6, 7, 8, 9].forEach(share);
  add('dil', 'gap2', 'gap', 14, R => { const a = I(R, 6, 9), b = I(R, 3, 9); return R() < .6 ? gap(1, a * b, D, a) : gap(0, a * b, D, a); }, { pre: 'dil-gap' });
  add('dil', 'hard', 'sum', 11, R => { const a = I(R, 6, 9); return sum(a * I(R, 6, 9), D, a); }, { pre: 'mul-hard' });

  // ---------- ladders: what a level may ask, easy to hard; `from` is where it begins, below it are easier things for a child who struggles ----------
  const ids = (lv, ...names) => names.map(n => STEP[lv + '-' + n]);
  const LADDER = {};
  const ladder = (lv, below) => { LADDER[lv] = { list: below.concat(LIST[lv]), from: below.length }; };
  ladder('d10', []);
  ladder('d20', ids('d10', 'add5', 'step', 'add', 'ten'));
  ladder('d100', ids('d20', 'teen', 'one', 'full', 'double'));
  { const l = LADDER.d100.list; l.splice(l.indexOf(STEP['d100-over']), 0, STEP['d20-over']); l.splice(l.indexOf(STEP['d100-under']), 0, STEP['d20-back']); }          // 8 + 7 just before 48 + 7, 15 − 8 before 45 − 8
  const CORE = ids('d100', 'over', 'under', 'two', 'carry', 'borrow');             // d100 is not finished without these
  ladder('mul', ids('d20', 'double'));
  ladder('dil', ids('mul', '2', '10', '5'));
  const hard = { d10: [0, 3], d20: [2, 4], d100: [4.5, 5.5], mul: [5, 5], dil: [6, 4.6] }, level = {};
  Object.keys(LIST).forEach(lv => LIST[lv].forEach((s, i, l) => { level[s.id] = hard[lv][0] + hard[lv][1] * i / l.length; }));
  LADDER.mix = { list: Object.values(STEP).sort((a, b) => level[a.id] - level[b.id]), from: 0 };
  Object.values(LADDER).forEach(l => { l.at = {}; l.list.forEach((s, i) => { l.at[s.id] = i; }); });
  // places on the ladders of the first published version, to read what it saved
  const OLD = {};
  { const names = 'tens ones look one tenpair full over under more two gap cmp carry borrow pair hundred gap2 chain'.split(' '), lvl = Object.assign({}, level);
    OLD.d100 = ids('d20', 'teen', 'one', 'full', 'double').concat(ids('d100', ...names));
    names.forEach((n, i) => { lvl['d100-' + n] = hard.d100[0] + hard.d100[1] * i / names.length; });
    const list = []; ['d10', 'd20', 'd100', 'mul', 'dil'].forEach(lv => (lv === 'd100' ? ids('d100', ...names) : LIST[lv]).forEach(x => list.push(x)));
    OLD.mix = list.sort((a, b) => lvl[a.id] - lvl[b.id]); }
  function moved(lv, x) { const o = OLD[lv]; if (!o) return x; const i = Math.min(o.length - 1, Math.floor(num(x, 0, 999, 0))); return LADDER[lv].at[o[i].id] + (x - i > 0 && x - i < 1 ? x - i : 0); }
  const FAIR = [...ids('d20', 'one', 'full', 'double', 'nine', 'over', 'back', 'gap', 'look'), ...ids('d100', 'tens', 'ones', 'look', 'one', 'tenpair', 'full', 'over', 'more'), ...ids('mul', '2', '10', '5'), ...ids('dil', '2', '10', '5')];
  const NAMES = { d10: 'до 10', d20: 'до 20', d100: 'до 100', mul: 'множення', dil: 'ділення', mix: 'усе разом' };
  const LEVELS = Object.keys(NAMES).map(id => ({ id, name: NAMES[id], steps: id === 'mix' ? LADDER.mix.list : LIST[id] }));
  const known = lv => LADDER[lv] ? lv : 'd100';

  // ---------- the saved state ----------
  // m facts missed (plain sums to 20 and the tables), asked again just as they were: [step, a, sign, b, round when due, right since] | t rounds begun
  // n examples answered | s step: [skill 0..1, asked, right, right without help] | l level: [place on the ladder, answered, share right lately, best part] | r last keys
  // q what comes back: [step, sign, due, 1 mistake / 2 smaller brick] | c this round (steps, keys, answers; b 1: the last one was a mistake come back, 2: a smaller brick) | k places by size | f wrong in a row | g right in a row
  const round = lv => ({ l: lv, s: [], k: [], a: [], b: 0, o: 0, f: 0 });
  const fresh = () => ({ v: 2, n: 0, t: 0, s: {}, l: {}, r: [], q: [], m: [], c: round('d100'), k: [0, 0, 0, 0], f: 0, g: 0 });
  const num = (x, a, b, d) => typeof x === 'number' && isFinite(x) ? clamp(x, a, b) : d;
  const whole = (x, b) => Math.floor(num(x, 0, b, 0));
  const arr = x => Array.isArray(x) ? x : [];
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const word = x => typeof x === 'string' && x.length > 0 && x.length < 25;
  function fix(old) {
    if (typeof old === 'string') { try { old = JSON.parse(old); } catch (e) { old = null; } }
    const o = obj(old), st = fresh(), c = obj(o.c);
    st.n = whole(o.n, 1e7);
    const s = obj(o.s), l = obj(o.l);
    Object.keys(STEP).forEach(id => { const x = s[id]; if (Array.isArray(x)) { const b = whole(x[1], 999); if (b) st.s[id] = [r2(num(x[0], 0, 1, .3)), b, Math.min(b, whole(x[2], 999)), Math.min(b, whole(x.length > 3 ? x[3] : x[2], 999))]; } });
    Object.keys(LADDER).forEach(id => { const x = l[id]; if (Array.isArray(x)) st.l[id] = [r2(num(o.v === 2 ? x[0] : moved(id, num(x[0], 0, 999, LADDER[id].from)), 0, LADDER[id].list.length - 1, LADDER[id].from)), whole(x[1], 1e7), r2(num(x[2], 0, 1, .5)), r2(num(x[3], 0, 1, 0))]; });
    if (o.v !== 2 && st.l.d100 && !core(st)) st.l.d100[3] = Math.min(.97, st.l.d100[3]);
    st.t = whole(o.t, 1e6);
    st.m = arr(o.m).filter(x => Array.isArray(x) && fact(STEP[x[0]]) && isFinite(x[1]) && isFinite(x[3]) && [P, N, T, D].includes(x[2])).slice(0, 6).map(x => [x[0], whole(x[1], 100), x[2], whole(x[3], 100), whole(x[4], st.t + 3), whole(x[5], 2)]).filter(x => { const v = calc(x[1], x[2], x[3]); return v >= 0 && v <= 100 && v % 1 === 0; });
    st.r = arr(o.r).filter(word).slice(-MEM);
    st.q = arr(o.q).filter(x => Array.isArray(x) && STEP[x[0]]).slice(0, 3).map(x => [x[0], word(x[1]) ? x[1] : '', whole(x[2], 20), x[3] === 2 ? 2 : 1]);
    st.c = round(known(c.l));
    st.c.s = arr(c.s).filter(x => STEP[x]).slice(0, ROUND);
    st.c.k = arr(c.k).filter(word).slice(0, ROUND);
    st.c.a = arr(c.a).filter(x => typeof x === 'number' && isFinite(x)).slice(0, ROUND);
    if(o.practice) st.practice=cleanPlan(o.practice,st.n);
    if(c.checks) st.c.checks=whole(c.checks,3);
    if(c.small===true) st.c.small=true;
    st.c.b = whole(c.b, 2); st.c.o = whole(c.o, 2); st.c.f = whole(c.f, 2);
    st.k = [0, 1, 2, 3].map(i => r2(num(arr(o.k)[i], 0, 20, 0)));
    st.f = whole(o.f, 9);
    st.g = whole(o.g, 99);
    return st;
  }
  const fact = s => !!s && s.kind === 'sum' && s.lv !== 'd100' && s.w > .3;
  const core = st => CORE.every(s => { const x = st.s[s.id]; return x && x[3] > 1 && x[0] >= .6; });
  // every door mends what it is given, in place, so that a damaged state can never stop the game
  function mend(st) {
    if (!st || typeof st !== 'object') return fresh();
    const good = st.v === 2 && Array.isArray(st.m) && st.m.every(x => Array.isArray(x) && fact(STEP[x[0]])) && isFinite(st.t) && st.s && st.l && Array.isArray(st.r) && Array.isArray(st.q) && Array.isArray(st.k) && st.k.length === 4 && st.c && Array.isArray(st.c.s) && Array.isArray(st.c.k) && Array.isArray(st.c.a) && LADDER[st.c.l]
      && isFinite(st.n) && isFinite(st.f) && isFinite(st.g) && Object.values(st.s).every(Array.isArray) && Object.keys(st.l).every(k => LADDER[k] && Array.isArray(st.l[k]) && st.l[k].every(isFinite) && st.l[k][0] >= 0 && st.l[k][0] < LADDER[k].list.length)
      && st.q.every(x => Array.isArray(x) && STEP[x[0]]) && st.c.s.every(x => STEP[x]);
    if (!good) { const f = fix(st); Object.keys(st).forEach(k => delete st[k]); Object.assign(st, f); }
    return st;
  }
  function place(st, lv) {
    if (!st.l[lv]) {
      const pool = lv === 'mix' ? pooled(st) : null;
      st.l[lv] = [pool ? LADDER.mix.at[pool[Math.floor(pool.length * .45)].id] : LADDER[lv].from, 0, .5, 0];
    }
    return st.l[lv];
  }
  const credit = (st, id) => { const x = st.s[id]; return x && x[3] ? clamp((x[0] - .35) / .5, 0, 1) : 0; };
  const skill = (st, id) => { const x = st.s[id]; return x ? x[0] * (x[3] ? 1 : .5) : 0; };
  function pooled(st) {                                                          // for "everything together": what she has met, in order of difficulty
    const met = LADDER.mix.list.filter(s => skill(st, s.id) >= .35);
    const away = Object.keys(st.l).reduce((a, lv) => a + (lv === 'mix' ? 0 : st.l[lv][1]), 0);
    if (away >= 24 && met.length >= 6 && met.filter(s => s.kind === 'sum').length >= 4) return met;
    return LADDER.mix.list.filter(s => FAIR.includes(s) || met.includes(s));
  }

  // ---------- keys: a + b and b + a are twins ----------
  function twin(key) {
    const flip = t => /^[^−:]*[+·][^−:]*$/.test(t) ? t.split(/([+·])/).filter((x, i) => i % 2 === 0).sort().join(t.includes(P) ? P : T) : t;
    if (key.includes('=')) { const [a, b] = key.split('='); return flip(a) + '=' + b; }
    if (key.includes('?')) return key.split('?').map(flip).sort().join('?');
    return flip(key);
  }

  // ---------- choosing ----------
  const count = (list, x) => list.reduce((a, y) => a + (y === x), 0);
  const plain = s => s.kind === 'sum';
  function start(st, lv) {
    st = mend(st);
    lv = known(lv);
    if (st.c.l !== lv) st.g = 0;
    const p = place(st, lv), L = LADDER[lv];
    st.q = st.q.filter(x => x[3] === 1 && L.at[x[0]] !== undefined && L.at[x[0]] <= p[0] + (lv === 'mix' ? 12 : 4)).slice(0, 2);
    const late = x => x[2] < ROUND ? 20 : x[2];                                  // one that was put off lets the newer ones go first
    st.q.sort((a, b) => late(a) - late(b)).forEach((x, i) => { x[2] = i + 1; });
    st.c = round(lv);
    st.t++;
    st.f = 0;
    st.g = Math.min(st.g, 2);
    return st;
  }

  // may this step stand at place i? At most 3 of a step and 3 not plain in a round, room kept for the return of a mistake
  function fits(st, s, i, soft) {
    const c = st.c, back = st.q.filter(x => x[2] < ROUND), spare = i < 6 ? 1 : 0;
    if (s.w < .3 && c.s.some(x => STEP[x].w < .3)) return false;                 // zeros and ones: seldom
    if (count(c.s, s.id) + 1 + (soft ? 0 : spare) > 3) return false;
    if (s.id === 'd100-hundred' && c.s.includes(s.id)) return false;
    if (back.some(x => x[0] === s.id)) return false;
    if (i > 1 && c.s[i - 1] === s.id && c.s[i - 2] === s.id) return false;
    if (!plain(s)) {
      const row = j => c.s[j] && !plain(STEP[c.s[j]]);
      if (row(i - 1) && (row(i - 2) || back.some(x => x[2] === i + 1 && !plain(STEP[x[0]])))) return false;
      const odd = c.s.filter(x => !plain(STEP[x])).length + back.filter(x => !plain(STEP[x[0]])).length;
      if (odd + 1 + spare > 3) return false;
    }
    return true;
  }
  const heavy = p => p[1] > 12 && p[2] < .72;                                    // too many mistakes lately: slower and lower
  function choose(st, lv, R, i) {
    const L = LADDER[lv], big = lv === 'mix', list = big ? pooled(st) : L.list, p = place(st, lv), c = st.c;
    const ends = big ? [L.at[list[0].id], L.at[list[list.length - 1].id]] : [0, list.length - 1];
    p[0] = clamp(p[0], ends[0], ends[1]);
    const pos = Math.max(ends[0], p[0] - (heavy(p) ? 1 : 0)), wide = big ? 4 : 1, last = c.s[i - 1];
    const run = c.s.slice().reverse().findIndex(x => !plain(STEP[x])), sums = run < 0 ? c.s.length : run;
    const group = s => big ? Math.pow(.5, c.s.filter(x => STEP[x].lv === s.lv).length) : 1;
    const easy = i === 0 || i === 1 && (p[1] < 3 || R() < .6) || st.f > 1;
    let w;
    if (easy) {                                                                  // a sure success
      const floor = pos >= L.from ? L.from : 0, mid = Math.max(floor, pos - (st.f > 1 ? 1 : 2.5) * wide), roof = st.f > 1 ? Math.max(ends[0] + 2, pos + .3) : Math.max(pos, floor + 1);
      w = s => {
        const x = L.at[s.id];
        if (x < floor && st.f < 2 || x > roof || !plain(s) || s.w < .3) return 0;
        const know = st.s[s.id] ? skill(st, s.id) : .35;
        return (Math.exp(-Math.pow((x - mid) / (1.8 * wide), 2)) + .002) * know * know * (count(c.s, s.id) ? .15 : 1) * group(s);
      };
    } else {                                                                     // the edge of what she can do, with some gaps filled and some old things kept warm
      const roof = pos + (st.f ? .3 : 2) * wide;
      w = s => {
        const x = L.at[s.id], d = (x - pos) / wide, know = skill(st, s.id), asked = st.s[s.id];
        if (x > roof && x > ends[0] + 2) return 0;
        let v = d > 0 ? Math.exp(-Math.pow(d / 1, 2)) : Math.exp(-Math.pow(d / 1.9, 2)) + (x < L.from && pos > L.from + 1 ? 0 : .02) + (x >= L.from && d > -9 ? .22 * (1 - know) : 0);
        const c5 = CORE.includes(s) && x < pos + .6;
        if (c5) v = Math.max(v, pos > ends[1] * .72 ? .75 : !asked || asked[3] < 2 ? .4 : 0);                                // crossing the ten is never lost sight of
        v *= s.w * (asked ? asked[1] > 2 && know < .35 ? .25 : 1.25 - .7 * know : 1.1) * (c5 && !c.s.includes(s.id) && pos > ends[1] * .72 ? 1.5 : 1) * [1, .45, .15, 0][Math.min(3, count(c.s, s.id))] * group(s);
        if (s.id === last) v *= .35;
        if (!plain(s)) v *= last && !plain(STEP[last]) ? .3 : sums > 3 ? 3 : 1.2;
        return v;
      };
    }
    let x = weigh(R, list, s => fits(st, s, i) ? w(s) : 0);
    if (x < 0) x = weigh(R, list, s => fits(st, s, i) ? Math.exp(-Math.abs(L.at[s.id] - pos) * (L.at[s.id] > pos ? 2.5 : 1) / wide) : 0);
    if (x < 0) x = weigh(R, list, s => fits(st, s, i, true) && plain(s) ? Math.exp(-Math.abs(L.at[s.id] - pos) / wide) : 0);
    if (x < 0) x = weigh(R, list, s => plain(s) ? 1 / (1 + 3 * count(c.s, s.id)) : 0);
    return list[Math.max(0, x)];
  }

  // A demonstration, a new example, and a second independent attempt after
  // other exercises. Each one uses an ordinary lantern in the current round.
  // Nothing here depends on which position or colour a choice had.
  const shape = e => e.show.join(' ').replace(/[0-9]+/g,'#');
  const numbers = e => (e.show.join(' ').match(/[0-9]+/g)||[]).map(Number);
  const solution = e => e.good.map(i=>String(e.opts[i])).sort().join(',');
  const cleanPlan = (jobs,n) => arr(jobs).filter(j=>j &&
    NAMES[j.lv] && STEP[j.id] && LADDER[j.lv]?.at?.[j.id]!==undefined &&
    [1,2].includes(j.pass) && word(j.shape) && word(j.key) &&
    Array.isArray(j.nums) && j.nums.length<=8 && j.nums.every(Number.isFinite) &&
    Array.isArray(j.avoid) && j.avoid.length<=2 && j.avoid.every(word) &&
    Number.isInteger(j.due) && j.due>=n-16 && j.due<=n+3).slice(-4);

  // Called once on completion. A correction is not an independent success.
  // A failed check can get a second chance later, never an endless chain.
  function practice(st,e,helped) {
    if(!e || !STEP[e.step] || !st.c || LADDER[st.c.l]?.at?.[e.step]===undefined) return;
    const lv=st.c.l;
    // After help with the first groups, keep the rest of this introductory
    // round countable. The following rounds keep the usual full tables.
    if(helped && (lv==='mul'||lv==='dil') && st.l[lv]?.[1]<=ROUND) st.c.small=true;
    if(e.check===2 || (e.check!==1 && !helped)) return;
    const pass=e.check===1 ? 2 : 1;
    const jobs=cleanPlan(st.practice,st.n);
    const job={lv,id:e.step,shape:shape(e),nums:numbers(e),key:twin(e.key),pass,
      avoid:[...(pass===2 && word(e.previous) ? [e.previous] : []),solution(e)],
      due:st.n+(pass===2?2:0)};
    // Keep one immediate request per level, with room for delayed recall.
    st.practice=jobs.filter(j=>j.lv!==lv || j.pass!==pass || (pass===2 && j.id!==e.step));
    st.practice.push(job);
    st.practice=st.practice.slice(-4);
  }

  function countable(q) {
    const small=e=>Math.max(+e[0],e.length>1?calc(...e):0)<=20;
    if(q.k==='cmp') return small(q.l) && small(q.r);
    if(q.k==='pair') return q.total<=20;
    if(q.k==='chain') return result(q)<=20;
    return small([q.a,q.o,q.b]);
  }

  function follow(st,lv,R,i) {
    if(!st.practice?.length) return null;
    const c=st.c;
    st.practice=cleanPlan(st.practice,st.n);
    if(st.f>1 || (c.checks||0)>=3) return null;
    for(const job of st.practice.slice().sort((a,b)=>a.pass-b.pass || a.due-b.due)) {
      if(job.lv!==lv || job.due>st.n) continue;
      const s=STEP[job.id];
      // Preserve variety, especially when the previous item was a retry.
      if(count(c.s,s.id)>=3 || s.id===c.s[i-1] && (s.id===c.s[i-2] || job.pass===2)) continue;
      const queued=st.q.filter(x=>x[2]<ROUND && x[0]!==s.id);
      if(!plain(s)) {
        const past=c.s.filter(id=>!plain(STEP[id])).length;
        const later=queued.filter(x=>!plain(STEP[x[0]])).length;
        if(past+later>=3 || i>=2 && !plain(STEP[c.s[i-1]]) && !plain(STEP[c.s[i-2]])) continue;
      }
      let pick=null, low=Infinity;
      const seen=new Set();
      for(let k=0;k<100;k++) {
        const q=s.raw(R);
        if(!q || c.small && !countable(q)) continue;
        const key=twin(name(q));
        if(key===job.key || seen.has(key) || c.k.includes(key)) continue;
        seen.add(key);
        const {ex}=build(s,q,R,st);
        const answer=solution(ex);
        if(shape(ex)!==job.shape || job.avoid.includes(answer)) continue;
        // A one-digit keypad entry submits immediately. The first digit of
        // the previous result must not solve the next problem by accident.
        if(/^\d+$/.test(answer) && job.avoid.some(v=>v.startsWith(answer))) continue;
        const values=numbers(ex);
        // Keep the operation, the place of the blank and the kind of regrouping.
        if(q.k==='sum' && (q.o===P || q.o===N)) {
          const regroup=([a,b])=>q.o===P ? a%10+b%10>=10 : a%10<b%10;
          if(regroup(job.nums)!==regroup(values)) continue;
        }
        const distance=values.reduce((d,x,j)=>d+Math.abs(x-job.nums[j]),0);
        const same=values.filter((x,j)=>x===job.nums[j]).length;
        if(!distance) continue;
        // Prefer a small, visible change first, then change both numbers.
        let cost=job.pass===1 ? distance - Math.min(same,1)*3 : same*6+Math.abs(distance-4);
        if(st.r.includes(key)) cost+=80;
        if(answer===String(c.a[i-1])) cost+=20;
        if(cost<low) { pick={ex,q,key}; low=cost; }
      }
      st.practice.splice(st.practice.indexOf(job),1);
      // Some lessons always give the same total (e.g. make ten). Never
      // present a repeated answer as evidence of transfer.
      if(!pick) continue;
      const {ex,q,key}=pick;
      ex.check=job.pass;
      let pos=0;
      ex.changed=[];
      ex.show.forEach((token,index)=>{
        const values=token.match(/[0-9]+/g)||[];
        if(values.some((v,j)=>Number(v)!==job.nums[pos+j])) ex.changed.push(index);
        pos+=values.length;
      });
      if(job.pass===1) ex.previous=job.avoid[0];
      if(ex.kind!=='pair' && ex.kind!=='cmp') ex.own=true;
      c.checks=(c.checks||0)+1;
      if(st.q.some(x=>x[0]===s.id)) {
        st.q=st.q.filter(x=>x[0]!==s.id);
        c.b=1;
      }
      c.s.push(s.id); c.k.push(key); c.a.push(result(q));
      st.r.push(key); if(st.r.length>MEM) st.r.shift();
      return ex;
    }
    return null;
  }

  function next(st, lv, R, i) {
    st = mend(st);
    lv = known(lv);
    i = clamp(Math.floor(+i || 0), 0, ROUND - 1);
    if (i === 0 && st.c.s.length || st.c.l !== lv || i > st.c.s.length) start(st, lv);
    const c = st.c, L = LADDER[lv];
    c.s.length = Math.min(c.s.length, i); c.k.length = Math.min(c.k.length, i); c.a.length = Math.min(c.a.length, i);
    let step = null, sign = '';
    c.b = 0;
    const check=follow(st,lv,R,i);
    if(check) return check;
    const due = st.q.findIndex(x => x[2] <= i);
    if (due >= 0 && i > 0) {
      const x = st.q.splice(due, 1)[0], s = STEP[x[0]];
      if(c.checks && !plain(s) && (c.s.filter(id=>!plain(STEP[id])).length>=3 ||
          i>=2 && !plain(STEP[c.s[i-1]]) && !plain(STEP[c.s[i-2]]))) {
        x[2]=ROUND; st.q.push(x);
      }
      else if (st.f > 1 && x[3] === 1) { x[2] = i + 2 < ROUND ? i + 2 : 20; if (L.at[x[0]] <= place(st, lv)[0] + 2) st.q.push(x); }           // two wrong in a row: first something easier
      else if (st.f > 1) { if (i + 1 < ROUND) { x[2] = i + 1; st.q.push(x); } }                                     // the smaller brick waits for a success too
      else { step = s; sign = x[1]; c.b = x[3]; }
    }
    let known1 = null;                                                           // a fact she missed in an earlier round, the very same one
    if (!step && i > 2 && i < 6 && c.f < 2 && st.f < 2) {
      known1 = st.m.find(x => (!c.f || skill(st, x[0]) >= .35) && x[4] <= st.t && (L.at[x[0]] !== undefined) && !c.k.includes(twin(x[1] + x[2] + x[3])) && fits(st, STEP[x[0]], i, true));
      if (known1) { step = STEP[known1[0]]; c.f++; }
    }
    if (!step) step = choose(st, lv, R, i);

    // the numbers: nothing from this round, nothing from the last 60 while the step has room, no answer twice in a row
    const old = new Map();
    st.r.forEach((k, j) => old.set(k, j));
    let best = null, cost = 1e9;
    if (known1) best = sum(known1[1], known1[2], known1[3]);
    for (let t = 0; t < 400 && !known1; t++) {
      const q = draw(step, R), k = twin(name(q));
      let p = c.k.includes(k) ? 1e6 : old.has(k) ? 1e4 + old.get(k) : 0;
      if(c.small && !countable(q)) p+=1e5;
      if (t < 60 && p < 1e4) {
        if (sign && signOf(q) !== sign) p += 40;
        const a = result(q);
        if (a >= 0 && c.a.slice(-3).includes(a)) p += 10;
        if (a === 0 && step.id !== 'd10-zero') p += 20;
      }
      if (p < cost) { cost = p; best = q; }
      if (!cost || t >= 60 && cost < 1e4) break;
    }
    // Some tables only have one small example, e.g. 2 · 10. Switch
    // tables rather than repeating that example or jumping straight to 70.
    if(c.small && !countable(best)) {
      let alt;
      for(const k of mix(R,[2,3,4,5])) {
        const s=STEP[lv+'-'+k];
        if(!s || !fits(st,s,i,true)) continue;
        for(let j=2;k*j<=20;j++) {
          const q=lv==='mul'?sum(j,T,k):sum(k*j,D,k);
          const key=twin(name(q));
          if(c.k.includes(key)) continue;
          const cost=(old.has(key)?5:0)+(c.a.slice(-2).includes(result(q))?3:0)+R();
          if(!alt || cost<alt.cost) alt={s,q,cost};
        }
      }
      if(alt) { step=alt.s;best=alt.q;known1=null;c.b=0; }
    }
    const b = build(step, best, R, st), key = twin(b.ex.key);
    if (b.rank >= 0) st.k = st.k.map((x, j) => r2(x * .95 + (j === b.rank ? 1 : 0)));
    st.r.push(key);
    if (st.r.length > MEM) st.r.splice(0, st.r.length - MEM);
    if (known1) b.ex.again = true;
    else { const x = st.s[step.id]; if (step.kind === 'sum' && !c.b && i > 1 && c.o < 2 && !st.f && x && x[0] >= .85 && x[3] > 3) { b.ex.own = true; c.o++; } }   // she writes the answer herself
    c.s.push(step.id); c.k.push(key); c.a.push(result(best));
    return b.ex;
  }
  const name = q => q.k === 'sum' ? q.a + q.o + q.b
    : q.k === 'gap' ? (q.hole ? q.a : '?') + q.o + (q.hole ? '?' : q.b) + '=' + calc(q.a, q.o, q.b)
    : q.k === 'cmp' ? q.l.join('') + '?' + q.r.join('')
    : q.k === 'pair' ? q.x + P + q.y + '=' + q.total : q.a + q.rest.join('');
  const signOf = q => q.k === 'sum' || q.k === 'gap' ? q.o : '';
  const result = q => q.k === 'sum' ? calc(q.a, q.o, q.b) : q.k === 'gap' ? (q.hole ? q.b : q.a) : q.k === 'chain' ? q.rest.reduce((v, x, i) => i % 2 ? calc(v, q.rest[i - 1], x) : v, q.a) : -1;

  // ---------- after an answer ----------
  function mark(st, ex, ok, sec, aided) {
    st = mend(st);
    const s = ex && STEP[ex.step];
    if (!s) return st;
    ok = !!ok;
    aided = ok && !!aided;                                                       // right, but only with the picture: nothing is proven yet
    sec = typeof sec === 'number' && sec >= 0 && isFinite(sec) ? sec : s.sec * 1.5;
    if (ex.own) sec = Math.max(0, sec - 3);
    const quick = sec <= s.sec, slow = sec > s.sec * 3;
    st.n++;
    const x = st.s[s.id] || (st.s[s.id] = [ok && !aided ? .55 : .3, 0, 0, 0]);
    if (!aided) x[0] = r2(clamp(x[0] + ((ok ? quick ? 1 : slow ? .88 : .94 : 0) - x[0]) * .42, 0, 1));
    x[1] = Math.min(999, x[1] + 1);
    if (ok && !aided) { x[2] = Math.min(x[1], x[2] + 1); x[3] = Math.min(x[1], x[3] + 1); }
    remember(st, s, ex, ok, aided);

    const lv = st.c.l, L = LADDER[lv], p = place(st, lv), at = L.at[s.id], i = Math.max(0, st.c.s.length - 1), big = lv === 'mix' ? 2.5 : 1;
    p[1]++;
    if (!aided) p[2] = r2(p[2] + ((ok ? 1 : 0) - p[2]) * .06);
    if (aided) {
      st.f = 0; st.g = 0;
      if (at !== undefined && at > p[0] - 2 * big) p[0] -= .2 * big;
    } else if (ok) {
      st.f = 0;
      st.g++;
      if (at !== undefined) {
        let up = quick ? .8 + (st.g > 4 ? .7 : st.g > 2 ? .4 : 0) : slow ? .2 : .45 + (st.g > 3 ? .2 : 0);
        if (at < p[0] - 2.5 * big) up *= .4;                                     // an easy one says little
        p[0] += up * big * (heavy(p) ? .6 : 1);
      }
    } else {
      st.f = Math.min(9, st.f + 1);
      st.g = 0;
      if (at !== undefined) {
        const low = at < p[0] - 1.5 * big;                                       // a slip on something easy says little too, the first time
        p[0] -= [low ? .5 : 1.2, 2, 2.6][Math.min(3, st.f) - 1] * big;
        if (st.f > 1) p[0] = Math.min(p[0], at + big);
      }
      back(st, s, ex, i);
    }
    p[0] = r2(clamp(p[0], 0, L.list.length - 1));
    p[3] = r2(Math.max(p[3], raw(st, lv)));
    return st;
  }
  // a fact missed once is asked again as it was: in the next round, then two or three rounds later
  function remember(st, s, ex, ok, aided) {
    if (!fact(s) || !Array.isArray(ex.show)) return;
    const a = +ex.show[0], o = ex.show[1], b = +ex.show[2], k = twin(a + o + b), j = st.m.findIndex(x => twin(x[1] + x[2] + x[3]) === k);
    if (ok) {
      if (j < 0) return;
      const x = st.m[j];
      if (!aided && ++x[5] > 1) st.m.splice(j, 1); else x[4] = st.t + 2 + (st.n & 1);
    } else {
      if (j >= 0) st.m.splice(j, 1);
      st.m.push([s.id, a, o, b, st.t + (skill(st, s.id) < .2 ? 2 : 1), 0]);                  // a step that fails every time: not twice in every round
      if (st.m.length > 6) st.m.shift();
    }
  }
  // a mistake comes back 2 or 3 examples later in other numbers; if that goes wrong too, the smaller brick under it comes instead
  function back(st, s, ex, i) {
    const again = st.c.b === 1, o = Array.isArray(ex.show) ? ex.show[1] : '';
    const id = again ? s.pre : s.id;
    if (st.c.b === 2 || !id || st.q.length > 2 || st.q.some(x => x[0] === id)) return;
    const c = st.c, t = STEP[id];
    if (again && (!plain(t) && c.s.filter(x => !plain(STEP[x])).length + st.q.filter(x => !plain(STEP[x[0]])).length > 1 || count(c.s, id) > 1)) return;
    const free = d => !st.q.some(x => x[2] === d);
    const a = i + 2 + (st.n & 1), b = i + 5 - (a - i);
    const d = a < ROUND && free(a) || b >= ROUND && free(a) ? a : free(b) ? b : a;
    st.q.push([id, !again && word(o) && o !== '?' && (ex.kind === 'sum' || ex.kind === 'gap') ? o : '', d, again ? 2 : 1]);
  }

  // ---------- how far she is ----------
  function raw(st, lv) {
    const p = st.l[lv];
    if (!p || !p[1]) return 0;
    if (lv === 'mix') return Math.min(1, p[1] / 48) * clamp((p[2] - .45) / .33, 0, 1);
    const L = LADDER[lv];
    let a = 0, b = 0;
    LIST[lv].forEach(s => { const far = L.at[s.id] < p[0] - 4, x = st.s[s.id]; a += s.w * (x ? far && x[3] && x[0] > .7 ? Math.max(.95, credit(st, s.id)) : credit(st, s.id) : far ? .7 : L.at[s.id] < p[0] - 1 ? .5 : 0); b += s.w; });
    const v = Math.min(1, a / b / .88);
    return lv === 'd100' && !core(st) ? Math.min(.97, v) : v;
  }
  function part(st, lv) { st = mend(st); const p = st.l[known(lv)]; return p ? clamp(p[3], 0, 1) : 0; }        // the best so far: the picture never goes back
  const done = (st, lv) => part(st, lv) >= 1;
  const after = lv => { const k = Object.keys(NAMES); return k[Math.min(k.length - 1, Math.max(0, k.indexOf(lv)) + 1)]; };

  return { LEVELS, fresh, fix, start, next, mark, practice, part, done, after };
})();
