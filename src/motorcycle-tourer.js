// Numbers of the touring motorcycle. Its own are still to come. Until then it
// rides, sounds and looks like the lime sport motorcycle.
import {motorcycle} from './motorcycle-frame.js';
import {sport} from './motorcycle-sport.js';

export const tourer=motorcycle({...sport,
  id:'tourer',name:'Honda Gold Wing',note:'Candy red · 6 cylinders',
  color:'#8a1226',load:()=>import('./motorcycle-tourer-model.js')});
