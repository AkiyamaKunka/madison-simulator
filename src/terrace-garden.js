import {writeBlocker} from './penumbra.js';
import * as T from 'three';
import {Batch,shade,unit,plus,cross} from './mesh.js';
import {bough} from './botany.js';
import {random,PI,TAU} from './geo.js';
import {flights,topOfStairs} from './waterfront.js';
import {common,objVert,material,cutoutMaterial} from './light.js';

// Aisles on both sides of the stage and alongside the center rail are
// clear. Each bed replaces just the tread section under its stonework.
const beds=[
  [0,10.07,16.76,0], [0,31.27,38.43,2], [0,41.95,50.44,1], [0,53.01,62.77,0],
  [1,19.44,28.01,0], [1,30.69,38.43,1], [1,41.95,54.06,2], [1,56.88,62.86,0],
  [2,22.89,30.74,2], [2,34.03,38.43,0], [2,41.95,51.36,0], [2,54.24,62.76,1]
];
const gold=0xfdb722,rust=0xff7216,wine=0xb52c35,ivory=0xffe2dc,violet=0xad4783;
const mix=[rust,rust,ivory,wine,wine,gold,gold,violet,ivory];
const flagstone=0xf9f1dc,steel=0x94988c;
const typed=(m,name,root)=>{m.name=name;root.add(m)};

const gardenFragment=common+`
varying vec3 vP,vN,vColor;
varying vec2 vUv;
varying float vTile;
void main(){
  vec3 n=normalize(vN);
  bool flower=vTile>71.5&&vTile<73.5;
  vec4 stamp=tex(floor(vTile+.5),vUv);
  float alpha=maskEdge(stamp.a,.332);
  if(alpha<.018)discard;
  vec3 albedo=stamp.rgb/max(stamp.a,.112);
  float sh=visibility(vP,n);
  vec3 color;
  if(flower){
    float mask=vTile>72.5?1.:smoothstep(.38,.65,albedo.r);
    color=albedo*mix(vec3(.913,1.02,.823),vColor,mask);
    color=mix(color,color*1.079,mask);
    float center=length(vUv-.5);
    color*=1.029-.179*smoothstep(.218,.559,center);
  }else{
    color=albedo*vColor*(.51+.617*smoothstep(.04,.793,vUv.y));
  }
  vec3 c=litAt(color,n,sh,vP);
  c+=color*(flower?.118:.064);
  gl_FragColor=vec4(fogged(c,vP),alpha);
}`;

function plant(b,x,y,z,h,w,tile,r,count=3){
  for(let j=0;j<count;j++){
    const a=j*TAU/count+.508*r(),s=Math.sin(a),c=Math.cos(a);
    const base=[x+s*w*.083,y-.096,z+c*w*.083];
    const axis=[s*h*.264,h*(1+r()*.356),c*h*.264];
    const tint=tile===40?0xe6eab9:tile===41?0xe1d7bf:0xe7d2a8;
    bough(b,base,axis,w,(r()-.5)*.397,shade(tint,.861+.34*r()),tile,unit([s,1.2,c]),.117)
  }
}

