// Repeatable, ordinary input sequences for visual QA. Coordinates are player
// starting points. Every subsequent position comes from the collision solver.
export const shots=[
  {id:'terrace',start:[41.15,30.75,327,-10.5],pan:[35,9.7],bearing:351,speed:1.06,seconds:4.25,time:9.6},
  {id:'stairs',start:[46.5,4.58,255,-15.3],pan:[47,6.4],bearing:311.8,speed:1.38,seconds:4,time:18.3},
  {id:'redgym',start:[102,144,15.4,7],pan:[19,9],bearing:39,speed:1.56,seconds:3.5,time:24.5},
  {id:'ride',start:[-697,-100.7,289,-4],pan:[-.4,1.9],speed:5.25,seconds:5.5,time:17,bike:true,late:true},
  {id:'pier',start:[147.8,-36.8,220,-7.5],pan:[31,6.6],speed:0,seconds:4.25,time:34,late:true}
];

export function begin(player,{start,bike}){
  const [x,z,yaw,pitch]=start;
  player.state.mode=bike?'bike':'walk';
  player.distance=0;player.gait=0;
  return {x,z,yaw,pitch};
}
export function move(player,clip,k,fps){
  const frames=Math.round(clip.seconds*fps);
  const ease=t=>t*t*(3-2*t)*.84+.16*t;
  const s=ease((k+1)/frames)-ease(k/frames);
  player.turnView(clip.pan[0]*s,clip.pan[1]*s);
  const v=clip.speed/(clip.bike?6.52:2.23);
  const a=(clip.bearing-player.state.yaw)*Math.PI/180;
  player.pad=clip.bike?[0,v]:[v?Math.sin(a)*v:0,v?Math.cos(a)*v:0];
  return player.tick(1/fps);
}
