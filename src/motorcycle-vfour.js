// Numbers of the red four-cylinder motorcycle. Its shapes, paint and dash are in
// motorcycle-vfour-model.js. See motorcycle-frame.js for the axes and for what
// follows from the numbers. Sizes follow the data sheet, the rest was measured
// on photos.
import {motorcycle} from './motorcycle-frame.js';
import {RAD} from './geo.js';

export const vfour=motorcycle({
  id:'vfour',name:'Ducati Panigale V4 R',note:'Red · 4 cylinders in a V',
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
  // Overall gearing, very tall: first gear alone would reach 107 mph.
  engine:{idle:1400,redline:16000,slip:2200,ratios:[11.61,9.68,8.40,7.37,6.60,5.94],shift:[34,48,64,82,98]},
  // Two quick pairs of beats, then a long gap: 0, 90, 290 and 380 degrees of 720.
  sound:{fire:[[0,1],[.125,.96],[.4028,.93],[.5278,.97]],width:12,floor:38,
    peaks:[[820,.9,4],[360,1.1,4],[96,1.1,4]],
    open:[350,.16,2600],drive:[.42,.5],clip:2,hiss:[900,.13,.0025,.009],level:[.027,.016,.009],horn:[420,505]},
  // What the numbers mean stands in motorcycle-sport.js.
  voice:{
    limiter:16000,fuel:[2000,2500],
    pipes:[[.46,0,2],[.5,1,3]],back:.443,box:[[120,1.2,4]],
    rise:[18.1,.211],snap:.12,crack:[.174,.8],push:.288,loose:.167,rush:[.291,.186],
    dull:[4390,7150],tone:[11.6,5.75,-2.58,-3.57,-1.28,-4.44,-8.66],
    intake:{length:.23,air:[[130,1.2,4]],rush:.3,level:-7.88},
    metal:{ring:[[1350,1],[2250,.9],[3600,.8],[5600,.5]],tick:1,whine:[[60,.06],[22,.03]],rustle:.043,level:-13.5,plates:-8},
    loud:{idle:-37,climb:2.8,full:-21,fall:3.4},
    starter:{rpm:300,whine:1050,sing:.22,grind:.35,breath:.6,give:.13,level:1},
    clunk:{heavy:.9,bright:1.3,level:1.1},final:{mesh:20.6,rattle:.5,level:.06},
    limit:{hz:11,deep:.9,soft:.004},flap:{shut:900,open:9000,opens:[3000,5500],loss:5},
    quick:true,crackle:.8,screen:.9
  },
  ride:{lean:[32,45],quick:16,pull:[5,8],brake:8.8}
});
