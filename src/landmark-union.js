/**
 * Memorial Union. The two Renaissance pavilions bracket a real loggia on
 * Langdon Street. The lake front has a rotunda over a wider curved balcony,
 * the Commons over a glazed cafeteria, and a lower Theater promenade.
 * Proportions follow the National Register photo survey, plans and 3DEP.
 */
import {PI} from './geo.js';
import {rotunda} from './union-rotunda.js';
import {commonsFront,monitor,galleryEave} from './union-commons.js';
import {shade} from './mesh.js';
import {unionBase} from './landmark-floor.js';
import {hipRoof,colonnade,arch,leafDoor,steps,handrail,plaque,inscription,ivory,limestone} from './landmark-kit.js';
import {sash,sconce,leader} from './landmark-openings.js';
import {balustrade,casement,halfLight,metal,paint,green,pots,quoins,shelf} from './landmark-masonry.js';
import {GLASS,ENAMEL,BRONZE,CUT_STONE,PAVING,MILK_GLASS,IRON_SASH,
  COLUMN,CREST,TYMPANUM,SCROLL,GRILLE,BALUSTER} from './landmark-surfaces.js';
import {theater,glazedBay} from './landmark-theater.js';

const {x:X,y:Y,z:Z,a:A}=unionBase;
const wall=0xf5e3c6,trim=0xe3d4b9,base=0xcbbaa0,slate=0x849489,light=0xf3e9d9;
const center=-.24,terrace=-1.24,platform=3.114;

export function union(m,b,w,lod){
  const local=(a=0)=>m.at(X,Y,Z,A+a);
  // Use the outer surveyed ring. Its nested courtyard is covered by a
  // public terrace at the height of the second-floor meeting rooms.
  m.at();
  const p=b[6][0],cap=Y+2.876;
  for(let j=p.length-2,i=0;i<p.length;j=i,i+=2){
    const x=p[i],z=p[i+1],a=p[j],d=p[j+1],len=Math.hypot(a-x,d-z);
    if(len<.012)continue;
    // The Rathskeller bay has real openings. Keep the mapped floor slab
    // and replace just the backing wall along this arc at the two near LODs.
    if(lod<2&&Math.max(z,d)<62.1&&Math.min(x,a)>2.13&&Math.max(x,a)<27.23)continue;
    m.quad([x,.103,z],[a,.103,d],[a,cap,d],[x,cap,z],base,PAVING,len/1.165,(cap-.103)/1.165)
  }
  m.flat([p],cap,0xd4c3a9,PAVING,1.667);
  local();
  // Main block, green tiled roofs, paired chimney pots.
  m.box(center,10.216,-18.873,34.27,14.89,26.826,wall,9,3.518);
  m.box(center,17.751,-18.89,35.211,.537,27.57,trim,CUT_STONE);
  hipRoof(m,center,18.018,-18.897,35.473,27.926,4.842,slate,13,.99);
  for(const s of [-1,1]){
    m.box(center+s*12.585,8.635,-3.689,9.02,11.815,7.073,wall,9,3.529);
    m.box(center+s*12.585,8.615,-32.385,9.048,11.779,5.207,wall,9,3.535);
    if(lod<2){
      pots(m,center+s*5.632,19.793,-10.176);
      pots(m,center+s*5.703,20.081,-27.102)
    }
  }
  // East pavilion and recessed connector to the main block.
  m.box(36.86,8.616,-26.48,19.772,11.733,43.875,wall,9,3.529);
  m.box(23.481,8.603,-19.881,13.814,11.73,29.081,wall,9,3.529);
  hipRoof(m,36.843,14.42,-26.491,20.799,44.845,3.376,slate,13,.949);
  if(lod<2)monitor(m,lod);
  m.box(22.146,12.54,-11.846,10.31,3.65,12.978,0xe6decf,PAVING,1.141);
  theater(m,local,lod,w);
  local();
  if(lod===2){
    sash(m,center,8.36,.052,33.641,10.887,0xf9ede1,19,9,2);
    sash(m,center,15.47,-5.36,33.594,3.819,light,16,11);
    sash(m,36.878,8.692,-4.45,19.539,11.003,light,16,5,3);
    local(PI);
    sash(m,-center,9.427,35.333,33.985,12.492,light,16,9,3);
    sash(m,-36.876,8.691,48.501,19.534,11.041,light,16,5,3);
    m.cyl(-center,9.166,33.402,5.212,13.126,trim,14,5.212,PAVING);
    m.oval(-center,15.657,33.401,5.176,1.516,5.176,0x899789,12,4,14,.5);
    m.panel(-34.21,.728,58.998,40.76,3.951,light,18,10);
    m.at();
    return
  }
  streetFront(m,local,lod);
  lakeFront(m,local,lod);
  commons(m,local,lod);
  m.at()
}

