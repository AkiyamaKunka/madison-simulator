// Run with node tests/nick-inside.mjs. The Nick from the street door to the
// track: every open room on foot, the elevator, links, map, light and badminton.
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {INDOORS,clearWalk,elevatorStops,entrance,findSite,nearestDoor,stepOut,validateInterior} from '../src/indoor-sites.js';
import {stepHeight} from '../src/indoor-level.js';
import {IndoorMap} from '../src/indoor-map.js';
import {arrivals,court7,floor,heights,inside,street} from '../src/nick-site.js';
import {furnish,plan} from '../src/nick-room.js';
import {assemble} from '../src/venue-build.js';
import {decodeLight} from '../src/venue-light.js';
import {Player} from '../src/player.js';

const site=INDOORS.find(s=>s.slug==='nick'),model=assemble({plan,furnish}),{walk}=model;
const room=validateInterior({...site,...walk.visit()});
assert.equal(site.id,6);assert(INDOORS.every(s=>s===site||s.id!==6));
assert.deepEqual(walk.levels.map(l=>l.y),heights.map(y=>floor+y));

// Walk through the building in steps of .1 m. Nothing but stairs and ramps
// joins the floors, so this finds a closed door as well as a missing step.
const GRID=.4,seen=new Map(),queue=[],areas=new Map();
const key=(i,j,y)=>i+' '+j+' '+Math.round(y*2);
function visit(i,j,y){
  for(const d of [-1,0,1])if(seen.has(i+' '+j+' '+(Math.round(y*2)+d)))return;
  const q=[i,j,y];seen.set(key(i,j,y),q);queue.push(q)
}
const ground=(x,z)=>[room.spawn.x+x*GRID,room.spawn.z+z*GRID];
visit(0,0,room.spawn.y);
for(let n=0;n<queue.length;n++){
  const [i,j,y]=queue[n],[x,z]=ground(i,j);
  const area=room.areaAt(x,z,y);areas.set(area,(areas.get(area)||0)+GRID*GRID);
  const [u,v]=walk.inside(x,z);
  assert(u>-4&&u<122&&v>-1&&v<62,'left the building at '+[u,v,y]);
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
    let h=y;
    for(let k=1;k<=4&&h!==null;k++)h=stepHeight(room,x+a*.1*k,z+b*.1*k,.224,h);
    if(h!==null)visit(i+a,j+b,h)
  }
}
if(process.env.SHOW)console.log([...areas].map(([n,m])=>n+' '+Math.round(m)).join('\n'));
const reached=p=>queue.some(([i,j,y])=>{const [x,z]=ground(i,j);return Math.hypot(x-p.x,z-p.z)<.6&&Math.abs(y-p.y)<.3});
for(const p of [...arrivals.map(a=>({name:a.id,...a})),...room.elevators.map(e=>({name:e.label,...e.arrive})),{name:'Court 7',...court7}]){
  assert(!room.blocked(p.x,p.z,.3,p.y),p.name+' is blocked');
  assert(Math.abs(room.floorAt(p.x,p.z,p.y)-p.y)<.01,p.name+' is not on the floor');
  assert(reached(p),'no way on foot to '+p.name)
}
for(const [name,least] of Object.entries({Lobby:120,'Level 1 fitness':500,'Power House':250,'Revolution Studio':80,'Courts 1 and 2':700,'Pool stands':100,
  'Level 2 fitness':500,'Momentum Studio':80,'Level 3 fitness':600,Turf:80,'Courts 3 to 6':1500,'Courts 7 and 8':700,'Spark Studio':80,'Balance Studio':80,
  'Level 4 track':800,'Racquetball, west':50,'Racquetball, east':50,'Elevation Studio':80,'Sprint ramp':15}))assert(areas.get(name)>least,name+': '+Math.round(areas.get(name)||0)+' m²');

// The street lies lower than Level 1, and so does the lobby at its doors.
const s={mode:'walk'},player=new Player({},s,{step(){}},()=>{});
assert(player.enter(room,room.spawn));assert.equal(s.foot,floor+street);

// The doors: in from West Dayton Street and back out to the same place.
const door=site.entries[0];
assert.equal(entrance({x:door.x,z:door.z,mode:'walk'}).site.id,6);
assert(!entrance({x:94,z:683.3,mode:'walk'}),'badminton alone at its stop on the map');
assert.equal(nearestDoor(room.exits,room.spawn,4),0);
const out=stepOut(site,0);assert(Math.hypot(out.x-door.x,out.z-door.z)<3);
assert.equal(findSite('nick','track').arrival.id,'track');assert.equal(findSite('nick').slug,'nick');
assert.equal(site.play.id,'badminton');assert.equal(room.areaAt(court7.x,court7.z,court7.y),'Courts 7 and 8');
// The elevator stops at all five floors.
for(const e of room.elevators)assert(elevatorStops(room,{...e,foot:e.y}).length===4,e.label);
const map=new IndoorMap(room);
assert.deepEqual(heights.map(y=>map.levels[map.level(floor+y)].mark??map.levels[map.level(floor+y)].name).length,5);
assert(!clearWalk(room,walk.pose(60,12,0,0,1),walk.pose(60,20,0,0,1)),'glass between fitness and pool');

// The baked light belongs to this plan and stays small.
const file=new URL('../public/inside/nick.bin',import.meta.url);
assert(statSync(file).size<700e3);assert(model.vertices<250e3,model.vertices+' vertices');
decodeLight(model,gunzipSync(readFileSync(file)));
console.log('The Nick passed ·',Math.round([...areas.values()].reduce((a,b)=>a+b)),'m² on foot ·',model.vertices,'vertices')
