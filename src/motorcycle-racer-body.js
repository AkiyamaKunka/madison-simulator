// The white sport motorcycle seen from outside, at three levels of detail:
// low split nose with closed wings, a black belly with the silver engine above
// it, a short silver muffler on the right only, and a high tail with a gap of
// air over the wide rear tire. Shapes and places follow side, front and
// three-quarter photos. Numbers and axes: motorcycle-racer-numbers.js.
import * as T from 'three';
import {Shape,shell,net,bend,sheet,loft,block,both,rod,sweep,spun,plastic,metal,rubber,steel,paint,
  lamp,brake,amber,vinyl,fins,disc,plate,chain,shellPaint,tread} from './motorcycle-shape.js';
import {TAU} from './geo.js';
import {racer} from './motorcycle-racer-numbers.js';
import {fairing,tank,pair,middle,slab,thin,dial,bolt,white,sky,navy,red,matte,coal} from './motorcycle-racer-fairing.js';
import {screen,handlebars,mirrors,clocks,fork} from './motorcycle-racer-front.js';

// Moving groups, the same numbers as on every motorcycle.
const joints={body:0,front:1,rear:2};
const {front,rear}=racer.wheels;
const gloss=0x141416,arm=0x716d65,bare=0xb4b3b1,pipe=0x8a8178,cast=0x2a2b2e;

// ---- Wheels
const around=(hub,q,t,x=0)=>[x,hub.y+q*Math.cos(t),hub.z+q*Math.sin(t)];
function tire(m,hub,level,rim){
  const {y,z,r,w}=hub,from=m.tile.length,n=[12,20,40][level];
  const line=[[-.76,.735],[-.97,.81],[-1,.875],[-.86,.935],[-.50,.985],[0,1],[.50,.985],[.86,.935],[1,.875],[.97,.81],[.76,.735]];
  spun(m,0,y,z,1,(level>1?line:line.filter((_,i)=>level?i!==1&&i!==4&&i!==6&&i!==9:[0,2,5,8,10].includes(i))).map(([d,k])=>[d*w,k<.75?rim:k*r]),n,0x232325,tread);
  // The tread pattern is drawn by the share of the radius.
  for(let i=from;i<m.tile.length;i++)m.uv[2*i+1]/=r
}
function rotor(m,hub,x,outer,inner,s,level){
  const k=[8,16,32][level],{y,z}=hub;
  spun(m,x,y,z,s,[[.0025,outer],[.0025,inner]],k,0xc9cbca,disc);
  if(level>1)spun(m,x,y,z,-s,[[.0025,outer],[.0025,inner]],k,0xc9cbca,disc)
}
function wheel(m,hub,level){
  const {y,z,w}=hub,own=hub===front,R=.2185,W=w-(own?.014:.022);
  tire(m,hub,level,R);
  const half=[[W,R+.002],[W-.004,R-.013]].slice(0,level>1?2:1);
  spun(m,0,y,z,1,[...half,[0,R-.026],...half.map(([x,q])=>[-x,q]).reverse()],[12,20,40][level],gloss,shellPaint);
  // Seven slim spokes, a little curved, wide at the hub and at the rim.
  const wide=own?.017:.022,ring=(q,t,h,k)=>[[-k,-h],[-k*.5,h],[k*.5,h],[k,-h]].map(([x,e])=>around(hub,q,t+e/q,x));
  for(let i=0;i<7;i++){
    const a=i*TAU/7+(own?.12:.30);
    if(level<1){rod(m,around(hub,.03,a),around(hub,.2,a),.011,gloss,shellPaint,3,.011,false);continue}
    const rows=[ring(.036,a-.10,.014,wide*1.15),ring(.075,a-.03,.0095,wide),ring(.150,a,.0075,wide*.8),ring(.203,a-.02,.016,wide*.9)];
    loft(m,level>1?rows:[rows[0],rows[3]],gloss,shellPaint,{caps:false})
  }
  // Tape on the rim in three colors, twice round on each side. The order runs
  // the other way on the right.
  if(level)both(s=>{for(const start of [0,Math.PI]){
    let a=start+(s>0?.10:2.16);
    for(const [color,l] of s>0?[[sky,.62],[navy,.24],[red,.46]]:[[red,.46],[navy,.24],[sky,.62]]){
      const k=level>1?Math.ceil(l/.13):2,b=a;a+=l;
      shell(m,...net(Array.from({length:k+1},(_,j)=>[[.2068,.0024],[.2212,-.0012]].map(([q,d])=>around(hub,q,b+l*j/k,s*(W-d))))),color,shellPaint,{crease:1.2,about:[-s,y,z]})
    }
  }});
  if(!level)spun(m,0,y,z,1,[[-.07,.045],[.07,.045]],5,0x1b1c1e,metal);
  else spun(m,0,y,z,1,[[-.070,.014],[-.068,.031],[-.045,.042],[.045,.042],[.068,.031],[.070,.014]].filter((_,i)=>level>1||i%3!==1),level>1?12:6,0x1b1c1e,metal);
  const carrier=(x,s,inner,legs)=>{
    // Dark arms from the hub to the disc, each with a bright button.
    for(let i=0;i<legs;i++){
      const a=i*TAU/legs+.2,at=(q,t)=>[x+s*.004,...around(hub,q,t).slice(1)];
      shell(m,[at(.036,a-.34),at(inner*.72,a-.14),at(inner+.006,a-.075),at(inner+.006,a+.075),at(inner*.72,a+.06),at(.036,a+.10)],[[0,1,4,5],[1,2,3,4]],0x1c1d20,metal,{about:[x-s,y,z]});
      if(level>1)bolt(m,1,x+s*.0062,...at(inner+.002,a).slice(1),.0075,0xb9bcbd,6,s)
    }
  };
  if(own){both(s=>{rotor(m,hub,s*.075,.16,.112,s,level);if(level)carrier(s*.075,s,.112,level>1?9:5)});return}
  rotor(m,hub,-.08,.11,.068,-1,level);if(level)carrier(-.08,-1,.068,level>1?6:4);
  // The chain runs on the left, over a dark sprocket on an open spider.
  if(level>1){
    const teeth=46,points=[],faces=[];
    for(let i=0;i<teeth*2;i++){
      const a=i*TAU/teeth/2,j=2*i,k=(j+2)%(teeth*4);
      points.push([.095,...around(hub,i%2?.109:.116,a).slice(1)],[.095,...around(hub,.092,a).slice(1)]);faces.push([j,k,k+1,j+1])
    }
    shell(m,points,faces,0x2a2b2d,metal,{about:[-1,y,z]})
  }else spun(m,.092,y,z,1,[[.003,.114],[.003,.090]],level?16:8,0x2a2b2d,metal);
  // The far side of the sprocket.
  if(level>1)spun(m,.092,y,z,-1,[[0,.114],[0,.090]],20,0x2a2b2d,metal);
  if(level)for(let i=0;i<5;i++){
    const a=i*TAU/5,at=(q,t)=>around(hub,q,t,.0945);
    shell(m,[at(.044,a-.34),at(.070,a-.13),at(.094,a-.24),at(.094,a+.24),at(.070,a+.13),at(.044,a+.34)],[[0,1,4,5],[1,2,3,4]],0x2a2b2d,metal,{about:[-1,y,z]});
    if(level>1)rod(m,at(.078,a),around(hub,.078,a,.107),.0085,0xb9bcbd,steel,5)
  }
  spun(m,.092,y,z,1,[[.003,.050],[.020,.036],[.020,.001]],[5,8,16][level],0x1a1b1d,metal)
}

