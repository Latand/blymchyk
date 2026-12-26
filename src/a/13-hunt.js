/* A visit from a secret card. No lesson is created, completed or discarded.
   Use the real landscapes and their touch handlers without the answer lanterns. */
const Hunt = {
  enter() {
    const o = this.target;
    Ahead.drop();
    if (Home.st) { Home.st.free(); Home.st = null; }
    if (Play.st) { Play.st.free(); Play.st = null; }
    this.st = new Stage(WORLDS[o.w] || WORLDS.lis || nextWorld(1), Math.floor(Math.random()*2e9));
    this.st.all = .86;
    this.st.nextStar = Infinity;
    this.t0 = T; this.miss = 0; this.won = null;
    if (o.pic) {
      // The requested digit occurs exactly once in a true equation.
      const n = Number(o.id.slice(-1));
      const variants = [];
      for (let a=0;a<=9;a++) for (let b=0;b<=9-a;b++) {
        if (a===b || !a && n || !b && n) continue;
        const row = [a,'+',b,'=',a+b];
        if (row.filter(d=>d===n).length===1) variants.push(row);
      }
      this.row = pick(variants) || [1,'+',n,'=',n+1];
    }
    this.layout();
  },
  back() { Snd.page(); Book.tab=1; Book.seek='back'; go(Book); },
  layout() {
    this.st.moon = null;
    const r = this.r = clamp(Math.min(W,H)*.068,23,34);
    this.btns = [{ id:'x', x:r+14, y:r+14, r:r+6, tap:()=>this.back() }];
    if (this.won) this.albumButton();
    this.z = Math.min(W*.163, H*.213, 116);
    this.tokens = this.target.pic ? this.row.map((d,i)=>({d,x:W/2+(i-2)*this.z*1.11,y:H*.53})) : [];
  },
  albumButton() {
    this.btns.push({id:'album',x:W/2,y:H-this.r-20,r:this.r*1.25,tap:()=>{ if(T-this.won>.38)this.back(); }});
  },
  resize() { this.st.size(); this.layout(); },
  leave() { this.st.free(); this.st = null; },
  key(k) { if (k==='ok' && this.won) { this.back(); return true; } return false; },
  down() {}, move() {}, cancel() {},
  up(p) {
    if (p.far) return;
    const x = p.x, y = p.y;
    if (this.won) {
      if (T-this.won>.38 && y>H-this.r*3.7 && Math.abs(x-W/2)<this.r*3.4) this.back();
      else if (this.target.w) this.st.touch(x,y);
      return;
    }
    const o = this.target, focus = this.focus;
    if (!focus) return;
    if (o.w) {
      // A second, different hiding place in the same scene can also be found.
      const hit = this.st.touch(x,y);
      if (hit && !Store.d.s[o.id]) return;
    } else if (Math.abs(x-focus.x)<focus.r && Math.abs(y-focus.y)<focus.r) {
      found(o.id); Snd.magic(); Fx.burst(x,y,15);
    }
    if (Store.d.s[o.id]) {
      this.won=T;
      this.albumButton();
    } else {
      this.miss++; Snd.tap(); Fx.burst(x,y,4,{v:.42});
    }
  },
  draw(c,dt) {
    const o=this.target, r=this.r, age=T-this.t0, z=this.z, y=r+14, beat=.5+.5*Math.sin(T*4);
    this.st.draw(c,dt); Air.draw(c,dt);
    const badge = 2.45*r;
    shine(c,W/2,y,2.1*r,.46);
    panel(c,W/2-badge/2,y-badge/2,badge,badge,badge/2,'#fff4c9');
    panel(c,W/2-1.12*r,y-1.12*r,2.24*r,2.24*r,1.12*r,'#392d83');
    if (this.won) Book.icon(c,{...o,on:true},W/2,y,r*2.27);
    else Book.clue(c,o,W/2,y,r*2.19);
    disc(c,r+14,y,r,'x',{id:'x',dark:1});
    if (o.w) {
      const s=this.st.secrets.find(s=>s.id===o.id);
      if (s) this.focus = { x:s.px, y:s.py, r:Math.max(34,85*s.pk) };
    } else if (o.pic) {
      panel(c,W/2-2.81*z,H*.53-z*.78,5.62*z,1.56*z,.32*z,'rgba(28,16,83,.84)');
      for(const d of this.tokens) {
        const goal = 'dg_'+d.d===o.id;
        if (goal) this.focus = {x:d.x,y:d.y,r:z*.56};
        if (goal && this.won) put(c,pic(o.id,z*1.28),d.x,d.y,back((T-this.won)*3));
        else say(c,d.d,d.x,d.y,z*.91,'big');
      }
    } else {
      const t = (this.won || T)-this.t0, size=clamp(Math.min(H,W)*.26,70,140);
      const x=W/2+Math.sin(t*1.09-.7)*(W*.5-size*.62), yy=H*(.5+.105*Math.sin(t*1.92));
      this.focus={x,y:yy,r:size*.62};
      shine(c,x,yy,size*.95,.5);
      put(c,pic('x_tea',size),x,yy,1,this.won ? -.72 : Math.sin(T*3)*.1);
      if (this.won) for(let i=0;i<6;i++) put(c,bit('dot','#ffe994'),x-size*.5,yy+size*(.16+((T*1.3+i/6)%1)*.56),.85);
    }
    if (this.won) {
      const yy = H-r-20, w = r*6.35;
      panel(c,W/2-w/2,yy-r*1.1,w,r*2.2,r*1.1,'#fff4c9');
      bookIcon(c,W/2-2*r,yy,r*.96);
      put(c,bit('star','#ffb835'),W/2-.59*r,yy,r/15);
      say(c,secretScore(),W/2+1.28*r,yy,r*.81,'ink');
    } else if (this.focus && (age>3.5 || this.miss)) {
      const f=this.focus;
      shine(c,f.x,f.y,Math.min(f.r*1.6,100),beat*.45);
      if (age>7 || this.miss>=2) Book.finger(c,f.x,f.y,clamp(W*.52,140,220),age%1);
    }
  },
};
