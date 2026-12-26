/* A paused picture is a counting board. Its beads are the film's own objects.
   A child can start anywhere, revisit a light or sweep across a row. */
class CountBoard {
  constructor(h, f, saved) {
    this.f=f; this.h=h;
    this.order=saved || [];
    this.touchAt=-5;
    this.cells=[]; this.items=[];
    const gap=['pair','gapadd','gapsub'].includes(h.t);
    this.compare=h.t==='cmp';
    this.grouped=h.t==='mul' && h.rows*h.cols>20;
    const time=h.t==='cmp' ? f.guided : f.half;
    for(const e of f.els) {
      if(e.type!=='b' && e.type!=='r') continue;
      const v=now1(e,time);
      if(v.a<.1 || v.k==='cord') continue;
      const rod=e.type==='r';
      let wanted=v.k!=='no';
      if (gap) wanted=e.k==='no' || v.k==='no' || v.k==='p' || v.k==='g';
      if (h.t==='div') wanted=f.share.includes(e);
      const cell={e,rod,v,wanted};
      this.cells.push(cell);
      if(!wanted) continue;
      const side=e.side ?? 0;
      let item=this.grouped && this.items.find(p=>p.row===v.y);
      if(!item) {
        item={side,row:v.y,value:0,id:this.items.length,cells:[]};
        this.items.push(item);
      }
      item.value+=rod?10:1; item.cells.push(cell);
      cell.item=item;
    }
    // A pink bead may fly from the end to complete a ten. Guide in reading
    // order on the finished trays, whether stacked or side by side.
    if(f.trays2) {
      const slot=p=>{
        const v=p.cells[0].v;
        return (f.topHalf(v)?0:10)+Math.floor(v.y%2.55)*5+Math.floor(v.x%5.7);
      };
      this.items.sort((a,b)=>slot(a)-slot(b));
      this.items.forEach((p,i)=>{p.id=i;});
    }
    if (this.compare) {
      const sides=[0,1].map(i=>this.items.filter(p=>p.side===i));
      for (const group of sides) group.forEach((p,i)=>{
        p.rank=i+1;
        p.twin=sides[1-p.side][i];
      });
    }
    this.bundleTen=!!f.trays2 && f.trays2.length===2 && h.t==='add';
    this.byElement=new Map(this.cells.map(q=>[q.e,q]));
    this.recount();
  }
  recount() {
    this.totals=[0,0];
    for(const id of this.order) {
      const p=this.items[id];
      if(!p) continue;
      this.totals[p.side]+=p.value;
      p.n=p.rank ?? this.totals[p.side];
    }
    this.done=this.items.every(p=>p.n);
  }
  // Film coordinates remain stable across taps. A resize only changes the projection.
  layout(x,y,d) {
    this.x=x; this.y=y; this.d=d;
    for(const q of this.cells) {
      q.x=x+q.v.x*d;
      q.y=y+(q.v.y+(q.rod ? 5.175 : 0))*d;
      q.r=d*(q.rod ? .55 : q.v.z>1.1 ? .71 : .51);
    }
  }
  nearest(x,y,drag) {
    let best, dist=Infinity;
    for(const cell of this.cells) {
      const dy=Math.max(0,Math.abs(y-cell.y)-(cell.rod?this.d*4.98:0));
      const delta=Math.hypot(x-cell.x,dy);
      if(delta<dist && delta<(drag?cell.r:Math.max(19,cell.r*1.18))) { best=cell; dist=delta; }
    }
    return best;
  }
  mark(x,y,drag=false) {
    const cell=this.nearest(x,y,drag);
    if(!cell && !drag && (this.trayAt(x,y) || this.rowAt(x,y))) return;
    if(!cell?.wanted || (cell.pending && this.h.t!=='gapsub')) {
      if(!drag) { this.nudge=T; Snd.tap(); }
      return;
    }
    // With a completed ten on display, starting in the remainder means
    // 'eleven, twelve, ...'. Starting in the ten still lets us count by ones.
    if(this.bundleTen && !this.f.topHalf(cell.v) && this.items.slice(0,10).some(q=>q.cells[0].pending)) {
      // Keep the landing places free until the two groups have joined.
      this.nudge=T;
      return;
    }
    if((this.trays || this.bundleTen) && !this.f.topHalf(cell.v) &&
       this.cells.some(q=>q.wanted && this.f.topHalf(q.v) && !q.item.n)) {
      this.batch(this.cells.filter(q=>q.wanted && this.f.topHalf(q.v)),x,y);
    }
    const item=cell.item;
    if(item.n) {
      if (!drag) { item.bump=T; this.nudge=T; Snd.bead(item.n); }
      return;
    }
    this.order.push(item.id); item.bump=T;
    if (item.twin && !item.twin.n) {
      this.order.push(item.twin.id);
      item.twin.bump=T;
    }
    this.recount(); this.touchAt=T; this.nudge=-5;
    Snd.bead(item.n);
    if(this.done) Fx.burst(cell.x,cell.y,5,{v:.45,g:50,s:.6});
  }
  // The ten in “10 + 7” names the first tray. A child may tap either
  // number below the picture instead of swiping across all seventeen lights.
  trayAt(x,y) {
    const {f,d}=this;
    if(!this.trays || this.done || Math.abs(y-(this.y+(f.h-.75)*d))>Math.max(d*.55,20)) return false;
    const dx=x-(this.x+f.w*d/2);
    if(Math.abs(dx)<d*.39 || Math.abs(dx)>d*2.4) return false;
    const first=dx<0;
    const group=this.cells.filter(q=>q.wanted && (f.topHalf(q.v)===first));
    return this.batch(group,x,y);
  }
  rowAt(x,y) {
    if(this.h.t!=='mul' || this.done) return false;
    const label=this.f.els.find(e=>e.type==='n' && e.k!=='+' &&
      Math.hypot(x-this.x-e.x*this.d,y-this.y-e.y*this.d)<Math.max(this.d*.55,11));
    if(!label) return false;
    return this.batch(this.cells.filter(q=>Math.abs(q.v.y-label.y)<.05),x,y);
  }
  batch(group,x,y) {
    for(const q of group) {
      if(q.item.n) continue;
      this.order.push(q.item.id);
      q.item.bump=T; q.item.n=1;
    }
    this.recount(); this.touchAt=T; this.nudge=-5;
    Snd.bead(this.totals[0]);
    if(this.done) Fx.burst(x,y,5,{v:.45,g:50,s:.6});
    return true;
  }
  swipe(p) {
    const a=p.cx, b=p.cy, count=Math.ceil(Math.hypot(p.x-a,p.y-b)/Math.max(5,this.d*.32));
    for(let i=1;i<=count;i++) this.mark(lerp(a,p.x,i/count),lerp(b,p.y,i/count),true);
    p.cx=p.x; p.cy=p.y;
  }
  hint(c,rest) {
    if (this.done || Play.drag) return;
    const idle=this.order.length ? T-this.touchAt : rest;
    const sharing=this.h.t==='mul' || this.h.t==='div';
    const delay=sharing ? .4 : this.order.length ? .85 : Play.miss ? .45 : 2.2;
    if (!(T-this.nudge<1.55) && (idle<delay || (idle-delay)%5>1.85)) return;
    const p=this.items.find(p=>!p.n), cell=p?.cells[0];
    if(!cell) return;
    const z=clamp(this.d*3.2,98,158);
    Book.finger(c,cell.x,cell.y,z,rest%1);
  }
  // Give the child a moment to choose independently after counting.
  showSum() { return this.done && (Play.miss || T-this.touchAt>1.3); }
  // In 6−2=? the empty rings are gone. In 6−?=4 count those very rings.
  draw(c,rest) {
    const {f,h,d,x,y,items}=this;
    const active=this.order.length>0;
    const remaining=items.reduce((n,u)=>n+(!u.n?1:0),0);
    const gap=h.t==='gapsub'||h.t==='gapadd'||h.t==='pair';
    c.save(); c.lineJoin=c.lineCap='round';
    if(this.compare) this.links(c);
    for(const q of this.cells) {
      const {item,rod}=q;
      if(!item || q.pending) continue;
      if (!item.n) {
        if (rest>=0 && active && remaining<=3 && !rod && !this.grouped) {
          const ring=q.r*(.96+.055*Math.sin(T*4));
          c.strokeStyle='#fff7ae'; c.lineWidth=clamp(d*.052,1.35,2.7);
          c.beginPath(); c.arc(q.x,q.y,ring,0,TAU); c.stroke();
        }
        if (gap && !rod && q.v.k==='no') {
          c.strokeStyle='#ffabd1'; c.lineWidth=Math.max(2,d*.064);
          c.beginPath(); c.arc(q.x,q.y,q.r*.74,0,TAU); c.stroke();
        }
        continue;
      }
      const pop=1+.13*Math.sin(Math.PI*clamp((T-(item.bump ?? -5))*3.8));
      // The number stays under the finger, including the very last one.
      const n=String(item.n);
      if (rod) {
        put(c,rodPic(d,'g'),q.x,q.y+(5.65-5.175-.75)*d);
        const size=Math.max(12,d*.88);
        panel(c,q.x-d*.6,q.y-size*.65,d*1.2,size*1.3,d*.25,INK);
        say(c,n,q.x,q.y,Math.min(size,d*1.2/wide(n,1)),'pale');
      } else {
        put(c,bead(d*(q.v.z>1.1?BIG:1),this.compare && item.twin ? 'y':'g'),q.x,q.y,pop);
        if (!this.compare && !this.grouped && this.done && item.id===this.order.at(-1)) {
          c.strokeStyle='#ffdf70'; c.lineWidth=clamp(d*.065,1.5,3.5);
          c.beginPath(); c.arc(q.x,q.y,q.r*.88,0,TAU); c.stroke();
        }
        if(!this.grouped) say(c,n,q.x,q.y,q.r*(n.length>1 ? .92 : 1.12),'ink',pop);
      }
    }
    if(rest>=0 && !this.compare && this.showSum()) {
      const yy=y+(f.h-.75)*d, xx=x+f.w*d/2, n=this.totals[0];
      const size=Math.min(d*1.02,42,(f.w-.1)*d/4);
      const text=this.equation(n);
      const px=Math.min(size,(f.w-.04)*d/wide(text,1));
      say(c,text,xx,yy,px,'gold');
    }
    if(rest>=0) this.hint(c,rest);
    c.restore();
  }
  equation(n) {
    const h=this.h, e=Play.ex;
    if (h.t==='pair') return eq(h.a,'+',n,'=',h.total);
    if (e.kind==='chain') return h.t==='mul' ? eq(h.cols,'·',h.rows,'=',n) : eq(h.a,h.t==='add'?'+':'−',h.b,'=',n);
    return e.show.map(s=>s==='?'?String(n):s).join(' ');
  }
  links(c) {
    const {d,h,items}=this;
    if (Math.max(h.a,h.b)>10) return;
    const groups=[0,1].map(i=>items.filter(p=>p.side===i).map(p=>p.cells[0]));
    const common=Math.min(h.a,h.b);
    c.save();
    c.lineWidth=Math.max(1.5,d*.068); c.strokeStyle='#aa9bdb';
    c.setLineDash([d*.12,d*.18]);
    for(let j=0;j<common;j++){
      const a=groups[0][j], b=groups[1][j];
      if(!a || !b) continue;
      const mid=(a.x+b.x)/2;
      c.strokeStyle=a.item.n?'#ffdf83':'#aa9bdb';
      const middle=Math.abs(a.y-(this.y+(this.f.h-2.1)*d/2))<d*1.45;
      c.beginPath(); c.moveTo(a.x+d*.54,a.y); c.lineTo(middle?mid-d*1.45:mid+d*1.45,a.y);
      c.moveTo(mid+d*1.45,b.y); c.lineTo(b.x-d*.54,b.y); c.stroke();
    }
    c.restore();
  }
}
