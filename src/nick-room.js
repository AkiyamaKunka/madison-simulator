// Walk through the Nicholas Recreation Center: courts, fitness floors, studios,
// pool and track. After a change here or in the plan, bake the light again:
// node scripts/venue-bake.mjs src/nick-room.js public/inside/nick.bin
import {openVenue} from './venue-visit.js';
import {plan} from './nick-plan.js';
import {furnish} from './nick-shell.js';
export {plan,furnish};
export const createNick=options=>openVenue({plan,furnish},{...options,bake:'inside/nick.bin'});
