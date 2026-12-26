// node tools/pictures.mjs — play the real canvas game with an independent save at each size.
import assert from 'node:assert/strict';
import { game } from './fake.mjs';

const layouts = [[320,568,'d10'],[390,740,'d20'],[568,320,'d100'],[844,390,'dil'],[768,1024,'mul'],[1024,700,'mix']];
for (const [w,h,id] of layouts) {
  const g=game({w,h,tick:50,seed:w});
  const {Home,Play,Book,Store,Help}=g.G;
  g.step(1300);
  assert.equal(Store.d.lvl,'d10');
  assert(Home.book.w<=w);
  // The caption under the lantern should work, too.
  const chosen=Home.lv.find(o=>o.l.id===id);
  g.tap(chosen.x,chosen.y+Home.L.ly); g.step(1100);
  assert.equal(g.G.scr,Play);
  assert.equal(Play.lvl,id);
  const goal=Play.goal.id;
  const positions=()=>Play.o.map(o=>[o.cx,o.cy]);
  const places=positions();
  const hole=Play.tk.find(o=>o.hole);
  g.tap(hole.x,Play.L.ty); g.step(500);
  assert(Help.h);
  assert.deepEqual(positions(),places);
  g.tap(Play.L.bx,Play.L.by); g.step(400);
  assert(!Help.h);
  g.answer(false); g.step(1400);
  assert(Help.guided);
  assert.deepEqual(positions(),places);
  for(let i=0;i<8;i++){
    assert.equal(Play.n,i);
    g.answer(true); g.step(i===7?6400:i===0?3500:2000);
    if (i===2) {
      g.btn('x'); g.step(750);
      g.level(id); g.step(450);
      assert.equal(Play.goal.id,goal);
    }
  }
  assert.equal(Play.phase,'friend');
  assert.equal(Play.F.p.id,goal);
  assert.equal(Store.d.f[goal],1);
  g.btn('album'); g.step(850);
  assert.equal(g.G.scr,Book);
  assert.equal(Book.sets[0][0].id,goal);
  const friend=Book.sets[0][0];
  g.tap(friend.x+Book.L.cw/2,friend.y+friend.h/2);g.step(600);
  g.tap(w/2,Book.big.y); g.step(200);
  assert(Book.big?.hop>0);
  g.tap(Book.L.m+Book.L.r,Book.L.m+Book.L.r); g.step(300);
  assert(!Book.big);
  g.btn('x');g.step(800);
  g.tap(Home.secretX+15,Home.L.by);g.step(700);
  assert.equal(Book.tab,1);
  const moon=Book.sets[1].find(o=>o.id==='misyats');
  g.tap(moon.x+Book.L.cw/2,moon.y+moon.h/2);g.step(650);
  const {demo}=Book.big;
  g.tap(demo.x+.317*demo.z,demo.y-.359*demo.z);g.step(800);
  assert.equal(g.G.scr,Home);
  for(let i=0;i<5;i++)g.tap(Home.st.moon.x,Home.st.moon.y);
  assert.equal(Store.d.s.misyats,1);
  assert.deepEqual(g.err,[]);
  console.log(w,h,id,'OK');
}
