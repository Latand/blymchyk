// Assisted -> independent -> later recall. Exercise the actual lesson queue
// as well as the touch UI. These checks make no claims about human learning.
import assert from 'node:assert/strict';
import {code} from '../build.mjs';
import {game} from './fake.mjs';
const S=new Function(code()+'\nreturn Sums;')();
const answer=e=>e.good.map(i=>e.opts[i]).sort().join(',');
const shape=e=>e.show.join(' ').replace(/[0-9]+/g,'#');
let seed=7741;
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const totals=[0,0,0];
const kinds=new Set();
for(const {id} of S.LEVELS){
  for(let u=0;u<35;u++){
    let st=S.fresh();
    for(let r=0;r<6;r++){
      S.start(st,id);
      const seen=new Set();
      let complex=0;
      for(let i=0;i<8;i++){
        const planned=(st.practice||[]).slice();
        const e=S.next(st,id,rng,i);
        totals[e.check||0]++;
        if (st.c.small) {
          const numbers=e.full.join(' ').match(/[0-9]+/g).map(Number);
          assert(Math.max(...numbers)<=20,'introductory quantities: '+e.full.join(' '));
          if(e.help.t==='cmp')assert(Math.max(e.help.a,e.help.b)<=20);
        }
        assert(!seen.has(st.c.k[i]),'duplicate in '+st.c.k);
        seen.add(st.c.k[i]);
        if(e.kind!=='sum')complex++;
        assert(st.c.s.length===i+1);
        if(e.check) {
          const job=planned.find(x=>x.pass===e.check && x.lv===id && x.id===e.step);
          assert(job && st.n>=job.due);
          assert.equal(job.shape,shape(e));
          assert.notEqual(st.c.k[i],job.key);
          assert(!job.avoid.includes(answer(e)));
          assert(e.changed.length>0);
          kinds.add(e.kind);
          if(!['cmp','pair'].includes(e.kind)){
            assert(e.own);
            assert(job.avoid.every(v=>!v.startsWith(answer(e))));
          }
        }
        const ok=rng()<(e.check ? .85 : .73), aided=!ok || rng()<.24;
        const before=st.s[e.step]?.[3]||0;
        S.mark(st,e,ok,4,aided);
        assert.equal(st.s[e.step][3],before+(ok&&!aided?1:0));
        S.practice(st,e,aided);
        if(i%3===1) st=S.fix(JSON.stringify(st));
      }
      assert(complex<=3,id+' '+st.c.s);
      assert((st.c.checks||0)<=3);
    }
  }
}
assert.equal(kinds.size,5);
assert(totals[1]>1000 && totals[2]>500);
console.log(totals.reduce((n,v)=>n+v,0),'problems,',totals[1],'first checks,',totals[2],'delayed, all 6 levels');

// Tapping the previous answer must fail, and this failure should lead to
// a picture, without losing the lantern earned in the previous question.
const store={};
function session() {
  const g=game({w:360,h:640,seed:7105,tick:50,store});
  g.step(1150);g.level('d10');
  return g;
}
let g=session();
let {Play:p,Help:h,Store:s}=g.G;
const lamp=()=>g.tap(p.L.bx,p.L.by);
const digit=v=>{const key=p.o.find(o=>o.v===String(v));g.tap(key.cx,key.cy);};
const credit=()=>s.d.m.s[p.ex.step]?.[3]||0;
const a=answer(p.ex);
lamp();g.step(3600);g.answer();g.step(2200);
assert.equal(p.ex.check,1);
assert(p.own);assert.notEqual(answer(p.ex),a);
assert.equal(credit(),0);
g.step(24000);
assert(!h.h && !p.aided && !p.tells());
digit(a);
assert.equal(p.miss,1);assert(h.h);assert.equal(p.n,1);
g.step(1100);g.answer();g.step(3400);
assert.equal(p.n,2);
assert.equal(s.d.m.s['d10-sub5'][3],0);
assert.deepEqual(g.err,[]);

// Explicit help remains available. Closing it or reloading the page does
// not turn a guided attempt into unaided credit, or replay the same check.
for(const key of Object.keys(store))delete store[key];
g=session();({Play:p,Help:h,Store:s}=g.G);
lamp();g.step(2500);g.answer();g.step(2200);
const question=p.ex.show.join(' ');
lamp();g.step(250);lamp();g.step(400);
assert(p.aided && !h.h);
g=session();({Play:p,Help:h,Store:s}=g.G);
assert.equal(p.ex.show.join(' '),question);
assert(p.aided && !h.h);
g.answer();g.step(2000);
assert.equal(s.d.m.s['d10-sub5'][3],0);
assert.notEqual(p.ex.check,1);
assert.deepEqual(g.err,[]);

// A swipe along the digit pad should not type the first digit.
p.ask({kind:'sum',show:['8','+','6','=','?'],help:{t:'add',a:8,b:6},
       check:1,own:true,opts:['14','12','6','5'],good:[0],key:'8+6',full:[]});
g.resize(568,320);
const [first,last]=[p.o[0],p.o[4]];
g.down(first.cx,first.cy);g.move(last.cx,last.cy);g.up(last.cx,last.cy);
g.step(300);
assert.equal(p.typed,'');
digit(1);g.resize(320,568);assert.equal(p.typed,'1');digit(4);
assert.equal(p.phase,'right');
assert.deepEqual(g.err,[]);
console.log('Copying, idle time, help, reload, swipe and two-digit input OK');
