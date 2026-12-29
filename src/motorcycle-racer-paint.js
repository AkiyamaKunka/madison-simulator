// Decor of the white sport motorcycle, drawn for this game and read by the
// shader of all motorcycles: livery() colors the enamel, lamp() the lenses.
// The two sides differ. Light blue, navy and red run back on the left, red,
// navy and blue on the right, and only the left half of the nose is black.
const v2=([a,b])=>`vec2(${a.toFixed(4)},${b.toFixed(4)})`;
// Distance in metres to the edge of an outline, negative inside.
const shape=(name,points)=>`float ${name}(vec2 q){
  float d=9.,s=1.;
  ${points.map((p,i)=>`ownEdge(q,${v2(p)},${v2(points[(i+points.length-1)%points.length])},d,s);`).join('\n  ')}
  return s*sqrt(d);
}`;
// Seen from the front as [x,y], from the side as [z,y], from above as [x,z].
const field=[[.046,.730],[.0605,.800],[.0650,.872],[.0800,.900],[.1160,.938],[.1200,.958],[.1714,.9890],[.1860,.9750],[.2400,.910],[.2540,.880],[.2620,.852],[.2360,.8375],[.1930,.8185],[.1460,.8130],[.1050,.7830],[.0725,.7510]];
const flash=[[.697,.7285],[.672,.765],[.600,.7800],[.545,.7365]];
const wedge=[[.100,.814],[.150,.735],[.206,.655],[.2115,.640],[.2200,.605],[.2330,.548],[.2100,.548],[.120,.720],[.060,.810]];
const top=[[.098,.812],[.150,.782],[.294,.674],[.287,.650],[.206,.650],[.150,.735]];
const root=[[.050,.858],[.075,.850],[.155,.789],[.150,.782],[.098,.812],[.080,.815]];
const band=[[.6055,.7035],[.555,.7075],[.500,.7170],[.428,.7225],[.399,.7155],[.419,.694],[.480,.661],[.490,.641],[.529,.635]];
const stripe=[[.490,.641],[.480,.661],[.419,.694],[.399,.7155],[.203,.6755],[.162,.6345],[.192,.6345],[.213,.6530],[.328,.6625],[.388,.6500],[.425,.6510]];
const tail=[[-.624,.950],[-.691,.9735],[-.691,.955],[-.624,.926]];
const tank=[[-.088,.2150],[-.052,.284],[.052,.284],[.088,.2150],[.040,.2380],[-.040,.2380]];

