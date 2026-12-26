// Test of a/02-math.js:  node tools/math.mjs [examples per child and level, 9000] [rounds to print, 2]
import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../a/02-math.js', import.meta.url), 'utf8');
if (/Math\.random|\bDate\b|document|window|import |require/.test(src)) throw new Error('forbidden word in 02-math.js');
const load = () => new Function(src + '\nreturn Sums;')();
const Sums = load();
const PER = +process.argv[2] || 9000, SHOW = process.argv[3] === undefined ? 2 : +process.argv[3];
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

const errors = new Map();
const err = (what, info) => { const e = errors.get(what) || { n: 0, info }; e.n++; errors.set(what, e); };

// ---------- arithmetic of its own, from the tokens ----------
function value(tokens) {
  const t = tokens.join(' ').split(' '), nums = [], ops = [];
  for (const x of t) {
    if (/^\d+$/.test(x)) { nums.push(Number(x)); while (ops.length && '·:'.includes(ops[ops.length - 1])) { const o = ops.pop(), b = nums.pop(), a = nums.pop(); nums.push(o === '·' ? a * b : a / b); } }
    else if (/^[+−·:]$/.test(x)) ops.push(x); else return NaN;
  }
  if (nums.length !== ops.length + 1) return NaN;
  return ops.reduce((v, o, i) => o === '+' ? v + nums[i + 1] : v - nums[i + 1], nums[0]);
}
const nums = l => l.join(' ').split(' ').filter(x => /^\d+$/.test(x)).map(Number);
const holds = full => {
  const i = full.findIndex(x => '<=>'.includes(x));
  if (i < 0) return false;
  const a = value(full.slice(0, i)), b = value(full.slice(i + 1));
  return full[i] === '<' ? a < b : full[i] === '>' ? a > b : a === b;
};
const TWIN = k => {
  const flip = s => s.includes('−') || s.includes(':') ? s : s.includes('+') ? s.split('+').sort().join('+') : s.split('·').sort().join('·');
  if (k.includes('=')) return flip(k.split('=')[0]) + '=' + k.split('=')[1];
  return k.includes('?') ? k.split('?').map(flip).sort().join('?') : flip(k);
};
const BOUND = { d10: 10, d20: 20, d100: 100, mul: 100, dil: 100 };
const IDS = Sums.LEVELS.map(l => l.id), STEPS = new Map();
Sums.LEVELS.forEach(l => l.steps.forEach(s => STEPS.set(s.id, s)));

// how many different examples a step has
const ROOM = new Map();
{ const R = rng(5); for (const [id, s] of STEPS) { const set = new Set(); for (let i = 0; i < 6000; i++) set.add(TWIN(s.make(R).key)); ROOM.set(id, set); } }

