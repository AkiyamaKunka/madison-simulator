// Front parts of the red four-cylinder motorcycle that both views share: the
// one from outside (motorcycle-vfour-body.js) and the one from its seat. Each
// function draws into a Shape. Level 0 is the cheapest, 2 is for a machine close
// by and 3 for the parts right under the rider's eyes. Points are metres
// [x,y,z] or, for outlines seen from the side, [z,y], read from photos.
import * as T from 'three';
import {shell,net,whole,loft,block,both,rod,sweep,sheet,bend,
  paint,plastic,metal,rubber,steel,lamp,amber,shellPaint,mirror,clear,visor} from './motorcycle-shape.js';
import {vec,unit,cross,plus} from './mesh.js';
import {TAU,RAD} from './geo.js';
import {vfour} from './motorcycle-vfour-numbers.js';

export const red=0xc4231c,alloy=0xa2a7ab,gold=0xa67c33,black=0x17181a,coal=0x222326,silver=0xa3a5a7,deep=0x5f110d;
const {rake}=vfour.size,{front}=vfour.wheels,{grips,lever}=vfour;
const [tall,slant]=[Math.cos(rake),Math.sin(rake)];
// The steering line meets the road ahead of the front contact. The fork runs
// parallel to it, 36 mm ahead.
export const stem=y=>front.z+vfour.trail-Math.tan(rake)*y,fork=y=>stem(y)+.0385;
export const legs=.111;

// A round part about any direction: rows are [radius, height].
export function dial(m,at,axis,rows,n,color,id){
  const up=unit(axis),z=unit(cross(Math.abs(up[0])>.9?[0,1,0]:[1,0,0],up)),x=cross(up,z),points=[],faces=[];
  const lift=(h,p,q)=>plus(plus(plus(at,up,h),x,p),z,q);
  for(const [r,h] of rows)for(let i=0;i<n;i++){const a=i*TAU/n;points.push(lift(h,r*Math.cos(a),r*Math.sin(a)))}
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const b=(i+1)%n;faces.push([(j-1)*n+i,(j-1)*n+b,j*n+b,j*n+i])}
  shell(m,points,faces,color,id,{crease:.5,about:lift(-.2,0,0)})
}
// A flat outline in [z,y] with thickness from x0 to x1 and a small bevel on the
// outer edge. `place` can shear or turn the finished part.
export function slab(m,outline,x0,x1,color,id,{bevel=0,crease=.4,place=p=>p}={}){
  const area=outline.reduce((a,p,i)=>{const q=outline[(i+1)%outline.length];return a+p[0]*q[1]-q[0]*p[1]},0);
  const ring=area>0?outline:[...outline].reverse(),n=ring.length,s=Math.sign(x1-x0);
  const edge=i=>{const p=ring[(i+n)%n],q=ring[(i+1)%n],a=q[0]-p[0],b=q[1]-p[1],l=Math.hypot(a,b);return [b/l,-a/l]};
  const small=bevel?ring.map((p,i)=>{
    const a=edge(i-1),b=edge(i),k=bevel/Math.max(.35,1+a[0]*b[0]+a[1]*b[1]);
    return [p[0]-(a[0]+b[0])*k,p[1]-(a[1]+b[1])*k]
  }):ring;
  const layers=[[ring,x0],...(bevel?[[ring,x1-s*bevel]]:[]),[small,x1]],top=(layers.length-1)*n;
  const turn=f=>s>0?f:[...f].reverse(),faces=[];
  for(const f of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
    const [a,b,c]=f.map(i=>ring[i]),g=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])>0?f:[...f].reverse();
    faces.push(turn(g),turn([...g].reverse()).map(i=>i+top))
  }
  for(let k=0;k<top;k+=n)for(let i=0;i<n;i++){const j=(i+1)%n;faces.push(turn([k+i,k+i+n,k+j+n,k+j]))}
  shell(m,layers.flatMap(([r,x])=>r.map(([z,y])=>place([x,y,z]))),faces,color,id,{crease})
}
// Smooth panels from a few rows of points: on both sides, or across the middle.
export function panels(m,level){
  const along=level>1?2:1,across=level>1?2:1;
  // Half the rows are enough across the street.
  const thin=(rows,keep=1)=>level>=keep?rows:rows.filter((_,i)=>i%2===0||i===rows.length-1);
  const side=(s,rows)=>rows.map(r=>r.map(([x,y,z])=>[s*x,y,z]));
  const panel=(rows,color,id,about,more={})=>both(s=>
    shell(m,...net(side(s,thin(rows,more.keep)),more.across??across,more.along??along),color,id,{crease:1,...more,about:[s*about[0],about[1],about[2]]}));
  const middle=(rows,color,id,about,more={})=>shell(m,...net(whole(thin(rows,more.keep)),more.across??across,more.along??along),color,id,{crease:1,...more,about});
  return {thin,panel,middle}
}
// Points in the middle of a panel only guide it.
export const soft=(marks,by=.002)=>marks.map(p=>[...p,by]);