function endPavilion(m,x,z,lod,north=false){
  const bottom=north?2.988:3.108;
  shelf(m,x,bottom,z,9.087,.471,trim);
  for(const s of [-1,1])quoins(m,x+s*3.876,bottom,z,10.916,1.169);
  for(const s of [-1,1]){
    const u=x+s*1.519;
    portrait(m,u,z);
    if(!north)casement(m,u,-.769,z,1.339,2.466,3,5,green)
  }
  shelf(m,x,10.179,z,7.044,.395,trim,1);
  if(!lod){
    for(let i=-2;i<=2;i++){
      const u=x+i*1.349;
      m.panel(u,10.768,z+.057,1.278,.672,0xab9b84,CUT_STONE);
      m.panel(u,10.763,z+.075,1.169,.565,trim,CUT_STONE)
    }
  }
  for(let i=-1;i<=1;i++)casement(m,x+i*1.633,11.185,z,1.287,2.088,3,5,paint);
  m.box(x,14.076,z-.846,9.067,.775,1.827,trim,PAVING,1.314);
  shelf(m,x,14.51,z,9.627,.836,trim,2);
  if(north){
    // Glass-clad roof enclosures installed on the reading room pavilions.
    m.box(x,15.827,z-1.362,8.78,2.617,2.574,0x6c7573,ENAMEL);
    m.panel(x,15.829,z-.019,8.644,2.522,0xe9f0ee,GLASS);
    for(let i=-3;i<=3;i++)m.panel(x+i*1.404,15.839,z+.023,.102,2.637,light,ENAMEL);
    m.panel(x,16.591,z+.032,8.635,.128,light,ENAMEL);
    m.box(x,17.194,z-1.036,8.977,.173,2.739,0xe1e1d4,ENAMEL)
  }
}

// The paired arches at each corner are blind panels carved with a staff
// and wings. The actual multi-pane opening sits immediately below.
function portrait(m,x,z){
  casement(m,x,4.395,z,1.603,2.493,4,6,paint,true);
  if(m.buildingLod)return;
  const spring=7.392;
  for(const s of [-1,1]){
    const u=x+s*1.32;
    m.box(u,5.314,z+.09,.177,4.209,.189,trim,CUT_STONE);
    m.box(u,7.378,z+.107,.346,.138,.281,light,CUT_STONE)
  }
  m.panel(x,8.008,z+.094,2.287,1.314,trim,TYMPANUM);
  arch(m,x,spring,z+.072,1.213,.211,trim,13);
  m.box(x,8.818,z+.195,.352,.413,.247,light,CUT_STONE);
  m.box(x,7.312,z+.126,2.316,.147,.234,trim,CUT_STONE);
  m.box(x,4.04,z+.06,2.22,.108,.224,trim,CUT_STONE)
}

