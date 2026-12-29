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

// Rows from the point between the cowls up to the round top. The last two
// columns spread into the ears that rest on the cowl.
const pane=[
  [[0,.868,.786],[.014,.873,.781],[.028,.882,.772],[.041,.892,.762],[.050,.899,.753],[.053,.898,.747],[.055,.897,.742]],
  [[0,.908,.768],[.028,.911,.762],[.054,.920,.744],[.075,.931,.720],[.090,.940,.699],[.094,.943,.692],[.097,.945,.687]],
  [[0,.955,.738],[.032,.956,.731],[.061,.960,.712],[.082,.966,.688],[.095,.973,.664],[.098,.976,.656],[.100,.979,.648]],
  [[0,1.010,.699],[.036,1.010,.690],[.067,1.010,.668],[.089,1.011,.638],[.102,1.014,.606],[.105,1.017,.594],[.107,1.020,.582]],
  [[0,1.058,.661],[.040,1.057,.650],[.074,1.053,.624],[.097,1.050,.588],[.112,1.051,.546],[.135,1.049,.525],[.157,1.044,.505]],
  [[0,1.104,.622],[.043,1.101,.609],[.079,1.093,.579],[.104,1.082,.536],[.122,1.074,.486],[.155,1.066,.450],[.196,1.048,.424]],
  [[0,1.150,.582],[.043,1.146,.567],[.079,1.134,.534],[.105,1.118,.490],[.126,1.100,.438],[.164,1.076,.398],[.211,1.030,.366]],
  [[0,1.186,.545],[.040,1.181,.530],[.073,1.167,.500],[.098,1.147,.468],[.119,1.123,.432],[.140,1.099,.405],[.168,1.070,.384]],
  [[0,1.205,.512],[.034,1.200,.503],[.062,1.185,.485],[.088,1.163,.464],[.110,1.138,.444],[.124,1.118,.430],[.135,1.099,.414]]];
export function screen(m,level=2){
  const rows=whole(level?pane:pane.filter((_,i)=>i%2===0)),a=level>1?2:1,n=(rows[0].length-1)*a+1,long=(rows.length-1)*a;
  skin(m,rows,0xdde4e8,clear,[0,.95,.35],{across:a,along:a,crease:1,uv:(p,i)=>[(i%n)/(n-1),Math.floor(i/n)/long]})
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
    if(level>1)dial(m,cap,up,[[.026,0],[.026,.010],[.022,.014],[.017,.014]],n,0xb9bcbf,steel);
    if(level>1)dial(m,cap,up,[[.017,.013],[.016,.0145],[0,.0145]],level>1?12:6,s>0?0xb8a92c:0xa52a1c,shellPaint);
    // Clip-ons below the yoke.
    if(level>1)rod(m,[x,.905,fork(.905)],[x,.935,fork(.935)],.034,0x1a1b1d,metal,n);
    const [a,b]=racer.grips.map(([p,q,r])=>[s*p,q,r]);
    rod(m,[s*.108,.932,.452],a,.0135,0x1a1b1d,metal,level>1?10:n);
    rod(m,a,b,racer.gripRadius??.017,0x17181a,rubber,level>1?14:n);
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

// A flat six-sided shield, its long axis across the machine.
const rim=[[.2735,1.101],[.297,1.142],[.352,1.156],[.408,1.140],[.4235,1.103],[.399,1.062],[.352,1.052],[.297,1.066]];
export function mirrors(m,level=2){
  both(s=>{
    const corners=level?rim:rim.filter((_,i)=>i%2===0||i===5),n=corners.length,fine=[1,1,2,4][level];
    const line=corners.flatMap((p,i)=>Array.from({length:fine},(_,k)=>{const q=curve(corners[(i+n-1)%n],p,corners[(i+1)%n],corners[(i+2)%n],k/fine);return k?q.map((v,j)=>v*.65+.35*(p[j]+(corners[(i+1)%n][j]-p[j])*k/fine)):p}));
    // The head leans back a little and its outer end is nearer the rider.
    const at=(k,z,dy=0)=>line.map(([x,y])=>{const X=.350+(x-.350)*k,Y=1.104+dy+(y-1.104)*k;return [s*X,Y,z-(X-.350)*.26-(Y-1.104)*.20]});
    loft(m,[at(1,.480),...(level>1?[at(1.015,.494)]:[]),at(.93,.520),...(level>1?[at(.74,.536)]:[]),at(.42,.546)],0x1f2023,plastic,{crease:.55});
    shell(m,at(.89,.4794),[line.map((_,i)=>i)],0xb9c6cf,mirror,{about:[s*.35,1.1,.70],uv:([x,y])=>[(x*s-.283)/.133,(y-1.0575)/.093]});
    // Clear turn signal in the back of the head, laid on its curve.
    const back=[[.93,.520],[.74,.536],[.42,.546],[0,.549]],on=(x,y)=>{
      let k=0;
      line.forEach(([a,b],i)=>{const [c,d]=line[(i+1)%line.length],u=a-.35,v=b-1.104,p=d-b,q=a-c,l=u*p+v*q;k=Math.max(k,((x-.35)*p+(y-1.104)*q)/l)});
      const i=back.findIndex(r=>r[0]<=k),[p,z]=back[Math.max(0,i-1)],[q,w]=back[Math.max(1,i)];
      return [s*x,y,z+(w-z)*Math.min(1,(p-k)/(p-q))+.0045-(x-.35)*.26-(y-1.104)*.20]
    };
    if(level)skin(m,[[.302,1.104,1.084],[.328,1.112,1.071],[.354,1.118,1.066],[.380,1.122,1.069],[.404,1.122,1.090]].map(([x,a,b])=>[0,.5,1].map(t=>on(x,a+(b-a)*t))),0x8f9499,amber,[s*.35,1.1,.4]);
    // Slim arm from a foot on the cowl.
    const arm=[[.132,.996,.622],[.180,1.030,.597],[.235,1.066,.572],[.292,1.098,.528]].map(([x,y,z])=>[s*x,y,z]);
    sweep(m,arm,t=>.0185-.0085*Math.min(1,t*1.4),0x1a1b1d,plastic,level>1?5:2,level>1?7:4);
    if(level>1)dial(m,[s*.131,.992,.620],[s*.42,.52,.74],[[.030,-.012],[.028,.004],[.018,.012],[0,.012]],10,0x1a1b1d,plastic)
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
