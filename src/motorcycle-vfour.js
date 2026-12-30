// Numbers of the red four-cylinder motorcycle. Its shapes, paint and dash are in
// motorcycle-vfour-model.js. See motorcycle-frame.js for the axes and for what
// follows from the numbers. Sizes follow the data sheet, the rest was measured
// on photos.
import {motorcycle} from './motorcycle-frame.js';
import {RAD} from './geo.js';

export const vfour=motorcycle({
  id:'vfour',name:'Ducati Panigale V4 R',note:'Red · 4 cylinders in a V',
  performance:{hp:206,sixty:3.1,top:197},
  color:'#b3201a',load:()=>import('./motorcycle-vfour-model.js'),
  // Width over the mirrors, and without them over the ends of the bars.
  size:{length:2.112,width:.82,body:.748,height:1.188,wheelbase:1.477,seat:.859,rake:24*RAD,lock:24*RAD},
  nose:1.04,tail:1.075,
  wheels:{front:{y:.2995,z:.7385,r:.2995,w:.062},rear:{y:.336,z:-.7385,r:.336,w:.099}},
  trail:.098,
  // Two short bars below the upper yoke: they fall away and back.
  grips:[[.262,.890,.443],[.352,.854,.389]],
  pegs:[[.205,.417,-.289],[.262,.418,-.289]],pegRadius:.011,
  // From the hinge under the resting finger to the ball at the end.
  lever:[[.1853,.9066,.5290],[.2324,.9001,.5121],[.2899,.8802,.4933],[.3522,.8596,.4643],[.3740,.8450,.4590]],
  mirrorsOnBars:false,
  eye:{y:1.462,z:.175},
  // Leans far over the tank, with the feet high and behind the knees.
  pose:{hips:[0,.93,-.385],lean:.85,
    foot:[.257,.549,-.3475],toe:[.45,.12],knee:.22,
    rest:[.32,.083,-.20],kneeRest:.26,
    hand:[.309,.920,.340],arm:.55},
  elbow:[.310,.882,.070],shoulder:[.272,.860,-.455],
  view:{y:1.37,z:-.102,down:[7.8,11.3],back:.418,pivot:.28,end:[.86,-.16],shade:[.78,.96]},
  shadow:[[0,.20,-.01,0,.99,-.04,.20,.49],[0,.57,.52,0,.97,.47,.23,.28],[0,.83,-.76,0,1.0,-.72,.08,.18],
    [0,.46,-.19,0,1.36,-.28,.24,.12],[0,1.24,-.35,0,1.75,-.29,.10,.14],[.34,0,-.13,.16,1.20,-.24,.06,.09]],
  dash:[512,232],
  helmet:{color:0xe9e7e1,stripe:0xc4231c},
  // Overall gearing [o], very tall: first gear alone reaches 106 mph. The dyno chart of the 2019
  // bike, Cycle World [m], with the changes that its maker names for 2026 and the power of the US version
  // [e]. The limiter lets the last gear rev higher [o]. The flap in its silencer opens between these revs [e].
  engine:{idle:1500,redline:16000,limiter:[16000,16500],ratios:[11.61,9.675,8.402,7.371,6.597,5.937],shift:[34,48,64,82,98],
    best:15750,gap:.06,quick:true,clutch:[9500,.35,.3],fuel:[2500,2000],inertia:[.012,4],flap:[3300,3700],
    torque:[[1000,24.6],[1500,35.7],[2000,45.1],[2400,51.6],[2800,58.5],[3200,65.4],[3600,68.3],[4000,71.2],
      [4400,73.9],[4800,75.8],[5200,77.3],[5600,79.3],[6000,80.6],[6400,80.8],[6800,77.6],[7000,77],
      [7400,77.2],[8000,80.3],[8400,83.5],[8800,87],[9200,90.4],[9600,93.8],[10000,94.1],[10400,94.7],
      [10800,97.4],[11200,100.3],[11600,103.1],[12000,104.7],[12300,106],[12600,103.9],[13000,102.1],
      [13250,101],[13600,98.9],[14000,97.1],[14400,94.5],[14800,92],[15200,89.6],[15600,87.3],[15820,86.1],
      [16000,85.1],[16250,83.8],[16500,82.2]],
    shut:[[2000,9],[6000,14],[10000,20],[14000,28],[16000,33]]},
  // Two quick pairs of beats, then a long gap: 0, 90, 290 and 380 degrees of 720.
  sound:{fire:[[0,1],[.125,.926],[.4028,1],[.5278,.955]],width:12,floor:38,
    peaks:[[820,.9,4],[360,1.1,4],[96,1.1,4]],
    open:[350,.16,2600],drive:[.42,.5],clip:2,hiss:[900,.13,.0025,.009],level:[.027,.016,.009],horn:[420,505]},
  // What the numbers mean stands in motorcycle-sport.js.
  voice:{
    pipes:[[.449,0,2],[.526,1,3]],back:.526,box:[[134,1.66,7.03]],
    rise:[16.5,.199],snap:.135,crack:[.17,.822],push:.286,loose:.197,rush:[.23,.237],
    dull:[3970,8150],tone:[11.1,6.92,-3.38,-2.13,-.521,-4.96,-10.4],
    intake:{length:.23,air:[[130,1.2,4]],rush:.3,level:-5},
    metal:{ring:[[1350,1],[2250,.9],[3600,.8],[5600,.5]],tick:1,whine:[[60,.08],[22,.03]],rustle:.043,level:-13.5,plates:-8},
    loud:{idle:-41.2,climb:3.7,full:-20.7,fall:3.4},
    starter:{rpm:300,whine:1050,sing:.22,grind:.35,breath:.6,give:.13,level:1},
    clunk:{heavy:.9,bright:1.3,level:1.1},final:{mesh:20.6,rattle:.5,level:.06},
    limit:{hz:11,deep:.9,soft:.004},flap:{shut:900,open:9000,loss:5},
    crackle:.8,screen:.9
  },
  // Wet weight without fuel [o] and 17 l of it. down: what the wings press, N at 1 m/s, growing with the
  // square of the speed [e]. Top speed [o] and 0 to 60 mph of the 2019 bike [m] set air and lift.
  ride:{mass:199.2,front:.5,height:.67,base:1.477,radius:.328,wheels:9,air:[.33,.42],roll:[.014,3e-6],
    down:.0424,grip:1.1,lift:.82,brake:[.81,.15],lean:55,tip:[45,90]}
});