const stat = {}, fresh = () => ({ n: 0, four: 0, pos: [0, 0, 0, 0], rank: [0, 0, 0, 0], cmp: [0, 0, 0], pairAt: [0, 0, 0, 0, 0], keys: new Set(), kinds: {}, steps: {}, digit: [0, 0], tens: [0, 0], alone: 0 });
function check(ex, lv) {
  const s = stat[lv] = stat[lv] || fresh(), info = ex.step + ' ' + ex.show.join(' ') + ' | ' + ex.opts.join(' ') + ' | ' + ex.good;
  const bad = w => err(w, info), step = STEPS.get(ex.step), own = ex.step.split('-')[0], top = BOUND[own];
  s.n++; s.keys.add(ex.key); s.kinds[ex.kind] = (s.kinds[ex.kind] || 0) + 1; s.steps[ex.step] = (s.steps[ex.step] || 0) + 1;
  if (!step) bad('unknown step');
  if (step.kind !== ex.kind) bad('kind of the step');
  if (!holds(ex.full)) bad('WRONG ANSWER');
  let g = 0;
  const filled = ex.show.map(t => t === '?' ? ex.opts[ex.good[g++]] : t);
  if (g !== ex.good.length || filled.join() !== ex.full.join()) bad('full is not show with the answer');
  if (new Set(ex.opts).size !== ex.opts.length) bad('options repeat');
  if (ex.opts.length !== { cmp: 3, pair: 5 }[ex.kind] && ex.opts.length !== 4) bad('number of options');
  const all = nums(ex.full), left = nums(ex.full.slice(0, Math.max(1, ex.full.findIndex(x => '<=>'.includes(x)))));
  if (all.some(x => x < 0 || x > top || x % 1)) bad('out of bounds');
  if (/[-*x/]/.test(ex.show.join('').replace('?', ''))) bad('wrong sign');
  if (own === 'dil' && all.includes(0)) bad('zero in division');
  if (!['d10-zero', 'mul-one', 'dil-one'].includes(ex.step)) {
    if (left.slice(0, 9).includes(0) || ex.kind === 'gap' && +ex.opts[ex.good[0]] === 0) bad('trivial zero');
    if ((own === 'mul' || own === 'dil') && ex.kind !== 'chain' && ex.show.some((x, i) => i < 3 && (ex.kind === 'cmp' ? / /.test(x) && x.split(' ').includes('1') : x === '1'))) bad('trivial one');
  }
  // every step gives what it promises
  if (ex.kind === 'sum') {
    const [a, b] = nums(ex.full), c = +ex.full[4], o = ex.full[1], u = (a % 10) + (b % 10), ok = {
      'd10-add5': c <= 5, 'd10-sub5': a <= 5, 'd10-ten': o === '+' ? c === 10 : a === 10,
      'd20-over': u >= 10, 'd20-nine': u >= 10, 'd20-back': a % 10 < b, 'd20-one': o === '+' ? u < 10 : a % 10 >= b, 'd20-full': o === '+' ? c === 20 : a === 20,
      'd100-tens': a % 10 + b % 10 + c % 10 === 0, 'd100-one': o === '+' ? u < 10 : a % 10 >= b, 'd100-full': o === '+' ? c % 10 === 0 : a % 10 === 0 && b < 10,
      'd100-over': u > 10 && Math.min(a, b) < 10, 'd100-under': a % 10 < b && b < 10, 'd100-more': a % 10 === 0 || b % 10 === 0,
      'd100-two': (o === '+' ? u < 10 : a % 10 >= b % 10) && a > 9 && b > 9, 'd100-carry': u >= 10 && a > 9 && b > 9, 'd100-borrow': a % 10 < b % 10 && b > 9, 'd100-hundred': o === '+' ? c === 100 : a === 100 }[ex.step];
    if (ok === false) bad('step does not keep its promise');
  }
  const h = ex.help, hv = { add: () => h.a + h.b, sub: () => h.a - h.b, gapadd: () => h.total - h.a, gapsub: () => h.total - h.left, mul: () => h.rows * h.cols, div: () => h.total / h.by }[h && h.t];
  if (ex.kind === 'cmp') { const i = ex.show.indexOf('?'); if (h.t !== 'cmp' || h.a !== value(ex.show.slice(0, i)) || h.b !== value(ex.show.slice(i + 1))) bad('help'); s.cmp[ex.good[0]]++; if (ex.opts.join('') !== '<=>') bad('cmp options'); }
  else if (ex.kind === 'pair') {
    if (h.t !== 'pair' || h.total !== +ex.show[4]) bad('help');
    let fit = 0; ex.opts.forEach((x, i) => ex.opts.forEach((y, j) => { if (i < j && +x + +y === h.total) fit++; }));
    if (fit !== 1 || ex.good.length !== 2) bad('more or fewer than one pair');
    ex.good.forEach(i => s.pairAt[i]++);
  } else {
    if (!hv || hv() !== +ex.opts[ex.good[0]]) bad('help');
    if (ex.good.length !== 1) bad('good');
    ex.opts.forEach((x, i) => { if (!/^\d+$/.test(x)) bad('option is not a number'); if (i !== ex.good[0] && holds(ex.show.map(t => t === '?' ? x : t))) bad('two right options'); });
    const v = ex.opts.map(Number), a = v[ex.good[0]], w = v.filter(x => x !== a), rank = v.filter(x => x < a).length;
    s.four++; s.pos[ex.good[0]]++; s.rank[rank]++;
    // guessing by the most frequent last digit or tens digit
    for (const [f, box] of [[x => x % 10, s.digit], [x => Math.floor(x / 10), s.tens]]) {
      const c = v.map(x => v.filter(y => f(y) === f(x)).length), m = Math.max(...c);
      if (m > 1 && m < 4) { box[1]++; box[0] += c[ex.good[0]] === m ? 1 / c.filter(x => x === m).length : 0; }
    }
    if (w.every(x => x % 10 !== 0) && a % 10 === 0 || w.every(x => x % 2 !== a % 2)) s.alone++;
    if (w.some(x => x > BOUND[own] + 10)) bad('absurd option');
  }
}