function streetFront(m,local,lod){
  local();
  for(const s of [-1,1])endPavilion(m,center+s*12.585,-.148,lod);
  // The shaded recess below the second-floor balcony.
  const wallZ=-5.452,pitch=3.056,z=-1.093,spring=6.882;
  m.box(center,5.922,wallZ+.029,16.443,5.99,.286,0xb6a78e,PAVING,1.222);
  m.box(center,2.994,-2.534,16.315,.345,5.936,trim,PAVING,1.419);
  m.box(center,8.726,-3.273,16.363,.412,4.951,0xd6c4a1,CUT_STONE);
  for(let i=-2;i<=2;i++){
    const x=center+i*pitch;
    if(Math.abs(i)<2){
      leafDoor(m,x,platform+.033,wallZ+.286,2.114,2.645,2,green);
      m.panel(x,6.154,wallZ+.311,2.125,.697,0xcad0c6,IRON_SASH,6,2)
    }else casement(m,x,3.483,wallZ+.238,2.096,3.051,5,7,green,true);
    halfLight(m,x,6.55,wallZ+.292,1.07,0xb8a686,green,6);
    loggiaArch(m,x,spring,z,pitch,lod);
    if(!lod&&(i%2===0)){
      const p=z-1.446;
      m.cyl(x,7.72,p,.021,1.601,metal,6);
      m.cyl(x,6.786,p,.215,.513,0xffd78d,8,.276,MILK_GLASS);
      m.cyl(x,7.137,p,.326,.207,metal,8,.145,BRONZE);
      m.cyl(x,6.444,p,.055,.182,metal,8,.248,BRONZE);
      for(let k=0;k<8;k++){
        const a=k*PI/4,u=Math.sin(a),v=Math.cos(a);
        m.tube([x+u*.226,6.482,p+v*.226],[x+u*.289,7.063,p+v*.289],.016,.019,metal,4)
      }
    }
  }
  colonnade(m,center,platform+.037,z,pitch*5,6,spring-platform,.244,trim,lod);
  m.box(center,8.542,z,16.17,.458,.711,limestone,CUT_STONE);
  shelf(m,center,8.831,z,16.398,.907,trim,1);
  balustrade(m,center,8.949,z+.144,15.749,5,true);
  if(!lod){
    for(let i=-2.5;i<=2.5;i++){
      const u=center+i*pitch;
      m.cyl(u,6.67,z,.263,.11,trim,12,.318,CUT_STONE);
      m.box(u,5.245,wallZ+.391,.306,3.938,.327,base,CUT_STONE);
      for(const [r,d,co] of [[.341,.024,base],[.299,.045,trim],[.11,.073,ivory]]){
        m.tube([u,7.981,z+.289],[u,7.981,z+.381+d],r,r,co,14,CUT_STONE,1,true)
      }
    }
  }
  for(let i=-2;i<=2;i++){
    const x=center+i*2.848;
    casement(m,x,9.382,wallZ,1.753,2.783,4,6,paint,true);
    shelf(m,x,12.648,wallZ+.146,2.622,.586,trim,2)
  }
  for(let i=-5;i<=5;i++)casement(m,center+i*2.884,13.662,wallZ,1.478,2.224,4,5,green);
  for(let i=-2.5;i<=2.5;i++)m.box(center+i*2.848,10.938,wallZ+.208,.236,3.555,.472,limestone,COLUMN);
  shelf(m,center,17.671,wallZ,35.624,1.279,trim,1);
  // The same pairs of carved windows return along both sides.
  for(const s of [-1,1]){
    local(-s*PI*.5);
    const outward=17.095+center*s;
    portrait(m,s*2.616,outward);
    casement(m,s*2.616,11.187,outward,1.278,2.083,3,5);
    shelf(m,s*2.823,14.497,outward,5.823,.821,trim,2);
    casement(m,s*2.806,-.612,outward,1.121,2.334,3,5,green);
    shelf(m,s*2.964,3.1,outward,5.697,.474,trim)
  }
  local();
  approach(m,lod)
}

function loggiaArch(m,x,spring,z,pitch,lod){
  const n=lod?7:15,r=pitch*.5-.221;
  const P=(a,d,h)=>[x+Math.cos(a)*r,spring+(h===undefined?Math.sin(a)*r:h),z+d];
  for(let i=0;i<n;i++){
    const a=i*PI/n,b=(i+1)*PI/n;
    m.quad(P(a,.347),P(a,.347,1.538),P(b,.347,1.538),P(b,.347),trim,CUT_STONE);
    m.quad(P(a,-.344),P(a,.347),P(b,.347),P(b,-.344),base,CUT_STONE);
    if(!lod){
      const p=P(a,-.344),q=P(b,-.344);
      m.quad([p[0],p[1],-5.034],p,q,[q[0],q[1],-5.034],0x877852,CUT_STONE);
      // The gilded foliage on the vaulted soffit is intentionally sparse.
      m.quad([p[0],p[1]-.022,-4.939],[p[0],p[1]-.022,z-.41],
        [q[0],q[1]-.022,z-.41],[q[0],q[1]-.022,-4.939],0xf1d9a3,SCROLL,4,.266,0,i*.266)
    }
  }
  for(const s of [-1,1])m.box(x+s*(pitch*.5-.111),spring+.723,z,.224,1.474,.688,trim,CUT_STONE);
  if(!lod){
    arch(m,x,spring,z+.319,r,.145,light,17);
    m.box(x,spring+r+.065,z+.463,.29,.442,.254,trim,CUT_STONE);
    m.box(x,spring+r+.217,z+.498,.35,.096,.297,ivory,CUT_STONE);
    for(const s of [-1,1])m.panel(x+s*.072,spring+r+.042,z+.594,.019,.316,0x948369)
  }
}


