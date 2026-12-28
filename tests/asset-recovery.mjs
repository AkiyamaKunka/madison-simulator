// URL points at a running dev:rooms or preview server, with the normal game enabled.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {asset} from '../src/game-assets.js';

const real=globalThis.fetch;
try{
  for(const status of [404,503,0]){
    let tried=0;
    globalThis.fetch=async(url,opts)=>{
      assert.equal(url,'./art/visitors.bin');
      if(tried++)assert.equal(opts.cache,'reload');
      if(status===0)throw TypeError('Connection lost');
      return new Response('',{status})
    };
    await assert.rejects(()=>asset('art/visitors.bin'),status===0?/Connection lost/:new RegExp(String(status)));
    assert.equal(tried,status===404?1:3)
  }
}finally{globalThis.fetch=real}
if(process.argv.includes('--node'))process.exit(0);
const url=new URL(process.env.URL||'http://127.0.0.1:5174/');
url.searchParams.set('quality','performance');
url.searchParams.set('rt','off');
url.searchParams.set('start','rathskeller');
url.searchParams.set('mode','walk');
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',
  args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
  for(const compact of [true,false]){
    const page=await browser.newPage({viewport:compact?{width:390,height:820}:{width:870,height:526},
      hasTouch:compact,isMobile:compact,deviceScaleFactor:1});
    await page.routeWebSocket(u=>u.protocol==='ws:',()=>{});
    const routes=[
      /\/art\/(?:compact\/)?visitors\.bin$/,
      /\/world\/campus\.gz$/,
      /\/art\/(?:compact\/)?daylight\.webp$/,
      /\/art\/(?:compact\/)?natural\.webp$/
    ];
    const requested=new Map(),counts=[0,0,0,0],errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    let inside=false;
    page.on('request',r=>{
      const path=new URL(r.url()).pathname;
      if(!inside&&path.includes('/inside/'))errors.push('Premature room request '+path);
      if(path.includes('/visitors/'))errors.push('Unexpected individual texture '+path);
      if(/\/(art|world)\//.test(path))requested.set(path,1+(requested.get(path)||0))
    });
    for(const [i,re] of routes.entries())await page.route(re,route=>{
      if(++counts[i]>1)return route.continue();
      return i===2?route.abort('connectionreset'):route.fulfill({status:503,body:'Unavailable'})
    });
    page.setDefaultTimeout(105000);
    await page.goto(url.href);
    const t=Date.now();
    await page.click('#play');
    await page.waitForSelector('#hud:not(.inside) #door:visible');
    assert.deepEqual(counts,[2,2,2,2]);
    assert([...requested.keys()].some(p=>p.endsWith(compact?'/art/compact/visitors.bin':'/art/visitors.bin')));
    const n=[...requested].filter(([path])=>path.endsWith('/visitors.bin')).length;
    assert.equal(n,1);
    const elapsed=Date.now()-t;
    inside=true;
    await page.click('#door');
    await page.waitForSelector('#hud.inside #door:visible');
    await page.keyboard.press('o');
    await page.waitForSelector('#market:visible');
    await page.keyboard.press('Escape');
    await page.click('#door');
    await page.waitForSelector('#hud:not(.inside) #door:visible');
    assert.deepEqual(errors,[]);
    console.log(compact?'phone':'desktop',{elapsed,uniqueRequests:requested.size,recovered:counts.length,visitors:n});
    await page.close()
  }
}finally{await browser.close()}
