// Numbers of the chrome cruiser. Its own are still to come. Until then it
// rides, sounds and looks like the lime sport motorcycle.
import {motorcycle} from './motorcycle-frame.js';
import {sport} from './motorcycle-sport.js';

export const cruiser=motorcycle({...sport,
  id:'cruiser',name:'Harley-Davidson Fat Boy',note:'Dark red and chrome · 2 cylinders',
  color:'#3f1b1a',load:()=>import('./motorcycle-cruiser-model.js')});