// ---- Black belly with its opening, and the strut that rises behind the vent.
const pan=bend([[.493,.529,.216],[.439,.490,.208],[.401,.373,.172],[.402,.312,.146],[.411,.252,.116],[.433,.159,.066],[.241,.152,.090],[.192,.195,.126],[.095,.251,.160],[-.061,.277,.172],[-.082,.302,.176],
  [.056,.318,.186],[.187,.377,.204],[.159,.471,.207],[.056,.621,.205],[.140,.608,.214],[.152,.538,.212],[.262,.443,.214],[.382,.470,.214],[.300,.360,.186,.001],[.300,.260,.140,.001],[.200,.310,.176,.001]]);
const frontEdge=[[.493,.529],[.462,.512],[.439,.490],[.425,.468],[.417,.442],[.407,.408],[.401,.373],[.400,.342],[.402,.312],[.406,.282],[.411,.252],[.433,.159]];
const topEdge=[[.140,.612],[.120,.574],[.127,.552],[.152,.538],[.177,.528],[.198,.514],[.213,.496],[.226,.470],[.240,.450],[.262,.443],[.304,.453],[.342,.474],[.382,.474]];
const bellyLeft=[...frontEdge,[.241,.152],[.192,.195],[.095,.251],[.005,.280],[.056,.318],[.094,.344],[.155,.360],[.187,.377],[.198,.398],[.196,.424],[.159,.471],[.093,.607],[.056,.625],...topEdge];
const bellyRight=[...frontEdge,[.241,.152],[.192,.195],[.095,.251],[.005,.273],[-.061,.277],[-.082,.302],[.016,.311],[.094,.343],[.160,.368],[.189,.403],[.193,.437],[.151,.488],[.117,.526],[.091,.564],[.066,.602],[.050,.630],...topEdge];
const window_=[[.316,.207],[.285,.244],[.252,.269],[.190,.286],[.104,.286],[.095,.270],[.162,.235]];
const windowRight=[[.316,.207],[.285,.244],[.252,.269],[.190,.286],[.127,.282],[.122,.268],[.170,.238]];
const blade=[[.424,.190],[.360,.250],[.303,.303],[.251,.312],[.177,.305],[.060,.291],[.040,.277],[.088,.266],[.104,.289],[.190,.287],[.252,.270],[.286,.245],[.318,.208],[.395,.190]];
const bladeRight=blade.map(([z,y])=>z<.11?[z+.024,y-.004]:[z,y]);

// ---- Seat and tail, left half, rows from front to back.
const saddle=[
  [[0,.834,-.186],[.050,.832,-.186],[.078,.818,-.182],[.112,.782,-.170]],
  [[0,.831,-.220],[.058,.830,-.220],[.092,.817,-.218],[.135,.762,-.214]],
  [[0,.832,-.270],[.080,.831,-.270],[.121,.816,-.270],[.148,.757,-.272]],
  [[0,.838,-.330],[.105,.837,-.330],[.143,.820,-.330],[.158,.764,-.330]],
  [[0,.853,-.420],[.118,.852,-.420],[.148,.838,-.420],[.158,.792,-.420]],
  [[0,.866,-.470],[.110,.865,-.470],[.139,.852,-.470],[.149,.820,-.470]],
  [[0,.880,-.520],[.096,.879,-.520],[.119,.872,-.520],[.131,.853,-.520]]];
