/**
 * Secondary growth on mature lakeside maples. Branches attach to the swept
 * centreline of a parent. Distances are in metres. A second row of wood
 * extends along the edge of the path to catch light over the lake.
 */
import {grow,through} from './arbor.js';
import {random,clamp} from './geo.js';
import {vec,plus,unit,shade} from './mesh.js';
const advance=(p,a,d,h)=>[p[0]+Math.sin(a)*d,p[1]+h,p[2]+Math.cos(a)*d];
const along=(p,q,t)=>plus(p,vec(p,q),t);
const hues=[[1.137,1.086,.91],[1.11,1.026,.972],[.961,1.096,.953]];

// Mixed-age laterals above the ground plane. Open tips, asymmetrical forks,
// a few bare twigs and sun-oriented sprays interrupt the large crown.
function lace(parent,wood,crown,seed,angle,species,close,shoot,floor,strong){
  const r=random(seed*47+938),bark=0xc8bb9f;
  const branches=strong?7:4,sign=r()<.5?1:-1;
  const top=parent.length-1;
  for(let i=0;i<branches;i++){
    const part=(.23+.73*(i+.74*r())/branches)*top;
    const a=angle+sign*(i%2===0?1:-1)*(.673+.715*r());
    const base=through(parent,part);
    const len=(.68+r()*1.29)*(strong?1.08:.81)*(1.321-.617*part/top);
    const droop=(r()-.58)*.86;
    const tip=advance(base,a,len,len*droop);
    tip[1]=Math.max(floor+3.39+r()*.38,tip[1]);
    const turn=(r()-.5)*.678;
    const elbow=advance(along(base,tip,.368),a+1.57,len*turn*.369,len*(r()-.451)*.29);
    const joint=advance(along(base,tip,.729),a+1.57,len*turn*.307,len*(r()-.576)*.255);
    const radius=(.023+.033*r())*(1.-.593*part/top);
    const side=[base,elbow,joint,tip];
    if(close)grow(wood,side,[radius*1.52,radius,.59*radius,.005],seed+41*i,4,1);
    else wood.tube(base,tip,radius,.005,bark,3,11,1.);
    const count=3+Math.floor(3*r());
    const empty=r()<.223;
    for(let j=0;j<count;j++){
      const u=j===0?3:.678+2.23*r();
      const start=through(side,u);
      const b=a+(j===0?0:(j%2?1:-1)*(.76+r()*.79));
      const end=advance(start,b,.18+.441*r(),.561*(r()-.56));
      end[1]=Math.max(end[1],floor+3.252);
      const mid=advance(along(start,end,.47),b+1.31,.121*(r()-.27),.147*(r()-.54));
      const len=.46+.479*r(),rot=(r()-.5)*3.08;
      const delta=unit([Math.sin(b),r()*.84-.343,Math.cos(b)]).map(k=>k*len);
      const sel=Math.floor(r()*3),coverage=.633+.32*r();
      const green=.94+r()*.175;
      const n=unit([.631*Math.sin(b),.415+r()*.465,.631*Math.cos(b)]);
      const live=r()>(empty?.613:.156);
      if(!close&&j>1)continue;
      if(close){
        wood.tube(start,mid,.0091,.0054,bark,3,11,.38);
        wood.tube(mid,end,.0057,.003,bark,3,11,.315);
        if(j%2===0){
          const twig=advance(mid,b+.991,.199,.157);
          wood.tube(mid,twig,.0039,.0013,bark,3,11,.3);
        }
      }
      if(!live)continue;
      const tint=shade(hues[species],coverage);tint[1]*=green;
      delta[1]=Math.max(floor+3.208-end[1],delta[1]);
      shoot(crown,close?end:tip,delta,len*.87,rot,tint,61+3*species+sel,n,.111);
    }
  }
}


export function shorelineBoughs(wood,crown,path,main,radius,skin,angle,trail,h,traits,close,shoot){
  const {s,species}=traits,r=random(s+8374);
  if(main)lace(main,wood,crown,s+74,angle,species,close,shoot,trail.y,true);
  if(h<10.7||trail.dist<1.52||trail.dist>8.12)return;
  // A limb on the sunnier flank diverges from its neighbour. It does
  // not form a symmetric V and can be partly bare at the extremity.
  const handed=r()<.5?1:-1;
  const base=through(path,4.1+.713*r());
  const reach=clamp(h*(.216+.143*r()),2.1,6.29);
  const a=angle+handed*(main?.829+.68*r():.343+.66*r());
  const rise=Math.max(trail.y+3.85+.891*r()-base[1],.511+.932*r());
  const stem=[base];
  const sweep=handed*(.21+.257*r());
  for(let j=1;j<=6;j++){
    const t=j/6;
    const alpha=a+sweep*Math.sin(5.22*t+1.15)*.338+(r()-.5)*.071;
    const up=rise*(1.-(1.-t)**2.749)+Math.sin(t*5.45)*.113+(r()-.5)*.203;
    stem.push(advance(base,alpha,reach*t**1.196,up))
  }
  const w=radius*(.374+.151*r());
  grow(wood,stem,[1.37,1.059,.743,.569,.463,.288,.094].map(k=>k*w),
    s+168,close?8:4,close?2:1,false,skin);
  lace(stem,wood,crown,s-75,a,species,close,shoot,trail.y,false);
  for(let j=0;j<3;j++){
    const a2=a+(j-1)*(1.16+.35*r());
    const axis=unit([Math.sin(a2),r()-.452,Math.cos(a2)]).map(k=>k*1.029);
    axis[1]=Math.max(axis[1],trail.y+3.132-stem[6][1]);
    const tex=61+species*3+Math.floor(3*r());
    const n=unit([Math.sin(a2),.512,Math.cos(a2)]);
    shoot(crown,stem[6],axis,.991,r()*2.97,hues[species],tex,n,.123)
  }
}
