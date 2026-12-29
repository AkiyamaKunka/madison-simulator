// Geometry of the motorcycle seen from outside, at three levels of detail.
// motorcycle.js moves it, motorcycle-surface.js draws it. The shapes follow the
// side, front and three-quarter photos of the real 2027 machine: two slanting
// lamps, the big side panel with its vent, a high tank, a short pointed tail and
// an open black engine. Axes and sizes are in motorcycle-shape.js.
import * as T from 'three';
import {Shape,shell,net,whole,bend,flow,sheet,solid,loft,block,both,rod,sweep,spun,
  wheels,fork,stem,pegs,pegRadius,paint,plastic,metal,rubber,steel,lamp,brake,amber,vinyl,fins,disc,plate,chain,
  shellPaint,clear,tread,crown,rim,lime,slate,black,cast,bright,pipe} from './motorcycle-shape.js';
import {panels,nose,tank,flank,screen,handlebars,mirrors,clocks} from './motorcycle-front.js';
import {TAU} from './geo.js';

// Moving groups. The vertex shader has one transform for each of them.
export const joints={body:0,front:1,rear:2,head:3};
const {front,rear}=wheels;

function wheel(m,hub,level){
  const {y,z,r,w}=hub,own=hub===front,n=[12,20,40][level],R=.2205,W=w-.012;
  const crownLine=[[-.8,.735],[-.98,.82],[-.99,.89],[-.80,.955],[-.42,.992],[0,1],[.42,.992],[.80,.955],[.99,.89],[.98,.82],[.8,.735]];
  spun(m,0,y,z,1,(level>1?crownLine:crownLine.filter((_,i)=>level?i!==1&&i!==4&&i!==6&&i!==9:[0,2,5,8,10].includes(i))).map(([d,k])=>[d*w,k<.75?R:k*r]),n,0x232325,tread);
  spun(m,0,y,z,1,[[W,R+.002],[W-.010,R-.016],...(level>1?[[.3*W,R-.024],[-.3*W,R-.024]]:[]),[-W+.010,R-.016],[-W,R+.002]],n,0x1b1c1f,rim);
  // Five slim spokes. Two legs leave the hub and meet on the way to the rim,
  // where each spoke spreads again.
  const arm=own?.020:.026,lead=own?.3:.52;
  const at=(q,t,x=0)=>[x,y+q*Math.cos(t),z+q*Math.sin(t)];
  const ring=(q,t,h,k)=>[[-k,-h],[-k*.6,h],[k*.6,h],[k,-h]].map(([x,e])=>at(q,t+e/q,x));
  for(let i=0;i<5;i++){
    const a=i*TAU/5+lead;
    if(level<1){rod(m,at(.03,a),at(.2,a),.012,0x1b1c1f,shellPaint,3,.012,false);continue}
    if(level<2){loft(m,[ring(.03,a,.012,arm),ring(.202,a,.008,arm*.7)],0x1b1c1f,shellPaint,{caps:false});continue}
    for(const d of [-1,1])loft(m,[ring(.034,a+d*.42,.0055,arm),ring(.118,a+d*.035,.0055,arm*.84)],0x1b1c1f,shellPaint,{caps:false});
    loft(m,[ring(.108,a,.0085,arm*.86),ring(.176,a,.0075,arm*.7),ring(.2,a,.019,arm*.66)],0x1b1c1f,shellPaint,{caps:false})
  }
  if(level)spun(m,0,y,z,1,[[-.062,.012],[-.062,.031],[-.045,.036],[.045,.036],[.062,.031],[.062,.012]],level>1?16:8,0x1f2023,metal);
  const rotor=(x,outer,inner,s)=>{
    const k=[8,16,44][level],from=m.tile.length;
    spun(m,x,y,z,s,[[.0025,outer],[.0025,inner]],k,0xc9cbca,disc);
    if(level>1)spun(m,x,y,z,-s,[[.0025,outer],[.0025,inner]],k,0xc9cbca,disc);
    // Every other corner of the rim lies further in, which makes it wavy.
    if(level>1)for(let i=from;i<m.tile.length;i+=2)if((i-from)%(2*k+2)%4)for(const [j,c] of [[1,y],[2,z]])m.pos[3*i+j]=c+(m.pos[3*i+j]-c)*.955;
    if(level)for(let i=0;i<(level>1?5:3);i++){
      const a=i*TAU/(level>1?5:3),[,b,c]=at(inner+.004,a),[,d,e]=at(.040,a+.35);
      rod(m,[x-s*.012,d,e],[x,b,c],.012,0x1c1d20,metal,4,.009,false);
      if(level>1)rod(m,[x-s*.002,b,c],[x+s*.006,b,c],.0085,bright,steel,6)
    }
  };
  if(own){both(s=>rotor(s*.069,.15,.110,s));return}
  rotor(-.09,.11,.074,-1);
  // The chain runs on the left, over a sprocket on an open spider.
  const teeth=level>1?46:0;
  if(teeth)for(const s of [1,-1]){
    const points=[],faces=[];
    for(let i=0;i<teeth*2;i++){
      const a=i*TAU/teeth/2,q=i%2?.1115:.1185,j=2*i,k=(j+2)%(teeth*4);
      points.push([.09+s*.003,...at(q,a).slice(1)],[.09+s*.003,...at(.092,a).slice(1)]);
      faces.push([j,k,k+1,j+1])
    }
    shell(m,points,faces,0x9a9c9b,steel,{about:[.09-s,y,z]})
  }else spun(m,.09,y,z,1,[[.003,.115],[.003,.090]],level?16:8,0x9a9c9b,steel);
  if(level)for(let i=0;i<(level>1?10:5);i++){
    const a=i*TAU/(level>1?10:5);
    rod(m,at(.05,a,.09),at(.094,a,.09),.0045,0x9a9c9b,steel,4,.007,false)
  }
  spun(m,.092,y,z,1,[[.003,.054],[.018,.036],[.018,.001]],[5,8,16][level],0x1a1b1d,metal)
}