// The white cover over the rear seat: a raised middle and two shoulders that
// fall to sharp corners .4 m apart.
const hump=[
  [[0,.926,-.543],[.028,.923,-.541],[.062,.893,-.517],[.120,.940,-.582],[.152,.938,-.622],[.203,.908,-.621]],
  [[0,.966,-.556],[.050,.966,-.556],[.078,.963,-.559],[.119,.960,-.602],[.156,.947,-.632],[.205,.914,-.626]],
  [[0,.994,-.587],[.047,.994,-.587],[.071,.990,-.592],[.112,.976,-.626],[.156,.958,-.650],[.203,.916,-.643]],
  [[0,1.005,-.647],[.045,1.005,-.647],[.066,1.001,-.650],[.110,.988,-.671],[.156,.970,-.682],[.194,.932,-.674]],
  [[0,1.016,-.735],[.042,1.016,-.735],[.061,1.012,-.735],[.106,1.002,-.735],[.152,.985,-.727],[.180,.953,-.710]],
  [[0,1.024,-.795],[.036,1.024,-.795],[.052,1.020,-.795],[.082,1.012,-.790],[.112,1.003,-.780],[.124,.996,-.772]],
  [[0,1.029,-.858],[.026,1.029,-.857],[.036,1.026,-.854],[.044,1.021,-.850],[.050,1.016,-.846],[.052,1.011,-.844]]];
const tail=bend([[-.506,.876,.112],[-.560,.925,.128],[-.591,.950,.134],[-.624,.912,.172],[-.709,.951,.158],[-.720,.980,.145],[-.832,1.010,.090],[-.868,1.006,.052],[-.812,.966,.106],[-.723,.910,.152],[-.665,.872,.158],[-.574,.796,.142],[-.519,.738,.118],[-.487,.662,.076],[-.439,.644,.074],[-.341,.633,.074],
  [-.300,.665,.080],[-.330,.740,.098],[-.430,.795,.128],[-.530,.855,.136],[-.600,.880,.160,.001]]);
const quarter=[[-.506,.876],[-.560,.930],[-.591,.952],[-.610,.944],[-.622,.913],[-.660,.930],[-.709,.952],[-.720,.982],[-.775,.999],[-.832,1.013],[-.868,1.008],[-.812,.966],[-.723,.910],[-.665,.872],[-.620,.834],[-.574,.796],[-.519,.738],[-.500,.700],[-.487,.662],[-.439,.644],[-.341,.633],[-.300,.650],[-.310,.725],[-.430,.790],[-.500,.840]];
const under=[
  [[0,1.013,-.862],[.030,1.012,-.864],[.050,1.007,-.866]],
  [[0,.962,-.796],[.066,.966,-.804],[.106,.966,-.812]],
  [[0,.900,-.742],[.095,.905,-.734],[.152,.910,-.723]],
  [[0,.850,-.690],[.095,.860,-.678],[.158,.872,-.665]],
  [[0,.782,-.600],[.085,.786,-.588],[.142,.796,-.574]],
  [[0,.722,-.540],[.070,.726,-.530],[.118,.738,-.519]],
  [[0,.655,-.490],[.040,.656,-.490],[.076,.662,-.487]],
  [[0,.638,-.440],[.040,.638,-.440],[.074,.644,-.439]],
  [[0,.628,-.341],[.040,.628,-.341],[.074,.633,-.341]]];
