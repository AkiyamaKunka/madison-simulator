// Reflections on polished floors, ice and water. The room stands upside down
// under a floor that lets a little of it through. The copy uses the same
// buffers and light as the room, so it costs draw calls and nothing else.
import {BufferAttribute,BufferGeometry,Group,Mesh} from 'three';
import {FINISHES} from './venue-finish.js';

// Farther away a polished floor looks the same without its reflection.
const REACH=16;
const over=(a,b)=>a.min.x<b.max.x-.3&&a.max.x>b.min.x+.3&&a.min.z<b.max.z-.3&&a.max.z>b.min.z+.3;
export class VenueMirror{
  constructor(model,zones,finishes,root,outlook){
    this.zones=zones;this.copies=[];
    // The sky shines in the ground floor. Higher up, a window would show it.
    this.outside=new Group();this.outside.scale.y=-1;this.outside.visible=false;root.add(this.outside);
    for(const m of outlook.children)this.outside.add(Object.assign(new Mesh(m.geometry,m.material),{frustumCulled:false}));
    const {plan}=model;
    for(const part of model.parts){
      if(!FINISHES[part.mat]?.shine)continue;
      const y=part.xyz[1],group=new Group();
      group.name='Mirror '+part.zone;group.scale.y=-1;group.position.y=2*y;group.visible=false;
      for(const other of model.parts)
        if(other.mat!=='glass'&&(other.zone===part.zone||plan.mirror?.[part.zone]?.includes(other.zone)))this.copy(group,other,y);
      root.add(group);
      const box=part.mesh.geometry.boundingBox;
      this.copies.push({part,group,solid:part.mesh.material,clear:finishes.get(part.mat,true),
        below:Object.keys(zones).filter(z=>z!==part.zone&&zones[z].box.min.y<y-1&&over(zones[z].box,box))})
    }
  }
  // Leave out what lies on or under the floor. It would stick out above it.
  copy(group,{xyz,idx,mesh},y){
    const keep=[];
    for(let i=0;i<idx.length;i+=3){
      const a=xyz[3*idx[i]+1],b=xyz[3*idx[i+1]+1],c=xyz[3*idx[i+2]+1];
      if(Math.min(a,b,c)>y-.02&&Math.max(a,b,c)>y+.03)keep.push(idx[i],idx[i+1],idx[i+2])
    }
    if(!keep.length)return;
    const g=new BufferGeometry();
    for(const [name,a] of Object.entries(mesh.geometry.attributes))g.setAttribute(name,a);
    g.setIndex(new BufferAttribute(new idx.constructor(keep),1));
    g.boundingSphere=mesh.geometry.boundingSphere;g.boundingBox=mesh.geometry.boundingBox;
    group.add(new Mesh(g,mesh.material))
  }
  update(eye,enabled,outdoors){
    let low=false;
    for(const {part,group,solid,clear,below} of this.copies){
      const on=enabled&&this.zones[part.zone].visible&&eye.y>part.xyz[1]&&part.mesh.geometry.boundingBox.distanceToPoint(eye)<REACH&&
        !below.some(z=>this.zones[z].visible);
      low||=on&&part.xyz[1]<.5;
      if(group.visible===on)continue;
      group.visible=on;part.mesh.material=on?clear:solid;part.mesh.renderOrder=on?-5:0
    }
    this.outside.visible=low&&outdoors
  }
}
