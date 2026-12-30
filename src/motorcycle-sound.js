// The motorcycle's sound, made in code and played through the game's mixer.
//   const sound=new MotorcycleSound(audio,engine,bike); // audio is the game's Outdoors
//   sound.update({speed,throttle,brake,limit},dt);   // every frame while riding
//   sound.update(values,dt,{far:12,behind:1});       // heard from the drone, meters away
//   sound.stop();  sound.horn();  sound.dispose();   // dispose() for another motorcycle
// update() starts the engine when needed. It follows the sound switch, and it
// falls silent by itself soon after the updates end: on pause, indoors, in
// photo mode or in a hidden tab. No sound is fetched. motorcycle-loops.js works
// out what every engine sounds like, which takes a few seconds beside the game.
// Until then a simple voice plays. What sets one motorcycle apart is in the sound
// numbers of its file, see motorcycle-sport.js.
import {TAU,clamp,mix} from './geo.js';
import {LoopBank,STEPS} from './motorcycle-loops.js';
import {hush} from './motorcycle-pipes.js';

// Changes are booked a moment ahead, so that all loops hear of them at once and
// stay in step, whatever the browser is doing.
const LEAD=.012;
const go=(p,v,t,ease=.03)=>p.setTargetAtTime(v,t,ease);

// One pulse for each cylinder in two turns of the crank. When they come and how
// strong they are makes the voice of the engine.
function pulses(ctx,parts,width,fire){
  const re=new Float32Array(parts+1),im=new Float32Array(parts+1);
  for(let k=1;k<=parts;k++){
    const a=Math.exp(-((k/width)**1.15));
    re[k]=a*fire.reduce((sum,[when,strength])=>sum+strength*Math.cos(TAU*k*when),0);
    im[k]=a*fire.reduce((sum,[when,strength])=>sum+strength*Math.sin(TAU*k*when),0)
  }
  return ctx.createPeriodicWave(re,im)
}
function soften(bite,n=513){
  return Float32Array.from({length:n},(_,i)=>Math.tanh(bite*(2*i/(n-1)-1))/Math.tanh(bite))
}
// Straight up to .4 and never over .5, so that nothing in the game can clip.
const guard=Float32Array.from({length:2049},(_,i)=>{
  const v=i/1024-1,a=Math.abs(v);
  return a<.4?v:Math.sign(v)*(.4+.1*Math.tanh((a-.4)/.1))
});

// ---- The simple voice of the first seconds
function hum({ctx,node,noise},{sound:{fire,first},engine:{redline}},to){
  const {width,peaks,clip,floor:deep,drive,open,level,hiss}=first;
  // Exhaust: the pulses, a soft clip that bites with load, then the pipe.
  const tone=node('Gain',{gain:0},to),floor=node('BiquadFilter',{type:'highpass',frequency:deep,Q:.6},tone);
  const pipe=peaks.reduce((out,[frequency,Q,gain])=>node('BiquadFilter',{type:'peaking',frequency,Q,gain},out),floor);
  const low=node('BiquadFilter',{type:'lowpass',frequency:500,Q:.5},pipe);
  const shape=node('WaveShaper',{curve:soften(clip)},low),push=node('Gain',{gain:.5},shape);
  const beat=node('Oscillator',{frequency:11},push);beat.setPeriodicWave(pulses(ctx,128,width,fire));
  // Intake hiss that breathes with the same beat.
  const soft=node('Gain',{gain:0},to),gate=node('Gain',{gain:.35},soft),band=node('BiquadFilter',{type:'bandpass',frequency:900,Q:.7},gate);
  noise.connect(band);
  const breath=node('Oscillator',{frequency:11},node('Gain',{gain:.5},gate.gain));breath.setPeriodicWave(pulses(ctx,24,8,fire));
  return {
    sources:[beat,breath],
    set({rpm,load,awake},t){
      go(beat.frequency,rpm/120,t);go(breath.frequency,rpm/120,t);
      go(push.gain,drive[0]+drive[1]*load,t);
      go(low.frequency,open[0]+rpm*open[1]+open[2]*load,t,.05);
      go(tone.gain,awake*(level[0]+level[1]*load+level[2]*rpm/redline),t,.05);
      go(band.frequency,hiss[0]+rpm*hiss[1],t);go(soft.gain,awake*(hiss[2]+hiss[3]*load),t,.05)
    }
  }
}