function bodywork(m,level){
  const fine=level>1?2:1;
  fairing(m,level);tank(m,level);
  sheet(m,bellyLeft,pan,level,matte,plastic,{only:1,holes:[window_],step:.14,fold:.012});
  sheet(m,bellyRight,pan,level,matte,plastic,{only:-1,holes:[windowRight],step:.14,fold:.012});
  // A raised blade above the opening.
  if(level)both(s=>sheet(m,s>0?blade:bladeRight,(z,y)=>pan(z,y)+.009,level,matte,plastic,{only:s,step:.12,fold:.012}));
  // The floor of the belly, open toward the front for the radiator.
  const keel=[[[0,.146,.432],[.066,.159,.433]],[[0,.140,.330],[.080,.155,.330]],[[0,.142,.241],[.090,.152,.241]],[[0,.170,.180],[.128,.200,.186]],[[0,.200,.095],[.158,.250,.095]]];
  for(const y of level?[.6,-.6]:[.6])middle(m,keel,matte,plastic,[0,y,.25],{crease:.8});
  if(level)pair(m,[[[.226,.555,.500],[.120,.560,.470]],[[.208,.490,.439],[.150,.500,.430]],[[.172,.373,.401],[.130,.373,.395]],[[.116,.252,.411],[.085,.252,.400]],[[.066,.160,.433],[.040,.162,.420]]],coal,plastic,[.15,.40,.1]);
  middle(m,thin(saddle,level),0x1d1d1f,vinyl,[0,.70,-.35],{across:fine,along:fine,crease:1.2});
  middle(m,thin(hump,level),white,paint,[0,.90,-.68],{across:1,along:fine,crease:.55});
  // Black pad on the front face of the cover.
  if(level)middle(m,[[[0,.943,-.550],[.036,.943,-.550],[.046,.945,-.553]],[[0,.944,-.544],[.036,.944,-.544],[.045,.946,-.547]],[[0,.969,-.549],[.044,.969,-.549],[.055,.968,-.552]],[[0,1.000,-.583],[.042,1.000,-.583],[.052,.998,-.586]],[[0,1.0095,-.640],[.030,1.0095,-.640],[.037,1.008,-.641]],[[0,1.0045,-.645],[.030,1.0045,-.645],[.037,1.003,-.646]]],0x232325,vinyl,[0,.92,-.68],{across:1,crease:.7});
  sheet(m,quarter,tail,level,matte,plastic,{step:.14,fold:0});
  middle(m,under,matte,plastic,[0,1.05,-.45],{across:1,crease:.7});
  // A dark step under the cover closes the slot behind it.
  middle(m,[[[0,1.010,-.864],[.030,1.009,-.864],[.050,1.004,-.861]],[[0,.990,-.815],[.036,.989,-.815],[.112,.980,-.800]],[[0,1.021,-.797],[.036,1.021,-.797],[.120,.996,-.780]]],coal,plastic,[0,.80,-.75],{crease:.5});
  middle(m,[[[0,.870,-.505],[.112,.868,-.505]],[[0,.936,-.555],[.125,.945,-.588]]],matte,plastic,[0,.85,-.70]);
  // Signals on a dark block, clear arrows that glow red, and the plate below.
  loft(m,[[-.800,.940,.040,.016],[-.850,.944,.070,.020],[-.880,.940,.066,.018],[-.892,.930,.036,.012]].filter((_,i)=>level||i%2).map(([z,y,w,h])=>[[-w,y-h,z],[-w,y+h*.5,z],[-w*.6,y+h,z],[w*.6,y+h,z],[w,y+h*.5,z],[w,y-h,z]]),coal,plastic,{crease:.6});
  both(s=>{
    if(level)rod(m,[s*.060,.942,-.862],[s*.098,.942,-.862],.0085,coal,plastic,level>1?6:4,.007,false);
    const arrow=[[.092,0],[.112,.0145],[.150,.0125],[.1675,.004],[.1675,-.004],[.150,-.0125],[.112,-.0145]].map(([x,y])=>[s*x,.942+y]);
    shell(m,arrow.map(([x,y])=>[x,y,-.876]),[arrow.map((_,i)=>i)],0xd4d7da,lamp,{about:[s*.13,.942,-.80],uv:([x,y])=>[(x*s-.092)/.0755,(y-.9275)/.029]});
    if(level)shell(m,[...arrow.map(([x,y])=>[x,y,-.876]),...arrow.map(([x,y])=>[x*.99+s*.0013,.942+(y-.942)*.7,-.858])],[...arrow.map((_,i)=>{const j=(i+1)%7;return [i,j,j+7,i+7]}),arrow.map((_,i)=>i+7)],0x24262a,plastic,{about:[s*.13,.942,-.867],crease:.5})
  });
  loft(m,[[.932,-.878,.034],[.860,-.899,.030],[.800,-.930,.017],[.722,-.978,.012]].map(([y,z,w])=>[[-w,y,z-.007],[w,y,z-.007],[w,y,z+.007],[-w,y,z+.007]]),coal,plastic);
  const c=Math.cos(.40),k=Math.sin(.40),at=(x,v,d=0)=>[x,.862+v*c-d*k,-.922+v*k+d*c],corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  shell(m,corners.map(([a,b])=>at(a*.089,b*.051)),[[0,1,2,3]],0xffffff,plate,{about:at(0,0,1),uv:(p,i)=>corners[i].map(v=>v/2+.5)});
  for(const d of level?[-1,1]:[-1])shell(m,corners.map(([a,b])=>at(a*.092,b*.054,.003)),[[0,1,2,3]],0x202023,plastic,{about:at(0,0,d)});
  block(m,[0,.710,-.988],[.104,.036,.014],.35,0x8f1c18,brake);
  if(level>1)block(m,[0,.710,-.982],[.110,.042,.012],.35,coal,plastic)
}

