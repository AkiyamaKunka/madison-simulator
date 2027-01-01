// Turns a plan, its special pieces and its baked light into an interior for
// src/indoors.js. Only zones a visitor can see from here are drawn.
import {Box3,BufferAttribute,BufferGeometry,Group,Mesh,Vector3} from 'three';
import {assemble} from './venue-build.js';
import {FINISHES,Finishes} from './venue-finish.js';
import {VenueLight,hour,loadLight} from './venue-light.js';
import {VenueMirror} from './venue-mirror.js';
import {VenueOutlook} from './venue-outlook.js';

const pause=()=>new Promise(r=>setTimeout(r,0));
export async function openVenue({plan,furnish},{scene,renderer,compact=false,light,bake,extra}){
  const root=new Group(),finishes=new Finishes([],compact||light?.software?1:Math.min(8,renderer?.capabilities?.getMaxAnisotropy?.()||1));
  root.name=plan.name;
  let active=true;
  const release=()=>{
    if(!active)return;
    active=false;root.removeFromParent();
    root.traverse(m=>{m.geometry?.dispose();if(m.material&&!finishes.owns(m.material)){m.material.map?.dispose();m.material.dispose()}});
    finishes.dispose();root.clear()
  };
  try{
    await pause();
    const model=assemble({plan,furnish}),{walk}=model,zones={};
    finishes.signs=model.signs;
    root.position.set(walk.origin.x,walk.floor,walk.origin.z);root.rotation.y=-walk.angle;
    const baked=await loadLight(model,bake),lights=new VenueLight(model,baked),outlook=await new VenueOutlook(walk,model,light).load(walk);
    let now=hour(light);
    lights.set(now);outlook.paint(now);
    const zone=name=>zones[name]??=Object.assign(new Group(),{name,box:new Box3()});
    for(const item of lights.items){
      const {part,color}=item,g=new BufferGeometry();
      g.setAttribute('position',new BufferAttribute(part.xyz,3));
      if(FINISHES[part.mat]||part.mat==='signs')g.setAttribute('uv',new BufferAttribute(part.uv,2));
      g.setAttribute('color',new BufferAttribute(color,3));
      g.setIndex(new BufferAttribute(part.idx,1));
      g.computeBoundingBox();g.computeBoundingSphere();
      const mesh=part.mesh=new Mesh(g,finishes.get(part.mat)),group=zone(part.zone);
      mesh.name=part.zone+' '+part.mat;group.box.union(g.boundingBox);group.add(mesh);
      if(FINISHES[part.mat]?.px[0]>600)await pause()
    }
    root.add(...Object.values(zones),outlook.group);
    const mirror=new VenueMirror(model,zones,finishes,root,outlook.group);
    const water=model.parts.filter(p=>p.mat==='water').map(p=>({...p,rest:p.uv.slice()})),eye=new Vector3(),{view}=baked;
    const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
    const more=await extra?.({root,zone,walk,model,light});
    scene.add(root);root.updateMatrixWorld(true);
    // Union of the cells within a meter, so a doorway never opens late.
    const seen=new Uint8Array(view?.bytes||1);
    const look=()=>{
      let found=false;
      seen.fill(0);
      if(view){
        const level=walk.levelAt(walk.floor+eye.y-1.5);
        for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
          const i=Math.floor((eye.x+a-view.x)/view.size),j=Math.floor((eye.z+b-view.z)/view.size);
          const row=i>=0&&j>=0&&i<view.wide&&j<view.deep?view.cells[level][j*view.wide+i]:-1;
          if(row>=0){found=true;for(let k=0;k<view.bytes;k++)seen[k]|=view.bits[row*view.bytes+k]}
        }
      }
      const has=i=>!found||!!(seen[i>>3]>>(i&7)&1);
      for(const name in zones){const i=view?.zones.indexOf(name)??-1;zones[name].visible=i<0||has(i)}
      outlook.group.visible=!view||has(view.zones.length);
      mirror.update(eye,!compact,outlook.group.visible)
    };
    let last=-1,shimmer=0;
    return {...walk.visit(),seats:[],counters:[],staff:[],...more,root,walk,model,zones,
      visibleAt(x,z,foot){
        const s=walk.surface(...walk.inside(x,z),foot==null?undefined:foot-walk.floor);
        return active&&(!s?.zone||zones[s.zone]?.visible!==false)
      },
      blocked:(...a)=>!active||walk.blocked(...a),
      tick(time,dt,camera){
        if(!active)return;
        root.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld));
        look();
        if(time-last>.05||time<last){last=time;if(lights.update(light))outlook.paint(lights.now)}
        // Ripples on a pool, a few times a second.
        if(!reduced?.matches&&time-shimmer>.06){
          shimmer=time;
          for(const {mesh,xyz,rest,count,zone:z} of water)if(zones[z].visible){
            const a=mesh.geometry.attributes.uv;
            for(let i=0;i<count;i++){
              const x=xyz[3*i],y=xyz[3*i+2];
              a.array[2*i]=rest[2*i]+.02*Math.sin(time*1.1+y*1.3)+.01*Math.sin(time*1.7+x*.9);
              a.array[2*i+1]=rest[2*i+1]+.02*Math.sin(time*.9+x*1.1)
            }
            a.needsUpdate=true
          }
        }else if(time<shimmer)shimmer=time;
        more?.tick?.(time,dt,camera)
      },
      dispose(){more?.dispose?.();release()}
    }
  }catch(error){release();throw error}
}
