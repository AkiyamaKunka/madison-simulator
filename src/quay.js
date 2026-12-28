import {closeSurface} from './closeup.js';
import {physicallyBased} from './surface.js';
import {Batch,shade,unit} from './mesh.js';
import {random,PI} from './geo.js';
import {waterline,deckLevel,topOfStairs,lowerStart,lowerFlight,seats,stepRun,
  flights,center,stageRadius,arc} from './waterfront.js';
import {common,relief,material,objVert} from './light.js';

// Lake-facing stone darkens where it is regularly wet. Give the cut blocks
// independent end joints, beveled nosing and a narrow shadow at the rear.
const paving=common+relief+physicallyBased+closeSurface+`
varying vec3 vP,vN,vColor;
varying vec2 vUv;
varying float vTile;
float crack(float x,float w){
  float span=fwidth(x)*.63+.0001;
  return 1.-smoothstep(w-span,w+span,abs(fract(x-.5)-.5));
}
void main(){
  vec3 N=normalize(vN),V=normalize(cameraPosition-vP);
  vec2 p=vP.xz;
  float id=floor(vTile+.5);
  float tile=dot(p,vec2(.98116,.19318));
  float ripple=tex(31.,p*.159+vP.y*.077).r-.5;
  float value=1.;
  vec3 col;
  float grain=0.,wet=0.;
  vec2 matUV=vec2(0.);
  bool face=id==1.||id==4.;
  if(id==3.){
    vec2 grid=mat2(.99982,-.018,.018,.99982)*p/1.817;
    vec3 sand=tex(37.,grid).rgb;
    matUV=grid;
    vec3 fine=tex(2.,p*.726+ripple*.046).rgb;
    vec2 castUV=p/1.469+ripple*.035;
    vec4 slab=closeSample(5.,castUV,vP,N,.004);
    fine=mix(fine,slab.rgb,.766);
    float j=max(crack(grid.x,.0037),crack(grid.y,.0037));
    float grout=max(crack(grid.x,.0118),crack(grid.y,.0118));
    col=mix(vec3(.73,.718,.663),mix(sand,fine,.25),.885)*vec3(1.047,1.039,1.021);
    grain=dot(fine,vec3(.3,.59,.11))-j*.42-grout*.24;
    value=(.962+.068*hash12(floor(grid))+.08*ripple)*(1.-.32*j-.082*grout);
  }else{
    vec2 uv=face?vec2(tile*.475,vP.y*.61):p*.514;
    vec3 worn=tex(37.,uv+.019*ripple).rgb;
    matUV=uv*.87+.181;
    vec3 rough=tex(5.,uv*.87+.181).rgb;
    vec3 fine=tex(10.,uv*.469).rgb;
    bool shore=id<=2.;
    col=mix(worn,mix(rough,fine,.53),shore?.52:.33);
    col*=shore?vec3(.918,.913,.893):vec3(1.048,1.044,1.028);
    grain=worn.g+rough.r*.62;
    float crest=min(vUv.x,1.-vUv.x);
    float edge=smoothstep(.0007,.0037+fwidth(vUv.x)*.53,crest);
    float cavity=smoothstep(-.015,.072,vUv.y);
    value=(.68+.32*edge)*(.84+.16*cavity);
    if(!face)value*=.821+.179*smoothstep(.0,.148,1.-vUv.y);
    if(shore){
      float wetLine=.238+(.38-col.g)*.427+.133*ripple;
      wet=1.-smoothstep(wetLine-.198,wetLine+.125,vP.y);
      float stain=(1.-smoothstep(.45,.675,col.g+.18*ripple))*.57+.08;
      col=mix(col,vec3(.31,.305,.29)*(.731+grain*.418),stain*(face?.82:.43));
      col=mix(col,col*vec3(.571,.694,.487),wet);
      float lichen=smoothstep(.52,.785,grain*.617+ripple*.99)*(.15+.65*wet);
      col=mix(col,vec3(.264,.337,.094),lichen);
    }
  }
  col*=value*vColor;
  float d=length(cameraPosition-vP);
  float sh=visibility(vP,N);
  float nearStone=1.-smoothstep(8.,31.,d);
  vec4 micro=properties(id==3.?0.:5.,matUV);
  float gloss=mix(.481,.977,wet);
  float rough=mix(min(.86,micro.b),.313,wet);
  N=texturedNormal(vP,N,matUV,micro.xy,nearStone*(id==3.?.934:.65));
  if(id==3.&&nearStone>.0){
    vec2 castUV=p/1.469+ripple*.035;
    vec4 grainProperties=properties(21.,castUV);
    N=texturedNormal(vP,N,castUV,grainProperties.xy,nearStone*.569);
    rough=mix(rough,grainProperties.b,.428*nearStone);
  }
  N=surfaceNormal(vP,N,grain,nearStone*.0098);
  vec3 result=daylight(col,N,vP,sh,rough,.421+micro.a*.579,gloss);
  vec3 reflected=reflect(-V,N);
  float fres=pow(1.-sat(dot(V,N)),4.);
  result+=fres*(.019+wet*.185)*skybox(reflected);
  result+=vec3(1.,.88,.704)*pow(sat(dot(reflected,sun)),43.)*sh*(.034+wet*.23);
  gl_FragColor=vec4(fogged(result,vP),1.);
}`;