// ---- Bodywork, left half, [z,y] outlines from the side photo.
const seamed=p=>p.map(q=>[...q,1]);
// Under the lamps the painted lip juts out. Beside it a dark blade runs back.
const lip=[
  [[.030,.724,.830],[.030,.706,.846],[.024,.680,.850]],
  [[.068,.728,.806],[.068,.708,.821],[.063,.684,.826]],
  [[.092,.724,.786],[.094,.711,.796],[.090,.697,.800]],
  [[.114,.720,.769],[.115,.717,.769],[.114,.714,.769]]];
// Lens, inner end first, each row from the upper edge down.
const lens=[
  [[.018,.768,.858],[.022,.748,.852],[.030,.724,.830]],
  [[.050,.782,.832],[.056,.758,.828],[.062,.731,.808]],
  [[.092,.796,.792],[.096,.764,.792],[.092,.727,.784]],
  [[.138,.811,.740],[.136,.774,.748],[.120,.725,.764]],
  [[.180,.821,.681],[.164,.778,.714],[.142,.736,.741]]];
const blade=bend([[.812,.677,.066],[.802,.702,.076],[.768,.722,.104],[.738,.735,.134],[.692,.741,.170],[.614,.777,.222],[.645,.729,.194],[.722,.691,.150],[.704,.678,.146],[.760,.677,.104]]);
const whisker=[[.812,.677],[.802,.704],[.768,.728],[.738,.744],[.692,.752],[.606,.785],[.632,.722],[.716,.682],[.702,.676],[.760,.677]];
const seam=[[.722,.690],[.652,.708],[.592,.717],[.515,.720],[.442,.712],[.393,.700],[.354,.683]];
const under=[[.194,.545],[.150,.557],[.106,.574]],tip=[.088,.574];
const vent=[[.329,.660],[.295,.633],[.247,.590]],roof=flow([[.169,.560],[.162,.574],[.174,.590],[.219,.628],[.268,.665],[.307,.687],[.341,.690]],2);
const arch=[...seamed(seam.slice(0,1)),[.646,.728],...seamed([[.612,.777],[.566,.757],[.522,.735]]),...flow([[.483,.738],[.445,.741],[.395,.741],[.337,.735],[.298,.725],[.258,.710],[.229,.692],[.199,.670],[.150,.627],[.110,.593]],2),[...tip,1],
  ...seamed([...under].reverse()),...roof,...seamed([...seam].reverse().slice(0,-1))];
const belly=[...seamed(seam),...vent,...seamed([...under,tip]),[.120,.553],[.180,.525],[.248,.490],[.294,.467],[.273,.448],[.248,.438],[.200,.443],[.116,.461],[.150,.425],[.199,.360],[.248,.290],[.287,.235],[.312,.214],[.341,.194],[.358,.182],
  [.351,.250],[.341,.340],[.336,.378],[.344,.388],[.366,.412],[.415,.455],[.454,.488],[.493,.522],[.542,.556],[.591,.590],[.650,.634],[.708,.680]];
