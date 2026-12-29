// The motorcycle's dash: speed, gear, posted limit and the time of day on one
// small canvas. The rev bar moves all the time, so the cockpit's shader draws
// it and this picture is only made again when a number changes.
//   const dash=new Dash();  dash.show({mph,gear,limit});  dash.texture
import * as T from 'three';

const W=512,H=296,face='"DM Sans Variable",sans-serif';
export const clock=(d=new Date())=>(d.getHours()%12||12)+':'+String(d.getMinutes()).padStart(2,'0');

export class Dash{
  constructor(){
    this.shown='';
    if(typeof document==='undefined'){
      this.texture=new T.DataTexture(new Uint8Array([11,13,16,255]),1,1);this.texture.needsUpdate=true;return
    }
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
    this.ink=canvas.getContext('2d',{alpha:false});
    const t=this.texture=new T.CanvasTexture(canvas);
    t.colorSpace=T.NoColorSpace;t.anisotropy=4
  }
  // mph is a whole number, gear 0 is neutral, limit 0 shows no sign, trip is in miles.
  show({mph=0,gear=0,limit=0,time=clock(),trip=0}={}){
    const key=[mph,gear,limit,time,trip].join();
    if(key===this.shown)return false;
    this.shown=key;
    const c=this.ink;
    if(!c)return true;
    const text=(words,x,y,size,color,weight=600,align='left')=>{
      c.font=`${weight} ${size}px ${face}`;c.fillStyle=color;c.textAlign=align;c.fillText(words,x,y)
    };
    const box=(x,y,w,h,r,fill,line,thick=0)=>{
      c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
      if(thick){c.lineWidth=thick;c.strokeStyle=line;c.stroke()}
    };
    c.fillStyle='#0b0d10';c.fillRect(0,0,W,H);
    // Thousands of revs under the bar, red from ten.
    for(let k=0;k<=13;k++){
      const x=62+388*k/13,color=k<10?'#e4e8eb':'#f0564a';
      c.fillStyle=color;c.fillRect(x-1.5,33,3,8);
      text(k,x,60,21,color,600,'center')
    }
    text('GEAR',92,88,19,'#e4e8eb',600,'center');
    text(gear||'N',92,164,98,gear?'#f4f6f7':'#5fd28a',700,'center');
    text(mph,471,186,156,'#f4f6f7',700,'right');
    text('mph',468,212,26,'#b9c1c8',600,'right');
    // The posted limit as the sign at the roadside, amber when over it.
    if(limit){
      const over=mph>limit+2;
      box(156,70,122,144,13,'#f4f4ef',over?'#f0a63a':'#16181b',over?10:4);
      text('LIMIT',217,103,31,'#16181b',700,'center');
      text(limit,217,195,102,'#16181b',700,'center')
    }
    // Clock, miles since the start and fuel along the foot.
    c.fillStyle='#59616a';c.fillRect(48,221,416,2);
    text(time,50,248,27,'#e4e8eb');
    text('TRIP '+trip.toFixed(1),176,247,21,'#b9c1c8');
    text('E',322,247,18,'#b9c1c8',600,'center');text('F',456,247,18,'#b9c1c8',600,'center');
    for(let k=0;k<6;k++)box(334+18.5*k,232,15,16,2,k<5?'#e4e8eb':'#30363c');
    // Lamps down both sides. Only what is true is lit: neutral, and the brakes' check at a stop.
    const dim='#262b30',arrow=(x,s)=>{
      c.beginPath();for(const [a,b] of [[15,0],[1,-13],[1,-6],[-13,-6],[-13,6],[1,6],[1,13]])c.lineTo(x+s*a,96+b);
      c.closePath();c.fillStyle=dim;c.fill()
    };
    arrow(24,-1);arrow(488,1);
    box(12,127,24,18,9,dim);box(12,163,24,18,5,dim);
    text('N',488,148,28,gear?dim:'#5fd28a',700,'center');
    text('ABS',488,181,17,mph?dim:'#f0a63a',700,'center');
    for(const x of [214,256,298])box(x-9,268,18,12,3,dim);
    this.texture.needsUpdate=true;return true
  }
  dispose(){this.texture.dispose()}
}
