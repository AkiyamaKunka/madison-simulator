// The red four-cylinder motorcycle from outside, at three levels of detail:
// biplane wings, two slim lamps under a light brow, a bare metal tank, a
// hollow tail and swingarm, the silencer low under the engine. The shapes
// follow the side, front, rear and three-quarter photos of the real machine.
// Outlines are [z,y] as seen from the side. Axes and sizes are in
// motorcycle-vfour-numbers.js.
import * as T from 'three';
import {Shape,shell,net,sheet,loft,block,both,rod,sweep,spun,
  paint,plastic,metal,rubber,steel,lamp,brake,amber,vinyl,fins,disc,plate,chain,shellPaint,tread} from './motorcycle-shape.js';
import {TAU} from './geo.js';
import {vfour} from './motorcycle-vfour-numbers.js';
import {fairing,wings,tank,screen,handlebars,mirrors,clocks,panels,dial,slab,fork,stem,legs,
  red,gold,black,silver} from './motorcycle-vfour-front.js';

const joints={body:0,front:1,rear:2};
const {front,rear}=vfour.wheels,{pegs,pegRadius}=vfour;
const olive=0x6b6552,cast=0x85878a;
// Only the head of a bolt, facing outward.
const bolt=(m,s,x,y,z,r,color=0xa9acae,id=steel,n=6)=>shell(m,Array.from({length:n},(_,i)=>[s*x,y+r*Math.sin(i*TAU/n),z+r*Math.cos(i*TAU/n)]),[Array.from({length:n},(_,i)=>i)],color,id,{about:[s*(x-1),y,z]});
// A round cover on one side of the engine, given as [outward, radius].
const few=(level,rows,...keep)=>level>1?rows:keep.map(i=>rows[i]);
const cover=(m,s,x,y,z,rows,n,color,id=metal)=>spun(m,s*x,y,z,s,rows,n,color,id);

// ---- Wheels
function wheel(m,hub,level){
  const {y,z,r,w}=hub,own=hub===front,n=[12,19,38][level],k=[10,16,28][level],R=.2205,W=own?.0525:.088;
  const side=[[[.80,.735],[1,.855]],[[.80,.735],[1,.85],[.64,.970]],[[.80,.735],[1,.815],[.975,.870],[.80,.936],[.45,.982]]][level];
  const first=m.tile.length;
  spun(m,0,y,z,1,[...side.map(([d,q])=>[-d,q]),[0,1],...[...side].reverse()].map(([d,q])=>[d*w,q<.75?R:q*r]),n,0x1c1c1e,tread);
  // The shader draws the tread of a tire of .3 m.
  for(let i=first;i<m.tile.length;i++)m.uv[2*i+1]*=.3/r;
  spun(m,0,y,z,1,[[W,R+.003],[W-.004,R-.010],[W-.016,R-.017],[-W+.016,R-.017],[-W+.004,R-.010],[-W,R+.003]].filter((_,i)=>level>1||[[0,2,5],[0,2,3,5]][level].includes(i)),k,black,shellPaint);
  // Five spokes: a rib in the middle, slim halfway, wide again at the rim.
  const lead=own?.95:.12,deep=own?.024:.034,at=(q,t,x=0)=>[x,y+q*Math.cos(t),z+q*Math.sin(t)];
  const ring=(q,t,h,k)=>[[-k*.9,-h*.8],[-k*1.12,0],[-k*.9,h*.8],[0,h],[k*.9,h*.8],[k*1.12,0],[k*.9,-h*.8],[0,-h]].map(([x,e])=>at(q,t+e/q,x));
  for(let i=0;i<5;i++){
    const a=i*TAU/5+lead,sweepBack=.10;
    if(level<1){rod(m,at(.03,a),at(.2,a+sweepBack),.013,black,shellPaint,4,.011,false);continue}
    const rows=[[.036,0,.017,1.15],[.080,.28,.0118,.98],[.172,.90,.0100,.75],[.1975,1,.026,.70]].filter((_,j)=>level>1||j!==1);
    loft(m,rows.map(([q,t,h,k])=>{const s=ring(q,a+t*sweepBack,h,deep*k);return level>1?s:s.filter((_,j)=>j%2===0)}),black,shellPaint,{caps:false,crease:.45})
  }
  if(level)spun(m,0,y,z,1,own?[[-.066,.012],[-.066,.034],[-.045,.040],[.045,.040],[.066,.034],[.066,.012]]:[[-.085,.012],[-.085,.036],[-.05,.046],[.05,.046],[.085,.040],[.085,.012]],level>1?12:5,0x1f2023,metal);
  const rotor=(x,outer,inner,s,arms)=>{
    const k=[10,16,28][level];
    spun(m,x,y,z,s,[[.0025,outer],[.0025,inner]],k,0xc3c0bb,disc);
    if(level>1)spun(m,x,y,z,-s,[[.0025,outer],[.0025,inner]],k,0xc3c0bb,disc);
    if(!level)return;
    // A black carrier with open arms, silver buttons at their ends.
    const count=level>1?arms:5;
    for(let i=0;i<count;i++){
      const a=i*TAU/count,o=TAU/count,far=(q,t)=>at(q,t,x+s*.004);
      shell(m,[far(.038,a-.42*o),far(inner+.005,a-.11*o),far(inner+.005,a+.11*o),far(.038,a+.42*o)],[[0,1,2,3]],0x33353a,metal,{about:[x-s,y,z]});
      if(level>1)bolt(m,s,s*x+.0055,...at(inner+.002,a).slice(1),.0085,0xb9bcbd,steel,7)
    }
  };
  if(own){both(s=>rotor(s*.074,.165,.112,s,8));return}
  rotor(-.100,.1225,.082,-1,6);
  // Sprocket on the left: bright teeth on a dark carrier.
  const teeth=43;
  if(level>1){
    const points=[],faces=[];
    for(let i=0;i<teeth*2;i++){
      const a=i*TAU/teeth/2,q=i%2?.1045:.1115,j=2*i,k=(j+2)%(teeth*4);
      points.push(at(q,a,.126),at(.084,a,.126));faces.push([j,k,k+1,j+1])
    }
    shell(m,points,faces,0x9a9c9b,steel,{about:[-1,y,z]});
    for(let i=0;i<6;i++){const a=i*TAU/6;bolt(m,1,.1275,...at(.071,a).slice(1),.0075)}
  }else spun(m,.123,y,z,1,[[.003,.108],[.003,.084]],level?18:10,0x9a9c9b,steel);
  spun(m,.118,y,z,1,[[.007,.085],[.007,.060],[.012,.054],[.028,.040],[.028,.001]],[6,8,18][level],0x1a1b1d,metal)
}

