import * as T from 'three';
import {makeShoot} from './shoot.js';
import {Batch,unit,cross,plus,vec} from './mesh.js';

// A leaf has an anchored petiole, left and right blades with separate
// normals and an asymmetric curl. Trees instance shared GPU buffers for
// three species, three orientations and two foliage densities.
const templates=new Map();
function branchGeometry(species,variant){
  const key=species*6+variant,paired=variant>=3;
  if(templates.has(key))return templates.get(key);
  const {leaves,wood,scale}=makeShoot(species,variant%3,paired);
  const b=new Batch();
  for(const {p,q,radius:r} of wood){
    const a=unit(cross(vec(p,q),[0,0,1]));
    const c=[.268,.178,.096],n=[.1,.53,.8];
    b.quad(plus(p,a,-r),plus(p,a,r),plus(q,a,r*.68),plus(q,a,-r*.68),c,0,1,1,0,0,n);
    if(r>.0024){
      const z=[0,0,1];
      b.quad(plus(p,z,-r),plus(p,z,r),plus(q,z,r*.68),plus(q,z,-r*.68),c,0,1,1,0,0,[.74,.58,-.31])
    }
  }
  for(const {p,blade,half,normal,tile,curl,color} of leaves){
    const side=unit(half),last=b.tile.length;
    const left=unit(plus(normal,side,curl*18)),right=unit(plus(normal,side,-curl*18));
    const corner=(o,m,k)=>plus(plus(o,half,m),normal,curl*k);
    const tip=plus(blade,normal,-.34*curl);
    b.v(corner(p,-1,.51),left,color,0,0,tile);
    b.v(p,normal,color,.5,0,tile);
    b.v(corner(p,1,.37),right,color,1,0,tile);
    b.v(corner(blade,-1,1.34),left,color,0,1,tile);
    b.v(tip,normal,color,.5,1,tile);
    b.v(corner(blade,1,.88),right,color,1,1,tile);
    b.idx.push(last,last+1,last+4,last,last+4,last+3,last+1,last+2,last+5,last+1,last+5,last+4)
  }
  if(paired){
    // Project the very same shoot used by bake-shoots.mjs back into a
    // real volume. Give its outer blades their own unique depth again.
    for(let i=0;i<b.tile.length;i++){
      b.tile[i]+=.25;b.pos[i*3]*=scale[0];b.pos[i*3+1]*=scale[1];
      b.pos[i*3+2]*=1.49
    }
  }
  const geom=b.geometry();templates.set(key,geom);
  return geom
}

// These bases remain tied to their live tree stand. The lower four metres
// of a mature canopy get the most detail. No extra instances survive a
// teleport or a chunk unload.
export function addTip(tips,p,axis,w,tilt,shade,variant){
  const u=unit(axis),ref=Math.abs(u[1])>.96?[1,0,0]:[0,1,0];
  const side=unit(cross(u,ref)),v=cross(u,side);
  const r=plus(side.map(d=>d*Math.cos(tilt)),v,Math.sin(tilt));
  const f=cross(r,u);
  const m=new T.Matrix4().set(
    r[0]*w,axis[0],f[0]*w,p[0],
    r[1]*w,axis[1],f[1]*w,p[1],
    r[2]*w,axis[2],f[2]*w,p[2],
    0,0,0,1);
  tips.push({m,shade,variant,rank:p[1]})
}
const tint=new T.Color(),ball=new T.Sphere(),frustum=new T.Frustum(),pv=new T.Matrix4();
const eye=new T.Vector3();
function inside(t,limit2,mirror,view){
  if(t.root)ball.center.fromArray(t.root);
  else ball.center.setFromMatrixPosition(t.m);
  if(eye.distanceToSquared(ball.center)>limit2)return false;
  if(!view)return true;
  // Include the length of the shoot plus camera translation and rotation
  // between updates. The shader still handles the precise distance fade.
  ball.radius=5.65;
  if(frustum.intersectsSphere(ball))return true;
  if(!mirror)return false;
  ball.center.y*=-1;
  return frustum.intersectsSphere(ball)
}
// Reuse the tree's actual branch basis instead of storing a second
// transform for every twig on the map. Only visible twigs need a matrix.
const right=new T.Vector3(),forward=new T.Vector3(),along=new T.Vector3();
const pivot=new T.Vector3(),aux=new T.Vector3(),matrix=new T.Matrix4();
function basis(group,t){
  if(!t.root)return t.m;
  const points=group.userData.folds,i=t.offset;
  pivot.fromBufferAttribute(points,i+1);
  along.fromBufferAttribute(points,i+2).sub(pivot);
  right.fromBufferAttribute(points,i+5).sub(aux.fromBufferAttribute(points,i));
  forward.crossVectors(right,along).setLength(right.length());
  return matrix.makeBasis(right,along,forward).setPosition(pivot)
}
export function registerTree(group,tree,species,tips,light){
  if(!tips.length)return;
  const {detail=[]}=group.userData;
  const variants=Array.from({length:tips.some(t=>t.root)?6:3},()=>[]);
  for(const t of tips)variants[t.variant].push(t);
  const active=[];
  function apply(range,mirror,view,pairedRange){
    if(range===0){
      for(const m of active)if(m){group.remove(m);m.dispose()}
      active.length=0;return
    }
    for(let v=0;v<variants.length;v++){
      const sources=variants[v],limit=v<3?range:pairedRange;
      let m=active[v],n=0,dirty=false;
      for(let i=0;i<sources.length;i++){
        const t=sources[i];
        if(!inside(t,limit*limit,mirror,view))continue;
        if(!m){
          m=active[v]=new T.InstancedMesh(branchGeometry(species,v),light.plants,sources.length);
          m.userData.shared=true;m.userData.dispose=()=>m.dispose();
          m.userData.ids=[];m.name=v<3?'Leaves':'Outer leaves';
          m.instanceMatrix.setUsage(T.DynamicDrawUsage);
          group.add(m)
        }
        if(m.userData.ids[n]!==i){
          m.setMatrixAt(n,basis(group,t));
          m.setColorAt(n,tint.fromArray(t.shade));
          m.userData.ids[n]=i;
          dirty=true
        }
        n++
      }
      if(m){
        m.visible=n>0;
        if(dirty||n!==m.count){
          m.count=n;
          m.instanceMatrix.needsUpdate=true;
          m.instanceColor.needsUpdate=true;
          if(n)m.computeBoundingSphere()
        }
      }
    }
  }
  let extent=0;
  for(const t of tips){
    const x=t.root?t.root[0]:t.m.elements[12],z=t.root?t.root[2]:t.m.elements[14];
    extent=Math.max(extent,Math.hypot(x-tree[0],z-tree[1]))
  }
  detail.push({x:tree[0],z:tree[1],extent,apply});
  group.userData.detail=detail
}
export function updateCanopy(stands,x,z,q,cam){
  const range=11+3.6*q+2+1.95;
  if(cam){
    eye.copy(cam.position);
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  }else eye.set(x,2,z);
  const reflect=!!cam&&q>0&&eye.y<15&&z<135;
  for(const {node,lod} of stands.values()){
    if(lod!==0||!node?.userData.detail)continue;
    for(const tree of node.userData.detail){
      const nearby=Math.hypot(x-tree.x,z-tree.z)<range+tree.extent;
      tree.apply(nearby?range:0,reflect,cam,2+2.66*q+4.13)
    }
  }
}
