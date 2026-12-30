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
  // The flap in the silencer keeps it down at low revs. rattle is the dry clutch.
  // What the numbers mean is in motorcycle-sport.js.
  sound:{
    fire:[[0,1],[.125,.96],[.4028,.93],[.5278,.97]],range:{idle:1500,limiter:16000},
    cylinder:{volume:2.49e-4,squeeze:14,valve:6e-4,opens:125,shuts:392},
    gas:[600,1100],push:[2.24,6.8],vary:[.202,.0507],rush:[.0493,.00609],steep:.468,gain:.0126,
    pipes:[[1,'f',.493,.04],[2,'r',.467,.04],[3,'f',.493,.04],[4,'r',.467,.04],['f','x',.2,.052],
      ['r','x',.28,.052],['x','y',.204,.232,2760],['y','',.195,.06],['x','y',.26,.0192,5520]],
    intake:{length:.23,wide:.056,box:90,ring:2,level:.192},
    metal:{level:1.32,grow:1.03,knock:1,fade:.002,teeth:30,whine:.0446,rings:[[750,3,.437],[1500,5,1],[3100,4,.8],[5200,4,.6]]},
    tone:[['lowshelf',170,.7,-5.14],['peaking',300,.8,-1.43],['peaking',640,.8,13.2],['peaking',1700,.7,-6.35],['highshelf',4200,.7,5.08]],
    flap:{from:3000,to:5500,at:500,cut:5.01},
    starter:{rpm:300,whine:900,rough:.4,thump:.4,level:.07},bark:{start:.25,shift:.35},
    shift:{hz:[220,420,800],ring:.012,click:.5,level:.2},limiter:{hz:12,depth:.8},
    drive:{hz:20.6,rough:.5,tone:2100,level:.04},rattle:.06,
    crackle:{from:4000,rate:1,seconds:1.5,level:.1},horn:[420,505],
    first:{width:12,floor:38,peaks:[[820,.9,4],[360,1.1,4],[96,1.1,4]],open:[350,.16,2600],drive:[.42,.5],clip:2,hiss:[900,.13,.0025,.009],level:[.0432,.0256,.0144]}},
  ride:{lean:[32,45],quick:16,pull:[5,8],brake:8.8}
});