// ---- The real one: loops by revs and by load, all in step with one crank
function motor({ctx,node},{sound:q},bank,to){
  const flap=node('BiquadFilter',{type:'highshelf',frequency:q.flap?.at??500,gain:0},to),all=node('Gain',{gain:0},flap);
  // The limiter drops cylinders some twelve times a second.
  const skip=node('Gain',{gain:0},all.gain),beat=node('Oscillator',{frequency:q.limiter.hz},skip);
  beat.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(8),Float32Array.from([0,1,0,.3,0,.12,0,.04])));
  const loops=bank.loops.map(({rpm,buffer,gains:loud})=>{
    const sides=ctx.createChannelSplitter(2),gains=[0,1].map(i=>{const g=node('Gain',{gain:0},all);sides.connect(g,i);return g});
    node.keep(sides);
    return {rpm,loud,gains,now:[0,0],source:node('BufferSource',{buffer,loop:true},sides)}
  });
  const low=loops[0].rpm,step=Math.log(loops.at(-1).rpm/low)/(STEPS-1);
  return {
    all,sources:[beat,...loops.map(l=>l.source)],
    tune(rpm){for(const l of loops)l.source.playbackRate.value=rpm/l.rpm},
    set({rpm,load,cut,limiting,awake,flap:open},t){
      const at=clamp(Math.log(rpm/low)/step,0,STEPS-1),i=Math.min(Math.floor(at),STEPS-2),u=clamp((at-i-.2)/.6),wide=load**.7;
      loops.forEach((l,k)=>{
        go(l.source.playbackRate,rpm/l.rpm,t,.02);
        const near=(k===i?1-u:k===i+1?u:0)**.75;
        l.gains.forEach((g,side)=>{
          const v=l.loud[side]*near*(side?wide:1-wide);
          if(v!==l.now[side]){l.now[side]=v;go(g.gain,v,t,.025)}
        })
      });
      const drop=limiting?q.limiter.depth/2:0;
      go(all.gain,awake*(1-.9*cut)*(1-drop),t,cut>.5?.005:.014);go(skip.gain,drop*awake,t,.02);
      if(q.flap)go(flap.gain,-q.flap.cut*(1-open),t,.05)
    }
  }
}

