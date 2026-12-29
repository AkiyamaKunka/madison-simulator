// Parts of the motorcycle's front end that both views share: the one from
// outside (motorcycle-body.js) and the one from the seat (motorcycle-cockpit.js).
// Each function draws into a Shape. Level 0 is the cheapest, 2 is for a machine
// close by and 3 for the parts right under the rider's eyes.
import * as T from 'three';
import {shell,net,whole,loft,solid,block,both,rod,sweep,size,fork,stem,grips,gripRadius,curve,
  paint,plastic,metal,rubber,steel,shellPaint,mirror,clear,visor,red,charcoal,black,bright} from './motorcycle-shape.js';
import {vec,unit,cross,plus} from './mesh.js';
import {TAU,clamp} from './geo.js';

// A turn about a line through p, and the turn of the bars about the steering
// head, which leans back with the fork. Positive angles steer to the left.
const post=new T.Vector3(0,Math.cos(size.rake),-Math.sin(size.rake)),foot=new T.Vector3(0,.3,stem(.3)),turn=new T.Quaternion();
export const about=(m,p,q)=>m.makeRotationFromQuaternion(q).setPosition(p.clone().sub(p.clone().applyQuaternion(q)));
export const steering=(m,angle)=>about(m,foot,turn.setFromAxisAngle(post,clamp(angle,-size.lock,size.lock)));

const side=(s,rows)=>rows.map(r=>r.map(([x,y,z])=>[s*x,y,z]));
// Smooth panels from a few rows of points: on both sides, or across the middle.
export function panels(m,level){
  const along=level>1?3:1,across=level>1?2:1;
  // Half the rows are enough across the street.
  const thin=rows=>level?rows:rows.filter((_,i)=>i%2===0||i===rows.length-1);
  const panel=(rows,color,id,about,more={})=>both(s=>
    shell(m,...net(side(s,thin(rows)),more.across??across,more.along??along),color,id,{crease:1,...more,about:[s*about[0],about[1],about[2]]}));
  const middle=(rows,color,id,about,more={})=>shell(m,...net(whole(rows),more.across??across,more.along??along),color,id,{crease:1,...more,about});
  return {thin,panel,middle}
}

// The nose cowl, from the lamp mask up to the foot of the screen.
export const brow=[[0,.840,.872],[.052,.846,.859],[.106,.853,.820],[.154,.852,.756],[.196,.830,.676]];
const cowl=[brow,
  [[0,.892,.822],[.060,.892,.810],[.120,.884,.770],[.172,.862,.704],[.219,.822,.616]],
  [[0,.947,.742],[.066,.942,.731],[.128,.923,.697],[.186,.884,.640],[.240,.806,.556]]];
// The shoulder runs on from the cowl to a point above the engine. Its last
// column is the long line that the flank hangs from.
const shoulder=[
  [[.128,.923,.697],[.158,.907,.669],[.186,.884,.640],[.240,.806,.556]],
  [[.150,.930,.622],[.176,.917,.604],[.206,.886,.575],[.250,.790,.486]],
  [[.172,.906,.520],[.196,.894,.505],[.224,.862,.480],[.256,.768,.396]],
  [[.178,.868,.400],[.201,.856,.388],[.227,.826,.365],[.254,.742,.296]],
  [[.180,.822,.270],[.200,.811,.263],[.221,.784,.248],[.241,.713,.200]],
  [[.182,.766,.168],[.196,.757,.163],[.210,.737,.153],[.220,.692,.130]],
  [[.186,.692,.077],[.190,.688,.075],[.195,.680,.072],[.199,.670,.067]]];
export const line=[brow[4],cowl[1][4],...shoulder.map(r=>r[3])];
// Dark panel between the shoulder, the tank and the seat. It tucks in under
// the shoulder's edge.
const knee=[
  [[.183,.859,.398],[.112,.820,.342]],[[.185,.812,.268],[.142,.806,.280]],[[.186,.758,.166],[.168,.797,.150]],
  [[.187,.684,.074],[.160,.779,.040]],[[.158,.652,-.020],[.132,.762,-.046]],[[.128,.640,-.100],[.108,.750,-.106]],[[.134,.655,-.200],[.098,.740,-.170]]];