// ---- Cowl: one smooth cap from the lamps up to the pointed ears beside the
// screen. Rows run from the brow over the lamps to the ears, columns from the
// middle, or the foot of the screen, out to the edge over the bars.
const cap=[
  [[0,.757,.853],[.034,.764,.850],[.095,.797,.808],[.155,.815,.768],[.211,.828,.717],[.261,.846,.668]],
  [[0,.800,.829],[.045,.804,.824],[.105,.822,.796],[.163,.837,.755],[.216,.851,.709],[.262,.867,.662]],
  [[0,.850,.799],[.050,.853,.794],[.108,.862,.771],[.164,.873,.736],[.213,.884,.696],[.256,.893,.651]],
  [[0,.890,.773],[.052,.892,.767],[.105,.898,.747],[.157,.905,.715],[.204,.911,.676],[.243,.915,.632]],
  [[.046,.903,.757],[.085,.909,.743],[.125,.917,.720],[.163,.925,.690],[.196,.932,.653],[.227,.937,.609]],
  [[.069,.921,.731],[.102,.928,.717],[.134,.936,.696],[.164,.944,.667],[.191,.951,.630],[.215,.957,.580]],
  [[.088,.945,.696],[.115,.952,.681],[.142,.960,.659],[.167,.968,.630],[.189,.975,.592],[.206,.980,.542]],
  [[.104,1.000,.616],[.127,1.005,.605],[.149,1.009,.587],[.170,1.012,.562],[.188,1.013,.535],[.201,1.012,.506]],
  [[.119,1.055,.535],[.136,1.058,.525],[.152,1.060,.511],[.167,1.060,.499],[.180,1.058,.485],[.189,1.052,.469]],
  [[.130,1.092,.480],[.142,1.095,.477],[.152,1.094,.474],[.161,1.092,.471],[.169,1.087,.468],[.174,1.081,.465]]];
// Lens, inner end first, each row from the brow down.
const lens=[
  [[.027,.765,.840],[.030,.7585,.844],[.032,.755,.835],[.034,.744,.834]],
  [[.060,.785,.822],[.062,.772,.827],[.063,.766,.811],[.064,.738,.815]],
  [[.093,.800,.798],[.095,.786,.803],[.096,.780,.787],[.099,.743,.787]],
  [[.153,.818,.758],[.155,.804,.763],[.156,.798,.747],[.159,.760,.747]],
  [[.194,.829,.722],[.196,.8175,.727],[.196,.813,.715],[.196,.786,.713]],
  [[.211,.831,.709],[.213,.826,.712],[.212,.824,.709],[.211,.817,.706]]];
const panes=[1,.80,.78,0];
// ---- Side of the fairing as a depth x(z,y).
// Both sides and every row along an edge ask for the same places again.
const kept=(depth,seen=new Map())=>(z,y)=>{const k=z*8191+y;let x=seen.get(k);if(x===undefined)seen.set(k,x=depth(z,y));return x};
export const flank=kept(bend([[.838,.748,.034],[.820,.745,.064],[.793,.751,.100],[.752,.767,.160],[.718,.795,.197],[.710,.824,.214],[.690,.838,.240],[.668,.846,.261],
  [.846,.728,.012],[.820,.706,.067],[.780,.688,.119],[.740,.686,.170],[.700,.680,.205],[.655,.655,.217],[.600,.664,.240],[.496,.696,.262],
  [.576,.817,.265],[.515,.803,.260],[.459,.793,.256],[.410,.794,.249],[.380,.797,.246],[.370,.775,.259],[.363,.757,.2645],[.377,.7405,.262],[.402,.743,.262],[.430,.740,.2625],[.464,.722,.262],[.497,.698,.2625],
  ...soft([[.520,.794,.267],[.455,.778,.267],[.405,.767,.2665],[.560,.740,.266],[.660,.760,.250]])]));
// Behind the seam a flat rim runs round a hollow that leads into the slot.
// The rim's rows go from the seam to the rear corner: upper edge, bend,
// shoulder, and the edge of the hollow.
const brim=[
  [[.186,.827,.346],[.216,.8155,.352],[.247,.8035,.374],[.2580,.778,.369],[.2640,.757,.362],[.2615,.7405,.376]],
  [[.186,.815,.312],[.211,.804,.322],[.241,.791,.333],[.256,.769,.338],[.2645,.750,.331],[.262,.7355,.338]],
  [[.186,.803,.261],[.216,.785,.276],[.246,.768,.291],[.2575,.752,.295],[.2635,.741,.291],[.2615,.729,.297]],
  [[.186,.764,.191],[.214,.738,.215],[.242,.713,.238],[.2520,.7030,.2405],[.2595,.694,.234],[.2605,.684,.240]],
  [[.184,.720,.117],[.210,.692,.148],[.236,.663,.179],[.2455,.6535,.1865],[.253,.644,.189],[.255,.636,.193]],
  [[.205,.655,.135],[.215,.634,.143],[.226,.621,.148],[.237,.609,.152],[.2455,.600,.153],[.248,.592,.156]],
  [[.220,.590,.118],[.224,.584,.122],[.229,.578,.126],[.234,.572,.130],[.239,.566,.130],[.241,.560,.1335]],
  [[.2295,.5430,.1070],[.2298,.5425,.1074],[.2302,.5420,.1078],[.2306,.5415,.1082],[.2310,.5410,.1086],[.2312,.5403,.1090]]];
