import assert from 'node:assert/strict';
import {VENUES,PRODUCTS,VENUE_BY_ID} from '../src/dining.js';
import {Pocket,nearbyCounter,dollars,reward} from '../src/pocket.js';
import {PLACES} from '../src/places.js';
const cash=new Pocket();
const start=cash.balance,order=new Map([['brats/curds',1],['brats/tourist',2]]);
const brats=VENUE_BY_ID.get('brats');
assert.equal(cash.cost(order),6500);
assert.equal(cash.purchase(order,brats),'age');assert.equal(cash.balance,start);
assert.equal(cash.purchase(order,VENUES[0],true),'away');assert.equal(cash.bag.size,0);
assert.equal(cash.purchase(order,brats,true),'ok');assert.equal(cash.balance,0);
assert.equal(cash.purchase(order,brats,true),'funds');assert.equal(cash.bag.get('brats/tourist'),2);
assert(!cash.use('brats/tourist'));
assert(cash.use('brats/tourist',true));assert.equal(cash.bag.get('brats/tourist'),1);
assert.equal(dollars(cash.balance),'$0.00');
assert(cash.discover(PLACES[0].id));assert.equal(cash.balance,reward);
assert(!cash.discover(PLACES[0].id));assert(!cash.discover('fake'));
assert.equal(cash.balance,reward);assert(cash.replenish());assert.equal(cash.balance,start);
const loaded=new Pocket(JSON.parse(JSON.stringify(cash.save())));
assert.deepEqual(cash,loaded);
const store=VENUE_BY_ID.get('book-store'),tee=new Map([['book-store/tee',1]]);
assert.equal(loaded.purchase(tee,store),'ok');
const after=loaded.balance;
assert.equal(loaded.purchase(tee,store),'owned');assert(!loaded.use('book-store/tee'));
assert.equal(loaded.balance,after);
assert.equal(new Pocket({balance:NaN,bag:{bad:1},visited:'wrong'}).balance,start);
for(const n of [1.2,0,-1,10,undefined,Infinity])assert.equal(cash.purchase(new Map([['brats/red',n]]),brats),'empty');
for(const s of VENUES){
  assert.equal(nearbyCounter({...s,mode:'walk'}),s);
  assert.equal(nearbyCounter({...s,mode:'sail'}),null);
  assert.equal(nearbyCounter({...s,mode:'walk'},{counters:[]}),null);
  assert.equal(nearbyCounter({x:1,z:2,mode:'walk'},{counters:[{id:s.id,x:1,z:2}]}),s);
}
for(const [key,{site,item}] of PRODUCTS){
  const p=new Pocket();
  assert.equal(p.purchase(new Map([[key,1]]),site,true),'ok',key);
  assert.equal(p.balance,start-item.cents);
  assert.equal(p.use(key,true),item.type!=='goods');
  assert(p.bag.size===(item.type==='goods'?1:0))
}
console.log('All '+PRODUCTS.size+' products validated with store distance, balance, packing, use and reloading.');