function approach(m,lod){
  const x=center;
  // Two short flights rise to a cross landing, where either route turns
  // toward the central flight and the five sheltered openings.
  m.box(x,.322,6.324,29.491,2.294,3.141,trim,PAVING,1.387);
  steps(m,x,platform,.384,16.012,10,4.466,1.712,false,trim);
  if(!lod)for(const u of [x-7.788,x,x+7.788])handrail(m,u,platform,.384,10,4.466,1.712);
  for(const s of [-1,1]){
    const u=x+12.095*s;
    steps(m,u,1.407,7.849,5.015,12,4.305,2.113,false,trim);
    m.box(u,.516,4.692,5.582,3.246,.382,base,PAVING,1.266);
    m.box(u,2.144,4.678,5.769,.138,.473,trim,CUT_STONE);
    m.box(x+s*14.721,.311,6.295,.412,3.496,3.592,base,PAVING,1.334);
    m.box(x+s*14.721,2.103,6.241,.535,.138,3.634,trim,CUT_STONE);
    if(lod)continue;
    for(const [U,y,z,L,h] of [[s*8.051,3.836,.119,4.759,1.682],[s*14.727,2.117,7.923,4.14,2.114],
      [s*9.454,2.117,7.923,4.056,2.095]]){
      const u=x+U;
      for(const t of [-1,1]){
        const a=u+t*.185;
        m.quad([a,-1.39,z],[a,-1.39,z+L],[a,y-h,z+L],[a,y,z],base,PAVING,L/1.332,2.763,0,0,[t,0,0])
      }
      m.panel(u,(y-h-1.39)/2,z+L,.37,y-h+1.39,base,PAVING,.347,2.065);
      m.quad([u-.236,y-h,z+L],[u+.236,y-h,z+L],[u+.236,y,z],[u-.236,y,z],light,CUT_STONE);
      m.tube([u,y,z],[u,y-h,z+L],.139,.139,trim,6,CUT_STONE)
    }
    handrail(m,u+s*2.174,1.407,7.849,12,4.305,2.113);
    sconce(m,u-s*3.537,3.788,.117,1.149)
  }
  m.box(x,.574,7.932,19.251,3.311,.601,base,PAVING,1.641);
  m.box(x,2.279,7.938,19.391,.138,.757,light,CUT_STONE);
  m.box(x,.334,8.289,19.158,.263,.327,trim,CUT_STONE);
  if(lod)return;
  const motto="ERECTED AND DEDICATED TO THE MEMORY OF THE MEN AND WOMEN OF THE UNIVERSITY OF WISCONSIN WHO SERVED IN OUR COUNTRY'S WARS";
  inscription(m,motto,x,1.958,8.249,18.039,.145,0x766551);
  m.box(x,-.102,8.918,18.628,1.489,1.213,0x755f48,6,1.57);
  m.box(x,-.128,9.484,18.798,1.648,.227,base,PAVING,1.333);
  m.box(x,.724,9.519,18.934,.111,.292,trim,CUT_STONE);
  for(let i=0;i<49;i++){
    const u=x+.375*(i-24),size=1.03+.226*Math.sin(i*137.1);
    const tile=i%3===0?42:i%7===0?43:41;
    for(let t=0;t<2;t++){
      const a=i*.773+t*PI*.5,c=Math.cos(a)*.617*size,d=Math.sin(a)*.39*size;
      const z=8.951+.118*Math.sin(i*86.21),h=.558+size*(Math.abs(i-24)>22?1.605:1.026);
      const co=tile===42?[1.166,.384,.601]:tile===41?[1.236,1.094,.869]:[1.139,1.018,.807];
      m.quad([u-c,.516,z-d],[u+c,.516,z+d],[u+c,h,z+d],[u-c,h,z-d],co,tile,1,1,0,0,[0,.61,.77])
    }
  }
}

