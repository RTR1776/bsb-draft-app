// All units in metres and seconds. Patrols live outside the civilian traffic graph.
let chase=null,sideSpeed=0,spinRate=0,inspectionAngle=0,lastStrike=null;
const patrols=[],dents=new Map(),marks=[],debris=[],pushed=new Map();
const twoPi=2*Math.PI;
function lightMap(){
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const c=cv.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
 for(const [k,a] of [[0,1],[.09,.71],[.28,.32],[.58,.12],[1,0]])g.addColorStop(k,'rgba(255,255,255,'+a+')');
 c.fillStyle=g;c.fillRect(0,0,128,128);return new T.CanvasTexture(cv)
}
const haloMap=lightMap();
function buildPatrol(index){
 const obj=window.makeCar(T,'#142437',false);
 Object.assign(obj.userData,{kind:'coupe',color:'#172c3c',patrol:true});
 function part(x,y,z,w,h,d,color,lit=false){
  const m=lit?new T.MeshBasicMaterial({color}):new T.MeshPhongMaterial({color,shininess:80});
  const b=new T.Mesh(new T.BoxGeometry(w,h,d),m);
  b.position.set(x,y,z);obj.add(b);return b
 }
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
 const g=canvas.getContext('2d');g.fillStyle='#f5f1da';g.fillRect(0,0,512,128);
 g.fillStyle='#203549';g.font='italic 900 87px Arial';g.fillText('POLICE',93,87,390);
 g.fillRect(0,96,512,14);g.fillStyle='#c79842';g.fillRect(0,113,512,10);
 g.beginPath();g.moveTo(17,18);g.lineTo(74,18);g.lineTo(67,65);g.lineTo(45,83);g.lineTo(22,65);g.fill();
 const logo=new T.MeshLambertMaterial({map:new T.CanvasTexture(canvas)});
 part(0,1.456,-.112,1.317,.058,.276,0x131920);
 const flash=[];
 for(const s of [-1,1]){
  const door=new T.Mesh(new T.PlaneGeometry(2.03,.47),logo);
  door.rotation.y=s*Math.PI/2;door.position.set(.976*s,.603,-.078);obj.add(door);
  part(s*.45,.515,2.38,.072,.525,.102,0x17212b);
  part(s*.47,.54,-2.346,.24,.045,.021,0xf8f5c9,true);
  const color=s===-1?0x2377ff:0xff2036;
  const bar=part(s*.357,1.554,-.11,.571,.132,.245,color,true);
  const glow=new T.Sprite(new T.SpriteMaterial({map:haloMap,color,blending:T.AdditiveBlending,depthWrite:false}));
  glow.scale.set(2.8,1.92,1);glow.position.copy(bar.position);obj.add(glow);
  const spot=new T.Mesh(new T.PlaneGeometry(6,8),new T.MeshBasicMaterial({map:haloMap,color,transparent:true,depthWrite:false,opacity:.47,blending:T.AdditiveBlending}));
  spot.rotation.x=-Math.PI/2;spot.position.set(s*1.28,.059,.37);obj.add(spot);
  flash.push({bar,glow,spot,color})
 }
 for(const y of [.41,.655])part(0,y,2.394,1.05,.065,.068,0x131b25);
 shadowFor(obj,3.5,6);scene.add(obj);
 const lamp=index?null:new T.PointLight(0x286eff,0,11,1.24);
 if(lamp){lamp.position.set(0,1.86,0);obj.add(lamp)}
 return {obj,flash,lamp,v:0,progress:0,index}
}
function flashPatrol(p,t){
 const phase=noMotion?0:Math.floor(t*3.7+p.index*.76)%2;
 for(const [i,l] of p.flash.entries()){
  const level=noMotion?.6:i===phase?1:.095;
  l.bar.material.color.setHex(l.color).multiplyScalar(level*2.2);
  l.glow.material.opacity=.89*level;l.spot.material.opacity=.61*level
 }
 if(p.lamp){p.lamp.color.setHex(p.flash[phase].color);p.lamp.intensity=noMotion?1.4:3.85}
}
let wail;
function pursuitAudio(){
 if(!audioCtx)return;
 const t=audioCtx.currentTime;
 if(!wail&&sound&&chase){
  const osc=audioCtx.createOscillator(),amp=audioCtx.createGain();
  osc.type='triangle';amp.gain.value=0;osc.connect(amp);amp.connect(audioCtx.destination);osc.start();wail={osc,amp}
 }
 if(!wail)return;
 const live=chase&&playing&&sound&&!modal;
 wail.amp.gain.setTargetAtTime(live?.032/(1+chase.gap/21):0,t,.067);
 if(live)wail.osc.frequency.setTargetAtTime(820+305*Math.sin(simTime*(chase.gap<13?9.7:3.4)),t,.073)
}
function endPursuit(){
 if(chase){
  for(const n of moving)n.obj.visible=true;
  for(const obj of chase.crossing)obj.visible=false
 }
 chase=null;for(const p of patrols)p.obj.visible=false;pursuitAudio();
 $('rear').hidden=true
}
const crossingTraffic=[];
function crossTown(r){
 // Controlled opposing traffic makes attempts comparable even after a long pause.
 for(let i=0;i<r.crossing.length;i++){
  const obj=r.crossing[i];
  if(pushed.has(obj))continue;
  const velocity=obj.userData.passingSpeed=[8,11,12,9,10][i];
  const x=[-199,-460,-634,-753,-994][i]+r.time*velocity;
  if(x>-50){obj.visible=false;continue}
  const spot=nearFrom(x,obj.position.z,westbound);
  const a=Math.atan2(-spot.seg.dx,-spot.seg.dz);
  obj.position.set(x,.065,spot.z+2.6);obj.rotation.y=a
 }
}
const westbound=segments.filter(s=>s.name==='West Santa Fe Street'&&s.dx<0);
const finishLine={name:'Cross Parker Street',stop:nearFrom(-1242,-256,westbound)};
function startWest(pursuit){
 endCircuit();endPursuit();restoreCity();active=null;foot=false;avatar.visible=false;car=playerCar;car.visible=true;
 Object.assign(pos,{x:-63,z:-227.74,a:-1.5966});
 lastSafe={...pos};camMode=0;speed=turn=slip=cool=shake=0;
 minutes=pursuit?1128:986;weather=pursuit?'Rain':'Clear';
 if(pursuit){
  if(!patrols.length)patrols.push(buildPatrol(0),buildPatrol(1));
  const trail=[];
  for(let h=-42;h<=0;h+=2)trail.push({x:pos.x-h,z:pos.z-.026*h,s:h});
  if(!crossingTraffic.length){
   for(let i=0;i<5;i++)crossingTraffic.push(addCar(-140,.001,1.57,colors[i+2]));
  }
  for(const o of crossingTraffic){o.visible=true;o.position.z=-236}
  for(const n of moving)n.obj.visible=false;
  chase={trail,time:0,s:0,gap:19,held:0,started:false,crossing:crossingTraffic};
  crossTown(chase);
  for(const p of patrols){
   p.v=0;p.progress=p.index?-33:-19;p.obj.visible=true;
   p.obj.position.set(pos.x-p.progress,.065,pos.z-.026*p.progress+(p.index?3.3:0));p.obj.rotation.y=pos.a;
   flashPatrol(p,0)
  }
 }
 begin();setTarget(finishLine);hud();toast(pursuit?(touch?'Hold Go to start the chase':'Accelerate to start the chase'):'Westbound • follow Santa Fe to Parker',2500);
}
function finishPursuit(won){
 const run=chase,prior=saved.parker;
 if(won&&(!prior||prior>run.time)){saved.parker=run.time;save()}
 endPursuit();target=null;route=[];beacon.visible=false;speed=turn=sideSpeed=spinRate=0;
 panel('pursuit',won?'Clear of Parker':run.held>=3.5?'Caught on Santa Fe':'Out of time',
 '<div class="resultTime">'+precise(run.time)+'</div><p>'+Math.round(Math.max(0,1-wear())*100)+'% car condition'+
 (saved.parker?' · Best run '+precise(saved.parker):'')+'</p><div class="actions"><button class="primary" id="retry">Run again</button><button id="keep">Free drive</button><button id="homeward">Title screen</button></div>');
 $('retry').onclick=()=>startWest(true);$('keep').onclick=close;$('homeward').onclick=titleScreen
}
// A short history of distance travelled lets the units follow the actual turns taken by the driver.
function pursuitStep(dt){
 const r=chase;
 if(!r.started&&Math.abs(speed)>.15)r.started=true;
 for(const p of patrols)flashPatrol(p,simTime);
 if(!r.started)return;
 r.time+=dt;crossTown(r);
 const path=r.trail,tail=path[path.length-1],travel=Math.hypot(pos.x-tail.x,pos.z-tail.z);
 r.s=tail.s+travel;
 if(travel>=1.25)path.push({x:pos.x,z:pos.z,s:r.s});
 if(path.length>480)path.shift();
 r.gap=Infinity;
 for(const p of patrols){
  const obj=p.obj,q=obj.position,dx=pos.x-q.x,dz=pos.z-q.z,gap=Math.hypot(dx,dz);
  const behind=r.s-p.progress,following=5+p.index*5;
  let best=Infinity,look=pos;
  for(const pt of path){
   if(pt.s<p.progress-2)continue;
   if(pt.s>p.progress+19)break;
   const d=(pt.x-q.x)**2+(pt.z-q.z)**2;if(d<best){best=d;p.progress=Math.max(pt.s,p.progress)}
  }
  for(const pt of path)if(pt.s>p.progress+5.3+p.v*.32){look=pt;break}
  const tx=look.x,tz=look.z+(p.index&&behind>13?Math.min(2.75,(behind-13)*.39):0);
  const angle=Math.atan2(tx-q.x,tz-q.z),turn=angle-obj.rotation.y;
  const maxYaw=dt*(1.42-p.v*.019),a=obj.rotation.y+clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-maxYaw,maxYaw);
  const desired=Math.min(28.7+2.8*Math.sin(r.time*.51)-p.index*.4,Math.max(0,Math.abs(speed)+.61*(behind-following)),Math.max(0,(gap-following)*2+Math.abs(speed)));
  p.v=clamp(p.v+clamp(desired-p.v,-20*dt,8.65*dt),0,33);
  const x=q.x+Math.sin(a)*p.v*dt,z=q.z+Math.cos(a)*p.v*dt;
  if(gap>4.93&&!(p.index&&Math.hypot(patrols[0].obj.position.x-x,patrols[0].obj.position.z-z)<4.8)&&!bodyBlocked(x,z,a,2.33)){
   q.x=x;q.z=z;obj.rotation.y=a
  }else{p.v*=.84;if(gap>6)obj.rotation.y=a}
  r.gap=Math.min(gap,r.gap)
 }
 r.held=clamp(r.held+dt*(r.gap<10.5&&Math.abs(speed)<3.7?1:-1.5),0,4);
 if(pos.x<=-1227.4&&Math.abs(pos.z+250)<21)return finishPursuit(true);
 if(r.time>=85||r.held>=3.5)finishPursuit(false)
}
function drawPursuitMap(c,px,py,scale){
 if(!chase)return;
 for(const p of patrols){
  const q=p.obj.position;
  c.save();c.translate(px(q.x),py(q.z));c.rotate(-p.obj.rotation.y);const size=clamp(scale,2.7,8);
  c.fillStyle='#142336';c.fillRect(-size,-2.27*size,2*size,4.54*size);
  c.fillStyle='#f2eee4';c.fillRect(-size,-1.4*size,2*size,2.8*size);
  for(let j=0;j<2;j++){
   c.fillStyle=j?'#fc5252':'#379cff';c.shadowColor=c.fillStyle;c.shadowBlur=noMotion?4:5+5*Math.sin(simTime*11+j*Math.PI);c.fillRect((j-1)*size*1.32,-.45*size,1.32*size,size)
  }c.restore()
 }
}
const rearCamera=new T.PerspectiveCamera(39,3.3,.12,178);
function rearView(){
 const show=!!chase&&!modal&&!flat&&camMode!==2&&innerWidth>=840&&innerHeight>415;
 $('rear').hidden=!show;if(!show)return;
 const w=Math.floor(Math.min(innerWidth*.255,332)),h=Math.floor(w/3.3),l=Math.floor((innerWidth-w)*.5),b=innerHeight-h-21;
 const el=$('rear');el.style.width=w+'px';el.style.height=h+'px';
 const s=Math.sin(pos.a),c=Math.cos(pos.a);
 rearCamera.position.set(pos.x-s*2.07,1.54,pos.z-c*2.07);rearCamera.lookAt(pos.x-14*s,1.23,pos.z-14*c);
 const update=renderer.shadowMap.autoUpdate;
 renderer.shadowMap.autoUpdate=false;
 renderer.setScissorTest(true);renderer.setScissor(l,b,w,h);renderer.setViewport(l,b,w,h);
 try{renderer.render(scene,rearCamera)}finally{
  renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight);renderer.shadowMap.autoUpdate=update
 }
}
// Reversible deformation in each vehicle's local space. Wheel pivots stay on their axles.
function wear(obj=car){return dents.get(obj)?.wear||0}
function dent(obj,contact,strength,direction){
 const yaw=obj.rotation.y,s=Math.sin(yaw),c=Math.cos(yaw);
 const dx=contact.x-obj.position.x,dz=contact.z-obj.position.z;
 const u=clamp(c*dx-s*dz,-.96,.96),v=clamp(s*dx+c*dz,-2.35,2.35);
 const fx=(c*contact.nx-s*contact.nz)*direction,fz=(s*contact.nx+c*contact.nz)*direction;
 if(!dents.has(obj)){
  const meshes=[];
  for(const node of obj.children){
   if(!node.isMesh||obj.userData.wheels?.includes(node)||node.material.transparent||node.position.y>1.3)continue;
   const attr=node.geometry.attributes.position;if(!attr)continue;
   // Each vehicle owns its deformed buffers even when the source model is shared.
   const source=node.geometry;node.geometry=source.clone();
   meshes.push({node,source,original:attr.array})
  }
  dents.set(obj,{meshes,wear:0,pull:0})
 }
 const state=dents.get(obj);
 state.wear=Math.min(.88,state.wear+strength*.45);
 state.pull=clamp(state.pull+u*strength*.028,-.042,.042);
 const radius=.72+strength*1.07;
 for(const {node,original} of state.meshes){
  const geom=node.geometry,attr=geom.attributes.position,col=geom.attributes.color;
  node.updateMatrix();
  const inverse=node.matrix.clone().invert(),p=new T.Vector3(),o=new T.Vector3();
  for(let i=0;i<attr.count;i++){
   o.fromArray(original,i*3).applyMatrix4(node.matrix);
   const d=Math.hypot(o.x-u,(o.y-.57)*1.48,o.z-v);
   if(d>=radius)continue;
   const t=1-d/radius,bend=t*t*(3-2*t),fold=Math.sin(o.z*16+o.x*10+.3);
   p.fromBufferAttribute(attr,i).applyMatrix4(node.matrix);
   const amount=strength*bend*(.39+.076*fold);
   p.x+=fx*amount;p.z+=fz*amount;
   p.y+=amount*(.32+.23*fold)*(o.y>.48?1:-.34);
   const delta=p.clone().sub(o).clampLength(0,.69);p.copy(o).add(delta).applyMatrix4(inverse);
   attr.setXYZ(i,p.x,p.y,p.z);
   if(col&&bend>.39){
    const scratch=Math.sin(o.y*152+o.z*8+o.x*11)>.62;
    const f=strength*bend*(scratch?.88:.57),base=scratch?.58:.037;
    col.setXYZ(i,lerp(col.getX(i),base,f),lerp(col.getY(i),base*.92,f),lerp(col.getZ(i),base*.86,f))
   }
  }
  attr.needsUpdate=true;if(col)col.needsUpdate=true;
  geom.computeVertexNormals();geom.computeBoundingSphere()
 }
}
function bodyBlocked(x,z,a,length){
 const s=Math.sin(a),c=Math.cos(a);
 for(const pole of world.nearPosts(x,z)){
  const dx=pole.x-x,dz=pole.z-z;
  if(Math.abs(s*dx+c*dz)<length+pole.r&&Math.abs(c*dx-s*dz)<.94+pole.r)return true
 }
 for(const f of [-length,0,length])for(const r of [-.94,.94,0])if(world.blocked(x+s*f+c*r,z+c*f-s*r))return true;
 return false
}
function impactContact(x,z,a){
 const s=Math.sin(a),c=Math.cos(a),length=car.userData.kind==='coupe'?2.32:2.56;
 const point=(f,u)=>({x:x+s*f+c*u,z:z+c*f-s*u});
 function nearestOnCar(q){
  const dx=q.x-x,dz=q.z-z;
  return point(clamp(dx*s+dz*c,-length,length),clamp(dx*c-dz*s,-.94,.94))
 }
 function units(q,r){const d=Math.hypot(q.x-r.x,q.z-r.z);return d>.0001?{nx:(q.x-r.x)/d,nz:(q.z-r.z)/d}:{nx:-s,nz:-c}}
 const center={x:pos.x,z:pos.z};
 for(const pole of world.nearPosts(x,z)){
  const dx=pole.x-x,dz=pole.z-z;
  if(Math.abs(s*dx+c*dz)<length+pole.r&&Math.abs(c*dx-s*dz)<.94+pole.r){
   const p=nearestOnCar(pole);return {...p,...units(p,pole),type:'pole'}
  }
 }
 // Use the closest face of the polygon penetrated by a bumper sample.
 let contact,depth=Infinity;
 const ends=speed<0?[-length,0,length]:[length,0,-length];
 for(const f of ends)for(const u of [0,-.94,.94]){
  const p=point(f,u);if(!world.blocked(p.x,p.z))continue;
  for(const b of world.nearWalls(p.x,p.z)){
   if(p.x<b.minX||p.x>b.maxX||p.z<b.minZ||p.z>b.maxZ)continue;
   const pts=b.pts;
   for(let j=0;j<pts.length;j++){
    const [x0,z0]=pts[j],[x1,z1]=pts[(j+1)%pts.length],ex=x1-x0,ez=z1-z0;
    const len=Math.hypot(ex,ez);if(len<.001)continue;
    const t=clamp(((p.x-x0)*ex+(p.z-z0)*ez)/(len*len),0,1);
    const cx=x0+ex*t,cz=z0+ez*t,d=Math.hypot(cx-p.x,cz-p.z);
    if(d>=depth-1e-5)continue;
    const sign=(center.x-cx)*ez-(center.z-cz)*ex<0?-1:1;
    contact={x:cx,z:cz,nx:ez/len*sign,nz:-ex/len*sign,type:'wall'};depth=d
   }
  }
 }
 if(contact)return contact;
 if(!onTrack){
  for(const o of chase?[...cars,...patrols.map(p=>p.obj)]:cars){
   if(o===car||!o.visible||!carOverlap(x,z,a,o))continue;
   const p=nearestOnCar(o.position),v=o.rotation.y,dx=p.x-o.position.x,dz=p.z-o.position.z;
   const longitudinal=dx*Math.sin(v)+dz*Math.cos(v),lateral=dx*Math.cos(v)-dz*Math.sin(v);
   let nx,nz;
   if(Math.abs(lateral)-.94>Math.abs(longitudinal)-(o.userData.kind==='coupe'?2.33:2.58)){
    nx=Math.sign(lateral)*Math.cos(v);nz=-Math.sign(lateral)*Math.sin(v)
   }else{nx=Math.sign(longitudinal)*Math.sin(v);nz=Math.sign(longitudinal)*Math.cos(v)}
   return {...p,nx,nz,type:'vehicle',other:o}
  }
 }
 return {type:'edge',...point(speed<0?-length:length,0),nx:-Math.sign(speed)*s,nz:-Math.sign(speed)*c}
}
const shardGeo=new T.TetrahedronGeometry(1,0),rubbleGeo=new T.BoxGeometry(1,1,1);
const shards=[0xb7e0e5,0x80a4b2,0xe7fafd,0x824736,0x675851,0xb39c86,0x252530,0x98989d].map(color=>new T.MeshPhongMaterial({color,side:T.DoubleSide,shininess:92,specular:0xc3cac8}));
const sparkMat=new T.MeshBasicMaterial({color:0xffc46c});
function scatter(q,energy,glass){
 const count=Math.ceil(7+energy*(glass?58:28));
 for(let j=0;j<count;j++){
  const hot=j%5===0&&!glass,glassChip=glass&&j%6!==0;
  const shade=(glassChip?0:q.type==='wall'?3:6)+Math.floor(Math.random()*(glassChip||q.type==='wall'?3:2));
  const m=new T.Mesh(glassChip?shardGeo:rubbleGeo,hot?sparkMat:shards[shade]);
  const r=.024+Math.random()*.095*energy;
  if(hot)m.scale.set(.015,.015,.13);else m.scale.set(r,r*(glassChip?1.76:.64),glassChip?.009:r*.876);
  const off=(Math.random()-.5)*1.38;
  m.position.set(q.x+.12*q.nx+off*q.nz,.45+Math.random()*(glass?1.62:.55),q.z+.12*q.nz-off*q.nx);
  const a=(Math.random()-.5)*7,b=1+Math.random()*7*energy;
  scene.add(m);debris.push({m,x:b*q.nx+a*q.nz,y:1+Math.random()*energy*6,z:b*q.nz-a*q.nx,t:hot?.16+Math.random()*.3:6+Math.random()*6,r});
  if(debris.length>132)scene.remove(debris.shift().m)
 }
}
function updateWreckage(dt){
 for(let i=debris.length-1;i>=0;i--){
  const d=debris[i],p=d.m.position;d.t-=dt;
  if(d.t<=0){scene.remove(d.m);debris.splice(i,1);continue}
  if(d.t<.65)d.m.scale.multiplyScalar(Math.max(.01,1-dt*5));
  if(d.still)continue;
  p.x+=d.x*dt;p.z+=d.z*dt;d.y-=13.4*dt;p.y+=d.y*dt;
  d.m.rotation.x+=dt*d.x*4;d.m.rotation.z+=dt*d.z*3;
  if(p.y<.12+d.r*.5){
   p.y=.12+d.r*.5;d.y*=-.28;d.x*=.54;d.z*=.54;
   if(d.y<.45){d.still=true;d.m.rotation.x=Math.PI/2}
  }
 }
 for(const [obj,m] of pushed){
  const x=obj.position.x+m.x*dt,z=obj.position.z+m.z*dt,a=obj.rotation.y+m.yaw*dt;
  if(Math.abs(m.x)+Math.abs(m.z)>.02&&!bodyBlocked(x,z,a,2.54)&&!cars.some(o=>o!==obj&&o!==car&&o.visible&&carOverlap(x,z,a,o))){
   obj.position.set(x,.065,z);obj.rotation.y=a
  }
  const k=Math.exp(-3*dt);m.x*=k;m.z*=k;m.yaw*=k
 }
}
function restoreMark(mark){
 const {mesh,pane}=mark;
 if(pane){
  pane.broken=false;
  if(pane.pane)pane.pane.visible=true;
  else{pane.obj.setMatrixAt(pane.i,pane.matrix);pane.obj.instanceMatrix.needsUpdate=true}
 }
 scene.remove(mesh);mesh.material.map.dispose();mesh.material.dispose();mesh.geometry.dispose()
}
function restoreCity(){
 demo=false;trailBase=null;skidHead=skidCount=0;mist.length=0;trailGeo.setDrawRange(0,0);sprayGeo.setDrawRange(0,0);
 for(const {m} of debris)scene.remove(m);debris.length=0;
 for(const mark of marks)restoreMark(mark);marks.length=0;
 for(const {meshes} of dents.values())for(const {node,source} of meshes){
  node.geometry.dispose();node.geometry=source
 }
 if(dents.has(playerCar))playerCar.userData.repaint(playerCar.userData.color);
 dents.clear();
 for(const [obj,m] of pushed){obj.position.copy(m.origin);obj.rotation.y=m.angle}
 pushed.clear();lastStrike=null;spinRate=sideSpeed=shake=cool=0;tickHUD=99;
 $('review').hidden=true
}
// Storefront panels are removed individually. Shards and scratches use the strike position
// in the struck face's coordinate frame, including when the frontage is rotated.
function damageFacade(q,energy,scrape){
 let pane=null,depth=2;
 const {x,z,nx,nz}=q;
 for(const b of world.breakables){
  if(b.broken||b.h<.72)continue;
  const pt=b.pane?.position||b.pos,a=b.pane?.rotation.y??b.angle;
  if(Math.abs(pt.x-x)>4||Math.abs(pt.z-z)>4||pt.y-b.h/2>1.26)continue;
  if(Math.abs(nx*Math.sin(a)+nz*Math.cos(a))<.85)continue;
  const d=(pt.x-x)*nx+(pt.z-z)*nz,t=(pt.x-x)*nz-(pt.z-z)*nx;
  if(d<-.27||d>1.12||Math.abs(t)>b.w/2+.14)continue;
  const score=Math.abs(d)+Math.abs(t)*.26;
  if(score<depth){pane=b;depth=score}
 }
 const glass=!!pane&&!scrape,through=glass&&energy>.28;
 const w=glass?pane.w:scrape?2.4:1.42+energy*1.67,h=glass?pane.h:scrape?.52:1.26+energy*.83;
 const center=glass?(pane.pane?.position||pane.pos):new T.Vector3(x,.76,z);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
 const g=canvas.getContext('2d'),rnd=Math.random;
 const u=glass?clamp(.5+((x-center.x)*nz-(z-center.z)*nx)/w,.04,.96)*512:256;
 const v=glass?clamp(.5+(center.y-.77)/h,.12,.94)*512:256;
 const stroke=(color,width)=>{g.strokeStyle=color;g.lineWidth=width;g.stroke()};
 function torn(size){
  g.beginPath();
  for(let j=0;j<44;j++){
   const a=j/44*twoPi,r=size*(.72+.46*rnd());
   g.lineTo(u+r*Math.cos(a),v+r*w/h*.81*Math.sin(a))
  }
  g.closePath()
 }
 if(scrape){
  for(let i=0;i<65;i++){
   const x=rnd()*181+14,y=105+rnd()*229;
   g.beginPath();g.moveTo(x,y);g.lineTo(x+50+rnd()*250,y+5+rnd()*24);stroke(i%5?'rgba(26,21,22,.49)':'rgba(222,212,192,.64)',1+rnd()*8)
  }
 }else{
  if(glass){
   g.fillStyle='rgba(139,185,197,.3)';g.fillRect(0,0,512,512);
   if(!pane.pane){g.fillStyle='#2b3f48';g.fillRect(0,0,512,512)}
  }else{
   const shadow=g.createRadialGradient(u,v,10,u,v,213);
   shadow.addColorStop(0,'#130f0eeb');shadow.addColorStop(.57,'#31271d73');shadow.addColorStop(1,'#463d3100');
   g.fillStyle=shadow;g.fillRect(0,0,512,512);
   for(let j=0;j<115;j++){
    const a=twoPi*rnd(),r=Math.sqrt(rnd())*159;
    g.fillStyle=j%3?'#453d36ab':'#a9947aab';g.fillRect(u+r*Math.cos(a),v+r*Math.sin(a),rnd()*11,1+rnd()*7)
   }
  }
  const rays=glass?31:13,branches=[];
  for(let i=0;i<rays;i++){
   const a=(i+rnd()*.8)*twoPi/rays,points=[];
   g.beginPath();g.moveTo(u,v);
   for(let j=1;j<12;j++){
    const angle=a+(rnd()-.5)*.147,r=(j+rnd()*.5)*(glass?41:19)*(.8+energy*.35);
    const px=u+r*Math.cos(angle),py=v+r*w/h*Math.sin(angle)*.81;
    points.push([px,py]);g.lineTo(px,py)
   }
   stroke(glass?'#24323dba':'#1c1210dc',glass?2.6:2.4+rnd()*4);
   if(glass)stroke('#e6fcffef',.65+rnd()*1.33);
   branches.push(points)
  }
  if(glass){
   for(let i=0;i<rays;i++)for(let j=1;j<=8;j++){
    if(rnd()<j*.093)continue;
    g.beginPath();g.moveTo(...branches[i][j]);g.lineTo(...branches[(i+1)%rays][j]);
    stroke('#ddfeffab',.6+rnd()*1.61)
   }
   if(through){
    torn(66+energy*128);stroke('#e1fcfd',7);
    if(pane.pane)g.globalCompositeOperation='destination-out';
    g.fillStyle='#10191f';g.fill();g.globalCompositeOperation='source-over'
   }
  }else{
   torn(40+energy*70);stroke('#a99883',15);stroke('#392d24',7);g.fillStyle='#312920';g.fill();
   torn(22+energy*62);g.fillStyle='#191719';g.fill()
  }
 }
 if(glass){
  if(pane.pane)pane.pane.visible=false;
  else{pane.obj.setMatrixAt(pane.i,new T.Matrix4().makeTranslation(0,-100,0));pane.obj.instanceMatrix.needsUpdate=true}
  pane.broken=true
 }
 const mat=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),mat);
 const offset=glass?.039:.119;
 mesh.position.set(center.x+nx*offset,center.y,center.z+nz*offset);mesh.rotation.y=Math.atan2(nx,nz);
 mesh.renderOrder=4;scene.add(mesh);marks.push({mesh,pane:glass?pane:null,x,z,glass});
 if(marks.length>30)restoreMark(marks.shift());
 return glass
}
function vehicleImpact(x,z,a,stepYaw,forward,vx,vz){
 const q=impactContact(x,z,a),{nx,nz,other}=q;
 const npc=other&&moving.find(m=>m.obj===other),patrol=other&&patrols.find(p=>p.obj===other);
 const otherSpeed=npc&&!pushed.has(other)?npc.v:patrol?.v||(!pushed.has(other)&&other?.userData.passingSpeed)||0;
 const inSpeed=Math.max(0,-vx*nx-vz*nz+otherSpeed*(nx*Math.sin(other?.rotation.y||0)+nz*Math.cos(other?.rotation.y||0)));
 const along=vx*nz-vz*nx,glance=Math.abs(along)>inSpeed*2.45;
 const impact=Math.hypot(inSpeed,.21*along);
 pos.a-=stepYaw;
 const rebound=inSpeed*(other?.12:.215),parallel=along*(cool>0?.985:glance?.82:.66);
 const outX=rebound*nx+parallel*nz,outZ=rebound*nz-parallel*nx;
 speed=outX*Math.sin(pos.a)+outZ*Math.cos(pos.a);
 sideSpeed=outX*Math.cos(pos.a)-outZ*Math.sin(pos.a);slip=0;
 if(!Number.isFinite(speed)||inSpeed<.16&&cool>0){speed=forward*-.06;sideSpeed=0}
 if(cool>0||impact<2.35)return;
 cool=.34;
 const energy=clamp(impact/23,.086,1);
 const lever=(q.z-pos.z)*nx-(q.x-pos.x)*nz;
 spinRate=clamp(lever*inSpeed*.112,-2.65,2.65);
 shake=Math.min(.82,energy*.92);crunch(shake);
 const glass=q.type==='wall'&&damageFacade(q,energy,glance);
 if(glass&&sound&&noiseBuffer){
  const t=audioCtx.currentTime;const gain=noiseTrack('highpass',3730,false);
  gain.setValueAtTime(.31,t);gain.exponentialRampToValueAtTime(.0001,t+.73)
 }
 if(q.type!=='edge'){
  dent(car,q,energy,1);scatter(q,energy,glass);
  if(other){
   dent(other,q,energy*.87,-1);
   if(patrol)patrol.v=0;
   else{
    const m=pushed.get(other)||{origin:other.position.clone(),angle:other.rotation.y};
    m.x=-nx*inSpeed*.43;m.z=-nz*inSpeed*.43;m.yaw=-spinRate*.72;pushed.set(other,m)
   }
  }
 }
 lastStrike={...q,glass,glance,energy,mph:Math.round(Math.abs(forward)*2.23694)};
 tickHUD=99;
 if(active?.fragile&&impact>4.2){damage++;toast('Box jostled • delivery bonus reduced')}
 else if(!chase)toast((glass?'Broken glass':glance?'Sideswipe':other?'Collision':'Impact')+' · '+lastStrike.mph+' mph',1200);
}
let demo=false,demoTime=0,demoSeen=false;
function impactDemo(){
 endCircuit();endPursuit();restoreCity();active=null;target=null;route=[];beacon.visible=false;
 car=playerCar;car.visible=true;foot=false;avatar.visible=false;
 minutes=1028;weather='Clear';camMode=0;
 Object.assign(pos,{x:-15.9,z:206.368,a:-Math.PI/2});
 speed=slip=turn=0;lastSafe={...pos};demo=true;demoTime=0;demoSeen=false;begin();hud();
 toast(touch?'Hold Go for the impact test':'Hold W or ↑ for the impact test',3300)
}
function inspectDamage(){
 if(!playing||foot||active?.circuit)return;
 close();modal='inspect';keys.clear();inspectionAngle=lastStrike?.glass?-1.93:1.13;
 $('cinematic').hidden=!(flat&&demo&&lastStrike?.glass);
 $('review').hidden=false;$('orbitDamage').hidden=flat;$('orbitDamage').value=Math.round(inspectionAngle*180/Math.PI);
 $('repeat').hidden=!demo;$('restore').hidden=!!chase;$('hud').hidden=true;$('touch').hidden=true;
 $('damageCaption').textContent=(lastStrike?lastStrike.mph+' mph · '+(lastStrike.glass?'Glass fracture':lastStrike.glance?'Glancing hit':lastStrike.type==='vehicle'?'Vehicle contact':'Impact')+' · ':'')+Math.round(100*(1-wear()))+'% condition';
 $('toast').classList.remove('on');cameraSnap=true;cameraUpdate(0);cameraSnap=true
}
function inspectView(){
 const angle=inspectionAngle+pos.a;
 const dist=camera.aspect<.9?7.99:5.26;
 desiredLook.set(pos.x,.91,pos.z);
 desired.set(pos.x+Math.sin(angle)*dist,1.89,pos.z+Math.cos(angle)*dist);
 for(let f=.1;f<=1.01;f+=.05){
  const x=lerp(pos.x,desired.x,f),z=lerp(pos.z,desired.z,f);
  if(world.blocked(x,z)){
   desired.lerp(desiredLook,1-Math.max(.15,f-.085));desired.y=3.59;break
  }
 }
}
function damageHUD(){
 const condition=Math.round(100*(1-wear()));
 $('inspect').hidden=foot||!wear()||!!active?.circuit;
 $('inspect').textContent=condition+'% condition · Inspect';
 if(demo){
  $('dispatchlabel').textContent='IMPACT TEST';
  $('objective').textContent=lastStrike?'Inspect the impact':(touch?'Hold Go':'Hold W or ↑');
  $('subobjective').textContent=lastStrike?'Pause to repair or repeat the test.':'Steer to change the contact point.'
 }
 if(chase){
  $('dispatchlabel').textContent='POLICE PURSUIT   /   '+formatTime(Math.max(0,85-chase.time));
  $('objective').textContent='West on Santa Fe';
  $('subobjective').textContent='Parker St · '+distanceLabel(Math.max(0,pos.x+1227.4));
  $('split').hidden=false;
  $('split').textContent=!chase.started?(touch?'Hold Go to start':'Press W or ↑ to start'):chase.held>.08?'Caught in '+(3.5-chase.held).toFixed(1)+'s · Move!':'Patrol · '+Math.round(chase.gap*3.28)+' ft';
  $('split').style.color=chase.held>.1?'#ff997e':'#8edee2'
 }else $('split').style.color=''
}
$('orbitDamage').oninput=()=>{inspectionAngle=Number($('orbitDamage').value)*Math.PI/180;cameraSnap=true;cameraUpdate(0);cameraSnap=true};
$('inspect').onclick=inspectDamage;$('unfreeze').onclick=close;$('repeat').onclick=impactDemo;
$('restore').onclick=()=>{close();restoreCity();speed=0;toast('Car and buildings restored')};
$('pursuit').onclick=()=>startWest(true);$('cruise').onclick=westMenu;
$('afterHours').disabled=false;
function westMenu(){
 panel('west','West Santa Fe','<p>Drive at sunset through Rolling Ridge and past Olathe West. Turn around at Persimmon Drive or head back through downtown.</p><div class="actions"><button class="primary" id="fullWest">Full sunset drive</button><button id="beyond">Start at Parker</button><button id="originalWest">Drive to Parker</button></div>');
 $('fullWest').onclick=()=>startHedge(true);$('beyond').onclick=()=>startHedge();$('originalWest').onclick=()=>startWest(false)
}
function startHedge(full=false){
 startWest(false);
 if(!full){Object.assign(pos,{x:-1242,z:-257.56,a:-1.584});lastSafe={...pos};syncCar()}
 minutes=1091;weather='Clear';cameraSnap=true;
 setTarget({name:'Persimmon Drive',stop:nearFrom(-3148,-255,westbound)});hud();
 toast(full?'West on Santa Fe • 1.9 mi':'Beyond Parker • continue to Persimmon Drive')
}
$('pursuit').disabled=$('cruise').disabled=$('impactTest').disabled=false;
$('impactTest').onclick=impactDemo;

