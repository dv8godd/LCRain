/* LCRain sound engine. VI / GI (parameter indexes) are injected above this code.
   This is the shell: the eight voices are silent, but everything around them runs.
   Parameters arrive and glide, the gate fades in and out, the clock counts beats (or follows
   MIDI clock), the meters report, and the recorder gets the mix plus one stereo stem per voice
   and one for the shared effects. The pluck voices go in voice() and the effects in space(). */
const NV=Object.keys(VI).length,N=128,REC=16384,R_=n=>Array.from({length:n},(_,i)=>i);
const th=x=>{if(x>3)return 1;if(x<-3)return -1;const q=x*x;return x*(27+q)/(27+9*q)};
class Rain extends AudioWorkletProcessor{
 constructor(){super();
  this.tg=null;this.c=null;this.lf=new Float32Array(8);this.on=new Uint8Array(8);this.st=null;
  this.gate=0;this.gateOn=0;this.beat=0;this.bps=1;this.ext=null;this.bend=0;this.bendT=0;this.man=0;this.mr=.5;this.fx=0;
  /* each voice writes its own stereo pair, so stems need no extra work */
  this.vo=R_(8).map(()=>[new Float32Array(N),new Float32Array(N)]);this.pk=new Float32Array(8);
  this.sp=[new Float32Array(N),new Float32Array(N)];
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
 /* silent for now: fills voice i's buffers and returns its peak */
 voice(i){const [l,r]=this.vo[i];l.fill(0);r.fill(0);return 0}
 /* the shared delay and reverb, fed by the voices. Silent for now */
 space(){this.sp[0].fill(0);this.sp[1].fill(0)}
 process(_,outs){
  const O=outs[0],bt=N/sampleRate;if(!this.tg||!O[0])return true;
  const c=this.c,t=this.tg,a=1-Math.exp(-bt/.045);for(let i=0;i<c.length;i++)c[i]+=(t[i]-c[i])*a;
  this.bend+=(this.bendT-this.bend)*a;this.bps=(this.ext?this.ext.bpm:this.G('tempo'))/60;this.beat+=bt*this.bps;
  for(let i=0;i<8;i++){const p=this.on[i]?this.voice(i):(this.vo[i][0].fill(0),this.vo[i][1].fill(0),0);this.pk[i]=Math.max(p,this.pk[i]*.9)}
  this.space();
  /* the gate fades the voices; the effects keep ringing after it closes */
  const g0=this.gate;this.gate=this.gateOn?Math.min(1,g0+bt/4):Math.max(0,g0-bt/6);const e0=g0*g0,de=(this.gate*this.gate-e0)/N;
  const vol=this.G('master')*this.G('master')*1.5,oL=O[0],oR=O[1]||O[0],vo=this.vo,[sL,sR]=this.sp,SR=this.rec&&this.sr_,su=this.su;
  for(let k=0;k<N;k++){const e=e0+de*k;let l=sL[k],r=sR[k];
   for(let i=0;i<8;i++){l+=vo[i][0][k]*e;r+=vo[i][1][k]*e}
   if(SR){const q=(this.rp+k)*2;for(let i=0;i<8;i++){const x=vo[i][0][k]*e,y=vo[i][1][k]*e;SR[i][q]=x;SR[i][q+1]=y;if(x||y)su[i]=1}SR[8][q]=sL[k];SR[8][q+1]=sR[k];if(sL[k]||sR[k])su[8]=1}
   oL[k]=.97*th(l*vol);oR[k]=.97*th(r*vol)}
  if(this.rec){for(let k=0;k<N;k++){this.rec[this.rp*2]=oL[k];this.rec[this.rp*2+1]=oR[k];this.rp++}
   if(this.rp*2>=REC){const b=this.rec,s=this.sr_&&this.sr_.map((x,i)=>this.su[i]?x:null);this.newRec();this.port.postMessage({chunk:b,stems:s},[b.buffer,...(s||[]).filter(Boolean).map(x=>x.buffer)])}}
  /* the page's meters, morphs and journey all run on this message */
  if(++this.cnt%12===0)this.port.postMessage({m:Array.from(this.pk),gate:this.gate});
  return true}
}
registerProcessor('lcrain',Rain);
