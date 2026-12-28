import * as T from 'three';

/** 1K albedo per layer. The alpha component carries displacement, which
 * requires the same sampler footprint as the base colour. */
export function loadCloseup(image){
  const size=image.width/4;
  const pixels=new Uint8Array(8*size*size*4);
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const c=canvas.getContext('2d',{willReadFrequently:true});
  c.setTransform(1,0,0,-1,0,size);c.imageSmoothingQuality='high';
  for(let i=0;i<8;i++){
    c.clearRect(0,0,size,size);
    c.drawImage(image,(i%4)*size,Math.floor(i/4)*size,size,size,0,0,size,size);
    pixels.set(c.getImageData(0,0,size,size).data,i*size*size*4)
  }
  const t=new T.DataArrayTexture(pixels,size,size,8);
  t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;
  t.anisotropy=4;t.generateMipmaps=true;t.needsUpdate=true;return t
}

// Ray march only at arm's reach. The intersection moves with the eye,
// resolving fissures in mature bark and occlusion between blades of grass.
// Derivatives are taken at the undisplaced UV for stable mip selection.
export const closeSurface=`
uniform sampler2DArray closeTex;
vec4 closeSample(float id,inout vec2 st,vec3 p,vec3 n,float depth){
  vec2 sx=dFdx(st),sy=dFdy(st);
  vec3 toward=cameraPosition-p;
  float dist=length(toward);
  vec3 v=normalize(toward);
  vec3 dx=dFdx(p),dy=dFdy(p);
  vec3 S=cross(dy,n),T=cross(n,dx);
  float det=dot(dx,S);
  vec2 shift=(sx*dot(S,v)+sy*dot(T,v))*sign(det)/max(abs(det),1.e-10);
  float fade=1.-smoothstep(2.6,8.5,dist);
  if(highQuality>.5&&fade>.01){
    shift*=depth*fade/max(.29,dot(v,n));
    shift*=min(1.,.032/max(length(shift),1.e-6));
    float steps=highQuality>1.5?9.:5.;
    float dz=1./steps;
    float z=1.,diff=0.,prev=0.;
    vec2 probe=st+shift*.47,du=shift*dz;
    for(int j=0;j<10;j++){
      float h=textureGrad(closeTex,vec3(probe,id),sx,sy).a*1.27-.257;
      diff=z-clamp(h,0.,1.);
      if(diff<=0.||z<.0001)break;
      prev=diff;probe-=du;z-=dz;
    }
    st=probe+du*clamp(-diff/max(.0001,prev-diff),0.,1.);
  }
  return textureGrad(closeTex,vec3(st,id),sx,sy);
}
`;
