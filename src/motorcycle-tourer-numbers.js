// Numbers of the red touring motorcycle. Its shapes are in motorcycle-tourer-body.js.
import {RAD} from './geo.js';

export const tourer={
  id:'tourer',name:'Honda Gold Wing',note:'Candy red · 6 cylinders',
  color:'#8a1226',
  size:{length:2.615,width:.905,height:1.43,wheelbase:1.695,seat:.745,rake:30.5*RAD,lock:30*RAD},
  nose:1.17,tail:1.45,
  wheels:{front:{y:.319,z:.8475,r:.319,w:.065},rear:{y:.314,z:-.8475,r:.314,w:.1}},
  trail:.109,
  grips:[[.307,1.066,.140],[.420,1.042,.075]],
  pegs:[[.226,.2435,-.05],[.350,.2585,-.05]],pegRadius:.012,
  lever:[[.262,1.062,.220],[.318,1.048,.226],[.386,1.033,.206],[.443,1.0225,.180]],
  mirrorsOnBars:false,
  eye:{y:1.47,z:-.22},
  pose:{hips:[0,.81,-.37],lean:.05,foot:[.265,.345,-.09],toe:[0,.12],knee:.1,rest:[.36,.083,-.20],kneeRest:.2,hand:[.3585,1.107,.0325],arm:.30}
};