// ---- Tail: a painted roof open in front and behind, over the seat's base.
const roof=[
  [[0,1.040,-.602],[.040,1.040,-.602],[.080,1.034,-.601],[.118,1.014,-.592],[.152,.982,-.571],[.172,.948,-.546],[.178,.913,-.527],[.177,.880,-.521],[.173,.857,-.530]],
  [[0,1.049,-.660],[.030,1.049,-.660],[.066,1.041,-.659],[.103,1.021,-.654],[.134,.994,-.642],[.152,.964,-.624],[.157,.934,-.607],[.154,.904,-.596],[.146,.876,-.596]],
  [[0,1.052,-.730],[.024,1.051,-.729],[.054,1.041,-.725],[.086,1.022,-.714],[.114,.998,-.700],[.130,.972,-.685],[.134,.946,-.671],[.131,.921,-.661],[.125,.897,-.655]],
  [[0,1.052,-.801],[.018,1.049,-.797],[.042,1.037,-.782],[.070,1.019,-.761],[.096,.999,-.740],[.112,.978,-.722],[.116,.956,-.709],[.114,.934,-.699],[.110,.914,-.692]]];
const base=[
  [[.156,.806,-.022],[.160,.795,-.037],[.162,.782,-.052],[.163,.766,-.068],[.162,.749,-.085]],
  [[.140,.826,-.085],[.156,.806,-.092],[.165,.786,-.105],[.166,.764,-.120],[.160,.735,-.138]],
  [[.120,.842,-.150],[.152,.812,-.156],[.168,.785,-.170],[.168,.752,-.187],[.153,.714,-.208]],
  [[.150,.785,-.235],[.163,.782,-.240],[.173,.772,-.246],[.167,.745,-.260],[.140,.711,-.278]],
  [[.150,.808,-.320],[.165,.803,-.322],[.176,.790,-.326],[.164,.762,-.336],[.118,.731,-.346]],
  [[.146,.838,-.395],[.164,.832,-.400],[.177,.820,-.406],[.157,.794,-.413],[.086,.766,-.420]],
  [[.134,.876,-.450],[.160,.866,-.460],[.178,.845,-.473],[.148,.823,-.480],[.066,.800,-.490]],
  [[.128,.915,-.500],[.150,.893,-.512],[.173,.857,-.532],[.138,.846,-.543],[.060,.835,-.550]],
  [[.116,.945,-.575],[.132,.925,-.588],[.146,.878,-.600],[.105,.882,-.602],[.052,.886,-.594]],
  [[.098,.965,-.640],[.106,.945,-.655],[.110,.914,-.692],[.084,.921,-.665],[.045,.936,-.636]]];
const saddle=[
  [[0,.836,-.150],[.045,.834,-.150],[.072,.826,-.151],[.088,.808,-.154]],
  [[0,.861,-.180],[.060,.860,-.180],[.098,.848,-.181],[.124,.806,-.188]],
  [[0,.860,-.250],[.085,.859,-.250],[.132,.842,-.250],[.162,.776,-.252]],
  [[0,.858,-.320],[.100,.858,-.320],[.147,.844,-.320],[.166,.796,-.322]],
  [[0,.862,-.385],[.100,.862,-.385],[.146,.850,-.385],[.164,.824,-.388]],
  [[0,.886,-.437],[.092,.886,-.437],[.134,.875,-.437],[.152,.853,-.440]],
  [[0,.915,-.476],[.078,.915,-.476],[.112,.905,-.478],[.132,.886,-.480]],
  [[0,.900,-.496],[.074,.898,-.496],[.105,.888,-.496],[.124,.876,-.496]]];
const hump=[
  [[0,.900,-.488],[.050,.896,-.490],[.074,.880,-.496]],
  [[0,.950,-.514],[.042,.947,-.516],[.066,.918,-.526]],
  [[0,1.010,-.529],[.036,1.006,-.531],[.054,.972,-.543]],
  [[0,1.024,-.545],[.036,1.020,-.548],[.054,.990,-.560]],
  [[0,1.044,-.602],[.033,1.0425,-.604],[.046,1.032,-.606]],
  [[0,1.0525,-.660],[.026,1.0515,-.660],[.032,1.046,-.660]],
  [[0,1.0545,-.755],[.010,1.0535,-.755],[.014,1.048,-.755]]];
