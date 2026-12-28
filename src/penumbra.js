// The depth texture supplies hardware filtered comparisons. A second,
// compact RG8 target records the blocker distance and a wind flag. The
// 269 m shadow range resolves to 8.3 mm after reserving the upper half
// for vegetation. Bilinear interpolation would mix flags at silhouettes.
export const writeBlocker=`
vec4 blockerDepth(float leaf){
  float t=(gl_FragCoord.z+leaf)*127.5;
  return vec4(floor(t)/255.,fract(t),0.,1.);
}
`;
export const readBlocker=`
float caster(vec2 p){
  vec2 digits=texture2D(blockers,p).rg;
  return dot(digits,vec2(1.,1./255.));
}
`;

