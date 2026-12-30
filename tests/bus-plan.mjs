// The stored days of the buses, as the game plays them, checked from the
// shipped files alone.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Campus} from '../src/geo.js';
import {upperLevel} from '../src/overpasses.js';
import {dayKinds} from '../src/bus-clock.js';
import {network,PAD} from '../src/bus-net.js';
import {body,place,follow,stand,overlap,vehicles} from '../src/bus-chassis.js';
import {readPlan,at,roughly,drive,driven,STEP} from '../src/bus-plan.js';
import {runsOf} from '../scripts/bus/duties.mjs';
import {check} from '../scripts/bus/check.mjs';

const file=n=>new URL('../public/world/'+n+'.gz',import.meta.url);
const load=n=>{
  const b=gunzipSync(readFileSync(file(n)));
  return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)
};
const json=n=>JSON.parse(new TextDecoder().decode(load(n)));
const w=new Campus(json('campus'),new Int16Array(load('height')));
const lines=json('bus-lines'),times=json('bus-times'),net=network(lines,times);
const line=key=>net.lines.find(l=>l.key===key);

// ---- lines and trips
assert.deepEqual([net.lines.length,net.stops.length],[36,152]);
assert.deepEqual([...new Set(net.lines.map(l=>l.route))].sort(),
  '28 38 65 80 81 82 84 A B C D E F J O R'.split(' '));
assert.equal(network(lines).runs.length,0,'stops and lines work without the times');
for(const l of net.lines){
  assert.ok(!l.x,'nothing is unfolded before it is needed');
  const [a,b,c,d]=l.box;
  for(let s=0;s<=l.length;s+=9){
    const p=l.at(s),q=l.rough(s);
    assert.ok(p.x>a&&p.x<c&&p.z>b&&p.z<d&&l.near(p.x,p.z));
    assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<3,l.key);
    assert.ok(Math.abs(Math.hypot(p.dx,p.dz)-1)<1e-6&&l.limit(s)>.8&&l.limit(s)<=13.42)
  }
}
assert.ok(net.stop.get('2023').routes.includes('84'));
const signs=new Set(net.runs.map(r=>r.label+' '+r.text));
for(const name of ['A1 1-SUN PRAIRIE','D2 2-AIRPORT','80 MEMORIAL UNION','84 EAGLE HEIGHTS VIA U.W. CAMPUS'])
  assert.ok(signs.has(name),name);
for(const r of net.runs){
  assert.ok(!/ or |ending|stop/i.test(r.text));
  assert.ok(r.s.length>1&&r.s.length===r.minute.length&&r.s.length===r.stop.length);
  assert.ok(r.minute.every((m,i)=>!i||m>=r.minute[i-1])&&r.s.every((s,i)=>!i||s>r.s[i-1]));
  assert.ok(r.stop.every((o,i)=>!!o===(r.s[i]>=0&&r.s[i]<=r.line.length)))
}

