// node tests/motorcycle-sound.mjs, or BIKE=<id> node tests/motorcycle-sound.mjs
// Gears and revs of each motorcycle, and its sound: the loops of motorcycle-loops.js, and
// what a listener hears of them through the whole graph, worked out here sample by sample.
import assert from 'node:assert/strict';
import {Engine} from '../src/motorcycle-engine.js';
import {MotorcycleSound} from '../src/motorcycle-sound.js';
import {LoopBank,STEPS,speeds} from '../src/motorcycle-loops.js';
import {EngineLoop} from '../src/motorcycle-pipes.js';
import {chosen,each} from './motorcycles.mjs';
import {SoundGraph} from './motorcycle-graph.mjs';
import {TONES,judge,loudness,measure} from './motorcycle-tones.mjs';

const mph=.44704,near=(a,b,e,text)=>assert(Math.abs(a-b)<=e,`${text}: ${a}, not ${b}`);
const {max,min,abs}=Math,most=x=>x.reduce((a,v)=>max(a,abs(v)),0);
// An engine that does what the test says.
const engine=(bike,set={})=>({rpm:bike.sound.range.idle,load:.05,gear:0,clutch:0,cut:0,limiting:false,running:true,speed:0,...set,
  update(values,dt){this.script?.(this,dt);return this},reset(){}});
const listen=ctx=>{const mix=ctx.createGain();mix.connect(ctx.destination);return {enabled:true,zone:'game',ctx,mix}};
// Pictures of the game and the sound between them, one after the other.
const play=({sound,audio:{ctx}},seconds,{ear,each,dt=1/60}={})=>{
  const parts=[];
  for(let i=0;i<Math.round(seconds/dt);i++){each?.(i*dt);sound.update({},dt,ear);parts.push(ctx.render(dt))}
  const x=new Float32Array(parts.reduce((n,p)=>n+p.length,0));let o=0;
  for(const p of parts){x.set(p,o);o+=p.length}
  return x
};
// How rough the sound is in one place against the sound around it. A click is a corner in
// the wave that the engine itself does not have.
const corners=(x,from,to)=>{let m=0;for(let i=max(3,from|0);i<min(x.length,to|0);i++)m=max(m,abs(x[i]-3*x[i-1]+3*x[i-2]-x[i-3]));return m};
const click=(x,at,around=.25,wide=.04)=>{
  const i=at*48000,w=wide*48000,s=around*48000;
  return corners(x,i-w/4,i+w)/max(1e-4,corners(x,i-s,i-w/4),corners(x,i+w,i+s))
};
const levels={};
// Of about 31 numbers per motorcycle this many may be off. The pictures they come from are no better.
const MISSES=2;
// Revs of the noise test in their papers: 88, 90, 107, 98 and 96 dB at half a meter.
const PAPERS={tourer:2750,sport:4000,vfour:7875,racer:6750,cruiser:2510};

