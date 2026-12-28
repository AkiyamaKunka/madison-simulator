import {writeBlocker} from './penumbra.js';
import * as T from 'three';
import {treetop,loadCrowns} from './treeline.js';
import {registerTree} from './near-canopy.js';
import {hardwood} from './botany.js';
import { Batch,rgb,shade,unit,vec,plus,cross } from './mesh.js';
import { common,material,cutoutMaterial,relief,getImage } from './light.js';
import { PI,TAU,clamp,mix,random } from './geo.js';

const colors=[0xffbd25,0xf69413,0xffcc2d,0xe35517,0xdc4018,0xff9b15,0xd2ba24,0xe86d10,0xf88115,0xaa3216,0x90a137,0x859e36,0xaeb838,0x759138,0xfac030,0xdc6e16,0xf5a923,0xc3401e];
const gold=[0xffc623,0xff9512,0xe64513,0xeb7611,0xffbd19,0xe2471d,0xeaa31d];
export function identity(t){
  const [x,z,h,pine]=t,s=t.id*941+325,r=random(s);
  let palette=colors;
  if(x>-320&&x<-65&&z>143&&z<256)palette=gold;
  let co=pine?0x4d703a:palette[Math.floor(r()*palette.length)];
  if(x>-12&&x<71&&z>8&&z<67)co=[0xff9e19,0xffbf1c,0xdc4317,0xef6a10,0xfeae11][Math.abs(Math.round(x))%5];
  let wide=(pine?.19:.336+r()*.105)*h,type=pine?3:Math.floor(r()*3);
  if(type===1)wide*=.796;
  if(x>28&&x<56&&z>=10&&z<64)wide*=.876;
  const [a,b,c]=rgb(co);
  const species=pine?3:a<.723&&b>.49?2:b<.426?1:0;
  return {co,wide,type,s,species};
}
const vert=`
attribute vec3 tint;
attribute float tile;
varying vec3 vP,vN,vColor;
varying vec2 vUv;
varying float vTile,lens;
uniform float time;
uniform float highQuality;
void main(){
  vec3 pos=position;
  lens=clamp(projectionMatrix[1][1]*.625,1.,8.);
  vTile=tile;vUv=uv;vN=normal;vColor=tint;
  #ifdef USE_INSTANCING
    vec3 origin=instanceMatrix[3].xyz;
    bool paired=tile-floor(tile+.5)>.125;
    float r=paired?2.+2.66*highQuality:11.+3.6*highQuality;
    float distanceFade=paired?1.-smoothstep(r+.57,r+2.18,distance(origin,cameraPosition)):
      1.-smoothstep(r-2.,r+2.,distance(origin,cameraPosition));
    if(distanceFade<.012){gl_Position=vec4(2.,2.,2.,1.);return;}
    pos=(instanceMatrix*vec4(position*distanceFade,1.)).xyz;
    vN=normalize(mat3(instanceMatrix)*normal);
    vColor*=instanceColor;
    float flutter=sin(pos.x*6.873+time*3.84+pos.z*2.65)*.014;
    pos+=flutter*uv.y*vN;
    vN=normalize(vN+vec3(0.,flutter*11.,-.047)*uv.y);
  #endif
  if(tile<29.5||tile>31.5){
    float phase=pos.x*.77+time*1.51+pos.z*.51;
    float sway=sin(phase)+.62*cos(pos.z*1.41+time*1.89);
    #ifdef USE_INSTANCING
      float wind=clamp(position.y*1.47,0.,1.);
    #else
      float wind=uv.y;
    #endif
    pos+=vec3(.042*sway,.016*sin(phase*1.59),.029*sway)*wind;
  }
  vP=pos;gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
}`;
const frag=common+relief+`
uniform sampler2D trees;
varying vec3 vP,vN,vColor;
varying vec2 vUv;
varying float vTile,lens;
void main(){
  bool distant=vTile>29.5&&vTile<31.5;
  vec4 sampleCol;
  if(distant){
    float index=floor(vUv.x*4.);
    vec2 sub=vec2(fract(vUv.x*4.),vUv.y);
    vec2 uv=vec2(mod(index,2.),1.-floor(index*.5))*.5+sub*.5;
    sampleCol=texture2D(trees,uv);
    sampleCol.a*=1.-smoothstep(.942,1.,max(abs(sub.x-.5),abs(sub.y-.5))*2.);
  }else if(vTile<.5)sampleCol=vec4(1.);
  else sampleCol=tex(vTile,vUv);
  float d=length(vP-cameraPosition);
  bool tree=vTile>47.5;
  float apparent=d/lens;
  float cut=distant?.33:(tree?.446-.212*smoothstep(5.,56.,apparent):.42);
  // A flat projection viewed along its edge would look like a streak.
  // Retire it while nearby individual blades take over that silhouette.
  if(vTile>60.5&&vTile<70.&&apparent<51.){
    vec3 surface=normalize(cross(dFdx(vP),dFdy(vP)));
    float facing=abs(dot(surface,normalize(cameraPosition-vP)));
    float fade=1.-smoothstep(8.+lens*1.84,29.+lens*2.72,apparent);
    sampleCol*=mix(1.,smoothstep(.092,.417,facing),fade);
    // Exactly the same source shoot is instanced in 3D at arm's reach.
    // Leave a short overlap so the change is gradual while cycling.
    if(vTile-floor(vTile+.5)>.125){
      float radius=2.+2.66*highQuality;
      sampleCol*=smoothstep(radius-1.59,radius+.32,d);
    }
    cut+=fade*.054;
  }
  float alpha=maskEdge(sampleCol.a,cut);
  if(alpha<.018)discard;
  vec3 leaf=vColor*sampleCol.rgb;
  if(distant){
    leaf*=mix(vec3(.68,.75,.81),vec3(1.125,1.134,.998),vUv.y);
    if(vUv.y<.29&&sampleCol.r<.5)leaf=mix(leaf,sampleCol.rgb,.73);
  }else{
    leaf/=max(.104,sampleCol.a);
    vec3 n=normalize(vN);
    vec3 view=normalize(cameraPosition-vP);
    #ifdef USE_INSTANCING
      // Minute slope changes follow the specimen's vascular texture.
      if(vTile>47.5&&vTile<60.5){
        float ridge=exp(-abs(vUv.x-.5)*61.)*.377;
        float height=dot(leaf,vec3(.437,.492,.071))+ridge;
        n=surfaceNormal(vP,n,height,.00118*(1.-smoothstep(1.2,5.1,d)));
      }
    #endif
    float direct=dot(n,sun);
    float forward=max(0.,dot(-view,sun));
    float sh=visibility(vP,n);
    if(vTile<.5)leaf=litAt(leaf,n,sh,vP);
    else {
      float front=direct;
      float scatter=forward*forward;
      float fill=.879+.153*n.y;
      #ifdef USE_INSTANCING
        // Translucency through the underside is distinct from reflecting
        // the sky or the sun off the waxy top surface.
        front=dot(faceforward(n,-view,n),sun);
        fill=.9+.16*abs(n.y);
        scatter+=max(0.,-front)*.624;
      #endif
      vec3 ambient=vec3(.541,.603,.713)*fill*sqrt(indirectLight(vP,n));
      vec3 sunlit=vec3(.769,.673,.493)*(.595+.405*front)*(.162+.838*sh);
      vec3 diffusion=vec3(.392,.306,.146)*scatter*mix(.29,1.,sh);
      float late=lowSun();
      // Thin autumn blades pass considerably more red light than blue.
      // The same sun direction drives the cast shadows and this backlight.
      ambient*=mix(vec3(1.),vec3(.838,.857,.877),late);
      sunlit*=mix(vec3(1.),vec3(1.143,.913,.669),late);
      diffusion*=mix(vec3(1.),vec3(1.43,1.133,.652),late);
      float sheen=max(0.,dot(normalize(view+sun),faceforward(n,-view,n)));
      float reflection=pow(sheen,22.)*.122*sh;
      float silver=.042*pow(1.-abs(dot(view,n)),3.)*sh;
      if(tree)leaf=mix(vec3(dot(leaf,vec3(.306,.583,.111))),leaf,.911);
      leaf*=ambient+sunlit+diffusion;
      leaf+=vec3(.922,.881,.787)*(reflection+silver);
      leaf+=vec3(.126,.079,.031)*scatter*sh;
      if(tree)leaf*=1.-.121*smoothstep(30.,111.,d)*smoothstep(.35,.721,dot(leaf,vec3(.25,.67,.08)));
      if((vTile>39.&&vTile<44.)||vTile>73.5)leaf*=.63+.37*smoothstep(0.,.76,vUv.y);
      leaf=leaf/(1.+.75*max(vec3(0.),leaf-.788));
    }
  }
  gl_FragColor=vec4(fogged(leaf,vP),alpha);
}`;
const depthFrag=writeBlocker+`
precision highp sampler2DArray;
uniform sampler2DArray palette;
varying vec2 vUv;
varying float vTile;
void main(){
  if(texture(palette,vec3(vUv,vTile)).a<(vTile>60.?.31:.48))discard;
  float moving=vTile>=61.||vTile>31.5&&vTile<36.?1.:0.;
  gl_FragColor=blockerDepth(moving);
}`;
export async function initPlants(light,withTrees=true){
  const [image,far]=await Promise.all([getImage('woods',light.compact),withTrees?loadCrowns(light):null]);
  const trees=new T.Texture(image);
  light.crowns=far;
  trees.needsUpdate=true;
  const u={...light.u,trees:{value:trees}};
  light.plants=cutoutMaterial(u,vert,frag);
  light.plantDepth=material(u,vert,depthFrag)
}
// Each spray is placed on an independently oriented plane attached to
// a branch. Canopy normals vary continuously across the tree volume.
export function spray(batch,center,N,w,h,color,tex,a=0,normal=N){
  const R=unit(cross(N,Math.abs(N[1])>.94?[0,0,1]:[0,1,0])),D=unit(cross(R,N));
  const c=Math.cos(a),s=Math.sin(a),u=plus(R.map(x=>x*c),D,s).map(x=>x*w*.5),v=plus(D.map(x=>x*c),R,-s).map(x=>x*h*.5);
  const lo=plus(center,u,-1),hi=plus(center,u);
  batch.quad(plus(lo,v,-1),plus(hi,v,-1),plus(hi,v),plus(lo,v),color,tex,1,1,0,0,normal)
}
function fullTree(t,ground,lod,trunk,crown){
  const [x,z,h,pine]=t,{co,wide,type,s,species}=identity(t),r=random(s),bark=0xc8c3bd;
  const near=lod===0;
  const tint=random(47819+s),leafType=32+species;
  const color=species===3?[.85,.953,.874]:species===2?[.9+tint()*.22,.96+tint()*.14,.809+tint()*.23]:
    species===1?[1.04+tint()*.16,.8+tint()*.47,.73+tint()*.23]:
    [.973+tint()*.193,.71+tint()*.47,.79+tint()*.28];
  const radius=h*(pine?.011:.0169+.006*r()),lean=h*(r()-.5)*.073;
  const trunkHeight=h*(pine?.89:.60);
  const root=[x,ground-.58,z],fork=[x+lean,ground+trunkHeight,z-.2*lean];
  const first=[x+.28*lean,ground+.72,z+.16*lean];
  const base=[x+.53*lean,ground+trunkHeight*.45,z-.28*lean];
  if(near){
    trunk.tube(root,first,radius*1.53,radius,bark,10,11,.88);
    trunk.tube(first,base,radius,radius*.84,bark,10,11,(base[1]-first[1])/1.67);
    trunk.tube(base,fork,radius*.88,radius*.42,bark,9,11,(fork[1]-base[1])/1.67);
    for(let i=0;i<5;i++){
      let a=i*TAU/5;
      trunk.tube([x,ground+.64,z],[x+Math.cos(a)*radius*2.7,ground-.095,z+Math.sin(a)*radius*2.7],radius*.68,.028,bark,6,11)
    }
  }else trunk.tube(root,fork,radius*1.13,radius*.43,bark,6,11,trunkHeight*.47);
  const n=near?(pine?31:20):(pine?18:14);
  for(let i=0;i<n;i++){
    const angle=i*2.399+x*z*.01+(r()-.5)*.78;
    let f=(i+.32)/n;
    let dh=pine?.19+.774*f:.433+f*.488+(r()-.5)*.143;
    if(h<7)dh=Math.max(.52,dh);
    let width=(pine?1.-f*.92:Math.sqrt(1.-Math.pow(1.41*f-.43,2)))*wide*(.57+.35*r());
    let ax=Math.cos(angle),az=Math.sin(angle);
    const end=[x+lean+width*ax,ground+dh*h,z+width*az];
    const start=plus(base,vec(base,fork),pine?f:Math.pow(f,1.82)*.93);
    const mid=[mix(start[0],end[0],.51)+(r()-.5)*.94,mix(start[1],end[1],.53),mix(start[2],end[2],.51)+(r()-.5)*.82];
    if(near){
      const w=radius*(.35+r()*.15)*(pine?.38:1);
      trunk.tube(start,mid,w,w*.62,bark,6,11,1.6);
      trunk.tube(mid,end,w*.62,.018,bark,5,11,2.2)
    }else if(i<9&&!pine)trunk.tube(start,end,radius*.41,.031,bark,4,11,2.);
    const count=near?(pine?4:9):(pine?2:5);
    for(let j=0;j<count;j++){
      const a=j*2.399+angle;
      const ext=wide*(pine?.29:.43)*(j===0?0:Math.sqrt(r()));
      const P=[end[0]+Math.cos(a)*ext,end[1]+(r()-.425)*h*(pine?.12:.16),end[2]+Math.sin(a)*ext];
      const N=unit([P[0]-x,(P[1]-ground-h*.63)*1.26,P[2]-z]);
      const side=unit([N[0]+(r()-.5)*3.7,N[1]+(r()-.5)*3.4,N[2]+(r()-.5)*3.7]);
      const w=wide*(near?(.355+r()*.283):(.656+r()*.319))*(pine?1.129:1.);
      if(near&&j%3===2){
        const stem=plus(mid,vec(mid,end),r()*.82);
        trunk.tube(stem,P,radius*.103,.006,bark,4,11,1)
      }
      const exposure=clamp(.919+N[1]*.122+(r()-.4)*.28,.62,1.21);
      const k=color.map((v,j)=>v*exposure*(j===1?.91+r()*.19:1));
      const tex=species===1&&tint()<.108?32:species===0&&tint()<.137?33:leafType;
      spray(crown,P,side,w,w*(pine?.74:.94),k,tex,pine?(r()-.5)*.88+PI:(r()-.5)*2.69,N)
    }
  }
  if(!pine){
    // Interior branches soften holes when looking up from beneath.
    for(let j=0;j<5;j++){
      let a=j*PI/5;
      spray(crown,[x+lean,ground+.631*h,z],[Math.cos(a),.1,Math.sin(a)],1.27*wide,.495*h,shade(co,.82),25,j*.67-1.345)
    }
  }
}
export function stand(trees,world,light,lod){
  const g=new T.Group(),crown=new Batch(),trunk=new Batch();
  let maxWidth=0;
  for(const t of trees){
    const [x,z,h]=t,ground=world.altitude(x,z);
    if(lod<2){
      if(t[3])fullTree(t,ground,lod,trunk,crown);
      else {
        const tips=[],traits=identity(t);
        hardwood(t,ground,lod,trunk,crown,traits,tips,world,light.u?.highQuality?.value>.5);
        if(lod===0)registerTree(g,t,traits.species,tips,light)
      }
      continue
    }
    maxWidth=Math.max(maxWidth,treetop(crown,t,ground,identity(t)))
  }
  if(crown.idx.length){
    const obj=crown.mesh(lod<2?light.plants:light.crowns,lod<2);
    if(lod===0)g.userData.folds=obj.geometry.getAttribute('position');
    if(lod<2)obj.userData.depth=light.plantDepth;
    else obj.geometry.boundingSphere.radius+=maxWidth;
    g.add(obj)
  }
  if(trunk.idx.length)g.add(trunk.mesh(light.solid));
  return g
}

