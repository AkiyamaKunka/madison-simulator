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
  // Four even pulses in two turns of the crank. The inner two are a little weaker,
  // which gives the hum an edge. What the numbers mean is in motorcycle-sport.js.
  sound:{
    fire:[[0,1],[.25,.7784],[.5,.98],[.75,.7589]],range:{idle:1270,limiter:14600},
    cylinder:{volume:2.5e-4,squeeze:13.3,valve:6e-4,opens:128,shuts:385},
    gas:[600,1100],push:[1.47,6.02],vary:[.0584,.0333],rush:[.916,.00351],steep:.284,gain:.0135,
    pipes:[[1,'a',.425,.035],[2,'b',.415,.035],[3,'a',.425,.035],[4,'b',.415,.035],['a','c',.22,.044],
      ['b','c',.22,.044],['c','d',.2,.057],['d','e',.223,.17,1060],['e','f',.3,.0609],
      ['f','g',.188,.113,1060],['g','',.07,.046],['d','g',.8,.00714,2110]],
    intake:{length:.28,wide:.048,box:70,ring:2,level:1.77},
    metal:{level:.0101,grow:1.74,knock:1,fade:.002,teeth:46,whine:.0224,rings:[[700,3,1.19],[1700,5,1],[2900,4,.8],[5000,4,.6]]},
    tone:[['lowshelf',170,.7,-9.1],['peaking',300,.8,-1.97],['peaking',640,.8,10.1],['peaking',1700,.7,-9.98],['highshelf',4200,.7,-12]],
    flap:{from:6000,to:9000,at:500,cut:2},
    starter:{rpm:280,whine:690,rough:.35,thump:.4,level:.055},bark:{start:.18,shift:.3},
    shift:{hz:[240,450,900],ring:.012,click:.5,level:.09},limiter:{hz:10,depth:.8},
    drive:{hz:23,rough:.5,tone:2200,level:.035},
    crackle:{from:4000,rate:3,seconds:1.5,level:.15},horn:[405,510],
    first:{width:16,floor:36,peaks:[[900,.8,6],[180,1.1,4]],open:[400,.14,2600],drive:[.4,.5],clip:1.5,hiss:[900,.12,.0022,.009],level:[.048,.024,.0192]}},
  ride:{lean:[34,45],quick:16,pull:[5,8],brake:8.8}
});
