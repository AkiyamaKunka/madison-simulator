import {addTip} from './near-canopy.js';
import {overhang,trailGrowth} from './woodbine.js';
import {grow,through,wound} from './arbor.js';
import {random,clamp,TAU,PI} from './geo.js';
import {plus,vec,cross,unit,shade} from './mesh.js';

// An open crown is grown around a handful of scaffold limbs. Terminal branches
// and their leaves follow the same paths at both geometric levels of detail.
const up=[0,1,0];
const lerp=(p,q,t)=>plus(p,vec(p,q),t);
const shifted=(p,a,r,h)=>[p[0]+Math.sin(a)*r,p[1]+h,p[2]+Math.cos(a)*r];

function branch(b,p,q,ra,rb,n=5,tint=0xd6cbb6){
  const d=vec(p,q);
  b.tube(p,q,ra,rb,tint,n,11,Math.hypot(...d)/Math.max(.42,ra*5.26))
}
// Two folded half sprays. The central vein rises out from the tip of an
// actual twig. Off-axis light is interpolated away from the canopy's core.
export function bough(b,start,axis,width,tilt,color,tex,N,fold=.173){
  const U=unit(axis);
  let L=unit(cross(U,Math.abs(U[1])>.96?[1,0,0]:up)),A=cross(U,L);
  const R=L.map((v,i)=>(v*Math.cos(tilt)+A[i]*Math.sin(tilt))*width*.5);
  const F=unit(cross(R,U)),t=plus(start,axis);
  const back=plus(start,F,-fold*width);
  const tip=plus(t,F,-fold*width);
  const lo=plus(back,R,-1),hi=plus(back,R),a=plus(tip,R,-1),z=plus(tip,R);
  const V=unit(R),normal1=unit(plus(N,V,-.25)),normal2=unit(plus(N,V,.25));
  b.quad(lo,start,t,a,color,tex,.5,1,0,0,normal1);
  b.quad(start,hi,z,t,color,tex,.5,1,.5,0,normal2)
}

// Older lower limbs develop short shoots where the canopy opens up.
// Use an independent seed to preserve the crown layout as levels change.
function spurGrowth(limb,wood,foliage,R,angle,tone,species,seed,heavy){
  const r=random(seed);
  const start=.545+r()*.789;
  const span=heavy?3:1;
  const axis=angle+(r()<.5?-1:1)*(.893+r()*.926);
  for(let j=0;j<span;j++){
    const o=through(limb,start+j*.59);
    const a=axis+j*2.49+.674*r(),ext=.524+r()*.991;
    const m=shifted(o,a+.239,ext*.413,.131+ext*.263);
    const p=shifted(m,a-.17,ext*.587,ext*(r()-.284)*.87);
    const thick=R*(.136+r()*.104);
    grow(wood,[o,m,p],[thick,thick*.604,.009],seed+j,4,1);
    for(let k=0;k<3;k++){
      const b=a+(k-1)*1.31+r()*.492;
      const q=shifted(p,b,.218+r()*.59,(r()-.32)*.774);
      branch(wood,p,q,.011,.003,3);
      if(r()<.127)continue;
      const n=unit([Math.sin(b),.314+r()*.394,Math.cos(b)]);
      const width=.624+.47*r(),leaf=shade(tone,.622+.34*r());
      const dir=unit([n[0],r()-.283,n[2]]).map(v=>v*width);
      bough(foliage,q,dir,width*.868,(r()-.5)*3.099,leaf,61+3*species+Math.floor(3*r()),n,.156);
      if(k!==1){
        const s=shifted(lerp(p,q,.34),b+.939,.313+r()*.279,r()*.39);
        branch(wood,lerp(p,q,.34),s,.008,.003,3);
        const delta=unit([n[2],r()-.55,-n[0]]).map(v=>v*width*.83);
        bough(foliage,s,delta,width*.93,r()*2.98,leaf,61+3*species+Math.floor(3*r()),n,.104)
      }
    }
  }
}