await each(bike=>{
// ---- Gears
{
  const {engine:{idle,redline,ratios,shift},perMeter}=bike,e=new Engine(bike);
  const run=(seconds,ride,each,dt=1/60)=>{for(let t=0;t<seconds;t+=dt){e.update(ride(t),dt);each?.(t)}};
  let low=Infinity,high=0,last=0;
  run(3,()=>({speed:0}),()=>{low=Math.min(low,e.rpm);high=Math.max(high,e.rpm)});
  assert.equal(e.gear,0);assert(low>idle-60&&high<idle+60&&high-low>5,`idle from ${low} to ${high}`);
  // Pull away gently to 25 mph and on to 45: up through the gears, one by one.
  const ups=[];let v=0;
  const step=(to,rate,ride)=>run(12,()=>{v+=Math.max(-rate/60,Math.min(rate/60,to-v));return {speed:v,...ride()}},()=>{
    assert(e.rpm>idle*.85&&e.rpm<=redline,'revs '+e.rpm);
    if(e.gear!==last){ups.push(e.gear);last=e.gear}
  });
  step(25*mph,3,()=>({throttle:v<25*mph-.2?1:.56}));
  near(e.rpm,Math.max(idle,25*mph*perMeter[e.gear]),20,'revs at 25 mph');assert(ups.length>1);
  step(45*mph,6.5,()=>({throttle:1}));
  assert(ups.length>2&&ups.every((g,i)=>g===i+1),'up through '+ups);assert(e.load>.4);
  // Where it shifts up at an easy pace the next gear is not too long.
  assert.equal(shift.length,ratios.length-1);
  shift.forEach((kmh,i)=>assert(kmh/3.6*perMeter[i+2]>=1.2*idle,`gear ${i+2} at ${kmh} km/h gives only ${kmh/3.6*perMeter[i+2]}`));
  // Brake to a stop: back down, shut, and into neutral after a moment.
  ups.length=0;step(0,5,()=>({brake:1}));
  assert(ups.at(-1)===0&&ups.at(-2)===1&&ups.every((g,i)=>!i||g<ups[i-1]),'down through '+ups);
  assert(e.load<.05);
  // A steady speed with a little wobble never hunts between two gears.
  for(let speed=1;speed<=46;speed++){
    e.reset();run(5,t=>({speed:Math.min(speed*mph,t*6),throttle:.6}));
    let gear=e.gear,shifts=0;
    run(20,t=>({speed:speed*mph+.18*Math.sin(t*3),throttle:.6}),()=>{if(e.gear!==gear){gear=e.gear;shifts++}});
    assert(shifts<2,'hunts between gears at '+speed+' mph');
    assert(e.rpm<=.6*redline&&e.rpm>.85*idle,e.rpm+' revs at '+speed+' mph')
  }
  // The same ride at 15, 60 and 144 pictures a second ends the same way.
  const ends=[15,60,144].map(fps=>{e.reset();run(9,t=>({speed:Math.min(15,t*2.5),throttle:.7}),null,1/fps);return [e.gear,e.rpm]});
  for(const [gear,rpm] of ends){assert.equal(gear,ends[0][0]);near(rpm,ends[0][1],.0025*redline,'revs')}
  // A jump to a high speed finds its gear at once. Odd input is harmless.
  e.reset();run(.6,()=>({speed:20,throttle:1}));assert(e.gear>=Math.min(4,ratios.length-2));
  run(.5,()=>({speed:.1,throttle:0}));assert.equal(e.gear,1);
  e.update();e.update({},0);e.update({speed:-.6,throttle:0},9);assert(Number.isFinite(e.rpm)&&e.rpm>=.85*idle)
}

// ---- What is worked out before it is heard
const {sound:q}=bike,{range:{idle,limiter},fire}=q,ctx=new SoundGraph();
{
  // Each cylinder leads through its pipes to the open air, and none of its numbers is odd.
  const apart=fire.map(([t],i)=>(fire[i+1]?.[0]??1+fire[0][0])-t),out=name=>name===''||q.pipes.some(([a,b])=>a===name&&out(b));
  assert(fire.every(([t,s])=>t>=0&&t<1&&s>.5&&s<=1)&&apart.every(d=>d>.05),'the numbers of the pulses');
  assert(fire.every((_,i)=>out(i+1)),'a cylinder without a way out');
  fire.forEach((_,i)=>assert.equal(q.pipes[i][0],i+1));
  assert(q.pipes.every(([,,long,wide])=>long>.05&&long<1.2&&wide>.005&&wide<.3),'pipes no motorcycle has')
}
// It is made in pieces so short that no picture of the game waits, also on a phone that needs
// 3 microseconds for a sample. This clock is counted, so that a busy computer changes nothing.
const bank=new LoopBank(q,ctx);
{
  const {performance:real}=globalThis,{run}=EngineLoop.prototype;let now=0,slices=0;
  Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true});
  EngineLoop.prototype.run=function(count){now+=min(count,this.N-this.k)*.003;return run.call(this,count)};
  while(!bank.work(4)){slices++;assert(slices<9000)}
  Object.defineProperty(globalThis,'performance',{value:real,configurable:true});EngineLoop.prototype.run=run;
  assert(slices>200&&bank.longest<6,`${slices} slices, the longest ${bank.longest} ms`);
  // A busy browser must not wait long for its turn, and dispose() takes the turn back.
  const old=[globalThis.requestIdleCallback,globalThis.cancelIdleCallback],asked=[],taken=[],busy=new LoopBank(q,ctx);
  globalThis.requestIdleCallback=(go,{timeout})=>asked.push({go,timeout});globalThis.cancelIdleCallback=id=>taken.push(id);
  busy.start();asked[0].go({timeRemaining:()=>0});busy.dispose();
  [globalThis.requestIdleCallback,globalThis.cancelIdleCallback]=old;
  assert(asked.length===2&&asked.every(a=>a.timeout<=40)&&busy.spent>0,'a turn at least every 40 ms');assert.deepEqual(taken,[2])
}
{
  const {loops,shots}=bank,want=speeds(q);
  assert.equal(loops.length,STEPS);assert.equal(STEPS,17);
  near(want[0],idle,.01,'first loop');near(want.at(-1),limiter,.01,'last loop');
  const buffers=[shots.starter,shots.clunk,shots.drive,shots.rattle,...shots.pops,...loops.map(l=>l.buffer)].filter(Boolean);
  assert(buffers.reduce((n,b)=>n+4*b.length*b.numberOfChannels,0)<11e6,'too much memory');
  for(const b of buffers)for(const side of b.data)assert(side.every(Number.isFinite)&&most(side)<20);
  loops.forEach(({rpm,seams,buffer:{data,length}},i)=>{
    near(rpm,want[i],.01*want[i],'revs of loop '+i);
    const cycle=48000*120/rpm;near(length/cycle,Math.round(length/cycle),1e-6,'whole cycles');assert(length/cycle>5.9);
    for(const [side,x] of data.entries()){
      // Its end runs into its start, which the motorcycle hears about every second: there is no
      // corner that the other cycles do not have at the same moment of the crank.
      const turns=Math.round(length/cycle);
      const three=Float32Array.from([...x.slice(-3000),...x,...x.slice(0,3000)]),at=n=>corners(three,3000+(seams[side]+n*cycle)%length-20,3000+(seams[side]+n*cycle)%length+20);
      const others=Array.from({length:turns-1},(_,n)=>at(n+1));
      assert(at(0)<1.4*max(...others)+.002*most(x),`a click in loop ${i}, side ${side}: ${at(0)}, ${max(...others)}`);
      // No two cycles are alike.
      const n=Math.floor(cycle),a=x.subarray(0,n);let off=0,all=0;
      for(let k=0;k<n;k++){off+=(x[k]-x[Math.round(k+cycle)])**2;all+=a[k]**2}
      assert(off>1e-4*all,'two cycles are the same')
    }
  })
}
const on=(set,b=bike,audio=listen(ctx))=>{const e=engine(b,set),sound=new MotorcycleSound(audio,e,b);sound.bank=bank;return {sound,engine:e,audio}};
const away=({sound,audio:{ctx}})=>{sound.stop();return ctx.render(.5)};
// ---- The tone at idle, in town and at full throttle against real engines of its kind
{
  const missed=[],loud=levels[bike.id]={};let count=0;
  for(const state of ['idle','town','full']){
    // From idle up to these revs, so that loops which lose their step on the way are heard.
    const {rpm,load}=TONES[bike.id][state],s=on({load,gear:1,clutch:1}),{engine:e}=s;
    play(s,.9,{each:t=>e.rpm=idle+(rpm-idle)*min(1,t/.4)});e.rpm=rpm;
    const x=play(s,2.02),r=judge(bike.id,state,measure(x,rpm));
    assert.deepEqual(r.beat,[],'not the beat of its engine');
    missed.push(...r.tone.map(t=>state+' '+t));count+=r.count;loud[state]=loudness(x);assert(most(x)<.5,'peak '+most(x));away(s)
  }
  assert(missed.length<=MISSES,`${missed.length} of ${count} numbers are off: ${missed.join('; ')}`);
  near(loud.full-loud.idle,TONES[bike.id].louder,5,'from idle to full throttle');assert(loud.town>loud.idle&&loud.full>loud.town);
  // At the revs of the noise test that its papers name.
  const s=on({rpm:PAPERS[bike.id],load:.12,gear:1,clutch:1});play(s,.6);loud.papers=loudness(play(s,1));away(s)
}
// Up through the revs it grows evenly. Two loops that cancel each other, or pipes that ring too
// much, would make a hole or a boom. A shut throttle is softer everywhere.
{
  const sweep=load=>{
    const s=on({load,gear:1,clutch:1}),l=[];play(s,.3);
    for(let i=0;i<=32;i++){s.engine.rpm=idle*(limiter/idle)**(i/32);play(s,.1);l.push(loudness(play(s,.25)))}
    away(s);return l
  },open=sweep(1),shut=sweep(0);
  open.forEach((v,i)=>{
    if(i&&i<32)near(v,(open[i-1]+open[i+1])/2,2.6,'loudness on the way up, place '+i);
    assert(shut[i]<v-1.5,`shut ${shut[i]}, open ${v} at place ${i}`)
  });
  assert(open[32]>open[0]+9)
}
// ---- A ride: nothing clicks, whatever happens
const silentShots={...bike,sound:{...q,shift:{...q.shift,level:0},bark:{start:0,shift:0},crackle:{...q.crackle,rate:0},starter:{...q.starter,level:0}}};
{
  // This finds a click where there is one.
  const s=on({rpm:idle*1.5,load:.1,gear:2,clutch:1});play(s,.5);const x=play(s,1),cut=x.slice();
  let i=20000;for(let k=i;k<28000;k++)if(abs(x[k])>abs(x[i]))i=k;
  cut.fill(0,i,i+1000);assert(click(cut,i/48000)>2.5,'the test is deaf: '+click(cut,i/48000));
  for(const at of [.3,.5,.7])assert(click(x,at)<1.6);
  away(s)
}
{
  const s=on({running:false,rpm:0},silentShots),{engine:e}=s,quick=q.bark.shift>0,starts=[],marks={};let t=0;
  const target=[[1,idle],[2.2,idle],[2.5,idle*3.5],[3.2,idle*1.1],[3.6,limiter*.5],[4.6,limiter*.95],[4.8,limiter*.7],
    [5.8,limiter*.99],[6.6,limiter*.99],[6.7,limiter*.8],[7.8,limiter*.5],[8.4,idle],[9,idle]];
  e.script=(e,dt)=>{
    t+=dt;e.running=t>1;
    const i=max(1,target.findIndex(p=>p[0]>t)),[[a,u],[b,v]]=[target[i-1]??target[0],target[i]??target.at(-1)];
    e.rpm=t<1?250:u+(v-u)*min(1,max(0,(t-a)/(b-a)));e.load=t<2.2?.05:t<2.5?.9:t<3.3?0:t<6.6?1:t<7.8?0:.05;
    const shift=t>4.6&&t<4.75;e.gear=t<3.3?0:t<4.62?1:t<8.3?2:0;e.clutch=e.gear&&(quick||!shift)?1:0;e.cut=quick&&shift?1:0;
    if(shift&&!quick)e.load=0;e.limiting=t>5.8&&t<6.6;e.speed=e.gear?t*5:0
  };
  const x=play(s,9.2);
  assert(x.every(Number.isFinite)&&most(x)<.5,'peak '+most(x));
  const moments={'the first beat':1,'opening up':2.2,closing:2.5,'first gear':3.3,'the shift':4.6,'the end of the shift':4.75,'the limiter':5.8,'letting go':6.6,neutral:8.3};
  for(const [name,at] of Object.entries(moments))
    assert(click(x,at,.3)<1.7,`${name} clicks: ${click(x,at,.3)}`);
  const part=(a,b)=>{let e=0;for(let i=a*48000|0;i<b*48000;i++)e+=x[i]**2;return 10*Math.log10(e/(b-a)/48000)};
  if(quick)assert(part(4.66,4.74)<part(4.3,4.55)-6,`the spark is not cut: ${part(4.66,4.74)}, ${part(4.3,4.55)}`);
  // The limiter drops cylinders again and again: the loudness goes up and down as often.
  const swing=(a,b)=>{
    let re=0,im=0,all=0;
    for(let i=a*48000|0;i<b*48000;i++){const w=2*Math.PI*q.limiter.hz*i/48000,v=x[i]**2;re+=v*Math.cos(w);im+=v*Math.sin(w);all+=v}
    return Math.hypot(re,im)/all
  };
  const cycles=6/q.limiter.hz;
  assert(swing(5.95,5.95+cycles)>swing(5.2,5.2+cycles)+.1,`the limiter cannot be heard: ${swing(5.95,5.95+cycles)}, ${swing(5.2,5.2+cycles)}`);
  // It ends when the updates end: on pause, in photo mode, in a hidden tab. One slow picture is no end.
  const still=ctx.render(.2),later=ctx.render(.8),end=ctx.render(.3);
  assert(most(still)>.4*most(x.subarray(-9600)),'one slow picture must not interrupt it');
  assert(most(end)<.002,'it should fall silent by itself');
  assert(click(Float32Array.from([...x.slice(-24000),...still,...later]),.7,.3)<1.6,'it ends with a click');
  away(s);assert.equal(ctx.sounding.length,0)
}
{
  // The throttle opens and closes at once, forty times at low revs: never rougher than open.
  const s=on({rpm:idle*1.4,load:.6,gear:1,clutch:1}),{engine:e}=s;play(s,.5);
  const open=play(s,1.5),x=play(s,4,{each:t=>e.load=t%.1<.05?.6:0});
  assert(corners(x,0,x.length)<1.25*corners(open,0,open.length),`the throttle clicks: ${corners(x,0,x.length)/corners(open,0,open.length)}`);
  away(s)
}
// The first seconds have today's voice. The change to the loops is smooth and changes little.
{
  const audio=listen(ctx),e=engine(bike,{rpm:idle*1.6,load:.2,gear:1,clutch:1}),sound=new MotorcycleSound(audio,e,bike);
  sound.bank=new LoopBank(q,ctx);sound.bank.start=()=>{};
  const first=play({sound,audio},1.5);assert(!sound.nodes.motor&&most(first)>.01,'silent before the loops are ready');
  sound.bank=bank;const second=play({sound,audio},1.5);assert(sound.nodes.motor);
  assert(click(Float32Array.from([...first,...second]),first.length/48000,.3)<1.7,'the loops start with a click');
  near(loudness(second.subarray(24000)),loudness(first.subarray(24000)),7,'the change of loudness');
  // Pause and back, again and again: smooth and nothing stays behind.
  for(let i=0;i<4;i++){
    // It is cut off in the middle of a beat.
    let before=play({sound,audio},.4),last;
    do{last=play({sound,audio},1/60);before=Float32Array.from([...before,...last])}while(abs(last.at(-1))<.4*most(before));
    sound.stop();sound.stop();const gone=ctx.render(.5);
    assert(most(gone.subarray(-6000))<.001);assert(click(Float32Array.from([...before,...gone]),before.length/48000,.2)<1.3,'it stops with a click')
  }
  sound.stop();ctx.render(.5);assert.equal(ctx.sounding.length,0);assert(!ctx.nodes.some(n=>n.to.has(audio.mix)),'nodes are left connected')
}
// Another motorcycle was chosen: its loops are gone, and what was still being made is not finished.
{
  const s=on({});play(s,.1);const own=s.sound.bank=new LoopBank(q,ctx);own.start();s.sound.dispose();
  assert(own.gone&&!own.job&&!own.loops.length&&s.sound.bank===null);ctx.render(.5);assert.equal(ctx.sounding.length,0)
}
// ---- Around the engine
{
  // The starter whirrs before the engine runs.
  const s=on({running:false,rpm:0});play(s,.3);assert(loudness(play(s,.5))>-60,'no starter');away(s)
}
{
  // Farther away it is softer and duller, and louder behind the pipes than in front.
  const hear=ear=>{const s=on({rpm:limiter*.6,load:1,gear:2,clutch:1});play(s,.5,{ear});const x=play(s,.6,{ear});away(s);return x};
  const seat=hear(),close=hear({far:4,behind:1}),front=hear({far:4,behind:0}),far=hear({far:80,behind:1});
  const [a,b,c,d]=[seat,close,front,far].map(loudness);
  assert(b<a-3&&c<b-.5&&d<b-10,`from the seat ${a}, behind ${b}, in front ${c}, far away ${d}`);
  assert(measure(far.subarray(0,28000),limiter*.6).center<measure(close.subarray(0,28000),limiter*.6).center)
}
{
  // Wind: nearly nothing in town, and at 130 mph more than the engine on a steady throttle.
  const wind=(speed,rpm=0,load=0)=>{const s=on({running:rpm>0,rpm,load,gear:4,clutch:1,speed},silentShots);play(s,1.2);const l=loudness(play(s,1));away(s);return l};
  const top=min(130*mph,bike.sound.range.limiter/bike.perMeter.at(-1)),engineOnly=wind(0,limiter*.75,.5);
  assert(wind(25*mph)<-38&&wind(top)>engineOnly-4&&wind(top)>wind(50*mph)+9,`wind ${wind(25*mph)}, ${wind(top)}, engine ${engineOnly}`)
}
{
  // Only a dry clutch rattles, and only while it is open.
  const high=clutch=>{const s=on({clutch,gear:0});play(s,.5);const x=play(s,1),m=measure(x,idle);away(s);return loudness(x)+max(m.bands[3],m.bands[4])};
  assert(bike.id==='vfour'?high(0)>high(1)+3:abs(high(0)-high(1))<.5,`open ${high(0)}, closed ${high(1)}`)
}
// The sound switch, pause, the title, a suspended context and a hidden tab
// end it. It returns on the next picture.
{
  const s=on({}),{sound,audio}=s;
  const off=[()=>{audio.enabled=false;return ()=>audio.enabled=true},()=>{audio.zone='pause';return ()=>audio.zone='game'},
    ()=>{audio.zone='title';return ()=>audio.zone='game'},()=>{ctx.state='suspended';return ()=>ctx.state='running'},
    ()=>{globalThis.document={hidden:true};return ()=>delete globalThis.document}];
  for(const silence of off){
    play(s,.1);const count=ctx.sounding.length;assert(count>STEPS);
    const back=silence();sound.update({},1/60);
    assert(!sound.nodes);sound.horn();assert(ctx.sounding.length<=count,'a horn in silence');
    ctx.render(.5);assert.equal(ctx.sounding.length,0,'still sounding');back()
  }
  // Without any audio, for a visitor who keeps it off, nothing happens.
  for(const none of [null,undefined,{},{enabled:true,zone:'game'}]){
    const s=new MotorcycleSound(none,new Engine(bike),bike);s.start();s.update({speed:11},1/60);s.horn();s.stop();s.dispose();assert(s.engine.rpm>0)
  }
}
// The horn: two steady tones, once per press.
{
  const {sound,audio}=on({});
  sound.horn();sound.horn();
  const tones=ctx.nodes.filter(n=>n.kind==='oscillator'&&!n.over);
  assert.equal(tones.length,2);
  for(const t of tones){const f=t.frequency.value;assert(f>=300&&f<=600)}
  ctx.render(.15);const loud=most(ctx.render(.1));assert(loud>.03&&loud<.1,'horn '+loud);
  ctx.render(.3);assert(most(ctx.render(.05))<.003);
  ctx.render(.4);assert.equal(ctx.sounding.length,0);assert(!ctx.nodes.some(n=>n.to.has(audio.mix)));
  sound.horn();assert.equal(ctx.sounding.length,2,'it can be used again');ctx.render(1)
}
console.log(bike.id+': sound and gears passed')
});
// From soft to loud as their papers say: the touring machine, the lime twin, the cruiser, the
// white four and the V4. The distances are smaller than in reality.
if(chosen.length===5)for(const state of ['papers','full']){
  const order=['tourer','sport','cruiser','racer','vfour'].map(id=>levels[id][state]);
  assert(order.every((v,i)=>!i||v>order[i-1]+.8),`${state}: ${JSON.stringify(levels)}`);
  assert(order[4]-order[0]>6&&order[4]-order[0]<13,`${state} from ${order[0]} to ${order[4]}`)
}
