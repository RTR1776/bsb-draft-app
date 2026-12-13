// Mike's and the laundry share a sidewalk and the same playable character.
const salonDoorMesh=scene.getObjectByName('Salon door'),spiral=scene.getObjectByName('Shop spiral'),
 shopLights=scene.getObjectByName('Salon lighting'),barber=person(0xb0a284,0x995c42,false,true);
barber.position.set(-37.58,.158,189.9);
barber.scale.set(.952,1.005,1.014);
const atSeat=()=>inSalon()&&Math.hypot(pos.x+36.67,pos.z-190.52)<1.325;
const canWalkBlock=()=>foot&&!inShop()&&pos.x>=-30.6&&pos.x< -25.78&&(Math.abs(pos.z-salonZ)<2.35||Math.abs(pos.z-205.23)<2.35);
// Keep both guidance and manual walking subject to the same obstacles.
function guideOnFoot(points){
 walkingTo=points.filter(([x,z])=>Math.hypot(pos.x-x,pos.z-z)>.065);
 viewTurn=viewTilt=camMode=0;keys.clear();curbView=false;tickHUD=99
}
function walkBlock(){
 if(!canWalkBlock())return;
 const z=bySalon()?205.23:salonZ;
 guideOnFoot([[-27.81,pos.z],[-27.81,z,true]])
}
function walkSalon(){
 if(inSalon()){
  guideOnFoot([[pos.x,salonZ],[-32,salonZ],[-30.28,salonZ],[-26.86,salonZ]])
 }else{
  guideOnFoot([[Math.max(-30.25,pos.x),salonZ],[-32.21,salonZ],[-36.67,salonZ]])
 }
}
function startSalon(chair=false){
 startWalk();curbView=!chair;pos.z=salonZ;lastSafe={...pos};syncCar();cameraSnap=true;hud();
 if(chair){
  toggleFoot();steppingOut=0;Object.assign(pos,{x:-36.67,z:salonZ,a:Math.PI});
  walkStep(0,0,0);openCut()
 }else toast(touch?'Tap Get out for a haircut':'Press E to step out at Mike’s',2800)
}
function salonLight(dt){
 const inside=insideSalon(camera.position.x,camera.position.z);
 const close=Math.hypot(camera.position.x+36.67,camera.position.z-salonZ)<17;
 const opening=foot&&Math.hypot(pos.x+31.13,pos.z-salonZ)<2.425;
 salonDoorMesh.rotation.y=lerp(salonDoorMesh.rotation.y,opening?-1.57:0,1-Math.exp(-dt*11));
 shopLights.visible=barber.visible=close;
 if(!close)return;
 if(!noMotion)spiral.rotation.y=simTime*1.81;
 if(inside){rainLines.visible=false;world.sun.intensity*=.26}
 walkAnim(barber,simTime*1.33,0);
 const {chest,neck,limbs}=barber.userData;
 barber.position.set(modal==='style'?-37.23:-37.58,.158,modal==='style'?190.116:189.9);
 barber.rotation.y=modal==='style'?2.365:1.12;
 neck.rotation.y=modal==='style'?-.082:clamp(Math.atan2(pos.x+37.58,pos.z-189.9)-barber.rotation.y,-.42,.49);
 neck.rotation.x=(modal==='style'?.36:.04)+.025*Math.sin(simTime*3.31);
 chest.rotation.x=.056+.012*Math.cos(simTime*1.78);
 for(const arm of limbs){
  arm.arm.rotation.x=modal==='style'?-.11:-.135;
  arm.elbow.rotation.x=modal==='style'?-1.17-.055*Math.cos(simTime*4.26):-.83;
  arm.arm.rotation.z=arm.side*.173
 }
}
function salonMap(c,px,py,scale){
 const rect=(x,z,w,d,col)=>{c.fillStyle=col;c.fillRect(px(x),py(z),w*scale,d*scale)};
 rect(-41.99,187.92,10.84,5.18,'#193435');rect(-41.68,188.71,10.21,3.327,'#c3ac87');
 rect(-31.59,189.906,.84,1.21,'#efd3a7');
 for(const x of [-33.82,-36.67,-39.52]){
  rect(x-.373,189.26,.746,.758,'#8a3826');rect(x-.85,188.27,1.7,.146,'#e4eae0')
 }
 c.fillStyle='#fff';c.font='bold 12px sans-serif';c.fillText("MIKE’S",px(-37.37),py(188.39));
}
const choices={
 hair:['Taper','Side part','Waves','Buzz cut'],
 beard:['Clean shave','Stubble','Full beard'],
 shades:['No glasses','Smoked','Amber'],
 coat:['Atlantic','Oxblood','Sand','Pine','Black']
};
function readLook(){
 const value={};
 for(const [key,list] of Object.entries(choices)){
  const i=saved.look?.[key];
  value[key]=Number.isInteger(i)&&i>=0&&i<list.length?i:({hair:1,beard:1,shades:0,coat:0})[key]
 }
 return value
}
let style,styleTurn=0,closeView=false,spinDrag=null;
function repaint(){
 dressAvatar(style);
 for(const k of Object.keys(choices))$(k+'Value').textContent=choices[k][style[k]];
}
function cycleStyle(k){
 if(modal!=='style')return;
 style[k]=(style[k]+1)%choices[k].length;repaint();
 $('copyLook').textContent='Copy look link'
}
function openCut(){
 if(!atSeat()||modal)return;
 keys.clear();walkingTo=[];lookDrag=null;styleTurn=.175;closeView=false;
 modal='style';style=readLook();speed=0;avatar.visible=true;updateAudio();
 for(const name of ['hud','touch','pause','radio'])$(name).hidden=true;
 $('stylist').hidden=false;$('framing').textContent='Zoom in';
 if(flat){
  $('stylist').classList.add('mapOnly');
  $('stylist').querySelector?.('.cutTitle span')?.replaceChildren('2D MODE')
 }
 $('copyLook').textContent='Copy look link';
 $('cutHair').focus();repaint();showCut(0)
}
function finishCut(keep){
 if(modal!=='style')return;
 if(keep){saved.look={...style};save();ping([523,659,784])}
 else dressAvatar(readLook());
 $('stylist').hidden=true;spinDrag=null;modal='';keys.clear();
 for(const name of ['hud','touch','pause','radio'])$(name).hidden=false;
 camera.clearViewOffset();camera.fov=58;camera.near=.36;camera.far=2000;camera.updateProjectionMatrix();
 walkStep(0,0,0);avatar.visible=true;cameraSnap=true;tickHUD=99;
 if(!flat)blinkPortrait(0);
 if(keep)toast('Look saved on this device')
}
function showCut(dt){
 if(!noMotion)simTime+=dt;
 // Pose the existing rig on the actual middle chair. Keep the walker at
 // the aisle for the return, just as the car stays at the curb.
 const {limbs,chest,neck}=avatar.userData;
 walkAnim(avatar,simTime*1.26,0);blinkPortrait(simTime);
 avatar.position.set(-36.67,-.105,189.669);avatar.rotation.y=Math.PI;
 chest.rotation.x=.02;neck.rotation.x=-.014;neck.rotation.y=.095*Math.sin(simTime*.713);
 for(const {side,hip,knee,shoe,arm,elbow,hand} of limbs){
  hip.rotation.set(-1.527,0,side*.131);knee.rotation.x=1.306;shoe.rotation.x=.22;
  arm.rotation.set(-.186,0,side*.344);elbow.rotation.x=-1.316;hand.rotation.x=.174
 }
 if(flat)return;
 const portrait=innerWidth<=innerHeight||innerWidth<=630&&innerHeight>490;
 const panel=innerHeight<=490?clamp(innerWidth*.35,218,302):clamp(innerWidth*.29,272,370);
 const h=closeView?.72:1.02;
 const dist=portrait?Math.max(closeView?.811:.97,h*.49/camera.aspect):h;
 const turn=styleTurn;
 camera.near=.058;camera.far=26;camera.fov=portrait?56:43;
 const left=portrait?0:(panel+innerWidth*(innerHeight<=490?.03:.04))*.48;
 const top=portrait?innerHeight*.212:0;
 camera.setViewOffset(innerWidth,innerHeight,left,top,innerWidth,innerHeight);
 camera.position.set(-36.67+dist*Math.sin(turn),closeView?1.48:1.528,189.669-dist*Math.cos(turn));
 camera.lookAt(-36.67,portrait?1.46:closeView?1.471:1.417,189.625);
 world.sky.position.copy(camera.position);skyUpdate(dt)
}
// A link can only preview a valid combination. Only Keep look writes it to disk.
function decodeLook(hash){
 const match=/^#chair-([0-3])([0-2])([0-2])([0-4])$/.exec(hash);
 if(!match)return null;
 return {hair:+match[1],beard:+match[2],shades:+match[3],coat:+match[4]}
}
function lookLink({hair,beard,shades,coat}){
 return '#chair-'+hair+beard+shades+coat
}
async function copyGameLink(button,hash){
 const url='https://olathe-night-shift.vercel.app/'+hash;
 try{
  await navigator.clipboard.writeText(url);
  button.textContent='Link copied'
 }catch{
  window.prompt?.('Copy this game link',url)
 }
}
$('copyLook').onclick=()=>copyGameLink($('copyLook'),lookLink(style));
function turnChair(delta){styleTurn=clamp(styleTurn+delta,-1.099,1.04)}
function styleKey(e,k,down){
 if(k==='tab')return;
 e.preventDefault();
 if(!down||e.repeat)return;
 if(k==='escape')finishCut(false);
 if(k==='e')finishCut(true);
 if(k==='arrowleft'||k==='a')turnChair(-.3);
 if(k==='arrowright'||k==='d')turnChair(.3);
 if(k==='c')$('framing').click();
 if(['1','2','3','4'].includes(k))cycleStyle(Object.keys(choices)[Number(k)-1]);
 if(k==='enter'||k===' ')e.target?.click?.()
}
for(const k of Object.keys(choices))$('cut'+k[0].toUpperCase()+k.slice(1)).onclick=()=>cycleStyle(k);
$('profileLeft').onclick=()=>turnChair(-.37);$('profileRight').onclick=()=>turnChair(.37);
$('framing').onclick=()=>{$('framing').textContent=closeView?'Zoom in':'Zoom out';closeView=!closeView};
$('cancelCut').onclick=()=>finishCut(false);$('saveCut').onclick=()=>finishCut(true);
$('spinZone').addEventListener('pointerdown',e=>{
 $('spinZone').setPointerCapture(e.pointerId);spinDrag={id:e.pointerId,x:e.clientX}
});
$('spinZone').addEventListener('pointermove',e=>{
 if(e.pointerId!==spinDrag?.id)return;
 turnChair((e.clientX-spinDrag.x)*4/innerWidth);spinDrag.x=e.clientX
});
$('spinZone').addEventListener('lostpointercapture',()=>{spinDrag=null});
$('barberStart').disabled=false;$('barberStart').onclick=()=>startSalon();
dressAvatar(readLook());
