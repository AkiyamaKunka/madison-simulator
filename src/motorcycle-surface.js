// Finish of the motorcycle outside: enamel, plastic, metal, rubber, lamps and
// the clear parts. One shader for all of them, like the cars on the street.
import {common,material} from './light.js';

// A cheap world for glossy parts: road, tree line and the game's own sky.
export const surroundings=`
vec3 around(vec3 r,float sh){
  float a=atan(r.z,r.x)*.63662;
  vec3 leaves=textureLod(palette,vec3(vec2(a,r.y)*.88+.0189*vP.xz,31.),2.4).rgb;
  float line=.16+(leaves.g-.51)*.58+.083*sin(14.*a);
  vec3 soil=mix(vec3(.126,.115,.105),vec3(.536,.538,.507),.376+leaves.r*.316);
  vec3 trees=vec3(.117,.121,.115)+vec3(.179,.131,.05)*leaves.b;
  vec3 land=mix(soil,trees,smoothstep(-.274,-.015,r.y))*(.44+.53*sh);
  return mix(land,skybox(r)*(.676+.27*sh),smoothstep(-.086,.072,r.y-line));
}
vec3 sunColor(){return mix(vec3(1.,.932,.82),vec3(1.077,.827,.587),lowSun());}`;

// Helpers for the paint of every motorcycle, see motorcycle-sport-paint.js.
export const decor=`
// 1 between a and b. e is how much v changes across one pixel. It is taken from the derivatives
// of the place, so that the costly parts can stay behind a branch.
float within(float v,float e,float a,float b){
  e=max(e,.0003);
  return smoothstep(a-e,a+e,v)*(1.-smoothstep(b-e,b+e,v));
}
float within(float v,float a,float b){return within(v,fwidth(v),a,b);}
// Distance to a rectangle, negative inside.
float box(vec2 p,vec2 a,vec2 b){vec2 d=abs(p-(a+b)*.5)-(b-a)*.5;return max(d.x,d.y);}
float change(vec2 g,vec2 dx,vec2 dy){return abs(dot(g,dx))+abs(dot(g,dy));}
// A dark gap between two panels.
float gap(vec2 p,vec2 dx,vec2 dy,vec2 a,vec2 b){
  vec2 q=p-a,e=b-a,r=q-e*clamp(dot(q,e)/dot(e,e),0.,1.);
  float d=length(r),w=max(change(r/max(d,1e-5),dx,dy),.0004);
  return (1.-smoothstep(.0008,.0008+w,d))*min(1.,.0020/w);
}
float gap(vec2 p,vec2 a,vec2 b){return gap(p,dFdx(p),dFdy(p),a,b);}`;

