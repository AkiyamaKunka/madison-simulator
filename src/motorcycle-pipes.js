// The sound of an engine at one speed, worked out from its cylinders and pipes.
//   const loop=new EngineLoop(bike.sound,{rpm,load,cycles});
//   while(!loop.run(200));   // a few samples at a time, so that no picture waits
//   loop.out                 // whole cycles at 48 kHz whose end fits their start
// A cylinder empties through its valve, waves run up and down the pipes, and what
// one hears outside is how fast the flow from the open end changes. Air pressure
// is 1, everything else is in meters, seconds and kelvin.
import {TAU,clamp,mix} from './geo.js';

export const RATE=48000;
const NOISE=65536;
const STEPS=8192,WARM=.11,LOUD=.0955; // pressure in pascal 1 m from a changing flow
const wave=T=>20.05*Math.sqrt(T);

// Steady hiss, the same on every start and on every device.
export function hush(length=NOISE,seed=77031){
  const q=new Float32Array(length);
  for(let i=0;i<length;i++){seed=Math.imul(seed^seed>>>15,2246822519)+i|0;q[i]=(seed>>>0)/2147483648-1}
  return q
}
export function dice(seed){
  return ()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}
}
// About normal, middle 0, spread 1.
const bell=r=>(r()+r()+r()+r()-2)*1.732;
let noise;

// The numbers of a filter as browsers use them: b0, b1, b2, a1, a2.
export function biquad(type,f,Q,gain=0,rate=RATE){
  const w=TAU*Math.min(f,rate*.49)/rate,c=Math.cos(w),s=Math.sin(w),A=10**(gain/40);
  let b,a,h=s/(2*Q);
  if(type==='peaking'){b=[1+h*A,-2*c,1-h*A];a=[1+h/A,-2*c,1-h/A]}
  else if(type==='lowshelf'||type==='highshelf'){
    const q=type==='lowshelf'?1:-1,r=2*Math.sqrt(A)*s/2*Math.SQRT2;
    b=[A*(A+1-q*(A-1)*c+r),q*2*A*(A-1-q*(A+1)*c),A*(A+1-q*(A-1)*c-r)];
    a=[A+1+q*(A-1)*c+r,-q*2*(A-1+q*(A+1)*c),A+1+q*(A-1)*c-r]
  }else if(type==='bandpass'){b=[h,0,-h];a=[1+h,-2*c,1-h]}
  else{
    h=s/(2*10**(Q/20));const low=type==='lowpass';
    b=low?[(1-c)/2,1-c,(1-c)/2]:[(1+c)/2,-1-c,(1+c)/2];a=[1+h,-2*c,1-h]
  }
  return [b[0]/a[0],b[1]/a[0],b[2]/a[0],a[1]/a[0],a[2]/a[0]]
}

// What does not change with the revs: volume, valves and intake by crank angle.
const tables=new WeakMap();
export function strokes(q){
  if(tables.has(q))return tables.get(q);
  const {volume,squeeze,valve,opens,shuts}=q.cylinder,space=volume/(squeeze-1),V=new Float64Array(STEPS+1),D=new Float64Array(STEPS+1),A=new Float64Array(STEPS+1),I=new Float64Array(STEPS+1);
  for(let i=0;i<=STEPS;i++){
    const turn=720*i/STEPS,a=turn*TAU/360,x=(turn-opens)/(shuts-opens),y=(turn-355)/235;
    V[i]=space+volume*(1-Math.cos(a))/2;D[i]=volume*Math.sin(a)*TAU; // per cycle, which is two turns
    A[i]=x>0&&x<1?valve*Math.min(1,1.25*Math.sin(Math.PI*x)**1.5):0;
    I[i]=y>0&&y<1?Math.max(0,D[i])*Math.min(1,2.4*Math.sin(Math.PI*y)):0
  }
  const all={V,D,A,I};
  tables.set(q,all);return all
}

