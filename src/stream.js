import * as T from 'three';
import {Grid,dist,clamp} from './geo.js';
import {release} from './mesh.js';
import {buildGround} from './ground.js';
import {cityBlock} from './architecture.js';
import {updateCanopy} from './near-canopy.js';
import {stand} from './foliage.js';
import {subdivide} from './partitions.js';

/** Ground, buildings and trees have independent chunk sizes. The nearest
 * detail is always built first. Subsequent changes are spread over frames. */
export class WorldStream{
  constructor(scene,w,light,q=1){
    this.scene=scene;this.w=w;this.light=light;this.quality=q;
    this.active=new Map();this.jobs=[];
    this.forests=new Map();this.dirtyForests=new Set();
    this.blocks=new Grid(128);this.stands=new Grid(48);
    for(const b of w.buildings){
      if(b[0]===26720999){
        // Across the water even the distant white dome remains visible.
        const dome=cityBlock([b],w,light,2);
        dome.traverse(m=>{
          if(!m.isMesh||!m.material.uniforms?.haze)return;
          const original=m.material;
          const replacement=new T.ShaderMaterial({
            vertexShader:original.vertexShader,fragmentShader:original.fragmentShader,
            uniforms:{...original.uniforms,haze:{value:.000145}},side:original.side
          });
          m.material=replacement
        });
        scene.add(dome)
      }else this.blocks.insert(b,b.x,b.z)
    }
    for(const t of w.trees)this.stands.insert(t,t[0],t[1]);
    this.lastX=Infinity;this.lastZ=Infinity;
  }
  schedule(px,pz,camera=null){
    // A long lens resolves foliage, paths and buildings far outside the
    // walker's normal detail rings. Grow those rings only inside a cone
    // around the lens. Reuse this selection for small changes in aim.
    const level=!camera||camera.fov>=36?0:camera.fov<13?3:camera.fov<21?2:1;
    const forward=level?camera.getWorldDirection(new T.Vector3()):null;
    if(dist(px,pz,this.lastX,this.lastZ)<(level?6:15)&&level===(this.level||0)&&
      (!level||(this.lensDir.dot(forward)>.9978&&this.lensShape===camera.aspect)))return;
    this.level=level;this.lensDir=forward;this.lensShape=camera?.aspect;
    const cone=level?new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)):null;
    const center=new T.Vector3();
    this.lastX=px;this.lastZ=pz;
    const w=this.w,q=this.quality;
    const [minX,minZ,maxX,maxZ]=w.bounds;
    this.jobs=[];const needed=new Set();
    const scan=(kind,size,normalMax,ranges,grid)=>{
      const max=!level?normalMax:Math.max(normalMax,kind==='b'?730+level*269:kind==='t'?507+level*133:581+level*128);
      const extra=kind==='b'?[156+level*26,425+level*134]:kind==='t'?
        [q===0?26:33+level*7,104+level*(q===0?60:87)]:[97,313+level*42,571+level*68];
      for(let i=Math.floor((px-max)/size);i<=Math.floor((px+max)/size);i++)for(let j=Math.floor((pz-max)/size);j<=Math.floor((pz+max)/size);j++){
        const x=i*size,z=j*size;
        if(kind==='g'&&(x<minX||z<minZ||x>=maxX||z>=maxZ))continue;
        const items=grid?.get(x,z);
        if(grid&&!items.length)continue;
        const d=dist(px,pz,clamp(px,x,x+size),clamp(pz,z,z+size));
        if(d>max)continue;
        let close=false;
        if(cone){
          center.set(x+.5*size,kind==='b'?28:12,z+.5*size);
          const radius=size*.736+(kind==='t'?10:35)+d*.085;
          close=cone.planes[0].distanceToPoint(center)>-radius&&cone.planes[1].distanceToPoint(center)>-radius;
          // Preserve the atlas for dense forest interiors behind distant
          // crowns. Individual campus trees still get their full branches.
          if(kind==='t'&&items.length>14&&d>157)close=false
        }
        if(!close&&d>normalMax)continue;
        const id=kind+i+'_'+j,old=this.active.get(id);
        const lod=(close?extra:ranges).filter(r=>d>=r).length;
        needed.add(id);
        if(!old||lod!==old.lod)this.jobs.push({id,kind,items,x,z,d,lod});
      }
    };
    scan('g',128,q===0?520:q===1?815:1090,[q===0?36:72,238,505]);
    scan('b',128,q===0?580:q===1?875:1190,[115,328],this.blocks);
    scan('t',48,q===0?413:q===1?690:925,[q===0?23:36,q===0?70:118],this.stands);
    this.jobs.sort((a,b)=>a.d-b.d);
    for(const [id,entry] of this.active){
      if(!needed.has(id))this.drop(id,entry)
    }
  }
  // Merge distant canopy sprites into 144 m cells. Small 48 m cells
  // remain the unit of streaming so walking between the two levels of
  // detail replaces exactly the same trees in a single frame.
  drop(id,entry){
    if(entry.node)release(entry.node);
    if(entry.forest){
      entry.forest.tiles.delete(id);
      this.dirtyForests.add(entry.forest)
    }
    this.active.delete(id)
  }
  queueCanopy(x,z,id,items){
    const key=Math.floor(x/144)+Math.floor(z/144)*65536;
    let forest=this.forests.get(key);
    if(!forest){
      forest={key,tiles:new Map(),node:null};
      this.forests.set(key,forest)
    }
    forest.tiles.set(id,items);
    this.dirtyForests.add(forest);
    this.active.set(id,{forest,lod:2,node:null})
  }
  flushCanopy(){
    for(const forest of this.dirtyForests){
      if(forest.node)release(forest.node);
      if(!forest.tiles.size){this.forests.delete(forest.key);continue}
      const trees=[];
      for(const tile of forest.tiles.values())trees.push(...tile);
      const g=forest.node=stand(trees,this.w,this.light,2);
      g.name='Tree line '+forest.key;
      this.scene.add(g)
    }
    this.dirtyForests.clear()
  }
  build({kind,id,x,z,lod,items}){
    const prev=this.active.get(id);
    if(prev)this.drop(id,prev);
    if(kind==='t'&&lod===2)return this.queueCanopy(x,z,id,items);
    const w=this.w,l=this.light;
    let node;
    if(kind==='g')node=buildGround(w,l,x,z,lod);
    else if(kind==='b'){
      const block=cityBlock(items,w,l,lod);
      node=lod===0?subdivide(block,26):block;
      // Select a matching initial software facade before the first
      // submission. Later camera movement uses the same distance band.
      if(lod===0&&this.light.software&&this.eye)node?.traverse(m=>{
        const pair=m.userData.facades;
        if(!pair||!m.geometry)return;
        if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
        if(m.geometry.boundingBox.distanceToPoint(this.eye)>58)m.material=pair.far
      })
    }else if(lod===0&&items.length>2){
      const chunks=new Grid(16);
      for(const item of items)chunks.insert(item,item[0],item[1]);
      node=new T.Group();
      const detail=node.userData.detail=[];
      for(const list of chunks.cells.values()){
        const trees=stand(list,w,l,lod);
        node.add(trees);
        if(trees.userData.detail)detail.push(...trees.userData.detail)
      }
    }else node=stand(items,w,l,lod);
    if(node){node.name=id;this.scene.add(node)}
    this.active.set(id,{node,lod});
  }
  // During a teleport, build the entire surrounding neighborhood and
  // everything farther away in the initial view. Left and right planes
  // alone suffice here. They include objects seen in the water mirror.
  // Idle frame budgets catch up on distant blocks behind the player.
  async prime(x,z,cam,progress){
    this.eye=cam?.position;
    this.schedule(x,z,cam);
    const view=new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
    );
    const center=new T.Vector3();
    const initial=[],later=[];
    for(const j of this.jobs){
      const h=j.kind==='t'?24:64;
      center.set(j.x+h,22,j.z+h);
      const r=j.kind==='t'?68:j.kind==='g'?118:172;
      const visible=j.d<158||(
        view.planes[0].distanceToPoint(center)>-r&&
        view.planes[1].distanceToPoint(center)>-r
      );
      (visible?initial:later).push(j)
    }
    this.jobs=later;
    let start=performance.now();
    for(let i=0;i<initial.length;i++){
      this.build(initial[i]);
      if(performance.now()-start>=18){
        progress?.((i+1)/initial.length);
        if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
        else await new Promise(resolve=>setTimeout(resolve,0));
        start=performance.now()
      }
    }
    this.flushCanopy();
    this.cx=Infinity;
    progress?.(1)
  }
  step(x,z,sync=false,cam=null){
    this.eye=cam?.position;
    this.schedule(x,z,cam);
    const start=performance.now();
    let near=false;
    while(this.jobs.length&&(sync||performance.now()-start<4)){
      const job=this.jobs.shift();
      if(job.kind!=='g'&&job.d<99)near=true;
      this.build(job)
    }
    this.flushCanopy();
    const reorient=cam&&(!this.rotation||Math.abs(this.rotation.dot(cam.quaternion))<.99935||
      Math.abs(this.fov-cam.fov)>2.||this.aspect!==cam.aspect||Math.abs(this.cy-cam.position.y)>.6);
    if(sync||near||this.cx===undefined||dist(this.cx,this.cz,x,z)>1.43||reorient){
      updateCanopy(this.active,x,z,this.quality,cam);
      if(cam){
        if(!this.rotation)this.rotation=new T.Quaternion();
        this.rotation.copy(cam.quaternion);
        this.cy=cam.position.y;this.fov=cam.fov;this.aspect=cam.aspect
      }
      this.cx=x;this.cz=z
    }
    return near
  }
  clear(){
    for(const {node} of this.active.values())if(node)release(node);
    for(const {node} of this.forests.values())if(node)release(node);
    this.forests.clear();this.dirtyForests.clear();
    this.active.clear();this.jobs=[];this.lastX=Infinity
  }
}

