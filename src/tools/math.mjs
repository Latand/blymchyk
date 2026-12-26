// Test of a/02-math.js:  node tools/math.mjs            everything, the parts side by side
//                        node tools/math.mjs PART [examples per child, 6000] [rounds to print, 2]     PART: d10 d20 d100 mul dil mix, kids (whole ways of children), rest (damaged and old states and so on)
import { readFileSync } from 'node:fs'; import { spawn } from 'node:child_process';
const PARTS = ['d100', 'mix', 'mul', 'd20', 'dil', 'd10', 'kids', 'rest'], PART = process.argv[2];
if (!PARTS.includes(PART)) {
  const todo = PARTS.slice(), out = {}; let bad = 0, sum = 0;
  const work = async () => { for (let p; (p = todo.shift());) await new Promise(ok => { let o = ''; const c = spawn(process.execPath, [new URL(import.meta.url).pathname, p, ...process.argv.slice(2)]); c.stdout.on('data', d => { o += d; }); c.stderr.on('data', d => { o += d; }); c.on('close', code => { out[p] = o; if (code) bad++; ok(); }); }); };
  await Promise.all([1, 2, 3, 4].map(work));
  for (const p of PARTS) { console.log(`\n===== ${p} =====\n${out[p]}`); sum += +(out[p].match(/(\d+) examples,/) || [])[1] || 0; }
  if (sum < 3e5) { bad++; console.log('too few examples'); }
  console.log(bad ? `\n${bad} PARTS FAILED` : `\nALL ${PARTS.length} PARTS GOOD, ${sum} examples`); process.exit(bad ? 1 : 0);
}
const src = readFileSync(new URL('../a/02-math.js', import.meta.url), 'utf8');
if (/Math\.random|\bDate\b|document|window|import |require/.test(src)) throw new Error('forbidden word in 02-math.js');
const load = () => new Function(src + '\nreturn Sums;')();
const Sums = load();
const PER = +process.argv[3] || 6000, SHOW = process.argv[4] === undefined ? 2 : +process.argv[4];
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
const IDS = Sums.LEVELS.map(l => l.id), STEPS = new Map(), MINE = IDS.filter(x => x === PART);
Sums.LEVELS.forEach(l => l.steps.forEach(s => STEPS.set(s.id, s)));

// how many different examples a step has
const ROOM = new Map();
{ const R = rng(5); for (const [id, s] of STEPS) { const set = new Set(); for (let i = 0; i < 6000; i++) set.add(TWIN(s.make(R).key)); ROOM.set(id, set); } }

