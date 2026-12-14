// Source linework, footprints, rail and creek are in north.json. The two road
// decks have an independent game elevation profile above the rail corridor.
{
 const n=data.north=__NORTH__;
 n.market=__RIDGEVIEW_MAP__;
 n.fox=__FOX__;
 n.roads.push(...n.market.roads,...n.fox.roads);
 n.homes.push(...n.fox.homes);
 data.buildings.push(...n.market.buildings);
 // The earlier health department proxy is now covered by its full outline.
 n.homes=n.homes.filter(([x,z])=>x!==1529.5||z!==-3597.6);
 n.by=Object.fromEntries(n.roads.map(r=>[r.key,r.points]));
 data.roads.push(...n.roads);
 const ramp=t=>t<0?0:t>1?1:t*t*(3-2*t);
 n.grade=(x,z)=>{
  if(z> -3015||x<575||x>1390)return 0;
  const base=10.84*ramp((x-575)/269)*ramp((1390-x)/265)*ramp((-z-3015)/388);
  // A level apron at Nelson ties the feeder roads to the ring.
  return base+(7.36-base)*ramp((91-Math.hypot(x-1167.29,z+3269.14))/48)
 };
 n.circles=[[1094.12,-3425.39,24.47,19.04],[1167.29,-3269.14,32.35,27.21]];
 const parcel=(x,z,w,d,a)=>{
  const u=Math.cos(a),v=Math.sin(a);
  return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+i*w*.5*u+j*d*.5*v,z-i*w*.5*v+j*d*.5*u])
 };
 for(const home of n.homes)data.buildings.push({points:parcel(...home),west:true,height:home[2]<22?5:7});
 // Model track-side boundaries away from the overpass. Woodland terminates
 // on either side of the former at-grade crossing.
 n.trackX=(z,pts=n.track[1])=>{
  for(let j=1;j<pts.length;j++){
   const a=pts[j-1],b=pts[j];
   if(z>=b[1])return a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])
  }
  return 9999
 };
 n.blocked=(x,z,walk=false)=>{
  if(z> -910)return false;
  if(z< -3520&&x>510&&x<1310||x>925&&z> -915)return true;
  if(z< -3200)for(const [X,Z,r,b] of n.circles)if(Math.hypot(x-X,z-Z)<b-.21)return true;
  if(x>=836&&x<=1011&&z< -3377){
   const t=Math.abs(z+3465.9-.14*(x-849));
   if(t<(walk?12.26:11.46))return t<(walk?.92:2.02);
   if(t<58)return true
  }
  if(n.grade(x,z)>.24&&!n.onApproach(x,z))return true;
  if(z> -3385&&Math.abs(x-n.trackX(z)+2.2)<5.35&&Math.abs(z+1859.9)>6.3)return true;
  return false
 };
}
