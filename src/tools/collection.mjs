// Real Canvas input regression for the last missing friend and every secret.
// Run from src with node tools/collection.mjs. No generated save or album edits.
import assert from 'node:assert/strict';
import {game} from './fake.mjs';

const store = {};
let g, P, B, H, S, pairs=0;
function resume(w=320,h=568) {
  g=game({w,h,seed:127,tick:50,store});
  ({Play:P,Book:B,Home:H,Store:S}=g.G);
  g.step(850);
  assert.deepEqual(g.err,[]);
}
function tap(x,y,wait=650){ g.tap(x,y); g.step(wait); }
function button(id){ g.btn(id); g.step(800); }
function open(tab){
  assert.equal(g.G.scr,H);
  tap(tab ? H.secretX+8 : H.book.x-16,H.L.by);
  assert.equal(g.G.scr,B); assert.equal(B.tab,tab);
}
function search(id){
  const item=B.sets[B.tab].find(o=>o.id===id);
  assert(item && !item.on, id);
  g.fire('wheel',{deltaY:item.y0-B.y});
  g.step(460);
  const x=item.x+B.L.cw/2,y=item.y+item.h/2;
  assert(y>B.L.head && y<g.main.height,id+' is offscreen');
  tap(x,y);
  assert.equal(B.big?.o.id,id);
  const b=B.big.play;
  assert(b && b.y+b.r<=g.main.height);
  tap(b.x,b.y);
}
const count = obj => Object.keys(obj).length;
function solve(){
  const i=P.n;
  assert.equal(P.phase,'ask');
  const pair=P.ex.kind==='pair', expected=pair && String(P.ex.help.total);
  g.answer(true);
  if (pair) {
    pairs++;
    assert.equal(P.half().lamps[i].v,expected);
  }
  g.step(i===7 ? 5650 : 2110);
  if (pair) assert.equal(P.lamps[i].v,expected);
  if(i<7) assert.equal(P.n,i+1);
  else assert.equal(P.phase,'friend');
  assert.deepEqual(g.err,[]);
}

resume();
g.level('d10');
solve(); solve(); solve();
button('x'); open(0);
const selected=B.sets[0].find(o=>o.w!==P.goal.world).id;
search(selected);
assert.equal(P.n,3); assert.equal(P.goal.id,selected);
resume();
g.level('d10');
assert.equal(P.n,3); assert.equal(P.goal.id,selected);
button('x'); open(1);
assert.equal(B.sets[1].length,28);
const secrets=B.sets[1].map(o=>o.id);
for(const [i,id] of secrets.entries()){
  search(id);
  assert(!S.d.s[id],id+' awarded on navigation');
  const s=g.G.scr;
  if (s===H) {
    if (id==='misyats'||id==='loskit') {
      const {x,y}=id==='misyats'?H.st.moon:{x:H.L.hx,y:H.L.hy};
      for(let j=0;j<5;j++) {
        assert(!S.d.s[id]); tap(x,y,200);
      }
    } else if (id==='melodiia') {
      for (const q of H.L.chars) tap(q.x,H.L.ty,140);
    } else if (id==='suziria') {
      for(let j=0;j<5;j++) tap(25+14*j,H.L.hy+12*(j%2),150);
    } else if(id==='zirka') {
      g.step(6300);
      assert(H.st.star);
      tap(H.st.star.px,H.st.star.py);
    } else assert.fail(id);
    assert(S.d.s[id],id);open(1);
  } else {
    if (id==='dg_0') { g.resize(568,320); g.resize(320,568); }
    if (id==='chainyk') g.step(4500);
    const f=s.focus;
    assert(f && f.x>=0 && f.x<320 && f.y>=0 && f.y<568,id);
    tap(f.x,f.y);
    assert(S.d.s[id],id);
    button('album');
  }
  assert.equal(g.G.scr,B); assert.equal(B.tab,1);
  assert.deepEqual(B.sets[1].map(o=>o.id),secrets,'secret slots moved');
  assert.equal(count(S.d.s),i+1);
  assert.deepEqual(g.err,[]);
}
console.log('28/28 secrets. No lamp lost on detours.');
button('x'); g.level('d10');
assert.equal(P.n,3); assert.equal(P.goal.id,selected);
for(let turn=1;turn<=24;turn++) {
  assert(!S.d.f[P.goal.id],'duplicate round '+turn);
  while(P.phase==='ask') solve();
  assert.equal(P.phase,'friend');
  assert.equal(count(S.d.f),turn);
  assert.equal(S.d.n,turn);
  if (turn===18) {
    button('album');
    assert.equal(B.tab,0);
    const o=B.sets[0].find(o=>!o.on);
    assert(o.y>=B.L.head && o.y+o.h<=g.main.height);
    search(o.id); assert.equal(P.goal.id,o.id);
  } else if (turn===12 || turn===23) {
    console.log(turn+' unique friends in '+turn+' rounds');
    resume(360,640);
    g.step(1550);
    g.level('d10');
  } else if (turn<24) {
    button('next');g.step(960);
  }
}
assert(pairs>0);
button('next');
assert.equal(S.d.n,24);
assert.equal(g.G.scr.group?.length,24,'a photo of the entire collection');
for (const tab of [1,0]) {
  const b=g.G.scr.badges[tab];
  tap(b.x,b.y);
  assert.equal(g.G.scr,B); assert.equal(B.tab,tab);
  assert(B.complete); button('photo');
}
g.resize(640,360); g.step(1200);
const first=g.G.scr.group[0]; tap(first.x,first.y);
assert(first.t>0);
button('x');
assert(B.sets.every(a=>a.every(o=>o.on)));
assert.deepEqual(g.err,[]);
resume(390,740);
open(1);
assert(B.sets.every(a=>a.every(o=>o.on)));
assert.equal(count(S.d.f),24); assert.equal(count(S.d.s),28);
button('x');g.level('d10');solve();
assert.deepEqual(g.err,[]);
console.log('24/24 friends in 24 rounds, 28/28 secrets, storage reload and replay OK');
