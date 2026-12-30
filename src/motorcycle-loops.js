// All the sounds of one motorcycle, made a few milliseconds at a time.
//   const bank=new LoopBank(bike.sound,ctx);
//   bank.start();      // works whenever the browser has nothing better to do
//   bank.ready         // true once everything is there
//   bank.loops         // [{rpm,buffer,gains}], gains for the left and the right channel
//   bank.dispose();    // another motorcycle was chosen
// Loops: 17 speeds of the engine with a shut throttle in the left channel and a
// wide open one in the right. Shots are short sounds that play once.
import {TAU,clamp,mix} from './geo.js';
import {EngineLoop,RATE,dice,strokes,biquad} from './motorcycle-pipes.js';

export const STEPS=17;
// A real engine is some 30 to 40 dB louder at full throttle than at idle. The game
// keeps half of that, and about half of the 19 dB between the motorcycles. Where the
// pipes ring at some revs, a quarter is left. A shut throttle is always softer.
const SQUEEZE=.5,RING=.25,SHUT=3;
// Close enough to the A curve of a sound level meter.
const ear=[biquad('highpass',107,0),biquad('highpass',600,-9),biquad('lowpass',12000,0)];

export const speeds=({range:{idle,limiter}})=>Array.from({length:STEPS},(_,i)=>idle*(limiter/idle)**(i/(STEPS-1)));
// Long at idle, where a short loop would be noticed, and never under six cycles.
const cyclesAt=(rpm,i)=>Math.max(6,Math.round(rpm/120*(i<1?3.2:i<2?2:i<4?1.4:1)));

