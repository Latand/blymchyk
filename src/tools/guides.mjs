// Follow the finger where it is drawn, even if it crosses a button or the title.
import {game} from './fake.mjs';
import assert from 'node:assert/strict';

for(const [w,h] of [[320,568],[390,844],[568,320],[844,390],[768,1024],[1024,700]]) {
  const g=game({w,h,tick:50,seed:h});
  const {Home:H,Book:B,Store:S}=g.G;
  const tap=(x,y,ms=550)=>{ g.tap(x,y); g.step(ms); };
  g.step(750);
  for (const [id,n] of [['suziria',5],['misyats',5],['loskit',5],['melodiia',7],['zirka',1]]) {
    tap(H.secretX+6,H.L.by);
    const o=B.sets[1].find(o=>o.id===id);
    g.fire('wheel',{deltaY:o.y0-B.y}); g.step(150);
    tap(o.x+B.L.cw/2,o.y+o.h/2);
    const q=B.big.play;
    tap(q.x,q.y,850);
    assert.equal(g.G.scr,H);
    for(let i=0;i<n;i++) {
      const a=H.guide;
      assert.equal(a?.id,id,w+' '+id+' '+i);
      assert(a.x>0 && a.x<w && a.y>0 && a.y<h);
      tap(a.x,a.y,250);
      assert.equal(g.G.scr,H);
    }
    assert.equal(S.d.s[id],1,w+' '+id);
  }
  assert.deepEqual(g.err,[]);
  console.log(w,h,'followed all five home gestures');
}

// Two hiding places must answer back-to-back taps without waiting for animation.
const g=game({w:320,h:568,tick:50,seed:42});
const {Home:H,Book:B,Store:S}=g.G;
g.step(750); g.tap(H.secretX+12,H.L.by);g.step(660);
for(const world of ['lis','more','zyma','hmary','pechera','dahy']){
  const o=B.sets[1].find(o=>o.w===world);
  g.fire('wheel',{deltaY:o.y0-B.y});g.step(250);
  g.tap(o.x+40,o.y+40);g.step(500);
  g.tap(B.big.play.x,B.big.play.y);g.step(700);
  const st=g.G.scr.st;
  for(const s of st.secrets) g.tap(s.px,s.py);
  assert(st.secrets.every(s=>S.d.s[s.id]===1 && s.started>0),world);
  g.step(450);g.btn('album');g.step(580);
}
assert.deepEqual(g.err,[]);
console.log('Fast taps in all six landscapes OK');
