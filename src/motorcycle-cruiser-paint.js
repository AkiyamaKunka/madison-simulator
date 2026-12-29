// Paint and lamps of the chrome cruiser, drawn for this game: thin red lines
// on dark red metallic, a round silver ornament with four bars on each side
// of the tank, and lamps that shine as rings. p is the place on the machine.
export const paint=`
float ownLine(vec2 p,vec2 a,vec2 b){vec2 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
// Seen from the side the lines are drawn in z and y. Where one runs straight up,
// it crosses over the middle to the other side.
float ownStripe(vec2 q,float x){
  float d=9.;
  if(q.x>.5){
    d=min(ownLine(q,vec2(1.05,.596),vec2(.738,.596)),min(ownLine(q,vec2(.738,.596),vec2(.717,.606)),ownLine(q,vec2(.717,.606),vec2(.702,.626))));
    d=min(d,ownLine(q,vec2(.702,.626),vec2(.698,.70)));
  }else if(q.x<-.5){
    d=min(ownLine(q,vec2(-.55,.679),vec2(-.900,.679)),min(ownLine(q,vec2(-.900,.679),vec2(-.926,.689)),ownLine(q,vec2(-.926,.689),vec2(-.942,.712))));
    d=min(d,ownLine(q,vec2(-.942,.712),vec2(-.946,.78)));
  }else if(q.y>.77&&x>.012){
    d=min(ownLine(q,vec2(.36,.801),vec2(.291,.801)),min(ownLine(q,vec2(.291,.801),vec2(.274,.814)),ownLine(q,vec2(.274,.814),vec2(.257,.843))));
    d=min(d,min(ownLine(q,vec2(.257,.843),vec2(.236,.859)),ownLine(q,vec2(.236,.859),vec2(.205,.8635))));
    d=min(d,min(ownLine(q,vec2(.205,.8635),vec2(.120,.8450)),ownLine(q,vec2(.120,.8450),vec2(.020,.8070))));
    d=min(d,min(ownLine(q,vec2(.020,.8070),vec2(-.012,.7935)),min(ownLine(q,vec2(-.012,.7935),vec2(-.032,.7930)),ownLine(q,vec2(-.032,.7930),vec2(-.042,.83)))));
  }
  return d;
}
vec3 livery(vec3 b,vec3 p){
  float x=abs(p.x),d=ownStripe(p.zy,x);
  float e=max(fwidth(d),.0003);
  // A line thinner than a pixel becomes paler, not wider.
  b=mix(b,vec3(.66,.13,.11),(1.-smoothstep(.0011,.0011+e,d))*min(1.,.0030/e)*.9);
  // The ornament. Everything is worked out before the branch, for even edges.
  const vec3 silver=vec3(.82,.83,.84),ink=vec3(.045,.045,.05);
  vec2 q=p.zy-vec2(.208,.7885);
  float r=length(q),s=-q.x,low=-.0275+.03*s,t=(q.y-low)/(.0300-.225*s-low),wave=abs(fract(t*4.)-.5)*2.;
  // The lower a bar, the earlier it ends.
  float bar=within(s,.026,.108+.016*floor(clamp(t,0.,.99)*4.))*within(t,0.,1.)*within(wave,-1.,.74);
  float all=within(r,-1.,.0370),ring=within(r,.0235,.0325);
  if(x>.13&&s<.2&&s>-.1&&p.y<.84){
    b=mix(b,silver,bar);
    b=mix(b,mix(silver,ink,ring),all);
  }
  return b;
}
// The colour, and how much it shines by itself.
vec4 lamp(vec3 b,vec2 uv,vec3 p){
  vec2 q=uv*2.-1.;float r=length(q);
  if(p.z<0.){
    // Clear glass in a ring of red light.
    float ring=within(r,.70,.93),cells=.5+.5*sin(q.x*23.)*sin(q.y*23.);
    vec3 c=mix(vec3(.16,.13,.13),vec3(.40,.35,.35),cells*(1.-r));
    c=mix(c,vec3(.95,.11,.07),ring);
    return vec4(mix(c,vec3(.03),within(r,.93,9.)),.15+.75*ring);
  }
  if(abs(p.x)>.2){
    float ring=within(r,.66,.90),spokes=.5+.5*sin(atan(q.y,q.x)*12.);
    vec3 c=mix(vec3(.42,.43,.45),vec3(.80,.81,.83),spokes*smoothstep(.15,.6,r));
    c=mix(c,vec3(1.,.76,.40),ring);
    return vec4(mix(c,vec3(.05),within(r,.92,9.)),.20+.6*ring);
  }
  // The big lamp: a ring of light with a tab on each side, black inside it and
  // an upright oval lens with a bright bar.
  vec2 a=abs(q);
  float ring=within(r,.83,.94),tab=within(a.x,.60,.86)*within(a.y,-1.,.085-.10*(.86-a.x));
  float shine=max(ring,tab),oval=length(q/vec2(.475,.615)),inside=within(oval,-1.,1.);
  vec3 c=mix(vec3(.030,.031,.034),vec3(.11,.115,.12),within(r,.70,.80)+within(oval,1.,1.09));
  float cut=.5+.5*sin(q.x*30.)*sin(q.y*24.+1.);
  vec3 glass=mix(vec3(.42,.45,.49),vec3(.97,.98,1.),smoothstep(1.15,.10,length((q-vec2(0.,.24))/vec2(.44,.36))));
  glass=mix(glass,vec3(.80,.85,.92),smoothstep(1.,.2,length((q+vec2(0.,.27))/vec2(.38,.26)))*.8);
  glass*=.80+.24*cut;
  // Two round projectors behind the glass, a chrome bar between them.
  glass=mix(glass,vec3(.10,.11,.13),.8*within(length(q-vec2(0.,.25)),.115,.145)+.8*within(length(q+vec2(0.,.27)),.10,.13));
  float bar=within(a.y,-1.,.050+.05*a.x);
  glass=mix(glass,mix(vec3(.25,.27,.30),vec3(.95,.97,.98),smoothstep(-.06,.05,q.y)),bar);
  c=mix(c,glass,inside);
  c=mix(c,vec3(1.,1.,.98),shine);
  c=mix(c,vec3(.05),within(r,.965,9.));
  return vec4(c,max(.85*shine,.42*inside*(1.-bar)));
}`;
