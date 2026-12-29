// Clear screen, bars, mirrors and dash of the white sport motorcycle, for the
// view from outside and from its seat. Level 0 is the cheapest, 2 is for a
// machine close by and 3 for the parts right under the rider's eyes.
import {shell,whole,loft,block,both,rod,sweep,curve,plastic,metal,rubber,steel,shellPaint,mirror,clear,visor,amber} from './motorcycle-shape.js';
import {racer} from './motorcycle-racer-numbers.js';
import {skin,middle,slab,dial,coal} from './motorcycle-racer-fairing.js';

const {rake,wheel}={rake:racer.size.rake,wheel:racer.wheels.front},tall=Math.cos(rake),slant=Math.sin(rake);
// The steering line at a height, and the fork legs just ahead of it.
export const stem=y=>wheel.z+racer.trail-Math.tan(rake)*y,fork=y=>stem(y)+.032;
const up=[0,tall,-slant];

// Rows from the point between the cowls up to the round top. The last three
// columns fold out into the ears that hang over the cowl.
const pane=[
  [[0,.868,.786],[.014,.873,.781],[.028,.882,.772],[.041,.892,.762],[.050,.899,.753],[.053,.898,.747],[.055,.897,.742],[.056,.895,.741]],
  [[0,.908,.768],[.028,.911,.762],[.054,.920,.744],[.075,.931,.720],[.090,.940,.699],[.094,.943,.692],[.097,.945,.687],[.098,.943,.686]],
  [[0,.955,.738],[.032,.956,.731],[.061,.960,.712],[.082,.966,.688],[.095,.973,.664],[.098,.976,.656],[.100,.979,.648],[.101,.977,.647]],
  [[0,1.010,.699],[.036,1.010,.690],[.067,1.010,.668],[.089,1.011,.638],[.102,1.014,.606],[.105,1.017,.594],[.107,1.020,.582],[.108,1.018,.581]],
  [[0,1.058,.661],[.041,1.057,.650],[.076,1.054,.624],[.099,1.052,.588],[.112,1.053,.546],[.135,1.052,.525],[.157,1.047,.505],[.160,1.041,.503]],
  [[0,1.104,.622],[.044,1.101,.609],[.081,1.094,.579],[.105,1.084,.536],[.120,1.078,.486],[.152,1.073,.454],[.184,1.063,.434],[.187,1.040,.430]],
  [[0,1.150,.582],[.044,1.147,.567],[.081,1.136,.534],[.105,1.119,.492],[.122,1.099,.442],[.160,1.090,.414],[.196,1.078,.394],[.197,1.029,.393]],
  [[0,1.186,.545],[.042,1.182,.531],[.076,1.169,.503],[.100,1.148,.471],[.117,1.118,.440],[.153,1.092,.412],[.194,1.073,.377],[.206,1.036,.366]],
  [[0,1.205,.512],[.041,1.200,.504],[.073,1.185,.488],[.096,1.161,.468],[.110,1.136,.445],[.145,1.099,.404],[.180,1.078,.369],[.208,1.046,.342]]];
export function screen(m,level=2){
  // The bend beside the bubble keeps its edge, the bubble itself is round.
  const fine=level>1,rows=whole(fine?pane:(level?[0,2,4,6,8]:[0,4,8]).map(i=>(level?[0,2,3,4,6,7]:[0,2,4,7]).map(j=>pane[i][j]))),half=rows[0].length-1;
  const across=Array.from({length:half},(_,i)=>{const k=i<half/2?half/2-1-i:i-half/2;return fine&&k<(level>2?5:4)?2:1}),along=level>2?2:fine?[1,1,1,1,1,1,2,1]:1;
  const n=across.reduce((a,b)=>a+b)+1,long=(along.length?along.reduce((a,b)=>a+b):(rows.length-1)*along);
  skin(m,rows,0xdde4e8,clear,[0,.95,.35],{across,along,crease:.8,uv:(p,i)=>[(i%n)/(n-1),Math.floor(i/n)/long]})
}

