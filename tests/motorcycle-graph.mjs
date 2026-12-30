// A small audio context that really works out what a graph plays, for tests of the
// sounds made in code. It knows the nodes that the motorcycles use.
//   const ctx=new SoundGraph(48000);
//   ...connect to ctx.destination...
//   const samples=ctx.render(1.5);   // the next one and a half seconds, mono
const BLOCK=128,TAU=2*Math.PI;

export class Param{
  constructor(ctx,value,name){Object.assign(this,{ctx,first:value,name,events:[],from:new Set(),block:new Float32Array(BLOCK),at:-1})}
  set value(v){this.events=[];this.first=v}
  get value(){return this.look(this.ctx.currentTime)}
  setTargetAtTime(value,time,ease){
    if(![value,time,ease].every(Number.isFinite)||ease<=0||time<0)throw new RangeError(`${this.name}: ${value}, ${time}, ${ease}`);
    this.events.push({value,time,ease});this.events.sort((a,b)=>a.time-b.time)
  }
  setValueAtTime(value,time){this.setTargetAtTime(value,time,1e-9)}
  cancelScheduledValues(time){this.events=this.events.filter(e=>e.time<time)}
  // Its own value at a time, without what is connected to it.
  look(t){
    let v=this.first;
    this.events.forEach((e,i)=>{
      if(e.time>t)return;
      const until=Math.min(t,this.events[i+1]?.time??t);
      v=e.value+(v-e.value)*Math.exp(-(until-e.time)/e.ease)
    });
    return v
  }
  run(){
    const {ctx,block}=this;
    if(this.at===ctx.frame)return block;
    this.at=ctx.frame;
    const t=ctx.frame/ctx.sampleRate;
    // What is over needs no second look.
    while(this.events[1]?.time<=t){
      const [a,b]=this.events;
      this.first=a.value+(this.first-a.value)*Math.exp(-(b.time-a.time)/a.ease);this.events.shift()
    }
    let v=this.look(t),i=0;
    const busy=this.events.some(e=>e.time<t+BLOCK/ctx.sampleRate&&Math.abs(v-e.value)>1e-9);
    if(!busy)block.fill(v);
    else if(this.events.length===1&&this.events[0].time<=t){
      const [e]=this.events,f=Math.exp(-1/ctx.sampleRate/e.ease);
      for(let d=v-e.value;i<BLOCK;i++,d*=f)block[i]=e.value+d
    }else for(;i<BLOCK;i++)block[i]=this.look(t+i/ctx.sampleRate);
    for(const [node,out] of this.from){const q=node.pull()[out];for(let k=0;k<BLOCK;k++)block[k]+=q[k]}
    return block
  }
}
class Node{
  constructor(ctx,kind,params={},outs=1){
    Object.assign(this,{ctx,kind,outs,from:new Set(),to:new Set(),at:-1,out:Array.from({length:outs},()=>new Float32Array(BLOCK)),in:[new Float32Array(BLOCK),new Float32Array(BLOCK)]});
    for(const [k,v] of Object.entries(params))this[k]=new Param(ctx,v,kind+'.'+k);
    ctx.nodes.push(this)
  }
  connect(to,out=0){
    if(!(to instanceof Node||to instanceof Param))throw new TypeError('connected to nothing');
    const line=[...to.from].find(([n,o])=>n===this&&o===out)??[this,out];
    to.from.add(line);this.to.add(to);return to
  }
  disconnect(){for(const t of this.to)for(const l of t.from)if(l[0]===this)t.from.delete(l);this.to.clear();this.gone=true}
  // One channel, or two where a stereo source is asked for.
  sum(){
    const [a,b]=this.in;a.fill(0);b.fill(0);
    for(const [node,out] of this.from){
      const q=node.pull(),l=q[out],r=node.kind==='source'?q[1]??l:l;
      for(let i=0;i<BLOCK;i++){a[i]+=l[i];b[i]+=r[i]}
    }
    return this.in
  }
  pull(){if(this.at!==this.ctx.frame){this.at=this.ctx.frame;this.work()}return this.out}
  work(){}
}
const kinds={
  gain:n=>{const g=n.gain.run(),[q]=n.out;if(!g[0]&&!g[BLOCK-1]&&!n.gain.from.size){q.fill(0);return}const [a]=n.sum();for(let i=0;i<BLOCK;i++)q[i]=a[i]*g[i]},
  splitter:n=>{const q=n.sum();n.out.forEach((o,i)=>q[i]?o.set(q[i]):o.fill(0))},
  shaper:n=>{
    const [a]=n.sum(),[q]=n.out,{curve:c}=n,m=c.length;
    for(let i=0;i<BLOCK;i++){const x=Math.max(0,Math.min(m-1,(m-1)/2*(a[i]+1))),k=Math.min(m-2,x|0);q[i]=c[k]+(c[k+1]-c[k])*(x-k)}
  },
  filter:n=>{
    const [x]=n.sum(),[q]=n.out,w=TAU*Math.min(n.frequency.run()[0],n.ctx.sampleRate*.499)/n.ctx.sampleRate,c=Math.cos(w),s=Math.sin(w),Q=n.Q.run()[0],A=10**(n.gain.run()[0]/40),{type}=n;
    let b,a;
    if(type==='peaking'){const h=s/2/Q;b=[1+h*A,-2*c,1-h*A];a=[1+h/A,-2*c,1-h/A]}
    else if(type==='highshelf'||type==='lowshelf'){
      const u=type==='lowshelf'?1:-1,r=Math.sqrt(2*A)*s;
      b=[A*(A+1-u*(A-1)*c+r),u*2*A*(A-1-u*(A+1)*c),A*(A+1-u*(A-1)*c-r)];a=[A+1+u*(A-1)*c+r,-u*2*(A-1+u*(A+1)*c),A+1+u*(A-1)*c-r]
    }else if(type==='bandpass'){const h=s/2/Q;b=[h,0,-h];a=[1+h,-2*c,1-h]}
    else{const h=s/2/10**(Q/20),low=type==='lowpass';b=low?[(1-c)/2,1-c,(1-c)/2]:[(1+c)/2,-1-c,(1+c)/2];a=[1+h,-2*c,1-h]}
    let [y,z]=n.state??=[0,0];const [b0,b1,b2]=b.map(v=>v/a[0]),a1=a[1]/a[0],a2=a[2]/a[0];
    for(let i=0;i<BLOCK;i++){const v=x[i],o=b0*v+y;y=b1*v-a1*o+z;z=b2*v-a2*o;q[i]=o}
    n.state=[y,z]
  },
  oscillator:n=>{
    const [q]=n.out,{table:t}=n.wave,f=n.frequency.run(),m=t.length-1;
    n.each((i,on)=>{if(!on){q[i]=0;return}const x=n.turn*m,k=x|0;q[i]=t[k]+(t[k+1]-t[k])*(x-k);n.turn=(n.turn+f[i]/n.ctx.sampleRate)%1})
  },
  source:n=>{
    const {buffer,loop}=n,sides=n.out,data=buffer.data,m=buffer.length,step=n.playbackRate.run()[0]*buffer.sampleRate/n.ctx.sampleRate;
    n.each((i,on)=>{
      if(on&&!loop&&n.turn>=m){on=false;n.end=Math.min(n.end,(n.ctx.frame+i)/n.ctx.sampleRate)}
      if(!on){for(const q of sides)q[i]=0;return}
      const k=n.turn|0,u=n.turn-k,next=k+1<m?k+1:loop?0:k;
      for(let s=0;s<sides.length;s++){const d=data[Math.min(s,data.length-1)];sides[s][i]=d[k]+(d[next]-d[k])*u}
      n.turn+=step;if(loop&&n.turn>=m)n.turn-=m
    })
  }
};
class Source extends Node{
  constructor(...a){super(...a);this.turn=0;this.end=Infinity}
  setPeriodicWave(w){this.wave=w}
  start(t=0){if(this.started)throw new Error('started twice');this.started=true;this.from_=Math.max(t,this.ctx.currentTime);if(this.buffer)this.out=this.buffer.data.map(()=>new Float32Array(BLOCK))}
  stop(t=0){if(!this.started)throw new Error('stopped before it started');this.end=Math.max(t,this.ctx.currentTime)}
  each(f){const {frame,sampleRate}=this.ctx;for(let i=0;i<BLOCK;i++){const t=(frame+i)/sampleRate;f(i,t>=this.from_&&t<this.end)}}
}
for(const [kind,work] of Object.entries(kinds)){const base=kind==='oscillator'||kind==='source'?Source:Node;kinds[kind]=class extends base{work(){work(this)}}}