// The three long gallery walls deviate slightly from a right angle. Place
// the glass on the mapped edges so even a close approach clears the posts.
function faceSegment(m,local,left,right){
  const [x,z]=left,[X,Z]=right;
  local(PI);
  const p=m.point((x+X)*.5,0,(z+Z)*.5);
  m.at(...p,A+PI+Math.atan2(Z-z,X-x));
  return Math.hypot(X-x,Z-z)
}

function lakeFront(m,local,lod){
  local(PI);
  const x=-center;
  for(const s of [-1,1]){
    endPavilion(m,x+s*12.585,34.997,lod,true);
    const u=x+s*6.518;
    m.box(u,8.694,33.682,3.285,11.577,2.653,wall,9,3.518);
    leafDoor(m,u,2.988,35.044,1.523,2.448,2,green);
    casement(m,u,5.526,35.064,1.536,1.807,4,4,paint);
    casement(m,u,10.154,35.076,1.526,2.728,4,6,paint);
    shelf(m,u,9.239,35.064,3.396,.286,trim);
    m.box(u,15.507,33.435,3.44,4.911,3.465,wall,9,3.31);
    m.box(u,17.978,33.54,3.612,.173,3.403,base,CUT_STONE);
    quoins(m,u+s*1.319,3.037,35.177,14.892,.732)
  }
  m.box(x,16.972,33.613,10.633,2.713,3.467,wall,9,3.438);
  m.box(x,18.351,33.631,10.816,.238,3.61,trim,CUT_STONE);
  m.box(x,2.776,36.158,20.543,.398,3.676,trim,PAVING,1.289);
  rotunda(m,local,lod);
  local(PI);
  // The glazed entrance in the east connector leads down to the terrace.
  m.box(-20.174,8.569,32.311,6.531,11.722,5.289,wall,9,3.484);
  for(let j=-1;j<=1;j++){
    casement(m,-20.189+j*1.809,4.127,34.961,1.204,5.776,3,9,green);
    casement(m,-20.189+j*1.809,11.738,34.961,1.233,1.872,3,4)
  }
  shelf(m,-20.178,14.403,35.042,6.603,.518,trim);
  faceSegment(m,local,[-13.911,38.147],[-10.481,38.281]);
  m.box(0,.772,-.593,3.534,4.19,1.187,base,PAVING,1.363);
  glazedBay(m,0,terrace,.007,3.154,3.676,2,true);
  m.box(0,2.757,.091,3.822,.448,1.33,trim,CUT_STONE);
  m.box(0,3.063,.19,3.493,.206,.368,trim,CUT_STONE);
  m.box(0,3.914,.19,3.497,.188,.386,base,CUT_STONE);
  m.panel(0,3.483,.208,3.461,.789,trim,BALUSTER,13);
  // The west gallery eave turns into this corner above the doors. Mount
  // the name on the transom rail, clear of the overhanging roof.
  if(!lod){
    m.box(0,1.235,.128,2.545,.271,.168,0x6e756e,ENAMEL);
    plaque(m,'RATHSKELLER',0,1.235,.247,2.643,.328)
  }
  // The west face of the curved bay has its door on the short return.
  faceSegment(m,local,[10.342,35.059],[17.337,34.647]);
  m.box(0,.661,-1.087,7.023,4.591,2.174,base,PAVING,1.319);
  for(const u of [-2.286,0,2.286])casement(m,u,-.426,.003,1.372,2.268,4,5,green);
  shelf(m,0,2.853,.083,7.448,.864,trim);
  if(!lod)leader(m,3.246,-.462,.121,3.204);
  faceSegment(m,local,[10.303,38.86],[10.342,35.059]);
  m.box(0,.676,-.147,3.797,4.436,.295,trim,PAVING,1.287);
  glazedBay(m,0,terrace,.008,2.754,3.597,2,true);
  shelf(m,.021,2.821,.067,4.361,.816,trim);
  // Continue the barrier down both ends of the projecting balcony.
  m.box(0,3.08,.074,3.954,.232,.347,base,CUT_STONE);
  m.box(0,3.91,.074,3.954,.188,.371,trim,CUT_STONE);
  m.panel(0,3.487,.096,3.805,.771,trim,BALUSTER,14)
}

