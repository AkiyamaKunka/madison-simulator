import * as T from 'three';
import {common,cutoutMaterial,getImage} from './light.js';
import {random} from './geo.js';
import profiles from './treeline.json' with {type:'json'};

// Height, fork height and lean of the live model. Pick the nearest baked
// profile, retaining the surveyed trunk position and crown width.
function growth(s){
  const r=random(s);r();
  const lean=r()-.5,h=.946+.123*r();r();r();
  return {lean,h,split:r()}
}
const examples=profiles.map(v=>growth(v.id*941+325));
function match(s,species){
  if(species===3)return 12+(s%4);
  const a=growth(s);
  let best=Infinity,index=species*4;
  for(let j=species*4;j<species*4+4;j++){
    const b=examples[j];
    const score=2.6*Math.abs(a.h-b.h)+Math.abs(a.split-b.split)+.547*Math.abs(a.lean-b.lean);
    if(score<best){best=score;index=j}
  }
  return index
}
export function treetop(batch,t,ground,traits){
  const [x,z,h]=t,{s,wide,species}=traits;
  const index=match(s,species),shape=profiles[index];
  const tint=random(s+510);
  const exposure=.913+.168*tint();
  const k=[exposure*(.951+.097*tint()),exposure*(.843+.317*tint()),exposure*(.893+.206*tint())];
  const w=wide*shape.w,y=ground-.64,top=ground+shape.h*h;
  const i=batch.tile.length,normal=[w,index,0];
  batch.v([x,y,z],normal,k,0,0,0);batch.v([x,y,z],normal,k,1,0,0);
  batch.v([x,top,z],normal,k,1,1,0);batch.v([x,top,z],normal,k,0,1,0);
  batch.idx.push(i,i+1,i+2,i,i+2,i+3);
  return w
}
const vert=`
attribute vec3 tint;
varying vec3 vP,vColor;
varying vec2 vUv;
varying float direction,kind;
void main(){
  vec2 front=normalize(cameraPosition.xz-position.xz);
  vec2 right=vec2(front.y,-front.x);
  vec3 p=position;p.xz+=right*(uv.x*2.-1.)*normal.x;
  vP=p;vColor=tint;vUv=uv;
  direction=atan(front.x,front.y)*.63661977+4.;
  kind=normal.y*4.;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const frag=common+`
uniform sampler2D crowns;
varying vec3 vP,vColor;
varying vec2 vUv;
varying float direction,kind;
vec4 sampleTree(float side){
  float id=floor(kind+.5)+mod(side,4.);
  vec2 cell=vec2(mod(id,8.),7.-floor(id/8.));
  return texture2D(crowns,(cell+clamp(vUv,.003,.997))*.125);
}
void main(){
  float az=floor(direction),t=fract(direction);
  vec4 a=sampleTree(az),b=sampleTree(az+1.);
  float blend=mix(step(.5,t),smoothstep(.21,.79,t),smoothstep(.21,.49,vUv.y));
  vec4 tree=mix(a,b,blend);
  float d=distance(cameraPosition,vP);
  float cut=mix(.343,.196,smoothstep(82.,335.,d));
  float alpha=maskEdge(tree.a,cut);
  if(alpha<.018)discard;
  vec3 color=tree.rgb/max(tree.a,.17);
  color*=vColor*(.89+.136*smoothstep(.04,.774,vUv.y));
  if(d<150.)color*=.78+.22*visibility(vP,vec3(0.,1.,0.));
  gl_FragColor=vec4(fogged(color,vP),alpha);
}`;
export async function loadCrowns(light){
  const t=new T.Texture(await getImage(light.afternoon?'treeline-late':'treeline',light.compact));
  t.premultiplyAlpha=true;t.needsUpdate=true;
  return cutoutMaterial({...light.u,crowns:{value:t}},vert,frag)
}