// The arch leans in above the seam, which leaves a crisp line on the panel.
const fence=[...seam,...vent,...under,tip];
const lean=(z,y)=>{
  let near=1;
  for(let i=1;i<fence.length;i++){
    const [a,b]=fence[i-1],u=fence[i][0]-a,v=fence[i][1]-b,t=Math.max(0,Math.min(1,((z-a)*u+(y-b)*v)/(u*u+v*v)));
    near=Math.min(near,Math.hypot(z-a-u*t,y-b-v*t))
  }
  return flank(z,y)-.013*(1-Math.exp(-near/.022))
};
const lampSide=[[.617,.628],[.558,.638],[.506,.600],[.494,.541]];
const pan=[[.386,.157],[.382,.205],[.345,.222],[.285,.252],[.207,.288],[.138,.262],[.050,.267],[0,.247],[-.050,.214],[-.030,.204],[.120,.184],[.236,.172],[.355,.157]];
const keel=bend([[.386,.157,.066],[.382,.205,.076],[.345,.222,.112],[.285,.252,.138],[.207,.288,.170],[.138,.262,.174],[.050,.267,.172],[0,.247,.164],[-.050,.214,.146],[-.030,.204,.136],[.120,.184,.128],[.236,.172,.116],[.355,.157,.098],[.200,.230,.156]]);
// Painted strip under the tank and the seat, then the tail.
const hip=bend([[.172,.789,.192],[.118,.807,.177],[.060,.789,.178],[0,.771,.176],[-.050,.751,.166],[-.090,.734,.150],[-.165,.747,.112],[-.172,.730,.118],[-.200,.718,.132],[-.250,.708,.146],[-.310,.699,.152],[-.275,.667,.158],[-.200,.654,.160],[-.150,.642,.163],[-.060,.574,.170],[.013,.577,.174],[-.050,.642,.180],[0,.678,.188],[.100,.745,.200],[-.100,.690,.174],[-.180,.690,.158]]);
const strip=[[.172,.789],[.118,.807],[.060,.789],[0,.771],[-.050,.751],[-.090,.734],[-.165,.747],[-.172,.730],[-.200,.718],[-.250,.708],[-.310,.699],[-.275,.667],[-.200,.654],[-.150,.642],[-.130,.630],[-.090,.600],[-.060,.574],[-.040,.567],[.013,.577],[-.015,.603],[-.050,.642],[0,.678],[.100,.745]];
const tail=bend([[-.275,.667,.160],[-.310,.699,.154],[-.400,.750,.164],[-.450,.783,.160],[-.500,.838,.144],[-.527,.862,.134],[-.600,.886,.120],[-.700,.918,.092],[-.785,.945,.062],[-.778,.925,.064],[-.700,.885,.098],[-.635,.850,.122],[-.560,.748,.142],[-.505,.697,.150],[-.455,.664,.156],[-.400,.680,.172],[-.560,.810,.146]]);
const quarter=[[-.275,.667],[-.310,.699],[-.360,.727],[-.400,.750],[-.450,.783],[-.475,.808],[-.500,.838],[-.527,.862,1],[-.580,.868,1],[-.634,.868,1],[-.637,.846],[-.600,.797],[-.560,.748],[-.530,.712],[-.505,.697],[-.480,.680],[-.455,.664],[-.435,.684],[-.420,.687],[-.405,.680],[-.395,.665]];
const ridge=[[-.527,.862,1],[-.560,.874],[-.600,.886],[-.650,.902],[-.700,.918],[-.745,.934],[-.785,.945],[-.778,.925],[-.740,.905],[-.700,.885],[-.660,.862],[-.637,.846],[-.634,.868,1],[-.580,.868,1]];
const undertail=[[-.490,.690],[-.520,.722],[-.550,.755],[-.590,.805],[-.630,.856],[-.700,.892],[-.774,.928],[-.764,.880],[-.742,.853],[-.720,.835],[-.690,.812],[-.650,.786],[-.600,.765],[-.550,.728]];

const saddle=whole([
  [[0,.802,-.183],[.046,.800,-.183],[.076,.784,-.182],[.098,.738,-.178]],
  [[0,.791,-.235],[.070,.789,-.235],[.108,.770,-.235],[.130,.712,-.235]],
  [[0,.786,-.300],[.092,.785,-.300],[.136,.766,-.300],[.150,.700,-.302]],
  [[0,.790,-.360],[.100,.789,-.360],[.148,.770,-.360],[.160,.722,-.360]],
  [[0,.807,-.420],[.098,.806,-.420],[.146,.790,-.420],[.160,.758,-.418]],
  [[0,.820,-.458],[.092,.819,-.458],[.134,.806,-.458],[.152,.786,-.456]],
  [[0,.816,-.480],[.084,.815,-.480],[.122,.804,-.480],[.140,.794,-.478]]]);
const pillion=whole([
  [[0,.815,-.468],[.080,.815,-.468],[.116,.812,-.468],[.142,.800,-.466]],
  [[0,.868,-.482],[.077,.866,-.482],[.110,.848,-.484],[.140,.818,-.486]],
  [[0,.912,-.504],[.073,.910,-.504],[.106,.886,-.506],[.135,.840,-.506]],
  [[0,.944,-.534],[.069,.941,-.534],[.101,.918,-.534],[.130,.862,-.532]],
  [[0,.951,-.566],[.067,.949,-.566],[.098,.928,-.566],[.124,.874,-.566]],
  [[0,.952,-.630],[.062,.950,-.630],[.090,.934,-.630],[.111,.894,-.630]],
  [[0,.959,-.700],[.055,.957,-.700],[.078,.944,-.700],[.093,.916,-.700]],
  [[0,.965,-.770],[.044,.963,-.770],[.060,.954,-.770],[.070,.939,-.770]],
  [[0,.955,-.812],[.028,.955,-.811],[.040,.950,-.809],[.046,.945,-.806]]]);

