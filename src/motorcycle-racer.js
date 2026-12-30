// Numbers of the white sport motorcycle. Its own are still to come. Until then it
// rides, sounds and looks like the lime sport motorcycle.
import {motorcycle} from './motorcycle-frame.js';
import {sport} from './motorcycle-sport.js';

export const racer=motorcycle({...sport,
  id:'racer',name:'BMW S 1000 RR',note:'White, blue and red · 4 cylinders',
  color:'#2459a8',load:()=>import('./motorcycle-racer-model.js')});