export function nose(m,level=2){
  const {panel,middle}=panels(m,level);
  middle(cowl,red,paint,[0,.72,.48]);
  panel(shoulder,red,paint,[.10,.70,.25]);
  panel(knee,charcoal,plastic,[0,.70,.10],{across:1});
  // Dark inside, seen through the screen.
  if(level)middle([[[0,.940,.730],[.066,.935,.719],[.126,.918,.688]],[[0,.935,.640],[.078,.932,.630],[.158,.921,.612]],[[0,.930,.560],[.095,.922,.545],[.183,.892,.510]],[[0,.905,.480],[.095,.892,.460],[.192,.850,.398]],
    [[0,.872,.400],[.095,.862,.385],[.194,.826,.330]],[[0,.842,.300],[.100,.832,.290],[.190,.796,.255]]],0x1c1d20,plastic,[0,.6,.50],{across:1});
}

// Tank, left half, rows from front to back: a flat top with a crisp edge, scooped below for the knees.
const deck=whole([
  [[0,.912,.338],[.046,.909,.338],[.084,.893,.336]],
  [[0,.950,.288],[.056,.947,.288],[.104,.928,.287]],
  [[0,.972,.210],[.070,.969,.210],[.130,.948,.210]],
  [[0,.982,.120],[.080,.978,.120],[.150,.953,.120]],
  [[0,.980,.030],[.086,.975,.030],[.156,.944,.030]],
  [[0,.962,-.050],[.080,.956,-.050],[.138,.920,-.048]],
  [[0,.924,-.115],[.066,.917,-.114],[.110,.880,-.112]],
  [[0,.866,-.160],[.053,.860,-.159],[.088,.832,-.157]],
  [[0,.804,-.187],[.044,.801,-.186],[.072,.788,-.184]]]);
const scoop=[
  [[.084,.893,.336],[.110,.862,.333],[.116,.805,.330]],
  [[.104,.928,.287],[.140,.888,.285],[.142,.800,.282]],
  [[.130,.948,.210],[.176,.900,.209],[.166,.796,.208]],
  [[.150,.953,.120],[.196,.900,.120],[.174,.786,.120]],
  [[.156,.944,.030],[.195,.882,.030],[.164,.770,.030]],
  [[.138,.920,-.048],[.160,.852,-.047],[.134,.756,-.046]],
  [[.110,.880,-.112],[.128,.818,-.109],[.110,.746,-.106]],
  [[.088,.832,-.157],[.103,.790,-.154],[.100,.742,-.152]],
  [[.072,.788,-.184],[.092,.766,-.181],[.096,.738,-.180]]];
export function tank(m,level=2){
  const {thin,panel}=panels(m,level),fine=level>1?2:1;
  shell(m,...net(thin(deck),fine,fine),red,paint,{crease:.9,about:[0,.80,.08]});
  panel(scoop,red,paint,[0,.86,.08],{along:fine});
  if(!level)return;
  // Filler cap and the steering lock.
  dial(m,[0,.982,.115],[0,1,.03],[[.056,.002],[.056,.005],[.048,.0075],[.030,.0075],[.029,.006],[0,.006]],level>1?22:10,0xb4b7b8,steel);
  rod(m,[0,.915,.325],[0,.948,.314],.024,black,metal,level>1?12:6)
}
// A round part about any direction: rows are [radius, height].
export function dial(m,at,axis,rows,n,color,id){
  const up=new T.Vector3(...axis).normalize(),x=new T.Vector3(1,0,0),z=x.clone().cross(up).normalize();x.copy(up).cross(z);
  const points=[],faces=[],lift=(a,h,p,q)=>new T.Vector3(...at).addScaledVector(up,h).addScaledVector(x,p).addScaledVector(z,q).toArray();
  for(const [r,h] of rows)for(let i=0;i<n;i++){const a=i*TAU/n;points.push(lift(a,h,r*Math.cos(a),r*Math.sin(a)))}
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const b=(i+1)%n;faces.push([(j-1)*n+i,(j-1)*n+b,...(rows[j][0]?[j*n+b]:[]),j*n+i])}
  shell(m,points,faces,color,id,{crease:.5,about:lift(0,-.2,0,0)})
}
// The clear screen, right half: a tall arch whose lower corners stand out like
// ears over the legs beside the clocks.
const arch=[
  [[0,1.140,.497],[.050,1.130,.494],[.106,1.104,.487],[.158,1.080,.477]],
  [[0,1.104,.533],[.052,1.094,.529],[.102,1.070,.520],[.134,1.049,.517]],
  [[0,1.048,.592],[.058,1.039,.584],[.110,1.010,.566],[.141,.986,.569]],
  [[0,.985,.660],[.062,.978,.650],[.118,.955,.622],[.151,.946,.592]],
  [[0,.936,.735],[.066,.931,.725],[.128,.915,.690],[.180,.908,.580]]];