export class EngineLoop{
  constructor(q,{rpm,load,cycles,seed=1,pop=0}){
    const n=q.fire.length,N=Math.round(cycles*RATE*120/rpm),r=dice(seed*7919+13),{idle,limiter}=q.range;
    noise??=hush();
    this.q=q;this.n=n;this.N=N;this.step=cycles/N;this.rpm=RATE*120*this.step;this.load=load;
    this.out=new Float32Array(N);this.pop=pop;
    this.warm=pop?0:Math.round(WARM*RATE);this.k=-this.warm;
    const high=clamp((rpm-idle)/(limiter-idle)),T=mix(q.gas[0],q.gas[1],Math.max(load,high*.35));
    this.table=strokes(q);
    // Pressure left in each cylinder when its valve opens, for every cycle of the loop.
    // At idle no two firings are alike, at full throttle they nearly are.
    const vary=mix(q.vary[0],q.vary[1],Math.max(load,Math.sqrt(high)*.8)),most=mix(mix(q.push[0],1.12,high**.7),q.push[1],load);
    this.push=Float64Array.from({length:n*cycles},(_,i)=>1+(most-1)*q.fire[i%n][1]*Math.max(.3,1+vary*bell(r)));
    // ---- Pipes. A name that is a number is that cylinder, no name is the open air.
    const pipes=q.pipes,P=pipes.length,ends=new Map(),area=new Float64Array(2*P),speed=new Float64Array(P);
    let room=0;
    this.long=new Float64Array(P);this.near=new Int32Array(P);this.mask=new Int32Array(P);this.at=new Int32Array(P);
    this.keep=new Float64Array(P);this.soft=new Float64Array(P);
    pipes.forEach(([from,to,length,wide,cut=9000],i)=>{
      const first=from>0,c=speed[i]=wave(first?T:mix(330,T,.62)),long=Math.max(2,length/c*RATE);
      this.long[i]=first?long:Math.round(long);this.near[i]=Math.round(long);
      const size=2**Math.ceil(Math.log2(long*1.4+4));
      this.mask[i]=size-1;this.at[i]=room;room+=size;
      area[2*i]=area[2*i+1]=Math.PI*wide*wide/4;
      this.keep[i]=Math.exp(-.012*length/wide);this.soft[i]=1-Math.exp(-TAU*cut/RATE);
      [from,to].forEach((name,side)=>ends.set(name,[...ends.get(name)??[],2*i+side]))
    });
    // How long the sound takes to get out. The loops start that much later, so that
    // the same moment of the crank is heard at the same place in all of them.
    const way=name=>name===''?0:Math.min(...pipes.map((p,i)=>p[0]===name?this.long[i]+way(p[1]):Infinity));
    this.late=pop?0:Math.round(q.fire.reduce((sum,_,i)=>sum+way(i+1),0)/n);
    this.area=area;this.ahead=new Float64Array(room);this.back=new Float64Array(room);
    this.inn=new Float64Array(2*P);this.off=new Float64Array(2*P);this.hold=new Float64Array(2*P);
    this.head=Int32Array.from(q.fire,(_,i)=>ends.get(i+1)[0]/2);
    this.push_=Float64Array.from(this.head,h=>1.35/(area[2*h]*speed[h])); // pressure per flow
    this.blow=Float64Array.from(this.head,h=>speed[h]);
    const joints=[...ends].filter(([name])=>!(name>0)&&name!=='').map(e=>e[1]);
    this.from=Int32Array.from([0,...joints].reduce((a,e)=>[...a,typeof e==='number'?0:a.at(-1)+e.length],[]));
    this.joint=Int32Array.from(joints.flat());
    this.share=Float64Array.from(joints.flatMap(e=>{const all=e.reduce((s,i)=>s+area[i],0);return e.map(i=>2*area[i]/all)}));
    this.open=Int32Array.from(ends.get(''));
    this.flow=Float64Array.from(this.open,e=>area[e]*speed[e>>1]/1.35);
    // ---- State of the cylinders and of the open ends
    this.gas=new Float64Array(n).fill(1);this.turn=new Int32Array(n).fill(-1);
    this.bounce=new Float64Array(this.open.length);this.old=new Float64Array(this.open.length);
    // ---- Intake: one runner into the air box, and how far the throttle lets it out
    const {length,wide,box,ring}=q.intake,runner=Math.max(2,Math.round(length/343*RATE)),w=TAU*box/RATE;
    this.runner=new Float64Array(runner);this.mouth=new Float64Array(runner);
    this.suck=1.4/(Math.PI*wide*wide/4*343);this.air=[2*Math.exp(-w/ring/2)*Math.cos(w),-Math.exp(-w/ring),w*w];
    this.draw=mix(.3,1,load);this.gate=mix(q.intake.shut??.08,1,load)*q.intake.level;
    // ---- Metal: a tick when a valve closes and a knock when a cylinder fires
    const ticks=[],{metal}=q;
    for(let j=0;j<cycles;j++)q.fire.forEach(([when],i)=>{
      const add=(turn,size)=>ticks.push([((j+when+turn/720)%cycles)/this.step,size*(.55+.9*r())]);
      add(q.cylinder.shuts,.8);add(590,1);add(8,.5+metal.knock*load)
    });
    ticks.sort((a,b)=>a[0]-b[0]);this.ticks=ticks;
    this.ping=metal.rings.map(([f,Q,g])=>biquad('bandpass',f,Q).map((v,i)=>i<3?v*g:v));
    this.pingState=new Float64Array(4*this.ping.length);
    this.tick=metal.level*(rpm/idle)**metal.grow;this.fade=Math.exp(-1/(RATE*metal.fade));
    this.teeth=TAU*2*metal.teeth;this.whine=metal.whine*(rpm/idle)**1.8*mix(.5,1,load);
    // ---- One tone curve for this motorcycle, the same at all revs and loads
    this.tone=q.tone.map(([type,f,Q,g,hot])=>biquad(type,hot?f*Math.sqrt(T/q.gas[0]):f,Q,g));this.toneState=new Float64Array(4*this.tone.length);
    this.rush=q.rush.map((v,i)=>v*(i?1:mix(.4,1,load)));this.steep=q.steep;
    this.s={box:0,box1:0,was:0,env:0,n1:0,n2:0,n3:0,tick:ticks.findLastIndex(t=>t[0]<N-this.warm)+1}
  }
  // The next `count` samples. True when the loop is done.
  run(count){
    const {n,N,step,q:{fire},table:{V,D,A,I},push,long,near,mask,at,keep,soft,ahead,back,inn,off,hold,head,push_,blow,from,joint,share,open,flow,area,
      gas,turn,bounce,old,runner,mouth,suck,air,draw,gate,ticks,ping,pingState,pop,late,fade,teeth,whine,tone,toneState,rush:[r0,r1],steep,s,out}=this;
    const tick=pop?0:this.tick;
    const P=long.length,J=from.length-1,O=open.length,cycles=push.length/n,R=runner.length,M=ticks.length,B=ping.length,E=tone.length,G=NOISE-1,first=-this.warm,end=Math.min(N,this.k+count);
    let {box,box1,was,env,n1,n2,n3,tick:next}=s;
    for(let k=this.k;k<end;k++){
      const j=k<0?k+N:k,phase=j*step,t=k-first;
      n1+=.35*(noise[j&G]-n1);n2+=.12*(noise[j+9973&G]-n2);n3+=.35*(noise[j+30011&G]-n3);
      // What arrives at both ends of every pipe. A high pressure runs faster than a
      // low one, so that a strong pulse gets a sharp front in its header.
      for(let i=0;i<P;i++){
        const m=mask[i],o=at[i],L=long[i];
        let v=ahead[o+(t-L&m)];
        inn[2*i]=hold[2*i]+=soft[i]*(back[o+(t-near[i]&m)]*keep[i]-hold[2*i]);
        if(i<n){
          let d=L*(1-steep*hold[2*i+1]);d=d<.45*L?.45*L:d>1.3*L?1.3*L:d;
          const x=t-d,f=Math.floor(x),u=x-f,a=ahead[o+(f&m)];v=a+(ahead[o+(f+1&m)]-a)*u
        }
        inn[2*i+1]=hold[2*i+1]+=soft[i]*(v*keep[i]-hold[2*i+1])
      }
      // Cylinders: gas leaves through the valve, at the speed of sound at first.
      let breath=0;
      if(pop)for(let i=0;i<n;i++){
        const x=(k-240*i)/(70+30*i);
        off[2*head[i]]=.9*inn[2*head[i]]+(x>0?pop*x*Math.exp(1-x)*(1+1.6*n1):0)
      }else for(let i=0;i<n;i++){
        let p=phase-fire[i][0];p+=p<0?cycles:0;
        const c=p|0,x=(p-c)*STEPS|0,a=A[x],h=head[i],b=inn[2*h];
        breath+=I[x];
        let flowing=0;
        if(a>0){
          if(turn[i]!==c){turn[i]=c;gas[i]=push[c*n+i]}
          // Nozzle flow against the wave that it makes itself, solved at once.
          const g=gas[i],e=1+2*b,up=g>=e?g:e,C=1.44*a*a*blow[i]*blow[i]*up,Z=push_[i]*C;
          flowing=Math.min(.58*a*blow[i]*up,(Math.sqrt(Z*Z+4*C*Math.abs(g-e))-Z)/2)*(g>=e?1:-1);
          gas[i]=Math.max(.2,g-1.3*(flowing/RATE+g*D[x]*step)/V[x])
        }else turn[i]=-1;
        off[2*h]=.96*b+push_[i]*flowing*(1+r0*(i&1?n1:n3))
      }
      // Joints: one pressure, and what comes in goes out.
      for(let i=0;i<J;i++){
        let v=0;
        for(let e=from[i];e<from[i+1];e++)v+=share[e]*inn[joint[e]];
        for(let e=from[i];e<from[i+1];e++)off[joint[e]]=v-inn[joint[e]]
      }
      let x=0;
      for(let i=0;i<O;i++){
        const e=open[i],v=inn[e];
        bounce[i]+=.55*(v-bounce[i]);off[e]=-.95*bounce[i];
        const u=(v-off[e])*flow[i],rough=u*(1+r1*n2*(Math.abs(u)/(area[e]*60)));
        x+=(rough-old[i])*RATE*LOUD;old[i]=rough
      }
      for(let i=0;i<P;i++){const o=at[i]+(t&mask[i]);ahead[o]=off[2*i];back[o]=off[2*i+1]}
      // Intake
      const r=t%R,b=mouth[r],a=runner[r],to=.9*b-suck*breath*step*RATE*draw;
      runner[r]=to;mouth[r]=-.88*a;
      const got=air[0]*box+air[1]*box1+air[2]*a;box1=box;box=got;
      const draft=got+.12*a+.05*a*n2;
      x+=(draft-was)*gate*RATE*LOUD*.0009;was=draft;
      // Metal
      if(!k)next=0;
      while(next<M&&ticks[next][0]<=j){env+=ticks[next][1];next++}
      env*=fade;
      if(tick){
        const d=env*tick*noise[j+20011&G];
        for(let i=0;i<B;i++){const f=ping[i],q=4*i,w=f[0]*d+pingState[q];pingState[q]=f[1]*d-f[3]*w+pingState[q+1];pingState[q+1]=f[2]*d-f[4]*w;x+=w}
      }
      if(whine&&!pop)x+=whine*Math.sin(teeth*phase)*(1+.4*Math.cos(TAU*2*phase)+.5*n2);
      for(let i=0;i<E;i++){const f=tone[i],q=4*i,w=f[0]*x+toneState[q];toneState[q]=f[1]*x-f[3]*w+toneState[q+1];toneState[q+1]=f[2]*x-f[4]*w;x=w}
      if(k>=0)out[k<late?k-late+N:k-late]=x
    }
    this.k=end;Object.assign(s,{box,box1,was,env,n1,n2,n3,tick:next});
    return end>=N
  }
}
