// Offline frame grab from the unmodified development renderer. Frame rate in
// the finished video is set here, independent of GPU throughput during capture.
// PILOT=1 saves three frames per shot for reviewing the route before recording.
import {launch} from './screen.mjs';
import {shots} from './reel-path.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import {strict as assert} from 'node:assert';
const W=+process.env.WIDTH||1536,H=+process.env.HEIGHT||864;
const fps=+process.env.FPS||24,quality=process.env.Q||'2';
const out=process.env.OUT||'../scratch/reel';
const pilot=process.env.PILOT==='1',warm=+(process.env.WARM??4);
const names=process.argv.slice(2);
const {browser,page,errors}=await launch(W,H);
try{
  await page.waitForFunction(()=>window.tour,null,{timeout:60000});
  await page.evaluate(async()=>{
    const {begin,move}=await import('/tests/reel-path.mjs');
    const {game:g,settings}=tour;
    window.setClip=async(shot,quality,warm)=>{
      if(g.light.afternoon!==!!shot.late){
        settings.afternoon=!!shot.late;await g.setAfternoon(settings.afternoon)
      }
      settings.quality=quality;
      g.relocate(begin(g.player,shot));g.time=shot.time;
      g.render(0,{force:true});
      for(let i=0;i<warm;i++)g.render(0);
      let previous=0,step=false;
      g.player.audio={step(){step=true}};
      window.takeFrame=(k,fps,sample)=>{
        step=false;
        if(k>0)move(g.player,shot,k-1,fps);
        if(!sample)return null;
        // A WebGL canvas can be cleared between presentation and the next
        // browser task. Read it synchronously in the draw task, even at t=0.
        g.render((k-previous)/fps);
        previous=k;
        const jpeg=g.canvas.toDataURL('image/jpeg',.984);
        const {x,z,yaw,pitch,foot}=g.state;
        return {width:g.canvas.width,height:g.canvas.height,jpeg,x,z,yaw,pitch,foot,step,speed:g.player.speed,
          gl:g.renderer.getContext().getError(),time:g.time,vertices:g.renderer.info.render.triangles}
      }
    }
  });
  for(const shot of shots){
    if(names.length&&!names.includes(shot.id))continue;
    const dir=out+'/'+shot.id;
    const n=Math.round(shot.seconds*fps);
    mkdirSync(dir,{recursive:true});
    const measures=[];
    console.log('Preparing',shot.id,{W,H,fps,n,quality,warm});
    await page.evaluate(({shot,quality,warm})=>window.setClip(shot,quality,warm),{shot,quality,warm});
    const clock=performance.now();
    for(let k=0;k<n;k++){
      const sample=!pilot||k===0||k===Math.floor(n/2)||k===n-1;
      const frame=await page.evaluate(({k,fps,sample})=>window.takeFrame(k,fps,sample),{k,fps,sample});
      if(!frame)continue;
      const {jpeg,...data}=frame;
      assert.equal(data.gl,0);assert.equal(data.width,W);assert.equal(data.height,H);
      assert.deepEqual(errors,[]);
      measures.push({k,...data});
      assert(jpeg.length>W*H*.049,'Unexpectedly blank capture '+shot.id+' #'+k);
      writeFileSync(dir+'/'+String(k).padStart(4,'0')+'.jpg',Buffer.from(jpeg.split(',')[1],'base64'));
      if(pilot||k%12===0||k===n-1){
        console.log(shot.id,k,(.001*(performance.now()-clock)).toFixed(2)+' s',data.x.toFixed(2),data.z.toFixed(2),data.foot.toFixed(2),data.vertices);
        writeFileSync(dir+'/track.json',JSON.stringify({shot,W,H,fps,n,quality,pilot,measures}))
      }
    }
  }
}finally{await browser.close()}

