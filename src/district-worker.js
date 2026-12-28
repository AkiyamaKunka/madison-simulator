import {openDistrict,districtPacket,lakePacket} from './district-packets.js';
let world;
self.onmessage=({data})=>{
  if(data.seed){world=openDistrict(data.seed);return}
  const transfer=[];
  if(data.lake){
    const lake=lakePacket(world,data.lake,transfer);
    self.postMessage({lake},transfer);
    return
  }
  const packet=districtPacket(data,world,transfer);
  self.postMessage({packet},transfer)
};