function commons(m,local,lod){
  const x=36.852,z=-4.529;
  local();
  for(const u of [20.001,23.183,25.493]){
    if(u<25)portrait(m,u,-5.324);
    casement(m,u,11.721,-5.324,1.252,1.83,3,5);
    casement(m,u,-.441,-5.273,1.383,2.17,4,5,green)
  }
  m.box(21.803,.726,-5.328,10.417,4.33,.166,0xd1c1a6,PAVING,1.309);
  shelf(m,21.968,2.955,-5.294,10.426,.432,trim);
  shelf(m,21.919,10.359,-5.326,10.304,.521,trim,1);
  shelf(m,22.023,14.324,-5.323,10.363,.562,trim,1);
  if(!lod){
    for(let i of [18.776,25.221])sconce(m,i,1.091,-5.027,.908);
    m.panel(21.891,10.939,-5.023,9.262,1.085,metal,GRILLE,14);
    m.box(21.891,11.493,-5.016,9.453,.111,.138,metal,ENAMEL);
    for(const s of [-1,1]){
      pots(m,x+s*6.114,15.337,-41.721,1);
      pots(m,x+s*6.114,15.361,-11.317,1)
    }
  }
  // Three round doorways, two balconies and the colored angled flags
  // mark the lower entrance at the east end of Langdon Street.
  m.box(x,.812,z-.098,19.617,4.469,.233,base,PAVING,1.217);
  for(let i=-2;i<=2;i++){
    const u=x+i*2.832+(Math.abs(i)===2?Math.sign(i)*1.147:0);
    if(Math.abs(i)<2){
      leafDoor(m,u,-.317,z+.065,1.828,2.164,2,green);
      halfLight(m,u,1.883,z+.093,.922,trim,green,5)
    }else casement(m,u,.478,z+.044,1.683,1.857,4,5,green,true);
    casement(m,u,3.867,z,1.528,2.19,4,6);
    casement(m,u,7.416,z,1.497,2.154,4,6);
    casement(m,u,11.619,z,1.512,1.809,4,5);
    if(Math.abs(i)<2&&!lod){
      m.box(u,6.734,z+.058,2.147,.816,.174,trim,CUT_STONE);
      m.panel(u,6.724,z+.154,1.736,.591,trim,TYMPANUM)
    }
  }
  shelf(m,x,3.031,z,19.768,.371,trim);
  shelf(m,x,10.82,z,19.768,.231,trim);
  shelf(m,x,14.399,z,20.632,.868,trim,1);
  for(const s of [-1,1])quoins(m,x+s*9.267,-1.192,z,15.276,1.162);
  for(const y of [3.31,10.553]){
    m.box(x,y-.187,z+.318,9.979,.364,1.282,base,CUT_STONE);
    shelf(m,x,y,z+.83,10.132,.586,trim,1);
    balustrade(m,x,y+.121,z+.932,9.781,3)
  }
  if(!lod){
    m.panel(x,14.776,z+.305,10.171,.622,trim,CREST,12);
    for(let j=0;j<4;j++){
      const u=x+(j-1.5)*3.081;
      for(const y of [2.946,10.159]){
        m.box(u,y-.29,z+.343,.319,.548,.734,base,CUT_STONE);
        m.box(u,y-.123,z+.567,.425,.317,.843,trim,CUT_STONE);
        m.box(u,y-.708,z+.144,.157,.324,.237,base,CUT_STONE);
        m.ring(u,y-.281,z+.826,.126,.035,light,10,4)
      }
      if(j===0||j===3)sconce(m,u,1.412,z+.193,.813);
      pennant(m,u,6.843,z+.223,[0xea4727,0xe4a123,0x69a595,0x457e84][j])
    }
    plaque(m,'MEMORIAL UNION',x-1.417,1.339,z+.164,.711,.92)
  }
  m.box(x,-.851,-3.236,11.58,1.104,2.782,base,PAVING,1.492);
  steps(m,x,-.341,-1.922,11.278,9,3.783,1.469,true,trim);
  // The canopy runs around the three exposed sides of the first-floor
  // cafeteria. Narrow enamel mullions support the terrace above.
  local(PI);
  commonsFront(m,-x,lod);
  // The parapet, canopy feet and banner posts all rest on the same slab.
  m.box(-34.186,2.966,53.577,40.751,.324,10.431,0x887f6d,10,2.116);
  m.box(-18.635,2.966,43.328,9.731,.321,10.162,0x847d6f,10,2.115);
  m.box(-50.523,2.965,26.794,7.946,.322,43.147,0x897f6f,10,2.122);
  const nw=[-13.78,58.848],ne=[-54.586,58.801];
  lowGallery(m,local,ne,nw,11,[1,5,9],lod,true,true);
  local(PI);
  // Slim poles on the upper deck carry terrace sunburst banners.
  if(!lod){
    for(const [a,b,co] of [[-50.831,58.077,0x40889e],[-42.421,57.924,0x50894a],
      [-29.089,57.933,0xc09023],[-20.071,57.836,0x508249]]){
      verticalBanner(m,a,b,co)
    }
  }
  canopy(m,-19.736,53.189,lod);
  // Long west wall in the courtyard, facing the stage.
  local(PI/2);
  m.box(-41.512,8.577,-25.423,13.624,11.696,4.686,wall,9,3.528);
  shelf(m,-41.534,14.262,-23.061,14.304,.787,trim,1);
  for(let i=-1;i<=1;i++){
    casement(m,-41.499+i*3.426,3.825,-23.069,1.551,2.148);
    casement(m,-41.499+i*3.426,7.19,-23.069,1.544,2.163);
    for(const d of [-1,1])casement(m,-41.499+i*3.426+d*.718,11.116,-23.065,1.09,2.137,3,5)
  }
  lowGallery(m,local,nw,[-13.911,38.147],6,[1,4],lod,true,false);
  // Alumni Park and Lake Lane. Eleven bays and a central balcony.
  local(-PI/2);
  const face=46.759;
  for(let j=-5;j<=5;j++){
    const u=26.471+j*3.568;
    casement(m,u,3.917,face,1.637,2.189,4,6,paint);
    casement(m,u,7.286,face,1.657,2.177,4,6,paint);
    casement(m,u,11.447,face,1.527,1.959,4,5,paint)
  }
  for(const u of [5.173,47.777])quoins(m,u,2.901,face,11.161,1.194);
  shelf(m,26.47,14.367,face,44.868,.939,trim,1);
  shelf(m,26.469,10.657,face,43.901,.217,trim);
  m.box(26.469,6.918,face+.313,11.483,.251,1.459,base,CUT_STONE);
  shelf(m,26.469,7.139,face+.971,11.809,.568,limestone,1);
  balustrade(m,26.469,7.259,face+.963,11.726,3);
  lowGallery(m,local,[-54.442,5.292],ne,14,[1,5,8,12],lod,false,true)
}

