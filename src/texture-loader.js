import {sheets,packSheets} from './atlas-pixels.js';
import {openModule} from './module-worker.js';
import {asset,imageFromBlob} from './game-assets.js';

async function threaded(source,side,downloads){
  const {worker,url}=openModule(source,'Campus textures');
  let timer,running=true;
  try{
    return await new Promise((resolve,reject)=>{
      worker.onerror=e=>{e.preventDefault?.();reject(Error(e.message))};
      worker.onmessageerror=()=>reject(Error('Unable to transfer textures'));
      worker.onmessage=({data})=>{
        if(data.error)reject(Error(data.error));
        else resolve(data)
      };
      worker.postMessage({side,limit:navigator.hardwareConcurrency>=4?3:2});
      let sent=0;
      // Dispatch each sheet as it becomes available. Start the timeout
      // only when the last network request has actually completed.
      for(const [index,request] of downloads.entries()){
        request.then(blob=>{
          if(!running)return;
          worker.postMessage({index,blob});
          if(++sent===sheets.length)
            timer=setTimeout(()=>reject(Error('Texture worker timed out')),30000)
        }).catch(reject)
      }
    })
  }finally{
    running=false;
    clearTimeout(timer);
    worker.terminate();
    if(url)URL.revokeObjectURL(url)
  }
}

export async function loadSheets(compact,source=null){
  const side=compact?256:512;
  const downloads=sheets.map(key=>asset((compact?'art/compact/':'art/')+key+'.webp',r=>r.blob()));
  if(source&&typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&typeof createImageBitmap==='function'){
    try{
      const data=await threaded(source,side,downloads);
      return {...data,threaded:true}
    }catch{/* Older WebKit and blocked workers use the same downloaded bytes. */}
  }
  const {copy,data}=packSheets(side,document.createElement('canvas'));
  const blobs=await Promise.all(downloads);
  for(const [i,blob] of blobs.entries()){
    copy(await imageFromBlob(blob),i)
  }
  return {...data,threaded:false}
}
