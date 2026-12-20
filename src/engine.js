/* LCRain sound engine. VI / GI (parameter indexes) are injected above this code.
   Eight pluck voices on one shared clock. Each voice blends two sounds with its Sound knob:
   String, a Karplus-Strong plucked string, and Analog, saw and square through a resonant filter
   with a fast envelope. Each voice can ring up to six notes at once. For now every voice plays a
   fixed test pattern; the generative patterns replace PAT later. Each voice writes its own stereo
   pair, so the recorder gets one stem per voice plus one for the shared effects (silent until the
   delay and reverb arrive in space()). */
const NV=Object.keys(VI).length,N=128,REC=16384,R_=n=>Array.from({length:n},(_,i)=>i);
const th=x=>{if(x>3)return 1;if(x<-3)return -1;const q=x*x;return x*(27+q)/(27+9*q)};
const SR=sampleRate,BL=4096,BM=BL-1,NP=6,FMIN=Math.max(25,SR/(BL-8)),cl=(x,a,b)=>x<a?a:x>b?b:x;
/* smooths the corners of a saw or square so they don't alias */
const blep=(t,d)=>{if(t<d){t/=d;return t+t-t*t-1}if(t>1-d){t=(t-1)/d;return t*t+t+t+1}return 0};
/* fixed test patterns: scale steps from the voice's own note, _ is a rest. The voice's Loop length
   sets how many of the 16 steps it uses, and its Step length sets how long each step is */
const _=null,PAT=[
 [0,_,_,_,_,_,4,_,0,_,_,_,-3,_,_,_],
 [0,4,7,4,0,4,7,9,0,4,7,4,0,4,7,11],
 [7,_,4,_,2,_,0,_,9,_,7,_,4,_,2,_],
 [0,_,2,4,_,7,_,4,2,_,0,_,-1,_,0,_],
 [4,_,_,7,_,_,9,_,_,7,_,_,4,_,_,_],
 [0,2,4,7,9,7,4,2,0,2,4,7,11,9,7,4],
 [_,_,7,_,_,_,9,_,_,_,11,_,_,_,7,_],
 [0,_,_,_,_,_,_,_,7,_,_,_,_,_,_,_]];
const velAt=s=>s===0?1:s%4===0?.82:s%2===0?.68:.58;
const newNote=()=>({on:0,age:0,vel:0,wS:0,wA:0,f:0,
 /* string */ buf:new Float32Array(BL),w:0,n:0,a:0,ax:0,ay:0,s:.25,g:1,
 /* analog */ p1:0,p2:0,d1:0,d2:0,env:0,dk:1,fe:0,fk:1,c1:0,c2:0,ga:0,a1:0,a2:0,a3:0});
