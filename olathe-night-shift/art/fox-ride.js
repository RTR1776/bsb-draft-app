// Two drives meet on opposite sides of the same curb on West 117th Terrace.
const foxStops=[
 ['foxfield','Hy-Vee to Foxfield','West on 119th • right on Lone Elm'],
 ['northwest','Foxfield to Olathe Northwest','Via Buddy’s and Austin’s • College Blvd'],
 ['lone-elm','Lone Elm Road','Start just before the turn off 119th'],
 ['terrace','117th Terrace','Foxfield townhomes at golden hour'],
 ['buddys','Buddy’s & Shell','Pull through the station at Sunnybrook'],
 ['austins','Austin’s Bar & Grill','Cruise past the patio and storefronts'],
 ['onw','Olathe Northwest','Follow the drive to the front entrance']
];
function foxRoute(school){
 const m=north.by;
 if(school)return smoothRoute([[-1062,-3734.8],[-1099,-3733],[-1106,-3733.6],[-1107,-3741],
  [-1107,-3769],[-1103,-3784],[-1095,-3814],[-1096,-3820],[-1101,-3825.7],
  [-1125,-3830.4],...m.entryW.slice(0,-1),[-1209,-3841],[-1211,-3846],
  ...m.lone.slice(8,20).map(([x,z])=>[x+2.3,z]),[-1217,-4752],[-1219,-4759],
  ...m.w112.slice(1,3).map(([x,z])=>[x,z-1.6]),[-1303,-4768],[-1310,-4770],[-1309,-4788],
  [-1306,-4804],[-1302,-4810],...m.buddy.slice(1,-1),[-1300,-4856],[-1305,-4860],
  [-1306,-4869],[-1310,-4874],[-1322,-4875],[-1353,-4875],...m.plaza.slice(0,11).reverse(),
  ...m.waterford.slice(1,-1),[-1380,-5085],[-1375,-5087],[-1046,-5087],[-1037,-5089],
  [-1032,-5095],[-1027,-5106],[-1027,-5214],[-1025,-5221],[-1020,-5224],[-1007,-5224],[-985,-5224]]);
 const curb=[...m.marketW.slice(13),...m.eastIn.slice(1),...m.circle.slice(28,32),...m.west,
  ...m.iowaEnd.slice(0,-1).reverse(),...m.lone119.slice(6,8).reverse()];
 const lane=curb.map(([x,z],i)=>{
  const [a,b]=curb[Math.max(0,i-1)],[c,d]=curb[Math.min(i+1,curb.length-1)];
  const k=2.18/Math.hypot(c-a,d-b);
  return [x-k*(d-b),z+k*(c-a)]
 });
 return smoothRoute([[2194.4,-3331.94],...m.store.slice(15,-1),[2014,-3348],[2012.6,-3354],
  [2012.6,-3471],[2010,-3478],[2004,-3483],...lane,[-1208,-3475],[-1211.6,-3478],[-1212,-3484],
  ...m.lone.slice(2,6).map(([x,z])=>[x+2.35,z]),[-1211,-3820],[-1211,-3828.7],[-1206,-3829.4],
  ...m.entry.slice(1),[-1125.5,-3827],[-1114,-3824],[-1105.7,-3823.4],[-1106,-3817],
  ...m.deer.slice(3).map(([x,z])=>[x-1,z]),[-1110,-3765],[-1110,-3740],[-1109,-3735],[-1105,-3731],
  [-1062,-3731.5]])
}
function startFox(mode){
 const school=['northwest','buddys','sunnybrook','austins','onw'].includes(mode);
 const road=foxRoute(school),near=road.near;
 const jumps={'lone-elm':near(-1025,-3471),terrace:near(-1109,-3757),buddys:near(-1307,-4801),
  sunnybrook:near(-1306,-4786),austins:near(-1355,-4875),onw:near(-1028,-5175)};
 const s=jumps[mode]||0;
 minutes=school?1097:1082;
 Object.assign(pos,road.pose(s));lastSafe={...pos};begin();
 const stages=school?
  [[-1107,-3733,'117th Terrace'],[-1211,-3841,'Foxfield'],[-1217,-4752,'North on Lone Elm'],
   [-1306,-4788,'West 112th Terrace'],[-1252,-4850,'Buddy’s • Shell'],[-1350,-4875,'Sunnybrook'],
   [-1372,-4923,'Austin’s Bar & Grill'],[-1386,-5022,'Shops of Sunnybrook'],
   [-1383,-5087,'Waterford Drive'],[-1033,-5090,'College Boulevard']]:
  [[2012,-3348,'Hy-Vee Center'],[2012,-3480,'Ridgeview Road'],[1160,-3460,'West 119th Street'],
   [1010,-3449,'Northgate circle'],[808,-3478,'Mill Creek bridge'],[386,-3494,'Woodland Road'],
   [-1050,-3470,'West 119th Street'],[-1214,-3480,'Right on Lone Elm'],[-1211,-3825,'Lone Elm townhomes'],
   [-1105,-3820,'Foxfield • W 117th St'],[-1107,-3730,'Deer Run Street']];
 const shots=school?[[-1273,-4809,-1270,-4791,37],[-1366,-4899,-1388,-4904,42],
   [-1379,-4965,-1395,-4972,54],[-1216,-5087,-1090,-5263,135],[-992,-5224,-989,-5248,40]]:
   [[2194,-3332,2195,-3318,35],[-1212,-3580,-1150,-3640,125],[-1188,-3830,-1180,-3835,35],[-1062,-3732,-1062,-3707,46]];
 northRide={s,road,first:0,fox:true,market:false,school,auto:true,view:0,mode,elapsed:0,aligned:true,
  stages:stages.map(([x,z,t])=>[near(x,z),t]),shots:shots.map(([x,z,X,Z,w])=>[near(x,z),X,Z,w]),
  ring:near(1094,-3445),bend:near(-1213,-3472),entry:near(-1211,-3830),shops:near(-1218,-4763),
  college:near(-1384,-5089),schoolTurn:near(-1032,-5089)};
 trainS=bridgeStation-275;moveTrain(0);lastStreet=world.nearest(pos.x,pos.z).seg.name;cameraSnap=true;hud()
}
function foxSpeed(r,s){
 const approach=(station,v,span=0)=>v+.148*Math.max(0,Math.abs(station-s)-span);
 const stop=Math.max(.72,(r.road.len-s)*.57);
 if(!r.school)return Math.min(stop,21,approach(180,5.1),approach(314,5.2),approach(r.ring,8,55),
   approach(r.bend,5),s<180?7.3:s>r.entry?5.5:Math.min(17+Math.max(0,r.bend-s),approach(r.entry,4.9)));
 return Math.min(stop,s<r.entry?5.4:s<r.shops?Math.min(18,approach(r.entry,5),approach(r.shops,5)):
  s<r.college?5.8:s<r.schoolTurn?Math.min(17,approach(r.college,5),approach(r.schoolTurn,5)):7.4)
}
function foxCamera(r,H){
 const a=r.road.pose(r.s,4),sn=Math.sin(a.a),cs=Math.cos(a.a);
 let dx=sn,dz=cs,amount=0;
 for(const [s,x,z,w] of r.shots){
  if(Math.abs(s-r.s)>=w)continue;
  const d=Math.hypot(x-pos.x,z-pos.z)||1;
  amount=.41*(1+Math.cos(Math.PI*(s-r.s)/w));
  dx=lerp(sn,(x-pos.x)/d,amount);dz=lerp(cs,(z-pos.z)/d,amount)
 }
 const f=1/Math.max(.6,Math.hypot(dx,dz)),p=camera.aspect<.94?10:8.8;
 desired.set(pos.x-dx*f*p,H+3.15-.51*amount,pos.z-dz*f*p);
 desiredLook.set(pos.x+dx*f*6,H+1.42+(pos.x>2180?3.46:1.34)*amount,pos.z+dz*f*6)
}
function foxHUD(r){
 const dest=r.school?'Olathe Northwest':'117th Terrace';
 $('dispatchlabel').textContent=r.school?'SUNNYBROOK  /  ONW':'119TH  /  FOXFIELD';
 $('objective').textContent=r.stages.find(([s])=>s>r.s)?.[1]||dest;
 $('subobjective').textContent=distanceLabel(r.road.len-r.s)+' to '+dest+' · Steer to take over'
}
function foxArrival(){
 if(!playing||foot||target||active||Math.abs(speed)>1)return;
 const school=Math.hypot(pos.x+985,pos.z+5224)<12,fox=Math.hypot(pos.x+1062,pos.z+3732)<10;
 if(!fox&&!school)return;
 $('objective').textContent=school?'Olathe Northwest':'Foxfield Townhomes';
 $('subobjective').textContent=school?'21300 College Blvd':'West 117th Terrace';
 if(fox){lastStreet='West 117th Terrace';$('street').textContent=lastStreet}
 $('stopView').hidden=flat||noMotion;
 $('stopView').textContent=curbView==='courtAir'||curbView==='campusAir'?'Street':'Aerial';
 $('gardenWalk').hidden=false;
 $('gardenWalk').textContent=school?'More drives':'Continue to ONW'
}