// Two strips of rubber share one ring buffer. Short-lived mist follows each tyre on wet streets.
const trailLimit=470,trailGeo=new T.BufferGeometry(),rubberPos=new T.BufferAttribute(new Float32Array(18*trailLimit),3);
trailGeo.setAttribute('position',rubberPos);trailGeo.setDrawRange(0,0);
const rubberMesh=new T.Mesh(trailGeo,new T.MeshBasicMaterial({color:0x100f0f,transparent:true,opacity:.41,depthWrite:false,side:T.DoubleSide}));
rubberMesh.frustumCulled=false;scene.add(rubberMesh);
const sprayGeo=new T.BufferGeometry(),mistPos=new T.BufferAttribute(new Float32Array(3*168),3);
sprayGeo.setAttribute('position',mistPos);sprayGeo.setDrawRange(0,0);
const spray=new T.Points(sprayGeo,new T.PointsMaterial({color:0xb1bbc4,map:haloMap,transparent:true,opacity:.24,size:.88,depthWrite:false}));
spray.frustumCulled=false;scene.add(spray);
const mist=[];
let skidHead=0,skidCount=0,trailBase=null;
function wheelEffects(dt){
 const slide=!foot&&Math.abs(speed)>4&&(keys.has(' ')||Math.abs(sideSpeed)>2.7||Math.abs(slip)>.19||keys.has('s')&&speed>11);
 const s=Math.sin(pos.a),c=Math.cos(pos.a),x=pos.x-s*1.36,z=pos.z-c*1.36;
 if(!slide)trailBase=null;
 if(slide){
  if(trailBase&&Math.hypot(x-trailBase.x,z-trailBase.z)>6)trailBase=null;
  if(!trailBase||Math.hypot(x-trailBase.x,z-trailBase.z)>.28){
   if(trailBase){
    for(const side of [-1,1]){
     const idx=skidHead*6;
     let j=0;
     for(const [q,w] of [[trailBase,-1],[trailBase,1],[{x,z,c,s},1],[trailBase,-1],[{x,z,c,s},1],[{x,z,c,s},-1]]){
      const off=.853*side+.091*w;rubberPos.setXYZ(idx+j++,q.x+q.c*off,.098,q.z-q.s*off)
     }
     skidHead=(skidHead+1)%trailLimit;skidCount=Math.min(trailLimit,skidCount+1)
    }
    rubberPos.needsUpdate=true;trailGeo.setDrawRange(0,skidCount*6)
   }
   trailBase={x,z,c,s}
  }
 }
 if(!foot&&!noMotion){
  if(slide||wet&&Math.abs(speed)>6){
   for(const side of [-1,1])for(let j=0;j<Math.ceil(Math.min(3,dt*Math.abs(speed)*3));j++){
    const offset=side*(.872+Math.random()*.15);
    mist.push({x:x+c*offset,z:z-s*offset,y:.139,vx:c*side*1.6-s*1.3,vz:-s*side*1.6-c*1.3,vy:Math.random()*1.02,t:Math.random()*.31+.14})
   }
  }
  if(wear()>.5){
   mist.push({x:pos.x+s*1.72+.25*Math.random(),z:pos.z+c*1.72,y:.89,vx:.24,vz:-.39,vy:.8+Math.random(),t:.67+Math.random()*.46})
  }
 }
 if(mist.length>168)mist.splice(0,mist.length-168);
 for(let j=mist.length-1;j>=0;j--){
  const p=mist[j];p.t-=dt;
  if(p.t<=0){mist.splice(j,1);continue}
  p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt
 }
 for(let j=0;j<mist.length;j++){const p=mist[j];mistPos.setXYZ(j,p.x,p.y,p.z)}
 mistPos.needsUpdate=mist.length>0;sprayGeo.setDrawRange(0,mist.length)
}

