// Paint and lamps of the red touring motorcycle for the shader: a silver line
// with a black blade inside it on the fairing, the side case and the trunk,
// the gaps between the panels, the mesh in the side opening and all lamps.
// Points are [z,y] in meters as seen from the side.
const num=v=>{const s=v.toFixed(4).replace(/0+$/,'');return s.endsWith('.')?s+'0':s},at=([a,b])=>`vec2(${num(a)},${num(b)})`;
const steps=(points,make)=>points.slice(1).map((p,i)=>make(at(points[i]),at(p))).join('');
// Distance to a broken line, or to the edge of an area, then below zero inside.
const line=(name,points)=>`float ${name}(vec2 p){float d=9.;${steps(points,(a,b)=>`d=min(d,ownTo(p,${a},${b}));`)}return d;}`;
const area=(name,points)=>`float ${name}(vec2 p){float d=9.,s=1.;${steps([...points,points[0]],(a,b)=>`ownEdge(p,${a},${b},d,s);`)}return d*s;}`;

const nose=[[.184,.876],[.284,.898],[.378,.914],[.483,.919],[.577,.897],[.686,.869],[.715,.854],[.745,.822],[.718,.790],[.636,.719],[.554,.643],[.513,.621],[.378,.617],[.170,.618]];
const noseIn=[[.184,.876],[.354,.876],[.554,.866],[.624,.857],[.668,.844],[.693,.819],[.665,.784],[.612,.731],[.536,.673]];
const box=[[-1.191,.569],[-1.083,.668],[-1.060,.676],[-.786,.665],[-.760,.653],[-.683,.548],[-.692,.539],[-.862,.487],[-1.037,.434],[-1.066,.436],[-1.261,.475]];
const boxIn=[[-.809,.650],[-.758,.547],[-.920,.493],[-1.042,.455],[-1.165,.471]];
const top=[[-1.366,.843],[-1.205,.837],[-1.099,.837],[-1.041,.840],[-1.016,.849],[-.901,.978],[-1.041,.972],[-1.205,.960],[-1.246,.942],[-1.325,.886]];
const topIn=[[-1.304,.853],[-1.205,.853],[-1.064,.860],[-1.046,.872],[-.967,.963]];
const back=a=>[...a].reverse();

