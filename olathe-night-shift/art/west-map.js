// Extend only the truncated Santa Fe line. Preserve mission indices and the bundled district.
function extendWest(data){
 const west=data.west=__WEST__,hedge=data.hedge=__HEDGE__;
 for(const r of hedge.roads){
  const old=west.roads.findIndex(o=>o.osmId===r.osmId);
  if(old<0)west.roads.push(r);else west.roads[old]=r
 }
 west.trails.push(...hedge.trails);
 for(const [x,z,w,d,h,name] of [...hedge.blocks,...hedge.homes.map(([x,z,w,d])=>[x,z,w,d,4.6,''])]){
  data.buildings.push({points:[[x-w*.5,z-d*.5],[x+w*.5,z-d*.5],[x+w*.5,z+d*.5],[x-w*.5,z+d*.5]],west:true,height:h,name})
 }
 for(const r of west.roads){
  const old=data.roads.find(b=>b.osmId===r.osmId);
  if(old)old.points=r.points;else data.roads.push(r)
 }
 for(const [x,z,w,d,id,name] of [...west.homes,...west.shops]){
  const pts=[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
  const reused=[559,558,556,573,571,445,446,262].includes(id);
  const building=reused?data.buildings[id]:{};
  building.points=pts;building.west=true;building.name=typeof name==='string'?name:'';
  if(!reused)data.buildings.push(building)
 }
 for(const b of data.buildings)if(b.name==='Bank of Blue Valley')b.name='UMB Bank';
}
extendWest(data);