// The upper yoke, a flat plate square to the steering line: [x,z] all round.
const yoke=[[.135,.443],[.137,.466],[.091,.471],[.059,.483],[.034,.517],[.010,.485],[-.022,.485],[-.043,.463],[-.077,.465],[-.128,.468],[-.135,.443],[-.126,.393],[-.05,.385],[0,.380],[.05,.385],[.126,.393]];
const plate=(x,z,h)=>[x,.955+.437*(z-.42)+h*tall,z-h*slant];
// `levers` collects [first vertex, last, side] of each lever, for the seat view.
export function handlebars(m,level=2,levers){
  const n=[4,6,12,24][level],cut=v=>level>1?v:0;
  if(level>1)slab(m,yoke,-.014,.014,0x1d1e21,metal,{bevel:.004,crease:.45,place:([h,z,x])=>plate(x,z,h)});
  else block(m,plate(0,.430,0),[.262,.026,.080],-.41,0x1d1e21,metal);
  if(level>1){
    dial(m,plate(0,.415,.014),up,[[.021,0],[.021,.010],[.017,.013],[.010,.013],[.009,.008],[0,.008]],6,0xc6c8ca,steel);
    // The key barrel turns with the bars.
    dial(m,plate(.033,.487,.006),up,[[.022,0],[.022,.020],[.018,.024],[0,.024]],n,0x131416,plastic)
  }
  both(s=>{
    const x=s*.1,cap=plate(x,.440,.010);
    if(level>1){
      dial(m,cap,up,[[.028,0],[.028,.009],[.024,.013],[.0165,.013]],level>2?n:10,0xa9acaf,steel);
      dial(m,cap,up,[[.0165,.012],[.0155,.0135],[.0065,.0135]],10,s>0?0x9c9130:0x93281c,shellPaint);
      dial(m,cap,up,[[.0068,.0135],[.0060,.017],[0,.017]],6,0x1a1b1d,metal)
    }
    // Clip-ons below the yoke.
    if(level>1)rod(m,[x,.905,fork(.905)],[x,.935,fork(.935)],.034,0x1a1b1d,metal,n);
    const [a,b]=racer.grips.map(([p,q,r])=>[s*p,q,r]);
    rod(m,[s*.108,.932,.452],a,.0135,0x1a1b1d,metal,level>1?10:n);
    rod(m,a,b,racer.gripRadius??.017,0x17181a,rubber,level>1?12:n);
    if(level>1){
      const axis=[s*.841,-.287,-.460];
      dial(m,b,axis,[[.0165,0],[.0185,.003],[.0185,.012],[.0165,.014],[.0185,.016],[.0185,.028],[.014,.031],[0,.031]].filter((_,i)=>level>2||[1,5,6,7].includes(i)),level>2?n:10,0x202124,metal);
    }else rod(m,b,[s*.345,.865,.333],.018,0x202124,metal,n);
    block(m,[s*.180,.934,.429],[.070,.052,.054],-.3,0x1b1c1e,plastic,cut(.009));
    if(!level)return;
    if(level>1)rod(m,...(s>0?[[.216,.911,.408],[.236,.904,.397]]:[[-.202,.914,.4175],[-.217,.909,.4095]]),s>0?.031:.024,0x1f2023,plastic,level>2?24:12);
    // Lever, its perch, and the ball at its end.
    block(m,[s*.150,.944,.462],[.050,.026,.036],-.3,0x1a1b1d,metal,cut(.005));
    const from=m.tile.length;
    sweep(m,racer.lever.map(([p,q,r])=>[s*p,q,r]),t=>.0082-.0016*t,0x17181a,metal,[2,3,6,8][level],[4,4,6,10][level]);
    if(level>1)m.oval(s*.353,.8495,.4377,.0105,.0105,.0105,0x17181a,level>2?14:6,level>2?9:4,metal);
    levers?.push([from,m.tile.length,s])
  });
  if(!level)return;
  // Smoked cup of the front brake, right of the display.
  rod(m,[-.1,.996,.476],[-.1,1.046,.470],.026,0x2f2b24,shellPaint,n);
  dial(m,[-.1,1.044,.470],[0,1,-.1],[[.0285,0],[.0285,.019],[.025,.022],[0,.022]],n,0x141516,plastic);
  if(level>1){
    rod(m,[-.1,.968,.468],[-.1,.998,.475],.008,0x17181a,metal,6);
    if(level<3)return;
    const hose=(path,r)=>sweep(m,path,r,0x141516,rubber,16,7);
    hose([[.150,.944,.470],[.110,.930,.520],[.060,.900,.520],[.050,.830,.500]],.0045);
    hose([[-.102,.994,.480],[-.125,.950,.500],[-.090,.900,.520],[-.070,.830,.500]],.0045)
  }
}