// The hollow starts at its pointed front end. Columns: edge, two between, slot.
const hollow=[
  [[.2585,.704,.502],[.254,.696,.498],[.247,.689,.494],[.240,.682,.490]],
  [[.2580,.729,.468],[.240,.712,.462],[.222,.688,.458],[.206,.660,.453]],
  [[.2585,.747,.432],[.242,.726,.428],[.224,.690,.423],[.212,.640,.416]],
  [[.2585,.749,.402],[.243,.727,.401],[.229,.683,.396],[.217,.627,.390]],
  [[.2615,.7405,.376],[.245,.723,.376],[.232,.676,.370],[.221,.615,.364]],
  [[.2620,.7355,.338],[.247,.715,.339],[.236,.662,.335],[.226,.601,.330]],
  [[.2615,.729,.297],[.248,.706,.301],[.239,.648,.300],[.230,.586,.295]],
  [[.2605,.684,.240],[.248,.664,.251],[.240,.617,.260],[.234,.567,.258]],
  [[.2550,.636,.193],[.245,.620,.206],[.239,.586,.219],[.239,.546,.224]],
  [[.2480,.592,.156],[.240,.580,.168],[.237,.558,.183],[.243,.529,.198]],
  [[.2410,.560,.1335],[.236,.553,.141],[.235,.543,.148],[.238,.531,.152]],
  [[.2312,.5403,.109],[.2314,.539,.109],[.2316,.538,.109],[.2318,.5365,.109]]];
const pick=(rows,r,c)=>r.map(i=>c.map(j=>rows[i][j]));
const slotLow=[[.496,.696,1],[.475,.678],[.437,.656],[.384,.625],[.322,.591],[.261,.556],[.210,.523]];
const cheek=[[.750,.764,1],[.716,.790],[.709,.810],[.709,.820],[.690,.838],[.668,.846],[.620,.832],[.576,.817],[.515,.803],[.459,.793],[.410,.794],[.380,.797],[.370,.775],[.363,.757],[.377,.7405],[.402,.743],[.430,.740],[.464,.722],[.497,.698],[.496,.696,1],[.600,.664,1],[.655,.655,1],[.700,.680],[.735,.686,1],[.757,.724,1]];
// The lower panel narrows to a keel. In front it swells into a duct.
const hull=kept(bend([[.496,.696,.262],[.437,.656,.265],[.384,.625,.265],[.322,.591,.262],[.261,.556,.257],[.210,.523,.248],[.106,.536,.232],
  [.600,.664,.240],[.655,.655,.217],[.636,.655,.217],[.584,.626,.216],[.526,.588,.212],[.489,.563,.206],[.454,.521,.200],[.434,.451,.197],
  [.099,.535,.231],[.020,.501,.234],[-.063,.449,.236],[-.164,.358,.226],[-.203,.330,.220],[-.071,.312,.200],[.006,.294,.180],[.090,.261,.158],[.168,.222,.134],[.212,.164,.092],[.348,.154,.040],[.385,.140,.004],
  [.387,.202,.102],[.408,.216,.114],[.430,.233,.128],[.448,.285,.166],[.466,.347,.206],[.465,.376,.213],[.452,.403,.203],[.430,.425,.196],
  ...soft([[.415,.375,.214],[.415,.320,.192],[.400,.270,.160],[.345,.375,.190],[.345,.300,.160],[.360,.440,.206],[.290,.300,.160],[.300,.400,.196],[.200,.400,.206],[.100,.440,.220],[.300,.500,.230],[.000,.380,.214],[.200,.300,.170],[.400,.560,.234]],.0006)]));
