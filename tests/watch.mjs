// Run without a video decoder on CI. Verify that every shot maps to a
// playable pin, including when seeking or replaying in older browsers.
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {resolveDestination} from '../src/destinations.js';
import {findSite} from '../src/indoor-sites.js';
import {VENUES} from '../src/dining.js';

const read=path=>readFileSync('docs/watch/'+path,'utf8');
const film=read('index.html');
for(const asset of ['watch.js','watch.css','terrace.jpg','sounds.vtt','madverse.mp4']){
  assert(film.includes('"'+asset+'"')&&statSync('docs/watch/'+asset).size>0,asset)
}
assert(!readFileSync('index.html','utf8').includes('madverse.mp4'));
const shots=[
  [0,'terrace'],[50,'bascom'],[126,'redgym'],
  [194,'rathskeller','walk',{inside:'union'}],
  [234,'open-book','walk',{inside:'college'}],
  [276,'steps'],[318,'lakeshore','bike'],
  [385,'mendota','walk',{fish:'1'}],
  [566,'terrace','sail'],[655,'mendota']
];
for(const modern of [false,true]){
  const events={},video={currentTime:0,addEventListener:(name,cb)=>events[name]=cb};
  if(modern)video.requestVideoFrameCallback=cb=>events.frame=cb;
  const visit={setAttribute(){}},place={};
  const document={querySelector:()=>video,getElementById:id=>id==='visit'?visit:place};
  runInNewContext(read('watch.js'),{document,URLSearchParams});
  const page='https://example.org/campus/watch/?room=test#invite';
  function check([start,id,mode='walk',extra]){
    const url=new URL(visit.href,page);
    assert.equal(url.pathname,'/campus/');
    assert.equal(url.hash,'');
    assert.deepEqual(Object.fromEntries(url.searchParams),{
      start:id,mode,light:start>=318?'afternoon':'morning',...extra
    });
    assert(place.textContent&&resolveDestination(id,VENUES));
    if(extra?.inside)assert(findSite(extra.inside))
  }
  check(shots[0]);
  let index=0;
  for(let i=0;i<720;i++){
    if(i===shots[index+1]?.[0])index++;
    video.currentTime=i/24;
    if(modern)events.frame(0,{mediaTime:video.currentTime});
    else events.timeupdate();
    check(shots[index])
  }
  for(const scene of shots.slice().reverse()){
    video.currentTime=scene[0]/24;
    events.seeked();
    check(scene)
  }
}
console.log('Checked 720 film frames and 10 linked scenes with both video APIs');