function foldedPost(m,x,z,frame){
  // The backs meet the wall and both ends disappear into the sill and
  // soffit. Keep just the three folds, plus the top of the overshoe.
  for(const [l,h,w,d,c] of [[-.979,2.35,.077,.15,frame],[-1.276,-.921,.102,.217,0x6c7068]]){
    m.panel(x,(h+l)*.5,z+d,w*2,h-l,c,ENAMEL);
    for(const s of [-1,1]){
      const u=x+s*w;
      m.quad([u,l,z+d],[u,l,z],[u,h,z],[u,h,z+d],c,ENAMEL,1,1,0,0,[s,0,0])
    }
  }
  m.quad([x-.102,-.921,z+.217],[x+.102,-.921,z+.217],[x+.102,-.921,z],
    [x-.102,-.921,z],0x969b94,ENAMEL)
}

function lowGallery(m,local,start,end,n,doors,lod,left,right){
  const x=0,z=.004,w=faceSegment(m,local,start,end);
  const frame=0xb5bab3,bay=w/n;
  galleryEave(m,x,z,w,n,left,right,lod);
  for(let j=0;j<n;j++){
    const u=x+(j-(n-1)*.5)*bay;
    glazedBay(m,u,terrace,z,bay-.116,3.493,3,doors.includes(j),frame);
    if(lod)continue;
    const a=u-bay*.5;
    foldedPost(m,a,z,frame);
    m.panel(a-.051,.743,z+.156,.023,3.113,0xe0e5df,ENAMEL);
    m.panel(a+.062,.743,z+.157,.014,3.113,0x5d6961,ENAMEL);
    if(!doors.includes(j)){
      // Short folded metal spandrels shield the kick plate below each light.
      for(let k=-1;k<=1;k++){
        const step=(bay-.121)/3,t=u+k*step;
        m.panel(t,-.971,z+.163,step-.04,.419,0xb2b5a8,ENAMEL);
        m.panel(t,-.782,z+.172,step-.047,.019,0x6d746a,ENAMEL)
      }
      m.panel(u,-1.171,z+.171,bay-.121,.068,0x565954,ENAMEL)
    }
  }
  if(!lod)foldedPost(m,x+w*.5,z,frame)
}

