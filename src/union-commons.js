/**
 * Tripp Commons and the Lakefront gallery as seen from the Terrace.
 * UW's October photograph shows the paired stone scrolls, tall keys,
 * grouped attic windows, darkened ashlar and recessed soffit lights.
 * https://news.wisc.edu/content/uploads/2026/11/Fall-central-campus-2026-10-23AD-3424.jpg
 * Roof monitor and curtain wall from the spring view along the shore.
 * https://news.wisc.edu/content/uploads/2026/12/Spring-Campus-2026-03-09TW-3526.jpg
 */
import {PI,random} from './geo.js';
import {shade} from './mesh.js';
import {hipRoof,limestone} from './landmark-kit.js';
import {quoins,shelf} from './landmark-masonry.js';
import {CUT_STONE,DENTIL,ENAMEL,GLASS,PAINTED_SASH,MILK_GLASS,LOUVRES} from './landmark-surfaces.js';

const frame=0xe0e1d8,trim=0xd1c2aa,stone=0xc2b299,shadow=0x746553;
const drip=0x564f46,facing=48.456;

// Weathering varies more from stone to stone than across a single block.
// Keep UVs continuous through the joints, with a dark band below the sill.
function ashlar(m,x,lod){
  const a=x-9.267,b=x+9.267,base=3.109;
  if(lod){
    m.panel(x,8.262,facing,b-a,10.306,0xb9b4a3,9,5.331,3.619);
    return
  }
  const r=random(531775);
  for(let i=0;i<20;i++){
    const y=base+i*.523;
    let t=a;
    while(t<b-.004){
      const u=t+(.65+r()*.937)*(t===a&&i%2?.416:1);
      const v=u>b-.417?b:u;
      const seed=r(),stain=.937+.079*Math.sin((v+t)*2.406)+.128*seed;
      let level=(seed<.16?1.061:seed<.44?.763:.893)*stain;
      if(i===13||i===14)level*=.78;
      const color=shade(seed>.4?0xc8beac:0xafa99a,level);
      m.quad([t,y,facing],[v,y,facing],[v,y+.523,facing],[t,y+.523,facing],
        color,9,(v-t)/3.236,.523/2.6,(t-x)/3.236,y/2.6);
      t=v
    }
  }
}

// A dressed limestone volute flows into each jamb. The spiral is a
// narrow inset ribbon in the face, not a full torus seen from edge-on.
function scroll(m,x,z,s){
  const P=(u,y,d)=>[x+u*s,y,z+d];
  const curve=f=>P(.082+.349*f*f,8.651-1.137*f,.179);
  const o=P(.231,7.391,.184);
  for(let i=0;i<5;i++){
    const a=curve(i/5),b=curve((i+1)/5);
    m.quad(P(0,a[1],.179),a,b,P(0,b[1],.179),trim,CUT_STONE,1,1,0,0,[0,.11,.994]);
    m.quad(a,[a[0],a[1],z], [b[0],b[1],z],b,stone,CUT_STONE)
  }
  const loop=(a,r,d)=>P(.231+Math.cos(a)*r,7.391+Math.sin(a)*r,d);
  for(let i=0;i<11;i++){
    const a=i*2*PI/11,t=(i+1)*2*PI/11;
    const p=loop(a,.241,.183),q=loop(t,.241,.183);
    if(s>0)m.tri(o,p,q,trim,CUT_STONE);
    else m.tri(o,q,p,trim,CUT_STONE);
    if(i>4)m.quad(p,loop(a,.241,.021),loop(t,.241,.021),q,stone,CUT_STONE)
  }
  for(let i=0;i<14;i++){
    const a=.41-i*.513,b=a-.513,r=.205-i*.012;
    m.quad(loop(a,r,.191),loop(a,r-.025,.191),loop(b,r-.037,.191),
      loop(b,r-.012,.191),shadow,CUT_STONE,1,1,0,0,[0,0,1])
  }
}