export const skirt=hull;
const keel=[[.212,.164],[.280,.158],[.348,.154],[.385,.140],[.387,.202],[.408,.216],[.430,.233],[.448,.285],[.466,.347],[.465,.376],[.452,.403],[.430,.425],[.428,.440],[.434,.451],[.441,.490],[.454,.521],[.489,.563],[.526,.588],[.584,.626],[.636,.655],[.655,.655,1],[.600,.664,1]];
const leftBack=[[.106,.536,1],[.099,.535],[.020,.501],[-.063,.449],[-.164,.358],[-.202,.334],[-.203,.327],[-.165,.314],[-.071,.312],[.006,.294],[.090,.261],[.140,.236],[.168,.222]];
const rightBack=[[.106,.536,1],[.099,.535],[.041,.511],[.054,.484],[.074,.456],[.082,.425],[.074,.385],[.049,.352],[.009,.334],[-.032,.334],[-.064,.352],[-.082,.380],[-.098,.415],[-.122,.408],[-.173,.375],[-.158,.344],[-.140,.314],[-.032,.281],[.069,.258],[.149,.238],[.168,.222]];
const waist=[.210,.255];
const port=[[.189,.472],[.136,.486],[.088,.4793],[.039,.471],[.040,.444],[.052,.416],[.076,.394],[.112,.382],[.145,.391],[.172,.414],[.186,.443]];
export function fairing(m,level=2){
  const {panel,middle}=panels(m,level),fine=level>1?2:1;
  panel(cap,red,paint,[0,.80,.45],{across:fine,along:level>1?[2,1,1,1,1,2,2,1,1]:1,keep:1});
  // The ears have thickness and a dark red inside.
  if(level){
    if(level>1)panel(cap.slice(2).map(r=>[r[0],r[2],r[4],r[5]].map(([x,y,z],i)=>{const d=i%3?.007:.002;return [x-d,y-.6*d,z-d]})),0x9c1a14,shellPaint,[.6,1.6,1.4],{across:1,along:1});
    panel(cap.map(r=>[r[5],[r[5][0]-.009,r[5][1]-.004,r[5][2]-.004]]),red,paint,[.10,.85,.75],{across:1,along:level>1?[2,1,1,1,1,2,2,1,1]:1});
  }
  // Lamps deep under the painted brow, in a dark frame.
  panel(level?lens:lens.map(r=>[r[0],r[1],r[3]]),0x8a94a0,lamp,[.10,.76,.60],{along:1,across:1,crease:.7,keep:1,uv:(p,i)=>{const n=level?4:3;return [Math.floor(i/n)/5,level?panes[i%n]:[1,.8,0][i%n]]}});
  sheet(m,cheek,flank,level,red,paint,{step:.07,fold:.014});
  const [frame,bay]=level>1?[brim,hollow]:level?[pick(brim,[0,1,2,3,4,5,6,7],[0,1,3,4,5]),pick(hollow,[0,1,2,3,4,5,6,7,8,9,10,11],[0,1,3])]:[pick(brim,[0,2,3,4,7],[0,1,4,5]),pick(hollow,[0,2,4,6,7,8,11],[0,3])];
  panel(frame,red,paint,[.05,.62,.24],{across:1,along:fine,keep:0,crease:.40});
  panel(bay,red,paint,[.05,.80,.10],{across:1,along:fine,keep:0});
  if(level)panel(brim[0].slice(0,3).map(([x,y,z])=>[[x,y,z],[x-.014,y-.024,z-.004]]),red,paint,[.17,.80,.15],{across:1,along:1});
  if(level>1)panel(brim.slice(4).map(([[x,y,z]])=>[[x,y,z],[x-.024,y,z+.012]]),red,paint,[.19,.60,.40],{across:1,along:1});
  for(const s of [1,-1]){
    const back=s>0?leftBack:rightBack,top=[...slotLow.slice(0,-1),[.210,.523,1]],lay=(outline,holes=[])=>sheet(m,outline,skirt,level,red,paint,{only:s,step:.088,fold:.016,holes});
    if(level>1){lay([...top,...back,...keel],s>0?[port]:[]);continue}
    // Few triangles: seams along the waist and down from it keep them on the curve.
    const k=s>0?6:16,sewn=p=>[p[0],p[1],1],belt=[back[k],waist,keel[7]].map(sewn);
    lay([...top,...back.slice(0,k),...belt,...keel.slice(8)],s>0&&level?[port]:[]);
    const foot=sewn(back.at(-1));belt.reverse();
    lay([...belt.slice(1),...back.slice(k+1,-1),foot]);
    lay([...belt.slice(0,2),foot,...keel.slice(0,7)])
  }
  // The bulge of the duct on the front corner, with an edge along its back.
  if(level){
    const on=(z,y,d)=>[skirt(z,y)+d,y,z],bulge=[[[.431,.426],[.414,.420],[.397,.413],.003],[[.452,.403],[.408,.396],[.352,.382],.010],[[.465,.376],[.398,.362],[.313,.344],.014],[[.466,.345],[.390,.325],[.282,.298],.016],[[.451,.295],[.385,.278],[.299,.270],.012],[[.430,.235],[.376,.230],[.314,.231],.003]];
    panel(bulge.map(([a,b,c,d])=>[on(...a,.0015),on(...b,d+.001),on(...c,d),on(c[0]-.012,c[1]-.004,-.004)]),red,paint,[.02,.34,.40],{across:1,along:fine,keep:1,crease:.7});
    if(level>1)panel(bulge.map(([[z,y]])=>[on(z-.004,y,-.012),on(z,y,.0015)]),red,paint,[.30,.34,.30],{across:1,along:fine})
  }
  // Dark behind the slot.
  sheet(m,[[.500,.700],[.475,.660],[.384,.610],[.261,.540],[.190,.500],[.200,.560],[.281,.605],[.384,.665],[.420,.730],[.470,.730]],()=>.194,level,0x0b0b0c,plastic,{step:.2,fold:0,round:0});
  // Nose under the lamps, from its tip out to the side panels, over a wide mouth.
  const lamps=[[0,.7565,.853],[.030,.763,.849],[.0345,.7435,.845],[.064,.7365,.823],[.100,.7415,.796],[.130,.751,.774],[.1625,.764,.742]];
  const lip=[[0,.729,.860],[.031,.729,.854],[.048,.725,.843],[.075,.709,.822],[.100,.697,.810],[.138,.691,.786],[.1740,.6865,.728]];
  const some=r=>r.filter((_,j)=>level>1||(level?[0,1,3,4,6]:[0,2,4,6]).includes(j)),floor=[
    lip.map(([x,y,z])=>[x*.99,y+.001,z-.004]),[[0,.6925,.800],[.031,.692,.800],[.048,.691,.797],[.075,.690,.792],[.100,.688,.785],[.136,.683,.760],[.166,.678,.712]],
    [[0,.705,.70],[.020,.705,.70],[.036,.702,.70],[.056,.698,.70],[.080,.694,.70],[.110,.692,.70],[.145,.692,.67]]].slice(0,level>1?3:2);
  middle([lamps,[[0,.748,.867],[.028,.749,.862],[.046,.738,.853],[.071,.728,.836],[.104,.722,.812],[.134,.722,.785],[.1545,.724,.745]],lip].map(some),red,paint,[0,.76,.60],{across:1,along:fine,keep:0,crease:.8});
  middle(floor.map(some),0x0c0c0d,plastic,[0,.95,.68],{across:1,along:1,keep:0});
  // Black between the paint and the glass, below and above.
  if(level>1){
    panel([lamps.slice(1),[[.027,.765,.840],[.033,.744,.833],[.064,.7385,.814],[.099,.7435,.786],[.129,.7515,.763],[.159,.761,.738]]],0x101113,plastic,[.10,.60,.70],{across:1,along:1});
    // It reaches a little under the paint, so no light comes through to the rider.
    panel([[[.027,.773,.841],[.096,.807,.795],[.156,.825,.756],[.196,.835,.722],[.215,.839,.704],[.243,.846,.677]],[[.016,.757,.843],[.092,.795,.793],[.152,.813,.753],[.193,.823,.716],[.211,.822,.701],[.240,.830,.676]]],0x101113,plastic,[.12,.95,.72],{across:1,along:1})
  }
  // Dark inside of the nose under the screen, a raised rib in the middle.
  if(level){
    middle([[[0,.888,.768],[.046,.899,.752],[.069,.917,.726],[.088,.940,.690]],[[0,.945,.715],[.026,.936,.710],[.062,.918,.690],[.104,.952,.650]],[[0,.990,.652],[.024,.980,.652],[.062,.950,.645],[.125,.960,.600]],[[0,.980,.600],[.034,.970,.600],[.085,.938,.585],[.160,.965,.535]]],0x26282b,plastic,[0,.70,.55],{across:1,along:1,crease:.7});
    // Stay of the nose, and trim between the panel and the fork.
    block(m,[0,.874,.598],[.170,.128,.150],-.3,0x141517,plastic);
    const rim=(z,y)=>[flank(z,y)-.004,y-.004,z];
    panel([[rim(.690,.838),[.180,.834,.690],[.060,.815,.680]],[rim(.620,.832),[.190,.812,.620],[.060,.800,.600]],[rim(.515,.803),[.190,.794,.520],[.060,.790,.520]],[rim(.410,.794),[.200,.796,.415],[.130,.815,.410]],[[.206,.806,.340],[.180,.816,.336],[.140,.824,.336]]],0x1b1c1e,plastic,[.10,.60,.50],{across:1,along:1})
  }
  // The edge beside the wheel turns inward and the duct is open in front.
  // It starts at the nose and runs into the duct's inner wall.
  const mouth=[[.196,.424,.428],[.160,.424,.440],[.150,.418,.380]];
  panel([[[.173,.686,.735],[.160,.690,.705],[.145,.692,.670]],[[.204,.680,.700],[.180,.686,.668],[.158,.690,.632]],
    ...[[.655,.655,.058],[.584,.626,.052],[.526,.588],[.489,.563],[.454,.521],[.434,.451]].map(([z,y,w=.045])=>{const x=skirt(z,y);return [[x-.001,y,z],[x-.028,y+.008,z-.035],[x-w,y+.012,z-.075]]}),mouth].filter((_,i)=>level>1||i%2===0),red,paint,[.40,.60,.10],{across:1,along:1,keep:1});
  panel([mouth,[[.180,.360,.420],[.148,.360,.425],[.138,.350,.370]],[[.140,.280,.410],[.122,.285,.405],[.112,.280,.360]],[[.100,.205,.386],[.085,.215,.388],[.080,.215,.350]],[[.003,.142,.383],[.003,.165,.383],[.003,.190,.350]]].slice(0,5),deep,shellPaint,[.60,.40,.30],{across:1,along:1,keep:1});
}