export const paint=`
void ownEdge(vec2 q,vec2 a,vec2 b,inout float d,inout float s){
  vec2 e=b-a,w=q-a,r=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);
  d=min(d,dot(r,r));
  bvec3 c=bvec3(q.y>=a.y,q.y<b.y,e.x*w.y>e.y*w.x);
  if(all(c)||!any(c))s=-s;
}
${Object.entries({ownField:field,ownFlash:flash,ownWedge:wedge,ownTop:top,ownRoot:root,ownBand:band,ownStripe:stripe,ownTail:tail,ownTank:tank}).map(([n,p])=>shape(n,p)).join('\n')}
float ownBox(vec2 q,vec2 a,vec2 b){vec2 d=abs(q-(a+b)*.5)-(b-a)*.5;return max(d.x,d.y);}
// A plain broad R, one unit high and .98 wide.
float ownR(vec2 q){
  float d=min(ownBox(q,vec2(0.),vec2(.30,1.)),ownBox(q,vec2(0.,.34),vec2(.90,1.)));
  d=max(d,-ownBox(q,vec2(.30,.58),vec2(.62,.78)));
  d=max(d,dot(q-vec2(.90,1.),vec2(.80,.60))+.06);
  float k=dot(q-vec2(.40,.34),vec2(.76,.65));
  return min(d,max(max(-k,k-.27),max(q.y-.36,-q.y)));
}
// S1000 in square figures, .8 a figure.
float ownWord(vec2 q){
  float i=floor(q.x/.8);vec2 c=vec2(q.x-.8*i,q.y);
  if(i<0.||i>4.)return 1.;
  float bars=min(ownBox(c,vec2(0.,.82),vec2(.62,1.)),ownBox(c,vec2(0.),vec2(.62,.18)));
  if(i<1.)return min(min(bars,ownBox(c,vec2(0.,.41),vec2(.62,.59))),min(ownBox(c,vec2(0.,.41),vec2(.18,1.)),ownBox(c,vec2(.44,0.),vec2(.62,.59))));
  if(i<2.)return min(ownBox(c,vec2(.24,0.),vec2(.44,1.)),ownBox(c,vec2(.08,.80),vec2(.44,1.)));
  return min(bars,min(ownBox(c,vec2(0.),vec2(.18,1.)),ownBox(c,vec2(.44,0.),vec2(.62,1.))));
}
// How much of a pixel lies inside, for a distance d and a pixel of width e.
float ownIn(float d,float e){return 1.-smoothstep(-e,e,d);}
float ownLine(vec2 q,vec2 a,vec2 b){vec2 w=q-a,l=b-a;return length(w-l*clamp(dot(w,l)/dot(l,l),0.,1.));}
float ownGap(vec2 q,vec2 a,vec2 b,float e){return ownIn(ownLine(q,a,b)-.0009,max(e,.0004))*min(1.,.0024/max(e,.0004));}
vec3 livery(vec3 b,vec3 p){
  // The size of a pixel comes first, so that the rest can stay behind branches.
  float e=clamp(.35*(length(dFdx(p))+length(dFdy(p))),.0002,.02),x=abs(p.x);
  const vec3 ink=vec3(.118,.118,.137),deep=vec3(.062,.108,.352),cool=vec3(.274,.588,.870),mid=vec3(.176,.430,.770),hot=vec3(.830,.196,.156);
  if(min(b.r,b.b)<.9)return b;
  bool left=p.x>0.;
  if(p.z>.44&&p.y>.7295+max(0.,.72-p.z)*.36&&x<.27){
    // Upper half of the nose, black with letters on the rider's left.
    if(left&&p.y<1.){
      vec2 q=p.xy;
      b=mix(b,ink,ownIn(ownField(q),e));
      vec2 r=q-vec2(.0690,.7920),t=vec2(r.x/.0830,0.);t.y=(r.y-t.x*.0500)/.0600;
      vec2 r2=q-vec2(.1540,.8480),t2=vec2(r2.x/.0830,0.);t2.y=(r2.y-t2.x*.0500)/.0600;
      float k=e/.065;
      b=mix(b,vec3(.92,.92,.935),max(ownIn(ownR(t),k),ownIn(ownR(t2),k)));
      vec2 w=q-vec2(.1870,.8215);w.y=(w.y-w.x*.62)/.0100;w.x=w.x/.0150-w.y*.25;
      b=mix(b,vec3(.92,.92,.935),ownIn(ownWord(w),e/.012));
    }
  }else if(p.z>.54&&p.y>.64&&x>.05){
    // Top of the wing and the flash above it. The rim of the wing stays white.
    if(p.y<.7215+(.721-p.z)*.045){
      vec2 q=vec2(x,p.z);
      if(p.z>.612||x<.232){
        b=mix(b,vec3(.50,.49,.48),ownIn(ownRoot(q),e));
        b=mix(b,left?cool:hot,ownIn(ownTop(q),e));
        b=mix(b,deep,ownIn(ownWedge(q),e));
      }
    }else b=mix(b,deep,ownIn(ownFlash(p.zy),e));
  }
  if(p.z>.12&&p.z<.62&&p.y>.60&&p.y<.7295&&x>.20){
    b=mix(b,left?hot:mid,ownIn(ownStripe(p.zy),e));
    b=mix(b,deep,ownIn(ownBand(p.zy),e));
  }
  if(!left&&p.z>.29&&p.z<.49&&p.y<.66&&p.y>.56&&x>.20){
    // Three gills, wider than a line and bent at their lower end.
    vec2 q=p.zy;
    float d=min(min(ownLine(q,vec2(.3135,.6440),vec2(.3570,.5970)),ownLine(q,vec2(.3570,.5970),vec2(.3510,.5780))),
      min(min(ownLine(q,vec2(.3705,.6410),vec2(.4020,.6060)),ownLine(q,vec2(.4020,.6060),vec2(.3970,.5925))),ownLine(q,vec2(.4290,.6340),vec2(.4590,.6145))));
    b=mix(b,vec3(.72,.72,.74),ownIn(d-.0085,e));
    b=mix(b,vec3(.012),ownIn(d-.0058,e));
  }
  if(!left&&p.z>.33&&p.z<.51&&p.y<.60&&p.y>.49){
    // Small letters under the gills, falling toward the front.
    vec2 q=p.zy-vec2(.3560,.5600);q.y+=q.x*.40;
    vec2 t=vec2(q.x/.0600,q.y/.0230);t.x-=t.y*.16;
    vec2 t2=t-vec2(1.04,0.);
    b=mix(b,ink,max(ownIn(ownR(t),e/.03),ownIn(ownR(t2),e/.03)));
    vec2 w=vec2((q.x-.018)/.0125,(q.y-.0275)/.0080);w.x-=w.y*.2;
    b=mix(b,ink,ownIn(ownWord(w),e/.010));
  }
  if(p.z<-.58&&x>.15){
    float c=dot(p.zy,vec2(-.53,.85));
    vec3 a=mix(left?mid:hot,deep,smoothstep(1.1455-e,1.1455+e,c));
    b=mix(b,mix(a,left?hot:mid,smoothstep(1.1725-e,1.1725+e,c)),ownIn(ownTail(p.zy),e));
  }
  if(p.y>.90&&p.z>.05&&p.z<.36&&x<.16){
    // Three colors on the cover ahead of the filler cap, and its seam.
    vec2 q=p.xz,s=vec2(x,p.z);
    float c=p.x+(p.z-.25)*.55;
    vec3 a=mix(hot,deep,smoothstep(-.022-e,-.022+e,c));
    b=mix(b,mix(a,mid,smoothstep(.024-e,.024+e,c)),ownIn(ownTank(q),e));
    b=mix(b,vec3(.10),max(ownGap(s,vec2(.150,.202),vec2(.090,.108),e),max(ownGap(s,vec2(.090,.108),vec2(.056,.198),e),ownGap(s,vec2(.056,.198),vec2(0.,.213),e))));
  }
  return b;
}
vec4 lamp(vec3 b,vec2 uv,vec3 p){
  float u=uv.x,v=uv.y,e=max(max(fwidth(u),fwidth(v)),.004);
  if(p.z<0.){
    // Clear arrow behind, a red light inside it.
    float edge=min(min(v,1.-v)*.029,min(u,1.-u)*.0755);
    float core=smoothstep(.10,.16,u)*(1.-smoothstep(.90,.95,u))*(1.-smoothstep(.22,.30,abs(v-.5)));
    vec3 c=mix(vec3(.50,.51,.53)+.12*step(.5,fract(u*9.)),vec3(.88,.07,.05),core);
    return vec4(mix(vec3(.12),c,smoothstep(.0008,.0022,edge)),.12+.55*core);
  }
  // Dark glass, a round lens near the inner end, and a line of light that runs
  // along the lower edge and up the outer one.
  float r=length(vec2((u-.60)*.125,(v-.60)*.052));
  vec3 c=vec3(.040,.043,.050)+vec3(.05)*smoothstep(.2,1.,v)*u;
  c=mix(c,vec3(.17,.18,.20),smoothstep(.0205+.0010,.0205-.0010,r));
  c=mix(c,vec3(.050,.056,.070)+vec3(.30,.33,.38)*smoothstep(.013,.002,length(vec2((u-.57)*.125,(v-.70)*.052))),smoothstep(.0172+.0008,.0172-.0008,r));
  float low=(1.-smoothstep(.034,.034+e,abs(v-.115)))*smoothstep(.06,.06+e,u)*(1.-smoothstep(.93,.93+e,u));
  float high=(1.-smoothstep(.008,.008+e,abs(u-.93)))*smoothstep(.08,.08+e,v)*(1.-smoothstep(.80,.80+e,v));
  float light=max(low,high);
  return vec4(mix(c,vec3(.96,.98,1.),light),max(.06,.92*light));
}`;