// Cache the orthographic street plan for devices without hardware 3D.
const blockCanvas=document.createElement('canvas');
let blockX=Infinity,blockZ=Infinity,blockScale=0;
function mapDetail(c,x,z,w,h,k){
 const W=w+440,H=h+440;
 if(k!==blockScale||blockCanvas.width!==W||blockCanvas.height!==H||Math.abs(x-blockX)*k>214||Math.abs(z-blockZ)*k>214){
  blockX=x;blockZ=z;blockScale=k;blockCanvas.width=W;blockCanvas.height=H;
  const g=blockCanvas.getContext('2d'),rx=W/(2*k)+10,rz=H/(2*k)+10;
  const near=(a,b)=>Math.abs(a-x)<rx&&Math.abs(b-z)<rz;
  g.fillStyle='#4a5c46';g.fillRect(0,0,W,H);
  g.setTransform(k,0,0,k,W/2-x*k,H/2-z*k);
  function line(pts,color,width,closed=false){
   g.beginPath();for(const [a,b] of pts)g.lineTo(a,b);
   if(closed)g.closePath();
   if(width){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
   else{g.fillStyle=color;g.fill()}
  }
  for(const trail of data.west.trails)line(trail,'#a3a391',1.68);
  const nearby=segments.filter(s=>Math.min(s.a[0],s.b[0])<x+rx&&Math.max(s.a[0],s.b[0])>x-rx&&Math.min(s.a[1],s.b[1])<z+rz&&Math.max(s.a[1],s.b[1])>z-rz);
  g.lineJoin=g.lineCap='round';
  for(const [pad,col] of [[3.55,'#86857a'],[.55,'#bcb6a4'],[0,'#41484b']]){
   for(const s of nearby)line([s.a,s.b],col,s.w+pad)
  }
  g.lineCap='butt';
  for(const s of nearby){
   if(s.w<8)continue;
   if(!s.road.oneway){
    line([s.a,s.b],'#d6b473',.34);line([s.a,s.b],'#454646',.13)
   }
   if(s.w>=13||s.road.oneway){
    g.setLineDash([3.2,7]);
    for(const f of [-1,1]){
     const dx=-s.dz/s.len*s.w*.25*f,dz=s.dx/s.len*s.w*.25*f;
     line([s.a,s.b].map(([a,b])=>[a+dx,b+dz]),'#c5c6bd',.141)
    }
    g.setLineDash([])
   }
  }
  for(const b of world.polys){
   if(b.maxX<x-rx||b.minX>x+rx||b.maxZ<z-rz||b.minZ>z+rz)continue;
   const u=b.maxX-b.minX,v=b.maxZ-b.minZ;
   g.save();g.translate(1.53,1.27);line(b.pts,'#12202a61',0);g.restore();
   line(b.pts,'#7f7465',0);line(b.pts,'#393631',.28,true);
   g.save();g.clip();
   if(u<21&&v<25){
    line([[b.minX,b.minZ],[b.maxX,b.minZ],[b.maxX,b.minZ+v*.48],[b.minX,b.minZ+v*.48]],'#a2967f',0);
    line([[b.minX,b.minZ],[b.minX+u*.29,b.minZ+v*.48],[b.minX,b.maxZ]],'#b2a28b',0);
    line([[b.maxX,b.minZ],[b.maxX-u*.26,b.minZ+v*.48],[b.maxX,b.maxZ]],'#695e53',0)
   }else{
    line(b.pts,'#b7ac9a',.83,true);
    for(let j=0;j<Math.min(4,Math.floor(u/9));j++){
     const a=b.minX+3.5+j*4,bz=b.minZ+v*.56;
     g.fillStyle='#343638';g.fillRect(a+.41,bz+.4,2.12,1.97);
     g.fillStyle='#9d9f97';g.fillRect(a,bz,2.12,1.97);g.fillStyle='#494e4f';
     g.beginPath();g.arc(a+1,bz+1,.72,0,twoPi);g.fill()
    }
   }
   g.restore()
  }
  for(const t of world.treeSpots)if(near(t.x,t.z)){
   const R=t.h*.336;
   for(let i=-1;i<8;i++){
    const a=t.angle+i*2.399;
    g.fillStyle=i<0?'#0b211d6d':['#2f4a30','#455831','#556f3b','#57733f','#6d8545'][Math.floor(i*.61)];
    g.beginPath();g.arc(t.x+(i<0?R*.53:R*.48*Math.cos(a)),t.z+(i<0?R*.4:R*.48*Math.sin(a)),R*(i<0?1.07:.572-i*.021),0,twoPi);g.fill()
   }
  }
  g.setTransform(1,0,0,1,0,0);g.textAlign='center';g.font='bold 13px system-ui';
  for(const p of places)if(near(p.x,p.z)){
   const a=W/2+(p.x-x)*k,b=H/2+(p.z-z)*k,tw=g.measureText(p.name).width;
   if(k<4)continue;
   g.fillStyle='#142128c9';g.fillRect(a-tw/2-6,b-27,tw+12,20);
   g.fillStyle='#fff2d7';g.fillText(p.name,a,b-13)
  }
 }
 c.drawImage(blockCanvas,(blockX-x)*k-220,(blockZ-z)*k-220)
}