// ---- Wings: two planes on each side, closed by a leaning plate.
const foil=(s,[x,y0,z0,y1,z1],t)=>[[0,0],[.1,.6],[.5,1],[1,.15],[1,-.15],[.5,-.7],[.09,-.6]]
  .map(([q,k])=>[s*x,y0+(y1-y0)*q+k*t,z0+(z1-z0)*q]);
export function wings(m,level=2){
  both(s=>{
    const cut=level>1?1:0;
    const plane=(rows,t)=>loft(m,rows.filter((_,i)=>cut||i!==1).map((r,i)=>level?foil(s,r,t):foil(s,r,t).filter((_,k)=>k%2===0)),red,paint,{crease:.9,caps:false});
    plane([[.125,.718,.770,.754,.652],[.236,.704,.777,.742,.658],[.289,.6895,.785,.7255,.671],[.342,.672,.790,.7045,.684]],.0050);
    plane([[.121,.698,.776,.712,.668],[.235,.682,.786,.700,.684],[.289,.667,.791,.684,.694],[.339,.6515,.797,.666,.704]],.0056);
    slab(m,[[.769,.702],[.683,.720],[.644,.682],[.660,.646],[.797,.630],[.806,.640],[.792,.668]],s*.337,s*.346,red,paint,{bevel:level>1?.002:0,
      place:([x,y,z])=>[x+s*(y-.676)*.18,y,z]})
  })
}

