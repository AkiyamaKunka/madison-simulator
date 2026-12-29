// The painted front of the white sport motorcycle and its tank, seen from
// outside and from the seat: a split nose with an air slot between two slim
// lamps, closed wings, and a side that differs from left to right. Places are
// measured in side and front photos. A third value in a [z,y] outline marks a
// seam with the next panel. Axes and sizes: motorcycle-racer-numbers.js.
import {shell,net,whole,sheet,bend,flow,both,rod,block,paint,plastic,shellPaint,metal,steel,lamp} from './motorcycle-shape.js';
import {vec,cross,rgb} from './mesh.js';
import {TAU} from './geo.js';

export const white=0xf0f0f3,sky=0x4a98dc,blue=0x2f6fc2,navy=0x13205a,red=0xd0342a,silver=0x9c999a,matte=0x1b1c1f,coal=0x141517;

// ---- Panels from rows of points. They face away from a point inside.
export function skin(m,rows,color,id,about,{across=1,along=1,crease=1,...more}={}){
  const [p,f]=net(rows,across,along);let out=0;
  for(const [a,b,c,d] of f){const n=cross(vec(p[a],p[c]),vec(p[b],p[d])),q=vec(about,p[a]);out+=n[0]*q[0]+n[1]*q[1]+n[2]*q[2]}
  shell(m,p,out<0?f.map(q=>[...q].reverse()):f,color,id,{crease,...more})
}
const turned=(s,rows)=>rows.map(r=>r.map(([x,y,z])=>[s*x,y,z]));
// On both sides, where `color` may differ from left to right, or once across the middle.
export const pair=(m,rows,color,id,[x,y,z],more)=>both(s=>skin(m,turned(s,rows),typeof color==='function'?color(s):color,id,[s*x,y,z],more));
export const middle=(m,rows,color,id,about,more)=>skin(m,whole(rows),color,id,about,more);
// Every other row and column for a machine far away.
export const thin=(rows,level,cols=false)=>{
  const some=r=>r.filter((_,i)=>i%2===0||i===r.length-1);
  return level?rows:some(rows).map(r=>cols?some(r):r)
};
// A round part about any direction: rows are [radius, height].
export function dial(m,at,axis,rows,n,color,id){
  const l=Math.hypot(...axis),up=axis.map(v=>v/l),far=Math.abs(up[0])>.9?[0,0,1]:[1,0,0];
  let z=cross(far,up);const k=Math.hypot(...z);z=z.map(v=>v/k);
  const x=cross(up,z),points=[],faces=[],put=(h,p,q)=>at.map((v,i)=>v+up[i]*h+x[i]*p+z[i]*q);
  for(const [r,h] of rows)for(let i=0;i<n;i++){const a=i*TAU/n;points.push(put(h,r*Math.cos(a),r*Math.sin(a)))}
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){const b=(i+1)%n;faces.push([(j-1)*n+i,(j-1)*n+b,j*n+b,j*n+i])}
  shell(m,points,faces,color,id,{crease:.5,about:put(-.2,0,0)})
}
// Only the head of a bolt, facing outward.
export const bolt=(m,s,x,y,z,r,color=0xa9acae,n=6,out=1)=>shell(m,Array.from({length:n},(_,i)=>[s*x,y+r*Math.sin(i*TAU/n),z+r*Math.cos(i*TAU/n)]),[Array.from({length:n},(_,i)=>i)],color,steel,{about:[s*(x-out),y,z]});