export function screen(m,level=2){
  const fine=level>1,[a,b]=fine?[3,2]:[1,1],rows=whole(fine?arch:arch.filter((_,i)=>i!==1));
  const [points,faces]=net(rows,a,b),n=6*a+1,long=(rows.length-1)*b,look={crease:1.4,about:[0,.95,.4]};
  // u and v follow the panel, so the shader can draw its polished edge.
  shell(m,points,faces,0xdfe8ec,clear,{...look,uv:(p,i)=>[(i%n)/(n-1),Math.floor(i/n)/long]});
  if(!fine)return;
  // The sheet is 3 mm thick, seen along its free edge. v below 0 tells the shader.
  const edge=[...Array.from({length:long},(_,i)=>(long-i)*n),...Array.from({length:n},(_,i)=>i),...Array.from({length:long},(_,i)=>(i+2)*n-1)];
  const rim=edge.map(i=>points[i]),deep=rim.map(([x,y,z])=>[x*.985,y-.0024,z+.0024]),k=rim.length;
  shell(m,[...rim,...deep],rim.slice(1).map((_,i)=>[i,i+1,i+1+k,i+k]),0xdfe8ec,clear,{crease:.9,about:[0,1,.62],uv:(_,i)=>[.5,i<k?-.1:-.2]})
}

// The upper yoke that holds both fork legs, as [ahead of the stem, sideways].
const half=[[-.036,0],[-.034,.020],[-.024,.036],[-.008,.053],[-.001,.074],[-.0004,.0919],[-.0004,.1151],[.0145,.1329],[.0374,.1370],[.0575,.1254],[.0655,.1035],[.0575,.0816],[.046,.060],[.040,.030],[.038,0]];
const yoke=[...half,...half.slice(1,-1).reverse().map(([d,x])=>[d,-x])].map(([d,x])=>[-d,x]);
const [tall,slant]=[Math.cos(size.rake),Math.sin(size.rake)];
// A point of the steering head: up the stem, sideways and ahead of it.
const head=(h,x,d)=>[x,.946+h*tall+d*slant,stem(.946)-h*slant+d*tall];