// ---- Engine, frame and exhaust
const cap=(m,s,x0,x1,y,z,r,color,n)=>{
  const d=x1-x0,big=r>.05&&n>12;
  spun(m,s*x0,y,z,s,big?[[0,r],[d-.014,r*.985],[d-.014,r*.985],[d-.004,r*.90],[d-.004,r*.90],[d,r*.84],[d,r*.40],[d-.003,r*.36],[d-.003,0]]:[[0,r],[d-.006,r],[d-.006,r],[d,r*.86],[d,r*.86],[d,0]],n,color,metal)
};
const spar=bend([[.392,.872,.132],[.345,.888,.128],[.205,.772,.176],[.140,.716,.184],[.050,.702,.182],[-.055,.675,.174],[-.055,.655,.174],[.050,.680,.184],[.190,.688,.186],[.285,.760,.176],[.365,.842,.152]]);
const side=bend([[.140,.700,.176],[.050,.700,.176],[-.060,.676,.166],[-.124,.676,.160],[-.153,.586,.160],[-.168,.443,.168],[-.162,.385,.168],[-.134,.318,.160],[-.095,.385,.168],[-.095,.568,.166],[-.020,.615,.172],[.060,.625,.178]]);
function engine(m,level){
  const cut=v=>level>1?v:0,dark=0x202124,n=[6,12,22][level],small=[5,8,10][level];
  // Crankcase, leaning cylinders and silver head.
  block(m,[0,.375,.040],[.290,.230,.330],0,dark,metal,cut(.02));
  block(m,[0,.540,.010],[.220,.170,.210],0,0x151618,plastic);
  block(m,[0,.500,.150],[.270,.170,.170],-.56,0x232427,metal);
  block(m,[0,.556,.222],[.300,.105,.180],-.56,bare,metal,cut(.012));
  block(m,[0,.655,.150],[.292,.110,.330],0,0x101113,plastic);
  // Ribs, a bright bolt and a black rail on each end of the head, then the
  // round rubber mount behind the belly.
  if(level>1)both(s=>{
    for(const k of [-1,0,1])block(m,[s*.152,.562-.017*k*.53,.205-.017*k*.85],[.008,.052,.007],-.56,0xa3a2a0,metal);
    for(const [y,z] of [[.520,.285],[.592,.150]])rod(m,[s*.148,y,z],[s*.158,y,z],.011,0xc2c4c6,metal,6,.009);
    rod(m,[s*.150,.470,.292],[s*.120,.440,.330],.016,coal,rubber,8);
    rod(m,[s*.158,.628,.300],[s*.158,.548,.292],.010,coal,plastic,6)
  });
  if(level)rod(m,[.120,.572,-.030],[.158,.560,-.030],.020,0xa9abad,metal,small);
  // Radiator and oil cooler behind the front wheel.
  block(m,[0,.500,.424],[.330,.250,.034],-.24,0x4a4c4f,fins);
  if(level)block(m,[0,.590,.330],[.280,.190,.090],0,coal,plastic);
  if(level)block(m,[0,.500,.416],[.350,.270,.026],-.24,coal,plastic);
  block(m,[0,.268,.380],[.170,.120,.030],.12,0x4a4c4f,fins);
  const baffle=[[[0,.700,.405],[.200,.690,.405]],[[0,.640,.385],[.205,.640,.385]],[[0,.300,.345],[.140,.300,.345]],[[0,.170,.360],[.070,.170,.360]]];
  for(const z of level?[-.2,1.2]:[-.2])middle(m,baffle,coal,plastic,[0,.4,z]);
  // Right: silver case, the big black clutch cover, two small covers.
  slab(m,[[.180,.470],[.110,.560],[.020,.590],[-.075,.560],[-.100,.450],[-.092,.330],[-.030,.285],[.060,.300],[.150,.350],[.192,.405]],-.12,-.176,bare,metal,{bevel:cut(.010)});
  cap(m,-1,.170,.226,.509,.014,.090,0x1b1c1e,n);
  cap(m,1,.120,.196,.413,.112,.068,0x1b1c1e,n);
  slab(m,[[.182,.480],[.120,.505],[.030,.480],[-.040,.505],[-.090,.450],[-.090,.340],[-.030,.300],[.080,.318],[.165,.352],[.196,.410]],.12,.150,dark,metal,{bevel:cut(.010)});
  if(level){
    if(level>1){cap(m,-1,.170,.190,.419,.113,.027,0x1b1c1e,small);cap(m,-1,.170,.186,.323,.028,.024,0x4c4e44,small)}
    // Raised blades on both covers.
    if(level>1)for(let i=0;i<5;i++){
      const a=i*TAU/5+.55,at=(x,s,y,z,r)=>[s*x,y+r*Math.sin(a),z+r*Math.cos(a)];
      rod(m,at(.2262,-1,.509,.014,.036),at(.2262,-1,.509,.014,.074),.0045,0x232427,metal,4,.003,false);
      rod(m,at(.1962,1,.413,.112,.028),at(.1962,1,.413,.112,.056),.004,0x232427,metal,4,.0025,false)
    }
    if(level>1){
      // Two bright plugs and a rib on the case.
      for(const [y,z,r] of [[.487,.128,.013],[.452,.150,.012]])rod(m,[-.172,y,z],[-.180,y,z],r,0xc2c4c6,metal,8);
      rod(m,[-.1765,.330,.110],[-.1765,.400,.030],.006,0xa3a2a0,metal,5);
      for(let i=0;i<9;i++){const a=i*TAU/9+.2;bolt(m,-1,.1785,.509+.097*Math.sin(a),.014+.097*Math.cos(a),.0068,0xc6c8ca)}
      for(let i=0;i<8;i++){const a=i*TAU/8+.1;bolt(m,1,.1525,.413+.077*Math.sin(a),.112+.077*Math.cos(a),.0068,0xc6c8ca)}
      sweep(m,[[-.184,.445,.020],[-.196,.402,.060],[-.198,.380,.120],[-.190,.372,.190]],.005,coal,rubber,6,5);
      // Hose with bright clamps below the left cover, and the shift rod.
      sweep(m,[[.120,.362,-.020],[.158,.358,-.004],[.166,.332,.045],[.150,.300,.110]],.016,coal,rubber,6,7);
      rod(m,[.170,.545,-.005],[.172,.500,-.022],.0145,0xb9bcbf,steel,8);rod(m,[.171,.502,-.021],[.166,.340,-.090],.005,0xb9bcbf,steel,5);
      both(s=>dial(m,[s*.196,.487,.247],[s,0,0],[[.022,-.05],[.022,.012],[.017,.016],[.009,.012],[0,.012]],10,0x1b1c1e,metal))
    }
  }
  // Black frame: arms beside the tank and a plate down to the swingarm.
  sheet(m,[[.392,.872],[.345,.888],[.275,.838],[.205,.772],[.170,.735],[.140,.716],[.095,.706],[.050,.702],[-.055,.675],[-.055,.655],[.050,.680],[.130,.678],[.190,.688],[.235,.718],[.285,.760],[.365,.842]],spar,level,0x1f2022,shellPaint,{fold:.03,step:.2,flat:true});
  sheet(m,[[.140,.704],[.050,.702],[-.060,.678],[-.124,.676],[-.145,.630],[-.153,.586],[-.162,.510],[-.168,.443],[-.162,.385],[-.134,.318],[-.110,.345],[-.095,.385],[-.090,.470],[-.095,.568],[-.060,.592],[-.020,.612],[.050,.622]],side,level,cast,shellPaint,{fold:.04,step:.2,flat:true});
  both(s=>{
    if(level)cap(m,s,.165,.182,.434,-.120,s>0?.026:.034,0xb9bcbf,small);
    if(level>1){bolt(m,s,.1705,.630,-.090,.009);bolt(m,s,.166,.655,-.112,.008);cap(m,s,.180,.186,.434,-.120,.012,0x2a2b2e,8)}
    // Rear frame of round tubes.
    const tube=(a,b,r=.012,color=arm)=>rod(m,[s*a[0],a[1],a[2]],[s*b[0],b[1],b[2]],r,color,shellPaint,level>1?8:level?4:3,r,false);
    tube([.150,.676,-.124],[.120,.789,-.465]);tube([.150,.566,-.201],[.128,.717,-.444]);tube([.128,.717,-.444],[.114,.789,-.513]);
    if(level){tube([.137,.742,-.330],[.137,.670,-.360],.008);tube([.130,.728,-.285],[.142,.625,-.295],.008);tube([.158,.590,-.150],[.150,.566,-.201],.014)}
  });
  // Dark box under the tank and between the tubes, and everything behind the engine.
  block(m,[0,.745,.055],[.310,.120,.300],0,0x101113,plastic);
  block(m,[0,.690,-.300],[.170,.130,.300],-.30,0x131416,plastic);
  block(m,[0,.560,-.100],[.230,.280,.120],0,0x131416,plastic);
  // Shock with a red spring end and a round reservoir.
  if(level){
    rod(m,[0,.590,-.300],[0,.480,-.300],.036,0xa9abad,metal,level>1?11:6);
    if(level>1){rod(m,[0,.560,-.300],[0,.550,-.300],.041,0xb9bcbf,metal,11);rod(m,[0,.492,-.300],[0,.476,-.300],.040,0xb0261c,shellPaint,11);
      block(m,[-.035,.602,-.335],[.060,.050,.070],0,0xa9abad,metal,.008)}
    rod(m,[-.100,.602,-.367],[-.040,.602,-.367],.027,0xb4a98a,metal,level>1?11:6);rod(m,[.040,.602,-.367],[.075,.602,-.367],.024,0xa9abad,metal,level>1?12:6)
  }
}
function exhaust(m,level){
  const n=[5,8,14][level],K=level>1?14:8,ring=(p,a,b,t,k=K)=>Array.from({length:k},(_,i)=>{const u=(i+.5)*TAU/k,q=(Math.abs(Math.cos(u))**5+Math.abs(Math.sin(u))**5)**(-1/5),x=a*q*Math.cos(u),y=b*q*Math.sin(u);return [p[0]+x,p[1]+y*Math.cos(t),p[2]+y*Math.sin(t)]});
  // Four pipes behind the opening in the belly, a round collector, a flat box.
  if(level)for(const x of level>1?[-.135,-.045,.045,.135]:[-.10,.10])sweep(m,[[x*.95,.500,.335],[x*.80,.380,.385],[x*.62,.270,.330],[x*.50,.215,.230],[x*.28,.182,.120]],.0195,pipe,steel,level>1?6:4,level>1?7:4);
  rod(m,[0,.177,.150],[0,.177,.095],.034,pipe,steel,n,.0385,false);
  rod(m,[0,.177,.096],[0,.176,-.072],.0385,pipe,steel,n,.0385,false);
  rod(m,[0,.176,-.070],[0,.178,-.100],.0385,pipe,steel,n,.030,false);
  const box=(z,y0,y1,w,t=0)=>[[-w,y0+.014,z],[-w,y1-.045,z],[-w*.62,y1,z+t],[w*.62,y1,z+t],[w,y1-.045,z],[w,y0+.014,z],[w-.014,y0,z],[-w+.014,y0,z]];
  loft(m,[box(-.084,.158,.262,.104),box(-.096,.146,.276,.120),box(-.215,.146,.282,.122),box(-.315,.148,.236,.118),box(-.338,.156,.215,.110)],0x7f776e,steel,{crease:.5});
  // Up to the muffler, on the right only.
  sweep(m,[[-.050,.215,-.180],[-.108,.270,-.232],[-.158,.330,-.330],[-.186,.392,-.432]],t=>.030+.003*t,pipe,steel,level>1?6:3,level>1?11:n);
  const t=.96,cans=[[[-.190,.396,-.440],.036,.036],[[-.198,.416,-.478],.050,.061],[[-.202,.424,-.492],.053,.066],[[-.218,.540,-.660],.053,.064]].map(([p,a,b])=>ring(p,a,b,t));
  loft(m,cans,0xb7b6b3,steel,{crease:level>1?.75:.45});
  // The slanted end, darker, with the outlet in it.
  loft(m,[ring([-.218,.540,-.660],.0535,.0645,t),[...ring([-.222,.580,-.716],.047,.054,.10)]],0x77767a,steel,{crease:level>1?.75:.45});
  if(level)shell(m,ring([-.222,.580,-.7225],.030,.036,.10),[Array.from({length:K},(_,i)=>i)],0x0c0c0d,plastic,{about:[-.222,.58,-.6]});
  if(level>1)rod(m,[-.187,.393,-.434],[-.191,.400,-.446],.040,0x9b9a97,steel,14);
  if(level)block(m,[-.146,.482,-.440],[.014,.030,.150],-.42,bare,metal,level>1?.005:0)
}

