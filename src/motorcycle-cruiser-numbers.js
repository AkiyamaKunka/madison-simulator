// Numbers of the chrome cruiser: no shapes and no three.js. Metres and radians,
// origin on the road midway between the axles, +z forward, +y up, +x the
// rider's left. Measured on photos of the 2027 machine, see its data sheet.
import {RAD} from './geo.js';

export const numbers={
  id:'cruiser',name:'Harley-Davidson Fat Boy',note:'Dark red and chrome · V-twin',
  color:'#4a1c1c',
  // The sheet says 2.365 m and 1.12 m. On its own photos the machine is 2.29 m
  // from tire to tire, and its mirrors reach 1.165 m. The seat is with a rider.
  size:{length:2.288,width:.972,height:1.165,wheelbase:1.652,seat:.658,rake:30*RAD,lock:30*RAD},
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
  elbow:[.40,.905,-.150],shoulder:[.26,1.21,-.45],
  view:{y:1.41,z:-.345,down:[13,17],back:.42,pivot:.28,end:[.80,-.40],shade:[.70,.92]},
  // Lower x,y,z, upper x,y,z, half width, half length. Rider included.
  shadow:[[0,.16,-.04,0,.66,.06,.20,.36],[0,.70,.06,0,.90,.17,.18,.18],[0,.56,-.60,0,.78,-.62,.15,.30],
    [0,.60,.88,0,.64,.80,.09,.18],[0,.62,.62,0,.96,.46,.17,.07],[0,.60,-.20,0,1.36,-.38,.27,.13],
    [0,1.28,-.32,0,1.68,-.27,.11,.15],[.34,.01,.02,.16,.78,-.10,.06,.09]],
  dash:[512,512],
  helmet:{color:0x141416,stripe:0xb9bcc0},
  // Overall ratios of the data sheet, shifting as its maker advises.
  engine:{idle:850,redline:5600,slip:600,ratios:[9.311,6.454,4.793,3.882,3.307,2.790],shift:[24,40,56,70,86]},
  // Two cylinders on one crank pin fire 315 and 405 degrees apart.
  sound:{fire:[[0,1],[.4375,.85]],width:40,floor:14,peaks:[[75,.9,6],[180,1.1,4],[120,1.1,3]],
    open:[220,.07,1300],drive:[.5,.4],clip:1.4,hiss:[350,.10,.0020,.006],level:[.032,.015,.007],horn:[370,440]},
  ride:{lean:[28,31],quick:8,pull:[4.2,6],brake:7.4}
};
