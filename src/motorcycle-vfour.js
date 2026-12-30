// Numbers of the red sport motorcycle. Its own are still to come. Until then it
// rides, sounds and looks like the lime sport motorcycle.
import {motorcycle} from './motorcycle-frame.js';
import {sport} from './motorcycle-sport.js';

export const vfour=motorcycle({...sport,
  id:'vfour',name:'Ducati Panigale V4 R',note:'Red · 4 cylinders in a V',
  color:'#b3201a',load:()=>import('./motorcycle-vfour-model.js')});