// ---------- children: chance of being right, and seconds ----------
const hardness = id => { const l = Sums.LEVELS.find(l => l.id === id.split('-')[0]); return l.steps.findIndex(s => s.id === id); };
const crossing = ex => { const f = nums(ex.full), o = ex.full[1]; return f[0] > 9 | f[1] > 9 && ex.kind !== 'cmp' && (o === '+' ? f[0] % 10 + f[1] % 10 > 10 : o === '−' && f[0] % 10 < f[1] % 10 && f[0] % 10 > 0); };
const KIDS = {
  quick: { p: () => 1, sec: () => 4 },
  slow: { p: () => 1, sec: () => 40 },
  wrong: { p: () => 0, sec: () => 3 },
  taps: { p: ex => ex.kind === 'cmp' ? 1 / 3 : ex.kind === 'pair' ? .1 : .25, sec: () => 1.5 },
  '80%': { p: () => .8, sec: R => 4 + R() * 14 },
  'no carry': { p: ex => crossing(ex) ? .1 : .95, sec: () => 6 },
};
const broken = [undefined, null, 7, 'x{', '{"v":1}', [], {}, { v: 1, n: 'a', s: { 'd100-carry': 'x', zz: [1] }, l: { d100: ['NaN', -5, null, 9], mix: 3 }, r: [1, null, 'x'.repeat(900)], q: [['nope', 1], 5, ['d100-over', null, -4, 9]], c: { l: 'zz', s: [1], k: 4 }, k: [NaN], f: -3, g: Infinity },
  { v: 1, n: 5, s: {}, l: { d100: [900, 1, 1, 1] }, r: Array(5000).fill('1+1'), q: Array(99).fill(['d100-carry', '+', 1, 1]), c: { l: 'd100', s: Array(50).fill('d100-carry'), k: [], a: [] }, k: [0, 0, 0, 0], f: 0, g: 0 }];

