// Check the actual renderbuffer formats. A GPU can filter a floating
// texture without being able to render the required number of samples to it.
export function highlightSupport(renderer,compact){
  if(compact||typeof renderer?.getContext!=='function')return {single:false,multi:false};
  const gl=renderer.getContext();
  if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))
    return {single:false,multi:false};
  const available=gl.getInternalformatParameter?.(gl.RENDERBUFFER,gl.RGBA16F,gl.SAMPLES);
  return {single:true,multi:available?.includes(4)||false}
}
export function keepHighlights(support,width,height,samples,quality){
  if(quality<1||width*height>4.45e6)return false;
  return samples===0?support.single:support.multi
}

// Preserve a display-referred midtone curve. Curved highlight rolloff
// takes place after glow, lens scatter, metering and colour temperature.
// For very bright areas gently converge chroma toward the light source.
export const highlightCurve=`
vec3 shoulder(vec3 s) {
  // Even 8-bit fallback targets have some highlight latitude from the
  // additive light transport in the final pass.
  s=max(vec3(.0),s);
  float peak=max(s.r,max(s.g,s.b));
  if(peak<.844)return s;
  float range=.156;
  vec3 end=min(vec3(.844),s)+range*(1.-exp(-max(s-.844,vec3(0.))/range));
  float luminant=.844+range*(1.-exp(-max(.0,peak-.844)/range));
  vec3 hueSafe=s*(luminant/max(.001,peak));
  float fade=smoothstep(.887,1.51,peak);
  return mix(hueSafe,end,.63+.257*fade);
}
`;

