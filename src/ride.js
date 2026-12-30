import {RAD,clamp,dist,mix,wrap} from './geo.js';
import {bridgeBlocked,bridgeFloor} from './park-bridge.js';
import {Engine} from './motorcycle-engine.js';
import {density,gravity,rider} from './motorcycle-frame.js';
import {bikeOf} from './motorcycle-garage.js';
import {bodyRadius,mph,streets} from './streets.js';

// How the motorcycle rides: throttle, brakes, lean, the view from the seat and what is in its way.
// The engine pushes it, the brakes, the air and the tires hold it back, and hills do either. Every
// number is in the file of the motorcycle, see motorcycle-sport.js.
// Player hands over to it as it does to sailing.js, and still owns the position, keys and speed.
// It turns by leaning, in degrees. Below walking pace the rider paddles it round, also backward and
// from a stop.
export function turnRate(speed,lean=30){
  const v=Math.abs(speed);
  return (v<1.4?.5:Math.min(v/2.8,gravity*Math.tan(lean*RAD)/v))/RAD
}
const notices={
  street:'The motorcycle stays on public streets',
  boundary:'You’ve reached the edge of the campus tour',
  car:'',person:'' // plain to see
};
const obstacle='The way is blocked · Steer around or turn back';
const nobody={cars:[],people:[]};
const walkBack=.6;
// What a rider asks for in town, m/s2: pulling away, easing off, easing off in a corner, braking.
const easy=4.2,ease=3,corner=4.5,soft=5;
// From the sides of a car to the motorcycle, which is round at both ends. Circles cover it from one
// end to the other, at most .3 m apart.
function room({nose,tail,half},car,x,z,u,w){
  if(Math.abs(car.x-x)>12||Math.abs(car.z-z)>12)return 9;
  const from=half-tail,long=nose-half-from,n=Math.ceil(long/.3-.01);
  let least=9;
  for(let i=0;i<=n;i++){
    const e=from+long*i/n,a=x+u*e-car.x,b=z+w*e-car.z;
    const f=Math.abs(a*car.dx+b*car.dz)-car.half,o=Math.abs(b*car.dx-a*car.dz)-car.width;
    least=Math.min(least,(f>0&&o>0?Math.hypot(f,o):Math.max(f,o))-half)
  }
  return least
}
const reach=({nose,tail},ahead,side)=>Math.hypot(ahead-clamp(ahead,-tail,nose),side);
// How far a motorcycle at this spot keeps from a car or a person. Below 0 it is too close.
const spare=(bike,it,x,z,u,w)=>it.half?room(bike,it,x,z,u,w)-.05:
  reach(bike,(it.x-x)*u+(it.z-z)*w,(it.z-z)*u-(it.x-x)*w)-(bike.half+.22);
// Friends see a bicycle, at the motorcycle's true place, heading and speed.
export const forFriends=input=>input.state.mode==='moto'?{...input,state:{...input.state,mode:'bike'}}:input;