// ---- Tank: bare metal behind a painted cover. The first row of the metal
// follows the seam: round the cap, back to a lobe beside it, then forward and
// down the sides.
const seam=[[0,.9965,.118],[.050,.9945,.106],[.079,.9900,.078],[.112,.9675,.190],[.140,.930,.290],[.138,.900,.288],[.130,.849,.253]];
const hood=[
  seam.map(([x,y,z])=>[x,y+.0015,z]),
  [[0,.980,.170],[.047,.9805,.172],[.083,.9815,.176],[.114,.958,.236],[.139,.928,.306],[.138,.898,.302],[.130,.856,.275]],
  [[0,.963,.250],[.044,.965,.250],[.082,.966,.255],[.110,.949,.286],[.132,.922,.322],[.131,.896,.322],[.126,.864,.305]],
  [[0,.950,.310],[.036,.954,.312],[.072,.952,.314],[.102,.938,.325],[.122,.914,.342],[.122,.893,.342],[.119,.871,.332]],
  [[0,.925,.352],[.034,.928,.354],[.066,.927,.355],[.094,.917,.357],[.112,.903,.360],[.112,.890,.358],[.111,.878,.352]]];
const metalRows=[
  seam,
  [[0,1.003,.060],[.050,1.000,.060],[.086,.9895,.052],[.132,.960,.160],[.166,.920,.228],[.160,.884,.225],[.148,.812,.180]],
  [[0,1.003,.032],[.048,1.000,.034],[.094,.985,.042],[.139,.956,.128],[.170,.914,.186],[.166,.872,.182],[.156,.790,.150]],
  [[0,1.000,.006],[.046,.997,.008],[.098,.979,.036],[.143,.954,.098],[.168,.908,.156],[.146,.862,.146],[.150,.784,.122]],
  [[0,.988,-.035],[.047,.985,-.034],[.100,.968,-.018],[.146,.950,.030],[.169,.922,.052],[.144,.872,.050],[.156,.803,.046]],
  [[0,.968,-.078],[.052,.964,-.078],[.100,.949,-.070],[.140,.940,-.038],[.163,.921,-.025],[.141,.872,-.030],[.156,.808,-.022]],
  [[0,.940,-.112],[.060,.934,-.112],[.096,.924,-.106],[.127,.917,-.094],[.147,.902,-.085],[.137,.866,-.088],[.146,.822,-.082]],
  [[0,.900,-.140],[.072,.893,-.140],[.093,.887,-.137],[.110,.880,-.132],[.124,.868,-.128],[.126,.850,-.126],[.128,.834,-.122]],
  [[0,.846,-.156],[.080,.843,-.156],[.092,.841,-.155],[.102,.839,-.153],[.110,.838,-.150],[.114,.836,-.147],[.118,.834,-.143]]];
export function tank(m,level=2){
  const far=rows=>level?rows:rows.filter((_,i)=>i%2===0||i===rows.length-1);
  const cut=level>1?[1,2,1,2,2,1]:[1,1,1,1,1,1],along=level>1?2:1,both2=[...cut].reverse().concat(cut),wide=both2.reduce((a,b)=>a+b),mid=cut[0];
  const lay=(rows,style,steps=along)=>{
    const [points,faces]=net(whole(far(rows)),both2,steps);
    style(points,faces.map((f,i)=>[f,i%wide]))
  };
  lay(hood,(p,f)=>shell(m,p,f.map(q=>q[0]),red,paint,{crease:.8,about:[0,.86,.18]}),1);
  // A black band runs over the middle of the metal from the cap to the seat.
  lay(metalRows,(p,f)=>{
    const strip=([,k])=>k>=wide/2-mid&&k<wide/2+mid;
    shell(m,p,f.filter(q=>!strip(q)).map(q=>q[0]),alloy,metal,{crease:.8,about:[0,.84,.03]});
    shell(m,p,f.filter(strip).map(q=>q[0]),0x101113,shellPaint,{crease:.8,about:[0,.84,.03]})
  });
  if(!level)return;
  const n=[0,8,16,36][level];
  dial(m,[0,.996,.060],[0,1,.02],[[.062,-.006],[.0605,.0035],[.050,.0050]],n,0x101113,shellPaint);
  dial(m,[0,.996,.060],[0,1,.02],[[.0500,.0050],[.0480,.0088],[.0350,.0088],[.0335,.0072],[0,.0072]].slice(level>1?0:2),n,0xc4c7c9,steel);
  if(level>1)block(m,[0,1.0040,.056],[.030,.004,.044],0,0xb0b3b5,steel)
}

// ---- Clear screen: from the arched upper edge down to the round foot.
const bubble=[
  [[0,1.188,.570],[.036,1.183,.558],[.068,1.169,.538],[.098,1.137,.502],[.129,1.095,.478]],
  [[0,1.120,.628],[.034,1.117,.617],[.066,1.106,.593],[.094,1.083,.558],[.118,1.055,.537]],
  [[0,1.045,.684],[.032,1.042,.674],[.062,1.034,.652],[.086,1.018,.632],[.103,1.000,.617]],
  [[0,.968,.733],[.030,.967,.726],[.056,.962,.714],[.076,.954,.703],[.088,.945,.697]],
  [[0,.892,.774],[.024,.894,.770],[.044,.902,.758],[.058,.911,.745],[.069,.921,.732]]];
