// Numbers of the chrome cruiser. Its shapes, paint and dash are in
// motorcycle-cruiser-model.js. Measured on photos of the 2027 machine, see
// motorcycle-frame.js for the axes and for what follows from the numbers.
import {motorcycle} from './motorcycle-frame.js';
import {RAD} from './geo.js';

export const cruiser=motorcycle({
  id:'cruiser',name:'Harley-Davidson Fat Boy',note:'Dark red and chrome · 2 cylinders',
  color:'#3f1b1a',
  load:()=>import('./motorcycle-cruiser-model.js'),
  // Its maker says 2.365 m and 1.12 m. On the maker's own photos it is 2.29 m
  // from tire to tire, and the mirrors reach 1.165 m. The levers are nearly as
  // wide as the mirrors. The seat is lower with a rider on it.
  size:{length:2.288,width:.972,body:.958,height:1.165,wheelbase:1.652,seat:.658,rake:30*RAD,lock:30*RAD},
  nose:1.145,tail:1.145,
  wheels:{front:{y:.318,z:.826,r:.318,w:.08},rear:{y:.318,z:-.826,r:.318,w:.115}},
  trail:.104,
  grips:[[.315,1.029,.200],[.425,.986,.118]],
  // The ball of the foot rests on the floorboard along this line.
  pegs:[[.265,.273,.262],[.360,.273,.262]],pegRadius:.012,
  // It passes under the resting finger and then swings out to its ball end.
  lever:[[.264,1.0425,.282],[.3048,1.0326,.2625],[.3606,1.0142,.2377],[.4201,.9955,.2080],[.470,.9880,.2010]],
  mirrorsOnBars:true,
  eye:{y:1.50,z:-.205},
  pose:{hips:[0,.775,-.41],lean:.20,
    foot:[.300,.3535,.150],toe:[-.18,.16],knee:.27,
    rest:[.335,.083,-.02],kneeRest:.30,
    hand:[.350,1.066,.096],arm:.42},
  elbow:[.324,.854,-.160],shoulder:[.167,.701,-.688],
  // The gauge stands on the tank, lower than on other machines. So the camera
  // looks further down, over the bars and the lamp. Downhill it hardly sinks, or
  // the buttons at the foot of a wide screen would cover the speed.
  view:{y:1.48,z:-.395,down:[11,11],downhill:.05,back:.646,pivot:.28,end:[.75,-.13],shade:[.50,.80]},
  // Lower x, y, z, upper x, y, z, half the width and half the length. Rider included.
  shadow:[[0,.16,-.09,0,.7,.15,.26,.44],[0,.7,.04,0,.93,.19,.18,.23],[0,.48,-.69,0,.78,-.63,.15,.38],
    [0,.6,.88,0,.65,.8,.09,.19],[0,.61,.68,0,1,.46,.19,.07],[0,.58,-.22,0,1.35,-.38,.27,.13],
    [0,1.17,-.37,0,1.64,-.28,.06,.14],[.34,.01,.07,.16,.81,-.05,.07,.11]],
  dash:[512,512],
  helmet:{color:0x141416,stripe:0xb9bcc0},
  // Overall ratios of the real gearbox, shifting where its maker advises: 15,
  // 25, 35, 45 and 55 mph. Heavy flywheels, so the clutch lifts the revs little.
  engine:{idle:850,redline:5600,slip:600,ratios:[9.311,6.454,4.793,3.882,3.307,2.790],shift:[24,40,56,70,86]},
  // Two cylinders on one crank pin fire 315 and 405 degrees apart: a slow, uneven
  // beat, deep through a long muffler for each. What the numbers mean is in
  // motorcycle-sport.js.
  sound:{
    fire:[[0,1],[.4375,.92]],range:{idle:850,limiter:5680},
    cylinder:{volume:9.62e-4,squeeze:10.3,valve:.0011,opens:122,shuts:360},
    gas:[550,950],push:[1.21,3.4],vary:[.111,.012],rush:[.0216,.00544],steep:.525,gain:.0208,
    pipes:[[1,'a',.909,.041],[2,'b',.668,.041],['a','c',.273,.0672,3730],['b','d',.335,.0754,3730],
      ['c','',.119,.036],['d','',.119,.036],['a','c',.31,.0262,7460],['b','d',.31,.0262,7460]],
    intake:{length:.25,wide:.055,box:120,ring:1.5,level:7.69},
    metal:{level:.976,grow:1.05,knock:1,fade:.003,teeth:34,whine:.0203,rings:[[420,3,4.58],[900,4,1],[2100,4,.7],[4200,4,.5]]},
    tone:[['lowshelf',170,.7,-12],['peaking',300,.8,-8.89],['peaking',640,.8,-1.83],['peaking',1700,.7,-7.64],['highshelf',4200,.7,-20]],
    starter:{rpm:225,whine:400,rough:.4,thump:.8,level:.075},bark:{start:.25,shift:0},
    shift:{hz:[120,210,400],ring:.035,click:.35,level:.18},limiter:{hz:11,depth:.5},
    drive:{hz:0},
    crackle:{from:1800,rate:.15,seconds:2,level:.1},horn:[370,440],
    first:{width:30,floor:14,peaks:[[75,.9,6],[180,1.1,4],[38,.9,3]],open:[200,.06,900],drive:[.5,.4],clip:1.9,hiss:[350,.1,.002,.006],level:[.0592,.0272,.0112]}},
  // The floorboards scrape early.
  ride:{lean:[28,31],quick:8,pull:[4.2,6],brake:7.4}
});