// `levers` collects [first vertex, last, side] of each lever, for the seat view.
export function handlebars(m,level=2,levers){
  const n=[4,6,12,24][level],cut=v=>level>1?v:0,up=[0,tall,-slant];
  // Turned edges that only the rider is close enough to see.
  const fine=(rows,...keep)=>level>2?rows:keep.map(i=>rows[i]);
  if(level>1)solid(m,yoke,-.012,.012,0x3b3d42,metal,{bevel:.004,crease:.45,place:([h,x,d])=>head(h,x,-d)});
  else block(m,head(0,0,.014),[.250,.024,.074],-.42,0x3b3d42,metal);
  if(level)dial(m,head(.012,0,0),up,[[.019,0],[.019,.009],[.0165,.0115],[.009,.0115],[.0085,.007],[0,.007]].slice(level>1?0:2),6,bright,metal);
  if(level>2){
    dial(m,head(.012,0,0),up,[[.0255,0],[.0255,.002],[.018,.0025]],n,0x8f9294,metal);
    // Lightening pockets and the bolts that pinch the fork legs.
    both(s=>{
      dial(m,head(.0121,s*.052,.020),up,[[.0125,0],[.0105,.0002],[0,.0002]],18,0x0c0d0e,plastic);
      dial(m,head(0,s*.1285,.0085),[s*.62,-.30,-.72],[[.0062,0],[.0062,.006],[.0036,.006],[.0034,.003],[0,.003]],10,0x9c9fa1,metal)
    })
  }
  both(s=>{
    const x=s*.1035;
    // Clip-ons: a clamp round each fork leg and a short bar rising from it.
    rod(m,[x,.955,fork(.955)],[x,.990,fork(.990)],.031,0x2c2d31,metal,n);
    if(level>1)dial(m,[x,.990,fork(.990)],up,fine([[.0215,0],[.0215,.0055],[.0195,.0075],[.0135,.0075],[.0135,.0125],[.0115,.014],[.0045,.014],[.0042,.011],[0,.011]],1,3,5,8),level>2?28:n,0x8e1a22,shellPaint);
    sweep(m,[[x,.976,fork(.976)-.010],[s*.150,.999,.358],[s*.205,1.0015,.330],[s*.232,.995,.315]],.0125,black,shellPaint,level>1?8:3,level>2?14:n);
    const [a,b]=grips.map(([p,q,r])=>[s*p,q,r]);
    rod(m,a,b,gripRadius,0x1c1c1e,rubber,level>1?14:n);
    // End weight with a turned groove.
    if(level>1)dial(m,b,[s*.853,-.2,-.477],fine([[.0162,0],[.0162,.014],[.0140,.0155],[.0140,.0185],[.0162,.020],[.0162,.031],[.0135,.0365],[.0070,.0365],[.0062,.033],[0,.033]],0,5,6,9),level>2?20:n,0x55575c,metal);
    else rod(m,b,[s*.366,.964,.240],.0162,0x55575c,metal,n);
    if(level>1)rod(m,[s*.220,.998,.3215],[s*.231,.9955,.3155],.0225,0x1c1c1e,rubber,level>2?20:n);
    block(m,[s*.193,1.004,.336],[.058,.050,.046],-.25,0x1f2023,plastic,cut(.009));
    if(!level)return;
    // Lever with a ball end, and its perch.
    block(m,[s*.170,1.004,.366],[.030,.026,.048],-.2,0x2a2b2e,metal,cut(.005));
    const from=m.tile.length;
    sweep(m,[[s*.166,1.003,.383],[s*.200,.997,.383],[s*.260,.985,.365],[s*.325,.9735,.337]],t=>.0072-.0012*t,bright,metal,level>1?9:4,level>2?10:level>1?8:3);
    if(level>1)m.oval(s*.330,.9728,.335,.0092,.0092,.0092,bright,level>2?14:9,level>2?9:6,metal);
    levers?.push([from,m.tile.length,s])
  });
  // Brake fluid on the right, clutch cable on the left.
  rod(m,[-.143,1.018,.382],[-.143,1.046,.377],.0245,0x4a4a45,plastic,n);
  if(level>1){
    dial(m,[-.143,1.044,.3774],[0,1,-.17],fine([[.0262,0],[.0262,.007],[.0240,.009],[.0175,.009],[.0165,.0078],[0,.0078]],0,1,5),n,0x1a1b1d,plastic);
    block(m,[-.178,1.028,.340],[.020,.014,.018],-.2,0xb62a21,plastic,.004);
    const hose=(path,r)=>sweep(m,path,r,0x141516,rubber,level>2?16:8,level>2?7:5);
    hose([[.150,1.002,.386],[.105,.985,.425],[.060,.930,.430],[.055,.850,.420]],.0045);
    hose([[-.140,1.012,.392],[-.085,.985,.440],[-.060,.920,.440],[-.070,.840,.430]],.0045);
    // Wiring from the switches down to the steering head.
    if(level>2)both(s=>hose([[s*.186,.982,.340],[s*.158,.958,.330],[s*.118,.922,.335],[s*.080,.880,.365]],.0036))
  }
}
// The rider's left mirror as the rider sees it: outward and up from the middle
// of the glass, and how far each corner is rounded. A flat top, a blunt point
// at the arm and a low point halfway back out.
const kite=[[.081,.0515,.009],[.001,.0514,.009],[-.083,-.0083,.011],[-.0785,-.0325,.012],[.023,-.046,.009],[.062,-.030,.010]];
export const mirrorAt=[.385,1.068,.585];
// It looks 19 degrees inward and 13 up. Offsets: outward, up and away from the rider.
const [cy,sy,cp,sp]=[19,13].flatMap(a=>[Math.cos(a*TAU/360),Math.sin(a*TAU/360)]);
const onMirror=(s,a,b,d)=>[s*(mirrorAt[0]+a*cy+b*sy*sp+d*sy*cp),mirrorAt[1]+b*cp-d*sp,mirrorAt[2]-a*sy+b*cy*sp+d*cy*cp];
// The outline drawn in by i, with k points on every corner.
function rim(i,k){
  const n=kite.length,edge=(p,q)=>{const a=q[0]-p[0],b=q[1]-p[1],l=Math.hypot(a,b);return [-b/l,a/l]};
  const ring=kite.map((p,j)=>{
    const a=edge(kite[(j+n-1)%n],p),b=edge(p,kite[(j+1)%n]),f=i/(1+a[0]*b[0]+a[1]*b[1]);
    return [p[0]+(a[0]+b[0])*f,p[1]+(a[1]+b[1])*f,p[2]+i*.7]
  });
  return ring.flatMap((p,j)=>{
    const to=q=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return [0,1].map(e=>p[e]+(q[e]-p[e])*Math.min(p[2]/l,.46))};
    const a=to(ring[(j+n-1)%n]),b=to(ring[(j+1)%n]);
    return Array.from({length:k},(_,h)=>{const t=k>1?h/(k-1):.5;return [0,1].map(e=>a[e]*(1-t)*(1-t)+2*p[e]*t*(1-t)+b[e]*t*t)})
  })
}
// Both mirrors stand on the fairing beside the screen, so they stay with the
// machine when the bars turn.
export function mirrors(m,level=2){
  const k=[1,1,2,4][level],fine=level>1;
  both(s=>{
    const at=([a,b],d)=>onMirror(s,a,b,d),behind=onMirror(s,0,0,.02),n=6*k;
    // An even bezel, then a shell of flat faces. Its ridge runs from the arm to the outer tip.
    const rings=(fine?[[.0050,.0014],[.0038,0],...(level>2?[[.0012,0]]:[]),[0,.0016],[0,.0085]]:[[.0050,0],[0,.0060]]).map(([i,d])=>rim(i,k).map(p=>at(p,d)));
    const points=[...rings.flat(),at([.030,.004],.046),at([-.066,-.020],.037)],last=(rings.length-1)*n,faces=[];
    for(let j=0;j<last;j+=n)for(let i=0;i<n;i++){const o=(i+1)%n;faces.push([j+i,j+o,j+n+o,j+n+i])}
    const apex=i=>last+n+(i>=2*k&&i<4*k?1:0);
    for(let i=0;i<n;i++){const o=(i+1)%n,[a,b]=[apex(i),apex(o)];faces.push([last+i,last+o,b]);if(a!==b)faces.push([last+i,b,a])}
    shell(m,points,faces,0x302f2f,plastic,{crease:.38,about:behind});
    // u runs from left to right and v from bottom to top, as the rider sees either glass.
    const glass=rim(.0050,k),[left,right,base,top]=[0,1].flatMap(e=>[Math.min,Math.max].map(f=>f(...glass.map(p=>p[e]))));
    shell(m,glass.map(p=>at(p,fine?.0014:0)),[glass.map((_,i)=>i)],0xb9c6cf,mirror,{about:behind,
      uv:(_,i)=>[s>0?(right-glass[i][0])/(right-left):(glass[i][0]-left)/(right-left),(glass[i][1]-base)/(top-base)]});
    // The straight arm, flat and thicker toward its foot, and its swivel.
    const [a,b]=[[.172,.936,.632],[.303,1.030,.636]],way=unit(vec(a,b)),rise=[-way[1],way[0],0],sides=[3,4,8,12][level];
    const cut=(t,h,d)=>Array.from({length:sides},(_,i)=>{const e=TAU*(i+.5)/sides,p=plus(plus(a,vec(a,b),t),rise,h*Math.cos(e));return [s*p[0],p[1],p[2]+d*Math.sin(e)]});
    loft(m,fine?[cut(-.02,.0062,.0070),cut(.11,.0112,.0090),cut(.32,.0102,.0084),cut(.66,.0078,.0070),cut(.90,.0070,.0066),cut(1.03,.0108,.0105)]:[...(level?[]:[cut(0,.0095,.0075).map(([x,y,z])=>[x,y-.065,z])]),cut(0,.0095,.0075),cut(1.05,.0070,.0060)],
      0x2a2929,metal,{caps:false,crease:1.3});
    if(!level)return;
    if(fine)rod(m,[s*.300,1.0275,.636],[s*.320,1.041,.628],.0118,0x1b1a1a,plastic,level>2?14:6,.0140,false);
    // The boss at its foot comes in two parts, and reaches down into the fairing.
    dial(m,[s*.165,.952,.628],[0,1,-.08],level>2?[[.0132,-.064],[.0132,-.0170],[.0118,-.0158],[.0118,-.0142],[.0132,-.0130],[.0132,-.0020],[.0115,0],[0,0]]:fine?[[.0132,-.064],[.0132,-.0170],[.0118,-.0150],[.0132,-.0130],[.0132,0],[0,0]]:[[.0132,-.064],[.0132,0],[0,0]],level>2?18:fine?8:4,0x1f1e1e,plastic)
  })
}
// The display faces the rider from the bottom of a deep cowl: its centre, its
// upward direction and half its size.
export const display={at:[0,.974,.535],up:[0,.783,.623],w:.078,h:.045};
// Right halves of the outlines round the display, from the top to the bottom.
const frame=[[.066,.054],[.087,.038],[.087,-.030],[.081,-.043],[.070,-.054],[.034,-.054]],opening=[[.064,.0445],[.0775,.033],[.0775,-.025],[.0715,-.0325],[.044,-.0325],[.034,-.0445]];
export function clocks(m,level=2){
  const {at:[,y,z],up:[,c,k],w,h}=display,on=(x,v,d=0)=>[x,y+c*v+k*d,z+k*v-c*d],fine=level>1;
  if(!level)return block(m,on(0,0,-.019),[2*w+.028,2*h+.026,.030],Math.atan2(k,c),0x17181a,plastic);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]],round=half=>[...half,...[...half].reverse().map(([x,...r])=>[-x,...r])],back=on(0,0,-.10);
  const ring=(half,d)=>round(half).map(([x,v,e=d])=>on(x,v,e));
  // Bands between closed outlines of equally many points.
  const bands=(rings,color,id,crease,way)=>{
    const n=rings[0].length;
    shell(m,rings.flat(),rings.slice(1).flatMap((_,j)=>rings[0].map((_,i)=>{const o=(i+1)%n,q=[j*n+i,j*n+o,j*n+n+o,j*n+n+i];return way?q:q.reverse()})),color,id,{crease})
  };
  shell(m,corners.map(([a,b])=>on(a*w,b*h,-.0008)),[[0,1,2,3]],0x9fc4d4,visor,{about:back,uv:(p,i)=>[.5-corners[i][0]/2,.5+corners[i][1]/2]});
  // The eight-sided frame, with a button in each lower corner.
  bands([ring(frame,-.028),ring(frame,.0035),...(fine?[ring(frame.map(([x,v])=>[x*.985,v*.975]),.0050)]:[]),ring(opening,fine?.0050:.0035),...(level>2?[ring(opening,-.0008)]:[])],0x302f2f,plastic,.4,true);
  if(level>2)both(s=>{
    const p=[[.0765,-.0365],[.0475,-.0365],[.0395,-.0500],[.0680,-.0500]],mid=[.058,-.043],at=(q,d)=>q.map(([x,v])=>on(s*x,v,d)),slim=p.map(q=>q.map((v,i)=>v+(mid[i]-v)*.10));
    shell(m,[...at(p,.0048),...at(p,.0066),...at(slim,.0074)],[...[0,4].flatMap(j=>[0,1,2,3].map(i=>[j+i,j+(i+1)%4,j+4+(i+1)%4,j+4+i])),[8,9,10,11]],0x272626,plastic,{crease:.4,about:on(s*.058,-.043,-.05)})
  });
  // The cowl is an open bowl round the display: its outside down to the nose,
  // the lip, and two steps inside. From the seat its outside cannot be seen.
  const lip=[[0,1.0605,.555],[.041,1.0565,.556],[.074,1.041,.560],[.111,1.010,.562],[.121,.972,.545],[.101,.938,.522],[.072,.918,.500],[0,.918,.500]];
  const inner=lip.map(([x,y,z])=>[x*.97,y-.0035,z-.0010]),low=[[0,.945,.690],[.050,.940,.685],[.092,.928,.665],[.135,.925,.620],[.150,.910,.580],[.115,.885,.545],[.066,.875,.505],[0,.875,.505]];
  const skirt=[[0,1.036,.585],[.043,1.031,.584],[.079,1.012,.582],[.117,.985,.576],[.127,.950,.557],[.106,.912,.532],[.074,.892,.505],[0,.892,.505]];
  const step=[[0,.069,.014],[.047,.068,.012],[.071,.060,.006],[.098,.039,-.008],[.103,.002,-.018],[.092,-.037,-.022],[.070,-.062,-.016],[0,-.062,-.013]];
  const floor=[[0,.050,-.010],[.044,.050,-.010],[.062,.049,-.011],[.083,.036,-.016],[.083,-.028,-.026],[.077,-.041,-.028],[.067,-.050,-.026],[0,-.050,-.022]];
  const loop=half=>[...half,...half.slice(1,-1).reverse().map(([x,...r])=>[-x,...r])],flat=half=>loop(half).map(p=>on(...p));
  bands([...(level<3?[loop(low)]:[]),...(level===2?[loop(skirt)]:[]),loop(lip),...(fine?[loop(inner)]:[]),flat(step),...(fine?[flat(floor)]:[])],0x242323,plastic,.42,true)
}
