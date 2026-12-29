// node tests/motorcycle-mirrors.mjs
// The real street in the motorcycle's mirrors: the right side in each glass,
// few pictures, nothing else changed by them, and the painted street otherwise.
import assert from 'node:assert/strict';
import * as T from 'three';
import {MotorcycleCockpit} from '../src/motorcycle-cockpit.js';
import {MotorcycleMirrors,mirrorVertex} from '../src/motorcycle-mirrors.js';
import {eye,mirror} from '../src/motorcycle-shape.js';

const V=(...p)=>new T.Vector3(...p),RAD=Math.PI/180;
const u={haze:{value:.0006},outsideVP:{value:new T.Matrix4().makeRotationY(1)},highQuality:{value:2},rayHeader:{value:new T.Vector4(1,2,3,4)}};
const hasMirror={value:1},light={u},image={samples:4,texture:{type:T.HalfFloatType}};
const material=()=>new T.ShaderMaterial({uniforms:{}}),scene=new T.Scene();
const box=(name,x,z,size=2,parent=scene)=>{
  const m=new T.Mesh(new T.BoxGeometry(size,size,size),material());
  m.name=name;m.position.set(x,1,z);parent.add(m);m.updateMatrixWorld(true);return m
};
const slope={value:0},world={floor:(x,z)=>-z*slope.value,altitude:()=>0};
const traffic={group:new T.Group(),flow:{units:[]},built:0,placed:0,
  model(v){this.built++;v.mesh=box('City car',0,0,1.8,this.group);v.mesh.visible=false;v.shape=new T.Vector4();v.ride=new T.Vector4()},
  shadows:{place(){traffic.placed++},flush(){}}};
const people={active:new Map()};scene.add(traffic.group);
const game={q:2,average:0,time:10,software:false,settings:{quality:'2'},optics:{image,u:{exposure:{value:1.1}}},scene,world,light,
  weather:{waterUniforms:{hasMirror}},life:{traffic,people},leaves:{node:box('Leaves in the air',0,14)}};

// A renderer that writes down what it is asked to draw.
const shots=[],home={},gl={lost:false,isContextLost(){return this.lost}};let main=0,now=home,programs=new Map(),used=[];
const renderer={autoClear:true,domElement:new EventTarget(),getContext:()=>gl,clearDepth(){},
  getRenderTarget:()=>now,setRenderTarget(t){now=t},
  properties:{get:o=>o.isTexture?{__version:o.sent}:{currentProgram:programs?programs.get(o):known}},
  compile(s){for(const {material:m} of s.children){const p={program:{},isReady:()=>p.ready,getUniforms(){used.push(p)}};programs.set(m,p)}},
  render(s,cam){
    if(now===home){main++;return}
    shots.push({target:now,names:s.children.map(o=>o.name),children:[...s.children],high:u.highQuality.value,rays:u.rayHeader.value.x,far:u.outsideVP.value,water:hasMirror.value,at:cam.position.clone(),
      see:new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse),
      cars:traffic.flow.units.map(v=>v.mesh?.visible),shown:s.children.every(o=>o.visible),hooks:[...people.active.values()].map(a=>a.mesh.material.onBeforeRender)})
  }};
const known={program:{},isReady:()=>true,getUniforms(){}};
programs=null;
const seat=new MotorcycleCockpit(light,undefined,'moto',new MotorcycleMirrors(game)),{mirrors,solid}=seat,shown=seat.uniforms.rearShown.value;
const idle=()=>new Promise(done=>setTimeout(done,20));

const cam=new T.PerspectiveCamera(69,1280/720,.1,2000);
const rider={state:{mode:'moto',yaw:0,pitch:-4,x:0,z:0,foot:0},speed:9,turn:0,distance:0,bob:0,tilt:0,ride:{lean:0,look:0,values:{speed:9,limit:25}}};
const step=(n=1,{dt=1/60,photo=false,reduced=false}={})=>{
  cam.position.set(rider.state.x,eye.y+rider.state.foot,rider.state.z);cam.updateMatrixWorld(true);
  for(let i=0;i<n;i++){seat.raising=1;seat.render(renderer,cam,rider,dt,photo,reduced)}
};
const fresh=async()=>{step(8);await idle();step(40);shots.length=0};