export function hardwood(t,ground,lod,trunk,crown,traits,tips,world,layered=false){
  const [x,z,H]=t,{co,wide,s,species}=traits;
  const rng=random(s),tint=random(s+5149),small=random(s+9866),near=lod===0;
  const sway=rng()*TAU,lean=H*(rng()-.51)*.131;
  const Y=ground,h=H*(.946+.123*rng()),W=wide*(.947+.18*rng());
  const clipped=x>28&&x<56&&z>=10&&z<64;
  const taper=H*(.014+.008*rng()),split=h*(.18+.142*rng());
  const groundPt=[x,Y,z],fork=shifted(groundPt,sway,lean*.58,split);
  const head=shifted(fork,sway+.44,lean*.59,h*.354);
  const foot=shifted(groundPt,sway+1.7,lean*.134,h*.065);
  const belly=shifted(groundPt,sway+.33,lean*.38,split*.6);
  const column=shifted(groundPt,sway,lean*.64,h*.469);
  const bark=0xd3cbc2,skin=H<5.32?11:species===2||s%5===2?11.2:11.1;
  const path=[[x,Y-.49,z],groundPt,lerp(groundPt,foot,.39),foot,belly,fork,column,head];
  const trail=trailGrowth(t,path,world,s);
  if(near){
    grow(trunk,path,[1.72,1.447,1.168,1.063,1.022,.913,.678,.247].map(v=>v*taper),s,H>=11?24:17,2,true,skin);
    // Buttress roots and the ridges of an old trunk.
    for(let j=0;j<8;j++){
      const a=j*.7854+small()*.489,sz=.7+small()*.79;
      const start=shifted(groundPt,a,taper*2.87*sz,-.28);
      const bend=shifted(groundPt,a-.18,taper*1.42,.14*sz);
      start[1]=Math.min(Y-.21,world.altitude(start[0],start[2])-.174);
      bend[1]=Math.min(bend[1],world.altitude(bend[0],bend[2])+.126*sz);
      const end=shifted(foot,a,taper*.739,taper*small());
      grow(trunk,[start,bend,end],[taper*.071,taper*.476,taper*.252],s+j*5.77,6,2,false,skin)
    }
    for(let i=0;i<(s%3);i++){
      const angle=i*2.4+s;
      const p=shifted(lerp(belly,fork,small()),angle,taper*.62,.1);
      const q=shifted(p,angle,taper*.481,taper*.24);
      wound(trunk,p,q,taper*(.212+.077*Math.sin(angle)),angle,skin)
    }
  }else{
    branch(trunk,[x,Y-.52,z],fork,taper*1.345,taper*.844,7,bark);
    branch(trunk,fork,head,taper*.869,taper*.287,6,bark)
  }
  overhang(t,path,taper,skin,trunk,crown,traits,trail,near,bough);
  const primary=species===0?[1.054,.855+tint()*.325,.77+tint()*.314]:
    species===1?[1.165,.957+tint()*.361,.869+tint()*.263]:[.987+tint()*.19,1.055+tint()*.19,.946];
  const highCrown=clamp(7/h)*.138;
  const boughs=7;
  for(let i=0;i<boughs;i++){
    const f=(i+rng()*.64)/(boughs-.58),a=sway+i*2.399+(rng()-.5)*.59;
    const outward=i===boughs-1?.19:(.72+.229*rng())*(1.-f*f*.48);
    const crownH=(.459+highCrown+f*(.393-highCrown)+(rng()-.48)*.13)*h;
    const attach=clamp(f**.82*.95);
    const anchor=near?through(path,5.+2.*attach):lerp(fork,head,attach);
    const meet=shifted(head,a,outward*W+.012,-(head[1]-Y)+crownH);
    const elbow=shifted(lerp(anchor,meet,.46),a+(rng()-.5)*2.26,W*(rng()-.39)*.37,h*(rng()-.324)*.08);
    const R=taper*(.445+.17*rng())*(1.-.53*f);
    let limb;
    if(near){
      const step=shifted(lerp(anchor,elbow,.418),a+.97,W*(.026+.019*Math.sin(s+i)),h*.018);
      const bend=shifted(lerp(elbow,meet,.572),a-1.75,-.036*W,h*(.01+.016*Math.cos(s+2.1*i)));
      limb=[anchor,step,elbow,bend,meet];
      grow(trunk,limb,[1.285,.936,.746,.494,.178].map(r=>r*R),s+i*1.37,8,2,false,skin);
      if(h>9.6&&i<(trail?4:2)&&W>2.78)
        spurGrowth(limb,trunk,crown,R,a,primary,species,s+i*491+21861,!!trail);
    }else{
      branch(trunk,anchor,elbow,R,R*.691,5);
      branch(trunk,elbow,meet,R*.73,.019,4)
    }
    const count=4+(i%2);
    for(let j=0;j<count;j++){
      const b=a+j*2.399+.53*rng();
      const part=clamp((j+rng())/count);
      const from=near?through(limb,2.+part*2.):lerp(elbow,meet,part);
      const off=(.124+.354*rng())*W;
      const tip=shifted(lerp(elbow,meet,.689+.365*rng()),b,off,h*(rng()-.416)*.29);
      tip[1]=Math.max(Y+Math.min(3.42,h*.48),tip[1]);
      const knuckle=shifted(lerp(from,tip,.481),b+1.42,(rng()-.54)*W*.176,(rng()-.5)*h*.123);
      const spur=[from,knuckle,tip];
      if(near)grow(trunk,spur,[R*.51,R*.285,.012],s+3*i+j,5,2);
      else branch(trunk,from,tip,R*.36,.013,3);
      for(let k=0;k<3;k++){
        const d=b+k*2.399+.41*rng();
        const p=shifted(tip,d,(k===0?.031:.157+rng()*.202)*W,(rng()-.53)*h*.174);
        p[1]=clamp(p[1],Y+Math.min(3.,h*.451),Y+.918*h);
        const normal=unit([p[0]-head[0],(p[1]-Y-.643*h)*1.52,p[2]-head[2]]);
        const shadeScale=clamp(.971+.136*normal[1]+(rng()-.454)*.213,.74,1.18);
        if(near){
          if(k===0)branch(trunk,tip,p,R*.133,.005,4);
          else{
            const base=through(spur,1.89);
            const joint=shifted(lerp(base,p,.534),d+1.4,W*.024,h*.009);
            branch(trunk,base,joint,R*.138,.012,4);
            branch(trunk,joint,p,.012,.004,3)
          }
        }
        const contact=near?p:lerp(tip,p,.812);
        const count=near?(clipped?3:4):2;
        const ext=near?Math.min(W,5.4):W;
        for(let u=0;u<count;u++){
          const ang=d+u*2.3996+small()*.718;
          const w=near?Math.min(1.89,.37+ext*(.151+small()*.132)):.24+ext*(.339+small()*.182);
          const axis=unit([Math.cos(ang)+.681*normal[0],.412+(small()-.61)*1.87+normal[1]*.395,Math.sin(ang)+.687*normal[2]]).map(v=>v*w);
          const col=primary.map((v,index)=>v*shadeScale*(index===1?.903+small()*.217:.918+small()*.139));
          const which=Math.floor(small()*3);
          const tile=61+3*species+which;
          const theta=(small()-.5)*PI;
          const broad=unit(plus(normal,unit(axis),.243));
          const span=w*(.831+small()*.294);
          // Recover individual leaves on the closest sprays. One index
          // references the stored fold, root and span of the two quads.
          // Only enrolled sprays carry the fractional marker. Their integer
          // texture-array layer stays the same in every shadow pass.
          const paired=layered&&near&&contact[1]-Y<12.2;
          if(paired)tips.push({offset:crown.tile.length,root:contact,shade:col,variant:3+which});
          bough(crown,contact,axis,span,theta,col,paired?tile+.25:tile,broad,.089+small()*.069);
          // Real branches spread and bend downwards through the lower
          // hemisphere. Each terminus hosts an additional leaf-bearing twig.
          if(near&&u<(p[1]-Y<h*.647?2:1)&&p[1]-Y<Math.min(h*.893,14.2)){
            const angle=ang+1.12+small()*.72;
            const length=clamp(w*(.917+.354*small()),.85,1.727);
            const vertical=Math.max(-.59,(small()-.671)*1.22+.39*normal[1]);
            const tipAxis=unit([Math.cos(angle)+normal[0],vertical,Math.sin(angle)+normal[2]]).map(c=>c*length);
            if(contact[1]+tipAxis[1]<Y+2.09)tipAxis[1]=Y+2.09-contact[1];
            addTip(tips,contact,tipAxis,length*(.841+.226*small()),theta+.732,shade(col,1.061),which)
          }
        }
      }
    }
  }
}
