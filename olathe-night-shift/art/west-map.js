// Extend only the truncated Santa Fe line. Preserve mission indices and the bundled district.
function extendWest(data){
 const west=data.west=__WEST__;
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
