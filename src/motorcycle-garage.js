// All motorcycles of the game, in the order of the list. bikeOf() gives the one
// with this id, and the first one for every id that does not exist.
import {sport} from './motorcycle-sport.js';
import {tourer} from './motorcycle-tourer.js';
import {vfour} from './motorcycle-vfour.js';
import {racer} from './motorcycle-racer.js';
import {cruiser} from './motorcycle-cruiser.js';

export const BIKES=[sport,tourer,vfour,racer,cruiser];
export const isBike=id=>BIKES.some(b=>b.id===id);
export const bikeOf=id=>BIKES.find(b=>b.id===id)??sport;