// Chrome. Its tint is what the metal gives back, and the brightest channel
// picks the finish: .90 and more is polished, .80 and less is brushed. Brushed
// metal is scratched along u: round the axis on turned parts, lengthwise on
// others. The mirrored world hangs on the direction only, never on the place in
// the world, so nothing crawls over the metal while the machine rolls. Where
// the surface bends a lot within one pixel, the picture in it gets softer.
export const mirrorFinish=`
// Sky for a given softness (0 sharp, 1 only the light of that height).
vec3 chromeSky(vec3 r,float soft){
  float v=atan(max(0.,r.y)*mix(1.469,.7159,lowSun()),max(1e-5,length(r.xz)))*.63661977;
  float side=.5+.5*dot(normalize(r.xz+1e-5),normalize(sun.xz));
  vec3 even=textureLod(skyDome,vec2(.5,min(v,.86)),6.).rgb*(.90+.16*side);
  even=mix(even,mix(vec3(.83,.88,.93),vec3(.99,.84,.69),lowSun()),1.-smoothstep(0.,.20,v));
  // Hardly any blue of the sky is left: real chrome looks silver, not painted.
  vec3 c=soft>.6?even:mix(skybox(r),even,.25+.75*smoothstep(.06,.5,soft));
  return mix(c,vec3(dot(c,vec3(.30,.55,.15)))*1.07,mix(.95,.70,lowSun()));
}
// Sky, a dark line of trees, sunlit road, and the machine's own shadow under it.
vec3 chromeWorld(vec3 r,float soft,float high,float sh){
  float a=atan(r.z,r.x),e=.018+soft*.55;
  float top=.060+.024*sin(3.*a+.8)+.015*sin(7.*a+2.)+.008*sin(17.*a)*(1.-smoothstep(.03,.2,soft));
  float down=max(-r.y,.02),far=max(high,.05)*length(r.xz)/down;
  vec3 road=mix(vec3(.595,.592,.586),vec3(.55,.51,.47),lowSun())*(.62+.38*sh);
  // Bright toward the horizon, darker straight down: this makes a bend look round.
  road*=mix(1.18,.74,smoothstep(.02,.85,down));
  // Close to the wheels the road lies in shade.
  road*=mix(.34,1.,smoothstep(.10,.80+soft,far));
  vec3 trees=mix(vec3(.196,.200,.192),vec3(.222,.210,.196),.5+.5*sin(2.*a+1.));
  vec3 c=mix(road,trees,smoothstep(-.050-e,.012+e*.3,r.y));
  return mix(c,chromeSky(r,soft),smoothstep(top-e,top+e,r.y));
}
vec3 chromeAt(vec3 b,vec3 n,vec3 V,vec3 p,vec2 uv,float high,float sh){
  vec3 R=reflect(-V,n);
  float soft=clamp(length(fwidth(R))*.7,0.,1.),face=max(0.,dot(n,V)),F=pow(1.-face,5.);
  float satin=1.-smoothstep(.80,.90,max(b.r,max(b.g,b.b)));
  vec3 light=mix(vec3(1.,.932,.82),vec3(1.077,.827,.587),lowSun()),half_=normalize(V+sun),c=vec3(0.);
  if(satin<1.){
    c=chromeWorld(R,soft,high,sh);
    float g=max(0.,dot(R,sun)),tight=1./(1.+60.*soft*soft*8.);
    c+=light*sh*(1.3*pow(g,mix(60.,700.,tight))*mix(.25,1.,tight)+.10*pow(g,18.));
  }
  if(satin>0.){
    // The light spreads across the scratches.
    vec3 dx=dFdx(p),dy=dFdy(p),across=dx*dFdy(uv).x-dy*dFdx(uv).x;
    across-=n*dot(n,across);
    float l=length(across);across=l>1e-9?across/l:normalize(cross(n,vec3(0.,.8,.6)));
    vec3 s=vec3(0.);
    for(int i=-2;i<=2;i++){
      float k=float(i)*.21,w=i==0?.32:abs(i)==1?.23:.11;
      s+=w*chromeWorld(reflect(-V,normalize(n+across*k)),.75,high,sh);
    }
    vec3 along=cross(n,across);
    float u=dot(half_,across)/.34,v=dot(half_,along)/.10;
    s+=light*sh*(.75*exp(-u*u-v*v)*step(0.,dot(n,sun))+.10*max(0.,dot(n,sun)));
    c=mix(c,s*1.16+.04,satin);
  }
  return c*mix(b,vec3(1.),F*.8);
}`;

