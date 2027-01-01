// Equipment of the Bakke as rows for venue-gear.js, see there for the types.
// u and v in meters on the plan, yaw is where the front faces.
const hoops=(level,zone,top,courts)=>({type:'hoop',level,zone,top,board:'white',
  items:courts.flatMap(([u,north,south])=>[[u,north,180],[u,south,0]])});
export const gear=[
  hoops(0,'courts12',8,[[-41.28,-11.48,10.98],[-22.98,-11.48,10.98]]),
  hoops(0,'courts34',7.9,[[66.87,-60.92,-38.48],[86.52,-60.92,-38.48]]),
  hoops(2,'courts58',8.3,[30.52,48.82,67.12,85.52].map(u=>[u,-60.72,-38.28]))
];