// ---- Swingarm, chain, stand and foot controls
function rearEnd(m,level){
  const cut=v=>level>1?v:0;
  const beam=level?[[-.125,.487],[-.335,.434],[-.505,.398],[-.666,.370],[-.780,.363],[-.788,.350],[-.788,.314],[-.780,.301],[-.647,.297],[-.600,.312],[-.553,.334],[-.335,.360],[-.125,.382]]:[[-.125,.487],[-.505,.398],[-.788,.355],[-.788,.305],[-.620,.302],[-.125,.382]];
  const brace=[[-.270,.300],[-.300,.262],[-.360,.236],[-.411,.223],[-.553,.267],[-.647,.297],[-.572,.306],[-.440,.262],[-.383,.262],[-.330,.300],[-.290,.350]];
  const lean=(s,k=0)=>([x,y,z])=>[x+s*(.030*Math.min(1,Math.max(0,(-.125-z)/.4))-k),y,z];
  both(s=>{
    slab(m,beam,s*.082,s*.120,arm,shellPaint,{bevel:cut(.007),place:lean(s)});
    if(level)slab(m,brace,s*.086,s*.116,arm,shellPaint,{bevel:cut(.006),place:lean(s)});
    // Polished end with the axle.
    if(level)slab(m,[[-.780,.357],[-.660,.357],[-.585,.330],[-.655,.303],[-.780,.303]],s*.149,s*.1535,0xc9cacb,steel);
    rod(m,[s*.120,rear.y,rear.z],[s*.166,rear.y,rear.z],.0175,0xb0b2b4,steel,[5,6,6][level]);
    if(level>1){slab(m,[[-.765,.351],[-.700,.351],[-.700,.309],[-.765,.309]],s*.1535,s*.1545,0x2a2b2d,metal);dial(m,[s*.153,rear.y,rear.z],[s,0,0],[[.026,0],[.024,.006],[0,.006]],6,0xd2d4d5,steel);
      // Pocket in the brace.
      slab(m,[[-.200,.440],[-.330,.408],[-.470,.380],[-.450,.360],[-.330,.378],[-.200,.396]],s*.1475,s*.1482,0x6d6a62,shellPaint,{place:lean(s,.0285)})}
  });
  block(m,[0,.430,-.300],[.200,.070,.080],.1,arm,shellPaint,cut(.01));
  if(level){
    slab(m,[[-.192,.516],[-.481,.507],[-.700,.490],[-.836,.475],[-.673,.463],[-.481,.463],[-.250,.470]],.104,.140,coal,plastic,{bevel:cut(.004)});
    // Hugger over the rear tire, rising to a point behind.
    const guard=[[[.112,.500,-.340],[.108,.515,-.420],[.100,.540,-.480]],[[.092,.560,-.352],[.092,.592,-.440],[.088,.628,-.520]],[[.050,.590,-.360],[.050,.628,-.450],[.046,.656,-.545]],[[0,.600,-.362],[0,.638,-.452],[0,.664,-.556]]];
    for(const y of level>1?[.33,1]:[.33])pair(m,guard,coal,plastic,[0,y,-.60-.15*(y<1)],{crease:.8});
    // Rear caliper above the axle.
    block(m,[-.100,.400,-.650],[.036,.050,.090],.25,0x1c1d1f,metal,cut(.008))
  }
  const ribbon=(a,b,h=.0115)=>block(m,[.095,(a[1]+b[1])/2,(a[0]+b[0])/2],[.012,h,Math.hypot(a[0]-b[0],a[1]-b[1])],-Math.atan2(b[1]-a[1],b[0]-a[0]),0xa39474,chain);
  if(level>1)shell(m,...net(Array.from({length:15},(_,i)=>{const a=1.52+3.56*i/14;return [.107,.1185].map(q=>[.0985,rear.y+q*Math.sin(a),rear.z+q*Math.cos(a)])})),0xa39474,chain,{about:[-1,rear.y,rear.z]});
  ribbon([-.720,.440],[-.090,.462]);ribbon([-.690,.217],[-.150,.330]);
  // Pegs on dark brackets, heel guards, levers.
  both(s=>{
    const [a,b]=racer.pegs.map(([x,y,z])=>[s*x,y,z]);
    if(level)slab(m,[[-.105,.420],[-.200,.448],[-.300,.432],[-.318,.418],[-.318,.392],[-.280,.384],[-.215,.405],[-.150,.330],[-.105,.316]],s*.166,s*.178,coal,metal,{bevel:cut(.003)});
    if(level)slab(m,s>0?[[-.223,.468],[-.263,.507],[-.338,.479],[-.386,.448],[-.366,.433],[-.273,.432]]:[[-.308,.448],[-.286,.477],[-.199,.512],[-.207,.477],[-.232,.459],[-.251,.439]],s*.168,s*.173,coal,plastic);
    rod(m,a,b,racer.pegRadius,0xb0b2b4,metal,[4,6,10][level])
  });
  if(level<2)return;
  const lever=(path,color=0x1b1c1e,r=.0068)=>sweep(m,path,r,color,metal,6,6);
  lever([[.176,.301,-.065],[.180,.320,-.120],[.182,.337,-.173]]);rod(m,[.180,.337,-.173],[.222,.337,-.174],.009,0xb0b2b4,metal,8);
  lever([[-.182,.381,-.290],[-.184,.375,-.250],[-.184,.346,-.216],[-.182,.333,-.200]]);rod(m,[-.180,.333,-.200],[-.224,.332,-.187],.009,0xb0b2b4,metal,8);
  // Side stand, folded back along the exhaust.
  rod(m,[.142,.259,-.108],[.160,.259,-.108],.017,0x1b1c1e,metal,10);
  rod(m,[.150,.259,-.115],[.170,.323,-.345],.0125,bare,metal,8,.0095);
  block(m,[.176,.327,-.352],[.030,.040,.010],-.4,bare,metal)
}