function tail(m,level){
  const {panel,middle}=panels(m,level),fine=level>1?2:1;
  middle(roof,red,paint,[0,.94,-.60],{across:level>1?[1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1]:1,along:fine,keep:1,crease:.5});
  if(level)panel(roof[0].slice(1).map(([x,y,z])=>[[x,y,z],[x-.012,y-.010,z-.006]]),red,shellPaint,[0,.95,-.90],{across:1,along:fine});
  panel(level>1?base:base.filter((_,i)=>[0,2,5,7,9].includes(i)),red,paint,[0,.82,-.40],{across:fine,along:1,keep:1,crease:.7});
  middle(saddle,0x2c2e31,vinyl,[0,.72,-.33],{across:fine,along:1,keep:1,crease:1.1});
  middle(hump,0x1c1d20,plastic,[0,.92,-.66],{across:fine,along:1,keep:1,crease:.55});
  // Black panel under the tail, the floor of the tunnel, the grey box.
  middle([[[0,.950,-.650],[.046,.938,-.638]],[[0,.888,-.602],[.053,.886,-.596]],[[0,.832,-.558],[.061,.834,-.552]],[[0,.795,-.498],[.067,.800,-.492]],[[0,.760,-.420],[.087,.766,-.422]],[[0,.725,-.345],[.119,.731,-.348]],[[0,.705,-.275],[.141,.711,-.280]]],0x151618,plastic,[0,1.2,-.2],{across:1,along:1,keep:1});
  if(level){
    middle([[[0,.900,-.500],[.075,.895,-.500],[.130,.905,-.500]],[[0,.930,-.560],[.060,.925,-.560],[.118,.935,-.570]],[[0,.960,-.650],[.045,.955,-.650],[.098,.962,-.642]]],0x3a0f0d,shellPaint,[0,.5,-.5],{across:1,along:1});
    middle([[[0,1.040,-.690],[.030,1.038,-.690]],[[0,1.000,-.700],[.024,.998,-.700]],[[0,.950,-.655],[.024,.950,-.655]]],0x141517,plastic,[0,1,-.4],{across:1,along:1});
  }
  middle([[[0,.720,-.290],[.058,.718,-.290],[.066,.740,-.290]],[[0,.660,-.306],[.058,.664,-.306],[.070,.725,-.300]],[[0,.655,-.346],[.061,.659,-.345],[.075,.715,-.330]],[[0,.669,-.387],[.066,.673,-.385],[.077,.735,-.360]],[[0,.741,-.467],[.064,.744,-.463],[.072,.785,-.430]],[[0,.787,-.494],[.059,.789,-.491],[.064,.805,-.460]]],0x565c62,shellPaint,[0,.76,-.36],{across:1,along:1,keep:1,crease:.5});
  if(level>1)for(let i=0;i<5;i++){const t=.12+.18*i;block(m,[0,.671+.115*t,-.389-.107*t],[.100,.010,.008],.6,0x2f3338,plastic)}
  // Two C-shaped lamps, open between their legs.
  both(s=>{
    const c=[[[.026,.962,-.690],[.042,.960,-.690]],[[.029,1.000,-.708],[.045,.990,-.704]],[[.036,1.024,-.722],[.052,1.004,-.712]],[[.074,1.008,-.725],[.076,.990,-.712]],[[.108,.988,-.718],[.093,.976,-.706]],[[.110,.955,-.706],[.094,.952,-.700]],[[.104,.918,-.690],[.088,.924,-.688]]];
    shell(m,...net(c.map(([a,b])=>[a,a.map((v,i)=>v+.6*(b[i]-v))].map(([x,y,z])=>[s*x,y,z])),1,level>1?2:1),0xe0302a,lamp,{about:[s*.07,.97,-.50],crease:1.4,uv:p=>[0,0]})
  });
  // Slim arm with the plate, seven by four inches, and the signals.
  loft(m,[[.905,-.600,.034,.016],[.898,-.700,.026,.013],[.902,-.840,.022,.010],[.904,-.955,.034,.008]].filter((_,i)=>level||i%3===0).map(([y,z,w,h])=>[[-w,y-h,z],[-w,y+h*.5,z],[-w*.6,y+h,z],[w*.6,y+h,z],[w,y+h*.5,z],[w,y-h,z]]),0x1b1c1e,plastic,{crease:.7});
  const c=Math.cos(.42),k=Math.sin(.42),on=(x,v,d=0)=>[x,.800+v*c-d*k,-.972+v*k+d*c],corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  loft(m,[[.905,-.900,.030],[.850,-.935,.036],[.770,-.965,.030]].filter((_,i)=>level||i!==1).map(([y,z,w])=>[[-w,y,z+.008],[w,y,z+.008],[w,y,z-.004],[-w,y,z-.004]]),0x1b1c1e,plastic);
  shell(m,corners.map(([a,b])=>on(a*.089,b*.051)),[[0,1,2,3]],0xffffff,plate,{about:on(0,0,1),uv:(p,i)=>corners[i].map(v=>v/2+.5)});
  shell(m,corners.map(([a,b])=>on(a*.092,b*.054,.003)),[[0,1,2,3]],0x202023,plastic,{about:on(0,0,-1)});
  if(!level)return;
  both(s=>{
    rod(m,[s*.02,.897,-.905],[s*.096,.897,-.905],.0085,0x1b1c1e,plastic,level>1?7:4,.0085,false);
    m.oval(s*.128,.897,-.908,.038,.015,.016,0xd9d6cf,level>1?8:5,level>1?4:3,amber)
  });
  block(m,[0,.876,-.962],[.090,.024,.012],0,0x8f1c18,brake)
}