// ---- the body: x, z is the middle of the front part, as other code reads it
for(const [key,kind] of [['80 short loop','short'],['A west','long']]){
  const l=line(key),k=vehicles[kind],b=place(body(k),l,700),[a,c]=b.boxes;
  assert.ok(Math.hypot(b.fx-l.at(700).x,b.fz-l.at(700).z)<1e-3,'front axle on the line');
  assert.deepEqual([a.x,a.z,a.half],[b.x,b.z,b.half]);assert.equal(!!c,kind==='long');
  const nose=[b.x+b.dx*b.half,b.z+b.dz*b.half];
  assert.ok(Math.abs(Math.hypot(nose[0]-b.fx,nose[1]-b.fz)-k.front)<1e-6);
  assert.ok(Math.abs((a.half+(c?.half??0))*2-k.length)<1e-6);
  for(let s=700;s<1500;s+=.4)follow(b,l,s);
  const jump=place(body(k),l,b.s);
  assert.ok(Math.hypot(b.x-jump.x,b.z-jump.z)<.05,'placed or driven: the same')
}
// Heights: on the bridges of Campus Drive the wheels stand on the deck.
{
  const l=line('A west'),b=body(vehicles.long);let raised=0;
  for(let s=0;s<l.length;s+=2){
    follow(b,l,s);const {axles,bodies}=stand(b,w,upperLevel);
    assert.deepEqual([axles.length,bodies.length],[3,2]);
    for(const p of [...axles,...bodies])
      assert.ok(Number.isFinite(p.y)&&Math.abs(p.pitch)<.2&&Math.abs(p.roll)<.2,`${s}`);
    if(l.raised(s)){raised++;assert.ok(axles[0].y>w.floor(b.fx,b.fz)-.6)}
  }
  assert.ok(raised>20)
}
// The drive formula takes exactly its time and never lurches.
{
  const l=line('80 short loop'),o={};
  for(const [a,va,b,vb,t] of [[400,0,1016,0,140],[60,5,130,9,14],[2100,8,3000,3,130]]){
    const d=drive(l,a,va,b,vb,t);
    assert.ok(Math.abs(d.T[d.n]-t)<1e-9);assert.ok(Math.abs(d.f-1)<.05,`${d.f}`);
    let v=va,s=a;
    for(let i=.2;i<=t;i+=.2){
      driven(d,i,o);
      assert.ok(o.s>=s-1e-6&&o.v-v<=.23&&v-o.v<=.36,`${a} ${i} ${v} ${o.v}`);v=o.v;s=o.s
    }
    assert.ok(Math.abs(driven(d,t,o).s-b)<1e-6)
  }
}

// ---- the stored days
let days=0;
for(const kind of Object.keys(dayKinds)){
  if(!existsSync(file('bus-'+kind)))continue;
  const plan=readPlan(load('bus-'+kind),net),runs=runsOf(net,kind);days++;
  const legs=plan.duties.flatMap(d=>d.legs);
  assert.equal(new Set(legs.map(l=>l.run)).size,legs.length,kind+': no trip twice');
  assert.deepEqual(legs.map(l=>l.run.id).sort((a,b)=>a-b),runs.map(r=>r.id),kind+': every printed trip');
  // The whole day for the printed minutes, the busiest hour in every step.
  const found=check(plan,{from:8*3600,to:9*3600}),late=[];
  for(const p of found.times){
    if(p.end)continue;
    assert.ok(p.left>=p.due-.05,`${kind}: ${p.run.label} leaves ${p.stop.name} early`);
    assert.ok(p.doors,`${kind}: ${p.run.label} never opened its doors at ${p.stop.name}`);
    late.push(p.left-p.due)
  }
  late.sort((a,b)=>a-b);
  assert.ok(late.at(-1)<600&&late[Math.floor(late.length*.95)]<120,kind+': too late');
  assert.deepEqual(found.faults,[],kind);
  // where a bus is, with and without unfolding its line
  const o={},r={};let out=0;
  for(const d of plan.duties){
    assert.equal(at(d,d.begin-1,o),null);assert.equal(at(d,d.end+1,o),null);
    const t=d.begin+(d.end-d.begin)*.4;
    if(!at(d,t,o)||!roughly(d,t,r))assert.fail(kind);
    assert.ok(o.leg===r.leg&&o.doors>=0&&o.doors<=1&&(!o.stands||o.v===0));
    const p=o.line.at(o.s);if(Math.hypot(p.x-r.x,p.z-r.z)>90)out++
  }
  assert.ok(out<plan.duties.length*.02,`${kind}: ${out} rough places are far off`)
}
assert.ok(days>=3);
{
  const plan=load('bus-class');
  assert.throws(()=>readPlan(plan,{...net,stamp:'other'}),/does not fit/)
}
console.log(`bus plan: ${net.runs.length} printed rows, ${days} stored days`);
