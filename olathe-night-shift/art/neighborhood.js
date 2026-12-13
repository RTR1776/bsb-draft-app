// Parked and moving cars extend the scene beyond the downtown traffic grid.
// The express lanes stay separate from the timed downtown events.
const localStream=[];
for(const [x,z,n] of [[-1526,-285,2],[-1504,-217,3],[-1394,-212,4],[-1317,-126,5],[-2237,-300,4],[-2704,-296,7],[-2763,-338,5],[-2669,-363,6]]){
 for(let i=0;i<n;i++){
  const X=x+Math.floor(i*1.44)*3.11;
  if(world.blocked(X,z)||world.nearPosts(X,z).some(p=>Math.hypot(X-p.x,z-p.z)<3))continue;
  addCar(X,z,i%3?Math.PI:0,colors[(i+Math.abs(x))%colors.length])
 }
}
const extensionEast=segments.filter(s=>s.road.extension&&s.name==='West Santa Fe Street'&&s.dx>0);
for(let i=0;i<11;i++){
 const obj=addCar(-3212,-245,1.57,colors[(i*5)%colors.length]);
 obj.userData.npc={v:10+i%4};obj.visible=false;
 localStream.push({obj,station:-3222+i*172})
}
function localTraffic(dt){
 for(const n of localStream){
  const {obj}=n;
  if(pushed.has(obj))continue;
  const next=n.station+obj.userData.npc.v*dt;
  n.station=next> -1271?-3231:next;
  obj.visible=pos.x< -910&&!chase&&!onTrack&&Math.abs(pos.x-n.station)<470;
  if(!obj.visible)continue;
  const p=extensionEast.find(s=>s.a[0]<=n.station&&s.b[0]>=n.station);
  if(!p){obj.visible=false;continue}
  const z=p.a[1]+(n.station-p.a[0])*p.dz/p.dx;
  obj.position.set(n.station,.065,z+1.31);obj.rotation.y=Math.atan2(p.dx,p.dz)
 }
}