// ---- Frame, engine, silencer
const arch=(z,y)=>.176-.05*Math.max(0,z-.25);
function engine(m,level){
  const cut=v=>level>1?v:0,dark=0x1d1e20;
  // The heart of the machine: dark and closed, so no sky shows through.
  block(m,[0,.390,.060],[.260,.300,.340],0,dark,metal);
  block(m,[0,.640,.100],[.250,.260,.380],.25,dark,metal);
  block(m,[0,.868,.408],[.160,.124,.128],-.4,dark,metal);
  block(m,[0,.520,.300],[.250,.220,.120],.35,dark,metal);
  block(m,[0,.560,-.170],[.230,.260,.190],0,0x18191b,plastic);
  block(m,[0,.410,-.190],[.216,.140,.220],0,0x18191b,plastic);
  block(m,[0,.690,-.200],[.220,.110,.260],-.2,0x18191b,plastic);
  // Radiators: a tall one over a red bar with a slit, a small one below.
  shell(m,...net([[[-.160,.715,.500],[0,.715,.470],[.160,.715,.500]],[[-.162,.560,.462],[0,.560,.436],[.162,.560,.462]],[[-.140,.410,.430],[0,.410,.415],[.140,.410,.430]]],level?2:1,1),0x3a3c3f,fins,{about:[0,.55,0],crease:1});
  block(m,[0,.366,.414],[.268,.092,.024],.1,red,shellPaint);
  if(level)block(m,[0,.365,.4275],[.262,.022,.002],.1,0x101113,plastic);
  loft(m,[[.322,.402,.128],[.180,.380,.030]].map(([y,z,w])=>[[-w,y,z-.02],[-w,y,z],[w,y,z],[w,y,z-.02]]),0x4a4c50,fins);
  if(level>1)for(let i=0;i<9;i++){const y=.312-.0145*i,w=.122-.0098*i;block(m,[0,y,.400-.0022*i],[2*w,.004,.004],0,0xa9acae,steel)}
  both(s=>{
    // Black spar from the steering head down to the big bolt.
    sheet(m,[[.372,.884],[.330,.886],[.284,.876],[.253,.858],[.120,.790],[.040,.706],[.005,.690],[.006,.660],[.040,.655],[.112,.700],[.191,.755],[.273,.808],[.344,.822],[.380,.830]],arch,level,0x2b2d30,shellPaint,{only:s,step:.2,fold:.02,round:.004,flat:true});
    // Carbon plate under the tank, then the subframe that carries the seat.
    sheet(m,[[.093,.808],[-.022,.806],[-.053,.780],[-.084,.750],[-.030,.728],[.022,.710],[.070,.742],[.110,.772]],()=>.166,level,0x35373b,metal,{only:s,step:.2,fold:.02,flat:true});
    sheet(m,[[.050,.700],[.022,.712],[-.030,.730],[-.084,.752],[-.140,.737],[-.223,.714],[-.289,.716],[-.350,.735],[-.420,.768],[-.500,.805],[-.520,.812],[-.482,.778],[-.400,.735],[-.306,.694],[-.194,.706],[-.140,.690],[-.110,.690],[-.050,.690],[.000,.660],[.030,.650]],(z,y)=>.164+.25*Math.min(0,z+.20)+.10*Math.min(0,y-.70),level,0x222326,plastic,{only:s,step:.2,fold:.03,flat:true});
    if(level)cover(m,s,.163,.677,.027,few(level,[[0,.030],[.015,.030],[.019,.022],[.019,0]],0,1,3),[6,7,12][level],0x2b2d30);
    if(level>1)cover(m,s,.181,.677,.027,[[0,.015],[.004,.013],[.004,0]],10,0xb9bcbd,steel)
  });
  // Left: closed black covers, olive cylinder head and generator cover.
  sheet(m,[[.047,.608],[.016,.651],[-.050,.675],[-.112,.696],[-.155,.663],[-.160,.600],[-.124,.548],[-.027,.546],[.002,.503],[.032,.530],[.046,.570]],(z,y)=>.172-.10*Math.abs(y-.615)-.12*Math.max(0,-.08-z),level,0x2b2c30,shellPaint,{only:1,step:.2,fold:.03,round:.010});
  if(level>1)slab(m,[[-.013,.612],[-.058,.628],[-.127,.639],[-.153,.601],[-.120,.560],[-.023,.572]],.160,.181,0x303136,shellPaint,{bevel:.010});
  if(level>1)slab(m,[[-.172,.606],[-.187,.619],[-.222,.620],[-.229,.637],[-.262,.638],[-.262,.606],[-.232,.590],[-.226,.540],[-.176,.552],[-.164,.575]],.104,.123,0x67696c,metal,{bevel:.007});
  slab(m,[[.130,.720],[.040,.655],[.050,.560],[.120,.560]],.10,.150,0x1b1c1e,plastic,{bevel:cut(.006)});
  if(level)slab(m,[[.104,.600],[.070,.606],[.030,.565],[-.010,.505],[.060,.500],[.104,.540]],.10,.146,0x4d4737,metal,{bevel:cut(.012)});
  cover(m,1,.140,.457,.115,few(level,[[.024,.061],[.050,.060],[.059,.049],[.061,0]],1,2,3),[8,10,22][level],olive);
  if(level>1){
    slab(m,[[.147,.453],[.128,.472],[.111,.475],[.078,.456],[.078,.450],[.109,.430],[.132,.441]],.200,.2045,0x7f7863,metal,{bevel:.002});
    cover(m,1,.2045,.455,.113,[[0,.018],[.002,.0165],[.002,0]],10,0x7f7863);
    for(const z of [.140,.087])bolt(m,1,.2050,.4525,z,.005,0xb4b6b0);
    block(m,[.170,.462,-.040],[.050,.110,.090],.3,0x26272a,metal,.012);
    for(const [z,y] of [[-.052,.668],[-.140,.612],[-.030,.560],[.100,.690]])bolt(m,1,z>.05?.153:z>-.1?.1795:.1745,y,z,.0055,0x45464a,metal);
  }else if(level)block(m,[.165,.462,-.040],[.050,.110,.090],.3,0x26272a,metal);
  // Right: an open black half-moon over the dry clutch and its red hub.
  const {y:cy,z:cz}={y:.420,z:.002},n=[8,11,20][level];
  cover(m,-1,.140,cy,cz,few(level,[[.030,.094],[.074,.092],[.086,.086],[.086,.078],[.070,.076]],1,2,4),n,0x151618);
  cover(m,-1,.200,cy,cz,few(level,[[0,.078],[.004,.060],[.009,.058],[.009,.020]],0,3),n,0x3a3833,metal);
  if(level)cover(m,-1,.206,cy,cz,few(level,[[0,.021],[.009,.018],[.009,0]],0,2),level>1?10:6,0xa51d1b,shellPaint);
  {
    // The shield covers the upper front half and leans across the hub.
    const points=[],faces=[],k=level>1?14:7,turn=.62;
    for(let j=0;j<4;j++)for(let i=0;i<=k;i++){
      const a=turn+Math.PI*i/k,q=[.080,.066,.040,0][j],x=[.226,.231,.234,.235][j];
      points.push([-x,cy+q*Math.sin(a),cz+q*Math.cos(a)]);
      if(i&&j){const e=j*(k+1)+i;faces.push([e-k-2,e-k-1,e,e-1])}
    }
    shell(m,points,faces,0x1b1c1f,shellPaint,{about:[0,cy,cz],crease:.9})
  }
  slab(m,[[.110,.700],[.020,.690],[-.120,.640],[-.130,.560],[-.020,.500],[.110,.540]],-.090,-.130,0x1a1b1d,plastic,{bevel:cut(.01)});
  if(level){
    // Strut from the big bolt to the engine, black hoses and olive castings behind it.
    rod(m,[-.166,.677,.027],[-.142,.585,-.026],.0115,0x2b2d30,shellPaint,level>1?8:5);
    slab(m,[[.108,.560],[.060,.585],[-.010,.560],[-.060,.520],[.010,.505],[.100,.515]],-.120,-.150,0x4d4737,metal,{bevel:cut(.008)});
    if(level>1){
      bolt(m,-1,.150,.585,-.026,.008);
      for(const d of [0,1,2])sweep(m,[[-.140,.640-.018*d,.060],[-.158,.560-.012*d,.000-.02*d],[-.156,.545-.014*d,-.070],[-.140,.560-.014*d,-.140]],.007,0x141517,rubber,4,4);
      for(let i=0;i<7;i++){const a=.2+i*TAU/7;bolt(m,-1,.2265,cy+.086*Math.sin(a),cz+.086*Math.cos(a),.0045)}
    }
  }
  // The big black pipe cover in front of the swingarm, right side only.
  sheet(m,[[-.302,.660],[-.266,.667],[-.236,.665],[-.205,.649],[-.185,.629],[-.155,.593],[-.125,.573],[-.094,.566],[-.130,.543],[-.155,.517],[-.186,.492],[-.237,.459],[-.294,.436],[-.315,.420],[-.309,.395],[-.299,.359],[-.305,.347],[-.340,.341],[-.361,.349],[-.376,.400],[-.388,.461],[-.395,.523],[-.393,.553],[-.384,.584],[-.363,.609],[-.338,.640]],
    (z,y)=>{const u=(z+.285)/.125,v=(y-.560)/.130,q=Math.min(1,u*u+v*v*.8);return .178-.048*q*q},level,0x1f2022,shellPaint,{only:-1,step:.062,fold:.05,round:.010});
  rod(m,[-.135,.352,-.330],[-.128,.300,-.300],.026,0x8b7d6d,steel,level>1?12:6,.028,false);
  silencer(m,level);controls(m,level)
}
// Eight corners, wider on the right, which also rises higher.
const muffler=[ // z, bottom, left: side top, chamfer; right: side top, chamfer; half width
  [.060,.158,.172,.182,.185,.205,.080],[.010,.157,.200,.218,.222,.262,.128],[-.055,.157,.232,.262,.246,.284,.146],[-.160,.157,.250,.294,.270,.324,.150],
  [-.235,.157,.250,.294,.280,.346,.150],[-.290,.158,.248,.290,.272,.330,.150],[-.345,.160,.244,.284,.246,.292,.146],[-.390,.190,.236,.276,.234,.276,.132],[-.405,.212,.232,.262,.228,.258,.118]];
