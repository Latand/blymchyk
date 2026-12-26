/* A keepsake at the end of both collections. All the friends fit on one screen. */
const Parade = {
  crown(c,x,y,z) {
    c.save(); c.translate(x,y); c.scale(z/100,z/100);
    c.lineCap=c.lineJoin='round'; c.lineWidth=6;
    c.strokeStyle='#823957'; c.fillStyle='#ffc232';
    c.beginPath(); c.moveTo(-34,30); c.lineTo(-45,-23); c.lineTo(-19,-6);
    c.lineTo(0,-35); c.lineTo(19,-6); c.lineTo(45,-23); c.lineTo(34,30);
    c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-34,17); c.lineTo(34,17); c.stroke();
    for(const s of [-1,0,1]){
      c.beginPath(); c.arc(s*44,s?-23:-35,7,0,TAU);
      c.fillStyle='#fff7bd'; c.fill(); c.stroke();
    }
    c.fillStyle='#ee507f'; c.beginPath(); c.arc(0,0,7,0,TAU); c.fill();
    c.restore();
  },
  enter() {
    this.t0=T; this.group=friends().sort((a,b)=>ORDER.indexOf(a.world)-ORDER.indexOf(b.world)).map(p=>({p,t:-10}));
    this.resize(); Fx.rain(18,'star');
  },
  resize() {
    const r=this.r=clamp(.06*Math.min(W,H),21,34);
    this.btns=[{id:'x',x:14+r,y:14+r,r:r+6,tap:()=>{ Snd.page(); go(Book); }}];
    const cols=this.cols=W<.82*H?4:W>H*1.46?8:6;
    this.rows=Math.ceil(this.group.length/cols);
    const top=this.top=Math.max(r*2+28,H*.22);
    const cell=this.cell=Math.min((W-20)/cols,(H-top-10)/this.rows);
    const y0=(H+top-10-cell*this.rows)/2;
    this.group.forEach((p,i)=>{
      p.x=W/2+(i%cols-(cols-1)/2)*cell;
      p.y=y0+(Math.floor(i/cols)+.49)*cell;
    });
  },
  leave() {}, down() {}, move() {}, cancel() {},
  up(p) {
    if(p.far) return;
    const badge=this.badges?.find(b=>Math.abs(p.x-b.x)<b.w/2 && Math.abs(p.y-b.y)<b.h/2);
    if (badge) {
      Book.tab=badge.tab; Book.seek=false; Snd.page(); go(Book); return;
    }
    const f=this.group.find(o=>Math.abs(p.x-o.x)<this.cell*.5 && Math.abs(p.y-o.y)<this.cell*.5);
    if (f) { f.t=T; Snd.kal(this.group.indexOf(f)%11); Fx.burst(f.x,f.y,7,{k:'heart',col:'#ff91bc'}); }
    else if (p.y<this.top) { Fx.rain(34,'star'); Hero.cheer(2); Snd.win(); }
  },
  draw(c) {
    const t=T-this.t0, z=this.cell;
    const bg=c.createLinearGradient(0,0,0,H);
    bg.addColorStop(0,'#1d175e'); bg.addColorStop(.59,'#6545a8'); bg.addColorStop(1,'#d780aa');
    c.fillStyle=bg; c.fillRect(0,0,W,H);
    for(let i=0;i<36;i++) {
      c.globalAlpha=.42+.22*Math.sin(2*T+i);
      put(c,bit('star','#fff0ad'),W*((i*.5337)%1),H*((i*.827)%1),.22+(i%5)*.06,T*.3+i);
    }
    c.globalAlpha=1;
    const r=this.r,x=W/2, y=this.top*.56, hero=Math.min(this.top*.83,W*.23);
    shine(c,x,y,hero*1.3,.76);
    Hero.draw(c,x,y,hero,{look:lastTouch()});
    this.crown(c,x,y-hero*.405,hero*.37);
    const px=Math.min(W*.056,r*.98), spread=Math.min(W*.29,hero*1.13);
    this.badges=[];
    for (const dir of [-1,1]) {
      const xx=x+dir*spread, yy=y+Math.min(hero*.24,15);
      this.badges.push({x:xx,y:yy-px*.46,tab:dir>0?1:0,w:Math.max(44,px*3.8),h:Math.max(44,px*3)});
      panel(c,xx-px*1.79,yy-px*.75,px*3.58,px*1.5,px*.75,INK);
      say(c,dir===1?secretScore():this.group.length+'/'+this.group.length,xx,yy,px,'pale');
      if (dir>0) put(c,bit('star','#ffd679'),xx,yy-px*1.44,px/15,.18);
      else this.crown(c,xx,yy-px*1.45,px*1.5);
    }
    for(let i=0;i<this.rows;i++){
      const q=this.group[i*this.cols], w=this.cols*z;
      panel(c,x-w/2,q.y+.23*z,w,z*.28,z*.14,'rgba(47,21,96,.46)');
      panel(c,x-w/2,q.y+.22*z,w,z*.22,z*.11,'rgba(255,226,170,.48)');
    }
    let painted=0;
    for (const [i,q] of this.group.entries()) {
      const size=Math.round(z*.93);
      if (!Cache.has('p|'+q.p.id+'|'+size+'|full') && ++painted>3) continue;
      const jump=clamp(1-(T-q.t)*1.62), scale=back((t-.037*i)*3);
      if (scale<=0) continue;
      const bob=Math.sin(T*2.1+i*2.3);
      shine(c,q.x,q.y,z*.62,.35,HUES[q.p.world]);
      put(c,pic(q.p.id,size,'full'),q.x,q.y+z*(.018*bob-.23*Math.sin(Math.PI*jump)),scale*(1+jump*.19),bob*.038+jump*.14);
    }
    disc(c,14+r,14+r,r,'x',{id:'x',dark:1});
  }
};
