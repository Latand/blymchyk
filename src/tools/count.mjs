// Run all six lesson generators. Count what is actually visible on the board,
// including both orders of two missing numbers. Do not use Play's answer path.
import assert from 'node:assert/strict';
import {code} from '../build.mjs';
import {game} from './fake.mjs';

const {Sums,films,CountBoard}=new Function(code()+'\nreturn {Sums,films,CountBoard}')();
let seed=7025, cases=0, failed=0;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const types=new Set();
for(const {id} of Sums.LEVELS) {
  const st=Sums.fresh();
  for(let round=0;round<100;round++) {
    Sums.start(st,id);
    for(let i=0;i<8;i++) {
      const e=Sums.next(st,id,random,i);
      Sums.mark(st,e,true,4,false);
      for(let j=0;j<e.good.length;j++) {
        const h=e.kind==='pair'?{...e.help,a:+e.opts[e.good[1-j]]}:e.help;
        types.add(h.t);
        const f=films(h,i%2?1.9:.92).at(-1);
        const board=new CountBoard(h,f);
        board.layout(0,0,15);
        const totals=[0,0];
        for(const item of board.items) {
          totals[item.side]+=item.value;
          for(const c of item.cells)
            assert.equal(board.nearest(c.x,c.y)?.item?.id,item.id,JSON.stringify(e.show));
        }
        const expected=h.t==='cmp'?[h.a,h.b]:[+e.opts[e.good[j]],0];
        cases++;
        if(String(totals)!==String(expected) && failed++<6) console.error(e.show,h,expected,totals);
      }
    }
  }
}
console.log(cases,'pictures', types.size,'types',failed,'mismatches');
assert.equal(failed,0);

// Exercise the actual pointer handlers, animated films and answer buttons.
const g=game({w:320,h:568,tick:50,seed:18,quiet:1});
const {Play:P,Help:H}=g.G;
g.step(1100); g.level('d10');
const tap=o=>g.tap(o.x,o.y);
const choose=i=>g.tap(P.o[i].cx,P.o[i].cy);
const light=i=>H.board.items[i].cells[0];
function setup(kind,show,help,opts,good=[0]){
  P.ask({kind,show:show.split(' '),help,opts:opts.split(' '),good,key:show,full:[]});
  g.step(600);
}
function settle(){
  g.step(180);
  g.step(550+Math.max(0,Math.round((H.end()-H.t)*1000)));
  assert(H.ready,P.ex.key);
}
function count(n){
  assert.equal(H.board.totals[0],n,P.ex.key);
  assert.equal(P.phase,'ask');
}
const swipe=(a,b)=>{
  g.down(a.x,a.y); g.move(b.x,b.y); g.up(b.x,b.y); g.step(150);
};
const post=P.st.posts.find(k=>!P.st.spot(k.x,k.y-85*k.s));
g.tap(post.x,post.y-85*post.s);g.step(250);
assert(H.h);
setup('sum','3 + 2 = ?',{t:'add',a:3,b:2},'5 4 3 6');
g.tap(P.digits[0].x,P.L.ty); settle();
swipe(light(0),light(3)); tap(light(1)); count(4);
choose(1);g.step(400);
count(4);
choose(2);g.step(400);
count(4);
g.resize(568,320);count(4);
tap(light(4));count(5);assert(P.tells());
tap(H.replay);settle();count(0);
swipe(light(4),light(0));count(5);
choose(0);assert.equal(P.phase,'right');
setup('sum','5 − 2 = ?',{t:'sub',a:5,b:2},'3 5 2 4');
choose(1); g.step(200);
tap(light(0));assert(!H.ready);settle();
tap(H.board.cells.find(c=>!c.wanted)); count(1);
tap(light(2));tap(light(1));count(3);
setup('sum','4 − 4 = ?',{t:'sub',a:4,b:4},'0 1 3 4');
P.help();settle();count(0);assert(P.tells());
setup('cmp','7 ? 8',{t:'cmp',a:7,b:8},'< = >');
P.help();settle();
tap(light(6));tap(light(13));
assert.deepEqual(H.board.totals,[1,1]);
assert.equal(light(6).item.n,7);assert.equal(light(13).item.n,7);
setup('pair','? + ? = 8',{t:'pair',total:8},'3 2 5 1 4',[0,2]);
choose(2);g.step(750);choose(2);settle();
assert.equal(P.sel,2);
const slot=P.tk.find(q=>q.hole);
g.tap(slot.x,P.L.ty);assert.equal(P.sel,-1);
setup('pair','? + ? = 8',{t:'pair',total:8},'3 2 5 1 4',[0,2]);
choose(1); choose(2); settle();
assert.equal(P.sel,2); assert(P.o[1].off);
swipe(light(0),light(2)); count(3);
choose(0);assert.equal(P.phase,'right');
setup('pair','? + ? = 8',{t:'pair',total:8},'3 2 5 1 4',[0,2]);
P.help();settle();
swipe(light(0),light(1));swipe(light(2),light(4));count(5);
choose(2);count(5);assert(P.pairRight);
choose(0);assert.deepEqual(P.filled,['3','5']);
setup('gap','9 − ? = 7',{t:'gapsub',total:9,left:7},'2 3 6 7');
P.help(); settle();tap(H.board.cells.find(c=>!c.wanted));count(0);
swipe(light(0),light(1));count(2);
setup('sum','9 + 8 = ?',{t:'add',a:9,b:8},'17 8 9 18');
P.help();settle();
assert(light(9).y<light(10).y);
const caption=sign=>{
  const {x,y,f,d}=H.board;
  g.tap(x+(f.w/2+sign*1.24)*d,y+(f.h-.75)*d);
};
caption(-1);count(10);caption(-1);count(10);
g.resize(320,568);count(10);caption(1);count(17);
setup('sum','8 + 6 = ?',{t:'add',a:8,b:6},'14 10 6 8');
P.help();settle();
assert(!H.board.f.caps.some(c=>c.s==='8 + 2 = 10'));
tap(light(10));count(11);
swipe(light(11),light(13));count(14);
assert(!P.tells());g.step(3700);assert(P.tells());
setup('gap','? + 2 = 7',{t:'gapadd',a:2,total:7},'5 2 7 4');
P.help();settle();
assert.equal(H.board.f.caps[0].s,'? + 2 = 7');
assert(light(0).x<H.board.cells.find(q=>!q.wanted).x || light(0).y<H.board.cells.find(q=>!q.wanted).y);
swipe(light(0),light(4));count(5);
setup('sum','19 − 9 = ?',{t:'sub',a:19,b:9},'10 9 0 11');
P.help();settle();
assert(!H.board.f.caps.some(c=>c.s==='9 − 9 = 0'));
swipe(light(0),light(4));swipe(light(9),light(5));count(10);
setup('sum','12 : 2 = ?',{t:'div',total:12,by:2},'6 2 10 5');
choose(1);settle();
tap(H.board.cells.find(c=>!c.wanted));count(0);
swipe(light(0),light(5));count(6);
setup('sum','7 · 2 = ?',{t:'mul',rows:2,cols:7},'14 7 9 21');
P.help();settle();
const b=H.board;
for(const e of b.f.els.filter(e=>e.type==='n' && !e.gold)) g.tap(b.x+e.x*b.d,b.y+e.y*b.d);
count(14);
setup('sum','10 · 5 = ?',{t:'mul',rows:5,cols:10},'50 10 15 40');
P.help();settle();
swipe(light(0),light(4));count(50);
assert.deepEqual(g.err,[]);
console.log('Canvas taps, swipes, rotation, mistakes, replay, pairs and grouped quantities OK');