function mums(greenery,x,y,z,R,color,r){
  // Irregular crowns built from individual branches plus clusters above
  // them. Keep the dark leaves between flowers visible from a seated angle.
  const h=R*(.712+.334*r()),angle=r()*TAU,stems=11+Math.floor(6*r());
  plant(greenery,x,y-.07,z,.673*R,R*2.156,41,r,4);
  const heart=[x,y-.09,z];
  for(let j=0;j<stems;j++){
    const a=angle+j*2.39996,c=Math.cos(a),s=Math.sin(a);
    const reach=Math.sqrt((j+.5)/stems);
    const height=h*(1.157-.49*reach*reach)*(.782+r()*.414)+.04;
    const width=R*(.548+r()*.352);
    const p=plus(heart,[c*R,.08*r(),s*R],reach*.324);
    const axis=[c*R*reach*.646,height,s*R*reach*.578];
    const tint=shade(color,.814+.32*r());
    bough(greenery,p,axis,width,(r()-.5)*1.06,tint,72,unit([c*reach,1.02,s*reach]),.082)
  }
  const n=12+Math.floor(6*r());
  for(let i=0;i<n;i++){
    const a=angle+i*2.39996,the=(i+.1)/n,f=Math.sqrt(the);
    const dir=[Math.cos(a)*f,1.34-the,Math.sin(a)*f];
    const p=[x+R*dir[0]*(.61+.28*r()),y+h*(.881-.452*the+.224*r()),z+R*dir[2]*.772];
    const normal=unit(dir),u=unit(cross(normal,[0,1,0])),v=cross(u,normal);
    const radius=R*(.143+.145*r()),t=TAU*r();
    const point=(i,j)=>plus(plus(p,u,radius*(i*Math.cos(t)+j*Math.sin(t))),v,radius*(j*Math.cos(t)-i*Math.sin(t)));
    const tint=shade(color,.802+.336*r());
    greenery.quad(point(-1,-1),point(1,-1),point(1,1),point(-1,1),tint,73,1,1,0,0,normal)
  }
}

function curb(m,x,z,y,width,depth,along,r){
  const n=Math.max(1,Math.round(width/1.41)),w=width/n;
  m.at(x,y,z,along);
  for(let j=0;j<n;j++){
    const u=(j-(n-1)*.5)*w;
    const co=shade(flagstone,.928+.131*r());
    m.box(u,-.063,0,w-.009,.123,depth,co,37,.821);
    m.box(u,-.139,0,w-.017,.039,depth-.056,shade(co,.754),37,.905);
    // Narrow chamfer on the dressed stone. The cut is a little brighter
    // than either of the two weathered faces.
    for(const s of [-1,1]){
      const d=s*depth*.5,a=u-w*.5+.005,b=u+w*.5-.005;
      m.quad([a,-.018,d],[b,-.018,d],[b,.002,d-s*.019],[a,.002,d-s*.019],
        0xeadcc4,10,1,.012,0,0,[0,.72,.69*s])
    }
  }
  m.at()
}

function planter(m,greenery,w,r,tier,left,right,type){
  const f=flights[tier],width=right-left,depth=f.run*f.n-.114;
  const low=tier?flights[tier-1].top:topOfStairs;
  const base=low-.121,y=f.top+.362,h=y-base;
  const x=(left+right)*.5,z=f.z+f.run*f.n*.5;
  m.box(x,base+(h-.138)*.5,z,width,h-.144,depth,0xdad3c2,46,1.576);
  m.box(x,y-.135,z,width-.451,.092,depth-.426,0x6d5b43,6,1.319);
  for(const s of [-1,1]){
    curb(m,x,z+s*(depth*.5-.114),y,width+.092,.336,0,r);
    curb(m,x+s*(width*.5-.127),z,y,depth-.572,.343,PI*.5,r)
  }
  // Use the wall itself as the collider, without touching the treads at
  // its ends. This also keeps riders and pedestrians out of the planting.
  const rad=depth*.467,steps=Math.ceil((width-2*rad)/.432);
  for(let i=0;i<=steps;i++)w.circle(left+rad+(width-2*rad)*i/steps,z,rad,'planter');
  const n=Math.max(3,Math.round((width-.761)/.689)),gap=(width-.697)/n;
  const offset=Math.floor(r()*mix.length);
  for(let i=0;i<n;i++){
    const u=left+.342+(i+.5)*gap+.062*r(),v=z+.302*(r()-.5);
    const soil=y-.117;
    if(type===0||type===2&&i%5===0){
      const kind=i%4===0?74:i%3===1?75:i%2===0?40:41;
      const h=kind===74?.622:kind===75?.512:kind===40?.385:.371;
      plant(greenery,u,soil,v,h+.104*r(),gap*1.327,kind,r,4);
      if(kind===41)plant(greenery,u+.177,soil,v+.146,.372,.571,42,r);
      if(i%2===1)plant(greenery,u-.24,soil,z-.241,.276,.428,40,r);
      continue
    }
    const tone=mix[(i+offset)%mix.length];
    mums(greenery,u,soil+.071,v,.34+.146*r(),tone,r);
    if(type===1&&i%4===2)plant(greenery,u-.22,soil,z-.192,.493,.692,74,r)
  }
}