function pennant(m,x,y,z,color){
  const H=y+.774,L=z+1.726;
  m.tube([x,y,z],[x,H,L],.031,.028,0x48463e,6,ENAMEL);
  const p=(u,v)=>[x-.28*v+.093*Math.sin(u*9+v*3),y+.761*u-v*1.889-.077,z+u*1.691-v*.107];
  for(let j=0;j<5;j++){
    const u=.271+.141*j;
    m.quad(p(u,1),p(u+.142,1),p(u+.142,0),p(u,0),shade(color,.798+.173*Math.cos(j*1.368)))
  }
}

function verticalBanner(m,x,z,color){
  m.cyl(x,6.099,z,.051,6.038,0xd7dbcf,7,.041,ENAMEL);
  m.box(x,8.923,z,1.649,.069,.073,metal,ENAMEL);
  const height=7.438;
  for(const s of [-1,1]){
    // Split banners straddle the pole. Keep the pattern on each half
    // of the fabric, leaving the narrow slot between the two panels open.
    m.panel(x+s*.425,height,z-.019,.732,2.934,color);
    m.panel(x+s*.425,5.999,z-.012,.73,.055,shade(color,.837));
    m.panel(x+s*.782,height,z-.01,.019,2.924,shade(color,.71));
    const p=(a,d)=>[x+s*(.059+Math.sin(a)*d),height+Math.cos(a)*d,z+.005];
    for(let j=0;j<9;j++){
      const a=(j+.5)*PI/9;
      m.quad(p(a-.094,.211),p(a-.032,.67),p(a+.032,.67),p(a+.094,.211),
        light,0,1,1,0,0,[0,0,1]);
      m.quad(p(a-PI/18,.168),p(a-PI/18,.216),p(a+PI/18,.216),p(a+PI/18,.168),
        light,0,1,1,0,0,[0,0,1])
    }
  }
}

// Two peaked fabric covers over the meeting-room terrace. Each edge
// follows a shallow catenary, with a sewn hem and taut corner stays.
function canopy(m,x,z,lod){
  const w=4.867,d=6.859,edgeTint=0xd9d7c7;
  for(let j=-1;j<=1;j++)for(const t of [-1,1]){
    const a=x+j*w,b=z+t*d*.5;
    m.cyl(a,4.58,b,.047,3.031,light,5,.04,ENAMEL,false);
    if(!lod){
      m.cyl(a,5.947,b,.071,.186,metal,6,.064,ENAMEL,false);
      m.box(a,3.16,b,.239,.131,.218,metal,ENAMEL)
    }
  }
  for(const s of [-1,1]){
    const u=x+s*w*.5;
    const peak=[u,8.842,z],n=lod?2:5;
    for(const t of [-1,1]){
      for(let k=0;k<2;k++){
        const p=(f,g)=>[u+(k?t:f)*w*.5*g,peak[1]-g*(3.333+.566*f*f)+1.128*g*g,z+(k?f:t)*d*.5*g];
        for(let j=0;j<n;j++){
          // Orient the fabric upwards on all four faces of each tent.
          const dir=k?-t:t,a=(2*j/n-1)*dir,b=(2*(j+1)/n-1)*dir;
          const co=shade(light,k?.953:1.064);
          m.tri(p(a,.45),p(b,.45),peak,co);
          m.quad(p(a,1),p(b,1),p(b,.45),p(a,.45),co);
          const P=p(a,1),Q=p(b,1);
          if(!lod)m.quad(Q,P,[P[0],P[1]-.077,P[2]],[Q[0],Q[1]-.077,Q[2]],edgeTint)
        }
      }
    }
  }
}