export class SoundGraph{
  constructor(sampleRate=48000){Object.assign(this,{sampleRate,frame:0,until:0,nodes:[],state:'running'});this.destination=new kinds.gain(this,'gain',{gain:1})}
  get currentTime(){return this.frame/this.sampleRate}
  createGain(){return new kinds.gain(this,'gain',{gain:1})}
  createBiquadFilter(){const n=new kinds.filter(this,'filter',{frequency:350,Q:1,gain:0});n.type='lowpass';return n}
  createWaveShaper(){return new kinds.shaper(this,'shaper')}
  createChannelSplitter(count=6){return new kinds.splitter(this,'splitter',{},count)}
  createOscillator(){return new kinds.oscillator(this,'oscillator',{frequency:440})}
  createBufferSource(){return new kinds.source(this,'source',{playbackRate:1})}
  createBuffer(channels,length,sampleRate){
    const data=Array.from({length:channels},()=>new Float32Array(length));
    return {length,sampleRate,data,numberOfChannels:channels,duration:length/sampleRate,getChannelData:i=>data[i]}
  }
  createPeriodicWave(re,im){
    const n=4096,table=new Float32Array(n+1);let most=0;
    for(let i=0;i<=n;i++){for(let k=1;k<re.length;k++)table[i]+=re[k]*Math.cos(TAU*k*i/n)+im[k]*Math.sin(TAU*k*i/n);most=Math.max(most,Math.abs(table[i]))}
    return {re,im,table:table.map(v=>v/most)}
  }
  get sounding(){return this.nodes.filter(n=>n.started&&!(n.end<=this.currentTime))}
  // Sources work also when nobody hears them, so that their time goes on.
  // It works in blocks like a browser, and makes up for what a short call leaves over.
  render(seconds){
    this.until+=seconds*this.sampleRate;
    const blocks=Math.max(0,Math.round((this.until-this.frame)/BLOCK)),out=new Float32Array(blocks*BLOCK);
    for(let b=0;b<blocks;b++){
      out.set(this.destination.pull()[0],b*BLOCK);
      for(const n of this.nodes)if(n.started&&!n.over)n.pull();
      this.frame+=BLOCK;
      for(const n of this.nodes)if(n.started&&!n.over&&n.end<=this.currentTime){n.over=true;n.onended?.()}
    }
    this.nodes=this.nodes.filter(n=>!n.gone);
    return out
  }
}