// Projecting trim defines both side returns and the shadow below the lintel.
function light(m,x,y,w,h,cols,rows,lod){
  const z=facing+.036,c=y+h*.5;
  m.panel(x,c,z-.009,w+.072,h+.072,0x514e47);
  m.panel(x,c,z,w,h,0xeee9e3,PAINTED_SASH,cols,rows);
  if(lod)return;
  for(const s of [-1,1]){
    const u=x+s*(w*.5+.017);
    m.panel(u,c,z+.042,.091,h+.134,frame,ENAMEL);
    m.quad([u,y,z+.037],[u,y,z+.156],[u,y+h,z+.156],[u,y+h,z+.037],
      shade(stone,.653),CUT_STONE,1,1,0,0,[-s,0,0]);
    m.panel(u+s*.063,c,z+.158,.122,h+.229,frame,CUT_STONE);
    m.panel(x,c+s*h*.5,z+.071,w,.094,frame,ENAMEL)
  }
  m.panel(x,y+h+.059,z+.154,w+.167,.133,frame,CUT_STONE);
  m.panel(x,c,z+.067,w,.063,0x6b6458,ENAMEL);
  m.panel(x,c-.025,z+.072,w,.032,frame,ENAMEL);
  m.panel(x,y-.027,z+.137,w+.148,.089,frame,ENAMEL)
}

function doubleBay(m,x,lod){
  // Full-height sidelights in the Tripp Commons meeting room below the
  // smaller four-by-four sash. All five bays share this limestone surround.
  const z=facing;
  for(const s of [-1,1]){
    m.panel(x+s*1.067,5.025,z+.031,.402,2.609,0xe5e3dd,PAINTED_SASH,1,5);
    if(!lod){
      m.panel(x+s*1.067,5.025,z+.056,.375,2.611,0xd3dcdd,GLASS);
      m.panel(x+s*1.067,5.948,z+.073,.391,.051,frame,ENAMEL);
      m.box(x+s*1.323,5.113,z+.065,.173,3.228,.239,trim,CUT_STONE);
      m.panel(x+s*.904,5.159,z+.159,.202,2.927,frame,ENAMEL)
    }
  }
  light(m,x,3.744,1.584,2.594,4,6,lod);
  light(m,x,7.05,1.519,1.722,4,4,lod);
  if(lod)return;
  m.box(x,6.643,z+.115,2.846,.445,.264,trim,CUT_STONE);
  m.panel(x,6.801,z+.271,2.79,.041,shadow);
  m.box(x,6.963,z+.164,1.879,.127,.299,drip,ENAMEL);
  m.panel(x,6.936,z+.318,1.896,.031,shadow);
  for(const s of [-1,1]){
    m.box(x+s*.942,7.992,z+.046,.143,2.336,.302,trim,CUT_STONE);
    scroll(m,x+s*1.006,z,s)
  }
  m.box(x,8.993,z+.059,2.039,.303,.309,trim,CUT_STONE);
  m.panel(x,9.165,z+.059,2.074,.064,0x6a6253);
  m.quad([x-.081,8.916,z+.253],[x+.081,8.916,z+.253],
    [x+.118,9.73,z+.245],[x-.118,9.73,z+.245],limestone,CUT_STONE);
  for(const s of [-1,1]){
    m.quad([x+s*.082,8.916,z+.253],[x+s*.081,8.916,z],
      [x+s*.118,9.73,z],[x+s*.118,9.73,z+.245],stone,CUT_STONE,1,1,0,0,[s,0,0])
  }
}

export function commonsFront(m,x,lod){
  const z=facing;
  ashlar(m,x,lod);
  for(const s of [-1,1])quoins(m,x+s*9.313,2.944,z,10.994,1.074);
  for(let i=-2;i<=2;i++){
    doubleBay(m,x+i*3.402,lod);
    light(m,x+i*2.014,10.716,1.159,2.079,3,4,lod)
  }
  for(const s of [-1,1]){
    const u=x+s*6.756;
    light(m,u,10.716,1.169,2.079,3,4,lod);
    for(const k of [-1,1])light(m,u+k*1.099,10.716,.599,2.079,2,4,lod);
    if(!lod)m.panel(u,10.563,z+.191,3.236,.139,trim,CUT_STONE)
  }
  m.box(x,10.512,z+.028,19.676,.173,.358,trim,CUT_STONE);
  m.box(x,13.564,z-.023,19.76,1.052,.293,trim,CUT_STONE);
  shelf(m,x,13.991,z,20.607,.802,limestone,1);
  m.box(x,14.252,z+.043,20.753,.203,.797,0xebe1d1,CUT_STONE);
  if(lod)return;
  m.panel(x,10.389,z+.081,18.531,.059,0x68604f);
  m.panel(x,13.145,z+.143,19.79,.043,shadow);
  m.panel(x,13.533,z+.173,19.864,.052,shadow);
  m.panel(x,13.637,z+.19,19.834,.17,stone,DENTIL,55);
  m.box(x,14.111,z+.186,20.645,.092,.642,shade(trim,.716),CUT_STONE);
  m.box(x,14.386,z+.177,20.927,.074,.714,0x897d6f,ENAMEL)
}