// ---- Nose: half of it, rows from the lamp up to the screen, columns from the
// air slot out to the edge beside the rider's hands.
const cowl=[
  [[.026,.727,.850],[.046,.727,.845],[.074,.742,.820],[.108,.769,.786],[.140,.780,.746],[.178,.781,.698],[.235,.809,.612],[.254,.820,.573]],
  [[.027,.735,.851],[.047,.734,.849],[.073,.753,.832],[.106,.784,.806],[.147,.812,.770],[.193,.817,.722],[.236,.836,.661],[.2565,.847,.587]],
  [[.034,.780,.833],[.053,.780,.829],[.086,.805,.806],[.126,.836,.772],[.170,.858,.733],[.213,.866,.688],[.246,.872,.640],[.2515,.876,.609]],
  [[.042,.830,.805],[.059,.830,.800],[.094,.858,.770],[.134,.888,.731],[.172,.906,.695],[.206,.912,.660],[.231,.916,.633],[.2375,.919,.616]],
  [[.050,.883,.773],[.063,.885,.767],[.093,.915,.728],[.124,.942,.690],[.152,.955,.658],[.180,.960,.630],[.200,.962,.608],[.2065,.962,.597]],
  [[.096,.938,.700],[.103,.945,.692],[.116,.961,.671],[.132,.975,.647],[.147,.985,.624],[.162,.990,.600],[.173,.993,.580],[.1775,.994,.568]],
  [[.098,.990,.638],[.105,.993,.630],[.117,.999,.615],[.131,1.005,.597],[.145,1.010,.579],[.158,1.013,.560],[.169,1.015,.542],[.1735,1.015,.530]],
  [[.101,1.030,.580],[.108,1.031,.572],[.120,1.033,.558],[.133,1.034,.542],[.146,1.034,.525],[.158,1.033,.508],[.168,1.031,.492],[.173,1.029,.480]],
  [[.110,1.051,.535],[.116,1.051,.526],[.127,1.051,.510],[.139,1.050,.493],[.151,1.049,.474],[.163,1.047,.454],[.174,1.044,.432],[.180,1.040,.414]]];
// The gray chin under the slot runs out to both lamps and carries the wings.
const chin=[
  [[0,.772,.836],[.018,.772,.836],[.029,.772,.840]],
  [[0,.748,.845],[.018,.748,.845],[.031,.745,.850]],
  [[0,.727,.855],[.030,.727,.854],[.060,.728,.836]],
  [[0,.711,.866],[.044,.711,.862],[.090,.713,.818]],
  [[0,.696,.868],[.050,.695,.864],[.094,.697,.824]],
  [[0,.688,.858],[.050,.686,.852],[.092,.688,.810]]];
const walls=[[[.050,.884,.770],[.047,.868,.726]],[[.042,.830,.803],[.040,.822,.758]],[[.034,.780,.831],[.033,.776,.786]],[[.029,.766,.840],[.029,.764,.795]]];
// ---- The side. Both halves lean on one crest that runs back from the wing.
const crest=[[.548,.729],[.500,.731],[.428,.728],[.399,.721],[.203,.681],[.100,.661],[.047,.653],[-.020,.649],[-.047,.6485]];
const foot=[[.512,.610],[.527,.633],[.490,.638],[.425,.647],[.388,.646],[.328,.659],[.213,.649],[.162,.629],[.047,.622],[-.030,.642]];
const crestX=[.236,.243,.250,.250,.243,.234,.226,.212,.207];
const mark=(line,xs)=>line.map(([z,y],i)=>[z,y,xs[i]]),soft=(marks,by=.001)=>marks.map(p=>[...p,by]);
const above=bend([[.721,.722,.140],[.694,.769,.172],[.654,.785,.205],[.573,.813,.244],[.530,.796,.243],[.473,.759,.247],[.423,.757,.246],[.276,.717,.240],[.185,.697,.235],[.046,.686,.220],[-.059,.659,.204],
  [.685,.722,.172],[.620,.726,.205],...mark(crest,crestX)]);
const between=bend([[.610,.709,.215],[.560,.660,.221],...mark(crest,crestX),...mark(foot,[.226,.230,.235,.240,.241,.241,.234,.226,.216,.208]),
  ...soft([[.450,.690,.242],[.300,.680,.240],[.350,.690,.242],[.120,.645,.225]])]);
const below=bend([...mark(foot.slice(0,7),[.226,.230,.235,.240,.241,.241,.234]),[.578,.580,.232],[.492,.530,.227],[.400,.476,.213],[.382,.471,.212],[.339,.498,.223],[.278,.536,.238],[.264,.556,.240],[.323,.583,.248],[.366,.626,.245],
  ...soft([[.500,.595,.245],[.420,.600,.252],[.400,.540,.240],[.460,.560,.243]])]);