const up=[0,1,0];
function horizontal(b,x,X,z,Z,c,C,y,k,kind=3){
  b.quad([x,y,z],[X,y,Z],[X,y,C],[x,y,c],k,kind,1,1,0,0,up)
}
function face(b,x,X,z,Z,lo,hi,k,kind=4){
  const h=.011,zn=unit([Z-z,0,x-X]);
  b.quad([x,lo,z],[X,lo,Z],[X,hi-h,Z],[x,hi-h,z],k,kind,1,1,0,0,zn);
  b.quad([x,hi-h,z],[X,hi-h,Z],[X,hi,Z+h],[x,hi,z+h],
    shade(k,1.097),kind,1,1,0,0,unit([zn[0],1.07,zn[2]]));
}
function stair(b,x,X,z,Z,y,top,count,run,k){
  for(let j=0;j<count;j++){
    const lo=y+(top-y)*j/count,hi=y+(top-y)*(j+1)/count;
    const a=z+j*run,c=Z+j*run;
    face(b,x,X,a,c,lo,hi,shade(k,.87));
    horizontal(b,x,X,a+.011,c+.011,a+run,c+run,hi,k,5)
  }
}
function seatWall(b,x,X,z,Z,k){
  let low=-.421;
  for(let i=0;i<3;i++){
    const a=z+i*stepRun,c=Z+i*stepRun;
    face(b,x,X,a,c,low,seats[i],shade(k,.898),1);
    horizontal(b,x,X,a+.011,c+.011,a+stepRun,c+stepRun,seats[i],k,2);
    low=seats[i]
  }
  face(b,x,X,z+3*stepRun,Z+3*stepRun,low,deckLevel,k,1)
}
function pavingSection(b,x,X,r){
  const z=waterline(x),Z=waterline(X);
  const stone=shade(0xf8f7f5,.911+.153*r());
  seatWall(b,x,X,z,Z,stone);
  const mid=(x+X)*.5;
  const plaza=mid>8&&mid<64;
  const curved=plaza&&Math.abs(mid-center)<stageRadius;
  const base=q=>!plaza?mid<8?waterline(q)+6.4:10.22:curved?arc(q):lowerStart(q);
  const a=base(x),c=base(X),white=0xffffff;
  horizontal(b,x,X,z+stepRun*3+.011,Z+stepRun*3+.011,a,c,deckLevel,white);
  if(!plaza)return;
  const {n,run}=lowerFlight;
  if(curved)face(b,x,X,a,c,deckLevel,topOfStairs,0xd1c6b5);
  else stair(b,x,X,a,c,deckLevel,topOfStairs,n,run,stone);
  let y=topOfStairs;
  let start=a+(curved?0:n*run),end=c+(curved?0:n*run);
  for(const f of flights){
    horizontal(b,x,X,start,end,f.z,f.z,y,white);
    stair(b,x,X,f.z,f.z,y,f.top,f.n,f.run,stone);
    start=end=f.z+f.n*f.run;y=f.top
  }
  horizontal(b,x,X,start,end,40.01,40.01,4.26,white);
}
// The return walls seal the edge of each landing at a change of grade.
function returnWall(b,w,x,z,Z){
  const n=Math.ceil((Z-z)/.12);
  for(let i=0;i<n;i++){
    const a=z+(Z-z)*i/n,c=z+(Z-z)*(i+1)/n;
    const l=w.altitude(x-.008,(a+c)*.5),r=w.altitude(x+.008,(a+c)*.5);
    if(Math.abs(l-r)<.005)continue;
    const lo=Math.min(l,r)-.045,hi=Math.max(l,r);
    b.quad([x,lo,a],[x,lo,c],[x,hi,c],[x,hi,a],0xddd9cc,4,1,1,0,0,[l>r?1:-1,0,0])
  }
}
export function shorePaving(group,w,light){
  const b=new Batch(),r=random(8473);
  const xs=[-24,8,center-stageRadius,center+stageRadius,55.7,64,66.4,83.4,95.1,114.5,124.9,140.8,144];
  for(let j=1;j<xs.length;j++){
    const a=xs[j-1],d=xs[j]-a;
    const arcPart=j===3;
    const count=arcPart?28:Math.max(1,Math.round(d/(j>4?1.38:2.08)));
    const point=i=>arcPart?center-stageRadius*Math.cos(i*PI/count):a+d*i/count;
    for(let i=0;i<count;i++)pavingSection(b,point(i),point(i+1),r)
  }
  for(const x of [8,64])returnWall(b,w,x,waterline(x),40);
  for(const x of [-24,144])returnWall(b,w,x,waterline(x),waterline(x)+9);
  for(const x of [center-stageRadius,center+stageRadius])returnWall(b,w,x,lowerStart(x),lowerStart(x)+4.5);
  const shader=material(light.u,objVert,paving);
  const m=b.mesh(shader);m.name='Granite seating steps and level promenades';
  group.add(m)
}
