// The decor of the lime motorcycle as its own shader draws it: the words read the
// right way round on both sides, everything else is the same left and right.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {decor} from '../src/motorcycle-surface.js';
import {paint} from '../src/motorcycle-sport-paint.js';

const W=600,H=360;
const fragment=`#version 300 es
precision highp float;
out vec4 pixel;
uniform vec4 frame; // corner z,y and the step to the right as z,y
uniform vec4 more;  // the step upward as z,y, then side and pan
${decor}${paint}
void main(){
  vec2 q=frame.xy+gl_FragCoord.x*frame.zw+gl_FragCoord.y*more.xy;
  pixel=vec4(livery(more.w>.5?vec3(.106,.106,.114):vec3(.41,.82,.26),vec3(more.z*.16,q.y,q.x)),1.);
}`;
// Where each word lies: its middle as z,y and the width of a letter, left and right, then direction, height and slant.
const words={flank:{places:[[.427,.6335,.042],[.427,.6335,.042]],way:[.942,.335],h:.042,slant:.2,pan:0},
  pan:{places:[[.238,.2185,.061],[.221,.2235,.051]],way:[.932,.363],h:.030,slant:.12,pan:1}};
const jobs=[];
for(const [name,{places,way:[a,b],h,slant,pan}] of Object.entries(words))for(const side of [1,-1]){
  // Along the word as a viewer beside the machine reads it: to the rear on the left.
  const s=side,[z,y,w]=places[s>0?0:1],right=[-s*a*w/100,s*b*w/100],up=[b*h/100-s*slant*a*w/100,a*h/100+s*slant*b*w/100];
  jobs.push({name,side,pan,w:264,h:100,right,up,corner:[z-132*right[0]-50*up[0],y-132*right[1]-50*up[1]]})
}
for(const side of [1,-1])jobs.push({name:'all',side,pan:0,w:W,h:H,right:[1.7/W,0],up:[0,1.02/H],corner:[-.85,.05]});
// Along the lower front corner of the pan, where a black strip covers it.
for(const side of [1,-1])jobs.push({name:'corner',side,pan:1,w:60,h:1,right:[.001,0],up:[0,.001],corner:[.32,.163]});
// The gap between the tank and the cover under it, 5 mm to either side.
for(const side of [1,-1])jobs.push({name:'gap',side,pan:0,w:100,h:11,right:[-.0019,-.0019*.3505],up:[0,.001],corner:[.110,.7988]});

const browser=await chromium.launch();
try{
  const page=await browser.newPage();
  const pictures=await page.evaluate(({fragment,jobs,W,H})=>{
    const gl=Object.assign(document.createElement('canvas'),{width:W,height:H}).getContext('webgl2',{preserveDrawingBuffer:true}),program=gl.createProgram();
    for(const [type,text] of [[gl.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}'],[gl.FRAGMENT_SHADER,fragment]]){
      const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(program,s)
    }
    gl.linkProgram(program);gl.useProgram(program);
    return jobs.map(j=>{
      gl.uniform4f(gl.getUniformLocation(program,'frame'),...j.corner,...j.right);
      gl.uniform4f(gl.getUniformLocation(program,'more'),...j.up,j.side,j.pan);
      gl.drawArrays(gl.TRIANGLES,0,3);
      const p=new Uint8Array(4*j.w*j.h);gl.readPixels(0,0,j.w,j.h,gl.RGBA,gl.UNSIGNED_BYTE,p);return Array.from(p)
    })
  },{fragment,jobs,W,H});

  // K, R and T on five heights, from top to bottom. A mirrored word fails.
  const letters=['#.#.####.#####','##..#..#...#..','#...####...#..','##..###....#..','#.#.#..#...#..'];
  const across=[.12,.36,.60,.86].concat([.12,.36,.40,.68].map(x=>.92+x),1.80,[.06,.20,.40,.60,.74].map(x=>1.84+x));
  const all={};
  jobs.forEach(({name,side,w,h},i)=>{
    const picture=pictures[i],at=(x,y)=>picture.slice(4*(y*w+x),4*(y*w+x)+3);
    if(name==='all')return all[side]=picture;
    if(name==='corner'){
      const row=Array.from({length:w},(_,x)=>Math.min(...at(x,0)));
      return assert(row.slice(20,34).every(v=>v>200)&&row.slice(46).every(v=>v<60),'white of the pan shows through the strip in front of it')
    }
    if(name==='gap')return assert(Array.from({length:w*h},(_,k)=>picture.slice(4*k,4*k+3)).every(([r,g,b])=>g>1.5*Math.max(r,b)),'the fields on the tank keep off the gap under it');
    const seen=[.90,.70,.50,.30,.10].map(y=>across.map(x=>Math.max(...at(Math.round(100*x),Math.round(y*(h-1))))<120?'#':'.').join(''));
    assert.deepEqual(seen,letters,`the word on the ${name}, ${side>0?'left':'right'} side:\n${seen.join('\n')}`)
  });
  // White, yellow, black and lime cover the same places left and right. Only the words differ.
  const kinds={white:0,yellow:0,black:0,lime:0},boxes=[[.35,.52,.58,.69],[.27,.36,.56,.61]];
  for(let i=0;i<W*H;i++){
    const [r,g,b]=all[1].slice(4*i,4*i+3),z=-.85+(i%W+.5)*1.7/W,y=.05+(Math.floor(i/W)+.5)*1.02/H;
    kinds[Math.min(r,g,b)>200?'white':r>225&&b<90?'yellow':Math.max(r,g,b)<40?'black':'lime']++;
    if(boxes.some(([a,b,c,d])=>z>a&&z<b&&y>c&&y<d))continue;
    assert([0,1,2].every(k=>Math.abs(all[1][4*i+k]-all[-1][4*i+k])<3),`the two sides differ at z ${z.toFixed(2)}, y ${y.toFixed(2)}`)
  }
  assert(kinds.white>3500&&kinds.yellow>350&&kinds.black>1500&&kinds.lime>W*H*.8,'decor '+JSON.stringify(kinds));
  console.log('Motorcycle decor:',JSON.stringify(kinds))
}finally{await browser.close()}