const seamed=line=>line.map(([z,y])=>[z,y,1]);
const shoulder=[[.721,.722],[.694,.769],[.654,.785],[.573,.813],[.530,.796],[.473,.759],[.423,.757],[.276,.717],[.185,.697],[.046,.686],[-.045,.664],[-.059,.659],[-.057,.652],...seamed(crest).reverse(),[.620,.726],[.685,.722]];
const band=[[.610,.709],...seamed(crest),[-.030,.642],[.047,.622],[.162,.629],[.213,.649],...seamed(foot.slice(0,6)).reverse()];
const tooth=[...seamed(foot.slice(0,6)),[.366,.626],[.323,.583],[.264,.556],[.268,.545],[.278,.536],[.339,.498],[.372,.474],[.382,.471],[.400,.476],[.492,.530],[.578,.580]];
// On the right that panel reaches farther back and has three gills.
const gilled=[...seamed(foot.slice(0,6)),[.268,.650],[.2975,.621],[.3165,.584],[.286,.556],[.280,.545],[.284,.535],[.339,.498],[.372,.474],[.382,.471],[.400,.476],[.492,.530],[.578,.580]];
const slit=(a,b,w=.0062)=>{const [u,v]=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(u,v),p=-v/l*w,q=u/l*w;return [[a[0]+p,a[1]+q],[b[0]+p,b[1]+q],[b[0]-p,b[1]-q],[a[0]-p,a[1]-q]]};
const gills=[slit([.300,.643],[.337,.583]),slit([.355,.641],[.383,.597]),slit([.413,.634],[.438,.614])];
// Wings: outer front, outer rear, inner rear and inner front edge of a closed
// loop, from the chin out to the tip and back under it to the fairing.
const wing=[
  [[.060,.694,.858],[.080,.713,.800],[.080,.700,.800],[.060,.680,.852]],
  [[.135,.693,.832],[.142,.721,.722],[.142,.707,.722],[.135,.677,.826]],
  [[.215,.677,.803],[.205,.7065,.645],[.200,.695,.645],[.207,.660,.798]],
  [[.283,.656,.776],[.280,.662,.668],[.270,.650,.668],[.271,.640,.773]],
  [[.297,.647,.771],[.291,.654,.668],[.278,.643,.666],[.281,.634,.770]],
  [[.297,.627,.773],[.289,.640,.655],[.278,.635,.654],[.282,.625,.771]],
  [[.286,.593,.726],[.281,.612,.618],[.269,.614,.618],[.272,.596,.724]],
  [[.271,.559,.671],[.271,.588,.584],[.260,.595,.586],[.259,.568,.671]],
  [[.258,.546,.643],[.260,.580,.574],[.250,.590,.578],[.248,.561,.648]],
  [[.205,.568,.640],[.229,.580,.576],[.229,.592,.578],[.205,.582,.642]]];
const wall=[
  [[.135,.684,.800],[.165,.698,.720],[.198,.701,.650],[.2135,.7065,.612]],
  [[.160,.650,.765],[.180,.655,.705],[.204,.660,.625],[.2205,.662,.565]],
  [[.186,.602,.705],[.199,.606,.665],[.216,.608,.590],[.2265,.612,.514]],
  [[.202,.566,.645],[.208,.572,.632],[.222,.578,.600],[.232,.581,.578]]];
const ledge=[[[.142,.7215,.721],[.142,.7215,.721]],[[.172,.722,.685],[.186,.712,.677]],[[.191,.724,.650],[.2055,.7065,.645]],[[.205,.726,.620],[.215,.709,.610]],[[.222,.7275,.582],[.226,.720,.578]],[[.236,.729,.548],[.236,.729,.548]]];
// Lens, inner end first, from its upper to its lower edge.
const lens=[
  [[.061,.742,.822],[.062,.727,.818],[.068,.710,.806]],
  [[.088,.757,.800],[.088,.733,.802],[.090,.709,.788]],
  [[.119,.776,.768],[.115,.744,.776],[.116,.714,.758]],
  [[.148,.775,.734],[.144,.748,.744],[.140,.721,.726]],
  [[.173,.771,.696],[.168,.757,.702],[.160,.738,.704]]];