const canon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort((a, b) => a[0] < b[0] ? -1 : 1)) : v);
let total = 0, biggest = 0, retries = 0, missed = 0, roomBad = 0;
const table = [], runs = {};
const line = (ex, ok) => `${ok ? ' ' : '✗'} ${ex.show.join(' ')}`.padEnd(24) + `${ex.opts.map((o, i) => ex.good.includes(i) ? `[${o}]` : o).join('  ')}`.padEnd(26) + ex.step;
function play(kid, lv, count, seed, st, say) {
  const R = rng(seed), K = KIDS[kid], res = { right: 0, n: 0, odd: 0, path: [], diff: 0, doneAt: 0 };
  let recent = st.r ? st.r.slice() : [], owed = [], wrongRow = 0;
  for (let r = 0; r < count / 8; r++) {
    Sums.start(st, lv);
    const keys = new Set(), steps = [], kinds = [];
    if (say && r < say) console.log(`\n  ${lv}, ${kid}, round ${r + 1}`);
    for (let i = 0; i < 8; i++) {
      const ex = Sums.next(st, lv, R, i), t = TWIN(ex.key), ok = R() < K.p(ex, R);
      check(ex, lv); total++; res.n++; res.right += ok;
      if (keys.has(t)) err('repeat in a round', kid + ' ' + lv + ' ' + ex.key);
      if (recent.includes(t) && [...ROOM.get(ex.step)].some(k => !recent.includes(k))) { roomBad++; if (roomBad > total * .001) err('repeat within 60 though there was room', ex.step + ' ' + ex.key); }
      keys.add(t); recent.push(t); if (recent.length > 60) recent.shift();
      // a single mistake comes back 2 or 3 examples later: the same step, another example
      owed.forEach(o => o.age++);
      owed = owed.filter(o => { if (o.step === ex.step && o.age >= 2) { retries++; if (o.key === t) err('the same example came back', t); return false; } if (o.age >= 3) { missed++; err('a mistake did not come back', `${kid} ${lv} ${o.step} at ${o.i}`); return false; } return true; });
      if (ok) wrongRow = 0; else {
        wrongRow++;
        if (wrongRow > 1) owed = []; else if (!st.c.b && !owed.some(o => o.step === ex.step)) owed.push({ step: ex.step, key: t, age: 0, i });
      }
      steps.push(ex.step); kinds.push(ex.kind);
      if (r < 12) res.path.push([ex.step, ok]);
      if (say && r < say) console.log('  ' + line(ex, ok));
      Sums.mark(st, ex, ok, K.sec(R));
    }
    if (new Set(steps).size < 3) err('fewer than 3 steps in a round', kid + ' ' + lv + ' ' + steps);
    if (kinds.filter(k => k !== 'sum').length > 3) err('more than 3 not plain in a round', kid + ' ' + lv + ' ' + steps);
    if (steps.some((s, i) => s === steps[i + 1] && s === steps[i + 2])) err('three of a step in a row', steps.join());
    if (kinds.some((s, i) => s !== 'sum' && s === kinds[i + 1] && s === kinds[i + 2])) err('three of a kind in a row', steps.join());
    biggest = Math.max(biggest, JSON.stringify(st).length);
    if (!res.doneAt && Sums.done(st, lv)) res.doneAt = r + 1;
    const p = Sums.part(st, lv); if (!(p >= 0 && p <= 1)) err('part', p);
    if (r % 50 === 9) { const f = Sums.fix(JSON.stringify(st)); if (canon(f) !== canon(st)) err('fix changes a healthy state', lv); if (r % 100 === 9) { Object.keys(st).forEach(k => delete st[k]); Object.assign(st, f); } }
  }
  res.part = Sums.part(st, lv);
  return res;
}
let seed = 1;
const SEE = { 'quick d100': 1, '80% d100': 1, 'no carry d100': 1, 'wrong d100': 1, '80% d10': 1, '80% d20': 1, '80% mul': 1, '80% dil': 1, '80% mix': 1 };
for (const kid of Object.keys(KIDS)) for (const lv of IDS) {
  const st = Sums.fresh();
  const r = play(kid, lv, PER, seed++, st, SHOW && SEE[kid + ' ' + lv] ? SHOW : 0);
  table.push([kid, lv, Math.round(100 * r.right / r.n) + '%', r.doneAt || '-', r.part.toFixed(2)]);
  runs[kid + lv] = r;
}
// one child wandering through all the levels, then "everything together"
{ const st = Sums.fresh(), R = rng(77); for (let i = 0; i < 300; i++) play('80%', IDS[Math.floor(R() * 6)], 16, 900 + i, st, 0); const m = play('80%', 'mix', 800, 3, st, SHOW ? 1 : 0); const own = m.path.reduce((a, [s]) => { const k = s.split('-')[0]; a[k] = (a[k] || 0) + 1; return a; }, {}); console.log('\n  mix after all levels, share by level in 12 rounds:', JSON.stringify(own)); }
// damaged states: through fix and straight into the game
broken.forEach((b, i) => IDS.forEach(lv => {
  const f = Sums.fix(b); if (f.r.length > 60 || JSON.stringify(f).length > 6000) err('fix leaves too much', i);
  play('80%', lv, 80, 50 + i, f, 0);
  const raw = b && typeof b === 'object' && !Array.isArray(b) ? JSON.parse(JSON.stringify(b)) : null;
  if (raw) play('80%', lv, 80, 70 + i, raw, 0); else { const R = rng(3); for (let j = 0; j < 8; j++) check(Sums.next(b, lv, R, j), lv); Sums.mark(b, null, 1, 2); Sums.part(b, lv); Sums.done(b, lv); }
}));
{ const st = Sums.fresh(), R = rng(9); Sums.mark(st, { step: 'zz' }, true, 1); Sums.mark(st, undefined, true, NaN); for (const i of [3, 3, 0, 0, 9, -1, undefined, 5]) check(Sums.next(st, 'zz', R, i), 'd100'); Sums.next(st, 'd100', () => 1, 0); Sums.next(st, 'd100', () => .999999, 1); }
// the same R gives the same examples
{ const go = () => { const S = load(), st = S.fresh(), R = rng(42), o = []; for (let r = 0; r < 40; r++) { S.start(st, IDS[r % 6]); for (let i = 0; i < 8; i++) { const ex = S.next(st, IDS[r % 6], R, i); o.push(ex); S.mark(st, ex, R() < .8, 5); } } return JSON.stringify([o, st]); }; if (go() !== go()) err('not deterministic', ''); }

