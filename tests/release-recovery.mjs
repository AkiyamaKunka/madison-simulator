// Load the actual production entry on both deployment paths. Lose
// its script or stylesheet during a rolling update, then lose both.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {chromium} from 'playwright';

const dir=new URL('../dist/',import.meta.url);
const source=readFileSync(new URL('index.html',dir),'utf8');
const scripts=readdirSync(new URL('assets/',dir)).filter(f=>f.endsWith('.js')&&!f.includes('-worker-'));
assert.equal(scripts.length,1,'An open tab must have all its room and serving code');
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium'});
try{
  for(const [base,loss] of [['/campus/','script'],['/','stylesheet'],['/campus/','both'],['/','image']]){
    const original='https://test.invalid'+base+'?inside=college&start=open-book&mode=walk#invitation';
    const page=await browser.newPage({viewport:{width:390,height:844}});
    const documents=[],errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{window.requestIdleCallback=()=>1});
    await page.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url()),kind=req.resourceType();
      if(url.pathname===base){
        documents.push(url);
        return route.fulfill({contentType:'text/html',body:source})
      }
      if(!url.pathname.startsWith(base))return route.abort();
      if(kind==='image'||(loss==='both'||(kind===loss&&documents.length===1)))
        return route.fulfill({status:404,body:'Missing'});
      if(kind!=='script'&&kind!=='stylesheet')return route.abort();
      return route.fulfill({body:readFileSync(new URL(url.pathname.slice(base.length),dir)),
        contentType:kind==='script'?'text/javascript':'text/css'})
    });
    await page.goto(original,{waitUntil:'commit'});
    await page.waitForSelector(loss==='both'?'#startup-failed[open] button':'#where svg',{timeout:12000});
    await page.waitForLoadState();
    assert.equal(documents.length,loss==='image'?1:2,loss);
    assert.equal(page.url(),original,'Preserve route and fragment, remove retry marker');
    if(documents.length===2)assert(documents[1].searchParams.has('refreshCampus'));
    if(loss!=='both')assert.equal(await page.locator('#startup-failed').count(),0);
    assert.deepEqual(errors,[]);
    console.log(base,loss,documents.length,'page loads');
    await page.close()
  }
}finally{await browser.close()}