function bodywork(m,level){
  const {thin,panel,middle}=panels(m,level),fine=level>1?2:1;
  nose(m,level);tank(m,level);
  // The face: lamps, beak, lip and the dark blades beside them.
  panel(lip,lime,paint,[.06,.74,.70],{along:1,across:1,crease:.4});
  panel(lens.map((r,i)=>r.map(([x,y,z],j)=>[x+(i>3?.003:0),y+(1-j)*(i>2?.005:.010),z-.008])),0x0b0c0e,plastic,[.04,.72,.62],{along:1,across:1});
  panel(lens,0xdfe5ea,lamp,[.04,.72,.62],{along:fine,across:fine,crease:2,uv:(p,i)=>[Math.floor(i/(2*fine+1))/(4*fine),1-i%(2*fine+1)/(2*fine)]});
  sheet(m,whisker,blade,level,slate,shellPaint,{step:.1});
  // Side panel: the arch over the vent and the flank under it.
  sheet(m,arch,lean,level,lime,paint,{fold:.022});
  sheet(m,belly,flank,level,lime,paint,{fold:.024,step:.075});
  // Flush turn signals in its leading edge.
  sheet(m,lampSide,(z,y)=>flank(z,y)+.006,level,0x8d8a88,amber,{step:.05,fold:.010,round:.006});
  // Dark behind the vent, the notch under it and the front edge.
  if(level)sheet(m,[[.650,.660],[.590,.600],[.500,.535],[.400,.450],[.345,.370],[.300,.400],[.240,.425],[.150,.435],[.100,.500],[.110,.560],[.180,.655],[.300,.710],[.500,.705]],(z,y)=>flank(z,y)-.036,level,0x0b0b0c,plastic,{step:.2,fold:0,round:0});
  // Black strip down the front edge, then the belly pan.
  panel([[[.160,.388,.342],[.120,.358,.371]],[[.146,.300,.342],[.100,.300,.374]],[[.118,.186,.353],[.076,.202,.384]],[[.104,.156,.352],[.066,.156,.384]]],0x1b1b1d,plastic,[.10,.30,.10],{along:1,across:1});
  sheet(m,pan,keel,level,0x1b1b1d,paint,{step:.12,fold:0});
  middle([[[0,.156,.386],[.066,.157,.386]],[[0,.150,.300],[.107,.165,.300]],[[0,.160,.120],[.128,.184,.120]],[[0,.190,-.030],[.136,.204,-.030]]],0x161618,plastic,[0,.6,.2],{along:1,across:1});
  sheet(m,strip,hip,level,lime,paint);
  shell(m,...net(thin(saddle),fine),0x222225,vinyl,{crease:1.2,about:[0,.72,-.33]});
  shell(m,...net(thin(pillion),fine),0x222225,vinyl,{crease:1,about:[0,.80,-.62]});
  sheet(m,quarter,tail,level,lime,paint);
  sheet(m,ridge,(z,y)=>tail(z,y),level,lime,paint);
  sheet(m,undertail,(z,y)=>tail(z,y)-.010,level,0x19191b,plastic,{step:.12,fold:0});
  middle([[[0,.640,-.300],[.140,.655,-.300]],[[0,.665,-.480],[.140,.690,-.490]],[[0,.735,-.590],[.120,.765,-.600]],[[0,.800,-.700],[.082,.820,-.700]],[[0,.850,-.745],[.056,.855,-.744]]],0x19191b,plastic,[0,1.2,-.55],{along:1,across:1});
  // Clear tail lamp in two wings, red behind the glass.
  panel([[[0,.944,-.812],[.030,.944,-.806],[.058,.936,-.784]],[[0,.905,-.790],[.030,.905,-.784],[.060,.900,-.764]],[[0,.858,-.750],[.030,.860,-.748],[.056,.858,-.743]]],0xc9ccd0,brake,[0,.90,-.60],{along:1,across:1,uv:p=>[p[0]/.06,(p[1]-.858)/.086]});
  // The slim arm behind the tail with the plate, seven by four inches.
  loft(m,[[.818,-.690,.040,.024],[.795,-.780,.030,.018],[.790,-.850,.034,.018],[.780,-.940,.028,.016],[.778,-1.022,.022,.012]].filter((_,i)=>level||i%2===0).map(([y,z,w,h])=>[[-w,y-h,z],[-w,y+h*.6,z],[-w*.6,y+h,z],[w*.6,y+h,z],[w,y+h*.6,z],[w,y-h,z]]),0x202023,plastic,{crease:.7});
  if(level)loft(m,[[.772,-.880,.020,.012],[.735,-.930,.018,.012],[.690,-.985,.016,.008]].map(([y,z,w,h])=>[[-w,y-h,z],[-w,y+h,z-h],[w,y+h,z-h],[w,y-h,z]]),0x202023,plastic,{crease:.7});
  const c=Math.cos(.55),k=Math.sin(.55),sheetAt=(x,v,d=0)=>[x,.652+v*c-d*k,-1.012+v*k+d*c],corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  shell(m,corners.map(([a,b])=>sheetAt(a*.089,b*.051)),[[0,1,2,3]],0xffffff,plate,{about:sheetAt(0,0,1),uv:(p,i)=>corners[i].map(v=>v/2+.5)});
  shell(m,corners.map(([a,b])=>sheetAt(a*.092,b*.054,.003)),[[0,1,2,3]],0x202023,plastic,{about:sheetAt(0,0,-1)});
  if(!level)return;
  both(s=>{
    rod(m,[s*.02,.776,-.876],[s*.092,.776,-.876],.0085,black,plastic,level>1?6:3,.0085,false);
    m.oval(s*.116,.776,-.876,.030,.014,.020,0xd9d6cf,level>1?10:5,level>1?5:3,amber);
  });
  block(m,[0,.728,-.992],[.060,.024,.010],.42,0x8f1c18,brake);
  both(s=>block(m,[s*.098,.678,-.955],[.008,.036,.060],0,0x8f1c18,brake));
  // Inside of the nose, seen past the forks.
  middle([[[0,.690,.838],[.080,.695,.798],[.112,.712,.770]],[[0,.720,.70],[.09,.700,.70],[.148,.680,.70]],[[0,.735,.56],[.10,.735,.56],[.19,.700,.56]]],0x121315,plastic,[0,.95,.68],{along:1,across:1});
  // Bolts that hold the panels.
  if(level>1)both(s=>{stud(m,s,.193,.646,-.008,.0062);stud(m,s,.168,.850,.184,.0062);stud(m,s,.166,.226,0,.0062);stud(m,s,.147,.690,-.268,.005)})
}
const stud=(m,s,x,y,z,r,color=0x8d9093)=>rod(m,[s*(x-.004),y,z],[s*(x+.003),y,z],r,color,steel,6);
// ---- Engine, frame and exhaust
function engine(m,level){
  const cut=v=>level>1?v:0,dark=0x1f2022,coal=0x26272a;
  block(m,[0,.362,.000],[.270,.250,.300],0,dark,metal,cut(.02));
  block(m,[0,.545,.115],[.27,.24,.17],.26,0x1c1d1f,metal,cut(.02));
  block(m,[0,.680,.150],[.25,.07,.19],.26,0x232427,metal,cut(.015));
  // Radiator behind the front wheel, leaning with the engine.
  block(m,[0,.560,.392],[.330,.270,.032],.30,0x4a4c4f,fins);
  block(m,[0,.560,.386],[.352,.290,.026],.30,black,plastic);
  const cap=(s,x0,x1,y,z,r,color=coal)=>{
    const d=x1-x0,face=[[0,r],[d-.012,r*.985],[d-.012,r*.985],[d,r*.88],[d,r*.88],[d,r*.60],[d-.005,r*.55],[d-.005,0]];
    spun(m,s*x0,y,z,s,level>1&&r>.05?face:[face[0],face[1],face[1],face[3],face[3],[d,0]],level>1?r>.05?26:12:level?12:6,color,metal)
  };
  // The two round covers: alternator on the left, clutch on the right.
  cap(1,.13,.200,.350,.104,.086);cap(-1,.13,.186,.440,0,.112,dark);cap(-1,.18,.212,.440,0,.088);
  if(level){
    cap(-1,.13,.196,.345,.104,.033);
    cap(-1,.13,.187,.300,-.005,.018,0x5a5c50);
    // Raised blades on both covers.
    if(level>1)for(let i=0;i<6;i++){
      const a=i*TAU/6+.35,q=.052,t=.022,at=(x,s,y,z,r)=>[s*x,y+r*Math.sin(a),z+r*Math.cos(a)];
      rod(m,at(.2115,-1,.440,0,q),at(.2115,-1,.440,0,q+t),.004,coal,metal,4,.002,false);
      rod(m,at(.1995,1,.350,.104,q-.004),at(.1995,1,.350,.104,q+t-.004),.004,coal,metal,4,.002,false)
    }
  }
  solid(m,[[.026,.470],[.010,.492],[-.072,.498],[-.108,.470],[-.118,.400],[-.108,.358],[0,.342],[.016,.370],[.020,.430]],.12,.172,0x232427,metal,{bevel:cut(.012)});
  if(level>1)solid(m,[[-.022,.444],[-.066,.462],[-.100,.452],[-.104,.384],[-.052,.366],[-.004,.384]],.170,.182,0x2a2b2e,metal,{bevel:.008});
  both(s=>{
    // Black frame: over the engine to the pivot, then up to the seat.
    const n=level>1?8:level?5:4,tube=(a,b,r=.0150,c=0x1f2023)=>rod(m,[s*a[0],a[1],a[2]],[s*b[0],b[1],b[2]],r,c,shellPaint,n,r,false);
    tube([.140,.620,-.050],[.153,.560,-.115],.017);tube([.153,.560,-.115],[.153,.478,-.182],.016);tube([.153,.478,-.182],[.150,.405,-.160],.015);
    tube([.115,.500,-.205],[.146,.610,-.366],.013);tube([.146,.610,-.366],[.150,.672,-.425],.013);
    if(!level)return;
    tube([.045,.860,.395],[.168,.660,.120],.013);
    tube([.146,.545,-.080],[.152,.470,-.134],.010);tube([.152,.470,-.134],[.150,.420,-.136],.010);
    tube([.150,.672,-.425],[.150,.600,-.426],.012);tube([.150,.600,-.426],[.156,.535,-.482],.012);tube([.150,.600,-.366],[.156,.535,-.470],.011);
    if(level>1){
      cap(s,.13,.174,.400,-.142,.029,0x2a2b2e);cap(s,.17,.178,.400,-.142,.012,0x8d9093);
      stud(m,s,.165,.665,-.425,.010);stud(m,s,.165,.610,-.366,.010);
      sweep(m,[[s*.10,.650,.20],[s*.135,.600,.25],[s*.140,.500,.24],[s*.120,.430,.18]],.011,0x18191b,rubber,8,6)
    }
  });
  // Dark cover between the frame and the seat.
  sheet(m,[[-.080,.610],[-.130,.630],[-.270,.657],[-.350,.648],[-.352,.622],[-.205,.500],[-.170,.512]],(z,y)=>.142-.06*Math.max(0,-.2-z),level,0x3a3a3d,plastic,{step:.12,fold:.03});
  block(m,[0,.560,-.215],[.220,.150,.200],0,0x161718,plastic);
  // Footrest hangers, pegs and the folded pegs for a passenger.
  both(s=>{
    solid(m,[[-.118,.372],[-.176,.452],[-.290,.476],[-.318,.452],[-.262,.334],[-.232,.288],[-.196,.292],[-.130,.330]],s*.134,s*.148,0x232427,metal,{bevel:cut(.004)});
    // White heel guards.
    const edge=[[-.231,.414],[-.202,.431],[-.210,.452],[-.303,.474],[-.349,.467],[-.315,.417],[-.303,.373],[-.243,.366],[-.221,.380]].filter((_,i)=>level||[1,3,4,6].includes(i)),k=edge.length;
    // The first point lies in a notch. Both sides fan out from it.
    if(s>0){edge.push(edge.shift());edge.reverse()}
    shell(m,[.153,.145].slice(0,level>1?2:1).flatMap(x=>edge.map(([z,y])=>[s*x,y,z])),[edge.map((_,i)=>i),...(level>1?edge.map((_,i)=>[i,(i+1)%k,(i+1)%k+k,i+k]):[])],0xe6e7ea,shellPaint,{crease:.4,about:[s*.12,.42,-.268]});
    if(level>1)shell(m,[[-.274,.433],[-.276,.439],[-.306,.450],[-.303,.442]].map(([z,y])=>[s*.1535,y,z]),[[0,1,2,3]],0x1a1a1c,shellPaint,{about:[0,.44,-.29]});
    const [a,b]=pegs.map(([x,y,z])=>[s*x,y,z]);
    if(level>1)rod(m,[s*.146,.301,-.232],a,.011,bright,steel,8);
    rod(m,a,b,pegRadius,0x2b2c2f,rubber,[4,6,10][level]);
    solid(m,[[-.462,.560],[-.490,.545],[-.556,.480],[-.560,.460],[-.500,.440],[-.470,.402],[-.412,.410],[-.392,.442]],s*.146,s*.158,0x232427,metal,{bevel:cut(.003)});
    if(level<2)return;
    block(m,[s*.172,.523,-.530],[.022,.100,.022],-.45,0xb3b6b8,steel,.004)
  });
  // Gear lever on the left, rear brake pedal on the right.
  if(level>1){
    solid(m,[[-.182,.380],[-.194,.374],[-.164,.292],[-.110,.262],[-.098,.250],[-.094,.262],[-.148,.300],[-.172,.352]],.166,.173,0x9ea1a3,steel);
    rod(m,[.170,.366,-.172],[.170,.284,-.052],.0045,0x9ea1a3,steel,6);
    rod(m,[.172,.254,-.098],[.232,.256,-.098],.0095,0x1b1c1e,rubber,9);
    sweep(m,[[-.172,.322,-.215],[-.186,.290,-.170],[-.200,.262,-.112]],.0075,0x9ea1a3,steel,6,7);
    block(m,[-.206,.262,-.108],[.046,.012,.030],0,0x9ea1a3,steel)
  }
  // Swingarm: straight on the left, a high curve over the silencer on the right.
  const arm=0x232427;
  if(!level)both(s=>solid(m,s>0?[[-.12,.440],[-.50,.390],[-.757,.312],[-.72,.268],[-.12,.360]]:[[-.12,.450],[-.45,.465],[-.766,.305],[-.70,.268],[-.45,.385],[-.12,.360]],s*.106,s*.140,arm,metal));
  if(level)solid(m,[[-.12,.440],[-.28,.424],[-.40,.413],[-.50,.390],[-.60,.352],[-.715,.327],[-.757,.312],[-.757,.294],[-.720,.268],[-.60,.285],[-.50,.301],[-.36,.318],[-.24,.336],[-.12,.360]],.106,.140,arm,metal,{bevel:cut(.008)});
  if(level)solid(m,[[-.12,.450],[-.24,.460],[-.35,.456],[-.43,.465],[-.49,.458],[-.55,.420],[-.62,.366],[-.68,.336],[-.75,.324],[-.766,.305],[-.758,.276],[-.70,.268],[-.66,.285],[-.58,.318],[-.50,.365],[-.42,.385],[-.30,.378],[-.12,.360]],-.106,-.140,arm,metal,{bevel:cut(.008)});
  if(level>1){
    // Shallow pockets in the flat sides.
    for(const p of [[[-.320,.394],[-.335,.350],[-.390,.332],[-.470,.366],[-.460,.376]],[[-.470,.330],[-.520,.350],[-.606,.324],[-.590,.310],[-.480,.318]]])solid(m,p,.139,.1406,0x19191b,metal);
    solid(m,[[-.380,.440],[-.480,.436],[-.560,.386],[-.640,.336],[-.640,.326],[-.550,.366],[-.480,.412],[-.380,.420]],-.139,-.1406,0x19191b,metal)
  }
  both(s=>rod(m,[s*.118,rear.y,rear.z],[s*.147,rear.y,rear.z],.026,0x2a2b2e,metal,[5,8,12][level]));
  block(m,[0,.396,-.255],[.22,.062,.070],.1,arm,metal,cut(.01));
  if(level>1)rod(m,[-.154,rear.y,rear.z],[.152,rear.y,rear.z],.0125,0xa7aaac,steel,10);
  if(level){
    solid(m,[[-.29,.486],[-.50,.474],[-.70,.454],[-.775,.447],[-.758,.430],[-.60,.428],[-.29,.452]],.078,.112,0x232427,plastic);
    // Hugger over the rear tire.
    const arc=[],k=level>1?6:3;
    for(let i=0;i<=k;i++){const a=.55+.68*i/k;arc.push([-.062,-.04,.04,.062].map((d,j)=>{const q=j%3?.334:.318;return [d,rear.y+q*Math.sin(a),rear.z+q*Math.cos(a)]}))}
    shell(m,...net(arc),0x232427,plastic,{about:[0,rear.y,rear.z],crease:.5});
    block(m,[-.094,.420,-.690],[.040,.052,.094],-.1,0x2a2b2e,metal,level>1?.008:0);
    rod(m,[.030,.545,-.165],[.030,.480,-.360],.034,0x1b1c1e,shellPaint,level>1?12:6)
  }
  // Chain: two straight runs between the sprockets.
  const ribbon=(a,b,h=.011)=>block(m,[.09,(a[1]+b[1])/2,(a[0]+b[0])/2],[.011,h,Math.hypot(a[0]-b[0],a[1]-b[1])],-Math.atan2(b[1]-a[1],b[0]-a[0]),0x9d9688,chain);
  ribbon([-.690,.4285],[-.060,.452]);ribbon([-.655,.203],[-.060,.382]);
  // Exhaust: two headers, a gold-brown pipe under the engine and a wide, short silencer.
  both(s=>sweep(m,[[s*.060,.545,.235],[s*.062,.440,.300],[s*.056,.300,.310],[s*.044,.200,.262],[s*.022,.172,.165]],.0195,pipe,steel,[3,5,10][level],[4,5,8][level]));
  rod(m,[0,.168,.176],[0,.166,.158],.0245,pipe,steel,[5,8,14][level],.0275);
  rod(m,[0,.166,.158],[-.024,.172,-.052],.0275,pipe,steel,[5,8,14][level],.0275);
  if(level)rod(m,[-.024,.172,-.052],[-.040,.180,-.110],.0225,pipe,steel,level>1?14:8,.026);
  const count=[6,8,16][level],box=(z,x,y,a,b,t=.24)=>Array.from({length:count},(_,i)=>{
    const u=(i+.5)*TAU/count,p=Math.cos(u),q=Math.sin(u),f=1/(Math.abs(p)**3.4+Math.abs(q)**3.4)**(1/3.4);return [x+a*p*f,y+b*q*f,z-b*q*f*t]});
  loft(m,[box(.050,-.052,.176,.026,.021),box(-.060,-.058,.192,.052,.034),box(-.100,-.062,.200,.074,.047),box(-.135,-.068,.208,.086,.053),box(-.300,-.094,.256,.087,.054),box(-.376,-.106,.283,.074,.046),box(-.404,-.110,.294,.058,.036)].filter((_,i)=>level||[0,2,4,6].includes(i)),0xa9acae,steel,{crease:.5});
  if(level)loft(m,[box(-.402,-.110,.293,.050,.030),box(-.414,-.111,.297,.046,.027)],0x1d1e20,plastic,{crease:.5});
  if(level>1)loft(m,[box(-.114,-.064,.2035,.082,.0525),box(-.130,-.067,.2075,.088,.0565)],0x8f9294,steel,{crease:.5,caps:false})
}
function stand(m,level){
  // The side stand, folded back along the swingarm.
  const n=level?8:5;
  rod(m,[.140,.258,-.085],[.160,.258,-.085],.016,black,metal,n);
  rod(m,[.152,.258,-.085],[.158,.2475,-.352],.0100,black,metal,n,.0085);
  loft(m,[[.138,-.3546,-.3493],[.186,-.3667,-.3618]].map(([x,a,b])=>[[x,.2655,a+.009],[x,.2295,b+.009],[x,.2295,b],[x,.2655,a]]),black,metal)
}