// The dark wedge between the side panel and the rider's hands.
const wedge=[
  [[.254,.821,.572],[.236,.829,.556],[.205,.834,.540],[.150,.832,.530]],
  [[.243,.797,.530],[.226,.820,.515],[.196,.835,.500],[.140,.840,.480]],
  [[.247,.760,.473],[.224,.796,.460],[.187,.826,.445],[.135,.840,.430]],
  [[.246,.758,.423],[.220,.791,.410],[.180,.818,.395],[.140,.838,.380]],
  [[.240,.718,.276],[.215,.748,.268],[.186,.774,.260],[.158,.790,.255]],
  [[.235,.698,.185],[.216,.712,.182],[.196,.728,.180],[.176,.742,.178]]];

export function fairing(m,level=2){
  const fine=level>1?2:1,big={across:fine,along:fine};
  pair(m,thin(cowl,level,true),white,paint,[0,.86,.45],{...big,crease:1.1});
  middle(m,thin(chin,level),silver,shellPaint,[0,.74,.70],{across:fine,along:1,crease:.8});
  // The air slot: gray cheeks, a dark floor and two slats across it.
  pair(m,walls,silver,shellPaint,[.2,.80,.70],{crease:.5});
  middle(m,[[[0,.874,.722],[.047,.872,.722]],[[0,.764,.795],[.029,.764,.795]]],0x08090a,plastic,[0,.80,.6]);
  if(level)for(const [y,z,w] of [[.846,.765,.044],[.806,.790,.037]])middle(m,[[[0,y+.006,z-.030],[w,y+.006,z-.030]],[[0,y,z+.016],[w,y+.002,z+.010]],[[0,y-.007,z+.014],[w,y-.005,z+.008]],[[0,y-.004,z-.030],[w,y-.004,z-.030]]],0x1a1b1e,plastic,[0,y,z-.02],{crease:.5});
  // Lamps set back in black, and dark plates that close the nose behind them.
  pair(m,lens.map(r=>r.map(([x,y,z],j)=>[x,y+[.014,0,-.012][j],z-.012])),0x0b0c0e,plastic,[.08,.74,.60]);
  pair(m,lens,0xdfe5ea,lamp,[.08,.74,.60],{...big,crease:2,uv:(p,i)=>{const n=2*fine+1;return [Math.floor(i/n)/(4*fine),1-i%n/(2*fine)]}});
  // Side panels.
  sheet(m,shoulder,above,level,white,paint,{fold:.016,step:.07});
  sheet(m,band,between,level,white,paint,{fold:.018,step:.07});
  sheet(m,tooth,below,level,white,paint,{only:1,fold:.022,step:.07});
  sheet(m,gilled,below,level,white,paint,{only:-1,holes:level?gills:[],fold:.022,step:.07});
  if(level)sheet(m,[[.45,.65],[.45,.57],[.33,.55],[.30,.60],[.29,.65]],(z,y)=>below(z,y)-.024,level,0x0b0b0c,plastic,{only:-1,step:.3,fold:0,round:0,flat:true});
  pair(m,ledge,white,paint,[.10,.60,.60],{crease:.7});
  // The wings with their colored lining, light blue on the left, red on the right.
  const part=(a,b,rows=wing)=>rows.map(r=>[r[a],r[b]]),lined=s=>s>0?blue:red,mid=[.235,.620,.70];
  const loop=level?wing:wing.filter((_,i)=>![0,5,8].includes(i));
  pair(m,part(0,1,loop),white,paint,mid,{crease:.75});
  if(level)pair(m,part(2,1,loop),white,paint,[.235,.62,.80],{crease:.75});
  if(level)pair(m,part(3,0,loop),white,paint,[.235,.62,.50],{crease:.75});
  both(s=>skin(m,turned(s,part(3,2,loop.slice(1))),lined(s),paint,[s*.70,.95,.65],{crease:.75}));
  pair(m,wall,lined,paint,[.05,.63,.60],{crease:1});
  pair(m,wedge,matte,plastic,[.05,.60,.30],{across:1,along:fine});
  // Inside of the nose, seen past the forks and through the screen.
  middle(m,[[[0,.686,.852],[.092,.688,.808],[.140,.690,.780]],[[0,.700,.70],[.10,.695,.70],[.185,.640,.66]],[[0,.720,.50],[.12,.715,.50],[.200,.700,.50]]],0x0e0f10,plastic,[0,.95,.65])
}