// speed: 400 new children each
const speed = (kid, lv, f) => { const a = []; for (let i = 0; i < 400; i++) a.push(f(play(kid, lv, 96, 5000 + i, Sums.fresh(), 0).path)); a.sort((x, y) => x - y); return `half by ${a[200]}, nine in ten by ${a[360]}, last ${a[399]}`; };
const HARD = ['d100-carry', 'd100-borrow', 'd100-hundred', 'd100-gap2', 'd100-pair'];
const reach = path => { const i = path.findIndex(x => HARD.includes(x[0])); return i < 0 ? 999 : i + 1; };
console.log('\n  quick child meets the first hard step of d100 at example:', speed('quick', 'd100', reach));
console.log('  80% child:', speed('80%', 'd100', reach));
// a child at the edge of d100 who suddenly fails: how the difficulty falls
{ let first = 0, after = [0, 0, 0], n = 0, lower = 0; const L = ['d20', 'd100'].flatMap(l => Sums.LEVELS.find(x => x.id === l).steps.map(s => s.id));
  for (let k = 0; k < 500; k++) { const st = Sums.fresh(), R = rng(8000 + k); for (let r = 0; r < 3; r++) { Sums.start(st, 'd100'); for (let i = 0; i < 8; i++) { const ex = Sums.next(st, 'd100', R, i), fail = r === 2 && i > 2; const d = L.indexOf(ex.step); if (r === 2 && i === 3) { first = d; n++; } if (r === 2 && i > 3 && i < 7) { after[i - 4] += first - d; if (i === 6 && d < first) lower++; } Sums.mark(st, ex, !fail, 5); } } }
  console.log(`  after mistakes in a row the next examples are easier by ${after.map(x => (x / n).toFixed(1)).join(', ')} steps; the third is easier in ${Math.round(100 * lower / n)}%`); }
{ const from = [0, 0], n = [0, 0]; for (let k = 0; k < 300; k++) { const p = play('no carry', 'd100', 96, 9100 + k, Sums.fresh(), 0).path; p.slice(32).forEach(([s, ok]) => { n[0]++; from[0] += ok; if (HARD.slice(0, 2).concat('d100-over', 'd100-under').includes(s)) n[1]++; }); } console.log(`  child who cannot carry: right in ${Math.round(100 * from[0] / n[0])}%, crossing steps are ${Math.round(100 * n[1] / n[0])}% of the examples (rounds 5 to 12)`); }

const pc = (a, n) => a.map(x => (100 * x / n).toFixed(1)).join(' ');
console.log('\nlevel      n   place 1-4            by size 1-4          middle  digit/tens guess  alone  signs < = >      pair 1-5                different  kinds');
for (const lv of IDS) {
  const s = stat[lv], c = s.cmp.reduce((a, b) => a + b), p = s.pairAt.reduce((a, b) => a + b);
  console.log(lv.padEnd(5), String(s.n).padStart(6), pc(s.pos, s.four), '|', pc(s.rank, s.four), '|', (50 * (s.rank[1] + s.rank[2]) / s.four).toFixed(1) + '%', '|', (100 * s.digit[0] / s.digit[1]).toFixed(0) + '%', (100 * s.tens[0] / s.tens[1]).toFixed(0) + '%', '|', (100 * s.alone / s.four).toFixed(1) + '%', '|', pc(s.cmp, c), '|', pc(s.pairAt, p), '|', s.keys.size, '|', Object.entries(s.kinds).map(([k, v]) => k + ' ' + (100 * v / s.n).toFixed(0)).join(', '));
}
console.log('\nright / mastered in round / part');
for (const kid of Object.keys(KIDS)) console.log(' ', kid.padEnd(9), table.filter(t => t[0] === kid).map(t => `${t[1]} ${t[2]} ${t[3]} ${t[4]}`).join(' | '));
console.log('\nshare of each step (all children together), and how many different examples it has');
for (const lv of IDS.slice(0, 5)) console.log(' ', lv + ':', Sums.LEVELS.find(l => l.id === lv).steps.map(s => `${s.id.split('-')[1]} ${(100 * (stat[lv].steps[s.id] || 0) / stat[lv].n).toFixed(1)}% (${ROOM.get(s.id).size})`).join(', '));
console.log(`\n${total} examples, largest state ${biggest} characters, ${retries} mistakes came back in time, ${missed} did not; within 60 though there was room: ${roomBad}`);
for (const lv of IDS) { const s = stat[lv]; [...s.pos, ...s.rank].forEach(x => { if (Math.abs(x / s.four - .25) > .04) err('uneven place or size', lv + ' ' + pc(s.pos, s.four) + ' | ' + pc(s.rank, s.four)); }); }
if (total < 3e5) err('too few examples', total);
if (biggest > 6000) err('state too big', biggest);
if (errors.size) { console.log('\nERRORS'); for (const [k, e] of errors) console.log(' ', k, e.n, '| e.g.', e.info); process.exitCode = 1; } else console.log('ALL GOOD');