function forks(m,level){
  const n=[5,8,16][level],cut=v=>level>1?v:0;
  handlebars(m,level);
  block(m,[0,.795,stem(.795)+.014],[.262,.040,.080],-.42,0x1f2023,metal,cut(.01));
  both(s=>{
    const x=s*.1035,at=y=>[x,y,fork(y)];
    // Bright tubes slide in thick dark legs.
    rod(m,at(.962),at(.590),.0205,0xd2d5d6,steel,n,.0205,false);
    rod(m,at(.610),at(.300),.0265,0x37373a,metal,n,.0285);
    const ring=[0,6,16][level];
    if(level)shell(m,Array.from({length:ring},(_,i,a=i*TAU/ring)=>[s*.119,.438+.029*Math.sin(a),.688+.029*Math.cos(a)]),[Array.from({length:ring},(_,i)=>i)],0xc8702a,shellPaint,{about:[0,.438,.688]});
    rod(m,[s*.084,front.y,front.z],[s*.128,front.y,front.z],.027,0x232427,metal,n);
    if(level>1)rod(m,[s*.120,front.y,front.z],[s*.134,front.y,front.z],.013,0x9ea1a3,steel,10);
    block(m,[s*.090,.304,.562],[.050,.118,.052],-.20,0x202124,metal,cut(.012));
    if(level>1){
      block(m,[s*.098,.330,.620],[.022,.040,.090],-.1,0x202124,metal);
      sweep(m,[[s*.092,.362,.560],[s*.112,.430,.540],[s*.106,.520,.512],[s*.080,.660,.500]],.005,0x131415,rubber,8,5)
    }
  });
  // Mudguard: a wide painted crown in front of the fork with legs that reach
  // down beside the wheel, a narrow one between the fork legs behind it.
  const {panel,middle}=panels(m,level),fine=level>1?2:1;
  middle(guard,lime,paint,[0,front.y,front.z],{along:fine,across:fine,crease:.8});
  middle([1.88,2.12,2.36,2.6,2.82,2.98].map((a,i)=>[[0,.315],[.045,.313],[.066-.002*i,.300],[.070-.002*i,.268+.004*i]].map(([x,r])=>[x,front.y+r*Math.sin(a),front.z+r*Math.cos(a)])),lime,paint,[0,front.y,front.z],{along:1,across:1,crease:.8});
  sheet(m,[[.846,.572,1],[.802,.584,1],[.745,.592,1],[.690,.592,1],[.640,.582,1],[.612,.572,1],[.644,.530],[.657,.490],[.672,.450],[.697,.385],[.714,.355],[.729,.400],[.726,.460],[.718,.512],[.757,.541],[.797,.563]],leg,level,lime,paint,{step:.08});
  if(level>1)sheet(m,[[.757,.5775],[.682,.5735],[.678,.580],[.738,.585]],(z,y)=>leg(z,y)+.001,level,0x0c0d0c,plastic,{fold:0,round:0})
}
const guard=[
  [[0,.578,.862],[.018,.576,.858],[.036,.572,.846]],
  [[0,.597,.812],[.038,.595,.810],[.076,.584,.802]],
  [[0,.611,.752],[.050,.608,.750],[.099,.592,.745]],
  [[0,.617,.690],[.054,.614,.690],[.108,.592,.690]],
  [[0,.614,.640],[.054,.611,.640],[.106,.582,.640]],
  [[0,.602,.604],[.050,.600,.605],[.096,.572,.612]]];