// ---- Fork, front brake and mudguard
const leg=bend([[.762,.567,.140],[.788,.496,.142],[.796,.453,.146],[.802,.365,.156],[.775,.335,.158],[.700,.330,.158],[.630,.499,.143],[.628,.540,.141],[.652,.406,.150]]);
const duct=bend([[.742,.378,.168],[.758,.332,.165],[.700,.322,.170],[.640,.312,.168],[.580,.307,.156],[.590,.350,.158],[.599,.384,.152],[.641,.397,.156],[.660,.407,.158],[.735,.412,.160],[.680,.360,.178]]);
function forks(m,level){
  const n=[5,6,13][level],cut=v=>level>1?v:0;
  handlebars(m,level);
  const low=at=>[0,at,fork(at)-.012];
  // A dark floor between the fork and the tank.
  if(level)block(m,[0,.800,.350],[.270,.030,.150],0,coal,plastic);
  block(m,low(.790),[.270,.036,.080],-.41,0x17181a,metal,cut(.01));
  both(s=>{
    const at=(y,x=.1)=>[s*x,y,fork(y)];
    rod(m,at(.965),at(.500),.0275,0x1a1a1c,shellPaint,n,.0275,false);
    if(level>1)rod(m,at(.512),at(.492),.0295,0x232427,metal,n);
    rod(m,at(.495),at(.345),.0225,0xb9bdc4,steel,n,.0225,false);
    rod(m,at(.372,.102),[s*.104,.300,.728],.027,0xa4a6a9,metal,n,.030);
    rod(m,[s*.080,front.y,front.z],[s*.142,front.y,front.z],.024,0xb4b6b9,metal,n);
    if(level>1)dial(m,[s*.142,front.y,front.z],[s,0,0],[[.015,0],[.015,.004],[.010,.004],[.010,0],[0,0]],6,0x6d6f72,steel);
    // Blue four-piston caliper behind the leg.
    block(m,[s*.112,.351,.574],[.058,.136,.062],-.41,0x24539b,metal,cut(.012));
    if(level){
      block(m,[s*.110,.310,.655],[.020,.022,.130],-.10,0xb4b6b9,metal);
      if(level>1){block(m,[s*.143,.352,.578],[.010,.060,.040],-.41,0x24539b,metal);for(const d of [-.045,.045])rod(m,[s*.138,.351+d*.92,.574-d*.40],[s*.146,.351+d*.92,.574-d*.40],.0085,0xb9bcbf,steel,6)}
      sweep(m,[[s*.112,.420,.575],[s*.108,.480,.555],[s*.106,.560,.530],[s*.100,.640,.500]],.004,0xa9abad,steel,level>1?6:3,level>1?5:3)
    }
  });
  // Black mudguard: a pointed crown over the tire and tall legs beside it,
  // each with a bulge that cools the brake and an amber reflector.
  const arc=(a,r,w,d)=>[[0,front.y+r*Math.sin(a),front.z+r*Math.cos(a)],[w*.62,front.y+(r-.004)*Math.sin(a),front.z+(r-.004)*Math.cos(a)],[w,front.y+(r-d*.45)*Math.sin(a),front.z+(r-d*.45)*Math.cos(a)],[w+.004,front.y+(r-d)*Math.sin(a),front.z+(r-d)*Math.cos(a)]];
  const crown=[[.975,.334,.026,.004],[1.03,.334,.055,.020],[1.16,.330,.078,.044],[1.42,.324,.088,.052],[1.70,.320,.092,.044],[1.95,.318,.086,.036],[2.18,.316,.074,.022],[2.36,.314,.064,.012]].map(a=>arc(...a));
  middle(m,thin(crown,level),cast,shellPaint,[0,front.y,front.z],{across:1,along:level>1?2:1,crease:.8});
  sheet(m,[[.700,.606],[.735,.590],[.762,.567],[.788,.496],[.796,.453],[.802,.365],[.790,.342],[.775,.335],[.700,.340],[.640,.420],[.630,.499],[.628,.540],[.640,.585]],leg,level,cast,shellPaint,{fold:0,step:.16});
  // Each leg is a box, open below for the air to the brake.
  const front_=[[.735,.590],[.762,.567],[.788,.496],[.796,.453],[.802,.400]].filter((_,i)=>level||i%2===0);
  pair(m,front_.map(([z,y])=>{const x=leg(z,y);return [[x,y,z],[x-.012,y+.002,z+.007],[.090,y+.004,z+.004],[.080,y,z-.030]]}),cast,shellPaint,[.11,.47,.66],{crease:.7});
  pair(m,[[[.158,.400,.800],[.090,.402,.800]],[[.158,.336,.776],[.090,.340,.772]]],0x08090a,plastic,[.11,.40,.66]);
  if(level)pair(m,[[[.0905,.404,.806],[.080,.402,.774]],[[.0905,.332,.778],[.080,.332,.745]]],cast,shellPaint,[.12,.40,.70]);
  sheet(m,[[.735,.412],[.742,.395],[.758,.345],[.752,.330],[.700,.322],[.640,.312],[.580,.307],[.590,.350],[.599,.384],[.641,.397],[.660,.407]],duct,level,0x232427,plastic,{fold:.020,step:.07});
  if(level)both(s=>{
    shell(m,[[.7515,.392],[.7395,.401],[.7475,.347],[.7610,.345]].map(([z,y])=>[s*(duct(z,y)+.0016),y,z]),[[0,1,2,3]],red,shellPaint,{about:[0,.37,.75]});
    const p=(u,v,d=0)=>{const z=.660+u*.914-v*.405,y=.445+u*.405+v*.914;return [s*(leg(z,y)+d),y,z]},q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[a*.0155,b*.030]);
    shell(m,[...q.map(([a,b])=>p(a,b,.001)),...q.map(([a,b])=>p(a*.86,b*.93,.007))],[[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]],0xd9862e,amber,{about:[0,.445,.66],crease:.3});
    if(level>1)for(const [z,y] of [[.716,.545],[.752,.415]])bolt(m,s,leg(z,y)+.0018,y,z,.0068)
  })
}

const reach=new T.Sphere(new T.Vector3(0,.72,0),1.36);
// One batch for all solid parts and one for the clear screen.
export function machine(level=2){
  const m=new Shape();
  m.on(joints.body,()=>{bodywork(m,level);engine(m,level);exhaust(m,level);rearEnd(m,level);mirrors(m,level);clocks(m,level);forks(m,level)});
  m.on(joints.front,()=>wheel(m,front,level));
  m.on(joints.rear,()=>wheel(m,rear,level));
  const g=m.build();g.boundingSphere=reach.clone();return g
}
export function glazing(level=2){
  const m=new Shape();
  m.on(joints.body,()=>screen(m,level));
  const g=m.build();g.boundingSphere=reach.clone();return g
}
export {fairing,tank,screen,handlebars,mirrors,clocks};
