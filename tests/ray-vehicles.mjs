import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import * as T from 'three';
import {Campus} from '../src/geo.js';
import {Lake} from '../src/lake.js';
import {Traffic} from '../src/life-traffic.js';
import {VehicleField} from '../src/ray-vehicles.js';
import {refitPeople,motionRows} from '../src/ray-people.js';
import {Coaches} from '../src/bus-body.js';
import {body,vehicles} from '../src/bus-chassis.js';

const load=x=>gunzipSync(readFileSync('public/world/'+x+'.gz'));
const h=load('height'),w=new Campus(JSON.parse(load('campus')),new Int16Array(h.buffer,h.byteOffset,h.length/2));
const scene=new T.Scene(),light={solid:new T.ShaderMaterial(),plants:new T.ShaderMaterial(),u:{},sun:new T.Vector3(.62,.64,.47)};
const lake=new Lake(scene,w,light),traffic=new Traffic(scene,w,light,{uniforms:{}});
const c=new T.PerspectiveCamera(66,1.78,.065,11200);
const nearSails={value:[new T.Vector4(),new T.Vector4()]};
const game={camera:c,lake,life:{traffic},weather:{waterUniforms:{nearSails}}};
const field=new VehicleField(),rows=motionRows(2),width=1024;
const data=new Float32Array(width*(rows+1)*4),range=new T.Vector2();
const map=new T.DataTexture(data,width,rows+1,T.RGBAFormat,T.FloatType);
function check(){
  const parts=field.update(game,2);
  const stats=refitPeople(map,range,width,[],0,parts);
  assert(stats.rigid>=1&&stats.rigid<=2);
  assert(stats.rows<=rows&&stats.faces>450);
  assert(!data.some(x=>!isFinite(x)));
  const boxes=[];
  let root=range.x;
  for(const [i,p] of parts.entries()){
    const k=4*root;
    const box=new T.Box3(new T.Vector3().fromArray(data,k),new T.Vector3().fromArray(data,k+4));
    // two parts of one shape share this buffer: it holds the last one
    if(!parts.some((q,j)=>j>i&&q.model===p.model))assert(box.containsPoint(new T.Vector3().fromArray(p.model.output,p.model.faces[4])));
    root=data[k+3];boxes.push(box);
  }
  assert.equal(root,range.y);
  return boxes
}
for(const boat of lake.fleet){
  c.position.set(boat.x,.86,boat.z);
  lake.update(12,c);
  c.position.copy(boat.boat.position);c.position.y=.86;
  const bounds=check()[0],center=new T.Vector3().setFromMatrixPosition(boat.boat.matrixWorld);
  const span=bounds.getSize(new T.Vector3());
  assert(span.y>3.4&&Math.hypot(span.x,span.z)>boat.L*.846);
  assert(bounds.distanceToPoint(center)<.83);
  assert.equal(nearSails.value[0].w,1)
}
traffic.begin(12);
traffic.group.visible=true;
for(const v of traffic.flow.units){
  if(Math.min(v.s,v.lane.length-v.s)<5)continue;
  c.position.set(v.x,w.altitude(v.x,v.z)+1.68,v.z);
  assert(!v.mesh,'offscreen test depends on a visible vehicle');
  const box=check()[0],mid=box.getCenter(new T.Vector3());
  assert.equal(nearSails.value[0].w,0);
  assert(Math.hypot(mid.x-v.x,mid.z-v.z)<1.2);
  assert(box.getSize(new T.Vector3()).y>1)
}
// Buses are not part of the car traffic. Each rigid part of one is traced.
traffic.group.visible=false;
const all=new Coaches(scene,light,w,{wallGrid:{value:null}});
for(const kind of [vehicles.short,vehicles.long]){
  const b=Object.assign(body(kind),{fade:1,turn:0,braking:0,doors:{right:0,left:0}});
  const [front,rear]=b.boxes,at=(o,x)=>Object.assign(o,{x,z:409,dx:-1,dz:0,half:rear?4.8:6});
  at(b,9);at(front,9);if(rear)at(rear,18.6);
  b.stand={bodies:b.boxes.map(o=>({y:w.floor(o.x,o.z),pitch:0,roll:0}))};
  b.skin=all.createBody(kind);b.skin.pose(b);traffic.buses={near:[b]};
  c.position.set(9,w.floor(9,409)+1.68,409);
  const boxes=check();assert.equal(boxes.length,b.boxes.length);
  for(const [i,o] of b.boxes.entries()){
    const mid=boxes[i].getCenter(new T.Vector3());
    assert(Math.hypot(mid.x-o.x,mid.z-o.z)<1.2);
    assert(boxes[i].getSize(new T.Vector3()).y>2.5)
  }
  b.fade=0;assert.deepEqual(field.update(game,2),[])
}
assert.deepEqual(field.update(game,0),[]);
console.log(lake.fleet.length,'sailboats with world transforms, bus and car outside the field of view pass.')
