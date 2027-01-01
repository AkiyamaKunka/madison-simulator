// The Bakke from the inside. After a change to the plan or the fixtures, run
// node scripts/venue-bake.mjs src/bakke-room.js public/inside/bakke.bin
import {openVenue} from './venue-visit.js';
import {furnish} from './bakke-fixtures.js';
import {plan} from './bakke-plan.js';
export {furnish,plan};
export const createBakke=options=>openVenue({plan,furnish},{...options,bake:'inside/bakke.bin'});
