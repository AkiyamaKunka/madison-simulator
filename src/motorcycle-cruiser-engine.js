// The big twin of the chrome cruiser with everything round it: covers, pipes,
// frame and floorboards. Two cylinders lean 22.5 degrees to the front and back.
import {rod,plastic,rubber,shellPaint,fins,metal} from './motorcycle-shape.js';
import {turned,bolt,loftRings,rounder,solid,pillow,block,shell,sweep,both,unit,TAU,
  chrome,polished,brushed,frame} from './motorcycle-cruiser-kit.js';

const satin=0xc6cacb;
// Place in the frame of one cylinder: across the bike, away from the other
// cylinder and up along its own axis from the crank.
const crank=[.26,.074],c=Math.cos(Math.PI/8),s_=Math.sin(Math.PI/8);
const at=(k,x,u,d)=>[x,crank[0]-u*s_+d*c,crank[1]+k*(u*c+d*s_)];
const eight=(x0,x1,u0,u1,i,q)=>{const x=(x0+x1)/2,u=(u0+u1)/2,w=(x1-x0)/2-i,h=(u1-u0)/2-i;return [[w-q,h],[w,h-q],[w,q-h],[w-q,-h],[q-w,-h],[-w,q-h],[-w,h-q],[q-w,h]].map(([a,b])=>[x+a,u+b])};
// How far the fins reach away from the other cylinder and toward it.
const reach=[[.150,.050,-.056],[.172,.062,-.061],[.190,.086,-.063],[.212,.097,-.064],[.369,.109,-.076]];
const fin=d=>{const i=Math.max(1,reach.findIndex(r=>r[0]>=d)),[a,b]=[reach[i-1],reach[i]],t=(d-a[0])/(b[0]-a[0]);return [a[2]+(b[2]-a[2])*t,a[1]+(b[1]-a[1])*t]};
function cylinder(m,k,level){
  const many=[0,5,14][level],ring=(d,inset)=>{const [a,b]=fin(d);return eight(-.082,.082,a,b,inset,.022).map(([x,u])=>at(k,x,u,d))};
  // A black core with thin bright-edged fins.
  loftRings(m,level?[ring(.150,.012),ring(.190,.020),ring(.369,.018)]:[ring(.150,.006),ring(.205,0),ring(.369,0)],level?0x0e0e10:0x4a4c4e,plastic,.5);
  for(let i=0;i<many;i++){
    const d=.176+i*(.183/(many-1)),t=level>1?.0021:.0032,n=8,a=ring(d-t,0),b=ring(d+t,0),faces=Array.from({length:n},(_,j)=>[j,(j+1)%n,n+(j+1)%n,n+j]);
    shell(m,[...a,...b],faces,satin,chrome,{crease:1,about:at(k,0,.01,d)});
    // The upper face reaches in to the core. Nobody sees the lower one.
    if(level>1)shell(m,[...b,...ring(d+t,.020)],faces,0x1e1f21,plastic,{about:at(k,0,.01,d-.3)})
  }
  // Chrome head cover: a rounded lid with a boxy end. Rows: place along it,
  // half width, height of the lid.
  const lid=[[-.104,.080,.388],[-.096,.088,.401],[-.050,.088,.420],[.034,.088,.424],[.041,.094,.428],[.098,.094,.417],[.108,.088,.408]].filter((_,i)=>level>1||[0,2,4,6].includes(i));
  loftRings(m,lid.map(([u,w,d])=>[[-w,.366],[-w,d-.020],[-w+.009,d-.006],[-w+.026,d],[w-.026,d],[w-.009,d-.006],[w,d-.020],[w,.366]].filter((_,i)=>level>1||i%5!==2&&i!==5).map(([x,q])=>at(k,x,u-(q-.366)*.10,q))),polished,chrome,.9);
  if(level<2)return;
  for(const s of [1,-1])turned(m,at(k,s*.086,.080,.392),[s,0,0],[[.0125,0],[.0120,.0095],[0,.0105]],7,brushed,chrome);
  // Plug lead over the cover on the left.
  sweep(m,[at(k,.074,.014,.394),at(k,.100,.012,.408),at(k,.106,-.032,.408),at(k,.092,-.080,.378)],.0052,0x121314,rubber,5,3)
}
// Outline of the chrome cover of the primary drive on the left.
const primary=[[.170,.262],[.166,.302],[.140,.337],[.084,.3565],[.030,.366],[-.040,.383],[-.100,.400],[-.140,.428],[-.178,.459],[-.212,.4705],[-.270,.460],[-.326,.449],[-.350,.420],[-.358,.360],[-.361,.270],[-.342,.212],[-.300,.182],[-.240,.176],[-.100,.177],[.060,.177],[.118,.184],[.152,.210]];
const soft=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
function covers(m,level){
  const n=[6,10,18][level];
  pillow(m,rounder(m,primary),.120,[[.002,.172],[.008,.190],[.020,.202],[.037,.2085],[.058,.2115]],polished,chrome,.16);
  // The bulge round the clutch, and a low one over the front pulley.
  turned(m,[.200,.314,-.250],[1,0,0],[[.1380,-.004],[.1270,.011],[.1130,.029],[.1030,.0385],[.0930,.0440]],n,polished,chrome);
  if(level>1)loftRings(m,[[1.04,-.003],[.90,.0045],[.62,.0070]].map(([k,h])=>Array.from({length:14},(_,i)=>{const a=i*TAU/14,y=Math.sin(a)*.036*k;return [.2205+h-.16*y,.268+y,.078+Math.cos(a)*.052*k+y*.3]})),polished,chrome,1.2,1);
  // Black clutch cover in a chrome ring.
  turned(m,[.225,.314,-.250],[1,0,0],[[.0935,.0180],[.0900,.0490],[.0860,.0530],[.0800,.0530],[.0795,.0500]],n,polished,chrome);
  turned(m,[.225,.314,-.250],[1,0,0],[[.0798,.048],[.0770,.0560],[.0730,.0575],[0,.0585]],n,0x0e0f11,shellPaint);
  if(level>1){
    for(let i=0;i<5;i++){const a=i*TAU/5+Math.PI/2;bolt(m,[.2832,.314+.067*Math.sin(a),-.250+.067*Math.cos(a)],[1,0,0],.0045,6,0xe3e6e8,chrome)}
    for(const [z,y] of [[.128,.352],[.018,.379],[-.120,.417],[-.200,.475],[-.322,.458]])turned(m,[.160,y,z],[1,0,0],[[.0095,0],[.0085,.022],[0,.023]],6,polished,chrome)
  }
  // Crankcase, gearbox and what fills the middle.
  block(m,[0,.305,.075],[.225,.215,.215],0,0x18191b,metal);
  block(m,[-.005,.330,-.150],[.250,.200,.300],0,0x161719,metal);
  block(m,[0,.520,.074],[.120,.250,.105],0,0x0e0f10,plastic);
  if(level)block(m,[.020,.250,.215],[.170,.150,.110],.15,0x131416,plastic);
  // Coils between the cylinders on the left.
  block(m,[.100,.588,.078],[.034,.066,.098],0,0x202124,plastic);
  if(level>1){
    shell(m,Array.from({length:20},(_,i)=>[.1176,.563+.0105*(i>>2)+(i%4>1?.0045:0),.078+(i%4===0||i%4===3?-.044:.044)]),Array.from({length:5},(_,i)=>[0,1,2,3].map(j=>4*i+j)),0x3a3c40,plastic,{about:[0,.588,.078]});
    turned(m,[.060,.368,.238],[1,0,0],[[.042,0],[.041,.046],[.034,.051],[0,.052]],12,0x141517,plastic);
    block(m,[.1145,.3745,.082],[.003,.0125,.052],0,0xd5d9db,chrome)
  }
  // Right side: chrome cover with the round one on it, lifter blocks, pushrods.
  solid(m,[[.004,.252],[-.002,.325],[.012,.366],[.028,.383],[.076,.404],[.126,.391],[.153,.364],[.148,.308],[.124,.252]],-.108,-.148,polished,chrome,{bevel:.009});
  turned(m,[-.146,.332,.0815],[-1,0,-.02],[[.0680,0],[.0655,.014],[.0600,.020],[.0590,.034],[.0540,.0415],[.0450,.0435],[0,.0445]],n,polished,chrome);
  if(level>1){
    // A plain black wedge where the maker's badge sits, two screws.
    solid(m,[[.061,.362],[.109,.359],[.146,.356],[.147,.343],[.125,.325],[.114,.296],[.085,.292],[.062,.306],[.054,.334]],-.1895,-.1925,0x101113,shellPaint,{bevel:.0014});
    for(let i=0;i<6;i++){const a=i*TAU/6+.3;bolt(m,[-.1492,.332+.0745*Math.sin(a),.0790+.0735*Math.cos(a)],[-1,0,0],.0062,6,0x8d9194,chrome)}
    // Low chrome box between the two mufflers.
    solid(m,[[-.275,.272],[-.262,.306],[-.246,.314],[-.155,.315],[-.142,.300],[-.136,.275],[-.150,.258],[-.262,.258]],-.120,-.168,polished,chrome,{bevel:.012})
  }
  for(const k of [1,-1]){
    if(level)block(m,[-.134,k>0?.409:.410,k>0?.127:.041],[.050,.026,.060],k>0?-.28:.30,polished,chrome,.005);
    rod(m,k>0?[-.146,.408,.141]:[-.146,.408,.024],k>0?[-.118,.600,.222]:[-.118,.565,-.056],.0110,polished,chrome,[3,5,7][level],.0110,false)
  }
  // Air cleaner: a black body, the chrome shield on it and a round insert. Its
  // front stands out farther than its back, so it shows its face to the rear.
  const from=m.tile.length;
  pillow(m,rounder(m,[[-.072,.547],[-.058,.584],[-.030,.622],[.024,.644],[.085,.656],[.169,.653],[.247,.634],[.228,.564],[.181,.488],[.150,.462],[.097,.448],[.048,.449],[.014,.466],[-.022,.501],[-.058,.524]]),-.100,[[0,-.211],[.008,-.218]],0x1a1b1d,plastic);
  const shield=[[-.0595,.549],[-.045,.576],[-.018,.609],[.026,.630],[.085,.6415],[.148,.6385],[.214,.628],[.206,.592],[.198,.561],[.178,.524],[.156,.494],[.115,.4865],[.075,.4870],[.033,.4970],[-.008,.5130],[-.043,.5310]];
  pillow(m,rounder(m,shield),-.205,[[.001,-.238],[.005,-.2465],[.012,-.2510],[.021,-.2530]],polished,chrome,.10);
  const badge=[-.2545,.5615,.0855],to=[-1,.10,0];
  turned(m,badge,to,[[.0600,-.008],[.0590,.0035],[.0550,.0055],[.0515,.0035]],n,polished,chrome);
  turned(m,badge,to,[[.0520,.0030],[.0495,.0045],[0,.0052]],n,0x141517,shellPaint);
  if(level>1){
    turned(m,badge,to,[[.0085,.004],[.0080,.0072],[0,.0076]],8,satin,chrome);
    // The mesh of the intake looks forward.
    shell(m,[[-.146,.619,.2495],[-.206,.619,.2495],[-.206,.512,.2070],[-.146,.512,.2070]],[[0,1,2,3]],0x3a3c3f,fins,{about:[-.17,.56,0]})
  }
  splay(m,from,.25,.085,.033)
}
// Everything drawn since `from` moves out by `out` and by `k` for each metre
// forward of z0. Normals follow.
function splay(m,from,k,z0,out){
  for(let i=3*from;i<m.pos.length;i+=3){
    m.pos[i]+=out-k*(m.pos[i+2]-z0);
    const [x,y,z]=unit([m.ns[i],m.ns[i+1],m.ns[i+2]+k*m.ns[i]]);m.ns[i]=x;m.ns[i+1]=y;m.ns[i+2]=z
  }
}
// ---- Two pipes and two long mufflers, one above the other on the right
export function exhaust(m,level){
  const n=[4,6,10][level],k=[5,9,15][level];
  sweep(m,[[-.110,.528,-.140],[-.168,.524,-.160],[-.200,.500,-.143],[-.212,.462,-.107],[-.221,.425,-.066],[-.225,.390,-.047],[-.229,.358,-.066],[-.232,.3435,-.105],[-.235,.341,-.160],[-.235,.341,-.375]],t=>.0235+.0015*soft(.3,.6,t),polished,chrome,k,n);
  sweep(m,[[-.110,.540,.290],[-.160,.528,.307],[-.184,.498,.299],[-.194,.445,.272],[-.206,.375,.236],[-.218,.312,.201],[-.225,.262,.156],[-.228,.236,.103],[-.231,.229,.030],[-.235,.229,-.240]],.0255,polished,chrome,k,n);
  const can=(y,z0,z1,r,thin)=>{
    const long=z0-z1,l=[...(level?[[thin+.0010,-.002],[thin+.0030,.002],[thin+.0030,.013]]:[]),[thin+.0015,.016],[thin+.0045,.040],[r-.0035,.098],[r,.114],[r,long-.012],[r-.0025,long-.002],[r-.0110,long-.001],[r-.018,long-.016]];
    turned(m,[-.235,y[0],z0],unit([0,y[1]-y[0],-1]),l,level>1?16:level?9:6,polished,chrome);
    turned(m,[-.235,y[1],z1],[0,0,-1],[[level>1?.0195:r-.012,-.015],[0,level>1?-.050:-.002]],level>1?14:level?9:6,0x0a0a0b,plastic)
  };
  can([.341,.345],-.366,-.946,.0445,.0245);can([.2285,.2225],-.228,-.804,.0405,.0250);
  if(!level)return;
  // Long dark slots in the shields, and the hanger that joins both cans.
  const slot=(y,z0,z1,r,x=-.235)=>{const h=.0052,rows=[-h/r,0,h/r].map(a=>[x-(r+.0008)*Math.cos(a),y+(r+.0008)*Math.sin(a)]);
    shell(m,[z0,z0-.006,z1+.006,z1].flatMap((z,i)=>rows.map(([a,b],j)=>[a,(i===0||i===3)&&j!==1?y+(b-y)*.45:b,z])),[0,1,2].flatMap(i=>[0,1].map(j=>[i*3+j,i*3+j+1,i*3+j+4,i*3+j+3])),0x0c0d0e,plastic,{about:[0,y,(z0+z1)/2]})};
  if(level>1){slot(.341,-.130,-.272,.0252);slot(.229,.004,-.136,.0257,-.2335);block(m,[-.232,.2845,-.572],[.012,.018,.062],0,brushed,chrome)}
  block(m,[-.190,.290,-.600],[.034,.050,.180],0,0x18191b,plastic)
}
// ---- Frame, swingarm, coolers and what is bolted to them
const stemAt=y=>.930-.57735*y;
export function chassis(m,level){
  const n=[3,5,8][level],tube=(a,b,r,color=frame,id=shellPaint)=>rod(m,a,b,r,color,id,n,r,false);
  both(s=>{
    tube([s*.062,.700,.387],[s*.104,.180,.294],.0175);
    solid(m,[[.330,.205],[.314,.151],[.225,.131],[-.318,.129],[-.396,.172],[-.451,.262],[-.462,.497],[-.428,.497],[-.418,.272],[-.370,.200],[-.310,.162],[.225,.162],[.262,.180],[.285,.215]],s*.108,s*.135,0x1f1f21,shellPaint);
    if(level)tube([s*.150,.590,-.190],[s*.150,.505,-.430],.0150);
    const x=s>0?.180:-.148;
    tube([x,.505,-.480],[x,.345,-.805],.0170);tube([x,.273,-.545],[x,.292,-.805],.0145);
    turned(m,[x-s*.014,.318,-.826],[s,0,0],[[.043,0],[.0425,.0250],[.0390,.0270],[.0210,.0270]],level>1?14:n+2,0x202123,shellPaint);
    if(level>1)turned(m,[x-s*.014,.318,-.826],[s,0,0],[[.0215,.0265],[.0195,.0320],[.0105,.0320],[.0100,.024,.2],[0,.024,.2]],level>1?8:6,brushed,chrome)
  });
  // Pivot and black covers behind the engine.
  block(m,[0,.390,-.440],[.250,.360,.115],.06,0x131315,plastic);
  block(m,[0,.545,-.300],[.262,.150,.230],-.30,0x121214,plastic);
  block(m,[0,.642,-.050],[.120,.085,.460],-.25,0x141416,plastic);
  solid(m,[[-.186,.606],[-.248,.592],[-.421,.491],[-.404,.448],[-.313,.462],[-.199,.490],[-.182,.546]],.120,.149,0x0f1012,shellPaint,{bevel:.007});
  solid(m,[[-.373,.545],[-.255,.590],[-.204,.616],[-.186,.532],[-.195,.465],[-.233,.425],[-.386,.421],[-.417,.496]],-.120,-.149,0x0f1012,shellPaint,{bevel:.007});
  if(level>1){for(const [z,y] of [[-.388,.513],[-.396,.463]])bolt(m,[-.1495,y,z],[-1,0,0],.0062,6,0xb9bdc0,chrome);bolt(m,[.1495,.470,-.385],[1,0,0],.0062,6,0xb9bdc0,chrome);
    both(s=>turned(m,[s*.135,.601,-.176],[s,0,0],[[.013,0],[.012,.024],[0,.026]],8,0xc9cdcf,chrome))}
  // Oil cooler between the front tubes, louvres in a black frame, then the regulator.
  block(m,[0,.360,.333],[.166,.330,.036],-.175,0x1a1b1d,plastic);
  if(level){block(m,[0,.378,.3545],[.098,.215,.004],-.175,0x4c4f52,fins);
    block(m,[0,.172,.306],[.190,.066,.050],-.10,0x19191b,plastic,.012);
    // Black clutter behind the lamp, and the horn.
    block(m,[0,.640,.330],[.115,.170,.060],-.15,0x101012,plastic);
    if(level>1)turned(m,[0,.640,.395],[0,-.1,1],[[.036,-.020],[.037,.004],[.031,.010],[.020,.0105],[0,.0175]],14,0x151517,plastic)}
  if(level>1){for(let i=0;i<7;i++)block(m,[-.066+.022*i,.172,.336],[.0065,.060,.022],-.10,0x232427,plastic);
    both(s=>sweep(m,[[s*.040,.800,.395],[s*.052,.735,.372],[s*.066,.660,.356],[s*.088,.470,.322]],.0078,0x141416,rubber,4,3))}
  // Steering head and the lower yoke.
  tube([0,.930,stemAt(.930)],[0,.700,stemAt(.700)],.025,0x161618,plastic);
  block(m,[0,.728,.535],[.235,.026,.070],-.53,0x1d1e20,plastic);
  if(level)block(m,[0,.770,.365],[.070,.130,.110],-.2,0x141416,plastic);
  boards(m,level)
}
// Half-moon floorboards with ribbed rubber, the levers over them and the pegs.
function boards(m,level){
  const n=[3,5,7][level],plan=[[.252,.022],[.296,.020],[.334,.040],[.358,.092],[.369,.160],[.370,.226],[.360,.286],[.336,.326],[.300,.342],[.252,.342]].filter((_,i)=>level||![1,3,5,6,8].includes(i));
  const top=z=>.2305+(z-.022)*.1853;
  both(s=>{
    const ring=(k,h)=>plan.map(([x,z])=>{const X=.311+(x-.311)*k,Z=.182+(z-.182)*(1-(1-k)*.4);return [s*X,top(Z)+h,Z]});
    loftRings(m,level>1?[ring(.955,-.016),ring(1,-.011),ring(1,.003),ring(.965,.0060)]:[ring(1,-.012),ring(.98,.005)],polished,chrome,.6);
    if(level>1)loftRings(m,[ring(.90,.0050),ring(.885,.0120)],0x1d1d1f,rubber,.5,1);
    else if(level)shell(m,ring(.90,.0110),[plan.map((_,i)=>i)],0x1d1d1f,rubber,{about:[s*.31,-1,.18]});
    if(level>1)for(let i=0;i<6;i++){const x=.268+.0158*i,z=[.050,.056,.068,.086,.112,.150][i],e=[.325,.324,.318,.308,.292,.262][i];const f=(a,q)=>[s*(x+a),top(q)+.0128,q];shell(m,[f(-.0032,z),f(.0032,z),f(.0032,e),f(-.0032,e)],[[0,1,2,3]],0x38383b,rubber,{about:[s*x,-1,z]})}
    if(!level)return;
    // Black brackets come up from the frame.
    for(const z of level>1?[.255,.090]:[.170])sweep(m,[[s*.118,.150,z],[s*.190,.172,z],[s*.245,.205,z],[s*.300,top(z)-.014,z]],.0115,0x1a1a1c,plastic,level>1?4:2,level>1?4:3)
  });
  if(!level)return;
  const steelRod=(path,r,k=3)=>sweep(m,path,r,polished,chrome,k,level>1?5:3);
  // Gear lever with its toe peg and the rod back to the gearbox.
  steelRod([[.205,.322,.196],[.236,.358,.268],[.262,.392,.342]],.0075);
  rod(m,[.256,.394,.345],[.312,.394,.345],.0115,0x1b1b1d,rubber,n);
  steelRod([[.200,.330,.205],[.200,.375,.207],[.200,.437,.196]],.0095);
  steelRod([[.203,.435,.193],[.200,.430,.040],[.196,.425,-.112]],.0048,2);
  if(level>1)for(const [y,z] of [[.436,.194],[.330,.204],[.4255,-.112]])turned(m,[.190,y,z],[1,0,0],[[.0125,0],[.0115,.023],[0,.025]],6,polished,chrome);
  // Brake pedal: a chrome arm and a broad rubber pad.
  steelRod([[-.226,.262,.225],[-.246,.302,.282],[-.262,.352,.325]],.0100);
  solid(m,[[.310,.349],[.322,.344],[.342,.363],[.361,.390],[.349,.404],[.328,.373]],-.222,-.312,0x1c1c1e,rubber);
  // Passenger pegs, folded out, and the side stand along the rail.
  for(const [s,x,y,z] of [[1,.309,.284,-.410],[-1,.325,.300,-.378]]){rod(m,[s*.120,y-.006,z],[s*(x+.004),y,z],.0085,0x1d1d1f,plastic,n,.0085,false);rod(m,[s*x,y,z],[s*(x+.103),y+.003,z],.0150,0x1c1c1e,rubber,n+1)}
  if(level>1)sweep(m,[[.140,.200,-.070],[.158,.160,-.095],[.150,.140,-.160],[.146,.146,-.290]],.0105,0x18181a,plastic,6,5)
}
export function engine(m,level){for(const k of [1,-1])cylinder(m,k,level);covers(m,level);exhaust(m,level);chassis(m,level)}