export const paint=`
float ownTo(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
void ownEdge(vec2 p,vec2 a,vec2 b,inout float d,inout float s){
  d=min(d,ownTo(p,a,b));
  if((a.y>p.y)!=(b.y>p.y)&&p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)s=-s;
}
${line('ownNose',nose)}
${line('ownNoseIn',noseIn)}
${area('ownNoseBlade',[...nose.slice(1,11),...back(noseIn.slice(1))])}
${line('ownBox',box)}
${line('ownBoxIn',boxIn)}
${area('ownBoxBlade',[...box.slice(4),...back(boxIn)])}
${line('ownTop',top)}
${line('ownTopIn',topIn)}
${area('ownTopBlade',[...top.slice(0,6),...back(topIn)])}
${area('ownHollow',[[-.522,.543],[-.560,.532],[-.592,.472],[-.578,.462],[-.538,.496]])}
${line('ownLid',[[-.885,1.036],[-1.05,1.030],[-1.165,1.012],[-1.283,.956],[-1.402,.863],[-1.440,.858]])}
${line('ownPocket',[[0,0],[.108,.004],[.122,.020],[.130,.080],[.124,.098],[.100,.105]])}
${line('ownFuel',[[0,-.015],[.060,-.020],[.075,-.036],[.072,-.054],[.045,-.110],[.022,-.130],[0,-.134]])}
const vec3 ownInk=vec3(.052,.052,.055),ownSilver=vec3(.56,.545,.535),ownSeam=vec3(.045,.008,.014);
// A line of the given half width that fades instead of flickering far away.
float ownStroke(float d,float e,float w){return (1.-smoothstep(w-e,w+e,d))*min(1.,w/e*1.2);}
vec3 livery(vec3 b,vec3 p){
  float x=abs(p.x);
  vec2 q=p.zy;
  vec2 w=fwidth(q);float e=max((w.x+w.y)*.6,.0004);
  if(b.r<.25){ // mesh in the side opening
    vec2 h=q*mat2(.92,.39,-.39,.92)/vec2(.0165,.0110),c=vec2(h.x+.5*mod(floor(h.y),2.),h.y);
    c=abs(fract(c)-.5);
    float rib=smoothstep(.30,.42,max(c.y,c.x*.86+c.y*.5)),far=smoothstep(.0015,.006,e);
    return mix(b*mix(.35,1.9,rib),b*.9,far);
  }
  if(q.x>.05&&q.y>.56&&x>.13){
    if(q.y<.96&&q.x<.78){
      float black=(1.-smoothstep(-e,e,ownNoseBlade(q)))*smoothstep(.375,.415,q.x+.6*(q.y-.90))*smoothstep(.690,.750,q.y);
      b=mix(b,ownInk,black);
      b=mix(b,ownSilver,max(ownStroke(ownNose(q),e,.0021),ownStroke(ownNoseIn(q),e,.0018)));
    }
    if(q.y>.96&&q.x>.50&&x<.27)b=mix(b,ownSilver,ownStroke(ownTo(vec2(x,p.z),vec2(.226,.50),vec2(.186,.75)),max(fwidth(x),.0004),.0014));
  }else if(q.x<-.45&&q.x>-.70&&x>.24&&q.y<.72&&(x<.37||q.x>-.645)){ // hollow in the cover and the gap to the case
    b=mix(b,ownInk,1.-smoothstep(-e,e,ownHollow(q)));
    b=mix(b,ownSeam,step(.365,x)*smoothstep(-.6425-e,-.6425+e,q.x)*(1.-step(-.6405,q.x)));
  }else if(q.x<-.55&&q.y<.70&&x>.36&&q.x>-1.27){
    float black=(1.-smoothstep(-e,e,ownBoxBlade(q)))*(1.-smoothstep(.615,.650,q.y))*smoothstep(-1.21,-1.08,q.x);
    b=mix(b,ownInk,black);
    b=mix(b,ownSilver,max(ownStroke(ownBox(q),e,.0021),ownStroke(ownBoxIn(q),e,.0018)));
  }else if(q.x<-.80&&q.y>.70){
    if(x>.17&&q.y<1.0){
      float black=(1.-smoothstep(-e,e,ownTopBlade(q)))*(1.-smoothstep(.930,.965,q.y))*smoothstep(-1.24,-1.09,q.x);
      b=mix(b,ownInk,black);
      b=mix(b,ownSilver,max(ownStroke(ownTop(q),e,.0021),ownStroke(ownTopIn(q),e,.0018)));
    }
    b=mix(b,ownSeam,ownStroke(ownLid(q),e,.0022));
  }else if(q.x<-1.09&&q.y<.70){ // the lid of the side case, seen from behind
    b=mix(b,ownSeam,ownStroke(min(ownTo(vec2(x,p.y),vec2(.368,.70),vec2(.350,.56)),ownTo(vec2(x,p.y),vec2(.350,.56),vec2(.318,.44))),max(fwidth(x),.0004),.0016));
  }
  if(x<.14&&q.x<.112&&q.x>-.145&&q.y>.80){ // two lids on the middle
    vec2 s=vec2(x,p.z);
    b=mix(b,ownSeam,ownStroke(min(ownPocket(s),ownFuel(s)),max((fwidth(p.x)+fwidth(p.z))*.6,.0004),.0014));
  }
  return b;
}
vec4 lamp(vec3 b,vec2 uv,vec3 p){
  float u=uv.x,v=1.-uv.y;
  const vec3 ink=vec3(.030,.032,.038),clear=vec3(.80,.84,.90);
  if(p.z<0.){ // rear: red with a clear bar in it
    float e=max(fwidth(v),.01),rim=smoothstep(.02,.02+e,u)*smoothstep(.03,.03+e,v)*(1.-smoothstep(.95,.95+e,v));
    float bar=within(v,.34,.50)*within(u,.16,.62),rows=.80+.20*step(.5,fract(u*12.)),light=within(v,.60,.88)*within(u,.06,.86);
    vec3 c=mix(vec3(.46,.035,.045),vec3(.80,.075,.065)*rows,light);
    c=mix(c,mix(vec3(.55,.42,.42),vec3(.86,.80,.80),step(.5,fract(u*22.))),bar*.8);
    return vec4(mix(vec3(.16,.012,.018),c,rim),.10+.38*light);
  }
  if(p.y<.6){ // round lamp in the engine cover
    float r=length(uv-.5)*2.,e=max(fwidth(r),.02);
    float cell=.75+.25*step(0.,sin(uv.x*30.))*step(0.,sin(uv.y*30.)),lens=1.-smoothstep(.74-e,.74+e,r);
    return vec4(mix(mix(ink,clear*.75,within(r,.80,.98)),clear*cell,lens),.10+.55*lens*(1.-r*.4));
  }
  if(p.y>1.03||abs(p.x)>.33){ // turn signal in the mirror: clear, amber inside
    float e=max(fwidth(v),.01),rim=smoothstep(.03,.03+e,v)*(1.-smoothstep(.95,.95+e,v));
    float slat=.50+.30*smoothstep(.2,.8,abs(fract(v*5.)-.5)*2.);
    vec3 c=mix(clear*slat,vec3(.80,.56,.24),.28*within(v,.30,.70)*within(u,.12,.88));
    return vec4(mix(ink,c,rim),.08*rim);
  }
  // Headlamp, u from the middle outward: clear cells with small lenses, a bright
  // wedge that starts at the nose, and a light bar along the lower edge.
  float e=max(fwidth(v),.008),wide=max(fwidth(u),.004),split=.45+.12*u;
  float open=smoothstep(.085,.085+wide,u)*(1.-smoothstep(.975-wide,.975,u))*smoothstep(.03,.03+e,v)*(1.-smoothstep(.95,.95+e,v));
  float far=smoothstep(.012,.035,wide),h=(v-split)/(.95-split),k=(u-.27)*7.2+.5*h;
  vec2 c=vec2(fract(k)-.5,h-.46);
  float cell=within(c.x,-.44,.44)*step(0.,k)*step(k,4.7),lens=(1.-smoothstep(.13,.21,length(c*vec2(1.,.62))))*cell;
  vec3 facet=mix(vec3(.15,.16,.18),vec3(.50,.53,.57),smoothstep(-.3,.45,c.y+.45*c.x*sign(sin(u*61.+3.*floor(k)))));
  vec3 col=mix(vec3(.10,.105,.115),facet,cell*step(split,v));
  col=mix(col,vec3(.30,.32,.35),step(split,v)*far);
  col=mix(col,vec3(1.,1.,.98),lens*step(split,v));
  float glow=lens*step(split,v)*.70;
  float ribs=within(v,.24,split-.04)*within(u,.34,.80);
  col=mix(col,mix(mix(vec3(.12,.13,.145),vec3(.52,.55,.59),smoothstep(.2,.9,abs(fract(u*27.)-.5)*2.)),vec3(.28,.30,.33),far),ribs);
  float line=split-.012,edge=within(v,line-.115*(1.-smoothstep(.08,.62,u)),line)*(1.-smoothstep(.60,.66,u));
  col=mix(col,vec3(.86,.88,.90),edge);
  float bar=within(v,.085,.165)*within(u,.17,.93)+within(v,.085,.27)*within(u,.17,.19);
  col=mix(col,vec3(.97),min(bar,1.));glow=max(glow,min(bar,1.)*.55);
  // Glossy black where both lamps meet.
  return vec4(mix(mix(ink,vec3(.13,.135,.145),step(u,.06)),col,open),max(.03,glow*open));
}`;
