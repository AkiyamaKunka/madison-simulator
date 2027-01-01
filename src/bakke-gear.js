// Equipment of the Bakke as rows for venue-gear.js, see there for the types.
// u and v in meters on the plan, yaw is where the front faces.
// They hang from a roof at height top, or reach back to a wall.
const hoops=(level,zone,us,v,yaw,hold)=>({type:'hoop',level,zone,board:'white',items:us.map(u=>[u,v,yaw]),...hold});
const low=[-41.28,-22.98],east=[66.87,86.52],high=[30.52,48.82,67.12,85.52];
export const gear=[
  hoops(0,'courts12',low,-11.48,180,{top:8}),hoops(0,'courts12',low,10.98,0,{top:8}),
  hoops(0,'courts34',east,-60.92,180,{top:7.9}),hoops(0,'courts34',east,-38.48,0,{top:7.9}),
  // Under the track, which a brace to the roof would cross.
  hoops(2,'courts58',high,-60.72,180,{back:5.5}),hoops(2,'courts58',high,-38.28,0,{back:4.6})
];