// How loud a loop is to the ear, a piece at a time.
function* level(x){
  const z=new Float64Array(6);let sum=0;
  for(const count of [0,1])for(let k=0;k<x.length;){
    for(const end=Math.min(x.length,k+600);k<end;k++){
      let v=x[k];
      for(let i=0;i<3;i++){const f=ear[i],w=f[0]*v+z[2*i];z[2*i]=f[1]*v-f[3]*w+z[2*i+1];z[2*i+1]=f[2]*v-f[4]*w;v=w}
      sum+=count*v*v
    }
    yield
  }
  return Math.sqrt(sum/x.length)
}
function* engine(q,set,pace){
  const loop=new EngineLoop(q,set);
  yield;
  while(!loop.run(pace.count))yield pace;
  // Bring it near 1 for a buffer. gains() decides how loud it is played.
  const {out}=loop,size=yield* level(out);
  for(let k=0;k<out.length;k++)out[k]*=.1/size;
  yield;
  return {out,rpm:loop.rpm,late:loop.late,cycles:set.cycles,level:20*Math.log10(size)}
}
// Two loops that sound together must not cancel each other, so each begins at the place
// of the crank where it is most like the one before, both throttles by the same step.
// The two turns of a cycle have 256 places.
const PLACES=256,REACH=32;
function beat({out,cycles}){
  const q=new Float64Array(PLACES),step=PLACES*cycles/out.length;
  for(let k=0;k<out.length;k++)q[k*step&PLACES-1]+=out[k];
  return q
}
function ahead(q,like){
  let best=0,most=-Infinity;
  for(let d=-REACH;d<=REACH;d++){
    let s=0;for(let i=0;i<PLACES;i++)s+=like[i]*q[i+d&PLACES-1];
    if(s>most){most=s;best=d}
  }
  return best
}
function turned({out},start){
  const n=out.length,x=new Float32Array(n);
  x.set(out.subarray(start));x.set(out.subarray(0,start),n-start);
  return x
}
// What each loop is played with. Loudness follows a straight line over the revs.
function gains(loops,gain){
  const x=loops.map(l=>Math.log(l.rpm)),mean=v=>v.reduce((a,b)=>a+b)/v.length,mx=mean(x);
  const [shut,open]=[0,1].map(side=>{
    const y=loops.map(l=>l.levels[side]),my=mean(y),slope=mean(x.map((v,i)=>(v-mx)*(y[i]-my)))/mean(x.map(v=>(v-mx)**2));
    return y.map((v,i)=>{const line=my+slope*(x[i]-mx);return SQUEEZE*line+RING*(v-line)})
  });
  loops.forEach((l,i)=>{l.gains=[Math.min(shut[i],open[i]-SHUT),open[i]].map(v=>10*gain*10**(v/20))})
}
// One pulse of late burning through the same pipes: a pop, or the bark after a shift.
function* pop(q,seed,pace){
  const loop=new EngineLoop(q,{rpm:q.range.idle*3,load:1,cycles:Math.ceil(q.range.idle*3/120*.32),seed,pop:1});
  while(!loop.run(pace.count))yield pace;
  const {out}=loop,most=out.reduce((a,v)=>Math.max(a,Math.abs(v)),1e-9),n=out.length;
  for(let k=0;k<n;k++)out[k]*=Math.min(1,(n-k)/2000)/most;
  return out
}
// The starter pushes against every compression and slows down a little each time.
function* cranking({starter:{rpm,whine,rough,thump},fire},r){
  const n=RATE,q=new Float32Array(n),pushes=Math.round(rpm/120*fire.length),low=biquad('bandpass',whine*2.2,.8);
  let turn=0,a=0,b=0;
  for(let k=0;k<n;k++){
    const t=k/n,at=(t*pushes)%1,hold=Math.exp(-(((at-.55)/.2)**2)),f=whine*(1-.13*hold);
    turn+=f/RATE;
    const tone=Math.sin(TAU*turn)+.6*Math.sin(TAU*2*turn+.4)+.35*Math.sin(TAU*3.02*turn)+.25*Math.sin(TAU*5*turn);
    const hiss=2*r()-1,w=low[0]*hiss+a;a=-low[3]*w+b;b=low[2]*hiss-low[4]*w;
    q[k]=(tone*.16+w*rough)*(.55+.6*hold)+thump*Math.sin(TAU*(62-20*at)*at/pushes*2.2)*Math.exp(-at*7)*Math.min(1,at*40);
    if(k%600===599)yield
  }
  // Its end runs into its start.
  for(let k=0;k<400;k++)q[n-400+k]=mix(q[n-400+k],q[k]*k/400,k/400);
  return q
}
// Dogs that fall into the next gear: a dull knock with a click on top.
function* clunk({shift:{hz,ring,click}},r){
  const n=RATE*.16|0,q=new Float32Array(n);let dull=0;
  for(let k=0;k<n;k++){
    const t=k/RATE;let v=0;dull+=.3*(2*r()-1-dull);
    for(let i=0;i<hz.length;i++)v+=Math.sin(TAU*hz[i]*t+i)*Math.exp(-t*(1+i*.6)/ring);
    q[k]=Math.min(1,t*2500,(.16-t)*60)*(v*.42+click*1.8*dull*Math.exp(-t/.004));
    if(k%600===599)yield
  }
  return q
}
// One second of the drive at 10 m/s: the links of a chain meeting the sprocket, or the teeth of a shaft.
function* drive({drive:{hz,rough}},r){
  const n=RATE,q=new Float32Array(n),teeth=Math.round(hz*10),size=Array.from({length:teeth},()=>1+rough*(2*r()-1));
  for(let k=0;k<n;k++){
    const x=k/n*teeth,i=x|0,u=x-i;
    q[k]=rough?size[i]*Math.exp(-u*5)*(.45*Math.sin(TAU*u*2)+.55*(2*r()-1)):Math.sin(TAU*u)+.3*Math.sin(TAU*2*u);
    if(k%1200===1199)yield
  }
  return q
}
// The plates of a dry clutch, thrown about by every firing. Twelve cycles at idle.
function* rattle({fire,range:{idle}},r){
  const n=Math.round(12*RATE*120/idle),q=new Float32Array(n),rings=[2150,3300,4700,5900].map(f=>biquad('bandpass',f,9)),z=new Float64Array(8);
  let most=0;
  const hits=[];
  for(let j=0;j<12;j++)for(const [at] of fire)for(const late of [0,.018+.02*r(),.05+.03*r()])hits.push([(j+at+.2+late)/12*n%n|0,(late?.45:1)*(.35+.9*r())]);
  const blow=new Float32Array(n);for(const [at,size] of hits)for(let i=0;i<90;i++)blow[(at+i)%n]+=size*(2*r()-1)*Math.exp(-i/25);
  for(let lap=0;lap<2;lap++)for(let k=0;k<n;k++){
    let v=0;
    for(let i=0;i<4;i++){const f=rings[i],w=f[0]*blow[k]+z[2*i];z[2*i]=-f[3]*w+z[2*i+1];z[2*i+1]=f[2]*blow[k]-f[4]*w;v+=w}
    q[k]=v;most=Math.max(most,lap*Math.abs(v));if(k%600===599)yield
  }
  for(let k=0;k<n;k++)q[k]/=most;
  return q
}

