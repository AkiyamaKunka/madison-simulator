/** Render four views of sixteen live tree models. The same colour, bark,
 * leaf and sun shaders used in the tour are used for the distant canopy. */
import {chromium} from 'playwright';
import {createServer} from 'vite';
import {writeFileSync} from 'node:fs';
const local=await createServer({configFile:false,server:{host:'127.0.0.1',port:5288,strictPort:false,hmr:false},logLevel:'error'});
await local.listen();
const base=local.resolvedUrls.local[0];
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader']});
try{
  const page=await browser.newPage();
  page.on('console',m=>console.log(m.text().slice(0,580)));
  page.on('pageerror',e=>console.error(e));
  await page.route('**/baker.html',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset=UTF-8>'}));
  await page.goto(base+'baker.html');
  const afternoon=process.argv.includes('--afternoon');
  const {image,meta}=await page.evaluate(async afternoon=>{
    const T=await import('/scripts/three.mjs');
    const {loadPalette,Light}=await import('/src/light.js');
    const {identity,stand,initPlants}=await import('/src/foliage.js');
    const {updateCanopy}=await import('/src/near-canopy.js');
    const {release}=await import('/src/mesh.js');
    const renderer=new T.WebGLRenderer({alpha:true,preserveDrawingBuffer:true,antialias:true});
    const frame=256,canvas=document.createElement('canvas');canvas.width=canvas.height=frame*8;
    const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';
    renderer.setSize(414,414,false);
    renderer.setClearColor(0,0);
    const light=new Light(renderer,await loadPalette(false,afternoon),1);
    await initPlants(light,false);
    light.u.haze.value=0;
    const scene=new T.Scene();
    const w={altitude:()=>0};
    const height=14.4;
    const samples=[],meta=[];
    for(let species=0;species<4;species++){
      for(let id=33+species*811;samples.length<(species+1)*4;id+=23){
        const t=[0,0,height,species===3?1:0];t.id=id;
        const d=identity(t);
        if(d.species!==species)continue;
        if(species!==3&&(d.wide<4.74||d.wide>6.17))continue;
        samples.push(t)
      }
    }
    for(const [index,t] of samples.entries()){
      const g=stand([t],w,light,0),shape=identity(t);scene.add(g);
      updateCanopy(new Map([[0,{node:g,lod:0}]]),0,0,2);
      light.updateShadow(scene,new T.Vector3(0,6,0),true);
      let range=new T.Box3().setFromObject(g,true);
      const hw=Math.max(Math.abs(range.max.x),Math.abs(range.min.x),Math.abs(range.max.z),Math.abs(range.min.z))+.57;
      const H=range.max.y+.34;
      meta.push({id:t.id,w:+(hw/shape.wide).toFixed(5),h:+(H/height).toFixed(5)});
      const cam=new T.OrthographicCamera(-hw,hw,H*.5,-H*.5-.58,.03,92);
      for(let side=0;side<4;side++){
        const angle=side*Math.PI*.5;
        cam.position.set(Math.sin(angle)*41,H*.5,Math.cos(angle)*41);
        cam.lookAt(0,H*.5,0);cam.updateMatrixWorld(true);
        renderer.render(scene,cam);
        const k=index*4+side;
        ctx.drawImage(renderer.domElement,k%8*frame,Math.floor(k/8)*frame,frame,frame)
      }
      release(g);
      console.log('Canopy '+(index+1)+' of '+samples.length)
    }
    return {image:canvas.toDataURL('image/webp',.948),meta}
  },afternoon);
  const data=Buffer.from(image.split(',')[1],'base64');
  writeFileSync(afternoon?'public/art/treeline-late.webp':'public/art/treeline.webp',data);
  if(!afternoon)writeFileSync('src/treeline.json',JSON.stringify(meta));
  console.log('Distant canopy',data.length)
}finally{await browser.close();await local.close()}

