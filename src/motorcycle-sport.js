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
  // the voice of a twin. The rest feeds the filters of motorcycle-sound.js.
  sound:{fire:[[0,1],[.25,.733]],width:21,floor:42,peaks:[[640,.9,4],[310,1.1,4],[112,1.1,3]],
    open:[390,.075,1500],drive:[.42,.5],clip:1.8,hiss:[700,.13,.0025,.008],level:[.029,.015,.008],horn:[415,500]},
  // How its engine sounds, for motorcycle-loops.js and motorcycle-noises.js. The lengths of pipes,
  // the revs, the gears and the notes are those of the real one as far as they are published, the
  // rest is set so that beat and tone agree with recordings.
  voice:{
    // Where the revs end, and between which revs the fuel is shut off with the throttle.
    limiter:9550,fuel:[1800,2300],
    // Each pipe: meters, then its cylinders. How much comes back from its end. The silencer:
    // hertz, width, dB.
    pipes:[[.498,0],[.425,1]],back:.6,box:[[90.5,2.07,9.12],[568,1.48,.971]],
    // The push of one cylinder: how long it rises, in degrees of the crank and in ms, a sharp part
    // of so many ms, and how strong that is at low and at high revs. Then the slow push of the piston,
    // how uneven the beat is with a shut throttle, and how rough the gas is, shut and open.
    rise:[32,.475],snap:.108,crack:[.13,.867],push:1.3,loose:.115,rush:[.25,.125],
    // What is above this many hertz gets lost, shut and open. dB at 70, 140, 280 … 4480 hertz.
    dull:[2520,2480],tone:[8.85,4.36,-.892,3.01,-3.21,-4.99,-11.6],
    // The way in: its length in meters, the notes of the airbox, how it hisses, dB below the exhaust.
    intake:{length:.3,air:[[100,1.2,5]],rush:.25,level:-11.7},
    // The notes of the metal and how strong they are, ticks of the valves, gears that sing: turns in
    // two of the crank and how loud. rustle: chains and oil. All of it so many dB from idle.
    metal:{ring:[[1070,.7],[1190,1],[2700,.9],[5150,.8],[7460,.5]],tick:1,whine:[[84,.02]],rustle:.07,level:-6.25},
    // Loudness in dB at idle, more for each time the revs double, wide open at the limiter, less for each half.
    loud:{idle:-42,climb:2.7,full:-26.7,fall:3.4},
    // Turns of the crank in a minute, hertz of its motor, how much it sings, grinds and breathes, how
    // far it gives way at each push, dB from idle.
    starter:{rpm:260,whine:1200,sing:.25,grind:.35,breath:.6,give:.12,level:2},
    // A gear that locks: heavy ones sound lower. The chain or shaft: waves for each meter.
    clunk:{heavy:1,bright:1,level:1.3},final:{mesh:23.5,rattle:.5,level:.05},
    // The limiter: how often in a second, how much it takes away and how softly.
    limit:{hz:12,deep:.55,soft:.02},
    // Pops in a second after the throttle shuts, and how much wind gets past the screen.
    crackle:.3,screen:.95
  },
  ride:{lean:[30,40],quick:14,pull:[4.5,6.5],brake:8.4}
});
