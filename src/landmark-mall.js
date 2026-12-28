import {PI,TAU} from './geo.js';
import {leafDoor,inscription,steps,limestone} from './landmark-kit.js';

const travertine=0xe2d0b3,granite=0x938f85;

export {historicalSociety} from './landmark-history.js';

function fountain(m,lod){
  if(lod===2)return;
  const X=81.55,Z=178.69,Y=4.677,n=lod===0?48:24;
  m.at(X,Y,Z);
  const p=(i,y,r)=>[Math.sin(TAU*i/n)*r,y,Math.cos(TAU*i/n)*r];
  m.cyl(0,-.682,0,4.827,1.381,0xa39986,n,4.832,0,false);
  m.cyl(0,-.159,0,4.938,.199,0xc6b9a3,n,4.938,0,false);
  m.cyl(0,-.013,0,4.413,.078,0x6098a4,n);
  for(let i=0;i<n;i++){
    const j=i+.997;
    const co=i%2?0xd7cbb9:0xe3d8c2;
    m.quad(p(i,-.074,4.997),p(j,-.074,4.997),p(j,.132,4.997),p(i,.132,4.997),co);
    m.quad(p(i,.132,4.997),p(j,.132,4.997),p(j,.132,4.212),p(i,.132,4.212),co);
    m.quad(p(i,.132,4.212),p(j,.132,4.212),p(j,-.232,4.212),p(i,-.232,4.212),0xbeb6a2);
    m.quad(p(i,-.075,4.999),p(j,-.075,4.999),p(j,-.062,4.799),p(i,-.062,4.799),granite)
  }
  m.cyl(0,.237,0,.982,.504,0x737b70,24,.781);
  m.cyl(0,.521,0,.891,.136,0x988c76,24);
  const jets=lod===0?16:8;
  // Static parabolic jets, each broken into a catchlight and a shaded edge.
  for(let j=0;j<jets;j++){
    m.at(X,Y,Z,TAU*j/jets);
    const hi=j%2===0,end=hi?2.742:3.584;
    const v=t=>[0,.606*(1-t)+(hi?1.828:1.114)*4*t*(1-t),.618+(end-.618)*t];
    const count=lod===0?11:6;
    for(let i=0;i<count;i++){
      const r=i>6?.029:.021;
      m.tube(v(i/count),v((i+1)/count),r,r,hi?0xd0eff3:0xadd5dc,4)
    }
    if(lod===0){
      m.oval(0,.033,end,.184,.028,.264,0xd2efed,7,3);
      m.cyl(0,.635,.605,.073,.189,0x827562,6)
    }
  }
  m.at(X,Y,Z);
  m.cyl(0,1.613,0,.11,2.252,0xc7e4e8,7,.032)
}

export function library(m,b,w,lod){
  m.at(123.048,b[3],181.544,PI/2+.008);
  // Memorial Library's western entrance looks out over Library Mall.
  m.box(0,12.704,.207,12.75,25.279,.984,0xefe2ce,9,3.359);
  m.panel(0,14.834,.728,10.887,18.069,0xe4dfd6,18,4,5);
  m.box(0,25.276,.399,13.332,.569,1.311,limestone);
  m.box(0,5.321,1.344,14.089,1.073,3.412,travertine);
  m.box(0,4.712,1.442,14.321,.283,3.754,0x886d52);
  if(lod<2){
    for(let j=-2;j<=2;j++)m.box(j*2.786,15.019,.803,.361,18.803,.384,travertine);
    for(let j=-1;j<=1;j++)leafDoor(m,j*3.449,.857,.756,3.327,3.451,3,0x3e403b);
    for(let side of [-1,1]){
      m.box(side*6.266,2.606,1.875,.779,4.207,.781,travertine,9,3.353);
      m.panel(side*5.592,2.677,.704,.725,3.341,0x3b4b4b);
      const d=side<0?23.281:21.614;
      for(let i=0;i<4;i++)m.box(side*(8.079+i*5.961),12.763,-.561,.48,24.424,1.5,limestone);
      m.box(side*20.659,25.324,-.956,d+5.844,.748,1.928,travertine)
    }
    m.box(0,.22,1.954,13.113,1.303,3.718,granite);
    steps(m,0,.872,3.731,12.947,3,2.193,.256,false,0xc5b9a3);
    inscription(m,'MEMORIAL LIBRARY',0,5.323,3.106,10.662,.594,0x4d3b2b,.112)
  }
  m.at();
  fountain(m,lod)
}