export class Ride{
  // around() lists the cars, people and friends nearby. The game sets it once its traffic exists.
  // news is true until ride-panel.js has named the street, or said that none is near. beer stays true
  // for the rest of the visit.
  constructor(player){this.player=player;this.around=()=>nobody;this.beer=this.news=false;this.spot=null;this.limit=0;this.reset()}
  get net(){return streets(this.player.world)}
  // The chosen one, see motorcycle-garage.js.
  get bike(){return bikeOf(this.player.state.bike)}
  // Of the chosen one. A new one has to be started first.
  get engine(){
    const {bike}=this;
    if(this.motor?.bike!==bike){this.motor=new Engine(bike);this.motor.start()}
    return this.motor
  }
  reset(){
    this.look=this.rest=0;this.street=null;this.nearby=nobody;
    this.aim=this.pace=this.held=this.side=this.press=0;this.stop=null;this.reverse=this.back=this.scraped=false;
    this.lean=this.brake=this.wish=this.grab=this.tuck=this.grade=this.scrub=0;this.most=30;
    this.motor?.reset()
  }
  // Friends count like everyone else. One who rides is as solid as a narrow car.
  scan(){
    const {cars,people,friends=[]}=this.around(),all={cars:[...cars],people:[...people]};
    for(const {x,z,y,yaw,forward,side,mode} of friends){
      const dx=Math.sin(yaw*RAD),dz=-Math.cos(yaw*RAD);
      if(mode==='walk')all.people.push({x,z,y,vx:dx*forward-dz*side,vz:dz*forward+dx*side});
      else all.cars.push({x,z,y,dx,dz,half:1,width:.35,speed:forward})
    }
    return all
  }
  // Who is about on this level. Nobody on a bridge above or a street below is in the way.
  lookout(){
    const {x,z,foot}=this.player.state,{cars,people}=this.scan();
    const level=({x:a,z:b,y=foot})=>Math.abs(y-foot)<2.5+.05*Math.hypot(a-x,b-z);
    return {cars:cars.filter(level),people:people.filter(level)}
  }
  // Every way onto the motorcycle ends here, in the nearest clear lane. Out of reach, nothing changes.
  mount({x,z,yaw}){
    const p=this.player,s=p.state,spot=this.spot=this.berth(x,z,s.mode==='sail'?p.sail.viewYaw:yaw??s.yaw);
    this.news=true;
    if(!spot)return false;
    p.stop();p.touchDown();
    if(s.mode!=='moto')this.engine.start();
    p.chair=null;this.limit=spot.street.mph;
    Object.assign(s,{mode:'moto',x:spot.x,z:spot.z,yaw:spot.yaw,pitch:-4,speed:0,foot:spot.foot});
    p.eye=spot.foot+this.bike.eye.y;p.lastNotice=0;
    return true
  }
  // Back on foot, keep looking the same way.
  leave(){this.player.state.yaw=this.viewYaw;this.news=false;this.reset()}
  tick(dt){
    const p=this.player,s=p.state,w=p.world,{keys}=p,{eye}=this.bike;
    const held=(...names)=>names.some(k=>keys.has(k))?1:0;
    const front=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')+p.pad[1];
    const turn=held('ArrowRight','KeyE')-held('ArrowLeft','KeyQ')+(held('KeyD')-held('KeyA')+p.pad[0]);
    this.begin(keys.has('Space')?0:front,turn,held('ShiftLeft','ShiftRight')||p.stickBoost,dt);
    p.base=s.foot;
    let moved=0,blocked=null,ahead=null;
    // Short steps also for the highest speed that this frame can reach.
    const fast=Math.abs(p.forward)+12*dt;
    const steps=Math.max(1,Math.ceil(dt/.018),Math.ceil(fast*dt/.15)),delta=dt/steps;
    // The one place that moves the motorcycle. It keeps the rider and both wheels on a public street.
    const test=(x,z,yaw=s.yaw)=>{
      const reason=w.collide(x,z,bodyRadius)||bridgeBlocked(x,z,bodyRadius,p.base)&&'bridge'||this.refuse(x,z,yaw);
      if(reason){blocked=reason;return false}
      s.x=x;s.z=z;s.yaw=yaw;return true
    };
    for(let n=0;n<steps;n++){
      const lost=Math.min(this.scrub,60*delta);this.scrub-=lost;
      const was=p.forward-lost*Math.sign(p.forward);p.forward=this.drive(was,delta);
      p.turn=mix(p.turn,clamp(turn,-1,1),1-Math.exp(-7*delta));
      const angle=this.turning(p.turn,p.forward,delta);
      if(Math.abs(p.turn)>.0001)this.swing(test,s.yaw+angle);
      s.pitch=clamp(s.pitch+delta*70*(held('PageUp')-held('PageDown')),-76,78);
      const {x,z,foot}=s,go=(was+p.forward)/2*delta,u=Math.sin(s.yaw*RAD)*go,v=-Math.cos(s.yaw*RAD)*go;
      if(Math.abs(u)+Math.abs(v)>.00006&&!test(x+u,z+v)){
        ahead=blocked;
        let slid=blocked==='street'&&this.slide(test,x+u,z+v,delta);
        // Slip along whatever else is in the way.
        if(!slid&&blocked!=='street')slid=[.54,-.54,.98,-.98].some(a=>{
          const c=Math.cos(a),t=Math.sin(a);
          return test(x+(u*c-v*t)*c,z+(u*t+v*c)*c)
        });
        if(!slid){p.forward*=.68;this.scrub=0}
      }
      const way=dist(x,z,s.x,s.z);moved+=way;
      s.foot=p.base=bridgeFloor(s.x,s.z,w.floor(s.x,s.z),s.foot);
      // The slope of the last two meters. A step in the ground is none.
      if(way>1e-4)this.grade=mix(this.grade,clamp((s.foot-foot)/way*Math.sign(go),-.2,.2),1-Math.exp(-way/2));
      p.eye=mix(p.eye,s.foot+eye.y,1-Math.exp(-12*delta))
    }
    // Explain it also to a rider who keeps steering into a closed street.
    const notice=ahead&&(notices[ahead]??obstacle);
    if(notice&&(moved<.08*dt||this.press===1)&&performance.now()>p.lastNotice){
      p.notice(notice);p.lastNotice=performance.now()+5700
    }
    p.distance+=moved;
    p.speed=s.speed=dt?Math.min(moved/dt,Math.abs(p.forward)):0; // without a push off the kerb
    p.bob=mix(p.bob,clamp(p.speed*.49),1-Math.exp(-7*dt));
    p.tilt=mix(p.tilt,-this.lean*RAD*.42,1-Math.exp(-8*dt));
    this.settleView(dt);
    return moved
  }
  // From the seat. The motorcycle leans about its own length, whichever way the rider looks.
  view(cam,still,zoom){
    const p=this.player,s=p.state,look=this.look*RAD,lean=still?0:p.tilt;
    const bob=still?0:.003*Math.cos(p.distance*Math.PI/.89*.76)*p.bob;
    cam.position.set(s.x,p.eye+bob,s.z);
    cam.rotation.set(s.pitch*RAD+lean*Math.sin(look),-s.yaw*RAD-look,lean*Math.cos(look),'YXZ');
    const fov=(cam.aspect<.9?77:cam.aspect>2.1?59:64)+5+(still?0:clamp(p.speed-4,0,22)*.45);
    cam.fov=2*Math.atan(Math.tan(fov*RAD/2)/zoom)/RAD;
    cam.near=.065+clamp(zoom-1,0,7)*.024;
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  }
  // Once per frame, from the keys or the touch stick.
  begin(front,turn,boost,dt){
    const {cornering,lean,braking}=this.bike;
    const p=this.player,s=p.state,v=p.forward,back=front<-.2;
    // Space brakes as hard as the tires allow, like S with Shift or a stick pulled past its rim.
    const hard=p.keys.has('Space')||back&&boost;
    this.street=this.net.find(s.x,s.z,s.yaw,s.foot,this.street)??this.street;
    this.limit=this.street?.mph??25;
    this.nearby=this.lookout();
    // How long the rider has been steering into the edge of the street, up to a second.
    this.press=clamp(this.press+(this.scraped?dt:-dt));this.scraped=false;
    // S brakes. Once the motorcycle stands, a second press walks it back.
    if(!back)this.reverse=false;
    else if(!this.back)this.reverse=Math.abs(v)<.1;
    this.back=back;
    this.held=Math.abs(turn)>.6&&Math.sign(turn)===this.side?this.held+dt:0;
    this.side=Math.sign(turn);
    // aim is the speed to hold, or null for a shut throttle. stop is what S or Space ask of the brakes.
    let aim=null;
    this.pace=this.glance=0;this.stop=null;this.slow=ease;
    if(this.reverse)aim=-walkBack;
    else if(hard){this.stop=braking*2;this.pace=-1}
    else if(back)this.stop=soft;
    else if(front>.05){
      // A thumb rarely pushes the stick straight to its rim.
      const pull=Math.min(1,front/.62);
      if(boost&&pull===1){aim=Infinity;this.pace=1}
      else{
        aim=this.street?this.net.cruise(this.street,s.x,s.z,s.yaw):25*mph;
        // Ease off through a held turn. At 25 mph no motorcycle gets round a street corner.
        if(this.held>.35)aim=Math.min(aim,cornering);
        aim*=pull;
        // Keep up with an aim that falls toward a sign or the end of the street.
        if(this.held>.35||aim<this.aim)this.slow=corner
      }
    }
    this.aim=aim;
    // A tire that brakes hard has less left for the bend.
    this.most=(lean[0]+(lean[1]-lean[0])*clamp((this.held-.6)*2))*(hard?.7:1);
    this.brake=mix(this.brake,clamp(this.grab/braking),1-Math.exp(-dt*20))
  }
  // The speed after a moment. Backward and out of it the rider pushes with the feet.
  drive(v,delta){
    if(this.reverse||v<0){
      this.engine.turn(0,0,delta);this.engine.push(0);this.wish=this.grab=0;
      return v+clamp((this.aim??0)-v,-2*delta,2*delta)
    }
    // Looking ahead takes the longest. About sixty times a second is enough at any speed.
    if((this.glance-=delta)<0){this.safe=this.clear(v);this.glance=.016}
    const n=Math.ceil(delta/.004);
    for(let i=0;i<n;i++)v=this.step(v,this.safe,delta/n);
    return v
  }
  // One small step: what the rider wants, what engine, tires and brakes give, what air and hill take.
  step(v,safe,dt){
    const {engine,bike:{braking,ride:b}}=this,heavy=b.mass+rider,weight=heavy*gravity,down=(b.down??0)*v*v;
    // Held by its own electronics at the top, it goes up through the gears and rolls on.
    this.topped=b.cap&&(v>b.cap-.3||this.topped&&v>b.cap-3);
    engine.turn(v,this.topped?0:this.pace,dt);
    // Behind the screen with an open throttle, upright otherwise.
    this.tuck=mix(this.tuck,this.pace>0?1:0,1-Math.exp(-dt*4));
    const against=.5*density*mix(b.air[1],b.air[0],this.tuck)*v*v+weight*(b.roll[0]+b.roll[1]*v*v+this.grade);
    const mass=heavy+b.wheels+engine.inertia;
    // The rear tire pushes until it slides or the front wheel lifts. A bend takes its share of the grip.
    const left=Math.sqrt(Math.max(.2,1-(Math.tan(this.lean*RAD)/b.grip)**2));
    const lift=b.lift*(weight*b.front+.6*down)*b.base/b.height;
    const hold=b.grip*left*(weight*(1-b.front)+.4*down)/(1-b.grip*b.height/b.base);
    // want is for the throttle, firm for the brakes, both in m/s2. With no key the rider only shuts the
    // throttle, and brings it to a stand once it is slow.
    // Whatever is ahead comes first.
    const room=Math.min((safe-v)*12,safe<.6?-1.5:99);
    let want=-99,firm=99;
    if(this.stop)firm=-this.stop;
    else if(this.aim===null)firm=v<4?-1.2:99;
    else if(this.pace>0)want=b.cap?(b.cap-v)*2:99;
    else{
      const to=clamp((this.aim-v)*6,-this.slow,easy)-this.wish;
      firm=want=this.wish=Math.min(this.wish+clamp(to,-40*dt,14*dt),Math.max(room,-this.slow))
    }
    if(this.pace||this.aim===null)this.wish=0;
    want=Math.min(want,room);firm=Math.min(firm,room);
    const push=Math.min(engine.push(mass*want+against),lift,hold),free=(push-against)/mass;
    const grab=clamp(free-firm,0,Math.max(0,braking*left+Math.min(0,push)/heavy));
    this.grab+=clamp(grab-this.grab,-braking*dt*8,braking*dt/b.brake[1]);
    return Math.max(0,v+(free-this.grab)*dt)
  }
  // It turns by leaning, and takes longer to tip into a bend the faster it goes. It comes up more
  // easily. In a street corner the bars do most of it.
  turning(turn,v,delta){
    const fast=Math.abs(v),rate=turn*turnRate(v,this.most),[calm,quick]=this.bike.ride.tip;
    const more=(Math.atan(v*rate*RAD/gravity)/RAD-this.lean)*(1-Math.exp(-delta*16));
    const tip=delta*(more*this.lean<0?1.7:1)*(calm+(quick-calm)*Math.exp(-fast/25))/(1+(fast/90)**2);
    this.lean+=clamp(more,-tip,tip);
    return mix(rate,gravity*Math.tan(this.lean*RAD)/Math.max(fast,1)/RAD*Math.sign(v),clamp((fast-5)/10))*delta
  }
  // The speed from which the motorcycle can still stop for whatever is ahead. It looks at every meter
  // of road, and goes past someone faster the more room there is. Whoever touches it already is not
  // in its way, like a friend who arrives on the same spot.
  clear(v){
    const {bike}=this,{state:{x,z,yaw},distance}=this.player,u=Math.sin(yaw*RAD),w=-Math.cos(yaw*RAD);
    let safe=Infinity;
    const pass=(it,ease,stop,then=()=>it)=>{
      let last=spare(bike,it,x,z,u,w);
      for(let d=1-distance%1,back=0;last>=0&&d<4+v*.4+v*v/12;back=d,d++){
        const gap=spare(bike,then(d),x+u*d,z+w*d,u,w),far=gap<0?d+gap/(last-gap)*(d-back):d;
        safe=Math.min(safe,Math.max(stop(far),gap>0?1.5+ease*gap:0));last=gap
      }
    };
    for(const c of this.nearby.cars)pass(c,24,d=>Math.sqrt(12*Math.max(0,d-1.2-v*.3)));
    // Where a person who crosses will be half a second before and after it gets there.
    for(const p of this.nearby.people)for(const t of [-.5,.5])pass(p,16,d=>Math.sqrt(10*Math.max(0,d-1)),d=>{
      const k=Math.max(0,d/Math.max(v,1.5)+t);
      return {x:p.x+p.vx*k,z:p.z+p.vz*k}
    });
    return safe
  }
  // For people and drivers: place, heading, speed, how far it reaches, and the distance of a point
  // from a motorcycle of usual width.
  get body(){
    const {bike}=this,{nose,tail,half}=bike,{state:s,speed,eye:y}=this.player,u=Math.sin(s.yaw*RAD),v=-Math.cos(s.yaw*RAD);
    return {x:s.x,y,z:s.z,u,v,speed,radius:Math.max(nose,tail)+.05,gap:(a,b)=>reach(bike,a*u+b*v,b*u-a*v)-half+.4}
  }
  // Why the motorcycle can't be at this spot, or null. If it ever stands off the street, any step
  // that leads back is fine. If someone is too close already, any step that is no closer to them is.
  refuse(x,z,yaw){
    const {bike}=this,s=this.player.state,off=this.net.outside(x,z,yaw,s.foot);
    if(off>0&&!(off<this.net.outside(s.x,s.z,s.yaw,s.foot)))return 'street';
    const u=Math.sin(yaw*RAD),w=-Math.cos(yaw*RAD),U=Math.sin(s.yaw*RAD),W=-Math.cos(s.yaw*RAD);
    for(const it of [...this.nearby.cars,...this.nearby.people]){
      const gap=spare(bike,it,x,z,u,w);
      if(gap<0&&gap<spare(bike,it,s.x,s.z,U,W)-1e-6)return it.half?'car':'person'
    }
    return null
  }
  // Turn, and push away from the kerb if a wheel meets it. Between a kerb and a wall, shuffle.
  swing(test,yaw){
    const s=this.player.state,{x,z}=s;
    yaw=(yaw%360+360)%360;
    if(test(x,z,yaw))return true;
    for(let n=0;n<(this.player.speed<1?17:1);n++){
      const d=n?n<9?.07:.2:0,a=n*Math.PI/4;
      const p=this.net.settle(x+d*Math.sin(a),z-d*Math.cos(a),yaw,s.foot,.35);
      if(p&&test(p.x,p.z,yaw))return true
    }
    return false
  }
  // Follow the kerb. The front wheel turns along it and the scrape costs speed.
  slide(test,u,v,delta){
    const p=this.player,s=p.state,{x,z}=s,step=Math.hypot(u-x,v-z),sign=Math.sign(p.forward)||1;
    const to=this.net.settle(u,v,s.yaw,s.foot,step+.001);
    if(!to)return false;
    const dx=to.x-x,dz=to.z-z,go=Math.hypot(dx,dz);
    const along=(dx*Math.sin(s.yaw*RAD)-dz*Math.cos(s.yaw*RAD))*sign;
    if(along<step*.05||!test(to.x,to.z))return false;
    const angle=wrap(Math.atan2(dx*sign,-dz*sign)-s.yaw*RAD);
    if(Math.abs(p.turn)>.5&&p.turn*angle<0)this.scraped=true;
    if(p.forward>0&&go>.0001)this.swing(test,s.yaw+clamp(angle/RAD*(1-Math.exp(-delta*7)),-150*delta,150*delta));
    // It is no rail: the faster and the steeper into it, the more speed it takes, over a moment.
    const rest=Math.max(0,Math.abs(p.forward)-this.scrub);
    this.scrub+=rest*(1-Math.exp(-delta*(7+.011*rest*rest)*Math.abs(Math.sin(angle))));
    return true
  }
  // Looking around never steers. The eyes return to the road after a moment of riding.
  lookAround(dx,dy){
    const s=this.player.state;
    this.look=clamp(this.look+dx,-150,150);s.pitch=clamp(s.pitch+dy,-60,60);this.rest=0
  }
  settleView(dt){
    const {state:s,keys,speed}=this.player;
    this.rest=keys.has('PageUp')||keys.has('PageDown')?0:this.rest+dt;
    if(this.rest<1.2||speed<2)return;
    const k=1-Math.exp(-dt*2.4);
    this.look=Math.abs(this.look)<.05?0:mix(this.look,0,k);
    s.pitch=mix(s.pitch,-4,k)
  }
  get viewYaw(){return (this.player.state.yaw+this.look+360)%360}
  // The nearest clear lane, away from people and from cars that are close or on their way there.
  // This is the only rule for getting on, and null means that the motorcycle stays away.
  berth(x,z,yaw){
    const {cars,people}=this.scan(),{nose,tail,half}=this.bike,clear=Math.max(nose,tail)+half+.55;
    return this.net.berth(x,z,yaw,(X,Z,angle)=>people.some(p=>Math.hypot(p.x-X,p.z-Z)<clear)||cars.some(c=>{
      const f=(X-c.x)*c.dx+(Z-c.z)*c.dz,o=Math.abs((Z-c.z)*c.dx-(X-c.x)*c.dz);
      return room(this.bike,c,X,Z,Math.sin(angle*RAD),-Math.cos(angle*RAD))<2||f>0&&f<c.half+3+c.speed*1.8&&o<c.width+1.2
    }))
  }
  // For the sound and the dash: meters per second, 0 to 1, 0 to 1, miles per hour.
  get values(){return {speed:Math.abs(this.player.forward),throttle:this.engine.load,brake:this.brake,limit:this.limit}}
}
