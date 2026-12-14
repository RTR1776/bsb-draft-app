// Walking shares world space and street collisions with driving. The detailed
// interior only replaces the outer footprint for people inside this doorway.
const entry=scene.getObjectByName('Laundry entry'),room=scene.getObjectByName('Spin room');
const insideWash=(x,z)=>x< -31.36&&x> -50.4&&z>203.56&&z<212.31;
const salonZ=190.505;
const insideSalon=(x,z)=>x< -31.12&&x> -41.9&&z>187.99&&z<193.01;
const inSalon=()=>foot&&insideSalon(pos.x,pos.z);
const bySalon=()=>Math.hypot(pos.x+28.26,pos.z-salonZ)<7.5;
const salonDoor=()=>foot&&!inSalon()&&pos.x<=-25.67&&pos.x>=-31.12&&Math.abs(pos.z-salonZ)<2.28&&Math.sin(pos.a)<.45;
const inShop=()=>foot&&(insideWash(pos.x,pos.z)||inSalon());
const atShop=()=>Math.hypot(pos.x+29,pos.z-205.22)<8.4;
const nearDoor=()=>foot&&atShop()&&!inShop()&&pos.x< -25.86&&pos.x> -31.38&&Math.abs(pos.z-205.2)<2.44&&Math.sin(pos.a)<.45;
const atCabinet=()=>foot&&insideWash(pos.x,pos.z)&&Math.hypot(pos.x+48.86,pos.z-206.24)<3.2;
const guide=[[-26.86,205.23],[-32.21,205.23],[-36.59,205.46],[-42.37,205.46],[-46.79,206.19]];
let curbView=false,steppingOut=0,stepSide=1;
let stepDistance=0,walkingTo=[],strideTime=0,stridePower=0,doorOpen=0,viewTurn=0,viewTilt=0,lookDrag=null;
function walkSolid(x,z){
 if(x>=-42.03&&x<=-30.81&&z>=187.86&&z<=193.18){
  if(x>-31.59)return Math.abs(z-salonZ)>.585;
  if(x< -41.65||z<188.746||z>192.007)return true;
  if(x< -40.9&&(z<189.37||z>191.6))return true;
  for(const X of [-33.82,-36.67,-39.52])if(Math.abs(x-X)<.413&&z<189.998)return true;
  if(Math.hypot(x+37.58,z-189.9)<.258)return true;
  return false
 }
 if(Math.hypot(x+30.726,z-189.444)<.169)return true;
 if(x>=-50.78&&x<=-30.86&&z>=203.23&&z<=212.68){
  if(x> -31.87)return z<204.59||z>205.813;
  if(x< -50.245||z<203.803||z>212.097)return true;
  if(x< -34.91&&x> -48.13&&(z<204.863||z>211.03))return true;
  if(x< -48.536&&z<207.35||x< -49.404&&z>208.4)return true;
  if(x< -33.65&&x> -34.85&&z>207.781)return true;
  if(x< -32.11&&x> -33.051&&((z>206.09&&z<207.31)||z>209.22))return true;
  if(x< -37.08&&x> -41.388&&Math.abs(z-207.95)<1.765)return true;
  return false
 }
 if(x> -27.41&&x< -26.38&&Math.abs(z-208.96)<1.34)return true;
 return world.blocked(x,z)
}
function walkToRoom(){
 if(!foot)return;
 const leaving=inShop();
 walkingTo=(leaving?[...guide].reverse():guide).filter(([x])=>leaving?x>pos.x+.08:x<pos.x-.08);
 if(!leaving&&pos.x> -31.3&&Math.abs(pos.z-205.23)>.29)walkingTo.unshift([Math.max(-30.33,pos.x),205.23]);
 if(leaving&&pos.z>205.84){
  if(pos.x< -41.74)walkingTo.unshift([pos.x,205.43]);
  else if(pos.x< -36.66)walkingTo.unshift([-36.7,pos.z],[-36.54,205.43]);
  else walkingTo.unshift([-35.53,pos.z],[-35.53,205.43])
 }
 viewTurn=0;viewTilt=0;camMode=0;keys.clear()
}
function startWalk(booth=false){
 endCircuit();endPursuit();restoreCity();active=null;target=null;route=[];beacon.visible=false;
 car=playerCar;car.visible=true;avatar.visible=false;foot=false;speed=slip=spinRate=turn=sideSpeed=0;
 viewTurn=viewTilt=camMode=0;walkingTo=[];minutes=1072;weather='Clear';
 Object.assign(pos,{x:-25.11,z:205.23,a:Math.PI});lastSafe={...pos};begin();curbView=!booth;hud();
 if(booth){
  toggleFoot();steppingOut=0;Object.assign(pos,{x:-46.82,z:206.24,a:-Math.PI/2});walkStep(0,0,0);openComet()
 }else toast(touch?'Tap Get out to explore':'Press E to get out',2800);
}
function walkStep(dt,steer,input){
 const run=isDown('shift',' '),prior=inShop();
 if(steer||input)walkingTo=[];
 let walk=input;
 if(walkingTo.length){
  const [x,z,walkingAim]=walkingTo[0],dx=x-pos.x,dz=z-pos.z,aim=Math.atan2(dx,dz);
  const diff=Math.atan2(Math.sin(aim-pos.a),Math.cos(aim-pos.a));
  pos.a+=clamp(diff,-5.1*dt,5.1*dt);
  walk=Math.abs(diff)<.07?1:0;
  if(Math.hypot(dx,dz)<.065){
   walkingTo.shift();walk=0;
   if(!walkingTo.length&&walkingAim==='return'){
    speed=0;toggleFoot();cameraSnap=true;tickHUD=99;return
   }
   if(!walkingTo.length){pos.a=inSalon()?Math.PI:prior||walkingAim? -Math.PI/2:Math.PI/2;tickHUD=99}
  }
 }else pos.a+=steer*dt*(prior?2.25:2.6);
 if(!lookDrag){viewTurn*=Math.exp(-dt*6);viewTilt*=Math.exp(-dt*6)}
 speed=walk*(run?(prior?3.35:4.93):prior?1.685:2.03);
 const dx=Math.sin(pos.a)*speed*dt,dz=Math.cos(pos.a)*speed*dt,oldX=pos.x,oldZ=pos.z;
 if(!hits(pos.x+dx,pos.z,pos.a))pos.x+=dx;
 if(!hits(pos.x,pos.z+dz,pos.a))pos.z+=dz;
 const moved=Math.hypot(pos.x-oldX,pos.z-oldZ);
 if(!moved&&walk){
  speed=0;
  if(walkingTo.length&&dt){walkingTo=[];toast('Steer around the obstacle.')}
 }
 const inside=inShop();if(inside)lastStreet=inSalon()?'Mike’s Barber Shop':'Xtreme Suds & Spin';
 if(prior!==inside){tickHUD=99;ping(inside?[784,988]:[659,494])}
 if(moved>0){
  stepDistance+=moved;
  const stepLength=run?.989:.714;
  if(stepDistance>=stepLength){stepDistance-=stepLength;footfall(inside,run)}
 }else if(!walk)stepDistance=.205;
 strideTime+=(moved>.00001?moved*(run?3.17:4.39)*Math.sign(speed):dt*1.81);
 stridePower=lerp(stridePower,speed?run?.748:.431:0,1-Math.exp(-dt*16));
 avatar.position.set(pos.x,inside?.157:.096+data.north.grade(pos.x,pos.z)+world.courtBlock.grade(pos.x,pos.z),pos.z);avatar.rotation.y=pos.a;
 walkAnim(avatar,strideTime,stridePower);
 if(steppingOut>0){
  steppingOut=Math.max(0,steppingOut-dt*1.7);
  const v=steppingOut*steppingOut*(3-2*steppingOut);
  const dx=Math.cos(car.rotation.y)*stepSide,dz=-Math.sin(car.rotation.y)*stepSide;
  avatar.position.x-=dx*v*.61;avatar.position.z-=dz*v*.61;
  const rig=avatar.userData;rig.root.position.y-=v*.179;
  rig.chest.rotation.x+=.43*v;
  for(const leg of rig.limbs){leg.hip.rotation.x-=v*.57;leg.knee.rotation.x+=v*1.17}
 }
}
// Short filtered sole impact with one quieter reflection on indoor tile.
function footfall(inside,run){
 if(!sound||!audioCtx||!noiseBuffer||modal||audioCtx.state!=='running')return;
 const t=audioCtx.currentTime,volume=run?.091:.059;
 const tap=(when,hz,v)=>{
  const src=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),g=audioCtx.createGain();
  src.buffer=noiseBuffer;filter.type='lowpass';filter.frequency.value=hz;
  g.gain.setValueAtTime(.0001,when);g.gain.linearRampToValueAtTime(v,when+.004);
  g.gain.exponentialRampToValueAtTime(.0001,when+.119);
  src.connect(filter).connect(g).connect(audioCtx.destination);
  src.start(when,(t*1.12)%1.55,.125)
 };
 const tone=(inside?900:572)+94*Math.sin(t*4);
 tap(t,tone,volume);tap(t+.043,tone*.479,volume*.759);
 if(inside)tap(t+.104,tone*.84,volume*.169)
}
function walkCamera(){
 const a=pos.a+viewTurn,s=Math.sin(a),c=Math.cos(a),tight=inShop()||salonDoor()||Math.abs(pos.x+31.5)<1.5&&Math.abs(pos.z-205.18)<1.15;
 const fp=camMode===1;
 // Raise the gaze gradually while approaching the tower from the plaza.
 const libraryPitch=clamp(1-Math.abs(pos.x-243)/31,0,1)*clamp(1-Math.abs(pos.z+249)/22,0,1)*Math.max(0,-c);
 const courtPitch=clamp(1-Math.abs(pos.x-42)/37,0,1)*clamp(1-Math.abs(pos.z+243)/23,0,1)*Math.max(0,-c);
 const marketPitch=clamp(1-Math.abs(pos.x-2195)/46,0,1)*clamp(1-Math.abs(pos.z+3332)/21,0,1)*Math.max(0,c);
 const pitch=viewTilt+.173*libraryPitch+.254*courtPitch+.246*marketPitch;
 const grade=world.courtBlock.grade(pos.x,pos.z);
 let ahead=fp?4.5:2.48;
 desiredLook.set(pos.x+s*ahead,(fp?1.648:1.254)+pitch*ahead+grade,pos.z+c*ahead);
 let distance=fp?-.145:tight?1.82:camMode===2?5.8:3.51;
 const offset=fp?0:tight?.288:.337;
 let allowed=distance;
 if(!fp)for(let j=.1;j<=distance;j+=.075){
  const x=pos.x-s*j+c*offset,z=pos.z-c*j-s*offset;
  if(walkSolid(x,z)){allowed=Math.max(.075,j-.145);break}
 }
 const facing=allowed<.48;
 const overCar=Math.hypot(pos.x-car.position.x,pos.z-car.position.z)<3.98;
 const height=facing?1.727:tight?1.791:overCar?2.69:camMode===2?3.76:1.85;
 desired.set(pos.x-s*allowed+c*(facing?0:offset),height+grade-pitch*Math.max(0,allowed),pos.z-c*allowed-s*(facing?0:offset));
 if(facing)desiredLook.y=1.684+grade+pitch*ahead;
 avatar.visible=!facing;
 if(allowed<distance-.12||facing)cameraSnap=true
}
function walkLight(dt){
 salonLight(dt);
 const proximity=Math.hypot(pos.x+31.38,pos.z-205.18);
 const open=foot&&proximity<2.16;
 doorOpen=lerp(doorOpen,open?1:0,1-Math.exp(-dt*8));
 entry.position.z=205.1845+doorOpen*1.476;
 const dist=Math.hypot(camera.position.x+39.6,camera.position.z-207.8);
 room.visible=dist<24;
 if(room.visible)for(const lamp of room.children)lamp.intensity=(.95+lightLevel.value*1.11)*(lamp.position.x< -48?1.55:1);
 if(insideWash(camera.position.x,camera.position.z))rainLines.visible=false
}
function marketReturn(){
 const parked=car.position;
 return foot&&pos.x>2174&&pos.x<2215&&pos.z> -3329.5&&pos.z< -3322&&
  Math.abs(parked.x-2194.4)<22&&Math.abs(parked.z+3332)<1.9
}
function returnAcrossWalk(){
 keys.clear();viewTurn=viewTilt=0;
 // Cross the gap between the two lines of bollards before turning.
 const lane=pos.x>2194?2208.89:2180.13;
 walkingTo=[];
 if(pos.z> -3326.73)walkingTo.push([pos.z> -3325.25?lane:pos.x,pos.z]);
 walkingTo.push([Math.abs(pos.x-lane)<2?lane:pos.x,-3328.48],[car.position.x,-3328.48,'return']);
 tickHUD=99
}
function footUI(){
 const atCar=foot&&!inShop()&&cars.some(o=>o.visible&&!o.userData.npc&&Math.hypot(pos.x-o.position.x,pos.z-o.position.z)<4.4);
 const walk=nearDoor()||salonDoor();
 const near=!foot&&!active&&!chase&&(atShop()||bySalon())&&Math.abs(speed)<2.1;
 const action=walkingTo.length?'Stop walking':atSeat()?'Take a seat':atCabinet()?'Play Neon Comet':walk?'Walk inside':inShop()?'Walk out':foot?(atCar?'Get in':''):Math.abs(speed)<2.1&&!active?.circuit&&!demo&&!chase?'Get out':'';
 $('interact').hidden=!action;$('interact').textContent=(touch?'':'E  ·  ')+action;
 const cross=canWalkBlock();
 $('turnBack').hidden=!!walkingTo.length||!(atSeat()||atCabinet()||cross||atCar&&walk);
 $('turnBack').textContent=atSeat()||atCabinet()?'Walk out':cross?(bySalon()?'To arcade':'To barber'):'Get in car';
 const toCar=marketReturn()&&!atCar;
 $('nextShop').hidden=!!walkingTo.length||(!toCar&&(!cross||!atCar||!walk));
 $('nextShop').textContent=toCar?'Back to car':'Get in car';
 $('forwardKey').textContent=foot?'Walk':'Go';$('reverseKey').textContent=foot?'Back':'Brake';
 if(!foot&&!near)return;
 if(foot&&!target&&!active&&pos.x>2143&&pos.x<2253&&pos.z> -3440&&pos.z< -3243){
  $('dispatchlabel').textContent='18101 W 119TH ST';
  $('objective').textContent='Hy-Vee • Ridgeview';
  $('subobjective').textContent=walkingTo.length?'Walking back to your car':'Walk along the storefront or return to your car.';
  return
 }
 if(foot&&!target&&!active&&pos.x>8&&pos.x<81&&pos.z>-277&&pos.z<-235){
  $('dispatchlabel').textContent=flat?'2D MAP · WEBGL UNAVAILABLE':'150 W SANTA FE ST';
  $('objective').textContent='Courthouse plaza';
  $('subobjective').textContent='Drag to look around.'+(car.position.z>-236&&car.position.z<-216&&Math.abs(car.position.x-42)<42?' Car on Santa Fe.':'');
  return
 }
 if(foot&&!target&&!active&&pos.x>202&&pos.x<282&&pos.z>-280&&pos.z<-236){
  $('dispatchlabel').textContent=flat?'2D MAP · WEBGL UNAVAILABLE':'260 E SANTA FE ST';
  $('objective').textContent='Library plaza';
  $('subobjective').textContent='Drag to look around.'+(car.position.z> -236&&car.position.z< -216&&Math.abs(car.position.x-242)<42?' Car on Santa Fe.':'');
  return
 }

 if(!target&&!active&&(bySalon()||inSalon())){
  $('dispatchlabel').textContent=flat?'2D MAP · WEBGL UNAVAILABLE':'219 S KANSAS AVE';
  $('objective').textContent=atSeat()?'The middle chair':'Mike’s Barber Shop';
  $('subobjective').textContent=walkingTo.length?'Steer to take over.':atSeat()?'Sit down to try a new look.':inSalon()?'Find the middle chair.':foot?'Walk in for a haircut or visit the arcade.':'Get out for a haircut and a new look.';
  return
 }
 if(!target&&!active){
  $('dispatchlabel').textContent=flat?'2D MAP · WEBGL UNAVAILABLE':inShop()?'223 S KANSAS AVE':atShop()?'AFTER HOURS':'EXPLORING';
  $('objective').textContent=atCabinet()?'Neon Comet':near||walk?'Xtreme Suds & Spin':inShop()?'Find the arcade cabinet':'On foot';
  $('subobjective').textContent=walkingTo.length?'Steer to take over.':atCabinet()?'Set a high score. Beat it on the next turn.':inShop()?'Follow the aisle to the neon sign.':walk?'Walk through the sliding door.':near?'Get out to find the arcade inside.':touch?'Drag to look around. Hold Run to sprint.':'Drag to look around · Shift to run · C for first person'
 }
}
function interact(){
 if(!playing||modal)return;
 if(walkingTo.length){walkingTo=[];return}
 if(atSeat()){openCut();return}
 if(inSalon()||salonDoor()){walkSalon();return}
 if(atCabinet()){openComet();return}
 if(inShop()||nearDoor())walkToRoom();
 else toggleFoot();
 tickHUD=99
}
$('interact').onclick=interact;$('turnBack').onclick=()=>atSeat()?walkSalon():atCabinet()?walkToRoom():canWalkBlock()?walkBlock():toggleFoot();
$('nextShop').onclick=()=>marketReturn()?returnAcrossWalk():toggleFoot();
$('afterHours').onclick=()=>startWalk();
const dragSurface=$('view');
dragSurface.addEventListener('pointerdown',e=>{
 if(!foot||modal||flat)return;
 curbView=false;dragSurface.setPointerCapture(e.pointerId);lookDrag={id:e.pointerId,x:e.clientX,y:e.clientY,a:viewTurn,t:viewTilt}
});
dragSurface.addEventListener('pointermove',e=>{
 if(!lookDrag||lookDrag.id!==e.pointerId||!foot||modal)return;
 const t=lookDrag;
 viewTurn=t.a+(t.x-e.clientX)*5.8/innerWidth;viewTilt=clamp(t.t+(e.clientY-t.y)*1.6/innerHeight,-.29,.39);
 if(camMode===1){pos.a+=viewTurn;t.a=viewTurn=0;t.x=e.clientX}
});
dragSurface.addEventListener('lostpointercapture',()=>{lookDrag=null});
// The map fallback shows the aisle, door gap, folding tables and cabinet too.
function washMap(c,px,py,scale){
 function rect(x,z,w,d,color){
  c.fillStyle=color;c.fillRect(px(x),py(z),w*scale,d*scale)
 }
 rect(-50.4,203.4,18.88,9.1,'#26333b');rect(-50.18,203.59,18.41,8.72,'#9d9788');
 rect(-32,204.58,.68,1.21,'#efe2c1');
 for(let i=0;i<13;i++)for(const z of [203.84,211.27]){
  rect(-47.51+i*.941,z,.85,.784,'#263339');rect(-47.42+i*.941,z+.08,.679,.573,'#83b7c2')
 }
 for(const z of [206.25,208.24])rect(-41.23,z,4.08,1.374,'#e6d2b8');
 rect(-49.92,205.18,1.09,2.13,'#522156');rect(-49.12,205.24,.23,1.99,'#53edd5');
 c.fillStyle='#fff';c.font='bold 13px sans-serif';c.fillText('ARCADE',px(-49.8),py(204.81));
}
