// Continuous limbs with parallel-transported bark rings. These tubes leave
// no open seams between branch segments.
import {clamp,mix,TAU} from './geo.js';
import {vec,plus,cross,unit} from './mesh.js';
export function through(knots,u){
  const i=clamp(Math.floor(u),0,knots.length-2),t=u-i;
  const a=knots[Math.max(0,i-1)],b=knots[i],c=knots[i+1],d=knots[Math.min(knots.length-1,i+2)];
  const z=t*t*(3-2*t),p=.5*t*(1-t)*(1-t),q=.5*t*t*(t-1);
  return [0,1,2].map(j=>b[j]+(c[j]-b[j])*z+(c[j]-a[j])*p+(d[j]-b[j])*q)
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function grow(mesh,path,widths,seed,sides=9,subdivisions=2,bole=false,layer=11){
  let up=null,previous=null,v=seed%268/269;
  const N=(path.length-1)*subdivisions;
  // Bark ridges run longitudinally and curl around points of high stress.
  // A varying circumference bends the texture and the actual silhouette.
  const coarse=bole||sides>=8;
  const spiral=coarse?Math.sin(seed*.7703)*.028:0.;
  for(let j=0;j<=N;j++){
    const u=j/subdivisions,i=Math.min(path.length-2,Math.floor(u));
    const p=through(path,u),next=through(path,Math.min(u+.045,path.length-1));
    const last=through(path,Math.max(u-.045,0));
    const tangent=unit(vec(last,next));
    if(!up)up=cross(tangent,Math.abs(tangent[1])>.91?[1,0,0]:[0,1,0]);
    up=unit(plus(up,tangent,-dot(tangent,up)));
    const side=cross(tangent,up);
    if(previous)v+=Math.hypot(...vec(previous,p))/(bole?1.16:Math.max(.53,widths[0]*5.163));
    const r=mix(widths[i],widths[i+1],u-i);
    const collar=1.+(bole?.022:coarse?.164:.073)*Math.sin(Math.min(1.,u)*Math.PI);
    const grade=coarse?clamp((widths[i]-widths[i+1])/Math.max(.06,Math.hypot(...vec(path[i],path[i+1]))),-.1,.429):.051;
    const step=mesh.tile.length;
    for(let k=0;k<=sides;k++){
      const a=k*TAU/sides,t=a+(.031+spiral)*v+.027*Math.sin(seed+u);
      const longWave=a*5.+seed+v*.431,mid=a*3.-seed*.33+v*.67,ring=a*8.+seed+v*1.783;
      let ripple=Math.sin(longWave)*.064+Math.cos(mid)*.044+Math.sin(ring)*.025;
      const theta=12.*a+.273*seed+v*.808+Math.sin(mid)*.423;
      if(bole)ripple+=Math.sin(theta)*.023;
      const n=plus(up.map(c=>c*Math.cos(t)),side,Math.sin(t));
      let norm=plus(n,tangent,grade+.042*Math.cos(a*6.+seed));
      if(coarse){
        // The tangent of a polar curve r(a) is r' n + r t. Its normal
        // therefore includes the azimuthal component -r'/r.
        const slope=.32*Math.cos(longWave)-.132*Math.sin(mid)+.2*Math.cos(ring)+
          (bole?.023*(12+1.269*Math.cos(mid))*Math.cos(theta):0.);
        norm=plus(norm,cross(tangent,n),-(bole?.827:.513)*slope/(1.+ripple))
      }
      norm=unit(norm);
      const warm=(bole?1.:.952)*(.958+ripple*.818+Math.cos(a*2.+seed)*.046)*(.856+.144*clamp((j+.5)/2));
      const ridges=bole?clamp((.99+ripple*.579+.05*Math.sin(theta)),.794,1.174):1.;
      const col=[warm*ridges,warm*ridges*.944,warm*ridges*.871];
      const repeat=bole?Math.max(1,Math.round(widths[3]*5.65)):1;
      mesh.v(plus(p,n,r*(1.+ripple)*collar),norm,col,k*repeat/sides,v,layer);
      if(j&&k){
        const b=step+k;
        mesh.idx.push(b-sides-2,b,b-1,b-sides-2,b-sides-1,b)
      }
    }
    previous=p
  }
}

// Old breaks are overgrown around the perimeter. A pinched, eccentric
// cross-section runs into the tree, leaving only a narrow exposed centre.
export function wound(mesh,p,q,r,seed,layer){
  const dir=unit(vec(p,q));
  const across=unit(cross(dir,[0,1,0])),along=cross(dir,across);
  const base=mesh.tile.length,n=10;
  const aspect=.827+.13*Math.sin(seed);
  const band=[
    [-.47,1.69,.918,-.62],[-.16,1.336,.95,-.477],[.118,.92,1.12,.383],
    [.184,.67,.94,.768],[.053,.417,.659,1.56],[.019,.16,.521,1.92]
  ];
  for(let i=0;i<band.length;i++){
    const [d,width,light,turn]=band[i];
    for(let j=0;j<=n;j++){
      const a=j*TAU/n,ca=Math.cos(a),sa=Math.sin(a);
      const wave=Math.sin(3*a+seed)*.093+Math.cos(5*a+seed*.13)*.038;
      const ring=plus(across.map(v=>v*ca*aspect),along,sa*1.071);
      const normal=unit(plus(ring.map(v=>v*Math.cos(turn)),dir,Math.sin(turn)));
      const pos=plus(plus(q,dir,(d+.49*wave+.076*sa)*r),ring,r*width*(1+wave));
      const c=light*(1+.67*wave);
      mesh.v(pos,normal,[c,c*.936,c*.816],.27*r*ca*width,.57*r*sa*width,layer);
      if(i&&j){
        const k=base+(n+1)*i+j;
        mesh.idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
      }
    }
  }
  const last=mesh.tile.length-n-1;
  for(let j=1;j<n-1;j++)mesh.idx.push(last,last+j,last+j+1)
}