class Rain extends AudioWorkletProcessor{
 constructor(){super();
  this.tg=null;this.c=null;this.lf=new Float32Array(8);this.on=new Uint8Array(8);this.st=null;
  this.gate=0;this.gateOn=0;this.beat=0;this.bps=1;this.ext=null;this.bend=0;this.bendT=0;this.man=0;this.mr=.5;this.fx=0;
  /* each voice writes its own stereo pair, so stems need no extra work */
  this.vo=R_(8).map(()=>[new Float32Array(N),new Float32Array(N)]);this.pk=new Float32Array(8);
  this.sp=[new Float32Array(N),new Float32Array(N)];
  this.notes=R_(8).map(()=>R_(NP).map(newNote));this.last=new Float64Array(8).fill(-1);this.dc=R_(8).map(()=>[0,0]);this.mono=new Float32Array(N);
  this.seed=0x9e3779b9;
  this.stem=0;this.rec=null;this.sr_=null;this.su=null;this.rp=0;this.cnt=0;
  this.port.onmessage=e=>this.msg(e.data)}
 msg(m){
  if(m.p){if(!this.tg)this.c=Float64Array.from(m.p);this.tg=m.p;this.lf=m.lf;this.on=m.on}
  if(m.st)this.st=m.st;if(m.gate!=null)this.gateOn=m.gate;if(m.man!=null)this.man=m.man;if(m.mr!=null)this.mr=m.mr;if(m.fx!=null)this.fx=m.fx;if(m.bend!=null)this.bendT=m.bend;
  if(m.clk!==undefined){this.ext=m.clk;if(m.clk){const d=m.clk.beat-this.beat;this.beat+=Math.abs(d)>.5?d:d*.3}}
  if(m.stems!=null&&!this.rec)this.stem=m.stems?1:0;
  if(m.rec===1)this.newRec();
  if(m.rec===0&&this.rec){const n=this.rp*2;this.port.postMessage({chunk:this.rec.slice(0,n),stems:this.sr_&&this.sr_.map((b,i)=>this.su[i]?b.slice(0,n):null),end:1});this.rec=this.sr_=null}}
 newRec(){this.rec=new Float32Array(REC);this.sr_=this.stem?R_(9).map(()=>new Float32Array(REC)):null;this.su=new Uint8Array(9);this.rp=0}
 /* shared settings, smoothed: G('tempo') */
 G(k){return this.c[8*NV+GI[k]]}
 /* one voice's settings, smoothed: P(i,'level') */
 P(i,k){return this.c[i*NV+VI[k]]}
 /* one voice's settings as set, for the ones that count steps */
 T(i,k){return this.tg[i*NV+VI[k]]}
 rnd(){let x=this.seed;x^=x<<13;x^=x>>>17;x^=x<<5;this.seed=x>>>0;return this.seed/4294967296*2-1}
 /* starts note o on voice i: d is the scale step from the voice's note, v the velocity */
 pluck(o,i,d,v){
  const off=this.st?this.st[i*29+14+cl(d,-14,14)]:d/12,f=cl(Math.pow(2,this.lf[i]+off+(this.P(i,'fine')+this.bend*200)/1200),FMIN,SR*.3);
  const tone=this.P(i,'timbre'),dec=this.P(i,'sdec'),ch=cl(this.P(i,'character'),0,1);
  o.on=1;o.age=0;o.vel=v;o.f=f;o.wS=Math.cos(ch*Math.PI/2);o.wA=Math.sin(ch*Math.PI/2);if(o.wS<.002)o.wS=0;if(o.wA<.002)o.wA=0;
  if(o.wS){/* the string: a delay line one period long, filled with a burst of filtered noise. Tone sets how much
    each trip round the loop dulls it, Decay how fast it fades */
   const s=.04+.46*(1-tone)*(1-tone),p=SR/f-s,n=Math.floor(p-.1),fr=p-n;o.n=n;o.s=s;o.a=(1-fr)/(1+fr);o.ax=o.ay=0;
   o.g=Math.pow(10,-3/(Math.max(.02,dec)*f));const b=.08+.9*cl(tone*.6+v*.4,0,1);let e=0,m=0;const B=o.buf,w0=o.w;
   for(let k=0;k<n;k++){e+=(this.rnd()-e)*b;B[(w0-n+k)&BM]=e;m+=e}m/=n;
   const amp=v*(1.1-.5*b);for(let k=0;k<n;k++){const j=(w0-n+k)&BM;B[j]=(B[j]-m)*amp}}
  if(o.wA){/* the analog pluck: two saws a little apart plus a square, through a resonant filter that snaps shut */
   const det=Math.pow(2,this.P(i,'detune')/1200);o.d1=f/SR;o.d2=f*det/SR;o.p1=Math.random();o.p2=Math.random();o.env=0;o.c1=o.c2=0;
   o.dk=Math.pow(10,-3/(Math.max(.02,dec)*SR));o.fe=1;o.fk=Math.pow(10,-3/(Math.max(.015,dec*.35)*SR));o.top=150*Math.pow(80,tone)*(.4+.6*v)}}
 /* fills voice i's buffers and returns its peak */
 voice(i){const [l,r]=this.vo[i],m=this.mono;m.fill(0);
  /* the clock: start each new step on the exact sample it falls on */
  const len=Math.max(1/32,this.T(i,'steplen')),b0=this.beat,b1=b0+N/SR*this.bps,k=Math.floor(b1/len);
  this.hit=null;if(k>this.last[i]){this.last[i]=k;const at=cl(Math.round((k*len-b0)/this.bps*SR),0,N-1),loop=cl(Math.round(this.T(i,'loop')),2,16),pos=((k%loop)+loop)%loop,d=PAT[i][pos];
   if(this.gateOn&&d!=null)this.hit=[i,d,velAt(pos),at]}else if(k<this.last[i])this.last[i]=k;
  const h=this.hit,res=this.P(i,'res'),ns=this.notes[i],o0=h&&(ns.find(x=>!x.on)||ns.reduce((a,b)=>b.age>a.age?b:a));
  for(const o of ns){if(o===o0){/* a stolen note plays up to the new one */if(o.on)this.render(o,m,0,res,h[3],1);this.pluck(o,i,h[1],h[2]);this.render(o,m,h[3],res)}else if(o.on)this.render(o,m,0,res)}
  /* level, pan and a DC trap */
  const lv=this.P(i,'level'),g=lv*lv*.55,pan=cl(this.P(i,'pan'),-1,1),gl=Math.cos((pan+1)*Math.PI/4)*g*1.41,gr=Math.sin((pan+1)*Math.PI/4)*g*1.41,dc=this.dc[i];let pk=0;
  for(let s=0;s<N;s++){const x=m[s],y=x-dc[0]+.995*dc[1];dc[0]=x;dc[1]=y;const a=y*gl,b=y*gr;l[s]=a;r[s]=b;const q=Math.abs(y)*g*2;if(q>pk)pk=q}
  return pk}
 /* adds note o to m from sample s0 to s1. A note being stolen (steal) keeps its slot for the new note */
 render(o,m,s0,res,s1=N,steal=0){
  const end=s1,B=o.buf,BM_=BM;if(end<=s0)return;let peak=0;
  if(o.wS){let w=o.w,ax=o.ax,ay=o.ay;const n=o.n,s=o.s,a=o.a,g=o.g,ws=o.wS;
   for(let k=s0;k<end;k++){const x0=B[(w-n)&BM_],x1=B[(w-n-1)&BM_],y=(1-s)*x0+s*x1,z=a*y+ax-a*ay;ax=y;ay=z;const v=z*g;B[w&BM_]=v;w++;m[k]+=v*ws;const q=v<0?-v:v;if(q>peak)peak=q}
   o.w=w;o.ax=ax;o.ay=ay}
  if(o.wA){let p1=o.p1,p2=o.p2,env=o.env,fe=o.fe,c1=o.c1,c2=o.c2,a1=o.a1,a2=o.a2,a3=o.a3,age=o.age;const d1=o.d1,d2=o.d2,dk=o.dk,fk=o.fk,wa=o.wA*o.vel*.9,kq=2-1.9*res,top=o.top,f=o.f;
   for(let k=s0;k<end;k++){
    if(((age+k-s0)&15)===0){const fc=Math.min(SR*.45,60+f*1.2+top*fe),gg=Math.tan(Math.PI*fc/SR);a1=1/(1+gg*(gg+kq));a2=gg*a1;a3=gg*a2}
    p1+=d1;if(p1>=1)p1-=1;p2+=d2;if(p2>=1)p2-=1;
    const s1_=2*p1-1-blep(p1,d1),s2=2*p2-1-blep(p2,d2),h=p1+.5-(p1>=.5?1:0),sq=(p1<.5?1:-1)+blep(p1,d1)-blep(h,d1),x=.45*s1_+.35*s2+.3*sq;
    const v3=x-c2,v1=a1*c1+a2*v3,v2=c2+a2*c1+a3*v3;c1=2*v1-c1;c2=2*v2-c2;
    env=age+k-s0<64?Math.min(1,env+1/64):env*dk;fe*=fk;const v=v2*env*wa;m[k]+=v;const q=v<0?-v:v;if(q>peak)peak=q}
   o.p1=p1;o.p2=p2;o.env=env;o.fe=fe;o.c1=c1;o.c2=c2;o.a1=a1;o.a2=a2;o.a3=a3}
  o.age+=end-s0;
  /* a note that has died away frees its slot */
  if(!steal&&o.age>SR*.05&&peak<2e-5)o.on=0}
 /* the shared delay and reverb, fed by the voices. Silent for now */
 space(){this.sp[0].fill(0);this.sp[1].fill(0)}
 process(_,outs){
  const O=outs[0],bt=N/SR;if(!this.tg||!O[0])return true;
  const c=this.c,t=this.tg,a=1-Math.exp(-bt/.045);for(let i=0;i<c.length;i++)c[i]+=(t[i]-c[i])*a;
  this.bend+=(this.bendT-this.bend)*a;this.bps=(this.ext?this.ext.bpm:this.G('tempo'))/60;
  for(let i=0;i<8;i++){const p=this.on[i]?this.voice(i):this.quiet(i);this.pk[i]=Math.max(p,this.pk[i]*.97)} /* meters fall slowly, so each pluck shows */
  this.beat+=bt*this.bps;
  this.space();
  /* the gate fades the voices; the effects keep ringing after it closes */
  const g0=this.gate;this.gate=this.gateOn?Math.min(1,g0+bt/4):Math.max(0,g0-bt/6);const e0=g0*g0,de=(this.gate*this.gate-e0)/N;
  const vol=this.G('master')*this.G('master')*1.5,oL=O[0],oR=O[1]||O[0],vo=this.vo,[sL,sR]=this.sp,SRB=this.rec&&this.sr_,su=this.su;
  for(let k=0;k<N;k++){const e=e0+de*k;let l=sL[k],r=sR[k];
   for(let i=0;i<8;i++){l+=vo[i][0][k]*e;r+=vo[i][1][k]*e}
   if(SRB){const q=(this.rp+k)*2;for(let i=0;i<8;i++){const x=vo[i][0][k]*e,y=vo[i][1][k]*e;SRB[i][q]=x;SRB[i][q+1]=y;if(x||y)su[i]=1}SRB[8][q]=sL[k];SRB[8][q+1]=sR[k];if(sL[k]||sR[k])su[8]=1}
   oL[k]=.97*th(l*vol);oR[k]=.97*th(r*vol)}
  if(this.rec){for(let k=0;k<N;k++){this.rec[this.rp*2]=oL[k];this.rec[this.rp*2+1]=oR[k];this.rp++}
   if(this.rp*2>=REC){const b=this.rec,s=this.sr_&&this.sr_.map((x,i)=>this.su[i]?x:null);this.newRec();this.port.postMessage({chunk:b,stems:s},[b.buffer,...(s||[]).filter(Boolean).map(x=>x.buffer)])}}
  /* the page's meters, morphs and journey all run on this message */
  if(++this.cnt%12===0)this.port.postMessage({m:Array.from(this.pk),gate:this.gate});
  return true}
 /* a voice that is switched off lets its ringing notes go and keeps its step count in time */
 quiet(i){for(const o of this.notes[i])o.on=0;this.last[i]=Math.floor((this.beat+N/SR*this.bps)/Math.max(1/32,this.T(i,'steplen')));this.vo[i][0].fill(0);this.vo[i][1].fill(0);return 0}
}
registerProcessor('lcrain',Rain);