export function screen(m,level=2){
  const a=[1,1,2,3][level],b=[1,1,2,3][level],[points,faces]=net(whole(bubble),a,b),n=8*a+1,long=4*b;
  // u and v follow the panel, so the shader can draw its polished edge.
  shell(m,points,faces,0xdfe8ec,clear,{crease:1.4,about:[0,.95,.4],uv:(p,i)=>[(i%n)/(n-1),Math.floor(i/n)/long]})
}

// ---- Handlebars: yoke, damper, two short bars below the tank's top.
const half=[[-.034,0],[-.034,.022],[-.022,.044],[-.014,.074],[-.030,.100],[-.026,.128],[-.004,.143],[.020,.139],[.036,.122],[.040,.098],[.030,.074],[.040,.052],[.046,.026],[.046,0]];
const yoke=[...half,...half.slice(1,-1).reverse().map(([d,x])=>[d,-x])].map(([d,x])=>[-d,x]);
// A point of the steering head: up the stem, sideways and ahead of it.
const head=(h,x,d)=>[x,.930+h*tall+d*slant,stem(.930)-h*slant+d*tall];
// `levers` collects [first vertex, last, side] of each lever, for the seat view.
export function handlebars(m,level=2,levers){
  const n=[4,6,10,24][level],cut=v=>level>1?v:0,up=[0,tall,-slant];
  const fine=(rows,...keep)=>level>2?rows:keep.map(i=>rows[i]);
  if(level>1)slab(m,yoke,-.013,.013,0x1c1d20,metal,{bevel:.004,crease:.45,place:([h,x,d])=>head(h,x,-d)});
  else block(m,head(0,0,.010),[.270,.026,.070],-rake,0x1c1d20,metal);
  if(level>1)dial(m,head(.013,0,0),up,[[.021,0],[.021,.007],[.0175,.009],[.0095,.009],[.009,.004],[0,.004]],level>2?28:10,0xb0b3b5,steel);
  // Damper across the front of the yoke.
  if(level){
    rod(m,[-.070,.950,.492],[.060,.950,.492],.0115,0x111214,shellPaint,level>1?10:4);
    if(level>1){rod(m,[-.072,.950,.492],[-.062,.950,.492],.0128,gold,steel,10);rod(m,[.052,.950,.492],[.062,.950,.492],.0128,gold,steel,10);rod(m,[-.104,.950,.492],[.092,.950,.492],.0045,0xc4c7c9,steel,6)}
  }
  both(s=>{
    const x=s*legs;
    if(level)dial(m,[x,.954,fork(.954)],up,fine([[.0285,-.016],[.0285,.004],[.0265,.0065],[.0170,.0065],[.0165,.0045],[.0150,.0045]],0,2,3,5),level>2?30:level>1?14:n,0xc0c3c5,steel);
    if(level>1)dial(m,[x,.954,fork(.954)],up,fine([[.0150,.0045],[.0150,.0105],[.0132,.0125],[.0060,.0125],[.0050,.0185],[0,.0185]],0,2,3,5),level>2?24:9,0x2f74ab,steel);
    // Clamp round the fork leg and a bar that falls away from it.
    rod(m,[x,.880,fork(.880)],[x,.916,fork(.916)],.034,coal,metal,n);
    const [a,b]=grips.map(([p,q,r])=>[s*p,q,r]),way=unit(vec(a,b)),end=plus(b,way,.0135);
    rod(m,plus(a,way,-.120),a,.0125,coal,metal,n);
    rod(m,a,b,.017,0x1a1a1c,rubber,level>1?14:n);
    if(level>1)dial(m,b,way,fine([[.0165,0],[.0165,.006],[.0148,.0072],[.0148,.009],[.0165,.0102],[.0165,.019],[.0120,.0225],[.0050,.0225],[0,.0215]],0,5,6,8),level>2?24:n,0xb4b7b9,steel);
    else rod(m,b,plus(b,way,.0215),.0165,0xb4b7b9,steel,n);
    if(level>1)dial(m,plus(a,way,-.009),way,[[.0225,0],[.0225,.009],[.017,.009]],level>2?24:n,0x1a1a1c,rubber);
    block(m,[s*.227,.908,.452],[.058,.046,.046],-.3,0x1b1c1e,plastic,cut(.009));
    if(!level)return;
    // Lever with a ball end, and its perch.
    block(m,[s*.172,.890,.522],[.034,.026,.046],-.3,coal,metal,level>2?.006:0);
    const from=m.tile.length,line=lever.map(([p,q,r])=>[s*p,q,r]),tip=line.at(-1);
    sweep(m,line,t=>.0076-.0016*t,0x141517,shellPaint,level>2?9:level>1?6:4,level>2?10:level>1?6:3);
    if(level>1)m.oval(...tip,.0085,.0085,.0085,0x141517,level>2?14:6,level>2?9:3,shellPaint);
    levers?.push([from,m.tile.length,s])
  });
  // Fluid cups: the larger one on the right.
  const cup=(x,y,z,r,h)=>{
    rod(m,[x,y-h/2,z],[x,y+h/2-.008,z-.001],r*.92,0x4c463c,plastic,n);
    if(level>1)dial(m,[x,y+h/2-.012,z],[0,1,-.05],fine([[r,0],[r,.009],[r*.92,.012],[r*.5,.012],[0,.012]],0,1,2,4),n,0x141517,plastic);
    if(level>1)rod(m,[x+Math.sign(x)*.016,y-h/2+.004,z],[x+Math.sign(x)*.036,.900,z+.006],.005,0x8c8f91,steel,6)
  };
  cup(-.120,.990,.510,.025,.055);if(level)cup(.143,.985,.500,.0175,.040);
  if(level>1){
    const hose=(path,r)=>sweep(m,path,r,0x141516,rubber,level>2?16:5,level>2?7:4);
    hose([[.162,.888,.540],[.120,.875,.560],[.070,.850,.540],[.060,.800,.510]],.0045);
    hose([[-.162,.888,.540],[-.125,.870,.565],[-.080,.850,.545],[-.070,.790,.515]],.0045);
    // The small lever that frees neutral, right side only.
    block(m,[-.244,.938,.447],[.016,.022,.008],-.5,0x141517,plastic)
  }
}