const stat = {}, fresh = () => ({ n: 0, four: 0, pos: [0, 0, 0, 0], rank: [0, 0, 0, 0], cmp: [0, 0, 0], pairAt: [0, 0, 0, 0, 0], keys: new Set(), kinds: {}, steps: {}, digit: [0, 0], tens: [0, 0], both: [0, 0], must: [0, 0], family: 0, alone: 0, own: 0, again: 0 });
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
  // the ten is really gone through on the way
  if (ex.step === 'd100-via') { const v = nums(ex.full); if ((ex.full[1] === '+' ? v[0] + v[1] : v[0] - v[1]) % 10 || v[2] > 9) bad('step does not keep its promise'); }
  if (ex.own) { s.own++; if (ex.kind !== 'sum') bad('own answer in a wrong kind'); }
  if (ex.again) s.again++;
  if (ex.kind === 'sum' && ex.full[1] === '·' && (ex.help.rows !== +ex.full[2] || ex.help.cols !== +ex.full[0])) bad('rows and columns');
  if (ex.kind === 'chain' && ex.help.t !== 'mul') { const f = ex.help.first, v = f && value([f.a, f.o, f.b].map(String)); if (!f || f.a !== +ex.show[0] || f.o !== ex.show[1] || f.b !== +ex.show[2] || v !== ex.help.a || ex.help.b !== +ex.show[4] || ex.help.t !== (ex.show[3] === '+' ? 'add' : 'sub')) bad('first part of the help'); }
  if (ex.kind === 'cmp') for (const [t, e, v] of [[ex.show[0], ex.help.l, ex.help.a], [ex.show[2], ex.help.r, ex.help.b]]) if (/ /.test(t) ? !e || [e.a, e.o, e.b].join(' ') !== t || value([t]) !== v : e !== null) bad('sides of the comparison');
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
    // the number with neighbours 1 and 10 away; the number with most neighbours of any kind
    if (own === 'd100' && !ex.step.endsWith('tens')) {
      const nb = v.map(x => (v.some(y => Math.abs(x - y) === 1) ? 1 : 0) + (v.some(y => Math.abs(x - y) === 10) ? 1 : 0)), m = Math.max(...nb);
      if (nb.filter(x => x === 2).length === 1) { s.both[1]++; if (nb[ex.good[0]] === 2) s.both[0]++; }
      s.family += nb[ex.good[0]] === m ? 1 / nb.filter(x => x === m).length : 0; s.famN = (s.famN || 0) + 1;
    }
    // the mistake of crossing the ten is there to be made
    if (['d100-over', 'd100-carry', 'd100-hundred', 'd100-under', 'd100-borrow'].includes(ex.step)) {
      const [x, y] = nums(ex.full), plus = ex.full[1] === '+'; s.must[1]++;
      if (plus ? v.includes(a - 10) : v.includes(a + 10) || v.includes((Math.floor(x / 10) - Math.floor(y / 10)) * 10 + y % 10 - x % 10)) s.must[0]++;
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
  helped: { p: () => 1, sec: () => 20, aided: true },
  'no carry': { p: ex => crossing(ex) ? .1 : .95, sec: () => 6 },
};
const broken = [undefined, null, 7, 'x{', '{"v":1}', [], {}, { v: 1, n: 'a', s: { 'd100-carry': 'x', zz: [1] }, l: { d100: ['NaN', -5, null, 9], mix: 3 }, r: [1, null, 'x'.repeat(900)], q: [['nope', 1], 5, ['d100-over', null, -4, 9]], c: { l: 'zz', s: [1], k: 4 }, k: [NaN], f: -3, g: Infinity },
  { v: 1, n: 5, s: {}, l: { d100: [900, 1, 1, 1] }, r: Array(5000).fill('1+1'), q: Array(99).fill(['d100-carry', '+', 1, 1]), c: { l: 'd100', s: Array(50).fill('d100-carry'), k: [], a: [] }, k: [0, 0, 0, 0], f: 0, g: 0 }];

