/**
 * UW shore, in local meters (x east, z south, y relative to lake level).
 * The landings and swimmable water have a real, sharp edge. These functions
 * drive render geometry, plant placement and the player collision surface.
 *
 * The Terrace swim pier is seasonal. The permanent Goodspeed pier in front
 * of Alumni Park stays in place when the finger docks are stowed in fall.
 * See the UW lakefront aerial, fall and swim-pier references in README.
 */
const length=41.45,half=1.14,head=5.49,width=14.26,level=.912;
const slope=16.4/83.3,cs=1/Math.sqrt(1+slope*slope),sn=slope*cs;
function point(u,v){return [49.26+cs*u+sn*v,4.8+sn*u-cs*v]}
export const swim={point,length,half,head,width,level};
const refuge=[
  [2.14,36.94,.78],[3.01,36.71,.36],[4.12,36.43,.4],[5.0,36.43,.4],
  [6.14,36.43,.39],[6.98,36.43,.39],[7.79,36.43,.39],[9.16,36.43,.4],
  [10.04,36.43,.4],[11.7,36.94,.78]
];
export function preparePiers(w){
  // Retain the original mooring slips for the summer configuration.
  const original=w.piers;
  w.swimPier=[[
    ...point(-half,0),...point(-half,length),...point(width-half,length),
    ...point(width-half,length-head),...point(half,length-head),...point(half,0)
  ]];
  // OSM includes all of the removable dock fingers in one polygon. The
  // permanent part is the narrow approach and its off-center end platform.
  w.octoberPier=[[144.3,-40.8,151.6,-40.6,151.38,-32.27,146.8,-32.4,
    145.9,-.8,148.4,-.7,148.3,3.1,140.8,2.9,140.9,-1.1,143.2,-1]];
  w.mooredPier=original[0];
  w.otherPiers=original.slice(2);
  for(const [u,v,r] of refuge)w.circle(...point(u,v),r,'swimObject')
}
export function pierLayout(w,summer){
  w.summerPiers=!!summer;
  w.goodspeed=summer?w.mooredPier:w.octoberPier;
  w.piers=summer?[w.goodspeed,w.swimPier,...w.otherPiers]:[w.goodspeed,...w.otherPiers]
}

// The long diagonal bank changes into three shallow curves at Alumni Park.
// Each tuple is [east, south, slope] on the lake side of the last step.
const curve=[[55.7,3.2,.155],[66.4,2.45,-.218],[83.4,-.6,-.008],[95.1,.5,.174],
  [114.5,5,.084],[124.9,4.45,-.17],[140.8,1.4,-.083],[145,1.2,0]];
export function waterline(x){
  if(x<=55.7)return 3.2+(x-55.7)*slope;
  for(let i=1;i<curve.length;i++){
    const [b,B,db]=curve[i];if(x>b)continue;
    const [a,A,da]=curve[i-1],D=b-a,t=(x-a)/D,s=1-t;
    return A*(1+2*t)*s*s+B*(1+2*s)*t*t+D*t*s*(da*s-db*t);
  }
  return 1.2
}
// The three seating steps are much deeper than a flight of walking stairs.
export const seats=[.218,.453,.687],stepRun=.887;
export const deckLevel=level,center=26.5,stageRadius=7;
export const inArc=x=>Math.abs(x-center)<=stageRadius;
export const arc=x=>4.86+.151*(x-center)+4.58*(1-Math.sqrt(Math.max(0,1-((x-center)/stageRadius)**2)));
export const lowerStart=x=>5.39+.151*(x-14.7);
export const topOfStairs=2.352;
export const flights=[
  {z:21.12,n:4,run:.37,top:2.952},
  {z:28.37,n:4,run:.37,top:3.552},
  {z:36.17,n:5,run:.366,top:4.26}
];
export const lowerFlight={n:9,run:.349};
const unit=t=>Math.max(0,Math.min(1,t));
function walkSteps(z,start,n,run,y,top){
  const k=Math.ceil((z-start)/run+1e-6);
  return y+(top-y)*unit(k/n)
}
export function plaza(x,z){
  let current=topOfStairs;
  if(inArc(x)){
    if(z<arc(x))return level
  }else{
    const {n,run}=lowerFlight,a=lowerStart(x);
    if(z<a+n*run)return walkSteps(z,a,n,run,level,current)
  }
  for(const f of flights){
    if(z<f.z+f.n*f.run)return walkSteps(z,f.z,f.n,f.run,current,f.top);
    current=f.top
  }
  return current
}
export function waterfrontHeight(x,z,raw){
  if(x< -24||x>144||z>60||z< -20)return raw;
  if(z>40){
    const fade=unit((60-z)/4)*unit((x-5)/3)*unit((67-x)/3);
    return raw+(4.26-raw)*fade
  }
  const d=z-waterline(x);
  if(d<0)return -.52;
  if(d<stepRun*3)return seats[Math.floor(d/stepRun)];
  if(x>=8&&x<=64)return plaza(x,z);
  const end=x<8?waterline(x)+6.4:10.22;
  if(z<=end)return level;
  const k=unit((z-end)/Math.min(5.4,16-end));
  return level+(raw-level)*k
}
export function isShore(x,z){
  return x>=-24&&x<=144&&z>=-20&&z<=(x<8?waterline(x)+6.4:x>64?10.22:40)
}
export function onTread(x,z){
  if(x< -24||x>144||z>39||z< -20)return false;
  const d=z-waterline(x);
  if(d<3*stepRun)return d>=0;
  if(x<8||x>64)return false;
  return (!inArc(x)&&z>=lowerStart(x)&&z<=lowerStart(x)+lowerFlight.n*lowerFlight.run)||
    flights.some(f=>z>=f.z&&z<=f.z+f.n*f.run)
}
