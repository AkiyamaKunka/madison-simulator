// Use a dedicated Go server and Vite with VITE_WORLD_URL set (see README).
// One full WebGL game and one independent lightweight browser client.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';

const url=new URL(process.env.URL||'http://127.0.0.1:5173/');
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage','--disable-background-timer-throttling',
    '--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding']});
try{
  const game=await browser.newPage({viewport:{width:800,height:540}});
  const other=await browser.newPage();
  const errors=[],sockets=[];
  for(const p of [game,other]){
    p.setDefaultTimeout(90000);
    p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
    p.on('websocket',ws=>{if(ws.url().endsWith('/api/world/v1'))sockets.push(ws)})
  }
  await game.goto(new URL('?quality=performance&rt=off&start=terrace&mode=walk',url).href);
  await game.click('#play');
  await game.waitForSelector('#hud:not([hidden])');
  await game.keyboard.press('v');
  await game.waitForSelector('[data-room="world"]');
  assert.equal(sockets.length,0);
  await game.click('[data-room="world"]');
  await game.waitForFunction(()=>tour.friends.room.status==='live');
  assert.equal(await game.locator('.room-size b').textContent(),'1 online');
  assert.equal(await game.locator('#friend-link,[name="direct"]').count(),0);
  const state=await game.evaluate(()=>{
    const {x,z,foot,yaw}=tour.state;
    return {x:x+3,z,foot,yaw,mode:'walk'}
  });
  await other.goto(new URL('src/world.js',url).href);
  await other.evaluate(async state=>{
    const {World,worldEndpoint}=await import('/src/world.js');
    window.data={state,player:{forward:0,side:0}};
    window.room=new World({endpoint:worldEndpoint(location),read:()=>data,change:()=>{}});
    room.start()
  },state);
  await other.waitForFunction(()=>room.peers.size===1);
  await game.waitForFunction(()=>document.querySelector('.room-size small').textContent==='1 nearby');
  assert.equal(await game.locator('[data-room="meet"]').count(),0);
  await game.click('[data-room="wave"]');
  await other.waitForFunction(()=>[...room.peers.values()][0]?.motion.samples.at(-1).greeting===1);
  await game.waitForFunction(()=>tour.friends.company?.records.size===1);
  await other.evaluate(()=>{data.state.mode='bike';room.wave()});
  await game.waitForFunction(()=>[...tour.friends.records.values()][0]?.greeting===1&&
    [...tour.friends.company.records.values()][0]?.mode==='bike');
  console.log('Explicit join, nearby avatar, waves and bike rendering passed');
  await other.evaluate(()=>data.state.x+=220);
  await game.waitForFunction(()=>!tour.friends.records.size&&!tour.friends.company.records.size);
  await other.evaluate(()=>data.state.x-=220);
  await game.waitForFunction(()=>tour.friends.records.size===1);
  await other.evaluate(()=>data.interior=1);
  await game.waitForFunction(()=>!tour.friends.records.size);
  await other.evaluate(()=>data.interior=0);
  await game.waitForFunction(()=>tour.friends.records.size===1);
  const previous=await other.evaluate(()=>{room.socket.close();return room.id});
  await other.waitForFunction(id=>room.id&&room.id!==id&&room.peers.size===1,previous);
  await game.keyboard.press('v');
  await game.click('[data-room="leave"]');
  await other.waitForFunction(()=>room.online===1&&!room.peers.size);
  await other.evaluate(()=>room.leave());
  assert.equal(await game.locator('.friend-label').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Range, re-entry, reconnect and Go offline passed')
}finally{await browser.close()}