// Near-canopy emitters. Stable, world-space phase avoids sliding when we
// turn around and avoids leaves raining from the sky above the water.
const driftVert=`
attribute vec3 tint;
attribute float tile;
varying vec2 vUv;
varying vec3 vColor,vPos,vFace;
varying float vId;
uniform float time;
void main(){
  float phase=position.z*1.41+position.x*2.45;
  float t=time*(.73+normal.z*.25);
  float f=fract(phase*.19+t/normal.x);
  vec3 p=position;
  p.x+=sin(t*2.1+phase)*.572+f*normal.x*.28;
  p.z+=cos(t*1.57+phase)*.36+f*normal.x*.125;
  p.y+=normal.x*(1.-f)+sin(t*3.+phase)*.12;
  float a=phase+t*2.73,b=sin(t*3.8+phase)*1.318+.46;
  float d=distance(cameraPosition,p);
  float size=normal.y*smoothstep(.67,1.48,d)*(1.-smoothstep(16.,24.,d))*
    smoothstep(0.,.077,f)*(1.-smoothstep(.922,1.,f));
  vec3 u=vec3(cos(a),0.,sin(a)),v=vec3(-sin(a)*sin(b),cos(b),cos(a)*sin(b));
  vec2 st=uv-.5;
  vec3 w=cross(u,v);
  float bend=.312+.128*sin(phase+5.41*t);
  float twist=.347*cos(phase-2.653*t);
  float curl=st.x*st.x*bend-st.y*st.y*.184+st.x*st.y*twist;
  p+=size*(u*st.x+v*st.y+w*curl);
  vFace=normalize(w-u*(2.*bend*st.x+twist*st.y)-v*(twist*st.x-.368*st.y));
  vColor=tint;vUv=uv;vId=tile;vPos=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
export class Drift{
  constructor(scene,world,light){
    this.scene=scene;this.w=world;
    this.mat=material(light.u,driftVert,common+`
      varying vec2 vUv;
      varying vec3 vColor,vPos,vFace;
      varying float vId;
      void main(){
        vec4 l=tex(vId,vUv);
        if(l.a<.396)discard;
        vec3 view=normalize(cameraPosition-vPos),n=normalize(vFace);
        n=faceforward(n,-view,n);
        float nl=dot(n,sun),back=pow(max(0.,-dot(view,sun)),3.);
        float sh=visibility(vPos,vec3(0.,1.,0.));
        vec3 c=l.rgb*vColor/l.a;
        vec3 sky=vec3(.559,.611,.686)*(.889+.15*abs(n.y));
        vec3 forward=vec3(.867,.715,.528)*(.35+.65*abs(nl));
        forward+=vec3(.385,.279,.141)*back*max(0.,-nl);
        float late=lowSun();
        vec3 litColor=c*(sky*(1.-.117*late)+forward*sh*mix(vec3(1.),vec3(1.102,.921,.656),late));
        litColor+=pow(max(0.,dot(normalize(view+sun),n)),26.)*sh*vec3(.173,.152,.129);
        gl_FragColor=vec4(fogged(litColor,vPos),1.);
      }`);
    this.x=Infinity;this.z=Infinity
  }
  update(x,z,still){
    if(this.node)this.node.visible=!still;
    if(still||Math.hypot(this.x-x,this.z-z)<8)return;
    this.x=x;this.z=z;
    const b=new Batch();
    for(const tree of this.w.treesGrid.near(x,z,45)){
      const [u,v,h,pine]=tree;
      if(pine||Math.hypot(u-x,v-z)>39+h*.35)continue;
      const {species,wide,s}=identity(tree),r=random(s+332);
      const candidates=species===2?[50,58,59,60]:species===1?[49,53,54,56,57]:[48,51,52,52,53,55,60];
      const n=Math.max(2,Math.min(7,Math.round(h*.31)));
      for(let j=0;j<n;j++){
        const a=r()*TAU,d=(.31+.67*r())*wide;
        const X=u+Math.cos(a)*d,Z=v+Math.sin(a)*d;
        const height=(.48+.282*r())*h;
        const y=this.w.floor(X+height*.28,Z+height*.125);
        const p=[X,y+.048,Z];
        const tint=[1.066,.853+r()*.244,.95];
        const id=candidates[Math.floor(r()*candidates.length)];
        const info=[height,.096+.091*r(),r()];
        for(let a=0;a<=2;a++)for(let k=0;k<=2;k++){
          const index=b.tile.length;
          b.v(p,info,tint,a*.5,k*.5,id);
          if(k&&a)b.idx.push(index-4,index-1,index,index-4,index,index-3)
        }
      }
    }
    if(this.node){
      this.node.removeFromParent();this.node.geometry.dispose();this.node=null;
    }
    if(!b.idx.length)return;
    const node=this.node=b.mesh(this.mat,false);
    node.frustumCulled=false;this.scene.add(node)
  }
}
