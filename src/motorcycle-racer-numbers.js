// Numbers of the white sport motorcycle with the split face: a 2027 machine of
// 999 cc, measured in its data sheet and side photos. Its shapes are in
// motorcycle-racer-body.js. Metres, radians, +z forward, +x the rider's left.
import {RAD} from './geo.js';

export const racer={
  id:'racer',name:'BMW S 1000 RR',note:'White, blue and red · 4 cylinders',
  color:'#2459a8',
  size:{length:2.073,width:.848,height:1.205,wheelbase:1.456,seat:.832,rake:23.6*RAD,lock:25*RAD},
  nose:1.03,tail:1.055,
  // Axle height, place, tire radius and half the tire's width.
  wheels:{front:{y:.3,z:.728,r:.3,w:.06},rear:{y:.326,z:-.728,r:.326,w:.1}},
  trail:.0998,
  // Left side, inner and outer end. The right side is the mirror image.
  grips:[[.205,.913,.416],[.322,.873,.352]],
  pegs:[[.185,.412,-.292],[.27,.415,-.299]],pegRadius:.012,
  // The second point lies where the index finger rests.
  lever:[[.170,.940,.470],[.2431,.8991,.4607],[.290,.879,.449],[.352,.850,.438]],
  mirrorsOnBars:false,
  eye:{y:1.434,z:.185},
  // The figure seen from outside, folded forward with the feet under the hips.
  pose:{hips:[0,.888,-.36],lean:.82,
    foot:[.228,.521,-.335],toe:[.19,.12],knee:.345,
    rest:[.33,.083,-.13],kneeRest:.26,
    hand:[.265,.945,.308],arm:.30},
  elbow:[.285,.959,.049],shoulder:[.28,1.2,-.35],
  view:{y:1.315,z:-.015,down:[13,17],back:.42,pivot:.28,end:[.90,-.2],shade:[.78,1]},
  // Lower x,y,z, upper x,y,z, half width, half length. Rider included.
  shadow:[[0,.18,.04,0,.96,.06,.17,.40],[0,.45,.55,0,1.04,.47,.20,.24],[0,.72,-.50,0,.99,-.78,.12,.19],
    [0,.47,-.20,0,1.36,-.36,.27,.13],[0,1.28,-.32,0,1.69,-.30,.11,.15],[.35,.01,-.1,.1,1.2,-.15,.06,.10]],
  dash:[512,288],
  helmet:{color:0xe9e7e1,stripe:0x2f6fc2},
  // Crank turns for one turn of the wheel: 1.652, the six gears, 46 to 17 teeth.
  engine:{idle:1270,redline:14600,slip:2200,
    ratios:[11.83,9.35,7.72,6.71,6.08,5.64],
    shift:[24,38,52,66,80]},
  // Four even pulses in two turns of the crank, almost of one strength.
  sound:{fire:[[0,1],[.25,.95],[.5,.98],[.75,.93]],width:24,floor:36,peaks:[[900,.8,5],[420,1,3],[180,1.1,4]],
    open:[400,.14,2600],drive:[.40,.5],clip:1.7,hiss:[900,.12,.0022,.009],level:[.027,.014,.009],horn:[405,510]},
  ride:{lean:[34,45],quick:16,pull:[5,8],brake:8.8}
};