function silencer(m,level){
  const rows=muffler.filter((_,i)=>level>1||(level?i!==2&&i!==5:[0,3,4,6,8].includes(i)));
  loft(m,rows.map(([z,b,l,L,r,R,w])=>[[-w+.040,b,z],[w-.040,b,z],[w,b+.030<l-.004?b+.030:l-.004,z],[w,l,z],[w-.045,L,z],[.020,(L+R)/2+.004,z],[-w+.045,R,z],[-w,r,z],[-w,b+.030<r-.004?b+.030:r-.004,z]]),0x2f2e32,metal,{crease:.42});
  // An opening on each side at the rear, facing back.
  if(level)both(s=>{
    slab(m,[[-.340,.166],[-.386,.190],[-.408,.214],[-.399,.236],[-.360,.226],[-.330,.190]],s*.118,s*.151,0x232326,metal,{bevel:level>1?.004:0});
    if(level>1)shell(m,[[s*.124,.200,-.4005],[s*.144,.200,-.4005],[s*.144,.226,-.4065],[s*.124,.226,-.4065]].map(([x,y,z])=>[x,y,z-.006]),[[0,1,2,3]],0x060607,plastic,{about:[s*.13,.21,0]})
  });
  // Black tray between the red panel and the silencer.
  loft(m,[[.215,.156,.170,.060],[.150,.152,.225,.112],[.060,.152,.255,.138],[-.020,.154,.262,.140]].map(([z,b,t,w])=>[[-w*.8,b,z],[w*.8,b,z],[w,t,z],[-w,t,z]]),0x161719,plastic,{crease:.5})
}
function controls(m,level){
  const cut=v=>level>1?v:0,n=[4,6,10][level];
  both(s=>{
    const [a,b]=pegs.map(([x,y,z])=>[s*x,y,z]);
    rod(m,[s*.170,.417,-.285],a,.009,cast,metal,n);
    rod(m,a,b,pegRadius,0xb0b2b4,metal,n);
    // Cast plate round the pivot, two arms back to the peg, a guard for the heel.
    if(level){cover(m,s,.160,.454,-.134,few(level,[[0,.034],[.016,.033],[.020,.028],[.020,.017]],0,3),level>1?11:7,silver);if(level>1)cover(m,s,.170,.454,-.134,[[.009,.0185],[.009,.012],[.002,0]],8,0x141517,plastic)}
    if(level>1){
      rod(m,[s*.172,.472,-.165],[s*.188,.430,-.270],.0085,cast,metal,7);rod(m,[s*.172,.405,-.140],[s*.188,.415,-.280],.0085,cast,metal,7);
      block(m,[s*.186,.424,-.284],[.026,.044,.036],0,cast,metal,.006);
      bolt(m,s,.181,.473,-.164,.009);bolt(m,s,.181,.402,-.132,.009)
    }else if(level)slab(m,[[-.140,.480],[-.290,.440],[-.290,.405],[-.140,.395]],s*.165,s*.180,cast,metal);
    const heel=s>0?[[-.263,.458],[-.315,.510],[-.353,.516],[-.350,.493],[-.315,.437],[-.285,.436]]:[[-.301,.479],[-.339,.507],[-.372,.509],[-.354,.463],[-.325,.453],[-.301,.440]];
    if(level)slab(m,heel,s*.196,s*.203,cast,metal,{bevel:cut(.002)});
    if(level>1)slab(m,s>0?[[-.300,.480],[-.322,.500],[-.340,.503],[-.322,.470]]:[[-.318,.484],[-.341,.499],[-.358,.500],[-.345,.470]],s*.2025,s*.2036,0x17181a,plastic)
  });
  if(level<2)return;
  // Gear pedal on the left, rear brake pedal on the right.
  sweep(m,[[.190,.405,-.255],[.200,.372,-.215],[.206,.346,-.172]],.0060,cast,metal,6,6);
  rod(m,[.200,.340,-.169],[.238,.340,-.169],.0095,0x1b1c1e,rubber,9);
  rod(m,[.186,.398,-.140],[.196,.390,-.250],.0045,cast,metal,6);
  sweep(m,[[-.190,.400,-.250],[-.202,.372,-.215],[-.208,.352,-.178]],.0065,cast,metal,6,6);
  block(m,[-.218,.354,-.170],[.040,.012,.028],0,cast,metal,.003);
  // The side stand, folded back along the panel.
  rod(m,[.170,.272,.015],[.176,.302,-.180],.0095,0x2a2b2e,metal,8,.0085);
  rod(m,[.176,.302,-.180],[.196,.300,-.205],.0075,0x2a2b2e,metal,6)
}

