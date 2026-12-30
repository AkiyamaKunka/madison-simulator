// All motorcycles of the game, in the order of the list. bikeOf() gives the one
// with this id, and the first one for every id that does not exist.
import {sport} from './motorcycle-sport.js';

export const BIKES=[sport];
export const isBike=id=>BIKES.some(b=>b.id===id);
export const bikeOf=id=>BIKES.find(b=>b.id===id)??sport;