export class LoopBank{
  constructor(q,ctx,seed=1){
    Object.assign(this,{q,ctx,seed,loops:[],shots:{},ready:false,spent:0,longest:0});
    this.pace={count:24};this.job=this.make()
  }
  buffer(...sides){
    const b=this.ctx.createBuffer(sides.length,sides[0].length,RATE);
    sides.forEach((s,i)=>b.getChannelData(i).set(s));
    return b
  }
  *make(){
    const {q,pace,shots}=this,r=dice(this.seed);
    strokes(q);yield;
    shots.starter=this.buffer(yield* cranking(q,r));yield;
    shots.clunk=this.buffer(yield* clunk(q,r));yield;
    if(q.drive.hz)shots.drive=this.buffer(yield* drive(q,r));
    if(q.rattle)shots.rattle=this.buffer(yield* rattle(q,r));
    shots.pops=[];
    for(const seed of [3,8])shots.pops.push(this.buffer(yield* pop(q,seed,pace)));
    // A short and a long one would drift apart, so both throttles share their length.
    let like;
    for(const [i,rpm] of speeds(q).entries()){
      const set={rpm,cycles:cyclesAt(rpm,i),seed:this.seed+i};
      const shut=yield* engine(q,{...set,load:0},pace),open=yield* engine(q,{...set,load:1},pace);
      const wave=beat(open),step=like?ahead(wave,like):0,n=open.out.length,start=Math.round((step/PLACES/set.cycles+1)*n)%n;
      like=wave.map((_,i)=>wave[i+step&PLACES-1]);yield;
      this.loops.push({rpm:shut.rpm,levels:[shut.level,open.level],seams:[shut,open].map(l=>(2*n-start-l.late)%n),buffer:this.buffer(turned(shut,start),turned(open,start))});yield
    }
    gains(this.loops,q.gain)
  }
  // Work for so many milliseconds. True when all is done.
  work(ms){
    const {pace}=this,start=performance.now();
    let last=start,now=start;
    while(!this.ready&&now-start<ms){
      const {done,value}=this.job.next();
      this.ready=!!done;now=performance.now();
      // Pieces of about half a millisecond, also on a slow phone and before the browser has warmed up.
      const took=now-last;last=now;
      if(value)pace.count=Math.round(clamp(pace.count*(took>.7?.6:took<.35?1.25:1),16,1500))
    }
    this.spent+=now-start;this.longest=Math.max(this.longest,now-start);
    if(this.ready)this.job=null;
    return this.ready
  }
  start(){
    if(this.ready||this.next||this.gone)return;
    const go=idle=>{
      this.next=0;
      if(!this.gone&&!this.work(clamp((idle?.timeRemaining?.()??5)-1,3,4)))this.start()
    };
    // A busy computer never has nothing to do. There it takes its 3 ms every other picture or so.
    this.next=globalThis.requestIdleCallback?requestIdleCallback(go,{timeout:30}):setTimeout(go,12)||1;
    this.next?.unref?.()
  }
  dispose(){
    this.gone=true;this.job=null;this.loops=[];this.shots={};
    if(this.next)(globalThis.cancelIdleCallback??clearTimeout)(this.next)
  }
}