// ---- Rear: hollow arms on both sides, chain, shock, tire hugger
const armLeft=[[-.208,.529],[-.346,.528],[-.450,.520],[-.492,.510],[-.534,.484],[-.596,.464],[-.638,.448],[-.711,.422],[-.764,.386],[-.806,.355],[-.822,.335],[-.812,.315],[-.770,.310],[-.723,.302],[-.661,.294],[-.578,.291],[-.494,.290],[-.403,.289],[-.390,.327],[-.353,.353],[-.300,.372],[-.215,.440]];
const holeLeft=[[-.483,.364],[-.493,.416],[-.545,.443],[-.597,.432],[-.638,.411],[-.660,.380],[-.655,.333],[-.598,.317],[-.556,.315],[-.515,.322],[-.494,.343]];
const armRight=[[-.340,.480],[-.420,.498],[-.461,.499],[-.502,.492],[-.543,.480],[-.584,.464],[-.625,.446],[-.666,.433],[-.708,.407],[-.749,.378],[-.772,.359],[-.805,.349],[-.820,.332],[-.807,.315],[-.761,.314],[-.709,.306],[-.668,.297],[-.607,.295],[-.484,.293],[-.432,.295],[-.396,.313],[-.340,.360]];
const holeRight=[[-.657,.375],[-.649,.392],[-.626,.413],[-.584,.433],[-.543,.447],[-.518,.453],[-.492,.444],[-.464,.426],[-.450,.400],[-.448,.375],[-.463,.349],[-.483,.326],[-.504,.318],[-.576,.320],[-.622,.331],[-.649,.344]];
function rearEnd(m,level){
  const cut=v=>level>1?v:0,arm=0x1a1b1d,{middle}=panels(m,level);
  for(const [s,ring,hole,x] of [[1,armLeft,holeLeft,.196],[-1,armRight,holeRight,.182]]){
    const out=(z,y)=>x-.030*Math.max(0,(-.62-z)/.2)-.012*Math.max(0,(z+.40)/.2);
    sheet(m,ring,out,level,arm,shellPaint,{only:s,holes:[hole],step:.2,round:.007,fold:.042,flat:true});
    if(level>1){ // the inner wall, seen past the wheel
      sheet(m,ring,(z,y)=>out(z,y)-.046,1,0x141517,shellPaint,{only:s,holes:[hole],fold:0,flat:true});
    }
    // Bright plates at the axle, with its nut.
    block(m,[s*(x-.018),.334,-.750],[.012,.044,.100],-.12,0xb0b2b4,steel,cut(.005));
    rod(m,[s*.12,rear.y,rear.z],[s*(x-.002),rear.y,rear.z],.017,0x35363a,steel,[5,8,14][level])
  }
  block(m,[0,.440,-.300],[.330,.150,.110],.1,arm,shellPaint);
  if(level)slab(m,[[-.497,.518],[-.560,.506],[-.666,.490],[-.776,.475],[-.766,.470],[-.624,.483],[-.598,.464],[-.540,.483]],.112,.134,0x151618,plastic);
  middle([[[0,.689,-.632],[.030,.686,-.627],[.046,.677,-.619]],[[0,.673,-.576],[.055,.663,-.567],[.086,.637,-.557]],[[0,.651,-.520],[.065,.637,-.510],[.101,.601,-.500]],[[0,.611,-.455],[.070,.593,-.445],[.110,.551,-.438]],[[0,.561,-.405],[.072,.546,-.395],[.112,.516,-.395]]],0x1c1d1f,plastic,[0,rear.y,rear.z],{keep:1,crease:.9});
  middle([[[0,.700,-.345],[.105,.690,-.335]],[[0,.600,-.374],[.105,.590,-.362]],[[0,.470,-.385],[.105,.470,-.375]]],0x151618,plastic,[0,.58,0],{across:1,along:1,keep:1});
  // Shock with its gold reservoir, left of the middle.
  if(level){
    rod(m,[.095,.596,-.262],[.095,.634,-.344],.0215,gold,steel,level>1?14:7);
    if(level>1){rod(m,[.095,.588,-.244],[.095,.6005,-.2712],.0235,0x1b1c1e,metal,12);block(m,[.088,.580,-.212],[.036,.052,.040],.4,0xa9acae,metal,.006);for(const [y,z] of [[.552,-.246],[.616,-.238]])dial(m,[.115,y,z],[1,0,0],[[.013,0],[.013,.011],[0,.012]],9,gold,steel)}
    rod(m,[.070,.625,-.170],[.070,.480,-.235],.028,0x8f9294,metal,level>1?12:6)
  }
  // Chain: two straight runs and the bend round the sprocket.
  const run=(a,b)=>block(m,[.125,(a[1]+b[1])/2,(a[0]+b[0])/2],[.012,.013,Math.hypot(a[0]-b[0],a[1]-b[1])],-Math.atan2(b[1]-a[1],b[0]-a[0]),0xa09e99,chain);
  run([-.744,.444],[-.100,.470]);run([-.750,.225],[-.100,.392]);
  if(level>1)shell(m,...net(Array.from({length:15},(_,i)=>{const a=1.55+3.18*i/14;return [.103,.117].map(q=>[.1315,rear.y+q*Math.sin(a),rear.z+q*Math.cos(a)])})),0xa09e99,chain,{about:[-1,rear.y,rear.z]});
  // Rear caliper under the disc.
  if(level){
    slab(m,[[-.690,.262],[-.700,.292],[-.745,.300],[-.775,.268],[-.770,.226],[-.735,.205],[-.695,.220]],-.090,-.136,cast,metal,{bevel:cut(.008)});
    if(level>1)for(const z of [-.715,-.752])dial(m,[-.135,.250,z],[-1,0,0],[[.013,0],[.013,.006],[0,.008]],8,0x8d9093,metal)
  }
}