// Where a glass shows what the street camera saw, worked out as the shader does.
const {position,rig}=solid.geometry.attributes;
const glassy=[...Array(position.count).keys()].filter(i=>rig.getX(i)===32+mirror),P=i=>V().fromBufferAttribute(position,i);
const lookup=(p,side)=>{
  const i=side>0?0:1,at=p.clone().applyMatrix4(solid.matrixWorld);
  const r=at.normalize().reflect(mirrors.normal(p,V()).transformDirection(solid.matrixWorld));
  const q=new T.Vector4(...r.applyAxisAngle(V(0,1,0),-rider.state.yaw*RAD).toArray(),0).applyMatrix4(seat.uniforms.rearView.value[i]);
  return q.w>0?new T.Vector2(q.x/q.w,q.y/q.w):null
};
// The place in a glass, 0 to 1 from left to right and from bottom to top as the
// rider sees it, that shows a point of the street. None if it is not in there.
const {middle,half}=mirrors;
const spot=(point,side)=>{
  const shot=shots.findLast(s=>s.target===mirrors.targets[side>0?0:1]),q=point.clone().applyMatrix4(shot.see);let best={d:1};
  for(let a=0;a<=1;a+=.02)for(let b=0;b<=1;b+=.05){
    const seen=lookup(V(side*middle.x+(1-2*a)*half.x,middle.y+(2*b-1)*half.y,middle.z),side);
    if(!seen||Math.max(Math.abs(seen.x),Math.abs(seen.y))>.99)continue; // Outside the picture.
    const d=seen.distanceTo(q);if(d<best.d)best={d,a,b}
  }
  return best.d<.06?best:null
};

// Left stays left on any heading, up a hill and in a bend. The glass is mirrored
// like a real one: what stands farther left behind the rider is farther left in it.
for(const yaw of [0,90,215])for(const [tilt,rise] of [[0,0],[.2,0],[0,.09]]){
  const c=Math.cos(yaw*RAD),s=Math.sin(yaw*RAD),place=(right,back,up=1)=>V(right*c-back*s,up,right*s+back*c);
  Object.assign(rider.state,{yaw,x:0,z:0});rider.tilt=tilt;rider.ride.lean=0;slope.value=yaw?0:rise;
  mirrors.rest();step();await fresh();step(4);
  const what=` at heading ${yaw}, tilt ${tilt}, slope ${rise}`;
  if(tilt)continue; // A leaning street is checked by the horizon below.
  const near=spot(place(-3,24,yaw?1:1-24*rise),1),far=spot(place(-6,24,yaw?1:1-24*rise),1);
  assert(near&&far,'a car behind on the left is missing in the left glass'+what);assert(far.a<near.a-.1,'the left glass is not mirrored'+what);
  assert(!spot(place(-6,24),-1),'it shows in the right glass'+what);
  const right=spot(place(3,24,yaw?1:1-24*rise),-1),wide=spot(place(6,24,yaw?1:1-24*rise),-1);
  assert(right&&wide&&wide.a>right.a+.1,'the right glass is wrong'+what);assert(!spot(place(6,24),1),'the right side shows on the left'+what);
}
// Upright, the horizon crosses the glass above its middle, and the picture is
// smaller than in a flat mirror but still large enough to judge a distance.
{
  Object.assign(rider.state,{yaw:0});rider.tilt=0;slope.value=0;mirrors.rest();step();await fresh();step(4);
  const level=spot(V(-30,eye.y,300),1),low=spot(V(-4,0,24),1),high=spot(V(-4,2,24),1);
  assert(level.b>.5&&level.b<.85,'horizon at '+level.b);assert(high.b>low.b+.1,'upside down');
  const angle=2*half.x*Math.abs(spot(V(-6,1,24),1).a-spot(V(-2,1,24),1).a)/middle.clone().sub(V(0,eye.y,0)).length();
  assert(angle>.03&&angle<.2,'a gap of 4 m looks '+angle);
  // In a bend the street behind leans with the street ahead.
  const row=()=>[-60,-30].map(x=>spot(V(x,eye.y,300),1)).map(q=>q.b);
  const flat=row();rider.tilt=.2;step(6);const bent=row();
  assert(Math.abs(flat[0]-flat[1])<.06&&Math.abs(bent[0]-bent[1])>Math.abs(flat[0]-flat[1])+.03,'the street does not lean: '+flat+' '+bent);
  rider.tilt=0
}
// The normal comes from the place in the glass, so any texture layout will do.
assert(!/\buv\b/.test(mirrorVertex));
for(const i of glassy){const n=mirrors.normal(P(i),V());assert(n.z<0&&n.clone().normalize().z<-.9)}

