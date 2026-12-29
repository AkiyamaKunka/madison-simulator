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

// The decor on the lime paint, drawn for this game: three leaning bars, white,
// black and blue, on each flank and at the foot of the tank, a pointed shield
// between the lamps and a plain 650. p is the place on the machine.
export const livery=`
// e is how much v changes across one pixel. It is taken from the derivatives
// of the place, so that the costly parts can stay behind a branch.
float within(float v,float e,float a,float b){
  e=max(e,.0003);
  return smoothstep(a-e,a+e,v)*(1.-smoothstep(b-e,b+e,v));
}
float change(vec2 g,vec2 dx,vec2 dy){return abs(dot(g,dx))+abs(dot(g,dy));}
vec3 bars(vec3 b,vec2 q,vec2 dx,vec2 dy,vec2 along,float slant,vec2 ends,float size){
  vec2 up=vec2(-along.y,along.x),lean=along-slant*up;
  float s=dot(q,lean),v=dot(q,up)/size,step_=.022,es=change(lean,dx,dy),ev=change(up,dx,dy)/size;
  const vec3 ink=vec3(.030,.031,.036);
  float white=within(v,ev,.42,1.)*within(s,es,ends.x,ends.y);
  float dark=within(v,ev,-.16,.31)*within(s,es,ends.x+step_,ends.y);
  float blue=within(v,ev,-1.,-.27)*within(s,es,ends.x+2.*step_,ends.y-step_);
  b=mix(b,vec3(.90,.91,.90),white);
  b=mix(b,ink,dark);
  return mix(b,mix(vec3(.055,.13,.60),ink,smoothstep(.55,1.05,(s-ends.x)/(ends.y-ends.x))),blue);
}
float box(vec2 p,vec2 a,vec2 b){vec2 d=abs(p-(a+b)*.5)-(b-a)*.5;return max(d.x,d.y);}
// One unit high, each figure .66 wide.
float figures(vec2 q,float e){
  e=max(e,.02)*.7;float i=floor(q.x/.84);
  vec2 c=vec2(q.x-i*.84,q.y);
  if(i<0.||i>2.||q.y<-.1||q.y>1.1)return 0.;
  float d=min(min(box(c,vec2(0.,.84),vec2(.66,1.)),box(c,vec2(0.),vec2(.66,.16))),min(box(c,vec2(0.,.42),vec2(.17,1.)),box(c,vec2(.49,0.),vec2(.66,.58))));
  if(i<2.)d=min(d,box(c,vec2(0.,.42),vec2(.66,.58)));
  if(i!=1.)d=min(d,box(c,vec2(0.),vec2(.17,.58)));
  if(i==2.)d=min(d,box(c,vec2(.49,.42),vec2(.66,1.)));
  return 1.-smoothstep(-e,e,d);
}
// A dark gap between two panels.
float gap(vec2 p,vec2 dx,vec2 dy,vec2 a,vec2 b){
  vec2 q=p-a,e=b-a,r=q-e*clamp(dot(q,e)/dot(e,e),0.,1.);
  float d=length(r),w=max(change(r/max(d,1e-5),dx,dy),.0004);
  return (1.-smoothstep(.0008,.0008+w,d))*min(1.,.0020/w);
}
vec3 livery(vec3 b,vec3 p){
  vec3 u=dFdx(p),v=dFdy(p);
  const vec3 ink=vec3(.030,.031,.036);
  float x=abs(p.x);
  if(x>.15&&p.y<.69&&p.y>.45&&p.z>.12&&p.z<.60){
    b=bars(b,p.zy-vec2(.395,.586),u.zy,v.zy,vec2(.970,.242),2.,vec2(-.205,.100),.062);
    b=mix(b,ink,figures(vec2((p.x>0.?.418-p.z:p.z-.336)/.033-.16*(p.y-.464)/.033,(p.y-.464)/.030),(abs(u.y)+abs(v.y))/.030));
  }else if(x>.09&&p.z<.13&&p.z>-.20&&p.y>.70){
    b=bars(b,p.zy-vec2(0.,.770),u.zy,v.zy,vec2(.985,-.174),1.04,vec2(-.150,.092),.040);
  }else if(x<.075&&p.z>.70&&p.y>.77&&p.y<.93){
    // The same three colors run down both edges of the tongue between the lamps.
    vec3 low=vec3(-2.4,1.,-.744)*.38,high=vec3(-.9,1.,-.779)*.74,at=vec3(x,p.y,1.);
    vec3 edge=dot(low,at)<dot(high,at)?low:high;
    float inner=dot(edge,at),e=change(edge.xy*vec2(sign(p.x),1.),u.xy,v.xy);
    b=mix(b,vec3(.90,.91,.90),within(inner,e,-.002,.0045));
    b=mix(b,ink,within(inner,e,.0060,.0088));
    b=mix(b,vec3(.055,.13,.60),within(inner,e,.0103,.0175));
  }
  // The front of the tank is a cover of its own.
  if(x>.05&&p.y>.86&&p.z>.11&&p.z<.36){
    vec2 q=p.zy,m=u.zy,n=v.zy;
    const vec2 k=vec2(.122,.980),l=vec2(.216,.913),h=vec2(.207,.9675);
    float seam=max(max(gap(q,m,n,k,l),gap(q,m,n,l,vec2(.178,.868))),max(gap(q,m,n,k,h),gap(q,m,n,h,vec2(.345,.910))));
    b=mix(b,vec3(.020,.035,.015),seam);
  }
  return b;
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
const fragment=common+shared+surroundings+livery+`
uniform vec3 dye; // helmet
void main(){
  int id=int(vTile+.5);
  vec3 n=normalize(vN),b=vColor,p=vP;
  vec3 V=normalize(cameraPosition-p);
  bool lining=!gl_FrontFacing;
  if(lining)n=-n;
  vec2 uv=vUv;
  float near=1.-smoothstep(5.,16.,distance(cameraPosition,p));
  float coat=0.,spec=.08,power=24.,glow=0.,opacity=1.;
  if(id==1||id==14||id==19){ // enamel
    coat=.075;spec=.32;power=70.;
    if(id==1)b=livery(b,vL);
    if(id==14){coat=.045;spec=.30;power=46.;}
    if(id==19){
      // The opening for the eyes. The shield is drawn on its own.
      float a=atan(vL.x,vL.z-.012),y=vL.y;
      vec2 q=abs(vec2(a*.13,y-.090))-vec2(.128,.040);
      float port=length(max(q+.022,0.))+min(max(q.x,q.y)+.022,0.)-.022;
      if(port<0.)discard;
      float band=smoothstep(.0,.0015,port-.006),x=abs(vL.x);
      // A lime stripe on each side, from the back of the crown to the chin.
      vec2 q2=vL.zy-vec2(.004,.075);
      float d=dot(q2,vec2(.77,.64)),t=dot(q2,vec2(.64,-.77)),wide=.012+.07*(t+.14);
      float stripe=max(within(d,fwidth(d),-wide,wide*.55),within(d,fwidth(d),wide*.55+.006,wide*.55+.010))*smoothstep(.055,.060,x)*step(-.20,t);
      b=mix(dye,vec3(.376,.745,.157),stripe);
      b=mix(vec3(.05),b,band);
      b=mix(b,vec3(.055,.057,.063),1.-smoothstep(-.084,-.080,y));
      coat=.05*band;spec=.42;
    }
  }else if(id==2){spec=.10;power=16.;coat=.012;} // moulded plastic
  else if(id==3){spec=.17+.22*step(.35,b.r);power=26.;coat=.015+.09*step(.35,b.r);b*=.93+.14*tex(31.,vL.zy*9.+vL.x*3.).g;} // cast metal
  else if(id==4){spec=.05;power=10.;}
  else if(id==5){spec=.6;power=54.;coat=.30;b*=.80;} // bare metal
  else if(id==18){ // tire
    float r=uv.y,x=abs(vL.x),a=uv.x*6.28318;
    float cut=fract(a*4.4563+x*17.+step(0.,vL.x)*.5);
    float groove=smoothstep(.0,.03,cut-.04)*(1.-smoothstep(.0,.03,cut-.13));
    groove*=smoothstep(.010,.014,x)*(1.-smoothstep(.046,.052,x))*smoothstep(.272,.279,r);
    b*=1.-.55*groove*near;
    float ring=(1.-smoothstep(.258,.262,r))*smoothstep(.236,.240,r);
    b*=1.+.16*ring*step(.6,fract(r*260.))*near;
    b*=.9+.2*smoothstep(.27,.30,r);
    spec=.055;power=9.;
  }else if(id==9){ // seat
    b*=.86+.32*tex(31.,vL.xz*7.).g;spec=.07;power=8.;
    // Seams of the cover.
    b*=1.-.55*gap(vL.zy,dFdx(vL.zy),dFdy(vL.zy),vec2(-.592,.80),vec2(-.578,1.))*near;
  }else if(id==10){ // radiator
    float line=.5+.5*sin(vL.y*690.);
    b*=mix(.62,.34+.62*line,near);b*=.75+.25*sin(vL.x*1500.)*near;spec=.05;
  }else if(id==11){ // drilled brake disc
    float r=uv.y,row=floor((r-.001)/.0118),c=.001+(row+.5)*.0118,k=floor(6.28318*c/.027);
    float along=(fract(uv.x*k+row*.37)-.5)*6.28318*c/k;
    float hole=1.-smoothstep(.0030,.0040,length(vec2(along,r-c)));
    b*=1.-.80*hole*near;
    b*=.72+.20*pow(abs(sin(uv.x*6.28318+1.1+n.x)),6.);
    spec=.5;power=30.;coat=.20*(1.-hole);
  }else if(id==13){b*=mix(.75,.62+.38*smoothstep(-.5,.5,sin(vL.z*395.)),near);spec=.2;}
  else if(id==12){ // blank campus plate with a red band
    vec2 q=min(uv,1.-uv);
    b=mix(vec3(.90,.91,.89),vec3(.66,.10,.12),smoothstep(.80,.81,uv.y));
    b*=.72+.28*smoothstep(.02,.03,min(q.x*1.75,q.y));spec=.2;power=40.;
  }else if(id==6){ // lamp: a dark frame, a facetted reflector, light in the outer half
    float u=uv.x,v=uv.y,e=max(fwidth(v),.01),k=u*8.+v*2.6;
    float open=smoothstep(.17,.21,u+.10*abs(v-.45))*(1.-smoothstep(.965,.985,u))*smoothstep(.03,.03+e,v)*(1.-smoothstep(.87-e,.87,v));
    float cell=fract(sin(floor(k)*12.9+floor(v*2.4)*4.1)*437.5),slat=abs(fract(k)-.5)*2.;
    b=mix(vec3(.16,.18,.22),vec3(.78,.83,.92),mix(cell,slat,.35));
    // Two rows of light that grow brighter toward the outer end.
    float rows=max(within(v,fwidth(v),.56,.78),.85*within(v,fwidth(v),.16,.44)),light=open*rows*smoothstep(.34,.62,u);
    light=max(light,open*.62*smoothstep(.40,.80,u));
    b=mix(vec3(.022,.023,.027),mix(b,vec3(1.,1.,.98),light),open);
    glow=max(.05,light);spec=.8;power=240.;coat=.10*(1.-light);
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

// `own` holds what differs between two motorcycles. The programs are shared.
export function machineFinish(light,own){
  const uniforms={...light.u,...own};
  return [material(uniforms,vertex,fragment),
    material(uniforms,vertex,fragment,{transparent:true,depthWrite:false,forceSinglePass:true})]
}
