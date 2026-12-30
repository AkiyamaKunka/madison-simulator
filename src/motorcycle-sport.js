// Numbers of the lime sport motorcycle. Its shapes, paint and dash are in
// motorcycle-sport-model.js. Every motorcycle has a file like this one, see
// motorcycle-frame.js for the axes and for what follows from the numbers.
import {motorcycle} from './motorcycle-frame.js';
import {RAD} from './geo.js';

export const sport=motorcycle({
  id:'sport',name:'Kawasaki Ninja 650 KRT',note:'Lime green · 2 cylinders',
  color:'#3f8516',                     // in the list, dark enough for a white icon
  load:()=>import('./motorcycle-sport-model.js'),
  // Width over the mirrors, and without them over the ends of the bars.
  size:{length:2.045,width:.934,body:.74,height:1.14,wheelbase:1.4,seat:.785,rake:24*RAD,lock:32*RAD},
  nose:1.05,tail:.95,                  // from the middle to both ends, for the distance to cars and people
  // Axle height, position along the bike, tire radius and half its width.
  wheels:{front:{y:.3,z:.7,r:.3,w:.06},rear:{y:.312,z:-.7,r:.312,w:.08}},
  trail:.0988,                         // the line of the steering meets the road this far ahead of the front contact
  // Left side, inner and outer end. The right side is the mirror image.
  grips:[[.228,.996,.317],[.332,.972,.259]],
  pegs:[[.2,.305,-.234],[.3,.309,-.24]],pegRadius:.012,
  lever:[[.166,1.003,.383],[.2,.997,.383],[.26,.985,.365],[.275,.982,.3585],[.325,.9755,.348]],
  mirrorsOnBars:false,
  eye:{y:1.49,z:.04},                  // where the rider's eyes are, for the figure and the camera
  // The figure as others see it. Left side positive.
  pose:{hips:[0,.828,-.330],lean:.48,  // a negative lean is backward
    foot:[.228,.413,-.274],toe:[.16,.12],knee:.29, // ankle, pitch and turn of the shoe, swing of the knee
    rest:[.33,.083,-.13],kneeRest:.26, // left ankle on the road at a stop
    hand:[.275,1.037,.213],arm:.30},   // wrist and swing of the elbow
  // The rider's own arms in the view from the seat, and as the mirrors show
  // them: shoulder, elbow and wrist with half their thickness.
  elbow:[.29,1.0,-.06],shoulder:[.28,1.085,-.55],
  arm:[[.191,1.283,-.138,.060],[.295,1,-.063,.052],[.273,1.035,.235,.041]],
  view:{y:1.40,z:-.10,                 // the camera on the seat
    down:[9.5,13],                     // how many degrees it looks down, standing and riding
    back:.42,                          // how far it moves back on an upright phone, until both hands fit
    pivot:.28,                         // the machine leans about a point this far below it
    end:[.90,-.16],                    // height and place of the rearmost part in that view
    shade:[.80,1.0]},                  // dark below the first height, bright above the second
  // Lower x, y, z, upper x, y, z, half the width and half the length.
  shadow:[
    [0,.22,-.06, 0,.93,0, .17,.50],        // engine and tank
    [0,.37,.40, 0,.99,.50, .19,.25],       // nose
    [0,.66,-.82, 0,.93,-.58, .07,.24],     // tail
    [0,.47,-.21, 0,1.34,-.33, .27,.12],    // knees, back and arms
    [0,1.26,-.33, 0,1.68,-.28, .11,.15],   // helmet
    [.35,.01,-.10, .10,1.18,-.15, .06,.08] // the leg on the road
  ],
  dash:[512,296],                      // its picture in pixels, 512 x 512 at most
  helmet:{color:0x17181a,stripe:0x6ed24b},
  jacket:{cloth:[.040,.040,.044],band:[.43,.82,.29],line:[.86,.86,.86]},
  // Overall gearing typical of a midweight twin: turns of the crank for one of
  // the wheel. Shift up here, in km/h, at an easy pace. slip is how far the
  // revs rise while the clutch closes.
  engine:{idle:1300,redline:10000,slip:1700,ratios:[15.66,11.02,8.57,7.14,6.2,5.47],shift:[20,33,47,60,75]},
  // Each cylinder's beat in two turns of the crank and how strong it is: half a
  // turn apart, so the gaps between them are one to three. That uneven beat is
  // the voice of a twin. motorcycle-pipes.js works out the rest from sizes in
  // meters. Volume, compression and valve times are published. The pipes are partly
  // known and partly estimated: [from, to, length, width, above how many hertz the
  // packing swallows sound], where a number is a cylinder and '' the open air. The
  // tone and all that nobody publishes were set once for all revs, until idle, town
  // and full throttle came close to recordings of such engines. The numbers for that
  // are in tests/motorcycle-tones.mjs. first is the simple voice of the first seconds.
  sound:{
    fire:[[0,1],[.25,.6196]],range:{idle:1300,limiter:9550},
    cylinder:{volume:3.25e-4,squeeze:10.8,valve:5.5e-4,opens:133,shuts:379},
    gas:[600,1050],push:[2.8,6.8],vary:[.119,.011],rush:[.235,.00288],steep:.349,gain:.00809,
    pipes:[[1,'a',.59,.035],[2,'a',.51,.035],['a','b',.167,.148,1300],['b','c',.08,.0423],
      ['c','d',.0905,.148,1300],['d','',.0967,.036],['a','d',.36,.0217,2610]],
    intake:{length:.3,wide:.04,box:100,ring:2,level:7.42},
    metal:{level:4,grow:.784,knock:1,fade:.002,teeth:42,whine:.00497,rings:[[830,5,.561],[1190,6,1],[2700,5,.8],[5150,4,.6]]},
    tone:[['lowshelf',170,.7,-9.84],['peaking',300,.8,-2.74],['peaking',640,.8,13.9],['peaking',1700,.7,.353],['highshelf',4200,.7,-8.14]],
    starter:{rpm:260,whine:1150,rough:.35,thump:.35,level:.055},bark:{start:.12,shift:0},
    shift:{hz:[180,310,520],ring:.018,click:.35,level:.08},limiter:{hz:12,depth:.6},
    drive:{hz:23.5,rough:.5,tone:1900,level:.03},
    crackle:{from:3000,rate:.3,seconds:3,level:.05},horn:[415,500],
    first:{width:21,floor:42,peaks:[[640,.9,4],[310,1.1,4],[112,1.1,3]],open:[390,.075,1500],drive:[.42,.5],clip:1.8,hiss:[700,.13,.0025,.008],level:[.0464,.024,.0128]}},
  ride:{lean:[30,40],quick:14,pull:[4.5,6.5],brake:8.4}
});