const shared=`
varying vec3 vP,vN,vL,vColor;
varying vec2 vUv;
flat varying float vTile;`;
const vertex=shared+`
attribute vec3 tint;
attribute float tile,joint;
uniform mat4 moves[4];
void main(){
  mat4 m=moves[int(joint+.5)];
  vec4 p=modelMatrix*(m*vec4(position,1.));
  vP=p.xyz;vL=position;vN=mat3(modelMatrix)*(mat3(m)*normal);
  vColor=tint;vUv=uv;vTile=tile;
  gl_Position=projectionMatrix*viewMatrix*p;
}`;
const fragment=paint=>common+shared+surroundings+decor+mirrorFinish+paint+`
uniform vec3 dye,stripe; // helmet
void main(){
  int id=int(vTile+.5);
  vec3 n=normalize(vN),b=vColor,p=vP;
  vec3 V=normalize(cameraPosition-p);
  bool lining=!gl_FrontFacing;
  if(lining)n=-n;
  vec2 uv=vUv;
  if(id==21){gl_FragColor=vec4(fogged(chromeAt(lining?b*.22:b,n,V,p,uv,vL.y,visibility(p,n)),p),1.);return;}
  float near=1.-smoothstep(5.,16.,distance(cameraPosition,p));
  float coat=0.,spec=.08,power=24.,glow=0.,opacity=1.;
  if(id==1||id==14||id==19||id==20){ // enamel
    coat=.075;spec=.32;power=70.;
    if(id==1&&!lining)b=livery(b,vL);
    if(id==14||id==20){coat=.045;spec=.30;power=46.;}
    #ifdef OWN_RIM
    if(id==20)b=rimPaint(b,uv);
    #endif
    if(id==19){
      // The opening for the eyes. The shield is drawn on its own.
      float a=atan(vL.x,vL.z-.012),y=vL.y;
      vec2 q=abs(vec2(a*.13,y-.090))-vec2(.128,.040);
      float port=length(max(q+.022,0.))+min(max(q.x,q.y)+.022,0.)-.022;
      if(port<0.)discard;
      float band=smoothstep(.0,.0015,port-.006),x=abs(vL.x);
      // A stripe on each side, from the back of the crown to the chin.
      vec2 q2=vL.zy-vec2(.004,.075);
      float d=dot(q2,vec2(.77,.64)),t=dot(q2,vec2(.64,-.77)),wide=.012+.07*(t+.14);
      float side=smoothstep(.055,.060,x)*step(-.20,t);
      b=mix(mix(dye,stripe,side*within(d,-wide,wide*.55)),vec3(.91,.92,.93),side*within(d,wide*.55+.006,wide*.55+.011));
      b=mix(vec3(.05),b,band);
      b=mix(b,vec3(.055,.057,.063),1.-smoothstep(-.084,-.080,y));
      coat=.05*band;spec=.42;
    }
  }else if(id==2){spec=.10;power=16.;coat=.012;} // moulded plastic
  else if(id==3){spec=.17+.22*step(.35,b.r);power=26.;coat=.015+.09*step(.35,b.r);b*=.93+.14*tex(31.,vL.zy*9.+vL.x*3.).g;} // cast metal
  else if(id==4){spec=.05;power=10.;}
  else if(id==5){spec=.6;power=54.;coat=.30;b*=.80;} // bare metal
  else if(id==18){ // tire, uv.y is the share of its radius
    float r=uv.y,x=abs(vL.x),a=uv.x*6.28318;
    float cut=fract(a*4.4563+x*17.+step(0.,vL.x)*.5);
    float groove=smoothstep(.0,.03,cut-.04)*(1.-smoothstep(.0,.03,cut-.13));
    groove*=smoothstep(.010,.014,x)*smoothstep(.907,.93,r);
    b*=1.-.55*groove*near;
    float ring=(1.-smoothstep(.86,.873,r))*smoothstep(.787,.80,r);
    b*=1.+.16*ring*step(.6,fract(r*78.))*near;
    b*=.9+.2*smoothstep(.90,1.,r);
    spec=.055;power=9.;
  }else if(id==9){ // seat
    b*=.86+.32*tex(31.,vL.xz*7.).g;spec=.07;power=8.;
    #ifdef OWN_SEAM
    b*=1.-.55*gap(vL.zy,OWN_SEAM)*near;
    #endif
  }else if(id==10){ // radiator
    float line=.5+.5*sin(vL.y*690.);
    b*=mix(.62,.34+.62*line,near);b*=.75+.25*sin(vL.x*1500.)*near;spec=.05;
  }else if(id==11){ // drilled brake disc
    bool bright=b.r>.85;
    float r=uv.y,wide=bright?.0172:.0118,row=floor((r-.001)/wide),c=.001+(row+.5)*wide,k=floor(6.28318*c/(bright?.047:.027));
    float along=(fract(uv.x*k+row*.37)-.5)*6.28318*c/k;
    float hole=1.-smoothstep(bright?.0021:.0030,bright?.0030:.0040,length(vec2(along,r-c)));
    b*=1.-.80*hole*near;
    b*=.72+.20*pow(abs(sin(uv.x*6.28318+1.1+n.x)),6.);
    spec=.5;power=30.;coat=.20*(1.-hole);
  }else if(id==13){b*=mix(.75,.62+.38*smoothstep(-.5,.5,sin(vL.z*395.)),near);spec=.2;}
  else if(id==12){ // blank campus plate with a red band
    vec2 q=min(uv,1.-uv);
    b=mix(vec3(.90,.91,.89),vec3(.66,.10,.12),smoothstep(.80,.81,uv.y));
    b*=.72+.28*smoothstep(.02,.03,min(q.x*1.75,q.y));spec=.2;power=40.;
  }else if(id==6){vec4 q=lamp(b,uv,vL);b=q.rgb;glow=max(.05,q.w);spec=.8;power=240.;coat=.10*(1.-q.w);
  }else if(id==7){ // tail lamp: red behind clear glass, and the reflectors
    if(b.b>.5){
      float u=abs(uv.x),v=uv.y,core=within(v,fwidth(v),.30+.10*u,.74-.12*u)*(1.-smoothstep(.86,.90,u));
      // Smoked at the rim, a bright reflector behind the middle.
      float clear=1.-smoothstep(.15,.62,abs(v-.5)),fold=smoothstep(.49,.53,v),cut=smoothstep(.30,.42,abs(fract(u*2.6+v*1.4)-.5));
      clear*=.35+.65*cut;
      b=mix(mix(vec3(.30,.31,.33),vec3(.68,.70,.73),clear*(.75+.25*fold)),vec3(.86,.05,.04)*(.80+.20*fold),core);glow=.12+.6*core;
    }else glow=.25;
    spec=.5;power=120.;coat=.08;
  }else if(id==8){ // turn signals: clear behind, smoked in the fairing
    b=mix(b,vec3(.74,.42,.16),.14*step(.6,b.g));glow=.08;spec=.6;power=170.;coat=.10;
  }else if(id==15){coat=.90;spec=.9;power=400.;b=vec3(.10,.115,.125);}
  else if(id==17){coat=.07;spec=.7;power=240.;}
  else if(id==16){
    vec2 q=min(uv,1.-uv);
    float trim=1.-smoothstep(.006,.020,min(q.x,q.y*1.3));
    float facing=abs(dot(n,V)),film=pow(1.-facing,3.);
    b=mix(vec3(.60,.66,.69),vec3(.90,.94,.95),trim);
    opacity=.10+.34*film+.30*trim;coat=.35+.5*film;spec=.9;power=300.;glow=.3;
    if(uv.y<0.){b=mix(vec3(.66,.72,.73),vec3(.15,.18,.19),smoothstep(.16,.18,-uv.y));opacity=.75;} // the cut edge
  }
  if(lining&&id!=16&&id!=15){b=mix(vec3(.052,.053,.056),b,id==14||id==3||id==5?.8:.06);coat=0.;spec=.03;}
  vec3 R=reflect(-V,n);
  float sh=visibility(p,n),facing=1.-abs(dot(n,V)),F=pow(facing,4.);
  float glint=max(0.,dot(R,sun));
  coat*=1.+(id==5||id==15||id==11?0.:7.*F);
  vec3 c=mix(litAt(b,n,sh,p),b,glow);
  // Metal colors what it mirrors.
  if(coat>.002)c=mix(c,around(R,sh)*(id==5?b*1.7:vec3(1.)),min(.96,coat));
  c+=spec*pow(glint,power)*sh*sunColor()*(1.-glow*.6);
  gl_FragColor=vec4(fogged(c,p),min(1.,opacity+spec*pow(glint,power)*(id==16?1.:0.)));
}`;

// `own` holds what differs between two motorcycles: moves, dye and stripe. Two
// with the same model share their programs.
export function machineFinish(light,own,{paint}){
  const uniforms={...light.u,...own},text=fragment(paint);
  return [material(uniforms,vertex,text),
    material(uniforms,vertex,text,{transparent:true,depthWrite:false,forceSinglePass:true})]
}