const canon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort((a, b) => a[0] < b[0] ? -1 : 1)) : v);
let total = 0, biggest = 0, retries = 0, missed = 0, roomBad = 0;
const table = [], runs = {};
const line = (ex, ok) => `${ok ? ' ' : '✗'} ${ex.show.join(' ')}`.padEnd(24) + `${ex.opts.map((o, i) => ex.good.includes(i) ? `[${o}]` : o).join('  ')}`.padEnd(26) + ex.step + (ex.own ? '  ✎' : '') + (ex.again ? '  ↺' : '');
function play(kid, lv, count, seed, st, say) {
  const R = rng(seed), K = KIDS[kid], res = { right: 0, n: 0, odd: 0, path: [], diff: 0, doneAt: 0 };
  let recent = st.r ? st.r.slice() : [], owed = [], wrongRow = 0; const lost = new Map(); (st.m || []).forEach(x => Array.isArray(x) && lost.set(TWIN(x[1] + x[2] + x[3]), 0));
  for (let r = 0; r < count / 8; r++) {
    Sums.start(st, lv);
    const keys = new Set(), steps = [], kinds = []; let own = 0;
    if (say && r < say) console.log(`\n  ${lv}, ${kid}, round ${r + 1}`);
    for (let i = 0; i < 8; i++) {
      const ex = Sums.next(st, lv, R, i), t = TWIN(ex.key), ok = R() < K.p(ex, R);
      check(ex, lv); total++; res.n++; res.right += ok;
      if (keys.has(t)) err('repeat in a round', kid + ' ' + lv + ' ' + ex.key);
      if (ex.own) { own++; if (i < 2 || own > 2 || st.c.b || ex.again) err('own answer out of place', ex.key); }
      if (ex.again) { if (!lost.has(t) || i < 3 || i > 5) err('a fact came back wrongly', ex.key + ' at ' + i); else { res.back = (res.back || 0) + 1; if (lost.get(t)) (res.gap = res.gap || []).push(r - lost.get(t) + 1); } }
      if (!ex.again && recent.includes(t) && [...ROOM.get(ex.step)].some(k => !recent.includes(k))) { roomBad++; if (roomBad > total * .001) err('repeat within 60 though there was room', ex.step + ' ' + ex.key); }
      keys.add(t); recent.push(t); if (recent.length > 60) recent.shift();
      // a single mistake comes back 2 or 3 examples later: the same step, another example
      owed.forEach(o => o.age++);
      owed = owed.filter(o => { if (o.step === ex.step && o.age >= 2) { retries++; if (o.key === t) err('the same example came back', t); return false; } if (o.age >= 3) { missed++; err('a mistake did not come back', `${kid} ${lv} ${o.step} at ${o.i}`); return false; } return true; });
      if (!ok && ex.kind === 'sum' && !ex.step.startsWith('d100') && !['d10-zero', 'mul-one', 'dil-one'].includes(ex.step)) lost.set(t, r + 1);
      if (ok) wrongRow = 0; else {
        wrongRow++;
        if (wrongRow > 1) owed = []; else if (!st.c.b && !owed.some(o => o.step === ex.step)) owed.push({ step: ex.step, key: t, age: 0, i });
      }
      steps.push(ex.step); kinds.push(ex.kind);
      if (r < 12) res.path.push([ex.step, ok, ex.own]);
      if (say && r < say) console.log('  ' + line(ex, ok));
      Sums.mark(st, ex, ok, K.sec(R), !!K.aided);
    }
    if (new Set(steps).size < 3) err('fewer than 3 steps in a round', kid + ' ' + lv + ' ' + steps);
    if (steps.filter((x, i) => x === 'd100-hundred').length > 2) err('too many hundreds in a round', steps.join());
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
let seed = 1 + 100 * PARTS.indexOf(PART);
const SEE = { 'quick d100': 1, '80% d100': 1, 'no carry d100': 1, 'wrong d100': 1, '80% d10': 1, '80% d20': 1, '80% mul': 1, '80% dil': 1, '80% mix': 1 };
for (const kid of Object.keys(KIDS)) for (const lv of MINE) {
  const st = Sums.fresh();
  const r = play(kid, lv, PER, seed++, st, SHOW && SEE[kid + ' ' + lv] ? SHOW : 0);
  table.push([kid, lv, Math.round(100 * r.right / r.n) + '%', r.doneAt || '-', r.part.toFixed(2)]);
  runs[kid + lv] = r;
}
if (PART === 'rest') {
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

// what the first published version saved is read by the present one: places on the ladders move with the steps, nothing earned is lost
{ const olds = JSON.parse(readFileSync(new URL('./math-v1.json', import.meta.url), 'utf8'));
  olds.forEach(({ state, at }, i) => { const f = Sums.fix(JSON.stringify(state)); if (canon(Sums.fix(f)) !== canon(f)) err('fix of an old state is not steady', i);
    for (const id in state.s) if (!f.s[id] || f.s[id][0] !== state.s[id][0] || f.s[id][2] !== state.s[id][2]) err('a skill of an old state is lost', id);
    const raw = JSON.parse(JSON.stringify(state)); Sums.part(raw, 'd100'); if (canon(raw) !== canon(f)) err('an old state goes another way without fix', i);
    if (state.l.d100 && Sums.part(f, 'd100') < Math.min(.97, state.l.d100[3]) - .001) err('progress went back', i);
    const near = new Set(at); let same = 0; Sums.start(f, 'd100'); const R = rng(i + 1); for (let j = 0; j < 8; j++) { const ex = Sums.next(f, 'd100', R, j); check(ex, 'd100'); if (near.has(ex.step)) same++; Sums.mark(f, ex, true, 6); }
    if (same < 2) err('an old state continues somewhere else', i + ' ' + same); play('80%', 'd100', 80, 300 + i, f, 0); });
  console.log('\n  old saved states read:', olds.length); }
}
if (PART === 'kids') {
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

{ const n = 300, need = ['d100-over', 'd100-under', 'd100-two', 'd100-carry', 'd100-borrow'], cnt = {}, top = {}; let done = 0, never = 0, lateRounds = 0;
  for (let k = 0; k < n; k++) { const st = Sums.fresh(), R = rng(12000 + k); let at = 0; for (let r = 0; r < 20; r++) { Sums.start(st, 'd100'); for (let i = 0; i < 8; i++) { const ex = Sums.next(st, 'd100', R, i); if (!at) cnt[ex.step] = (cnt[ex.step] || 0) + 1; if (r > 5) top[ex.step] = (top[ex.step] || 0) + 1; Sums.mark(st, ex, true, 5); } if (r > 5) lateRounds++; if (!at && Sums.done(st, 'd100')) { at = r + 1; if (!need.every(x => st.s[x] && st.s[x][3] > 1)) err('d100 finished without crossing the ten', k); } } if (at) done += at; else never++; }
  console.log(`  quick child finishes d100 in ${(done / (n - never)).toFixed(1)} rounds (${never} never); at the top, times per round: ${Object.entries(top).sort((a, b) => b[1] - a[1]).map(([s, v]) => s.slice(5) + ' ' + (v / lateRounds).toFixed(2)).join(', ')}`);
  need.forEach(x => { if (top[x] / lateRounds < .6) err('too seldom at the top', x + ' ' + top[x] / lateRounds); }); if (never) err('a quick child does not finish d100', never); }
{ let done = 0; for (let k = 0; k < 200; k++) { const st = Sums.fresh(), R = rng(15000 + k); for (let r = 0; r < 30; r++) { Sums.start(st, 'd100'); for (let i = 0; i < 8; i++) { const ex = Sums.next(st, 'd100', R, i); Sums.mark(st, ex, !['d100-under', 'd100-borrow'].includes(ex.step), 5); } } if (Sums.done(st, 'd100')) done++; } console.log(`  child who never borrows finishes d100 in ${done} of 200`); if (done) err('finished without borrowing', done); }
{ let first = [], order = {}; for (let k = 0; k < 300; k++) { const p = play('no carry', 'd100', 96, 17000 + k, Sums.fresh(), 0).path; for (const s of ['d100-one', 'd100-more', 'd100-two', 'd100-via', 'd100-over', 'd100-under', 'd100-carry', 'd20-over', 'd20-back']) { const i = p.findIndex(x => x[0] === s); (order[s] = order[s] || []).push(i < 0 ? 97 : i + 1); } } console.log('  child who cannot carry meets first (half by example):', Object.entries(order).map(([s, a]) => s + ' ' + a.sort((x, y) => x - y)[150]).join(', ')); }
{ const lag = [], b = { d20: 0, mul: 0 }; for (const lv of ['d20', 'mul']) for (let k = 0; k < 200; k++) { const st = Sums.fresh(), R = rng(19000 + k); let key = null, at = 0, hit = 0; for (let r = 0; r < 14 && !hit; r++) { Sums.start(st, lv); for (let i = 0; i < 8; i++) { const ex = Sums.next(st, lv, R, i), t = TWIN(ex.key); if (key && t === key) { hit = r - at; } const miss = !key && r > 1 && ex.kind === 'sum' && !ex.step.startsWith('d100') && !/zero|one$/.test(ex.step); if (miss) { key = t; at = r; } Sums.mark(st, ex, !miss, 5); } } if (hit === 1) b[lv]++; lag.push(hit || 99); } lag.sort((x, y) => x - y); console.log(`  a missed fact is asked again in the very next round: d20 ${b.d20} of 200, mul ${b.mul} of 200; half after ${lag[200]} rounds, last after ${lag[399]}`); if (lag[380] > 2) err('missed facts do not come back', lag[380]); }
}

if (Object.keys(stat).length) report();
function report() {
const pc = (a, n) => a.map(x => (100 * x / n).toFixed(1)).join(' ');
console.log('\nlevel      n   place 1-4            by size 1-4          middle  digit/tens guess  alone  signs < = >      pair 1-5                different  kinds');
for (const lv of IDS.filter(x => stat[x])) {
  const s = stat[lv], c = s.cmp.reduce((a, b) => a + b), p = s.pairAt.reduce((a, b) => a + b);
  console.log(lv.padEnd(5), String(s.n).padStart(6), pc(s.pos, s.four), '|', pc(s.rank, s.four), '|', (50 * (s.rank[1] + s.rank[2]) / s.four).toFixed(1) + '%', '|', (100 * s.digit[0] / s.digit[1]).toFixed(0) + '%', (100 * s.tens[0] / s.tens[1]).toFixed(0) + '%', '|', (100 * s.alone / s.four).toFixed(1) + '%', '|', pc(s.cmp, c), '|', pc(s.pairAt, p), '|', s.keys.size, '|', `own ${(100 * s.own / s.n).toFixed(1)}% again ${(100 * s.again / s.n).toFixed(1)}%` + (s.famN ? ` | two-sided is right ${(100 * s.both[0] / s.both[1]).toFixed(0)}% when alone, guess by family ${(100 * s.family / s.famN).toFixed(0)}%, typical slip there ${(100 * s.must[0] / s.must[1]).toFixed(0)}%` : ''), '|', Object.entries(s.kinds).map(([k, v]) => k + ' ' + (100 * v / s.n).toFixed(0)).join(', '));
}
if (MINE.length) console.log('\nright / mastered in round / part');
if (MINE.length) for (const kid of Object.keys(KIDS)) console.log(' ', kid.padEnd(9), table.filter(t => t[0] === kid).map(t => `${t[1]} ${t[2]} ${t[3]} ${t[4]}`).join(' | '));
if (MINE.length) console.log('\nshare of each step (all children together), and how many different examples it has');
if (MINE.length) for (const lv of IDS.slice(0, 5).filter(x => stat[x])) console.log(' ', lv + ':', Sums.LEVELS.find(l => l.id === lv).steps.map(s => `${s.id.split('-')[1]} ${(100 * (stat[lv].steps[s.id] || 0) / stat[lv].n).toFixed(1)}% (${ROOM.get(s.id).size})`).join(', '));
console.log(`\n${total} examples, largest state ${biggest} characters, ${retries} mistakes came back in time, ${missed} did not; within 60 though there was room: ${roomBad}`);
for (const lv of MINE) { const s = stat[lv]; [...s.pos, ...s.rank].forEach(x => { if (Math.abs(x / s.four - .25) > .04) err('uneven place or size', lv + ' ' + pc(s.pos, s.four) + ' | ' + pc(s.rank, s.four)); }); }
if (stat.d100 && stat.d100.must[0] / stat.d100.must[1] < .88) err('the typical slip is missing too often', stat.d100.must.join());
if (biggest > 6000) err('state too big', biggest);
}
if (errors.size) { console.log('\nERRORS'); for (const [k, e] of errors) console.log(' ', k, e.n, '| e.g.', e.info); process.exitCode = 1; } else console.log('ALL GOOD');
