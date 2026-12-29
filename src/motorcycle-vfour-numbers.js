// Numbers of the red four-cylinder motorcycle. Its shapes are in
// motorcycle-vfour-body.js and motorcycle-vfour-front.js, its paint in
// motorcycle-vfour-paint.js. Metres and radians, origin on the ground midway
// between the axles, +z forward, +y up, +x the rider's left. Sizes follow the
// data sheet, the rest was measured on photos.
import {RAD} from './geo.js';

export const vfour={
  id:'vfour',name:'Ducati Panigale V4 R',note:'Red · 4 cylinders in a V',
  color:'#b3201a',
  size:{length:2.112,width:.748,height:1.188,wheelbase:1.477,seat:.859,rake:24*RAD,lock:26*RAD},
  nose:1.04,tail:1.075,
  wheels:{front:{y:.2995,z:.7385,r:.2995,w:.062},rear:{y:.336,z:-.7385,r:.336,w:.099}},
  trail:.098,
  grips:[[.262,.890,.443],[.352,.854,.389]],
  pegs:[[.205,.417,-.289],[.262,.418,-.289]],pegRadius:.011,
  lever:[[.170,.883,.534],[.205,.873,.533],[.290,.846,.505],[.379,.814,.468]],
  mirrorsOnBars:false,
  eye:{y:1.462,z:.175},
  pose:{hips:[0,.93,-.385],lean:.85,
    foot:[.257,.549,-.3475],toe:[.45,.12],knee:.22,
    rest:[.33,.083,-.17],kneeRest:.26,
    hand:[.309,.920,.340],arm:.55},
  elbow:[.295,.998,.093],shoulder:[.175,1.24,-.06],
  view:{y:1.37,z:.035,down:[14,17],back:.42,pivot:.28,end:[.86,-.16],shade:[.80,1.0]},
  // Lower x,y,z, upper x,y,z, half width, half length. Rider included.
  shadow:[[0,.20,-.01,0,.99,-.04,.20,.49],[0,.57,.52,0,.97,.47,.23,.28],[0,.83,-.76,0,1.0,-.72,.08,.18],
    [0,.46,-.19,0,1.36,-.28,.24,.12],[0,1.24,-.35,0,1.75,-.29,.10,.14],[.34,0,-.13,.16,1.20,-.24,.06,.09]],
  dash:[512,192],
  helmet:{color:0xe9e7e1,stripe:0xc4231c},
  engine:{idle:1400,redline:16000,slip:2200,
    ratios:[11.61,9.68,8.40,7.37,6.60,5.94],
    shift:[34,48,64,82,98]},
  // Two quick pairs of beats, then a long gap: 0, 90, 290 and 380 degrees of 720.
  sound:{fire:[[0,1],[.125,.96],[.4028,.93],[.5278,.97]],width:12,floor:38,
    peaks:[[820,.9,4],[360,1.1,4],[96,1.1,4]],
    open:[350,.16,2600],drive:[.42,.5],clip:2,hiss:[900,.13,.0025,.009],level:[.027,.016,.009],horn:[420,505]},
  ride:{lean:[32,45],quick:16,pull:[5,8],brake:8.8}
};
