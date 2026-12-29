// The light bakes need Embree and a lot of time. This runs their scripts with
// a stand-in compiler that only writes down its arguments, then stops.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
const home=mkdtempSync(join(tmpdir(),'bake-flags-')),cxx=join(home,'cxx');
writeFileSync(cxx,'#!/bin/sh\nprintf "%s\\n" "$@" > command\nexit 9\n',{mode:0o755});

async function compile(name,extra){
  const folder=mkdtempSync(join(home,name+'-')),env={...process.env,CXX:cxx,HCW_VIEWS:'6',
    RATH_OUT:folder,REDGYM_OUT:folder,HCW_OUT:folder};
  for(const key of ['CXXFLAGS','EMBREE_INCLUDE','EMBREE_LIBRARY'])delete env[key];
  await new Promise((done,fail)=>spawn(process.execPath,['tests/'+name+'.mjs','--inspect'],
    {cwd:root,env:{...env,...extra},stdio:'ignore'}).on('error',fail).on('exit',done));
  return {folder,command:readFileSync(join(folder,'command'),'utf8').trim().split('\n').join(' ')}
}

// Each script keeps its own flags in its own order.
const union='-O3 -march=native -fopenmp -std=c++17';
const scripts={
  'rathskeller-bake':[union,'FLAGS light.cpp LIBRARY -o bake','p.x<11.f?1.46f:1.f'],
  'redgym-bake':[union,'FLAGS light.cpp LIBRARY -o bake','p.z> -7.79f?1.91f:1.369f'],
  'redgym-rays':['-O3 -std=c++17 -fopenmp','FLAGS trace.cpp LIBRARY -o trace','p.z> -7.79f?1.91f:1.369f'],
  'college-bake':['-O3 -march=native -std=c++17 -fopenmp','FLAGS solve.cpp LIBRARY -o solve','p.z<15.f?1.12f:'],
  'college-sight':['-std=c++17 -fopenmp -O3 -march=native','cull.cpp FLAGS LIBRARY -o cull','p.z<15.f?1.12f:']
};
const mac={CXXFLAGS:'-O3  -std=c++17 ',EMBREE_INCLUDE:'/embree/include',EMBREE_LIBRARY:'/embree/lib/libembree4.dylib'};
try{
  for(const [name,[flags,shape,sky]] of Object.entries(scripts)){
    const [usual,own]=await Promise.all([compile(name,{}),compile(name,mac)]);
    const line=(flags,library)=>shape.replace('FLAGS',flags).replace('LIBRARY',library);
    assert.equal(usual.command,line(flags,'-lembree4'),name);
    assert.equal(own.command,line('-O3 -std=c++17 -I/embree/include',mac.EMBREE_LIBRARY),name+' with CXXFLAGS');
    // Apple's headers declare a variable named daylight and there is no omp.h.
    const program=readFileSync(join(usual.folder,shape.match(/\w+\.cpp/)[0]),'utf8');
    assert.doesNotMatch(program,/\bdaylight\b|\bomp\.h|\bomp_/,name);
    assert.equal(program.match(/#pragma omp parallel for/g).length,2,name+' threads');
    assert.ok(program.includes('skyColor(ray)*('+sky),name+' window light')
  }
}finally{rmSync(home,{recursive:true,force:true})}
console.log('Light bakes: usual flags unchanged in',Object.keys(scripts).length,'scripts, CXXFLAGS replaces them')