export class MotorcycleSound{
  constructor(audio,engine,bike){Object.assign(this,{audio,engine,bike,nodes:null,beep:0,time:0,hot:9,chance:.37})}
  // The same conditions under which the rest of the game may be heard.
  get audible(){
    const a=this.audio;
    return !!(a?.enabled&&a.zone==='game'&&a.ctx&&a.mix&&a.ctx.state==='running'&&!globalThis.document?.hidden)
  }
  start(){
    if(this.nodes||!this.audible)return;
    const {ctx,mix}=this.audio,made=[],{bike}=this;
    if(this.bank?.ctx!==ctx){this.bank?.dispose();this.bank=new LoopBank(bike.sound,ctx)}
    this.bank.start();
    const node=(kind,set={},...to)=>{
      const n=ctx['create'+kind]();made.push(n);
      for(const [k,v] of Object.entries(set))if(n[k]?.setTargetAtTime)n[k].value=v;else n[k]=v;
      for(const t of to)n.connect(t);
      return n
    };
    node.keep=n=>made.push(n);
    const out=node('Gain',{gain:0},node('WaveShaper',{curve:guard},mix));
    // Where one hears it from: the seat, or the drone somewhere around it.
    const far=node('BiquadFilter',{type:'lowpass',frequency:18000,Q:-3},out),side=node('BiquadFilter',{type:'highshelf',frequency:700,gain:0},far);
    const body=node('Gain',{gain:1},side);
    const noise=node('BufferSource',{buffer:this.hush??=this.steady(ctx),loop:true});
    // Air over the helmet, and tires on the road.
    const wind=node('Gain',{gain:0},out),air=node('BiquadFilter',{type:'lowpass',frequency:420,Q:.4},wind);noise.connect(air);
    const tires=node('Gain',{gain:0},side),road=node('BiquadFilter',{type:'bandpass',frequency:760,Q:.5},tires);noise.connect(road);
    const n=this.nodes={ctx,node,made,noise,out,far,side,body,wind,air,tires,sources:[noise],extras:{}};
    if(!this.bank.ready){
      const from=made.length;
      n.voice=this.speak(hum(n,bike,body));n.voice.nodes=made.slice(from)
    }
    noise.start();this.watch()
  }
  steady(ctx){
    const q=hush(ctx.sampleRate*2),b=ctx.createBuffer(1,q.length,ctx.sampleRate);
    b.getChannelData(0).set(q);return b
  }
  speak(voice){
    const n=this.nodes,t=n?.ctx.currentTime??0;
    for(const s of voice.sources)s.start(t+.02);
    n?.sources.push(...voice.sources);
    return voice
  }
  update(values={},dt=0,ear){
    const e=this.engine.update(values,dt);
    if(!this.audible)return this.stop();
    this.start();
    const n=this.nodes,now=n.ctx.currentTime,t=now+LEAD,{sound:q}=this.bike;
    // An engine that knows less than the newest one says less.
    const {rpm,load,gear,cut=0,limiting=false,running=true,clutch=gear?1:0}=e,v=Math.abs(e.speed??values.speed??0);
    const flap=e.flap??(q.flap?clamp(Math.max((rpm-q.flap.from)/(q.flap.to-q.flap.from),load>.9?rpm/q.flap.to:0)):1);
    this.time+=dt;
    if(!n.motor&&this.bank.ready){
      const first=n.voice;
      n.motor=motor(n,this.bike,this.bank,n.body);n.motor.tune(rpm);n.voice=this.speak(n.motor);
      if(first){
        first.set({rpm,load,awake:0},t);for(const s of first.sources)s.stop(now+.6);
        first.sources[0].onended=()=>{for(const m of first.nodes)m.disconnect()}
      }
    }
    n.voice.set({rpm,load,cut,limiting,flap,awake:running?1:0},t);
    this.events({rpm,load,gear,cut,running,clutch,v},dt,t);
    // Twice the speed is 15 dB more wind at the ear. Three quarters of that are left here.
    // In town it is nearly nothing, and at the top speed it covers most of the engine.
    const {far=0,behind=1}=ear??{},away=far?1/(1+far/2.5):1,gust=1+.16*Math.sin(this.time*2.3)*Math.sin(this.time*.71+1)+.08*Math.sin(this.time*7.1);
    go(n.wind.gain,far?0:.38*Math.min(1.8,(v/53.6)**1.9)*gust,t,.15);go(n.air.frequency,260+13*v,t,.2);
    go(n.tires.gain,.018*clamp(v/36)*away,t,.12);
    go(n.body.gain,away*(1-(far?0:.45*clamp((v-34)/50))),t,.08);
    go(n.side.gain,far?mix(-8,3,behind):0,t,.08);go(n.far.frequency,far?clamp(20000/(1+far/45),1500,18000):18000,t,.08);
    // Fade out by itself if the next update never comes.
    const {gain}=n.out;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(1,now,.07);gain.setTargetAtTime(0,now+.3,.07);
    this.heard=now
  }
  // Everything beside the steady engine: starter, gear changes, pops, clutch and drive.
  events({rpm,load,gear,cut,running,clutch,v},dt,t){
    const n=this.nodes,{shots}=this.bank,{sound:q}=this.bike,{extras}=n,before=this.was??{gear,cut,running,load};
    const layer=(key,buffer,...to)=>{
      if(extras[key]||!buffer)return extras[key];
      const gain=n.node('Gain',{gain:0},...to),source=n.node('BufferSource',{buffer,loop:true},gain);
      source.start(t);n.sources.push(source);return extras[key]={gain:gain.gain,source}
    };
    if(!running&&shots.starter)go(layer('starter',shots.starter,n.body).gain,q.starter.level,t,.012);
    else if(extras.starter&&!extras.starter.done){
      const {gain,source}=extras.starter;extras.starter.done=true;
      go(gain,0,t,.03);source.stop(t+.3);source.onended=()=>{delete extras.starter};
      this.shot(shots.pops?.[0],q.bark.start,.8,t)
    }
    if(gear!==before.gear&&gear&&running)this.shot(shots.clunk,q.shift.level*(gear>before.gear?1:.6),.93+.14*this.luck(),t,n.side);
    // The spark returns: a short bark through the same pipes.
    if(before.cut>.5&&cut<=.5&&load>.45)this.shot(shots.pops?.[1],q.bark.shift*clamp(rpm/q.range.limiter),.95+.2*this.luck(),t);
    this.hot=load>.6?0:this.hot+dt;
    if(load<.12&&this.hot<q.crackle.seconds&&rpm>q.crackle.from&&this.luck()<q.crackle.rate*dt)
      this.shot(shots.pops?.[this.luck()>.5?1:0],q.crackle.level*(.35+.65*this.luck()),.85+.5*this.luck(),t);
    if(q.rattle&&shots.rattle){
      const {gain,source}=layer('rattle',shots.rattle,n.side);
      go(source.playbackRate,rpm/q.range.idle,t,.02);
      go(gain,running?q.rattle*(1-clutch)*clamp(1.5-rpm/q.range.idle/4):0,t,.04)
    }
    if(q.drive.hz&&shots.drive){
      if(!extras.drive){n.tooth=n.node('BiquadFilter',{type:q.drive.rough?'bandpass':'lowpass',frequency:q.drive.tone,Q:.6},n.side)}
      const {gain,source}=layer('drive',shots.drive,n.tooth);
      go(source.playbackRate,clamp(v/10,.02,6),t,.04);go(gain,q.drive.level*clamp(v/16)*clamp(1.6-v/45)*(.6+.4*load),t,.06)
    }
    this.was={gear,cut,running,load}
  }
  luck(){return this.chance=(this.chance*9301+.49297)%1}
  shot(buffer,level,rate,t,to=this.nodes.body){
    if(!buffer||!level)return;
    const {ctx}=this.nodes,gain=ctx.createGain(),s=ctx.createBufferSource();
    gain.gain.value=level;s.buffer=buffer;s.playbackRate.value=rate;s.connect(gain);gain.connect(to);s.start(t);
    s.onended=()=>{s.disconnect();gain.disconnect()}
  }
  // Let go of the silent graph once the updates have ended for good.
  watch(){
    clearTimeout(this.timer);
    this.timer=setTimeout(()=>{
      if(!this.nodes)return;
      if(this.nodes.ctx.currentTime-(this.heard??0)>1)this.stop();else this.watch()
    },1500);
    this.timer.unref?.()
  }
  stop(){
    const n=this.nodes;
    if(!n)return;
    this.nodes=this.was=null;clearTimeout(this.timer);
    const now=n.ctx.currentTime,{gain}=n.out;
    gain.cancelScheduledValues(now);gain.setTargetAtTime(0,now,.04);
    n.noise.onended=()=>{for(const m of n.made)m.disconnect()};
    for(const s of n.sources)s.stop(now+.3)
  }
  // Another motorcycle was chosen: what was worked out for this one goes too.
  dispose(){this.stop();this.bank?.dispose();this.bank=null}
  // Two steady tones, one short friendly beep.
  horn(){
    if(!this.audible)return;
    const {ctx,mix}=this.audio,now=ctx.currentTime;
    if(now<this.beep)return;
    this.beep=now+.3;
    const amp=ctx.createGain(),soft=ctx.createBiquadFilter();
    soft.type='lowpass';soft.frequency.value=1900;
    amp.gain.value=0;amp.gain.setTargetAtTime(.034,now,.012);amp.gain.setTargetAtTime(0,now+.32,.03);
    soft.connect(amp);amp.connect(mix);
    const tones=this.bike.sound.horn.map(f=>{
      const o=ctx.createOscillator();
      o.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(8),Float32Array.from([0,1,.55,.42,.24,.16,.1,.06])));
      o.frequency.value=f;o.connect(soft);o.start(now);o.stop(now+.6);return o
    });
    tones.at(-1).onended=()=>{for(const n of [...tones,soft,amp])n.disconnect()}
  }
}