// A slim shield with six corners, pointed at both ends, seen from behind. Its
// back rises to a ridge that runs from the arm to the outer point.
const rim=[[.2735,1.099],[.300,1.147],[.388,1.151],[.4240,1.113],[.403,1.064],[.340,1.046],[.283,1.072]],ridge=[[.287,1.094],[.392,1.108]];
export function mirrors(m,level=2){
  const cut=level>1?.13:0,corners=level?rim:rim.filter((_,i)=>i!==6),n=corners.length;
  const line=cut?corners.flatMap((p,i)=>[(i+n-1)%n,(i+1)%n].map(j=>p.map((v,k)=>k||i!==3?v+(corners[j][k]-v)*cut:v))):corners;
  both(s=>{
    // The glass looks up a little and its outer end is nearer the rider.
    const at=([x,y],k,d,out=0)=>{
      const t=Math.min(1,Math.max(0,(x-.287)/.105)),X=x+(ridge[0][0]+t*.105-x)*k,Y=y+(ridge[0][1]+t*.014-y)*k;
      return [s*X,Y-out,.502+d*(1.12-.34*t)+out-(X-.35)*.26+(Y-1.104)*.12]
    };
    const steps=level>1?[[0,0],[-.012,.012],[.12,.024],[.60,.043],[.97,.050]]:level?[[0,0],[.10,.022],[.92,.050]]:[[0,0],[.75,.045]];
    loft(m,steps.map(([k,d])=>line.map(p=>at(p,k,d))),0x1f2023,plastic,{crease:.5});
    const glass=line.map(([x,y])=>[.350+(x-.350)*.89,1.100+(y-1.100)*.88]),[l,r,o,u]=[0,0,1,1].map((k,i)=>Math[i%2?'max':'min'](...glass.map(p=>p[k])));
    shell(m,glass.map(p=>at(p,0,-.0006)),[glass.map((_,i)=>i)],0xb9c6cf,mirror,{about:[s*.35,1.1,.72],uv:(_,i)=>[s>0?(r-glass[i][0])/(r-l):(glass[i][0]-l)/(r-l),(glass[i][1]-o)/(u-o)]});
    // Slim turn signal along the lower edge of the back.
    if(level){
      const low=level>1?[line[13],line[12],line[11],line[10],line[9]]:[rim[6],rim[5],rim[4]];
      const rise=level>1?[[.16,.0255],[.60,.043],[.84,.0475]]:[[.16,.026],[.80,.045]];
      skin(m,low.map((p,i)=>rise.map(([k,d],j)=>{const q=i===low.length-1?.80:i?1:.75;return at(p,j?rise[0][0]+(k-rise[0][0])*q:k,j?rise[0][1]+(d-rise[0][1])*q:d,.0028)})),0xc3c8cb,amber,[s*.34,1.12,.44])
    }
    // A flat blade on a long foot, twisted out of the cowl.
    const e=[-.41,.22,-.885],q=[.55,-.71,-.43],six=[[1,0],[.5,1],[-.5,1],[-1,0],[-.5,-1],[.5,-1]].filter((_,i)=>level>1||i%3!==1);
    loft(m,[[.124,.976,.622,.040,.009],[.150,1.004,.618,.030,.0095],[.200,1.041,.605,.017,.0085],[.248,1.070,.585,.0115,.008],[.292,1.096,.553,.010,.0075]].filter((_,i)=>level>1||i%2===0).map(([x,y,z,h,w])=>six.map(([a,b])=>[s*(x+e[0]*h*a+q[0]*w*b),y+e[1]*h*a+q[1]*w*b,z+e[2]*h*a+q[2]*w*b])),0x1a1b1d,plastic,{crease:.6})
  })
}

// The display faces the rider: its centre, its upward direction, half its size.
export const display={at:[0,.965,.590],up:[0,.731,.682],w:.0725,h:.039};
export function clocks(m,level=2){
  const {at:[,y,z],up:[,c,k],w,h}=display,on=(x,v,d=0)=>[x,y+c*v+k*d,z+k*v-c*d];
  const case_=[[-.096,-.030],[-.072,-.057],[.072,-.057],[.096,-.030],[.096,.036],[.078,.057],[-.078,.057],[-.096,.036]];
  loft(m,[-.026,-.004,0].map((d,i)=>case_.map(([a,b])=>on(a*(i>1?.96:1),b*(i>1?.95:1),d))),0x141517,plastic,{crease:.5});
  if(!level)return;
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  shell(m,corners.map(([a,b])=>on(a*w,b*h-.004,.0006)),[[0,1,2,3]],0x6f8794,visor,{about:on(0,0,-.1),uv:(p,i)=>[.5-corners[i][0]/2,.5+corners[i][1]/2]});
  // Its hood, dark in the foot of the screen.
  const hood=[[[0,1.032,.632],[.060,1.028,.630],[.092,1.004,.616]],[[0,1.034,.652],[.058,1.028,.648],[.090,1.000,.632]],[[0,.980,.700],[.055,.972,.692],[.086,.940,.672]],[[0,.876,.721],[.030,.876,.720],[.052,.880,.712]]];
  for(const z of level>1?[.60,1]:[.60])middle(m,hood,coal,plastic,[0,.92,z],{crease:.9})
}