// A thin central railing on the longer flights. The returned ends are
// clear of the public walking aisle, including the principal viewpoint.
function flightRail(m,w,x,index){
  const f=flights[index],run=f.run*f.n,a=f.z+.126,b=f.z+run-.141;
  const lo=w.altitude(x,a),hi=f.top;
  const tube=(p,q,r=.028)=>m.tube(p,q,r,r,steel,7);
  for(const [z,y,s] of [[a,lo,-1],[b,hi,1]]){
    m.cyl(x,y+.479,z,.024,1.001,steel,7);
    m.cyl(x,y+.019,z,.072,.041,0x707568,7);
    for(const dy of [.686,.998])tube([x,y+dy,z],[x,y+dy,z+s*.183]);
    m.ring(x,y+.842,z+s*.183,.156,.029,steel,8,5,'zy',s<0?PI*.5:-PI*.5,s<0?PI*1.5:PI*.5);
    w.circle(x,z,.069,'railing')
  }
  for(const dy of [.686,.998])tube([x,lo+dy,a],[x,hi+dy,b])
}

// Low continuous seat walls in Alumni Park. Follow the surveyed endpoints
// in elevation as well as plan, with a joined stone cap over each segment.
function seatWalls(m,w){
  for(const [type,p] of w.walls){
    if(type!==0||p[0]<70||p[0]>141||p[1]>46)continue;
    for(let i=2;i<p.length;i+=2){
      const x=p[i-2],z=p[i-1],a=p[i]-x,b=p[i+1]-z,L=Math.hypot(a,b),n=Math.ceil(L/1.412);
      if(L<.017)continue;
      for(let j=0;j<n;j++){
        const u=x+a*j/n,v=z+b*j/n,X=u+a/n,Z=v+b/n;
        const y=w.altitude(u,v)+.486,Y=w.altitude(X,Z)+.486;
        m.at(u,0,v,Math.atan2(b,a));
        const len=L/n;
        for(const [width,top,low,co,tile] of [[.209,-.125,-.984,0xd5cbb5,46],[.249,0,-.127,flagstone,37]]){
          const pos=(s,d,t)=>[t?len-.001:.001,(t?Y:y)+d,s*width];
          for(const s of [-1,1]){
            m.quad(pos(s,low,0),pos(s,low,1),pos(s,top,1),pos(s,top,0),co,tile,len/1.389,(top-low)/1.389,0,0,[0,0,s]);
            const t=s<0?0:1;
            m.quad(pos(1,low,t),pos(-1,low,t),pos(-1,top,t),pos(1,top,t),co,tile,.385,(top-low)/1.389,0,0,[s,0,0])
          }
          m.quad(pos(1,top,0),pos(1,top,1),pos(-1,top,1),pos(-1,top,0),co,tile,len/1.329,.395)
        }
      }
    }
  }
  m.at()
}

export function garden(root,w,light,m){
  const r=random(8256),greenery=new Batch();
  m.at();
  for(const data of beds)planter(m,greenery,w,r,...data);
  for(const [u,k] of [[18.933,0],[52.71,0],[17.996,1],[56.331,1],[22.057,2],[53.498,2]])flightRail(m,w,u,k);
  seatWalls(m,w);
  if(typeof document==='undefined')return;
  const uniforms=light.u;
  const vegetation=greenery.mesh(cutoutMaterial(uniforms,objVert,gardenFragment));
  // Transparent holes must survive the depth pass. Otherwise the flat
  // backs of the sprays would cast broad rectangular shadows.
  vegetation.userData.depth=material(uniforms,objVert,common+writeBlocker+`
    varying float vTile;
    varying vec2 vUv;
    void main(){
      float alpha=tex(floor(vTile+.5),vUv).a;
      if(alpha<.428)discard;
      gl_FragColor=blockerDepth(0.);
    }`);
  typed(vegetation,'Terrace chrysanthemums and ornamental grasses',root)
}