// ---- Tank, left half, rows from front to back, columns from the ridge down
// to the dark pad beside it.
const bulk=[
  [[0,.952,.344],[.045,.950,.343],[.085,.934,.341],[.110,.911,.339],[.126,.884,.337]],
  [[0,.985,.272],[.055,.982,.271],[.100,.972,.269],[.126,.957,.268],[.139,.944,.267]],
  [[0,1.010,.200],[.066,1.007,.200],[.110,.998,.200],[.138,.984,.200],[.147,.970,.200]],
  [[0,1.021,.145],[.072,1.018,.145],[.122,1.003,.144],[.156,.965,.143],[.166,.922,.142]],
  [[0,1.025,.088],[.076,1.021,.088],[.132,1.000,.087],[.170,.940,.087],[.177,.873,.086]],
  [[0,1.023,.030],[.076,1.019,.030],[.134,.994,.031],[.175,.920,.034],[.182,.842,.036]],
  [[0,1.000,-.050],[.071,.996,-.050],[.126,.970,-.049],[.169,.896,-.048],[.176,.820,-.047]],
  [[0,.965,-.100],[.063,.961,-.100],[.112,.935,-.100],[.153,.870,-.098],[.168,.811,-.095]],
  [[0,.920,-.150],[.051,.916,-.150],[.091,.890,-.149],[.128,.842,-.144],[.156,.800,-.137]],
  [[0,.872,-.179],[.041,.868,-.179],[.071,.850,-.176],[.100,.818,-.168],[.130,.792,-.158]],
  [[0,.834,-.194],[.035,.831,-.193],[.061,.821,-.189],[.088,.800,-.181],[.112,.782,-.172]]];
const pad=[
  [[.125,.886,.338],[.136,.874,.336],[.146,.860,.334]],
  [[.136,.935,.307],[.156,.890,.304],[.160,.838,.300]],
  [[.140,.948,.268],[.168,.880,.264],[.176,.808,.262]],
  [[.148,.972,.200],[.182,.870,.204],[.207,.766,.207]],
  [[.167,.924,.142],[.192,.850,.145],[.207,.771,.150]],
  [[.178,.875,.086],[.195,.826,.088],[.206,.776,.092]],
  [[.183,.844,.036],[.194,.812,.034],[.203,.781,.030]],
  [[.177,.822,-.047],[.189,.800,-.047],[.196,.775,-.048]],
  [[.169,.813,-.095],[.183,.790,-.098],[.189,.761,-.100]],
  [[.157,.802,-.137],[.174,.776,-.142],[.182,.744,-.150]],
  [[.113,.784,-.173],[.150,.750,-.180],[.168,.707,-.190]]];
const hip=bend([[.224,.766,.209],[.092,.777,.207],[-.019,.784,.199],[-.113,.756,.187],[-.160,.741,.180],[-.189,.707,.169],[-.094,.670,.178],[-.066,.680,.187],[0,.714,.203],[.056,.705,.208],[.140,.715,.213],[.050,.745,.212],[-.080,.720,.193]]);
const strip=[[.224,.766],[.200,.772],[.092,.778],[.030,.783],[-.019,.784],[-.060,.774],[-.113,.756],[-.160,.741],[-.180,.722],[-.189,.707],[-.094,.670],[-.066,.680],[-.040,.697],[0,.714],[.056,.705],[.140,.715]];
export function tank(m,level=2){
  const fine=level>1?2:1;
  middle(m,thin(bulk,level),white,paint,[0,.86,.06],{across:fine,along:fine,crease:1.2});
  pair(m,thin(pad,level),matte,plastic,[.05,.80,.08],{across:1,along:fine,crease:.9});
  if(!level)return;
  sheet(m,strip,hip,level,white,paint,{fold:.018,step:.07});
  const round=level>1?20:10;
  dial(m,[0,1.0175,.148],[0,1,.07],[[.053,-.008],[.052,.0045],[.046,.0055],[.040,.004],[0,.0045]],round,0x17181a,metal)
}
