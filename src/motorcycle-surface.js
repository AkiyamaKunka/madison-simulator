// Finish of the motorcycle outside: enamel, plastic, metal, rubber, lamps and
// the clear parts. One shader for all of them, like the cars on the street.
import {common,material} from './light.js';
import {lime} from './motorcycle-shape.js';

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

// The decor of the team edition on the lime paint, read off photos of it: white
// fields, black edges and a yellow line on the flank, the tank, the nose, the
// tail and the belly pan. The words are plain letters of our own. p is the
// place on the machine. Every edge is one pixel soft, whatever the distance,
// so thin lines fade far away and never flicker.
const glsl=c=>`vec3(${[16,8,0].map(s=>((c>>s&255)/255).toFixed(3))})`;
export const livery=`
const vec3 ebony=vec3(.055,.053,.058),pearl=vec3(.91,.92,.93),gold=vec3(.96,.63,.13),yellow=vec3(.98,.80,.20);
// e is how much v changes across one pixel. It is taken from the derivatives
// of the place, so that the costly parts can stay behind a branch.
float within(float v,float e,float a,float b){
  e=max(e,.0003);
  return smoothstep(a-e,a+e,v)*(1.-smoothstep(b-e,b+e,v));
}
float change(vec2 g,vec2 dx,vec2 dy){return abs(dot(g,dx))+abs(dot(g,dy));}
float within(float v,float a,float b){return within(v,fwidth(v),a,b);}
// How far one pixel reaches along a direction, given as [forward, up].
float reach(vec2 way,mat2 px){return max(dot(abs(way*px),vec2(1.)),.0002);}
// 1 beyond a straight edge, and below each of three heights.
float past(vec2 q,mat2 px,vec3 l){return clamp((dot(l.xy,q)-l.z)/reach(l.xy,px)+.5,0.,1.);}
vec3 under(vec3 e,float h,float w){return clamp((e-h)/w+.5,0.,1.);}
// From the top: black, a thin line, black, white, black. s and t tell how much
// of the pixel is below each of the six edges, so nothing is lost or added.
vec3 stripes(vec3 b,vec3 line,vec3 s,vec3 t){
  return b+(ebony-b)*s.x+(line-ebony)*(s.y-s.z)+(pearl-ebony)*(t.x-t.y)+(b-ebony)*t.z;
}
float box(vec2 p,vec2 a,vec2 b){vec2 d=abs(p-(a+b)*.5)-(b-a)*.5;return max(d.x,d.y);}
// Three block letters, one unit high, .8 wide and .92 apart. e is one pixel.
float letters(vec2 q,float e){
  float i=clamp(floor(q.x/.92),0.,2.),d;
  vec2 c=vec2(q.x-i*.92,q.y);
  if(i<.5)d=min(box(c,vec2(0.),vec2(.24,1.)),max((abs(c.x-.17-.96*abs(c.y-.5))-.145)*.72,abs(c.y-.5)-.5));
  else if(i<1.5){
    float bowl=max(max(box(c,vec2(0.,.38),vec2(.78,1.)),(c.x+abs(c.y-.69)-.95)*.7),-box(c,vec2(.24,.59),vec2(.54,.80)));
    d=min(min(box(c,vec2(0.),vec2(.24,1.)),bowl),max((abs(c.x-.66+.62*c.y)-.15)*.85,abs(c.y-.25)-.25));
  }else d=min(box(c,vec2(0.,.78),vec2(.8,1.)),box(c,vec2(.28,0.),vec2(.52,1.)));
  return clamp(.5-d/e,0.,1.)*clamp(.5-box(q,vec2(0.),vec2(2.64,1.))/e,0.,1.);
}
// 650, one unit high, each figure 1.9 wide and 2.35 apart.
float figures(vec2 q,float e){
  float i=clamp(floor(q.x/2.35),0.,2.);
  vec2 c=vec2(q.x-i*2.35,q.y);
  float d=min(min(box(c,vec2(0.,.83),vec2(1.9,1.)),box(c,vec2(0.),vec2(1.9,.17))),min(box(c,vec2(0.,.42),vec2(.2,1.)),box(c,vec2(1.7,0.),vec2(1.9,.58))));
  if(i<2.)d=min(d,box(c,vec2(0.,.415),vec2(1.9,.585)));
  if(i!=1.)d=min(d,box(c,vec2(0.),vec2(.2,.58)));
  if(i==2.)d=min(d,box(c,vec2(1.7,.42),vec2(1.9,1.)));
  return clamp(.5-d/e,0.,1.)*clamp(.5-box(q,vec2(0.),vec2(6.6,1.))/e,0.,1.);
}
// Where a word is: from its middle, along a line that rises toward the rear.
// It reads from front to back on the left of the machine, the other way on the right.
vec2 word(vec2 q,vec2 middle,vec2 way,float side){q-=middle;return vec2(dot(q,vec2(way.x,-way.y))*(side>0.?-1.:1.),dot(q,way.yx));}
// A dark gap between two panels.
float gap(vec2 p,vec2 dx,vec2 dy,vec2 a,vec2 b){
  vec2 q=p-a,e=b-a,r=q-e*clamp(dot(q,e)/dot(e,e),0.,1.);
  float d=length(r),w=max(change(r/max(d,1e-5),dx,dy),.0004);
  return (1.-smoothstep(.0008,.0008+w,d))*min(1.,.0020/w);
}
vec3 livery(vec3 b,vec3 p){
  float x=abs(p.x);vec2 q=p.zy;mat2 px=mat2(dFdx(q),dFdy(q));vec3 c=b;
  if(b.g<.3){ // the pan under the engine: white in front
    float h=q.y+.38*q.x,w=reach(vec2(.38,1.),px);
    float field=past(q,px,vec3(-.5235,-.852,-.3471))*past(q,px,vec3(-.977,-.215,-.3855))*max(past(q,px,vec3(.436,-1.,-.1955)),past(q,px,vec3(-.1253,-1.,-.271)));
    vec3 s=under(vec3(.2863,.279,.264),h,w);
    c=mix(b,pearl,field*(1.-s.x));
    c=mix(c,gold,(s.y-s.z)*past(q,px,vec3(.19,-1.,-.2525)));
    // On the right the word lies further back and is narrower, clear of the fairing.
    vec3 at=p.x>0.?vec3(.238,.2185,.061):vec3(.221,.2235,.051);
    vec2 k=word(q,at.xy,vec2(.932,.363),p.x)/vec2(at.z,.030);
    c=mix(c,ebony,letters(vec2(k.x-.12*k.y+1.32,k.y+.5),reach(vec2(.363,.932),px)/.030));
  }else if(x>.045&&q.x>-.22&&q.x<.16&&q.y>.69){ // foot of the tank and the cover under it
    float h=q.y+.225*q.x,w=reach(vec2(.225,1.),px);
    bool tank=q.y>.7656+.3505*q.x; // above the gap between the two
    vec3 s=under(vec3(.8225,.8075,.793),h,w);
    c=stripes(b,gold,s,under(tank?vec3(.784,.7305,.710):vec3(.784,.7245,.7125),h,w));
    // The upper black edge turns down in front of the seat.
    c=mix(b,mix(ebony,c,past(q,px,vec3(.4,-1.,-.859))),s.x*past(q,px,vec3(.4,-1.,-.874))*past(q,px,vec3(.09,-1.,-.8439)));
    // Both fields keep off the gap.
    float field=tank?past(q,px,vec3(-.3505,1.,.775))*past(q,px,vec3(.1733,1.,.7277)):past(q,px,vec3(.3505,-1.,-.7555))*past(q,px,vec3(-.59,1.,.7055));
    c=mix(b,c,field*past(q,px,vec3(.876,.482,.221)));
  }else if(x>.045&&q.x<-.53&&q.y>.84){ // a fan of lines on the tail
    float far=max(q.x+.8,.02),h=(q.y-.942)/far,w=reach(vec2(h,-1.),px)/far;
    vec3 s=under(vec3(-.312,-.326,-.390),h,w),t=under(vec3(-.405,-.450,-.464),h,w);
    c=b+(ebony-b)*s.x+(pearl-ebony)*(s.y-s.z)+(yellow-ebony)*(t.x-t.y)+(pearl-ebony)*t.z;
    c=mix(b,mix(c,b,under(vec3(-.487),h,w).x),past(q,px,vec3(0.,1.,.8675)));
  }else if(x>.08){
    if(q.x>.1&&q.y<.42){ // lower tip of the fairing
      vec3 s=under(vec3(.357,.330,-1.),q.y+.387*(q.x-.27),reach(vec2(.387,1.),px));
      c=mix(mix(b,ebony,s.x),pearl,s.y);
      c=mix(b,c,past(q,px,vec3(.8125,.583,.3759))*past(q,px,vec3(.503,.864,.3467))*past(q,px,vec3(-1.,-.1076,-.3748)));
    }else if(q.x>.25&&q.y<.75){ // flank, from the turn signal to the vent
      float d=max(0.,q.x-.545),h=q.y+.285*(q.x-.4)+1.9*d*d,w=reach(vec2(.285+3.8*d,1.),px);
      vec3 t=under(vec3(1.,.5825,.5679),q.y+.352*(q.x-.4),reach(vec2(.352,1.),px));
      t.x=under(vec3(.6911),h,w).x;
      c=stripes(b,gold,under(vec3(.7358,.7156,.7012),h,w),t);
      float front=max(past(q,px,vec3(0.,1.,.6565)),max(past(q,px,vec3(-.572,.82,.2255)),past(q,px,vec3(-.973,.231,-.3327))));
      c=mix(b,c,front*past(q,px,vec3(.5987,-.801,-.321))*past(q,px,vec3(.1228,-1.,-.6448)));
      float e=reach(vec2(.335,.942),px);
      vec2 k=word(q,vec2(.427,.6335),vec2(.942,.335),p.x)/.042,n=word(q,vec2(.316,.584),vec2(.942,.335),p.x)/.0115;
      c=mix(c,ebony,max(letters(vec2(k.x-.2*k.y+1.32,k.y+.5),e/.042),figures(vec2(n.x-.2*n.y+3.3,n.y+.5),e/.0115)));
    }else if(q.x>.53&&q.y>.80){ // beside the clear screen, along the upper edge
      // The lines thin out toward the lamp, where the edge cuts them off one by one.
      float d=max(.6-q.x,0.),k=clamp((.735-q.x)*11.,0.,1.),h=q.y+.42*(q.x-.64)+2.6*d*d,w=reach(vec2(.42-5.2*d,1.),px);
      float one=.870-.47*(q.x-.635),two=.8695-.2*(q.x-.632);
      c=stripes(b,yellow,under(vec3(.906,.903,.903-.008*k),h,w),vec3(under(vec3(.8995-.012*k),h,w).x,0.,0.));
      vec3 t=under(vec3(0.,-.0070,-1.),q.y-max(one,two),reach(vec2(one>two?.47:.2,1.),px));
      c=mix(b,mix(mix(c,ebony,t.x),b,t.y),past(q,px,vec3(.8,.6,.996)));
    }
  }
  // The front of the tank is a cover of its own.
  if(x>.05&&p.y>.86&&p.z>.11&&p.z<.36){
    const vec2 l=vec2(.216,.913);
    c=mix(c,vec3(.020,.035,.015),max(gap(q,px[0],px[1],vec2(.122,.980),l),gap(q,px[0],px[1],l,vec2(.178,.868))));
  }
  return c;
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
  if(id==1||id==14||id==19||id==20){ // enamel
    coat=.075;spec=.32;power=70.;
    if(id==1&&!lining)b=livery(b,vL);
    if(id==14||id==20){coat=.045;spec=.30;power=46.;}
    if(id==20){ // a thin lime line near the edge of the rim, in two arcs that begin with two dashes
      float turn_=uv.x*2.,e=max(fwidth(turn_),.0005),a=fract(turn_)+(uv.y-.214)*2.4,w=max(fwidth(uv.y),.0002);
      vec3 on=clamp((a-vec3(.020,.050,.080))/e+.5,0.,1.)-clamp((a-vec3(.042,.072,.50))/e+.5,0.,1.);
      b=mix(b,${glsl(lime)},(on.x+on.y+on.z)*(clamp((uv.y-.2112)/w+.5,0.,1.)-clamp((uv.y-.2168)/w+.5,0.,1.)));
    }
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
      float side=smoothstep(.055,.060,x)*step(-.20,t);
      b=mix(mix(dye,${glsl(lime)},side*within(d,-wide,wide*.55)),pearl,side*within(d,wide*.55+.006,wide*.55+.011));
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
