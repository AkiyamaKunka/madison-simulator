// How the buses look for now: the campus bus that the game had, twice for a
// long bus. The real shape takes the place of this file, with the same calls.
import * as T from 'three';
import {clamp} from './geo.js';
import {motorGeometry} from './life-traffic-model.js';
import {trafficFinish,coachSigns,roadEnvironment} from './life-traffic-surface.js';
import {RoadShadows} from './life-traffic-shadow.js';

const HUB=.491,LONG=12.2;
export class Coaches{
  constructor(group,light,world,environment=roadEnvironment(light,world)){
    Object.assign(this,{group,light,world,environment});
    this.signs={value:coachSigns()};this.shadows=new RoadShadows(group,light);
    this.shapes=[false,true].map(near=>motorGeometry(true,4,near));
    this.bodies=new Set()
  }
  /** kind: vehicles.long or vehicles.short. */
  createBody(kind){return new Coach(this,kind)}
  /** Once a frame, after pose() of every bus in sight. A bus without a new
   *  pose is hidden. */
  update(camera,q){
    const {x,z}=camera.position;
    for(const b of this.bodies){
      b.mesh.visible=b.posed&&b.fade>0;b.posed=false;
      if(!b.mesh.visible)continue;
      b.detail(Math.hypot(b.x-x,b.z-z)<(q?45:27)+(b.near?3:0));
      for(const [i,o] of b.boxes.entries()){
        const p=b.planes[i],altitude=(x,z)=>p.y+
          p.pitch*((x-o.x)*o.dx+(z-o.z)*o.dz)+p.roll*((x-o.x)*o.dz-(z-o.z)*o.dx);
        this.shadows.place({altitude},{...o,bus:true,pitch:p.pitch,roll:p.roll},b.fade)
      }
    }
    this.shadows.flush()
  }
}
class Coach{
  constructor(all,kind){
    this.all=all;this.kind=kind;this.mesh=new T.Group();this.mesh.name='Bus';
    this.rigid=(kind.tail?[0,1]:[0]).map(()=>{
      const own={ride:{value:new T.Vector4()},shape:{value:new T.Vector4()}};
      const m=new T.Mesh(all.shapes[0],trafficFinish({...all.light.u,...all.environment,
        ...own,signs:all.signs,bodyColor:{value:[1,1,1]},wisconsin:{value:null}}));
      m.own=own;m.far=all.shapes[0];m.renderOrder=12;m.rotation.order='YXZ';this.mesh.add(m);return m
    });
    this.posed=this.near=false;all.group.add(this.mesh);all.bodies.add(this)
  }
  detail(near){
    this.near=near;
    for(const m of this.rigid){
      m.geometry=this.all.shapes[+near];
      m.own.shape.value.set(HUB,+near,+!!this.all.environment.wallGrid.value,1)
    }
  }
  /** bus: a body of bus-chassis.js with stand, doors, turn, braking, fade. */
  pose(bus){
    this.x=bus.x;this.z=bus.z;this.boxes=bus.boxes;this.planes=bus.stand.bodies;
    this.fade=clamp(bus.fade);this.posed=true;
    for(const [i,m] of this.rigid.entries()){
      const o=bus.boxes[i],p=this.planes[i],u=i?0:bus.doors.right;
      m.position.set(o.x,p.y+.009,o.z);m.scale.z=2*o.half/LONG;
      m.rotation.set(-Math.atan(p.pitch),Math.atan2(o.dx,o.dz),Math.atan(p.roll));
      m.own.ride.value.set(bus.turn,bus.braking,this.fade,u*u*(3-2*u))
    }
  }
  dispose(){
    this.mesh.removeFromParent();this.all.bodies.delete(this);
    for(const m of this.rigid)for(const o of [m.material].flat())o.dispose()
  }
}
