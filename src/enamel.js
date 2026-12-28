import {writeBlocker} from './penumbra.js';
import * as T from 'three';
import {Batch} from './mesh.js';
import {common,objVert,material,relief} from './light.js';
import {physicallyBased} from './surface.js';

// Lance-shaped holes narrow at both ends. A signed distance field keeps
// them in the shadow pass, without adding thousands of triangles per set.
const perforation=`
float sunburst(float id,vec2 uv){
  vec2 q=uv-.5;
  float radius=length(q);
  if(id>31.5){
    vec2 net=abs(fract(vec2(q.x+q.y,q.x-q.y)*34.)-.5);
    float mesh=max(net.x,net.y)-.357;
    float footprint=max(length(dFdx(uv)),length(dFdy(uv)));
    mesh+=smoothstep(.0032,.0088,footprint)*.373;
    if(radius>.454)mesh=1.;
    return min(mesh,.5-radius);
  }
  float count=id>30.5?16.:22.;
  float rays=atan(q.y,q.x+.000001)*.15915494*count;
  float d=abs(fract(rays+.5)-.5)*6.28318531/count*radius;
  float lo=id>30.5?.164:.151,hi=id>30.5?.427:.463;
  float t=sat((radius-lo)/(hi-lo));
  float cut=(.016+.009*t)*pow(max(0.,4.*t*(1.-t)),.708);
  float mask=max(d-cut,max(lo-radius,radius-hi));
  return min(min(.499-radius,radius-.006),mask);
}`;

// Reflect the real sky, with a broad specular lobe for baked enamel and a
// restrained edge reflection on the rolled lips of the seats and tables.
export function furniture(light){
  const paint=material(light.u,objVert,common+perforation+relief+physicallyBased+`
    varying vec3 vP,vN,vColor;
    varying vec2 vUv;
    varying float vTile;
    void main(){
      vec3 V=normalize(cameraPosition-vP);
      vec3 N=normalize(vN);
      N*=dot(V,N)<0.?-1.:1.;
      vec3 color=vColor;
      float d=length(cameraPosition-vP);
      float chamfer=0.;
      if(vTile>47.5){
        vec4 leaf=tex(floor(vTile+.5),vUv);
        if(leaf.a<.42)discard;
        vec3 vein=surfaceNormal(vP,N,leaf.g,.0017);
        gl_FragColor=vec4(fogged(daylight(leaf.rgb*color,vein,vP,visibility(vP,N),.73,.962,.344),vP),1.);
        return;
      }else if(vTile>29.5){
        float rim=sunburst(vTile,vUv);
        if(rim<0.)discard;
        float edge=1.-smoothstep(.001,.007,rim);
        chamfer=edge;
        color*=1.-.198*edge;
        color+=vec3(.058,.043,.014)*edge;
      }
      float sh=visibility(vP,N);
      float lf=1.-smoothstep(6.,14.,d);
      vec2 mark=vP.xz*3.56+vP.y*vec2(.357,2.88);
      float dust=tex(37.,mark).r;
      vec3 micro=surfaceNormal(vP,N,.14*dust-chamfer,.00107*lf);
      N=normalize(N+clamp(micro-N,vec3(-.273),vec3(.273)));
      vec3 r=reflect(-V,N);
      float gloss=sat(dot(sun,r));
      vec3 result=daylight(color,N,vP,sh,.367+.146*dust,.965,.743);
      float fres=pow(1.-sat(dot(N,V)),4.);
      float patina=tex(31.,mark*.293).b-.5;
      result*=.974+.106*patina;
      if(d<15.){
        result*=.951+.079*dust;
        float fleck=tex(37.,mark*3.27).r;
        result=mix(result,vec3(.294,.211,.127),smoothstep(.231,.364,.5-dust+.114*(.5-fleck))*lf);
        vec3 sky=mix(vec3(.315,.244,.154),skybox(r),smoothstep(-.08,.33,r.y));
        result+=sky*(.025+.149*fres)*(.72+sh*.28)*lf;
      }
      result+=vec3(1.,.939,.841)*sh*(.224*pow(gloss,112.)+.036*pow(gloss,13.));
      result+=vec3(.069,.051,.034)*(.42+.58*N.y)*color;
      result/=1.+max(vec3(0.),result-.874)*.72;
      gl_FragColor=vec4(fogged(result,vP),1.);
    }`);
  const depth=material(light.u,objVert,common+perforation+writeBlocker+`
    varying vec2 vUv;varying float vTile;
    void main(){
      if(vTile>47.5&&tex(floor(vTile+.5),vUv).a<.45)discard;
      if(vTile>29.5&&vTile<32.5&&sunburst(vTile,vUv)<0.)discard;
      gl_FragColor=blockerDepth(0.);
    }`);
  return {paint,depth}
}

// Ambient contacts on the level landings keep thin legs grounded in shade.
export function contacts(sets){
  const m=new Batch();
  function patch(x,y,z,r,opacity){
    const Y=y+.004;
    m.quad([x-r,Y,z+r],[x+r,Y,z+r],[x+r,Y,z-r],[x-r,Y,z-r],0xffffff,opacity)
  }
  for(const {x,y,z,seats} of sets){
    patch(x,y,z,.821,.378);
    for(const [u,v,a] of seats){
      patch(u,y,v,.433,.342);
      const s=Math.sin(a),c=Math.cos(a);
      for(let i of [-1,1])for(let j of [-1,1]){
        patch(u+.182*i*c-.176*j*s,y,v+.182*i*s+.176*j*c,.099,.58);
      }
    }
  }
  const contact=material({},objVert,`
  varying float vTile;
  varying vec2 vUv;
  void main(){
    vec2 p=vUv*2.-1.;
    float a=max(0.,1.-dot(p,p));
    gl_FragColor=vec4(.077,.042,.017,a*a*vTile);
  }`,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-1,polygonOffsetFactor:-1});
  const shadows=m.mesh(contact,false);
  shadows.name='Terrace table and foot contacts';
  return shadows
}