export function monitor(m,lod){
  const x=41.21,z=-25.29;
  m.box(x,16.272,z,7.981,2.683,10.317,0x767976,ENAMEL);
  hipRoof(m,x,17.582,z,8.416,10.894,.811,0x849489,13,.934);
  m.box(x,17.493,z,8.336,.233,10.821,0xc4c3ae,ENAMEL);
  if(lod)return;
  const side=x+4.023;
  for(let i=-2;i<=2;i++){
    const u=z+i*1.96;
    m.quad([side,15.412,u+.852],[side,15.412,u-.852],[side,17.219,u-.852],
      [side,17.219,u+.852],0x444740,LOUVRES)
  }
  for(const d of [-1,1]){
    const a=x-d*3.836,b=x+d*3.836,f=z+5.213*d;
    m.quad([a,16.172,f],[b,16.172,f],[b,17.206,f],[a,17.206,f],0x51534c,LOUVRES)
  }
}

// The wide metal eaves turn the corner with a miter. Only the two short
// ends have exposed caps. Continuous bevels keep the seams out of the sky.
export function galleryEave(m,x,z,w,n,left,right,lod){
  const edge=0xb6bcb8,rail=0x47564f;
  const L=x-w*.5,R=x+w*.5;
  const line=lod?[[2.332,-.4],[2.332,1.47,rail],[3.14,1.47,edge],[3.14,-.416,edge]]:
    [[2.337,-.44],[2.337,1.472,0x454943],[2.439,1.496,0xc5c7c1],[2.454,1.463,0x40483e],
      [2.592,1.463,edge],[2.628,1.502,0xd0d2ca],[2.686,1.502,edge],[2.721,1.453,0x666961],
      [2.874,1.453,0xb2b5b4],[2.913,1.502,0xe3e6db],[3.044,1.502,edge],
      [3.068,1.444,rail],[3.173,1.444,0xaaaead],[3.196,-.48,0x7c8279]];
  const a=(d,y)=>[L-(left?d:0),y,z+d],b=(d,y)=>[R+(right?d:0),y,z+d];
  for(let i=1;i<line.length;i++){
    const [y,d]=line[i-1],[h,f,c]=line[i];
    m.quad(a(d,y),b(d,y),b(f,h),a(f,h),c,ENAMEL);
    if(!left)m.tri(a(d,y),a(f,h),a(-.358,2.785),edge,ENAMEL);
    if(!right)m.tri(b(f,h),b(d,y),b(-.358,2.785),edge,ENAMEL)
  }
  // A folded sheet at the base, small rectangular lights beneath the
  // overhang and the steel guard rail along the open roof deck.
  const y=3.205,d=z+.336;
  m.box(x,4.244,d,w+.67,.078,.085,rail,ENAMEL);
  if(lod){
    for(let i=0;i<=n;i++)m.panel(L+w*i/n,3.679,d,.086,1.076,rail,ENAMEL);
    for(let i=1;i<=4;i++)m.panel(x,y+.21*i,d+.009,w+.671,.061,rail,ENAMEL);
    return
  }
  m.box(x,2.258,z+.141,w,.161,.449,0x394540,ENAMEL);
  m.box(x,3.247,d,w+.624,.148,.096,rail,ENAMEL);
  const light=(u,v,r,h,c,material)=>m.quad([u-r,h,v-.106],[u+r,h,v-.106],
    [u+r,h,v+.106],[u-r,h,v+.106],c,material);
  for(let i=0;i<n;i++){
    const u=L+(i+.5)*w/n;
    light(u,z+.929,.161,2.328,0x171d19,ENAMEL);
    light(u,z+.929,.123,2.319,0xffcf8b,MILK_GLASS);
    m.quad([u,2.328,z+.215],[u+.013,2.328,z+.215],
      [u+.013,2.328,z+1.405],[u,2.328,z+1.405],0x343e37,ENAMEL)
  }
  for(let i=0;i<=2*n;i++){
    const u=L+(R-L)*i/(2*n);
    m.panel(u,3.714,d,.055,1.051,rail,ENAMEL);
    m.quad([u,3.2,d-.036],[u,4.24,d-.036],[u,4.24,d+.036],[u,3.2,d+.036],rail,ENAMEL);
    if(i%5===2||i===n){
      const width=w/(n*2);
      m.panel(u,3.704,d-.042,width-.03,.861,0x637468,ENAMEL)
    }
  }
  for(let i=1;i<7;i++)m.panel(x,y+.154*i,d+.022,w+.671,.031,0x62746c,ENAMEL)
}