// ---- Mirrors on the fairing: a flat twisted arm and a pointed leaf.
const leaf=[[.247,1.012],[.256,1.041],[.275,1.064],[.307,1.085],[.350,1.097],[.377,1.099],[.395,1.090],[.409,1.072],[.402,1.045],[.382,1.027],[.361,1.019],[.318,1.011],[.275,1.004],[.253,1.001]];
const sight=[[.284,1.021],[.292,1.050],[.318,1.074],[.352,1.086],[.380,1.087],[.397,1.069],[.390,1.045],[.372,1.032],[.330,1.022]];
export function mirrors(m,level=2){
  both(s=>{
    const arm=[[.205,.930,.600,.018,.006],[.226,.962,.602,.016,.006],[.246,.992,.602,.014,.007],[.262,1.020,.600,.012,.010]].filter((_,i)=>level>1||i%3===0);
    loft(m,arm.map(([x,y,z,w,t])=>[[t,0],[t*.6,w],[-t*.6,w],[-t,0],[-t*.6,-w],[t*.6,-w]].map(([a,b])=>[s*(x+a),y-a*.6,z+b])),0x17181a,plastic,{crease:.9});
    const rim=leaf.filter((_,i)=>level>1||i%2===0),fit=k=>k>.40?.553+(.40-k)*.4:.553+(.40-k)*.42;
    const mid=[.335,1.052],ring=(k,d,push=0)=>rim.map(([x,y])=>[s*(mid[0]+(x-mid[0])*k),mid[1]+(y-mid[1])*k,fit(x)+d-push*Math.max(0,x-.34)]);
    loft(m,[...(level>1?[ring(.96,.001)]:[]),ring(1,.006),...(level?[ring(.97,.024)]:[]),...(level>1?[ring(.80,.044,.10)]:[]),ring(level?.48:.7,.058,.16)],0x1b1c1f,plastic,{crease:level>1?.8:.6});
    // A clear signal lies in the front of the shell.
    if(level>1)shell(m,ring(.45,.0590,.16),[rim.map((_,i)=>i)],0x2a2b2e,amber,{about:[s*.335,1.05,.50]});
    const at=sight.map(([x,y])=>[s*x,y,fit(x)-.0006]),u=x=>(.397-x)/.113;
    shell(m,at,[sight.map((_,i)=>i)],0xb9c6cf,mirror,{about:[s*.335,1.05,.80],uv:q=>[s>0?u(q[0]):1-u(-q[0]),(q[1]-1.021)/.066]})
  })
}
// The display faces the rider from under a small hood: its centre, its upward
// direction and half its size.
export const display={at:[0,.975,.545],up:[0,Math.cos(30*RAD),Math.sin(30*RAD)],w:.082,h:.031};
export function clocks(m,level=2){
  const {at:[,y,z],up:[,c,k],w,h}=display,on=(x,v,d=0)=>[x,y+c*v+k*d,z+k*v-c*d];
  block(m,on(0,-.004,-.017),[2*w+.032,2*h+.036,.026],Math.atan2(k,c),0x131416,plastic,level>1?.007:0);
  if(!level)return;
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  shell(m,corners.map(([a,b])=>on(a*w,b*h,-.0032)),[[0,1,2,3]],0x9fc4d4,visor,{about:on(0,0,-.1),uv:(p,i)=>[.5-corners[i][0]/2,.5+corners[i][1]/2]});
  // A low wide arch that falls away toward the nose.
  shell(m,...net(whole([[[0,1.0105,.574],[.044,1.0105,.574],[.088,1.0100,.573],[.099,.985,.558]],[[0,1.000,.632],[.034,.987,.644],[.064,.968,.658],[.092,.952,.654]]]),level>1?2:1,1),0x1a1b1d,plastic,{crease:1,about:[0,.93,.57]})
}