// ---- Fork, calipers, front fender
const crownRows=[
  [[0,.547,.934],[.030,.545,.930],[.050,.540,.918]],
  [[0,.583,.880],[.044,.577,.878],[.076,.552,.870]],
  [[0,.611,.806],[.050,.603,.806],[.084,.566,.806]],
  [[0,.623,.725],[.052,.615,.725],[.088,.574,.728]],
  [[0,.622,.640],[.050,.612,.642],[.087,.572,.650]],
  [[0,.600,.580],[.046,.590,.584],[.082,.560,.595]],
  [[0,.574,.537],[.040,.566,.541],[.074,.545,.552]]];
const legRows=[ // y, front, back, how far the outside reaches
  [.545,.790,.662,.131],[.500,.804,.688,.134],[.440,.816,.716,.134],[.380,.818,.740,.134],[.332,.810,.760,.132],[.306,.790,.768,.126]];
function frontEnd(m,level){
  const n=[5,8,15][level],cut=v=>level>1?v:0,{middle,panel}=panels(m,level),fine=level>1?2:1;
  handlebars(m,level);
  block(m,[0,.765,stem(.765)+.016],[.280,.040,.075],-vfour.size.rake,0x1c1d20,metal,cut(.01));
  both(s=>{
    const x=s*legs,at=y=>[x,y,fork(y)];
    rod(m,at(.945),at(.479),.0255,gold,steel,n,.0255,false);
    if(level)rod(m,at(.540),at(.479),.0285,gold,steel,n);
    rod(m,at(.480),at(.385),.0215,0xb9a888,steel,n,.0215,false);
    if(level>1)rod(m,at(.482),at(.472),.0275,0x141517,rubber,n);
    // Foot: a sleeve, then the casting that holds axle and caliper.
    rod(m,at(.396),at(.312),.0265,0x2c2d30,metal,n,.0300);
    const axle=s>0?.141:.131;
    rod(m,[s*.090,front.y,front.z],[s*axle,front.y,front.z],.026,0x2c2d30,metal,n,.023);
    if(level)dial(m,[s*axle,front.y,front.z],[s,0,0],few(level,[[.0195,-.004],[.0195,.004],[.0120,.004],[.0110,-.001],[0,-.001]],1,4),level>1?10:6,0xb9bcbd,steel);
    if(level)slab(m,[[.742,.326],[.700,.346],[.640,.345],[.600,.300],[.630,.284],[.735,.274]],s*.090,s*.112,0x6e7074,metal,{bevel:cut(.005)});
    slab(m,few(level,[[.644,.398],[.612,.410],[.580,.408],[.561,.372],[.543,.298],[.565,.284],[.600,.285],[.622,.315],[.640,.350]],0,2,4,6,8),s*.090,s*.130,0x96989b,metal,{bevel:cut(.012)});
    if(level>1){
      for(const [z,y] of [[.582,.318],[.606,.370]])dial(m,[s*.1295,y,z],[s,0,0],[[.0145,0],[.0145,.003],[0,.004]],9,0x7e8184,metal);
      sweep(m,[[s*.104,.405,.590],[s*.116,.460,.565],[s*.092,.560,.560],[s*.070,.700,.520]],.0045,0x131415,rubber,5,4);
      // A flat reflector on the fork, as on the road.
      cover(m,s,.139,.440,.655,[[0,.020],[.004,.019],[.004,0]],12,0xa34a18,amber)
    }
  });
  middle(crownRows,0x303135,shellPaint,[0,front.y,front.z],{keep:1,across:fine,along:fine,crease:.9});
  panel(legRows.filter((_,i)=>level>1||i%2===0).map(([y,f,b,x])=>{const d=(f-b)*.22;return [[x-.004,y,b],[x,y,(f+b)/2],[x-.003,y,f-d],[(x+.086)/2+.004,y,f],[.089,y,f-.8*d],[.086,y,(f+b)/2]]}),0x303135,shellPaint,[.108,.44,.70],{keep:1,across:fine,along:1,crease:.9});
  // The shoulder between the crown and each leg.
  panel([[[.078,.555,.862],[.092,.549,.824],[.1125,.545,.790]],[[.084,.567,.806],[.108,.567,.793],[.128,.545,.772]],[[.088,.574,.728],[.112,.575,.726],[.131,.545,.726]],[[.086,.571,.648],[.108,.566,.654],[.127,.545,.662]]],0x303135,shellPaint,[.10,.40,.72],{across:fine,along:1,keep:1});
  if(level>1)both(s=>{for(const [z,y] of [[.752,.492],[.768,.412]])bolt(m,s,.1345,y,z,.0075,0x35363a,metal)})
}

// One batch for all solid parts and one for the see-through screen.
const reach=new T.Sphere(new T.Vector3(0,.60,-.02),1.30);
export function machine(level=2){
  const m=new Shape();
  m.on(joints.body,()=>{
    fairing(m,level);wings(m,level);tank(m,level);tail(m,level);engine(m,level);rearEnd(m,level);
    mirrors(m,level);clocks(m,level);frontEnd(m,level)
  });
  m.on(joints.front,()=>wheel(m,front,level));
  m.on(joints.rear,()=>wheel(m,rear,level));
  const g=m.build();g.boundingSphere=reach.clone();return g
}
export function glazing(level=2){
  const m=new Shape();
  m.on(joints.body,()=>screen(m,level));
  const g=m.build();g.boundingSphere=reach.clone();return g
}
export {fairing,wings,tank,screen,handlebars,mirrors,clocks};
