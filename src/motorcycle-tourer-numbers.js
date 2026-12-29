// Numbers of the red touring motorcycle. Its shapes are in motorcycle-tourer-body.js.
import {RAD} from './geo.js';

export const tourer={
  id:'tourer',name:'Honda Gold Wing',note:'Candy red · 6 cylinders',
  color:'#8a1226',
  size:{length:2.615,width:.905,height:1.43,wheelbase:1.695,seat:.745,rake:30.5*RAD,lock:30*RAD},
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
  elbow:[.335,1.025,-.2465],shoulder:[.25,1.20,-.46],
  view:{y:1.45,z:-.42,down:[13,16],back:.40,pivot:.28,end:[.80,-.20],shade:[.80,1.02]},
  // Engine, fairing, screen, cases, trunk, seat and legs, back, helmet, waiting leg.
  shadow:[[0,.19,.07,0,.43,.32,.37,.33],[0,.54,.47,0,1.14,.38,.31,.31],[0,1.10,.67,0,1.31,.29,.24,.06],
    [0,.28,-.92,0,.77,-.89,.40,.31],[0,.81,-1.17,0,1.11,-1.05,.31,.24],[0,.20,-.55,0,.79,-.27,.31,.29],
    [0,.60,-.24,0,1.38,-.37,.29,.10],[0,1.20,-.37,0,1.65,-.31,.11,.13],[.36,.03,-.20,.12,.84,.20,.05,.07]],
  dash:[512,192],
  helmet:{color:0xd9dadc,stripe:0x9c1024},
  // A heavy crank that turns slowly: 1,600 to 1,900 a minute in town.
  engine:{idle:730,redline:6000,slip:700,ratios:[10.04,6.47,4.73,3.75,3.04,2.38],shift:[18,34,48,64,84]},
  // Six even beats in two turns. Two cylinders with narrow pipes are quieter.
  sound:{fire:[[0,1],[1/6,.98],[2/6,.99],[3/6,.91],[4/6,.9],[5/6,.97]],width:10,floor:30,peaks:[[350,.9,3],[180,.9,2],[73,1,3]],
    open:[220,.05,500],drive:[.36,.3],clip:1.2,hiss:[500,.10,.0009,.0028],level:[.024,.012,.008],horn:[340,425]},
  ride:{lean:[28,32],quick:8,pull:[4,6],brake:7.6}
};
