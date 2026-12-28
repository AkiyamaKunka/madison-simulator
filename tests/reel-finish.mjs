// Recreate the in-game sound mix against rendered player telemetry. This
// avoids recording the length of the graphics driver's offline render time.
// Requires the same Vite dev server as reel.mjs, ffmpeg, and Chromium.
import {launch} from './screen.mjs';
import {shots} from './reel-path.mjs';
import {mkdirSync,readFileSync,writeFileSync,copyFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {strict as assert} from 'node:assert';

const dir=resolve(process.env.OUT||'../scratch/reel');
const dest=resolve(process.env.FILM||'../Autumn-in-Madison.mp4');
const order=process.argv.length>2?process.argv.slice(2):shots.map(s=>s.id);
const frames=[],image=join(dir,'sequence');
mkdirSync(image,{recursive:true});
let rate,width,height;
for(const name of order){
  const track=join(dir,name);
  const {shot,W,H,fps,n,measures,pilot}=JSON.parse(readFileSync(join(track,'track.json'),'utf8'));
  if(!rate){rate=fps;width=W;height=H}
  assert(!pilot);assert.equal(name,shot.id);assert.equal(rate,fps);
  assert.equal(W,width);assert.equal(H,height);assert.equal(measures.length,n);
  for(let i=0;i<n;i++){
    const data=measures[i];
    assert.equal(data.k,i);assert.equal(data.gl,0);
    copyFileSync(join(track,String(i).padStart(4,'0')+'.jpg'),join(image,String(frames.length).padStart(5,'0')+'.jpg'));
    frames.push({x:data.x,z:data.z,step:data.step,speed:data.speed,mode:shot.bike?'bike':'walk',
      bell:!!shot.bike&&i===Math.round(1.3*fps)});
  }
}
const seconds=frames.length/rate;
const snd=join(dir,'ambient.s16le');
const {browser,page,errors}=await launch(840,480);
try{
  await page.waitForFunction(()=>window.tour,null,{timeout:60000});
  const recording=await page.evaluate(async({frames,rate,seconds})=>{
    const {Outdoors}=await import('/src/audio.js');
    const {file,random}=await import('/src/geo.js');
    const audio=new Outdoors(tour.game.world,true);
    const ac=new OfflineAudioContext(2,Math.round(seconds*48000),48000);
    let now=0;
    audio.ctx={
      get currentTime(){return now},
      createGain:()=>ac.createGain(),
      createBufferSource:()=>{
        const src=ac.createBufferSource(),start=src.start.bind(src);
        src.start=(when,offset,len)=>start(now+when,offset,len);
        return src
      }
    };
    audio.mix=ac.createGain();
    const fade=ac.createGain();fade.connect(ac.destination);audio.mix.connect(fade);
    fade.gain.setValueAtTime(0,0);
    fade.gain.linearRampToValueAtTime(1,Math.min(.56,seconds*.2));
    fade.gain.setValueAtTime(1,Math.max(seconds-.78,seconds*.7));
    fade.gain.linearRampToValueAtTime(0,seconds);
    await Promise.all(['steps','bell','bike','lake','grove'].map(async key=>{
      const src=await fetch(await file('sound/'+key+'.mp3'));
      audio.buffers[key]=await ac.decodeAudioData(await src.arrayBuffer());
      if(key==='steps'||key==='bell')return;
      const loop=ac.createBufferSource();
      loop.loop=true;loop.buffer=audio.buffers[key];
      const amp=ac.createGain();amp.gain.value=0;
      loop.connect(amp);amp.connect(audio.mix);loop.start();
      audio.tracks[key]={source:loop,gain:amp.gain};
    }));
    audio.mode('game');
    const initial=Math.random;
    try{
      Math.random=random(695);
      for(let i=0;i<frames.length;i++){
        const item=frames[i];now=i/rate;
        audio.update(item);
        if(item.step)audio.step(false);
        if(item.bell)audio.ring();
      }
    }finally{Math.random=initial}
    const buf=await ac.startRendering(),L=buf.getChannelData(0),R=buf.getChannelData(1);
    const pcm=new Int16Array(buf.length*2);
    let peak=0,energy=0;
    for(let i=0;i<buf.length;i++){
      peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]));
      energy+=L[i]*L[i]+R[i]*R[i];
    }
    const gain=Math.min(.856/peak,.046/Math.sqrt(energy/pcm.length));
    for(let i=0;i<buf.length;i++){
      pcm[i*2]=Math.round(L[i]*gain*32767);
      pcm[i*2+1]=Math.round(R[i]*gain*32767)
    }
    const bytes=new Uint8Array(pcm.buffer);
    let s='';
    for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return {b:btoa(s),gain,peak,samples:buf.length};
  },{frames,rate,seconds});
  assert.deepEqual(errors,[]);
  const {b,...meters}=recording;console.log({width,height,seconds,rate,...meters});
  assert(meters.peak>0&&isFinite(meters.gain));
  writeFileSync(snd,Buffer.from(b,'base64'))
}finally{await browser.close()}
const display=Number(process.env.ENCODE_WIDTH)||width;
const scale=`scale=${display}:-2:flags=lanczos:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p`;
const movie=join(dir,'tour.mp4');
execFileSync('ffmpeg',['-loglevel','error','-y','-framerate',String(rate),'-i',join(image,'%05d.jpg'),
  '-f','s16le','-ar','48000','-ac','2','-i',snd,'-vf',scale,'-c:v','libx264','-crf','15','-preset','slow',
  '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv',
  '-t',String(seconds),'-c:a','aac','-b:a','192k','-movflags','+faststart',
  '-metadata','title=Autumn in Madison','-metadata','comment=Captured frame by frame from the game. Playback speed is independent of device frame rate.',movie],{stdio:'inherit'});
const film=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_streams',movie]));
assert.equal(+film.streams[0].nb_frames,frames.length);
assert.equal(film.streams[1].codec_type,'audio');
copyFileSync(movie,dest);console.log('Wrote',dest);

