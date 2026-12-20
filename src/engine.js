/* Drone engine. VI / GI (parameter indexes) are injected above this code. */
const NV=Object.keys(VI).length, TAB=4096, ST=new Float32Array(TAB+2);
for(let i=0;i<TAB+2;i++)ST[i]=Math.sin(2*Math.PI*i/TAB);
const sn=p=>{p=(p-Math.floor(p))*TAB;const i=p|0;return ST[i]+(ST[i+1]-ST[i])*(p-i)};
const th=x=>{if(x>3)return 1;if(x<-3)return -1;const q=x*x;return x*(27+q)/(27+9*q)};
const saw=(p,d)=>{let v=2*p-1;if(p<d){const t=p/d;v-=t+t-t*t-1}else if(p>1-d){const t=(p-1)/d;v-=t*t+t+t+1}return v};
const pow2=n=>{let s=1;while(s<n)s*=2;return s};
/* repeat pitch in whole semitones, with a wide dead zone so the middle is exactly no change */
const PST=x=>Math.abs(x-.5)<.04?0:Math.round((x-.5)*24);
const on1=(x,on,u,d)=>on?Math.min(1,x+u):Math.max(0,x-d),ET=[.25,.5,.75,1,1.5,2,3,4];
const cl=(x,a,b)=>x<a?a:x>b?b:x, SRCI=[0,1,2,3,6], OCT=[.25,.5,1.5,2,4], JUMP=[.5,2,1.5,.75,4/3,.25,4,.667];
const R_=n=>Array.from({length:n},(_,i)=>i);
const LUSH=[-1,-.62,-.23,.27,.58,1], LEN=[31.7,37.1,41.3,47.9,53.3,59.9,67.7,73.1];
class Drone extends AudioWorkletProcessor{
 constructor(){super();const sr=sampleRate;
  this.tg=null;this.on=new Uint8Array(8);this.lfT=new Float32Array(8);this.gate=0;this.gateOn=0;this.bend=0;this.bendT=0;this.time=Math.random()*500;
  this.v=[];for(let i=0;i<8;i++)this.v.push({env:0,lf:null,lp:Math.random(),r0:Math.random()*2-1,r1:Math.random()*2-1,m:0,pu:new Float64Array(8).map(Math.random),wa:new Float64Array(3).map(Math.random),lu:new Float64Array(6).map(Math.random),da:new Float64Array(3),sub:0,fm:0,last:0,w:new Float64Array(7),gl:0,gr:0,lz:0,rz:0,n1:0,n2:0,f:new Float64Array(8),seed:i*7.31,pk:0,out:new Float32Array(128),dc:[0,0],am:new Float32Array(128),lz3:[1+i,2,20+i],chao:0,sx:0,sp:0,st:-1,sr:1,se:0,sa:0,sv:0,so:0,sos:0,sc:0,scs:0,span:.5,rat:0,rk:0,rot:i*3,seq:Float32Array.from({length:16},()=>Math.random()*2-1),sch:Float32Array.from({length:16},Math.random),svl:Float32Array.from({length:16},Math.random),b1:0,b2:0,y1:0,y2:0,bm:1,bg:1,bgs:1});
  this.L=new Float32Array(128);this.R=new Float32Array(128);this.F=new Float32Array(128);this.mL=new Float32Array(128);this.mR=new Float32Array(128);this.sL=new Float32Array(128);this.sR=new Float32Array(128);this.I=[0,1,2,3].map(()=>new Float32Array(128));this.stem=0;this.vs=R_(16).map(()=>new Float32Array(128));this.vo=R_(16).map(()=>new Float32Array(128));this.beat=0;this.bps=1;this.ext=null;this.man=0;this.fx=0;this.mr=.5;this.mmode=0;this.initGlitch();this.pe=new Float64Array(8);this.gtE=1;this.rph=0;this.rf=1;this.csh=[0,0];this.ccnt=0;this.slz=[0,0];this.sei=0;this.seo=0;this.ri=-1;
  this.dn=pow2(2.3*sr);this.dL=new Float32Array(this.dn);this.dR=new Float32Array(this.dn);this.dw=0;this.dd=0;this.dz=[0,0];this.dh=[0,0];
  this.rn=pow2(.26*sr);this.rb=LEN.map(()=>new Float32Array(this.rn));this.rd=new Float64Array(8);this.rz=new Float64Array(8);this.rw=0;this.x=new Float64Array(8);
  this.pn=pow2(.3*sr);this.pL=new Float32Array(this.pn);this.pR=new Float32Array(this.pn);this.pd=0;
  this.sb=new Float32Array(16384);this.sg=0;this.sz=0;this.fr=0;
  this.ms=new Float64Array(8);this.hp=new Float64Array(4);this.G={};this.cnt=0;this.rec=null;this.rp=0;
  this.port.onmessage=e=>{const m=e.data;if(m.p){if(!this.tg){this.c=Float64Array.from(m.p);this.tg=m.p}this.tg=m.p;this.lfT=m.lf;this.on=m.on}
   if(m.gate!=null)this.gateOn=m.gate;if(m.st)this.steps=m.st;if(m.man!=null)this.man=m.man;if(m.mr!=null){if(m.mr!==this.mr)this.mrc=1;this.mr=m.mr}if(m.fx!=null)this.fx=m.fx;if(m.clk!==undefined){this.ext=m.clk;if(m.clk){const d=m.clk.beat-this.beat;this.beat+=Math.abs(d)>.5?d:d*.3}}
   if(m.bend!=null)this.bendT=m.bend;
   if(m.stems!=null&&!this.rec)this.setStems(m.stems);if(m.rec===1)this.newRec();if(m.rec===0&&this.rec){const n=this.rp*2;this.port.postMessage({chunk:this.rec.slice(0,n),stems:this.sr_&&this.sr_.map((b,i)=>this.su[i]?b.slice(0,n):null),end:1});this.rec=this.sr_=null}}}
 newRec(){this.rec=new Float32Array(16384);this.sr_=this.stem?R_(9).map(()=>new Float32Array(16384)):null;this.su=new Uint8Array(9);this.rp=0}
 /* for separate files, each voice gets its own pair of channels (4 to 19) through the same glitch moves as the mix */
 setStems(on){this.stem=on?1:0;this.gb.length=4;this.go.length=2;if(on){for(let i=0;i<16;i++){this.gb.push(new Float32Array(this.gn));this.go.push(new Float32Array(this.gn))}}}
 /* one voice's generative pattern: a looping rhythm that can slip off the grid and rewrite itself */
 seq(i,V){
  const o=i*NV,t=this.tg,c=this.c,T=k=>t[o+VI[k]],gg=k=>c[8*NV+GI[k]],bt=128/sampleRate,pat=T('pat'),live=pat>.004;
  V.sx+=((live?1:0)-V.sx)*(1-Math.exp(-bt/.08));
  if(live){
   const len=T('steplen'),lo=gg('loose'),rnd=gg('rnd'),gp=this.beat/len;
   if(lo<.02)V.sp=gp;else{V.sp+=bt*this.bps/len*V.sr;let d=gp-V.sp;d-=Math.round(d);V.sp+=d*(1-lo)*(1-lo)*Math.min(1,bt*6)}
   const st=Math.floor(V.sp);
   if(st>V.st||V.st-st>1){V.st=st;V.sr=Math.pow(2,(Math.random()*2-1)*lo*1.6);V.rat=0;
    const n=Math.round(T('loop')),x=((st%n)+n)%n,vr=T('vary');
    if(Math.random()<vr*.5)V.seq[x]=Math.random()*2-1;if(Math.random()<vr*.4)V.sch[x]=Math.random();
    const hits=Math.max(1,Math.round(pat*n));let hit=(x*hits+V.rot)%n<hits;if(hits<n&&Math.random()<rnd*.35)hit=!hit;
    if(hit){const d=cl(Math.round(V.seq[x]*T('sPit')*8),-14,14);V.so=this.steps?this.steps[i*29+14+d]:0;if(Math.random()<rnd*rnd)V.so+=(Math.random()*2-1)*rnd*.6;
     V.sc=SRCI[Math.min(4,V.sch[x]*5|0)];V.span=Math.random();V.rk=0;if(Math.random()<T('ratch'))V.rat=2+(Math.random()*3|0);this.fire(V,x===0?1:.55+.45*V.svl[x],T('sGl'))}}
   else if(V.rat){const q=Math.floor((V.sp-st)*V.rat);if(q>V.rk&&q<V.rat){V.rk=q;this.fire(V,V.sv*.85,T('sGl'))}}
  }else V.so=0;
  if(V.sa){V.se+=bt/Math.max(bt,c[o+VI.ssoft]);if(V.se>=V.sv){V.se=V.sv;V.sa=0}}else V.se*=Math.exp(-3*bt/c[o+VI.sdec]);
  V.sos+=(V.so-V.sos)*(1-Math.exp(-bt/.005))}
 fire(V,v,g){V.sv=v;V.sa=1;if(V.se>v*.5)V.se=v*.5;if(g>0&&Math.random()<g)this.force=1}
 initGlitch(){const n=this.gn=pow2(5*sampleRate);this.gb=[0,1,2,3].map(()=>new Float32Array(n));this.go=[0,1].map(()=>new Float32Array(n));
  this.gw=0;this.gs=0;this.gsi=0;this.gsr=1;this.ev=null;this.gx=0;this.tsp=1;this.lag=0;this.lg=1;this.rec2=0;this.hw=0;this.hl=0;this.hp2=0;this.hold=0;this.fzw=0;this.fzp=0;this.force=0;this.cnt2=0;this.held=new Float64Array(20);this.fdc=new Float64Array(20);this.gr=Array.from({length:6},(_,i)=>({p:0,t:0,len:0,s:1,q:i/6}));this.mst=0;this.act2=0;
  this.wb=[0,1].map(()=>new Float32Array(pow2(.1*sampleRate)));this.ww=0;this.wd=0;this.wl=[0,0,0,0];this.wg=1;this.wgs=1;this.wcr=0;this.wfol=0}
 event(type,pos,len,rnd){const E={type,start:pos-len,len,s:1,t:0};
  if(type===0){E.len=Math.max(40,len/Math.pow(2,Math.floor(Math.random()*(2+3*rnd))));E.start=pos-E.len;if(Math.random()<rnd*.25)E.s=-1}
  if(type===1)E.s=-1;if(type===2)E.s=JUMP[Math.random()*(3+5*rnd)|0];return E}
 glitch(){
  const sr=sampleRate,n=128,bt=n/sr,G=k=>this.c[8*NV+GI[k]],CN=this.stem?20:4,vs=this.vs,vo=this.vo,bs=this.bs||(this.bs=new Float64Array(8)),IN=this.IN||(this.IN=new Float64Array(20)),I=this.I,B=this.gb,O=this.go,GN=this.gn,gm=GN-1,spb=sr/this.bps,slice=G('gslice'),rnd=G('rnd'),lo=G('loose'),slen=cl(slice*spb,96,GN*.4)|0;
  const chance=G('gchance'),crush=G('gcrush'),smear=G('gsmear'),tape=G('gtape'),fb=G('gfb'),mix=G('gmix'),hold=this.tg[8*NV+GI.ghold]>.5&&(this.hold||this.gate>.5&&this.gw>cl(4*spb,2000,GN*.7)),m1=this.man&1,m2=this.man&2,fx=this.fx,mode=m1?1:fx&1?2:fx&2?3:0,ml=cl(this.mr*spb,96,GN*.4)|0;
  /* slice clock */
  const gp=this.beat/slice;if(lo<.02)this.gs=gp;else{this.gs+=bt*this.bps/slice*this.gsr;let d=gp-this.gs;d-=Math.round(d);this.gs+=d*(1-lo)*(1-lo)*Math.min(1,bt*6)}
  const si=Math.floor(this.gs),edge=si>this.gsi||this.gsi-si>1;if(edge){this.gsi=si;this.gsr=Math.pow(2,(Math.random()*2-1)*lo*1.6)}
  if(hold&&!this.hold){this.hw=this.gw;this.hl=cl(4*spb,2000,GN*.7)|0;this.hp2=0}this.hold=hold;
  const base=()=>(hold?this.hw-this.hl+this.hp2:this.gw-1)-this.lag;
  /* pads that loop the last slice: stutter, reverse, octave */
  if(mode&&(mode!==this.mmode||this.mrc)){const s=mode===1?1:mode===2?-1:OCT[Math.min(4,G('xoct')*5|0)];this.ev={type:0,start:base()-ml,len:ml,s,t:0,man:1,g:1}}
  else if(!mode&&this.mmode)this.ev=null;
  else if(!mode&&fx&8){const sp=Math.floor(this.beat/this.mr);if(sp!==this.scs||!this.ev){this.scs=sp;const c=G('xscr');this.ev=Math.random()<.5+.5*c?this.event(Math.random()*(c>.5?4:3)|0,base()-(Math.random()*G('xsrch')*8|0)*ml,ml,c):null;this.evl=0}}
  else if(!mode&&(edge||this.force)){const w=[G('gstut'),G('grev'),G('gpit'),G('gdrop')],tot=w[0]+w[1]+w[2]+w[3];
   if(tot>.01&&(this.force||Math.random()<chance)){let q=Math.random()*tot,j=0;while(j<3&&(q-=w[j])>0)j++;this.ev=this.event(j,base(),slen,rnd);this.evl=this.force&&!edge?1:0}
   else if(edge){if(this.evl)this.evl=0;else this.ev=null}}
  this.mst=m1;this.mmode=mode;this.force=0;this.mrc=0;
  if(m2&&this.fzw<.001)this.fzp=base();
  const tm=fx&16;if(tm)this.tup=1;const busy=tm||this.tup||this.ev||this.gx>.0005||crush>.001||smear>.001||tape>.004||this.tsp<.998||this.lag>0||hold||fb>.002||m2||this.fzw>.0005;
  this.act2+=((busy?1:0)-this.act2)*(busy?1:1-Math.exp(-bt/.02));
  const M=[this.mL,this.mR,this.sL,this.sR],write=!hold&&!mode;
  if(CN>4)for(let i=0;i<8;i++)bs[i]=this.v[i].bus||0;
  if(!busy){for(let k=0;k<n;k++){const w=this.gw&gm;for(let c=0;c<4;c++){const x=I[c][k];B[c][w]=x;M[c][k]+=x}O[0][w]=I[0][k];O[1][w]=I[1][k];for(let c=4;c<CN;c++){const y=vs[c-4][k],z=y*bs[(c-4)>>1];B[c][w]=z;O[c-2][w]=z;vo[c-4][k]=y}this.gw++}return}
  const tT=cl(1-tape*1.03,0,1),tsd=1/(G('xtape')*sr),tsu=1/(G('xspin')*sr),rdec=1-G('xdec')*.6,rpit=Math.pow(2,PST(G('xpitch'))/12),bits=Math.pow(2,13*(1-crush)+.8),dsf=1+crush*crush*38,ca=Math.min(1,crush*25),H=this.held,hk=Math.min(1,smear*1.3),x=this.gX||(this.gX=new Float64Array(20)),g=this.gG||(this.gG=new Float64Array(20));
  for(let k=0;k<n;k++){
   const w=this.gw&gm;for(let c=0;c<4;c++)IN[c]=I[c][k];for(let c=4;c<CN;c++)IN[c]=vs[c-4][k]*bs[(c-4)>>1];
   if(write){for(let c=0;c<CN;c++){let f=0;if(fb>.002){f=O[c<4?c&1:c-2][(this.gw-slen)&gm];this.fdc[c]+=(f-this.fdc[c])*.002;f=(f-this.fdc[c])*fb*(c===2||c===3?.5:1)}B[c][w]=fb>.002?th(IN[c]+f):IN[c]}}
   if(tm)this.tsp=Math.max(0,this.tsp-tsd);else if(this.tup){this.tsp=Math.min(tT,this.tsp+tsu);if(this.tsp>=tT-.001)this.tup=0}else this.tsp+=(tT-this.tsp)*(5/sr);
   let hg=1;if(hold){this.hp2+=1;if(this.hp2>=this.hl)this.hp2=0;hg=Math.min(1,this.hp2/160,(this.hl-this.hp2)/160)}
   if(this.tsp<.997)this.lag+=1-this.tsp;else if(this.lag>0)this.rec2=1;
   if(this.lag>GN*.6)this.rec2=1;
   if(this.rec2){this.lg-=.004;if(this.lg<=0){this.lg=0;this.lag=0;this.rec2=0}}else if(this.lg<1)this.lg=Math.min(1,this.lg+.004);
   const pos=(hold?this.hw-this.hl+this.hp2:this.gw)-this.lag,pi=Math.floor(pos),pf=pos-pi,pg=hg*this.lg*Math.min(1,this.tsp*6);
   const E=this.ev;this.gx+=((E?1:0)-this.gx)*.02;
   if(pf>0){for(let c=0;c<CN;c++){const b=B[c];x[c]=(b[pi&gm]+(b[(pi+1)&gm]-b[pi&gm])*pf)*pg}}else for(let c=0;c<CN;c++)x[c]=B[c][pi&gm]*pg;
   if(this.gx>.0005){const E2=E||this.lastE,gx=this.gx;if(E2){this.lastE=E2;
     if(E2.type===3){for(let c=0;c<CN;c++)x[c]*=1-gx}
     else{let a=Math.abs(E2.s),dur=E2.len/a;if(E2.t>=dur){E2.t=0;if(E2.man){E2.g*=rdec;E2.s=cl(Math.abs(E2.s*rpit),.125,4)*Math.sign(E2.s);a=Math.abs(E2.s);dur=E2.len/a}}const q=E2.s>0?E2.start+E2.t*E2.s:E2.start+E2.len-E2.t*a,qi=Math.floor(q),qf=q-qi,wn=Math.min(1,E2.t/36,(dur-E2.t)/36);E2.t++;
      for(let c=0;c<CN;c++){const b=B[c];x[c]=x[c]*(1-gx)+(b[qi&gm]+(b[(qi+1)&gm]-b[qi&gm])*qf)*wn*gx*(E2.g??1)}}}}
   this.fzw+=((m2?1:0)-this.fzw)*.0012;const gw=Math.max(hk,this.fzw);
   if(gw>.0005){g.fill(0);
    for(const r of this.gr){if(r.t>=r.len){const fz=this.fzw>.3,L=(fz?.12+.2*Math.random():.05+.22*Math.random())*sr|0;r.s=Math.random()<rnd*.35?(Math.random()<.5?.5:2):1;r.len=r.len?L:(r.q*.2*sr|0)+200;r.t=0;r.p=(fz?this.fzp-Math.random()*.07*sr:pos-Math.random()*smear*1.7*sr)-L*2}
     const s=ST[(r.t/r.len*.5*TAB)|0],e=s*s*.66,i=(r.p+r.t*r.s)|0;r.t++;for(let c=0;c<CN;c++)g[c]+=B[c][i&gm]*e}
    const cv=Math.sqrt(1-gw),sv=Math.sqrt(gw);for(let c=0;c<CN;c++)x[c]=x[c]*cv+g[c]*sv}
   if(ca>0){this.cnt2+=1;if(this.cnt2>=dsf){this.cnt2-=dsf;for(let c=0;c<CN;c++)H[c]=Math.round(x[c]*bits)/bits}for(let c=0;c<CN;c++)x[c]+=(H[c]-x[c])*ca}
   if(write){O[0][w]=x[0];O[1][w]=x[1];for(let c=4;c<CN;c++)O[c-2][w]=x[c]}for(let c=4;c<CN;c++)vo[c-4][k]=vs[c-4][k]-IN[c]*mix+x[c]*mix;
   for(let c=0;c<4;c++)M[c][k]+=I[c][k]*(1-mix)+x[c]*mix;
   if(write)this.gw++}}
 voice(i){
  const V=this.v[i],c=this.c,o=i*NV,sr=sampleRate,P=k=>c[o+VI[k]],n=128,bt=n/sr,T=this.time,s=V.seed;
  const on=this.on[i];V.env=on?Math.min(1,V.env+bt/P('atk')):Math.max(0,V.env-bt/P('rel'));
  if(V.lf===null)V.lf=this.lfT[i];
  const glide=c[8*NV+GI.glide];V.lf+=(this.lfT[i]-V.lf)*(1-Math.exp(-bt*4/glide));
  this.seq(i,V);
  const rate=P('rate'),aud=cl((rate-15)/15,0,1),depth=P('depth');
  if(aud<=0||(!on&&V.env<=0)){V.lp+=rate*bt;if(V.lp>=1){V.lp-=Math.floor(V.lp);V.r0=V.r1;V.r1=Math.random()*2-1}}
  if(!on&&V.env<=0){V.pk=0;V.gl=V.gr=0;if(!V.quiet){this.vs[i*2].fill(0);this.vs[i*2+1].fill(0);V.out.fill(0);V.quiet=1}return}V.quiet=0;
  const sq=V.sx,se=V.se;
  const lp=V.lp,h=(1-Math.cos(Math.PI*lp))/2,sh=P('shape')*5,a=Math.min(4,sh|0),fr=sh-a;
  if(a>=4){const z=V.lz3,N=4,d=Math.min(.02,rate*bt*1.2/N);for(let q=0;q<N;q++){const dx=10*(z[1]-z[0]),dy=z[0]*(28-z[2])-z[1],dz=z[0]*z[1]-2.667*z[2];z[0]+=dx*d;z[1]+=dy*d;z[2]+=dz*d}V.chao=cl(z[0]/18,-1,1)}
  const W=j=>j===0?Math.sin(2*Math.PI*lp):j===1?1-4*Math.abs(((lp+.25)%1)-.5):j===2?2*lp-1:j===3?V.r0+(V.r1-V.r0)*h:j===4?V.r1:V.chao;
  V.m+=(W(a)*(1-fr)+W(a+1)*fr-V.m)*(1-Math.exp(-bt/.03));
  const m=V.m*depth*(1-aud),dr=P('drift')*c[8*NV+GI.gdrift]*16;
  const wob=(r,q)=>(Math.sin(T*r+s+q)+Math.sin(T*r*1.618+s*2.1+q*3))*.5;
  const tim=Math.max(0,Math.min(1,P('timbre')+m*P('mTimbre')*.5+sq*P('sTim')*se*.6));
  const f=Math.pow(2,V.lf+V.sos*sq+(P('fine')+this.bend*200+dr*wob(.23,0)+m*P('mPitch')*100)/1200),base=Math.min(.4,f/sr),det=P('detune');
  const L=this.L,R=this.R,F=this.F;L.fill(0);R.fill(0);
  const fa=P('fm')*.95;if(fa>.001){for(let k=0;k<n;k++){V.fm+=base*2;if(V.fm>=1)V.fm-=1;F[k]=1+fa*sn(V.fm)}}else F.fill(1);
  const nb=P('nb'),nm=P('nbm'),N=this.v[(i+7)%8].out,nf=nb*(1-nm)*2.2,ring=nb*nm,AM=V.am;
  if(nf>.001)for(let k=0;k<n;k++)F[k]+=nf*N[k];
  if(aud>0){const pd=aud*depth*P('mPitch')*.9,ad=aud*depth*P('mLevel'),inc=rate/sr;let p=V.lp,r0=V.r0,r1=V.r1;
   const A=(j,p)=>j===0?sn(p):j===1?1-4*Math.abs(((p+.25)%1)-.5):j===2?2*p-1:j===3?r0+(r1-r0)*p:r1;
   for(let k=0;k<n;k++){p+=inc;if(p>=1){p-=1;r0=r1;r1=Math.random()*2-1}const y=A(a,p)*(1-fr)+A(a+1,p)*fr;F[k]+=pd*y;AM[k]=1-ad*(.5-.5*y)}V.lp=p;V.r0=r0;V.r1=r1}
  if(nf>.001||aud>0)for(let k=0;k<n;k++){const y=F[k];F[k]=y<.02?.02:y>2.4?2.4:y}
  const w=[P('pure'),P('warm'),P('lush'),P('dark'),P('sub'),P('noise'),P('broken')],w0=V.w;
  V.scs+=(sq*P('sChr')-V.scs)*.3;if(V.scs>.001){const x=V.scs,tot=Math.max(.6,Math.min(1.3,w[0]+w[1]+w[2]+w[3]+w[6]));for(const j of SRCI)w[j]=w[j]*(1-x)+(j===V.sc?tot*x:0);for(const j of SRCI)w[j]=w0[j]+(w[j]-w0[j])*.5}
  const act=j=>w[j]>.0005||w0[j]>.0005;
  if(act(0)){let tot=0;const am=[];for(let j=0;j<8;j++){const x=Math.pow(j+1,-(2.6-2.1*tim))*(.62+.38*Math.sin(T*(.31+.083*j)+s*(j+1)))*(base*(j+1)<.45?1:0);am.push(x);tot+=x*x}
   const g=.62/Math.sqrt(tot+.15),d=(w[0]-w0[0])/n;
   for(let j=0;j<8;j++){const b=base*(j+1)*Math.pow(2,det*.06*wob(.17,j)/12),pn=(j&1?1:-1)*Math.min(.5,j*.12),al=am[j]*g*(1-pn),ar=am[j]*g*(1+pn);let p=V.pu[j],ww=w0[0];
    for(let k=0;k<n;k++){p+=b*F[k];p-=p|0;const y=sn(p)*ww;L[k]+=y*al;R[k]+=y*ar;ww+=d}V.pu[j]=p}}
  if(act(1)){const d=(w[1]-w0[1])/n,pw=.5+.12*Math.sin(T*.37+s),sq=tim*.85;
   for(let j=0;j<3;j++){const b=base*Math.pow(2,((j-1)*det+dr*.5*wob(.31,j+5))/1200),al=.3*(1-(j-1)*.35),ar=.3*(1+(j-1)*.35);let p=V.wa[j],ww=w0[1];
    for(let k=0;k<n;k++){const dt=b*F[k];p+=dt;p-=p|0;let q=p+pw;q-=q|0;const y=(saw(p,dt)-sq*saw(q,dt))*ww;L[k]+=y*al;R[k]+=y*ar;ww+=d}V.wa[j]=p}}
  if(act(2)){const d=(w[2]-w0[2])/n,k1=1-Math.exp(-2*Math.PI*Math.min(.3,base*(2+18*tim*tim)));let lz=V.lz,rz=V.rz;const A=this.A||(this.A=new Float32Array(128)),B=this.B||(this.B=new Float32Array(128));A.fill(0);B.fill(0);
   for(let j=0;j<6;j++){const b=base*(j===5?2:1)*Math.pow(2,(LUSH[j]*(4+det*.9)+5*wob(.43,j)+dr*.4*wob(.2,j+9))/1200),pn=(j&1?.75:-.75);let p=V.lu[j];const g=j===5?.12:.25,al=g*(1-pn),ar=g*(1+pn);
    for(let k=0;k<n;k++){const dt=b*F[k];p+=dt;p-=p|0;const y=saw(p,dt);A[k]+=y*al;B[k]+=y*ar}V.lu[j]=p}
   let ww=w0[2];for(let k=0;k<n;k++){lz+=(A[k]-lz)*k1;rz+=(B[k]-rz)*k1;L[k]+=lz*1.5*ww;R[k]+=rz*1.5*ww;ww+=d}V.lz=lz;V.rz=rz}
  if(act(3)){const d=(w[3]-w0[3])/n,ix=.05+.55*tim+.12*wob(.19,2),fb=.06+.14*tim,ng=2*Math.sin(Math.PI*Math.min(.2,base*(2.5+wob(.13,4))));let [p,q,r]=V.da,la=V.last,n1=V.n1,n2=V.n2,ww=w0[3];
   for(let k=0;k<n;k++){const b=base*F[k];p+=b;p-=p|0;q+=b*.5;q-=q|0;r+=b*1.4983;r-=r|0;
    const u=Math.random()*2-1;n1+=ng*n2;n2+=ng*(u*.12-n1-.08*n2);
    la=sn(p+ix*sn(q+.35*ix*sn(r))+fb*la);const y=(la*.5+n1*(.25+.3*tim))*ww,z=(la*.5+n2*(.25+.3*tim))*ww;L[k]+=y;R[k]+=z;ww+=d}
   V.da[0]=p;V.da[1]=q;V.da[2]=r;V.last=la;V.n1=n1;V.n2=n2}
  if(act(4)){const d=(w[4]-w0[4])/n;let p=V.sub,ww=w0[4];for(let k=0;k<n;k++){p+=base*.5;p-=p|0;const y=sn(p)*ww*.7;L[k]+=y;R[k]+=y;ww+=d}V.sub=p}
  if(act(5)){const d=(w[5]-w0[5])/n;let ww=w0[5];for(let k=0;k<n;k++){L[k]+=(Math.random()-.5)*ww;R[k]+=(Math.random()-.5)*ww;ww+=d}}
  if(act(6)){const d=(w[6]-w0[6])/n,kx=.12+1.15*tim;if(Math.random()<bt*2.2)V.bm=[1,1,1,.5,1.5,2,.97,1.06][Math.random()*8|0];if(Math.random()<bt*1.6)V.bg=Math.random()<.45?.12:1;
   let {b1,b2,y1,y2,bgs}=V,ww=w0[6];for(let k=0;k<n;k++){const b=Math.min(.45,base*F[k]*V.bm);b1+=b*(1+.6*y2);b1-=b1|0;b2+=b*1.4983*(1+.6*y1);b2-=b2|0;y1=sn(b1+kx*y2);y2=sn(b2+kx*.83*y1);bgs+=(V.bg-bgs)*.01;const g=.5*ww*bgs;L[k]+=y1*g;R[k]+=(.6*y1+.55*y2)*g;ww+=d}
   V.b1=b1;V.b2=b2;V.y1=y1;V.y2=y2;V.bgs=bgs}
  for(let j=0;j<7;j++)w0[j]=w[j];
  const fo=P('fold'),fg=1+fo*6,dg=1+P('drive')*P('drive')*14,dn=1/Math.pow(dg,.65);
  const fc=Math.max(20,Math.min(.42*sr,P('cut')*Math.pow(2,(tim-.5)*3+m*P('mCut')*3+sq*P('sCut')*(se*4-.8)))),g=Math.tan(Math.PI*fc/sr),rs=P('res')*Math.max(0,Math.min(1,(.4-fc/sr)/.2)),k1=1.6-1.5*rs,k2=1.6-.6*rs;
  const a1=1/(1+g*(g+k1)),a2=g*a1,a3=g*a2,b1=1/(1+g*(g+k2)),b2=g*b1,b3=g*b2,z=V.f;
  const lev=P('level'),amp=V.env*V.env*lev*lev*1.1*(1-depth*(1-aud)*P('mLevel')*(.5-.5*V.m))*(1-sq*P('sLvl')*(1-se)),pan=Math.max(-1,Math.min(1,P('pan')+m*P('mPan')+sq*P('sPan')*(V.span*2-1))),an=(pan+1)*Math.PI/4;
  const gl=Math.cos(an)*1.414*amp,gr=Math.sin(an)*1.414*amp,dl=(gl-V.gl)/n,ddr=(gr-V.gr)/n,snd=Math.min(1,P('send')+sq*P('sSp')*se),bus=P('gsend'),I=this.I,out=V.out,ev=V.env;V.bus=bus;let x0=V.gl,x1=V.gr,pk=0;
  for(let ch=0;ch<2;ch++){const B=ch?R:L,M=ch?this.mR:this.mL,S=ch?this.sR:this.sL,GM=I[ch],GS=I[ch+2],VS=this.vs[i*2+ch],q=ch*4,dd=ch?ddr:dl;let gg=ch?x1:x0,c1=z[q],c2=z[q+1],c3=z[q+2],c4=z[q+3],dcv=V.dc[ch];
   for(let k=0;k<n;k++){let x=B[k];if(ring>.001)x=x*(1-ring)+x*N[k]*3.2*ring;if(fo>.001)x=x*(1-fo)+Math.sin(x*fg)*.7*fo;x=th(x*dg)*dn;
    let v3=x-c2,v1=a1*c1+a2*v3,v2=c2+a2*c1+a3*v3;c1=2*v1-c1;c2=2*v2-c2;x=v2;
    v3=x-c4;v1=b1*c3+b2*v3;v2=c4+b2*c3+b3*v3;c3=2*v1-c3;c4=2*v2-c4;
    dcv+=(v2-dcv)*.0014;v2-=dcv;let y=v2*gg;gg+=dd;if(aud>0)y*=AM[k];if(!ch)out[k]=th(v2)*ev;VS[k]=y;const yb=y*bus,yd=y-yb;M[k]+=yd;S[k]+=yd*snd;GM[k]+=yb;GS[k]+=yb*snd;if(y>pk)pk=y}
   z[q]=c1;z[q+1]=c2;z[q+2]=c3;z[q+3]=c4;V.dc[ch]=dcv}
  V.gl=gl;V.gr=gr;V.pk=Math.max(pk,V.pk*.9)}
 process(_,outs){
  const O=outs[0],n=128,sr=sampleRate,bt=n/sr;if(!this.tg||!O[0])return true;const c=this.c,t=this.tg,a=1-Math.exp(-bt/.045);
  for(let i=0;i<c.length;i++){if(i<8*NV&&i%NV===VI.level){const q=i/NV|0;if(!this.on[q]&&this.v[q].env>0)continue}c[i]+=(t[i]-c[i])*a}
  this.time+=bt;this.bend+=(this.bendT-this.bend)*a;
  const {mL,mR,sL,sR}=this,G=k=>c[8*NV+GI[k]];mL.fill(0);mR.fill(0);sL.fill(0);sR.fill(0);
  for(const b of this.I)b.fill(0);this.bps=(this.ext?this.ext.bpm:G('tempo'))/60;this.beat+=bt*this.bps;
  for(let i=0;i<8;i++)this.voice(i);this.glitch();
  const g0=this.gate;this.gate=this.gateOn?Math.min(1,g0+bt/4):Math.max(0,g0-bt/6);
  /* the gate feeds the effects too, so fading out leaves the reverb to ring */
  const e0=g0*g0,de=(this.gate*this.gate-e0)/n;
  /* performance pads: one smoothed amount each. 0 gate, 1 dive, 2 echo send, 3 echo tail, 4 wash, 5 crush, 6 shred, 7 ring */
  const fx=this.fx,pe=this.pe,ef=(j,on,up,dn)=>{pe[j]+=((on?1:0)-pe[j])*(1-Math.exp(-bt/(on?up:dn)))};
  ef(0,fx&4,.005,.02);pe[1]=on1(pe[1],fx&32,bt/G('xdive'),bt/.25);ef(2,fx&64,.01,.03);ef(3,fx&64,.01,1.5+G('xecho')*5);ef(4,fx&128,.15,.8);ef(5,fx&256,.004,.03);ef(6,fx&512,.004,.03);ef(7,fx&1024,.004,.03);
  const gtD=G('xgate')*pe[0],gtW=G('xgw'),gtK=1-Math.exp(-1/(sr*(.0008+G('xgsm')*.03))),gtP=this.beat/this.mr,gtB=this.bps/this.mr/sr;
  const cbits=Math.pow(2,1+G('xbits')*11),crt=1+G('xcrate')*G('xcrate')*60,shg=1+G('xshred')*G('xshred')*40,shk=1-Math.exp(-2*Math.PI*Math.min(.45,G('xstone')/sr)),rmx=G('xrmix');
  {const rs=Math.floor(this.beat/this.mr);if(rs!==this.ri){this.ri=rs;const j=G('xrrnd');this.rf=Math.random()<j?Math.pow(2,(Math.random()*2-1)*3*j):1}}const rinc=G('xring')*this.rf/sr,hv=Math.max(pe[5],pe[6],pe[7]),plv=1-hv*(1-G('xlvl')),wsh=pe[4],thS=pe[2],thM=pe[3];
  /* delay */
  const dm=this.dn-1,tgt=(thM>.01&&G('xetime')>.02?ET[Math.min(7,G('xetime')*8|0)]*60/(this.ext?this.ext.bpm:G('tempo')):G('dtime'))*sr*(1+.004*G('dwob')*Math.sin(this.time*2.9)+.006*G('dwob')*Math.sin(this.time*.7));if(!this.dd)this.dd=tgt;const dd0=this.dd;this.dd+=(tgt-dd0)*(1-Math.exp(-bt/.25));const dst=(this.dd-dd0)/n;
  const dfb=Math.max(G('dfb'),G('xecho')*thM),dk=1-Math.exp(-2*Math.PI*Math.min(.4,G('dtone')/sr)),dmx=Math.max(G('dmix'),.8*thM);
  /* reverb */
  const fzT=this.tg[8*NV+GI.freeze]>.5?1:0;this.fr+=(fzT-this.fr)*(1-Math.exp(-bt/.12));const fz=this.fr,size=G('size'),dec=G('decay'),rm=this.rn-1,rb=this.rb,x=this.x;
  const dk2=1-Math.exp(-2*Math.PI*Math.min(.45,G('damp')/sr)),rk=dk2+(1-dk2)*fz,gs=[],d0=[],dsl=[];
  for(let j=0;j<8;j++){const l=LEN[j]*.001*size*sr,q=l+G('rmod')*sr*.0012*(1+Math.sin(this.time*(.31+.11*j)+j*1.7))*(1-fz);if(!this.rd[j])this.rd[j]=q;d0.push(this.rd[j]);this.rd[j]+=(q-this.rd[j])*(1-Math.exp(-bt/.3));dsl.push((this.rd[j]-d0[j])/n);const gd=Math.pow(10,-3*l/(dec*sr));gs.push(gd+(1-gd)*fz)}
  const shm=G('shimmer')*.55*(1-fz),pm=this.pn-1,pT=G('predelay')*sr,p0=this.pd;this.pd+=(pT-p0)*(1-Math.exp(-bt/.3));const ps=(this.pd-p0)/n,rvm=Math.max(G('rmix'),(.5+.5*G('xwash'))*wsh);
  /* master */
  const f0=G('mcut'),dv=pe[1]*pe[1]*(3-2*pe[1]),f=f0>G('xdlow')?f0*Math.pow(G('xdlow')/f0,dv):f0,g=Math.tan(Math.PI*Math.min(.45*sr,f)/sr),kq=1.414-1.3*(G('mres')+(Math.max(G('mres'),G('xdres'))-G('mres'))*dv)*Math.max(0,Math.min(1,(.4-f/sr)/.2)),a1=1/(1+g*(g+kq)),a2=g*a1,a3=g*a2,z=this.ms,hk=1-Math.exp(-2*Math.PI*G('lowcut')/sr),hp=this.hp;
  const sg=1+G('sat')*G('sat')*9,sn2=1/Math.pow(sg,.6),wd=G('width'),vol=G('master')*G('master')*1.5;
  const wr_=G('wear'),wn=this.wb[0].length-1,wT=wr_*sr*(.006+.0028*Math.sin(this.time*4.1)+.0016*Math.sin(this.time*1.3+2)+.00016*Math.sin(this.time*43)),wd0=this.wd;this.wd+=(wT-wd0)*(1-Math.exp(-bt/.02));const wds=(this.wd-wd0)/n,won=wr_>.0015||this.wd>.01,wk=1-Math.exp(-2*Math.PI*Math.min(.45,18000*Math.pow(.09,wr_)/sr)),wm=Math.min(1,wr_*12);
  if(Math.random()<bt*(2+wr_*9))this.wg=1-wr_*.95*Math.pow(Math.random(),3);
  const SR=this.rec&&this.sr_,su=this.su;
  let {dw,rw,sg:gr,sz}=this;const {dL,dR,pL,pR,rz,sb,dz,dh}=this,oL=O[0],oR=O[1]||O[0],SW=8192;
  for(let k=0;k<n;k++){
   const e=e0+de*k,dl0=mL[k]*e,dr0=mR[k]*e,il=sL[k]*e+dl0*thS,ir=sR[k]*e+dr0*thS,dl=dl0*(1-wsh),drr=dr0*(1-wsh);
   let rp=dw-(dd0+dst*k);let ri=Math.floor(rp),rf=rp-ri;let yl=dL[ri&dm]+(dL[(ri+1)&dm]-dL[ri&dm])*rf,yr=dR[ri&dm]+(dR[(ri+1)&dm]-dR[ri&dm])*rf;
   dz[0]+=(yl-dz[0])*dk;dz[1]+=(yr-dz[1])*dk;dh[0]+=(dz[0]-dh[0])*.004;dh[1]+=(dz[1]-dh[1])*.004;yl=dz[0]-dh[0];yr=dz[1]-dh[1];
   dL[dw&dm]=th(il+yr*dfb);dR[dw&dm]=th(ir+yl*dfb);
   pL[dw&pm]=il+yl*dmx*.6+dl0*wsh*1.5;pR[dw&pm]=ir+yr*dmx*.6+dr0*wsh*1.5;
   {const z=this.rdc||(this.rdc=[0,0]);z[0]+=(pL[dw&pm]-z[0])*.0015;z[1]+=(pR[dw&pm]-z[1])*.0015;pL[dw&pm]-=z[0];pR[dw&pm]-=z[1]}const pr=dw-(p0+ps*k),pi=Math.floor(pr),pf=pr-pi;const vl=pL[pi&pm]*(1-pf)+pL[(pi+1)&pm]*pf,vr=pR[pi&pm]*(1-pf)+pR[(pi+1)&pm]*pf;dw++;
   let sh=0;if(shm>.0005){gr+=1/SW;if(gr>=1)gr-=1;for(let q=0;q<2;q++){let u=gr+q*.5;if(u>=1)u-=1;const sp=rw-2-(1-u)*SW,si=Math.floor(sp),s=ST[(u*.5*TAB)|0];sh+=sb[si&16383]*s*s}sz+=(sh-sz)*.35;sh=sz*shm}
   for(let j=0;j<8;j++){const b=rb[j],r=rw-(d0[j]+dsl[j]*k),i=Math.floor(r),q=b[i&rm]+(b[(i+1)&rm]-b[i&rm])*(r-i);rz[j]+=(q-rz[j])*rk;x[j]=rz[j]*gs[j]}
   const wl=(x[0]+x[2]-x[4]+x[6])*.6,wr=(x[1]-x[3]+x[5]+x[7])*.6;
   sb[rw&16383]=th((wl+wr)*.5);
   for(let s=1;s<8;s*=2)for(let j=0;j<8;j++)if(!(j&s)){const p=x[j],q=x[j|s];x[j]=p+q;x[j|s]=p-q}
   const inL=(vl*(1-fz)+sh)*.35+1e-15,inR=(vr*(1-fz)+sh)*.35;
   for(let j=0;j<8;j++){const y=x[j]*.35355339+(j&1?inR:inL)*(j&4?-1:1);rb[j][rw&rm]=y>2||y<-2?2*th(y/2):y}rw++;
   const wL=yl*dmx+wl*rvm,wR=yr*dmx+wr*rvm;let l=dl+wL,r=drr+wR;
   if(SR){const q=(this.rp+k)*2,vo=this.vo;for(let i=0;i<8;i++){const a=vo[i*2][k]*e,b=vo[i*2+1][k]*e;SR[i][q]=a;SR[i][q+1]=b;if(a>1e-6||a<-1e-6||b>1e-6||b<-1e-6)su[i]=1}SR[8][q]=wL;SR[8][q+1]=wR;if(wL>1e-6||wL<-1e-6||wR>1e-6||wR<-1e-6)su[8]=1}
   const mid=(l+r)*.5,sd=(l-r)*.5*wd;l=mid+sd;r=mid-sd;
   {const W=this.wb,q=this.ww&wn;W[0][q]=l;W[1][q]=r;if(won){const p=this.ww-(wd0+wds*k),i=Math.floor(p),f=p-i,z=this.wl;this.wgs+=(this.wg-this.wgs)*.0012;this.wfol+=(Math.abs(l)-this.wfol)*.0004;
     if(Math.random()<wr_*wr_*.0006)this.wcr=(Math.random()*2-1)*.5*wr_;this.wcr*=.72;const hs=wr_*wr_*(.006+.07*this.wfol)*e;
     const a=W[0][i&wn]*(1-f)+W[0][(i+1)&wn]*f,b=W[1][i&wn]*(1-f)+W[1][(i+1)&wn]*f;z[0]+=(a-z[0])*wk;z[1]+=(b-z[1])*wk;z[2]+=(z[0]-z[2])*wk;z[3]+=(z[1]-z[3])*wk;
     const y0=(z[2]+(a-z[2])*(1-wm))*this.wgs,y1=(z[3]+(b-z[3])*(1-wm))*this.wgs,cr=this.wcr*e;l=y0+(Math.random()-.5)*hs*2+cr;r=y1+(Math.random()-.5)*hs*2+cr*.6}this.ww++}
   if(hv>.0005||pe[0]>.0005){
    if(pe[5]>.0005){if(++this.ccnt>=crt){this.ccnt-=crt;this.csh[0]=Math.round(l*cbits)/cbits;this.csh[1]=Math.round(r*cbits)/cbits}l+=(this.csh[0]-l)*pe[5];r+=(this.csh[1]-r)*pe[5]}
    if(pe[6]>.0005){const z=this.slz;let a=Math.sin(l*shg),b=Math.sin(r*shg);a=a>.6?.6:a<-.6?-.6:a;b=b>.6?.6:b<-.6?-.6:b;z[0]+=(a-z[0])*shk;z[1]+=(b-z[1])*shk;/* match the shredded level to the level going in */const fk=.0004;this.sei+=(Math.abs(l)+Math.abs(r)-this.sei)*fk;this.seo+=(Math.abs(z[0])+Math.abs(z[1])-this.seo)*fk;const sgn=Math.min(1.2,this.sei/(this.seo+1e-5));l+=(z[0]*sgn-l)*pe[6];r+=(z[1]*sgn-r)*pe[6]}
    if(pe[7]>.0005){this.rph+=rinc;if(this.rph>=1)this.rph-=1;const q=1-rmx*pe[7]+rmx*pe[7]*sn(this.rph)*1.6;l*=q;r*=q}
    l*=plv;r*=plv;
    if(pe[0]>.0005){const ph=(gtP+gtB*k)%1;this.gtE+=((ph<gtW?1:1-gtD)-this.gtE)*gtK;l*=this.gtE;r*=this.gtE}else this.gtE=1}
   l=th(l*sg)*sn2;r=th(r*sg)*sn2;
   for(let ch=0;ch<2;ch++){const q=ch*4;let y=ch?r:l;const v3=y-z[q+1],v1=a1*z[q]+a2*v3,v2=z[q+1]+a2*z[q]+a3*v3;z[q]=2*v1-z[q];z[q+1]=2*v2-z[q+1];y=v2;hp[ch]+=(y-hp[ch])*hk;y-=hp[ch];hp[ch+2]+=(y-hp[ch+2])*hk;y-=hp[ch+2];y=.97*th(y*vol);if(ch)oR[k]=y;else oL[k]=y}
  }
  this.dw=dw;this.rw=rw;this.sg=gr;this.sz=sz;
  if(this.rec){for(let k=0;k<n;k++){this.rec[this.rp*2]=oL[k];this.rec[this.rp*2+1]=oR[k];this.rp++}if(this.rp*2>=16384){const b=this.rec,s=this.sr_&&this.sr_.map((x,i)=>this.su[i]?x:null);this.newRec();this.port.postMessage({chunk:b,stems:s},[b.buffer,...(s||[]).filter(Boolean).map(x=>x.buffer)])}}
  if(++this.cnt%12===0)this.port.postMessage({m:this.v.map(v=>v.pk),lfo:this.v.map(v=>v.m),env:this.v.map(v=>v.env),gate:this.gate});
  return true}
}
registerProcessor('drone',Drone);
