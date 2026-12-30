// Numbers of the white sport motorcycle with the split face, a machine of 999 cc,
// from its data sheet and measured in photos. Its shapes, paint and dash are in
// motorcycle-racer-model.js. See motorcycle-frame.js for the axes and for what
// follows from the numbers.
import {motorcycle} from './motorcycle-frame.js';
import {RAD} from './geo.js';

export const racer=motorcycle({
  id:'racer',name:'BMW S 1000 RR',note:'White, blue and red · 4 cylinders',
  color:'#2459a8',
  load:()=>import('./motorcycle-racer-model.js'),
  // Width over the mirrors, and without them over the ends of the bars.
  size:{length:2.073,width:.848,body:.727,height:1.205,wheelbase:1.456,seat:.832,rake:23.6*RAD,lock:25*RAD},
  nose:1.03,tail:1.055,
  // Axle height, place, tire radius and half the tire's width.
  wheels:{front:{y:.3,z:.728,r:.3,w:.06},rear:{y:.326,z:-.728,r:.326,w:.1}},
  trail:.0998,
  // Left side, inner and outer end. The right side is the mirror image.
  grips:[[.205,.913,.416],[.322,.873,.352]],
  pegs:[[.185,.412,-.292],[.27,.415,-.299]],pegRadius:.012,
  // The second point lies where the index finger rests.
  lever:[[.170,.940,.470],[.2431,.8982,.4584],[.290,.879,.449],[.352,.850,.438]],
  mirrorsOnBars:false,
  eye:{y:1.434,z:.185},
  // The figure seen from outside, folded forward with the feet under the hips.
  pose:{hips:[0,.888,-.36],lean:.82,
    foot:[.228,.521,-.335],toe:[.19,.12],knee:.345,
    rest:[.33,.083,-.13],kneeRest:.26,
    hand:[.265,.945,.308],arm:.30},
  elbow:[.265,.987,.046],shoulder:[.308,1.0,-.454],
  view:{y:1.40,z:-.023,down:[11.7,16.3],back:.482,pivot:.28,end:[.90,-.18],shade:[.78,1]},
  // Lower x,y,z, upper x,y,z, half width, half length. Rider included.
  shadow:[[0,.18,.04,0,.96,.06,.17,.40],[0,.45,.55,0,1.04,.47,.20,.24],[0,.72,-.50,0,.99,-.78,.12,.19],
    [0,.47,-.20,0,1.36,-.36,.27,.13],[0,1.28,-.32,0,1.69,-.30,.11,.15],[.35,.01,-.1,.1,1.2,-.15,.06,.10]],
  dash:[512,277],
  helmet:{color:0xe9e7e1,stripe:0x2f6fc2},
  // Crank turns for one turn of the wheel: 1.652, the six gears, 46 to 17 teeth.
  engine:{idle:1270,redline:14600,slip:2200,
    ratios:[11.83,9.35,7.72,6.71,6.08,5.64],
    shift:[24,38,52,66,80]},
  // Four even pulses in two turns of the crank, almost of one strength.
  sound:{fire:[[0,1],[.25,.859],[.5,1],[.75,.633]],width:16,floor:36,peaks:[[900,.8,6],[180,1.1,4]],
    open:[400,.14,2600],drive:[.40,.5],clip:1.5,hiss:[900,.12,.0022,.009],level:[.030,.015,.012],horn:[405,510]},
  // What the numbers mean stands in motorcycle-sport.js.
  voice:{
    limiter:14600,fuel:[2000,3000],
    pipes:[[.42,0,2],[.42,1,3]],back:.364,box:[[79,1.2,3],[340,1.5,3]],
    rise:[15.7,.455],snap:.12,crack:[.089,.283],push:.314,loose:.12,rush:[.18,.158],
    dull:[5570,3160],tone:[7.73,-1.83,-3.59,-.586,-6.31,-11,-16.7],
    intake:{length:.28,air:[[66,1.2,4]],rush:.25,level:-8.48},
    metal:{ring:[[1250,1],[2100,.9],[3300,.8],[5200,.4]],tick:1,whine:[[92,.06]],rustle:.028,level:-15.4},
    loud:{idle:-38,climb:2.4,full:-23,fall:3.6},
    starter:{rpm:280,whine:1150,sing:.25,grind:.3,breath:.6,give:.12,level:2},
    clunk:{heavy:.95,bright:1.1,level:1.1},final:{mesh:23,rattle:.5,level:.055},
    limit:{hz:10,deep:.85,soft:.005},flap:{shut:1500,open:6000,opens:[6000,9000],loss:2.5},
    quick:true,crackle:2.5,screen:.9
  },
  ride:{lean:[34,45],quick:16,pull:[5,8],brake:8.8}
});