// One small picture every second frame, in turns, and none that nobody sees.
{
  await fresh();main=0;step(60);
  assert.equal(shots.length,30);assert.equal(main,60);
  shots.forEach((s,i)=>i&&assert.notEqual(s.target,shots[i-1].target));
  assert(shots[0].target.width*shots[0].target.height<=320*120);assert.deepEqual([shots[0].target.samples,shots[0].target.texture.type],[4,T.HalfFloatType]);
  const none=(what,...a)=>{shots.length=0;step(...a);assert.equal(shots.length,0,'a picture '+what)};
  step(2,{dt:0});none('while time stands still',20,{dt:0});assert.equal(shown.x,1,'the last picture stays');
  none('in photo mode',20,{photo:true});assert(mirrors.targets&&shown.x===1);
  rider.ride.look=100;step(2);none('over the shoulder',20);rider.ride.look=0;
  // At 144 frames a second not more of them than at 80.
  shots.length=0;step(144,{dt:1/144});assert(shots.length<=42&&shots.length>30,shots.length+' at 144 frames a second');
  shots.length=0;step(20,{dt:1/30});assert.equal(shots.length,10,'at 30 frames a second')
}
// Nothing is left changed. The pass itself does without reflections and rays,
// and its far walls lie a little deeper in the sun, not in stripes of shadow.
{
  const far=u.outsideVP.value;
  await fresh();step(4);
  for(const s of shots){assert(s.high<2);assert.equal(s.rays,0);assert.equal(s.water,0)
    const at=V(3,4,5).applyMatrix4(far),deep=V(3,4,5).applyMatrix4(s.far);assert(deep.z<at.z-.001&&deep.z>at.z-.01&&deep.x===at.x&&deep.y===at.y)}
  assert.equal(u.outsideVP.value,far);
  assert.deepEqual([u.highQuality.value,u.rayHeader.value.x,hasMirror.value],[2,1,1]);assert.equal(now,home);
  assert(renderer.autoClear&&scene.children.every(o=>o.parent===scene))
}
// Buildings and trees behind are in it. Grass, leaves in the air, single twigs
// and whatever is ahead are not.
{
  const all=[box('b0_1',-6,40,8),box('g0_0',0,20,30),box('Lawn 3',-3,12),box('Fallen leaves 1',-2,9),box('b0_-1',-6,-40,8)];
  const tree=new T.Group();tree.name='t0_1';scene.add(tree);const trunk=box('trunk',-6,30,3,tree),twigs=new T.InstancedMesh(trunk.geometry,material(),4);twigs.name='twigs';twigs.frustumCulled=false;tree.add(twigs);
  await fresh();step(4);
  const names=new Set(shots.flatMap(s=>s.names));
  for(const n of ['b0_1','g0_0','trunk'])assert(names.has(n),n+' is missing');
  for(const n of ['Lawn 3','Fallen leaves 1','b0_-1','twigs','Leaves in the air'])assert(!names.has(n),n+' is not needed');
  for(const o of [...all,tree])o.removeFromParent()
}
// Cars that the main view hides are posed for the picture and hidden again. A
// person just passed stays for a moment, with the shader of the main view.
{
  const car=(x,z)=>({x,y:0,z,s:50,lane:{length:200},dwell:0,distance:3,braking:0,yaw:0,dx:0,dz:-1,heading:0,pitch:0,roll:0});
  traffic.flow.units.push(car(-3.5,20),car(-3.5,-20),car(-3.5,190));traffic.placed=0;
  const mesh=box('Person',-3,9,1.8),hook=()=>{};mesh.material.onBeforeRender=hook;mesh.visible=false;
  people.active.set({speed:1.2},{mesh,u:{alpha:{value:1}},lastSeen:game.time-.4});
  await fresh();step(4);
  assert(shots.some(s=>s.names.includes('City car')&&s.names.includes('Person')&&s.shown));
  assert.equal(traffic.built,1,'only the car in the picture is built');assert(traffic.placed>0);
  assert(!traffic.flow.units[0].mesh.visible&&!mesh.visible&&mesh.material.onBeforeRender===hook);assert(shots.every(s=>s.hooks[0]!==hook));
  game.time+=3;await fresh();step(4);assert(!shots.some(s=>s.names.includes('Person')),'nobody walks there any more');
  traffic.flow.units.length=0;people.active.clear();mesh.removeFromParent();traffic.group.clear()
}
// A new shader is prepared first and used for the first time between frames. A
// photograph that the main view has not sent yet is left out until it has.
{
  const wall=box('b0_1',-6,40,8),map=new T.Texture({width:2048,height:2048});map.needsUpdate=true;map.sent=0;wall.material.uniforms.map={value:map};
  programs=new Map();mirrors.rest();shots.length=0;step(12);
  assert(shots.length&&shots.every(s=>!s.names.length)&&shown.x===0,'drawn before the shader was ready');
  await idle();step(8);assert(!used.length&&shown.x===0);
  for(const p of programs.values())p.ready=true;
  await idle();assert(used.length>0);const seen=[],draw=renderer.render;
  renderer.render=(s,c)=>{if(now!==home&&s.children.includes(wall))seen.push(wall.material.uniforms.map.value);draw(s,c)};
  step(8);assert(seen.length&&seen.every(t=>t.image.width===1));assert.equal(wall.material.uniforms.map.value,map);
  map.sent=map.version;seen.length=0;step(8);assert(seen.length&&seen.every(t=>t===map));
  renderer.render=draw;programs=null;wall.removeFromParent()
}
// The painted street, and no memory in use, wherever the real one costs too
// much or cannot be had. Back again when it can.
{
  let kept=[];const gone=new Set(),watch=()=>{kept=mirrors.targets;for(const t of kept)t.addEventListener('dispose',()=>gone.add(t))};
  const released=what=>{assert(mirrors.targets===null&&kept.every(t=>gone.has(t)),'not released '+what)};
  const painted=what=>{shots.length=0;step(30);assert.equal(shots.length,0,'a picture '+what);assert.deepEqual([shown.x,shown.y],[0,0]);released(what)};
  const real=async()=>{await fresh();assert.deepEqual([shown.x,shown.y],[1,1]);watch()};
  await real();game.q=0;painted('on Performance');game.q=2;
  await real();game.settings.quality='auto';game.average=1/25;painted('below 30 frames a second');
  game.average=1/35;painted('just above it');game.average=1/60;await real();game.settings.quality='2';
  game.software=true;painted('without a graphics card');game.software=false;
  await real();gl.lost=true;painted('after a lost context');gl.lost=false;
  await real();rider.state.x=60;step();assert.equal(shown.x,0,'the old place shows after a jump');rider.state.x=0;
  await real();rider.state.mode='walk';seat.raising=0;seat.render(renderer,cam,rider,1/60,false,false);released('on foot');rider.state.mode='moto';
  await real();const warn=console.warn;let said=0;console.warn=()=>said++;world.floor=()=>{throw Error('test')};
  painted('after an error');assert.equal(said,1);console.warn=warn;world.floor=()=>0;assert.equal(now,home);assert.equal(u.highQuality.value,2);
  mirrors.failed=false;await real();seat.dispose();released('at the end');
  // A seat without a game, as in the other tests, never looks for one.
  const alone=new MotorcycleCockpit(light);alone.raising=1;shots.length=0;
  for(let i=0;i<9;i++){alone.raising=1;alone.render(renderer,cam,rider,1/60,false,false)}
  assert.equal(shots.length,0);alone.dispose()
}
console.log('Motorcycle mirrors: left is left, one picture every second frame, painted street as the fallback')
