// The real room client and Friends panel against the real room service, in Node.
// Time and the network are stand-ins, so half a minute passes in a moment.
import assert from 'node:assert/strict';
import {getEventListeners} from 'node:events';
import {registerHooks} from 'node:module';
import {localRooms} from '../server/local.mjs';
import {roomRequest} from '../server/meeting.js';
import {FriendRoom} from '../src/friend-room.js';
import {roomCode,sample,sessionToken,ROOM_PATH} from '../src/room-wire.js';

const hooks=registerHooks({load(url,context,next){
  if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
  if(url.endsWith('/src/interface.js'))return {format:'module',source:'export const icon=()=>"",worldPrivacy=""',shortCircuit:true};
  return next(url,context)
}});
const {Friends}=await import('../src/room-ui.js');
hooks.deregister();

const origin='https://campus.example',endpoint=origin+ROOM_PATH,db=localRooms();
const turn=setImmediate,clients=[],timers=new Map();
let now=1000,count=0;
globalThis.performance={now:()=>now};
globalThis.setTimeout=(fn,ms=0)=>{timers.set(++count,{at:now+ms,fn});return count};
globalThis.setInterval=(fn,ms)=>{timers.set(++count,{at:now+ms,fn,ms});return count};
globalThis.clearTimeout=globalThis.clearInterval=id=>timers.delete(id);
globalThis.location=new URL('file:///game.html');
globalThis.addEventListener=globalThis.removeEventListener=()=>{};
const node=()=>({style:{setProperty(key,value){this[key]=value}},classList:{toggle(){}},dataset:{},
  addEventListener(){},append(){},setAttribute(){},removeAttribute(){},remove(){this.gone=true},querySelector:node});
globalThis.document=Object.assign(new EventTarget(),{hidden:false,querySelector:node,getElementById:node,createElement:node});
globalThis.fetch=async(url,{body})=>{
  const data=JSON.parse(body),who=clients.find(c=>c.room.token===data.token);
  who?.posts.push(now);
  if(who?.offline)throw TypeError('Failed to fetch');
  return roomRequest(new Request(url,{method:'POST',headers:{origin},body}),db,1e6+now)
};
async function run(ms,done){
  const end=now+ms;
  for(;;){
    do await new Promise(turn);while(clients.some(c=>c.room.pending));
    if(done?.())return true;
    let id,next;
    for(const [key,t] of timers)if(t.at<=end&&(!next||t.at<next.at))id=key,next=t;
    if(!next){now=end;return done?.()}
    now=Math.max(now,next.at);
    if(next.ms)next.at+=next.ms;else timers.delete(id);
    next.fn()
  }
}
function join(code,x,{name=''}={}){
  const state={x,z:30,foot:3.55,yaw:0,mode:'walk'},player={forward:0,side:0};
  const me={posts:[],words:[],notes:[],met:[],view:'game',profile:{name,character:''},state,player};
  const read=()=>({state,player,profile:me.profile,paused:me.view!=='game',dance:me.dance});
  const ui=me.ui=new Friends({game:{state,player,world:{}},read,atlas:{setPeers(list){me.pins=list}},
    view:()=>me.view,toast:text=>me.words.push(text)});
  ui.panel.open=false;ui.panel.dataset.name='friends';ui.refresh=()=>{};
  ui.note=text=>me.notes.push(text);ui.meet=async id=>{ui.waiting=null;me.met.push(id)};
  me.room=ui.room=new FriendRoom({code,endpoint,read,change:r=>ui.changed(r)});
  clients.push(me);me.room.start();
  return me
}
function clear(){
  for(const c of clients.splice(0))c.room.end('left');
  timers.clear()
}
const show=on=>{document.hidden=!on;document.dispatchEvent(new Event('visibilitychange'))};

{
  // A hidden tab asks every 7 s. On the way back friends must move at once, also
  // with a menu open, and switching to and fro must not flood the room.
  clear();
  const code=roomCode(),token=sessionToken(),me=join(code,40);
  let seq=0;
  const step=async()=>{
    const frame=sample(++seq,{x:40+seq,z:30,foot:3.55,yaw:0,mode:'walk'},{forward:0,side:0},0,0,false,false);
    const response=await fetch(endpoint,{method:'POST',body:JSON.stringify({code,token,frame})});
    assert.equal(response.status,200)
  };
  await step();await run(2000);
  const at=()=>[...me.room.peers.values()][0].motion.samples.at(-1).x;
  for(const view of ['game','pause','map','photo']){
    me.view=view;await run(1500);
    show(false);await run(15000);
    await step();
    me.posts.length=0;show(true);await run(200);
    assert.equal(at(),40+seq,view+': friends stand still after a return to the tab');
    assert.equal(me.posts.length,1)
  }
  for(const offline of [false,true]){
    me.offline=offline;me.posts.length=0;
    for(let i=0;i<300;i++){show(i%2>0);await run(20)}
    const gaps=me.posts.slice(1).map((t,i)=>t-me.posts[i]);
    assert(gaps.length>5&&Math.min(...gaps)>=160,'requests '+Math.min(...gaps)+' ms apart')
  }
  me.offline=false;await run(9000);
  assert.equal(getEventListeners(document,'visibilitychange').length,1);
  me.ui.leave();
  assert.equal(getEventListeners(document,'visibilitychange').length,0,'a closed room still listens')
}
clear();
console.log('Friends move at once after a return to the tab, and quick switching does not flood the room.');