const leg=bend([[.846,.572,.036],[.802,.584,.076],[.745,.592,.099],[.690,.592,.108],[.640,.582,.106],[.612,.572,.096],[.797,.563,.080],[.757,.541,.100],[.718,.512,.106],[.726,.460,.098],[.729,.400,.092],[.714,.355,.090],[.697,.385,.104],[.672,.450,.112],[.657,.490,.114],[.644,.530,.114],[.700,.470,.112],[.700,.540,.113]]);
// One batch for all solid parts and one for the see-through screen.
const reach=new T.Sphere(new T.Vector3(0,.75,-.08),1.32);
export function machine(level=2){
  const m=new Shape();
  m.on(joints.body,()=>{bodywork(m,level);engine(m,level);mirrors(m,level);clocks(m,level);forks(m,level)});
  m.on(joints.front,()=>wheel(m,front,level));
  m.on(joints.rear,()=>wheel(m,rear,level));
  m.on(joints.body,()=>stand(m,level));
  const g=m.build();g.boundingSphere=reach.clone();return g
}
export function glazing(level=2){
  const m=new Shape();
  m.on(joints.body,()=>screen(m,level));
  const g=m.build();g.boundingSphere=reach.clone();return g
}
// A full-face helmet around the head joint and its clear shield. They belong
// to the rider, so the machine alone can be shown without them.
const helm=[[-.104,.040,-.030],[-.088,.082,-.012],[-.055,.108,.002],[-.010,.124,.010],[.045,.131,.012],[.105,.132,.008],[.158,.123,.002],[.206,.096,-.006],[.236,.056,-.012],[.248,.012,-.014]];
export function helmet(level=2){
  const m=new Shape(),n=[10,16,30][level],rows=level?helm:helm.filter((_,i)=>i%2);
  // Longer front to back than across, with a chin bar that juts forward.
  const at=(y,r,z,a)=>{
    const f=Math.max(0,Math.cos(a)),chin=Math.exp(-(((y+.045)/.05)**2));
    return [r*.985*Math.sin(a),y+.012*chin*f,z+.012+r*Math.cos(a)*(Math.cos(a)>0?1.16+.20*chin*f:1.27)]
  };
  const points=[],faces=[];
  for(const [y,r,z] of rows)for(let i=0;i<n;i++)points.push(at(y,r,z,i*TAU/n));
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const k=(i+1)%n;faces.push([(j-1)*n+i,(j-1)*n+k,j*n+k,j*n+i])}
  faces.push(Array.from({length:n},(_,i)=>(rows.length-1)*n+i));
  m.on(joints.head,()=>shell(m,points,faces,0xffffff,crown,{crease:1.3,about:[0,.06,.01]}));
  return m.build()
}
export function shield(level=2){
  const m=new Shape(),n=level>1?14:7,points=[],faces=[],rows=[[.028,.1335],[.060,.137],[.100,.1375],[.142,.131]];
  for(const [y,r] of rows)for(let i=0;i<=n;i++){const a=(i/n-.5)*2.5;points.push([r*.995*Math.sin(a),y,.021+r*1.175*Math.cos(a)])}
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const a=(j-1)*(n+1)+i,b=a+n+1;faces.push([a,a+1,b+1,b])}
  m.on(joints.head,()=>shell(m,points,faces,0xdfe8ec,clear,{crease:2,about:[0,.06,0],uv:(p,i)=>[(i%(n+1))/n,Math.floor(i/(n+1))/3]}));
  return m.build()
}
