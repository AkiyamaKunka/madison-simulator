// Numbers of the red touring motorcycle. Its shapes, paint and dash are in
// motorcycle-tourer-model.js. The fields are explained in motorcycle-sport.js,
// the axes and what follows from the numbers in motorcycle-frame.js.
import {motorcycle} from './motorcycle-frame.js';
import {RAD} from './geo.js';

export const tourer=motorcycle({
  id:'tourer',name:'Honda Gold Wing',note:'Candy red · 6 cylinders',
  color:'#8a1226',load:()=>import('./motorcycle-tourer-model.js'),
  size:{length:2.615,width:1.074,body:.905,height:1.44,wheelbase:1.695,seat:.745,rake:30.5*RAD,lock:30*RAD},
  nose:1.17,tail:1.45,
  // Axle height, place, tire radius, half the tire's width.
  wheels:{front:{y:.319,z:.8475,r:.319,w:.065},rear:{y:.314,z:-.8475,r:.314,w:.1}},
  trail:.109,
  grips:[[.307,1.066,.140],[.420,1.042,.075]],
  // The real pegs slope a little more. A sole lies flat on these.
  pegs:[[.226,.248,-.05],[.350,.254,-.05]],pegRadius:.012,
  lever:[[.2505,1.0705,.2041],[.2846,1.065,.2036],[.3445,1.0541,.1848],[.4093,1.0438,.1558],[.443,1.036,.151]],
  mirrorsOnBars:false,
  eye:{y:1.54,z:-.278},
  pose:{hips:[0,.804,-.402],lean:.085,foot:[.301,.346,-.124],toe:[0,.18],knee:.33,
    rest:[.36,.083,-.20],kneeRest:.2,hand:[.3585,1.107,.0325],arm:.30},
  elbow:[.2809,1.0038,-.2427],shoulder:[.309,1.0,-.826],
  view:{y:1.506,z:-.511,down:[-2.97,5.36],back:.644,pivot:.279,end:[.954,-.07],shade:[.80,1.02]},
  // Engine, fairing, screen, cases, trunk, seat and legs, back, helmet, waiting leg.
  shadow:[[0,.19,.07,0,.43,.32,.37,.33],[0,.54,.47,0,1.14,.38,.31,.31],[0,1.10,.67,0,1.31,.29,.24,.06],
    [0,.28,-.92,0,.77,-.89,.40,.31],[0,.81,-1.17,0,1.11,-1.05,.31,.24],[0,.20,-.55,0,.79,-.27,.31,.29],
    [0,.60,-.24,0,1.38,-.37,.29,.10],[0,1.20,-.37,0,1.65,-.31,.11,.13],[.36,.03,-.20,.12,.84,.20,.05,.07]],
  dash:[512,512],
  helmet:{color:0xd9dadc,stripe:0x9c1024},
  // A heavy crank that turns slowly: 1,600 to 1,900 a minute in town.
  engine:{idle:730,redline:6000,slip:700,ratios:[10.04,6.47,4.73,3.75,3.04,2.38],shift:[18,34,48,64,84]},
  // Six even beats in two turns. Cylinders 2 and 3, fourth and fifth in turn, have
  // narrower pipes: a soft throb in the hum. Two and three times the beat stay
  // strong, because small loudspeakers cannot play its 36 Hz at idle. What the
  // numbers mean is in motorcycle-sport.js.
  sound:{
    fire:[[0,1],[.1667,1],[.3333,1],[.5,.6399],[.6667,.6399],[.8333,1]],range:{idle:730,limiter:6230},
    cylinder:{volume:3.05e-4,squeeze:10.5,valve:4.5e-4,opens:140,shuts:368},
    gas:[600,1000],push:[2.6,5.56],vary:[.178,.0125],rush:[.02,9.72e-4],steep:.233,gain:.00747,
    pipes:[[1,'r',.528,.027],[2,'l',.414,.027],[3,'r',.325,.027],[4,'l',.512,.0238],[5,'r',.426,.0238],
      [6,'l',.315,.027],['r','x',.55,.04],['l','x',.6,.04],['x','y',.238,.118,6390],['y','z',.1,.0459],
      ['z','w',.256,.135,6390],['w','',.221,.037],['x','w',.5,.0201,12800]],
    intake:{length:.35,wide:.05,box:80,ring:1.5,level:.553},
    metal:{level:1.11,grow:.611,knock:1,fade:.002,teeth:44,whine:.00692,rings:[[330,2,4.71],[1300,5,1],[2600,4,.6],[4800,4,.4]]},
    tone:[['peaking',112,2,7,1],['peaking',375,1.5,-7,1],['peaking',520,4,-7,1],['lowshelf',170,.7,-7.1],['peaking',300,.8,2.64],['peaking',640,.8,12.6],['peaking',1700,.7,-9.6],['highshelf',4200,.7,-9.54]],
    starter:{rpm:280,whine:373,rough:.12,thump:.4,level:.03},bark:{start:.06,shift:0},
    shift:{hz:[90,170,300],ring:.03,click:.15,level:.05},limiter:{hz:12,depth:.5},
    drive:{hz:17.7,rough:0,tone:900,level:.004},
    crackle:{from:0,rate:0,seconds:0,level:0},horn:[340,425],
    first:{width:13,floor:30,peaks:[[350,.9,3],[180,.9,2],[73,1,3]],open:[250,.06,500],drive:[.4,.34],clip:1.2,hiss:[500,.1,9e-4,.0028],level:[.0512,.0224,.0192]}},
  ride:{lean:[28,32],quick:8,pull:[4,6],brake:7.6}
});
