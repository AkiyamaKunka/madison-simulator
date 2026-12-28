import * as T from 'three';
import {bbox,closest} from './geo.js';

// A two-dimensional index of nearby wall segments. Each texel stores a
// local plane and the sill/eaves heights. Intersect the reflected view ray
// with the actual plane, avoiding six-meter steps in reflected rooflines.
// RGBA8 occupies 432 KiB and is shared by all architecture blocks.
export function facadeGrid(world){
  const W=384,H=288,S=6,ox=-1728,oz=-432;
  const data=new Uint8Array(W*H*4),score=new Float32Array(W*H).fill(5.6);
  for(const b of world.buildings){
    const line=b[6][0],[l,t,r,f]=bbox(line);
    const x0=Math.max(0,Math.floor((l-5.6-ox)/S));
    const z0=Math.max(0,Math.floor((t-5.6-oz)/S));
    const x1=Math.min(W-1,Math.floor((r+5.6-ox)/S));
    const z1=Math.min(H-1,Math.floor((f+5.6-oz)/S));
    if(b[4]<3||x0>x1||z0>z1)continue;
    for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
      const X=ox+(i+.5)*S,Z=oz+(j+.5)*S;
      const hit=closest(line,X,Z,true),k=i+j*W;
      if(hit.dist>=score[k])continue;
      const normal=hit.angle+Math.PI*.5;
      const distance=(hit.x-X)*Math.cos(normal)+(hit.z-Z)*Math.sin(normal);
      score[k]=hit.dist;
      const warm=b[7]==='brick'||b[0]===37804098||b[0]===37723611;
      data[k*4]=(Math.round(normal*128/Math.PI)+256)%256;
      data[k*4+1]=Math.round(distance*20+128);
      data[k*4+2]=(Math.max(0,Math.min(127,Math.round(b[3]*2)))<<1)+(warm?1:0);
      data[k*4+3]=Math.max(1,Math.min(255,Math.round((b[3]+b[4])*2)))
    }
  }
  const texture=new T.DataTexture(data,W,H);
  texture.needsUpdate=true;
  return texture
}

// Narrow timber and metal glazing bars can be in the shade while the
// reflected sky stays bright. One cached cascade is enough at this scale.
export const sashShadow=`
float frameExposure(vec3 pos,vec3 n,float coverage,float ordinary){
  if(lowSun()<.01||shadeOn<.5||coverage<.052||dot(n,sun)<.015)return ordinary;
  return outsideShadow(pos+n*.166,n);
}`;

export const reflectedFacadeShader=sashShadow+`
uniform sampler2D wallGrid;
// Occupied buildings in the reflection are low-detail proxies. Sky and
// foliage remain continuous when the sight line clears the eaves.
vec3 facingWall(vec3 outdoor,vec3 ray,vec2 horizontal,float detail){
  float slope=ray.y/max(.1,length(ray.xz));
  for(int i=0;i<10;i++){
    if(i>=6&&detail<.42)break;
    float along=6.4+float(i)*6.9;
    vec2 pos=vP.xz+along*horizontal;
    ivec2 cell=ivec2(floor((pos+vec2(1728.,432.))/6.));
    if(cell.x<0||cell.y<0||cell.x>=384||cell.y>=288)break;
    vec4 data=floor(texelFetch(wallGrid,cell,0)*255.+.5);
    if(data.a<.5)continue;
    float turn=data.r*.0245436926;
    vec2 N=vec2(cos(turn),sin(turn));
    float forward=dot(N,horizontal);
    if(abs(forward)<.179)continue;
    vec2 plane=(vec2(cell)+.5)*6.-vec2(1728.,432.)+N*(data.g-128.)*.05;
    float dist=dot(N,plane-vP.xz)/forward;
    if(abs(dist-along)>6.1||dist<3.2)continue;
    float y=vP.y+slope*dist;
    float bottom=floor(data.b*.5)*.5,top=data.a*.5;
    if(y<bottom-.546||y>top+.151)continue;
    float u=dot(vP.xz+dist*horizontal,vec2(N.y,-N.x));
    vec2 uv=vec2(u*.342,(y-bottom)*.259);
    vec2 local=abs(fract(uv)-.5);
    vec2 window=1.-smoothstep(vec2(.155,.249),vec2(.204,.311),local);
    float sunward=dot(N*sign(-forward),sun.xz);
    float recess=hash12(floor(uv));
    vec3 stone=mix(vec3(.62,.515,.394),vec3(.457,.226,.153),mod(data.b,2.));
    stone*=.616+max(0.,sunward)*.39;
    if(lowSun()>.01)stone*=mix(vec3(.916,.927,.962),vec3(1.184,.982,.819),sat(sunward));
    stone*=.826+.096*cos(y*14.)+.058*cos(y*6.58);
    vec3 dark=mix(vec3(.099,.118,.125),vec3(.188,.243,.309),recess);
    vec3 face=mix(stone,dark,window.x*window.y);
    if(abs(top-y-.27)<.16)face*=1.186;
    return mix(outdoor,face,.86*smoothstep(.13,.39,abs(forward))*(1.-.0056*dist));
  }
  return outdoor;
}

// Project the room behind a sheet of glass in real-world meters. Lighting,
// ledges and sill shadows move with the eye across door jambs and mullions.
vec3 behindGlass(vec3 n,vec3 V,vec3 base,float seed){
  vec2 right=vec2(n.z,-n.x);
  float u=dot(vP.xz,right);
  float floorY=floor((vP.y-.131)/3.93)*3.93;
  bool unionArea=vP.x> -46.&&vP.x<69.&&vP.z>6.&&vP.z<100.;
  if(unionArea&&vP.y<9.54){
    floorY=vP.x< -5.?5.47:4.256;
    if(vP.z>93.&&vP.x>4.&&vP.x<22.)floorY=8.588;
    else if(vP.z>92.)floorY=5.211;
  }
  vec2 slopes=-vec2(dot(V.xz,right),V.y)/max(.138,abs(dot(V,n)));
  float y=vP.y-floorY;
  float ceilY=3.434;
  float t=clamp((slopes.y>0.?ceilY-y:-y)/(slopes.y+.000007),.089,8.423);
  vec2 p=vec2(u,y)+slopes*t;
  if(t<8.412&&slopes.y>.003){
    vec2 ceiling=vec2(p.x*.341,t*.427);
    vec2 d=abs(fract(ceiling)-.5);
    vec2 aa=clamp(fwidth(ceiling),.003,.07);
    vec2 light=1.-smoothstep(vec2(.167,.067)-aa,vec2(.211,.093)+aa,d);
    float strip=light.x*light.y;
    vec3 soffit=vec3(.217,.195,.155)*(.94+.032*sin(p.x*8.));
    return soffit+strip*vec3(.794,.635,.363)*(.58+.39*seed);
  }
  if(t<8.412&&slopes.y<-.003){
    float plank=.865+.146*hash12(vec2(floor(p.x*5.05),floor(t*.39)));
    return vec3(.166,.114,.071)*plank;
  }
  float counter=1.-smoothstep(.98,1.02,y+slopes.y*3.38);
  float grain=hash12(floor(vec2(p.x*.725,p.y*3.138)));
  float gap=1.-smoothstep(.9,.951,fract(p.x*.266));
  vec3 panel=vec3(.194,.139,.084)*gap*(.782+.227*grain);
  vec3 wood=vec3(.219,.144,.091)*(.829+.177*cos(p.x*4.823));
  vec3 room=mix(mix(base,panel,.548),wood,counter*.791);
  if(abs(y+slopes.y*3.38-.982)<.054)room*=1.344;
  return room;
}
`;

