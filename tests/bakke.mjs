// Run with node tests/bakke.mjs. Every open room of the Bakke can be reached on
// foot, the gates matter, and links, door, directory and baked light fit.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {Campus} from '../src/geo.js';
import {Terrace} from '../src/terrace.js';
import {Street} from '../src/street.js';
import {DirectoryIndex,resolveDestination} from '../src/destinations.js';
import {LEVELS,arrivals,bakke,door,floor} from '../src/bakke-place.js';
import {furnish,plan} from '../src/bakke-room.js';
import {posts,ways} from '../src/bakke-plan.js';
import {elevatorStops,findSite,validateInterior} from '../src/indoor-sites.js';
import {stepHeight} from '../src/indoor-level.js';
import {assemble} from '../src/venue-build.js';
import {decodeLight} from '../src/venue-light.js';

const model=assemble({plan,furnish}),{walk}=model,site=findSite(5);
const room=validateInterior({...site,...walk.visit()}),step=.45;
assert.deepEqual(plan.levels.map(l=>l.y),LEVELS);
// Walk everywhere from the front door on a grid.
function explore(shut=()=>false){
  const [u0,v0]=walk.inside(room.spawn.x,room.spawn.z),seen=new Set(['0 0 2']),queue=[[0,0,room.spawn.y]],areas={};
  const to=(u,v,y)=>{const p=walk.point(u,v);return shut(u,v)?null:stepHeight(room,p.x,p.z,.224,y)};
  while(queue.length){
    const [i,j,y]=queue.pop(),p=walk.point(u0+i*step,v0+j*step),name=room.areaAt(p.x,p.z,y);
    (areas[name]??=new Set).add(Math.round((y-floor)/LEVELS[1]));
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
      // Stairs take shorter steps than floors.
      const go=n=>{let h=y;for(let k=1;k<=n&&h!==null;k++)h=to(u0+(i+a*k/n)*step,v0+(j+b*k/n)*step,h);return h};
      const next=go(2)??go(4);
      const key=(i+a)+' '+(j+b)+' '+Math.round(next);
      if(next!==null&&!seen.has(key)){seen.add(key);queue.push([i+a,j+b,next])}
    }
  }
  return areas
}
const areas=explore();
const free=['Entrance','Lobby','Shake Smart','Ice rink lobby','Sub-Zero Ice Center','Courts 1 and 2'];
const members={Atrium:0,'Strength floor':0,Powerlifting:0,'West hall':0,'East hall':0,'Cove Pool':0,'Courts 3 and 4':0,'Floor 2 gallery':1,
  'Fitness floor':2,Turf:2,Halo:2,'Mt. Mendota climbing wall':2,'Courts 5 to 8':2,'Track and lake view':3,Orbit:3,'Running track':3};
for(const name of free)assert(areas[name]?.has(0),'no way to '+name);
for(const [name,level] of Object.entries(members))assert(areas[name]?.has(level),'no way to '+name);
// With the gates shut only the public side is left. A dead end beside the
// welcome desk counts as atrium.
const gate=Object.keys(explore((u,v)=>v<-19&&v>-20.4&&u>posts[0]-.1&&u<posts.at(-1)+.1));
assert.deepEqual(gate.filter(name=>name in members&&name!=='Atrium'),[],'a way around the gates');
for(const name of free)assert(gate.includes(name),name+' needs no ticket');

for(const w of ways)assert(w.cuts>0,'a passage without a wall at '+w.u+' '+w.v);
for(const p of [room.spawn,...room.exits,...arrivals])assert(!room.blocked(p.x,p.z,.3,p.y),'blocked at '+(p.id||'the door'));
const named=Object.fromEntries(arrivals.map(p=>[p.id,room.areaAt(p.x,p.z,p.y)]));
for(const [id,name] of [['rink','Sub-Zero Ice Center'],['court-1','Courts 1 and 2'],['court-3','Courts 3 and 4'],['pool','Cove Pool'],
  ['gallery','Floor 2 gallery'],['halo','Halo'],['orbit','Orbit'],['turf','Turf'],['court-5','Courts 5 to 8'],['climbing','Mt. Mendota climbing wall']])
  assert.equal(named['bakke-'+id],name);
// One elevator stops at all four floors.
const lift=room.elevators.filter((e,i,all)=>all.findIndex(o=>o.y===e.y)===i);
assert.equal(lift.length,4);
for(const e of lift)assert.equal(elevatorStops(room,{...e,foot:e.y}).length,3);
for(const e of room.elevators)assert(!room.blocked(e.arrive.x,e.arrive.z,.3,e.arrive.y));

// The front door on the campus map: room to stand, and the building ahead.
const load=name=>gunzipSync(readFileSync(new URL('../public/world/'+name+'.gz',import.meta.url))),h=load('height');
const world=new Campus(JSON.parse(load('campus')),new Int16Array(h.buffer,h.byteOffset,h.byteLength/2)),light={solid:new T.ShaderMaterial(),u:{}};
new Terrace(new T.Scene(),world,light);new Street(new T.Scene(),world,light);
assert(!world.collide(door.x,door.z,.415));assert(Math.abs(world.floor(door.x,door.z)-floor)<.1);
assert(world.collide(door.x,door.z-2,.4),'no building ahead');
assert.equal(resolveDestination('bakke'),bakke);
const directory=new DirectoryIndex();
for(const query of ['bakke','ice rink','climbing','gym','Shake Smart','Cove Pool','running track','1976 Observatory Drive'])
  assert.equal(directory.search(query)[0]?.place.id,'bakke',query);

const file=readFileSync(new URL('../public/inside/bakke.bin',import.meta.url));
assert(file.length<7e5&&model.vertices<33e4,'keep it light');
decodeLight(model,gunzipSync(file));
console.log('Bakke passed · '+Object.keys(areas).length+' areas · '+model.vertices+' vertices')
