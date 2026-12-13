'use strict';
(async function(){
if(!window.OLATHE_DISTRICT && 'serviceWorker' in navigator && location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
const $=id=>document.getElementById(id),T=THREE,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
let renderer,flat=false;
try{renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,alpha:false,powerPreference:'high-performance'});renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))}catch{flat=true;const cv=document.createElement('canvas');cv.id='view';$('view').replaceWith(cv);renderer={capabilities:{getMaxAnisotropy:()=>1}}}
const data=window.OLATHE_DISTRICT || await fetch('map.json').then(r=>{if(!r.ok)throw Error('District map is unavailable');return r.json()});
const world=cityWorld(renderer,data),{scene,camera,segments}=world,network=streetNetwork(segments),atmos=createAtmosphere(world,flat),audio=createAudio(),keys=new Set(),cars=[],people=[],rand=Math.random;
let saved={cash:0,jobs:0,best:{}};try{Object.assign(saved,JSON.parse(localStorage.getItem('olathe-night-shift-v1')||'{}'))}catch{}function save(){try{localStorage.setItem('olathe-night-shift-v1',JSON.stringify(saved))}catch{}}
const named=(re)=>data.pois.find(p=>re.test(p.name));
const court=named(/courthouse/i)||{x:0,z:0},santa=segments.filter(s=>/santa fe/i.test(s.name));
function nearFrom(x,z,ss){let best;for(const s of ss){const n=world.project(x,z,s);if(!best||n.dist<best.dist)best=n}return best}
const origin=nearFrom(court.x+75,court.z+35,santa.length?santa:segments);
function roadHeading(seg){if(seg.road.oneway)return Math.atan2(seg.dx*seg.road.oneway,seg.dz*seg.road.oneway);let a=Math.atan2(seg.dx,seg.dz);return Math.sin(a)>0?a+Math.PI:a}
const laneOff=s=>s.road.oneway?0:(s.w>=11?1.9:1.25);
const spawnAngle=roadHeading(origin.seg),defaultSpawn={x:origin.x-Math.cos(spawnAngle)*laneOff(origin.seg),z:origin.z+Math.sin(spawnAngle)*laneOff(origin.seg),a:spawnAngle};
let pos={...defaultSpawn},car,foot=false,speed=0,turn=0,skid=0,spinT=0,camMode=0,playing=false,modal='',active=null,leg=0,route=[],target=null,elapsed=0,damage=0,tripTime=0,simTime=0,tickHUD=0,tickRoute=0,hold=0,lastStreet=origin.seg.name,toastTimer,creditsText='',lastGood={...defaultSpawn},cool=0,tipTime=0,gpsDistance=0,shake=0,throttleIn=0,footSpeed=0,deadToast=false,heat=0,evade=0,bustT=0,heatCool=0,fareNo=0,fareHits=0;const cops=[];
const cash=()=>(saved.cash||0).toLocaleString('en-US');
const sceneTargets=data.pois.filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)).map(p=>({...p,stop:world.nearest(p.x,p.z)}));
function stop(re,fallback){return sceneTargets.find(p=>re.test(p.name))||sceneTargets[fallback%sceneTargets.length]}
const library=stop(/downtown library|olathe public library/i,0),hall=stop(/city hall/i,1),square=stop(/county square/i,2);
const routes=[
 {name:'The late edition',type:'Courier',reward:185,desc:'Pick up a proof at the library and deliver it to the square.',stops:[library,square],verbs:['Collect the print proof','Drop off the late edition']},
 {name:'Blue-hour express',type:'Time trial',reward:325,desc:'Beat the clock on a two-stop downtown run.',stops:[stop(/calamity line park/i,4),hall],verbs:['Reach the first timing gate','Finish at City Hall'],timed:true},
 {name:'Fragile freight',type:'Careful delivery',reward:275,desc:'Carry a box of archival negatives. Each collision cuts your bonus.',stops:[hall,stop(/museum of deaf/i,3),library],verbs:['Collect the negatives','Pick up the second box','Deliver the archive'],fragile:true}
];

/* ---------- vehicles ---------- */
const shadowTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const ctx=cv.getContext('2d'),g=ctx.createRadialGradient(32,32,5,32,32,32);g.addColorStop(0,'rgba(17,18,27,.67)');g.addColorStop(.6,'rgba(17,18,27,.45)');g.addColorStop(1,'rgba(17,18,27,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return new T.CanvasTexture(cv)})();
const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
const beamTex=(()=>{const cv=document.createElement('canvas');cv.width=64;cv.height=128;const ctx=cv.getContext('2d');const g=ctx.createLinearGradient(0,6,0,122);g.addColorStop(0,'rgba(255,240,205,.9)');g.addColorStop(.3,'rgba(255,236,200,.5)');g.addColorStop(1,'rgba(255,236,200,0)');ctx.fillStyle=g;ctx.filter='blur(5px)';ctx.beginPath();ctx.moveTo(24,8);ctx.lineTo(40,8);ctx.lineTo(58,122);ctx.lineTo(6,122);ctx.fill();const t=new T.CanvasTexture(cv);return t})();
const beamMat=new T.MeshBasicMaterial({map:beamTex,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}),headMat=new T.MeshBasicMaterial({color:0x9c9a8e});
const unit=new T.BoxGeometry(1,1,1),groundPlane=new T.PlaneGeometry(1,1);groundPlane.rotateX(-Math.PI/2);
const sizes={};
function addCar(x,z,a,color,hero=false,force){const kind=force||(hero?'coupe':['coupe','pickup','coupe','van','coupe'][cars.length%5]);const obj=kind==='coupe'?window.makeCar(T,color,hero):window.makeFleetVehicle(T,kind,color);
 if(!sizes[kind]){const bb=new T.Box3().setFromObject(obj);sizes[kind]={hl:clamp((bb.max.z-bb.min.z)/2,2,2.9),hw:clamp((bb.max.x-bb.min.x)/2,.85,1.08)}}
 const {hl,hw}=sizes[kind],m=kind==='van'?2100:kind==='pickup'?1700:1300,r=hw+.04;
 const sh=new T.Mesh(groundPlane,shadowMat);sh.scale.set(hw*3.7,1,hl*2.7);sh.position.y=-.025;obj.add(sh);
 const tail=new T.MeshBasicMaterial({color:0x5a1512}),beam=new T.Mesh(groundPlane,beamMat);beam.scale.set(8,1,15);beam.position.set(0,-.035,hl+7.3);beam.visible=false;obj.add(beam);
 for(const s of [-1,1]){const h=new T.Mesh(unit,headMat);h.scale.set(.34,.13,.05);h.position.set(s*hw*.66,.6,hl+.015);obj.add(h);const t=new T.Mesh(unit,tail);t.scale.set(.36,.12,.05);t.position.set(s*hw*.66,.64,-hl-.015);obj.add(t)}
 const b={obj,kind,color,x,z,a,vx:0,vz:0,w:0,m,I:m*(hl*hl*4+hw*hw*4)/12,hl,hw,r,offs:[hl-r,0,r-hl],ctrl:'parked',awake:false,still:0,dmg:0,brake:false,haz:false,tail,beam,npc:null,smokeT:0};
 obj.position.set(x,.13,z);obj.rotation.y=a;scene.add(obj);cars.push(b);return b}
const sync=b=>{b.obj.position.set(b.x,.13,b.z);b.obj.rotation.y=b.a};
car=addCar(pos.x,pos.z,pos.a,'#c44d37',true);car.ctrl='player';const playerCar=car;
const headlight=flat?null:new T.SpotLight(0xfff0d0,0,70,.6,.75,1.3);if(headlight){headlight.position.set(0,1,car.hl-.2);headlight.target.position.set(0,0,car.hl+22);car.obj.add(headlight,headlight.target)}
function takeCar(b){if(car&&car!==b){car.ctrl='parked';car.awake=true}car=b;b.ctrl='player';b.haz=false;if(headlight){headlight.position.set(0,1,b.hl-.2);headlight.target.position.set(0,0,b.hl+22);b.obj.add(headlight,headlight.target)}}
const colors=['#526b70','#c89c57','#708995','#743e46','#dbcfab','#344560','#787c67','#897077','#3f4a4d','#a44a36','#d9d4c8','#2e3f39'];
const usedStreets=segments.filter(s=>s.len>28&&s.w>=8&&s.nodes?.length>1&&Math.hypot(s.a[0]-pos.x,s.a[1]-pos.z)<820);
const clearOf=(x,z,d)=>!cars.some(c=>Math.hypot(c.x-x,c.z-z)<d);
for(let i=0;i<Math.min(44,usedStreets.length);i++){const s=usedStreets[(i*17)%usedStreets.length];if(s.w<9)continue;const t=.25+rand()*.5,a=s.road.oneway?roadHeading(s):Math.atan2(s.dx,s.dz)+(i%2?0:Math.PI),offset=s.w/2-.98,x=s.a[0]+s.dx*t-Math.cos(a)*offset,z=s.a[1]+s.dz*t+Math.sin(a)*offset;
 if(world.blocked(x,z)||!clearOf(x,z,7)||Math.hypot(x-pos.x,z-pos.z)<14||world.signalAt(x,z))continue;addCar(x,z,a,colors[i%colors.length])}

/* ---------- traffic ---------- */
const moving=[];let npcId=0;
function edgeOf(from,to){return from.edges.find(e=>e.to===to)}
function pickNext(n){const opts=n.to.edges.filter(e=>e.to!==n.from),good=opts.filter(e=>e.s.w>=8),list=good.length?good:opts;n.next=list.length?list[Math.floor(rand()*list.length)]:edgeOf(n.to,n.from)||null}
function lanePoint(from,to,s,d,out){const dx=to.x-from.x,dz=to.z-from.z,l=Math.hypot(dx,dz)||1,o=laneOff(s);out.x=from.x+dx/l*d-dz/l*o;out.z=from.z+dz/l*d+dx/l*o;return out}
function spawnNpc(minDist){for(let tries=0;tries<30;tries++){const s=usedStreets[Math.floor(rand()*usedStreets.length)],from=s.nodes[0];const e=from.edges.find(e=>e.s===s);if(!e)continue;const to=e.to,len=Math.hypot(to.x-from.x,to.z-from.z);if(len<12)continue;
  const p=lanePoint(from,to,s,len*.5,{}),a=Math.atan2(to.x-from.x,to.z-from.z);if(Math.hypot(p.x-pos.x,p.z-pos.z)<minDist||!clearOf(p.x,p.z,11))continue;
  const b=addCar(p.x,p.z,a,colors[(npcId+3)%colors.length]);b.ctrl='npc';const n={b,id:npcId++,from,to,edge:e,next:null,speed:0,vmax:(s.w>=15?11.5:8)+rand()*3,stuck:0,hold:0,stopped:null,honkT:0,uturn:0};pickNext(n);b.npc=n;moving.push(n);return n}return null}
for(let i=0;i<24;i++)spawnNpc(26);
const lp={x:0,z:0};
function npcStep(n,dt){const b=n.b;let dx=n.to.x-n.from.x,dz=n.to.z-n.from.z,len=Math.hypot(dx,dz)||1;dx/=len;dz/=len;let along=(b.x-n.from.x)*dx+(b.z-n.from.z)*dz;
 if(along>len-Math.min(4.5,len*.4)&&n.next){n.from=n.to;n.to=n.next.to;n.edge=n.next;pickNext(n);dx=n.to.x-n.from.x;dz=n.to.z-n.from.z;len=Math.hypot(dx,dz)||1;dx/=len;dz/=len;along=(b.x-n.from.x)*dx+(b.z-n.from.z)*dz}
 const L=4+n.speed*.55;if(along+L<=len||!n.next)lanePoint(n.from,n.to,n.edge.s,Math.min(len,along+L),lp);else lanePoint(n.to,n.next.to,n.next.s,along+L-len,lp);
 const fx=Math.sin(b.a),fz=Math.cos(b.a),diff=wrap(Math.atan2(lp.x-b.x,lp.z-b.z)-b.a);
 let desired=n.vmax*(1-Math.min(.62,Math.abs(diff)*.9))*(1-atmos.wet*.12-atmos.white*.25),blocker=null;n.uturn=Math.max(0,n.uturn-dt);
 const range=7+n.speed*1.7;
 const see=(ox,oz,ohl,o)=>{const rx=ox-b.x,rz=oz-b.z;if(Math.abs(rx)>range+4||Math.abs(rz)>range+4)return;const fwd=rx*fx+rz*fz,lat=Math.abs(rx*fz-rz*fx);
  let wide=2.0,far=range;if(o&&o.npc){const cross=Math.abs(wrap(o.a-b.a))>.8&&Math.abs(wrap(o.a-b.a))<2.5;if(cross){if(o.npc.id<n.id){wide=6;far=Math.max(range,13)}else{wide=1.5;far=6}}}
  if(n.uturn>0){wide=1.2;far=b.hl+ohl+1.2}
  if(fwd>0&&fwd<far&&lat<wide){const gap=fwd-b.hl-ohl,v=Math.max(0,(gap-1.7)*.9);if(v<desired){desired=v;blocker=o||'walker'}}};
 for(const o of cars)if(o!==b)see(o.x,o.z,o.hl,o);if(foot&&playing)see(pos.x,pos.z,.4,null);
 const dn=Math.hypot(n.to.x-b.x,n.to.z-b.z),sig=world.signalAt(n.to.x,n.to.z);let held=false;
 if(sig){const line=sig.r+b.hl+.8;if(world.signalColor(sig,dx,dz)!=='g'&&dn>line-2){const v=Math.max(0,(dn-line)*.8);if(v<desired){desired=v;held=true}}}
 else if(n.stopped!==n.to){const st=world.stopAt(n.to.x,n.to.z,dx,dz);if(st){const line=Math.hypot(st.x-st.j.x,st.z-st.j.z)+b.hl*.5;if(dn>line-1.5){const v=Math.max(0,(dn-line)*.8);if(v<desired){desired=v;held=true}if(n.speed<.3&&dn-line<1.6&&(n.hold+=dt)>1.3){n.stopped=n.to;n.hold=0}}}}
 n.speed=Math.max(0,n.speed+clamp(desired-n.speed,-11*dt,2.7*dt));b.brake=desired<n.speed-.25||n.speed<.3;
 b.a+=clamp(diff*3.2,-1.9,1.9)*dt*Math.min(1,n.speed/1.6+(n.uturn>0?.5:0));b.x+=fx*n.speed*dt;b.z+=fz*n.speed*dt;b.vx=fx*n.speed;b.vz=fz*n.speed;b.w=0;
 if(n.speed<.35&&blocker&&!held){n.stuck+=dt;n.honkT-=dt;const mine=blocker===car||blocker==='walker';
  if(n.stuck>3&&n.honkT<0&&mine&&playing){n.honkT=3.5+rand()*3;const d=Math.hypot(b.x-pos.x,b.z-pos.z);audio.honk(clamp(1.4-d/22,.15,1),.9+(n.id%5)*.05)}
  if(n.stuck>(mine?16:8)){n.stuck=0;const back=edgeOf(n.to,n.from);if(back){const t=n.from;n.from=n.to;n.to=t;n.edge=back;pickNext(n);n.uturn=5}}}else n.stuck=Math.max(0,n.stuck-dt*2)}
/* traffic never overlaps another vehicle: positions are separated even when nobody is at fault */
function separate(A,B,share){if(Math.abs(A.x-B.x)>6.5||Math.abs(A.z-B.z)>6.5)return;const afx=Math.sin(A.a),afz=Math.cos(A.a),bfx=Math.sin(B.a),bfz=Math.cos(B.a),min=A.r+B.r;for(const oa of A.offs)for(const ob of B.offs){let nx=A.x+afx*oa-B.x-bfx*ob,nz=A.z+afz*oa-B.z-bfz*ob;const d=Math.hypot(nx,nz);if(d>=min||d<1e-4)continue;const pen=(min-d)/d;A.x+=nx*pen*share;A.z+=nz*pen*share;if(share<1){B.x-=nx*pen*(1-share);B.z-=nz*pen*(1-share)}}}
function wreck(n){const i=moving.indexOf(n);if(i>=0)moving.splice(i,1);const b=n.b;b.ctrl='parked';b.npc=null;b.awake=true;b.haz=true;b.brake=false}

/* ---------- pedestrians ---------- */
const cube=new T.BoxGeometry(1,1,1),mats={};function part(parent,x,y,z,w,h,d,col){const m=new T.Mesh(cube,mats[col]||(mats[col]=new T.MeshLambertMaterial({color:col})));m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m}
function person(shirt,skin){const obj=new T.Group();part(obj,0,1.04,0,.5,.59,.28,shirt);part(obj,0,1.54,0,.32,.38,.3,skin);part(obj,0,1.74,-.03,.34,.11,.32,0x3e3636);const limbs=[];for(const s of [-1,1]){for(const leg of [true,false]){const g=new T.Group();g.position.set(s*(leg?.135:.31),leg?.78:1.27,0);obj.add(g);part(g,0,leg?-.34:-.25,0,leg?.21:.13,leg?.7:.52,leg?.24:.16,leg?0x343a4b:shirt);if(leg)part(g,0,-.69,.05,.22,.12,.34,0x302f34);limbs.push(g)}}obj.userData.limbs=limbs;scene.add(obj);return obj}
const avatar=person(0xc58645,0xc99168);avatar.visible=false;
for(let i=0;i<Math.min(30,usedStreets.length);i++){const s=usedStreets[(i*19+3)%usedStreets.length],a=Math.atan2(s.dx,s.dz),t=.15+rand()*.65,ofs=(s.w*.5+1.55)*(i%2?1:-1),x=s.a[0]+s.dx*t+Math.cos(a)*ofs,z=s.a[1]+s.dz*t-Math.sin(a)*ofs;if(world.blocked(x,z)||s.w<=7)continue;const obj=person([0x8e5c66,0x536b79,0xa87742,0x697558,0x3f5a6b,0xb9b2a0][i%6],[0xb98266,0xd0a382,0x885d49][i%3]);obj.position.set(x,.12,z);people.push({obj,s,a,ofs,t,dir:1,v:.65+rand()*.55,dodge:0,dodgeT:0,px:0,pz:0,x,z})}
function walkAnim(obj,t,amp){obj.userData.limbs.forEach((l,i)=>l.rotation.x=Math.sin(t+(i===0||i===3?0:Math.PI))*amp)}
function peopleStep(dt){const threat=foot?null:car,tv=threat?Math.hypot(threat.vx,threat.vz):0;
 for(const p of people){const sgn=Math.sign(p.ofs),cx=Math.cos(p.a)*sgn,cz=-Math.sin(p.a)*sgn;
  if(threat&&tv>2.5){const dx=p.x-threat.x,dz=p.z-threat.z,d=Math.hypot(dx,dz);if(d<4+tv*.7&&(dx*threat.vx+dz*threat.vz)/(d*tv+.001)>.72)p.dodgeT=1.4}
  p.dodgeT-=dt;const want=p.dodgeT>0?2.7:0;p.dodge=lerp(p.dodge,want,1-Math.exp(-(p.dodgeT>0?7:1.2)*dt));
  if(p.dodgeT<=0){p.t+=p.dir*p.v*dt/p.s.len;if(p.t>.9||p.t<.1)p.dir*=-1}
  p.px*=Math.exp(-1.5*dt);p.pz*=Math.exp(-1.5*dt);
  let x=p.s.a[0]+p.s.dx*p.t+Math.cos(p.a)*p.ofs+cx*p.dodge+p.px,z=p.s.a[1]+p.s.dz*p.t-Math.sin(p.a)*p.ofs+cz*p.dodge+p.pz;
  for(const b of cars){if(Math.abs(b.x-x)>4||Math.abs(b.z-z)>4)continue;const fx=Math.sin(b.a),fz=Math.cos(b.a);for(const o of b.offs){const qx=b.x+fx*o,qz=b.z+fz*o,dx=x-qx,dz=z-qz,d=Math.hypot(dx,dz),min=b.r+.36;if(d<min&&d>.001){const k=(min-d)/d;x+=dx*k;z+=dz*k;p.px+=dx*k;p.pz+=dz*k;p.dodgeT=Math.max(p.dodgeT,.8)}}}
  if(world.blocked(x,z)){x=p.x;z=p.z;p.px*=.5;p.pz*=.5}
  p.x=x;p.z=z;p.obj.position.set(x,.12,z);p.obj.rotation.y=p.dodgeT>0?Math.atan2(cx,cz):p.a+(p.dir<0?Math.PI:0);walkAnim(p.obj,simTime*(p.dodgeT>0?13:p.v*6),p.dodgeT>0?.85:.42)}}

/* ---------- effects ---------- */
const SP=90,spPos=new Float32Array(SP*3).fill(-999),spVel=new Float32Array(SP*4),spGeo=new T.BufferGeometry();spGeo.setAttribute('position',new T.BufferAttribute(spPos,3));
const sparkFx=new T.Points(spGeo,new T.PointsMaterial({color:0xffc56a,size:.16,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sparkFx.frustumCulled=false;if(!flat)scene.add(sparkFx);let spNext=0;
function sparks(x,y,z,n,nx=0,nz=0){for(let i=0;i<n;i++){const k=spNext++%SP;spPos[k*3]=x;spPos[k*3+1]=y;spPos[k*3+2]=z;spVel[k*4]=(rand()-.5)*7+nx*4;spVel[k*4+1]=1.5+rand()*5;spVel[k*4+2]=(rand()-.5)*7+nz*4;spVel[k*4+3]=.35+rand()*.5}}
const smokeTex=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(210,210,215,.75)');r.addColorStop(1,'rgba(160,160,170,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return new T.CanvasTexture(cv)})();
const puffs=[];if(!flat)for(let i=0;i<26;i++){const s=new T.Sprite(new T.SpriteMaterial({map:smokeTex,transparent:true,opacity:0,depthWrite:false}));s.visible=false;scene.add(s);puffs.push({s,life:0,vy:0,dark:0})}let puffNext=0;
function puff(x,y,z,dark){if(!puffs.length)return;const p=puffs[puffNext++%puffs.length];p.life=1;p.vy=1.2+rand();p.s.position.set(x+(rand()-.5)*.4,y,z+(rand()-.5)*.4);p.s.scale.set(.6,.6,1);p.s.visible=true;const c=dark?.22:.8;p.s.material.color.setRGB(c,c,c)}
function effects(dt){for(let k=0;k<SP;k++){if(spVel[k*4+3]<=0)continue;spVel[k*4+3]-=dt;spVel[k*4+1]-=14*dt;spPos[k*3]+=spVel[k*4]*dt;spPos[k*3+1]+=spVel[k*4+1]*dt;spPos[k*3+2]+=spVel[k*4+2]*dt;if(spPos[k*3+1]<.05){spPos[k*3+1]=.05;spVel[k*4+1]*=-.35}if(spVel[k*4+3]<=0)spPos[k*3+1]=-999}spGeo.attributes.position.needsUpdate=true;
 for(const p of puffs){if(p.life<=0)continue;p.life-=dt*.55;p.s.position.y+=p.vy*dt;p.s.position.x+=atmos.p.wind*dt*1.5;const g=1+(1-p.life)*3.2;p.s.scale.set(g*.7,g*.7,1);p.s.material.opacity=Math.max(0,p.life)*.5;if(p.life<=0)p.s.visible=false}
 for(const b of cars){if(b.dmg>55&&Math.hypot(b.x-pos.x,b.z-pos.z)<120&&(b.smokeT-=dt)<0){b.smokeT=b.dmg>85?.07:.22;puff(b.x+Math.sin(b.a)*(b.hl-.5),1.05,b.z+Math.cos(b.a)*(b.hl-.5),b.dmg>85)}}
 shake=Math.max(0,shake-dt*2.6)}
function lightsStep(){const on=atmos.lampOn>.25||atmos.p.rain>.3||atmos.p.fog>.008,blink=Math.floor(simTime*2.4)%2===0,lv=on?(.3+atmos.lampOn*.25):0;beamMat.opacity=lv;headMat.color.setHex(on?0xfff4d2:0x9c9a8e);
 for(const b of cars){const vis=on&&(b.ctrl!=='parked'||b===car||b.haz)&&b.dmg<100;if(b.beam.visible!==vis)b.beam.visible=vis;if(b.haz)b.tail.color.setHex(blink?0xffa032:0x40200c);else b.tail.color.setHex(b.brake?0xff3a26:on&&b.ctrl!=='parked'?0xa01f16:0x5a1512)}
 if(headlight)headlight.intensity=on&&!foot&&car.dmg<100?1.7*(.35+atmos.lampOn*.65):0}

/* ---------- collision ---------- */
function impulse(b,qx,qz,nx,nz,e,mu){const rx=qx-b.x,rz=qz-b.z,vcx=b.vx+b.w*rz,vcz=b.vz-b.w*rx,vn=vcx*nx+vcz*nz;if(vn>=0)return 0;
 const rn=rz*nx-rx*nz,J=-(1+e)*vn/(1/b.m+rn*rn/b.I);b.vx+=J*nx/b.m;b.vz+=J*nz/b.m;b.w+=J*rn/b.I;
 const tx=-nz,tz=nx,vt=(b.vx+b.w*rz)*tx+(b.vz-b.w*rx)*tz,rt=rz*tx-rx*tz,Jt=clamp(-vt/(1/b.m+rt*rt/b.I),-mu*J,mu*J);b.vx+=Jt*tx/b.m;b.vz+=Jt*tz/b.m;b.w+=Jt*rt/b.I;return -vn}
const contact={x:0,z:0,nx:0,nz:0};
function staticCollide(b){let worst=0;const fx=Math.sin(b.a),fz=Math.cos(b.a);
 for(const o of b.offs){let cx=b.x+fx*o,cz=b.z+fz*o;const cell=world.colliders(cx,cz);if(!cell)continue;
  for(const s of cell.segs){const ex=s.bx-s.ax,ez=s.bz-s.az,l2=ex*ex+ez*ez||1,t=clamp(((cx-s.ax)*ex+(cz-s.az)*ez)/l2,0,1),qx=s.ax+ex*t,qz=s.az+ez*t;let dx=cx-qx,dz=cz-qz,d=Math.hypot(dx,dz);if(d>=b.r)continue;
   if(d<1e-4){const l=Math.sqrt(l2);dx=-ez/l;dz=ex/l;d=1;if((b.x-qx)*dx+(b.z-qz)*dz<0){dx=-dx;dz=-dz}}else{dx/=d;dz/=d;d=Math.hypot(cx-qx,cz-qz)}
   const pen=b.r-d;b.x+=dx*pen;b.z+=dz*pen;cx+=dx*pen;cz+=dz*pen;const hit=impulse(b,qx,qz,dx,dz,.2,.32);if(hit>worst){worst=hit;contact.x=qx;contact.z=qz;contact.nx=dx;contact.nz=dz}}
  for(const p of cell.posts){if(p.dead)continue;let dx=cx-p.x,dz=cz-p.z,d=Math.hypot(dx,dz);const min=b.r+p.r;if(d>=min||d<1e-4)continue;dx/=d;dz/=d;
   const sp=Math.hypot(b.vx,b.vz);if(p.knock&&sp>3.2){world.knock(p,b.vx,b.vz);b.vx*=.9;b.vz*=.9;b.w+=(rand()-.5)*.5;if(b===car||Math.hypot(b.x-pos.x,b.z-pos.z)<60){audio.clang();if(p.knock.hydrant)audio.splash();sparks(p.x,.8,p.z,10,b.vx/sp,b.vz/sp)}if(b===car){shake=Math.max(shake,.25);b.dmg=Math.min(100,b.dmg+1.5);offence(.34,'Property damage')}continue}
   const pen=min-d;b.x+=dx*pen;b.z+=dz*pen;cx+=dx*pen;cz+=dz*pen;const qx=p.x+dx*p.r,qz=p.z+dz*p.r,hit=impulse(b,qx,qz,dx,dz,.25,.25);if(hit>worst){worst=hit;contact.x=qx;contact.z=qz;contact.nx=dx;contact.nz=dz}}}
 if(b.x<bounds.x0){b.x=bounds.x0;b.vx=Math.abs(b.vx)*.2}if(b.x>bounds.x1){b.x=bounds.x1;b.vx=-Math.abs(b.vx)*.2}if(b.z<bounds.z0){b.z=bounds.z0;b.vz=Math.abs(b.vz)*.2}if(b.z>bounds.z1){b.z=bounds.z1;b.vz=-Math.abs(b.vz)*.2}
 return worst}
function carCar(A,B){if(Math.abs(A.x-B.x)>6.5||Math.abs(A.z-B.z)>6.5)return 0;let worst=0;const afx=Math.sin(A.a),afz=Math.cos(A.a),bfx=Math.sin(B.a),bfz=Math.cos(B.a),min=A.r+B.r,wa=B.m/(A.m+B.m),wb=1-wa;
 for(const oa of A.offs)for(const ob of B.offs){const ax=A.x+afx*oa,az=A.z+afz*oa,bx=B.x+bfx*ob,bz=B.z+bfz*ob;let nx=ax-bx,nz=az-bz,d=Math.hypot(nx,nz);if(d>=min||d<1e-4)continue;nx/=d;nz/=d;const pen=min-d;
  const fixed=B.ctrl==='npc'||B.ctrl==='cop';A.x+=nx*pen*(fixed?1:wa);A.z+=nz*pen*(fixed?1:wa);if(!fixed){B.x-=nx*pen*wb;B.z-=nz*pen*wb}
  const qx=bx+nx*B.r,qz=bz+nz*B.r,rax=qx-A.x,raz=qz-A.z,rbx=qx-B.x,rbz=qz-B.z;
  const vn=((A.vx+A.w*raz)-(B.vx+B.w*rbz))*nx+((A.vz-A.w*rax)-(B.vz-B.w*rbx))*nz;if(vn>=0)continue;
  const rna=raz*nx-rax*nz,rnb=rbz*nx-rbx*nz,J=-(1+.18)*vn/(1/A.m+1/B.m+rna*rna/A.I+rnb*rnb/B.I);
  A.vx+=J*nx/A.m;A.vz+=J*nz/A.m;A.w+=J*rna/A.I;B.vx-=J*nx/B.m;B.vz-=J*nz/B.m;B.w-=J*rnb/B.I;
  if(-vn>worst){worst=-vn;contact.x=qx;contact.z=qz;contact.nx=nx;contact.nz=nz}}
 if(worst>0){if(A===car&&worst>3&&B.ctrl!=='cop')offence(B.ctrl==='npc'?1:.6,'Hit and run');if(B.ctrl==='cop'){B.cop.speed*=.4;if(A===car&&worst>4)offence(.7,'Ramming a patrol car')}else if(B.ctrl==='npc'){if(worst>3)wreck(B.npc);else B.npc.speed*=.4}else if(B.ctrl==='parked'){B.awake=true;B.still=0}if(worst>2.2){B.dmg=Math.min(100,B.dmg+(worst-2.2)*3)}}
 return worst}
function looseStep(b,dt){const fx=Math.sin(b.a),fz=Math.cos(b.a);let vf=b.vx*fx+b.vz*fz,vl=b.vx*fz-b.vz*fx;const g=atmos.grip;vf-=Math.sign(vf)*Math.min(Math.abs(vf),5.5*g*dt);vl-=Math.sign(vl)*Math.min(Math.abs(vl),8.5*g*dt);
 b.vx=fx*vf+fz*vl;b.vz=fz*vf-fx*vl;b.w*=Math.exp(-2.6*dt);b.w-=Math.sign(b.w)*Math.min(Math.abs(b.w),1.2*dt);b.x+=b.vx*dt;b.z+=b.vz*dt;b.a+=b.w*dt;
 const hit=staticCollide(b);for(const o of cars)if(o!==b&&o!==car&&(o.ctrl!=='parked'||!o.awake||cars.indexOf(o)>cars.indexOf(b)))carCar(b,o);
 if(hit>3&&Math.hypot(b.x-pos.x,b.z-pos.z)<70){audio.crash(hit*.6);sparks(contact.x,.7,contact.z,8,contact.nx,contact.nz)}
 if(Math.hypot(b.vx,b.vz)<.06&&Math.abs(b.w)<.06){if((b.still+=dt)>.6){b.awake=false;b.vx=b.vz=b.w=0}}else b.still=0;sync(b)}
function bang(power,x,z,nx,nz){if(power<1.1)return;if(power<3){if(cool<=0){audio.scrape(power);cool=.18}sparks(x,.5,z,3,nx,nz);return}
 audio.crash(power);sparks(x,.7,z,Math.min(34,6+power*2.2),nx,nz);shake=Math.max(shake,Math.min(1,power/14));spinT=Math.min(.9,power*.07);car.dmg=Math.min(100,car.dmg+(power-3)*2.1);
 if(cool<=.2&&power>4.2){cool=1.25;if(active?.fragile){damage++;toast('Box jostled • delivery bonus reduced')}else if(active?.taxi&&leg===1){fareHits++;toast('Your passenger is not impressed')}}
 if(car.dmg>=100&&!deadToast){deadToast=true;toast('Engine’s done • press E for another car, or R for a tow',4200)}}

/* ---------- player ---------- */
const xs=segments.flatMap(s=>[s.a[0],s.b[0]]),zs=segments.flatMap(s=>[s.a[1],s.b[1]]);
const bounds={x0:Math.min(...xs)-6,x1:Math.max(...xs)+6,z0:Math.min(...zs)-6,z1:Math.max(...zs)+6};
function isDown(...k){return k.some(v=>keys.has(v))}
function footMove(dt,throttle,brake,steer){pos.a+=steer*dt*2.6;footSpeed=(throttle-brake)*(keys.has('shift')?5.5:2.6);let x=pos.x+Math.sin(pos.a)*footSpeed*dt,z=pos.z+Math.cos(pos.a)*footSpeed*dt;const R=.36;
 for(let pass=0;pass<2;pass++){const cell=world.colliders(x,z);if(cell){for(const s of cell.segs){const ex=s.bx-s.ax,ez=s.bz-s.az,l2=ex*ex+ez*ez||1,t=clamp(((x-s.ax)*ex+(z-s.az)*ez)/l2,0,1),dx=x-(s.ax+ex*t),dz=z-(s.az+ez*t),d=Math.hypot(dx,dz);if(d<R&&d>1e-4){x+=dx/d*(R-d);z+=dz/d*(R-d)}}
   for(const p of cell.posts){if(p.dead)continue;const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz),min=R+p.r;if(d<min&&d>1e-4){x+=dx/d*(min-d);z+=dz/d*(min-d)}}}
  for(const b of cars){if(Math.abs(b.x-x)>4||Math.abs(b.z-z)>4)continue;const fx=Math.sin(b.a),fz=Math.cos(b.a);for(const o of b.offs){const dx=x-(b.x+fx*o),dz=z-(b.z+fz*o),d=Math.hypot(dx,dz),min=R+b.r;if(d<min&&d>1e-4){x+=dx/d*(min-d);z+=dz/d*(min-d)}}}
  for(const p of people){const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.7&&d>1e-4){x+=dx/d*(.7-d);z+=dz/d*(.7-d)}}}
 x=clamp(x,bounds.x0,bounds.x1);z=clamp(z,bounds.z0,bounds.z1);if(!world.blocked(x,z)){pos.x=x;pos.z=z}
 avatar.position.set(pos.x,.12,pos.z);avatar.rotation.y=pos.a;walkAnim(avatar,simTime*(keys.has('shift')?13:9),Math.abs(footSpeed)>.1?.58:0)}
function physics(dt){cool=Math.max(0,cool-dt);const throttle=Number(isDown('w','arrowup')),brake=Number(isDown('s','arrowdown')),steer=Number(isDown('a','arrowleft'))-Number(isDown('d','arrowright'));
 const nr=world.nearest(pos.x,pos.z);lastStreet=nr.seg.name;throttleIn=foot?0:throttle;
 if(foot){footMove(dt,throttle,brake,steer);speed=footSpeed;skid=0}
 else{const b=car,hand=keys.has(' '),off=nr.dist>nr.seg.w/2+1.6,G=atmos.grip*(off?.82:1),fx=Math.sin(b.a),fz=Math.cos(b.a);
  let vf=b.vx*fx+b.vz*fz,vl=b.vx*fz-b.vz*fx;const dead=b.dmg>=100,hurt=1-.45*clamp((b.dmg-55)/45,0,1),maxSpeed=(b.kind==='van'?28:b.kind==='pickup'?34:43)*hurt;
  let acc=0;if(throttle&&!dead)acc+=(vf<-.2?19:(maxSpeed*.245)*(1-Math.max(0,vf)/maxSpeed))*Math.min(1,G+.12);if(brake)acc-=vf>.45?22*G:(dead?0:5.5*(1+Math.min(0,vf)/8));
  const friction=(hand?13*G:off?4.2:1.4)+vf*vf*(off?.009:.0018);vf+=acc*dt;vf-=Math.sign(vf)*Math.min(Math.abs(vf),friction*dt);vf=clamp(vf,-8,Math.max(off?18:maxSpeed,0));
  const kLat=(hand?2.2:9.5)*G,cut=Math.min(Math.abs(vl)*(1-Math.exp(-kLat*dt)),(hand?5.5:15)*G*dt);vl-=Math.sign(vl)*cut;skid=Math.abs(vl)+(hand?Math.abs(vf)*.25:0)+(brake&&vf>12&&G<.8?2:0);
  b.vx=fx*vf+fz*vl;b.vz=fz*vf-fx*vl;b.brake=brake>0&&vf>.3||hand;
  turn=lerp(turn,steer,1-Math.exp(-8*dt));const yaw=turn*clamp(Math.abs(vf)/4,0,1)*(vf<0?-1:1)*(hand?1.85:1.05)/(1+Math.abs(vf)*.012);spinT=Math.max(0,spinT-dt);b.w+=(yaw-b.w)*(1-Math.exp(-(spinT>0?1.3:11)*dt));
  b.a+=b.w*dt;b.x+=b.vx*dt;b.z+=b.vz*dt;
  let hit=staticCollide(b),hx=contact.x,hz=contact.z,hnx=contact.nx,hnz=contact.nz;for(const o of cars){if(o===b)continue;const h=carCar(b,o);if(h>hit){hit=h;hx=contact.x;hz=contact.z;hnx=contact.nx;hnz=contact.nz}}
  if(hit>0)bang(hit,hx,hz,hnx,hnz);
  if(world.blocked(b.x,b.z)){b.x=lastGood.x;b.z=lastGood.z;b.a=lastGood.a;b.vx=b.vz=b.w=0}else if(!off||!world.blocked(b.x,b.z))lastGood={x:b.x,z:b.z,a:b.a};
  pos.x=b.x;pos.z=b.z;pos.a=b.a;speed=b.vx*Math.sin(b.a)+b.vz*Math.cos(b.a);sync(b);b.obj.rotation.z=-turn*clamp(speed/350,-.02,.065)}
 for(const b of cars)if(b.awake&&b.ctrl==='parked')looseStep(b,dt);
 if(target){const dist=Math.hypot(target.stop.x-pos.x,target.stop.z-pos.z);const eligible=dist<(active?.timed?10:8)&&(!active||active.timed||Math.abs(speed)<1.9);hold=eligible?hold+dt:0;if(hold>(active?.timed?.08:.45)){if(!active){target=null;route=[];beacon.visible=false;toast('Waypoint reached');audio.ping()}else if(++leg<active.stops.length){setTarget(active.stops[leg]);audio.ping();toast(active.verbs[leg]+' • '+active.stops[leg].name);if(active.taxi){fare.visible=false;audio.door(false)}}else if(active.taxi)fareDone();else finish()}}
 if(active){elapsed+=dt;if(active.timed&&elapsed>=tripTime)finish(true)}if(target&&(tickRoute+=dt)>1.1){routeTo(target.stop);tickRoute=0}}
let respawnT=5;
function traffic(dt){for(const n of moving.slice())npcStep(n,dt);for(const n of moving){for(const o of cars){if(o===n.b||o===car&&!foot)continue;if(o.ctrl==='npc'){if(o.npc.id>n.id)separate(n.b,o,.5)}else separate(n.b,o,o.awake?.5:1)}sync(n.b)}peopleStep(dt);policeStep(dt);
 if((respawnT-=dt)<0){respawnT=4;if(moving.length<24&&cars.length<84)spawnNpc(230);
  for(const b of cars)if(b.haz&&!b.awake&&b!==car&&Math.hypot(b.x-pos.x,b.z-pos.z)>260){b.haz=false;b.dmg=0;const q=world.nearest(b.x,b.z),s=q.seg,a=Math.atan2(s.dx,s.dz),o=s.w/2-.98;b.x=q.x-Math.cos(a)*o;b.z=q.z+Math.sin(a)*o;b.a=a;sync(b)}}}

/* ---------- police ---------- */
function offence(amount,why){if(!playing||heatCool>0&&amount<1)return;heatCool=1.2;const before=Math.floor(heat);heat=Math.min(3,heat+amount);evade=0;if(Math.floor(heat)>before){toast(why+' • police alerted',2600);audio.ping([660,520,660])}}
function spawnCop(){const near=network.nodes.filter(n=>{const d=Math.hypot(n.x-pos.x,n.z-pos.z);return d>110&&d<210&&n.edges.length&&clearOf(n.x,n.z,9)&&!world.blocked(n.x,n.z)});if(!near.length)return;const n=near[Math.floor(rand()*near.length)];
 const b=addCar(n.x,n.z,Math.atan2(pos.x-n.x,pos.z-n.z),'#1d232c',false,'coupe');b.ctrl='cop';const bar=[];for(const [s,col] of [[-1,0xff2b2b],[1,0x2b6bff]]){const m=new T.Mesh(unit,new T.MeshBasicMaterial({color:col}));m.scale.set(.42,.14,.3);m.position.set(s*.3,1.36,-.2);b.obj.add(m);bar.push(m)}
 const door=new T.Mesh(unit,new T.MeshLambertMaterial({color:0xe9e9e4}));door.scale.set(b.hw*2+.03,.42,1.5);door.position.set(0,.62,-.1);b.obj.add(door);
 b.cop={b,speed:0,path:[],pi:1,replan:0,bar};cops.push(b.cop)}
function removeCop(c){const i=cops.indexOf(c);if(i>=0)cops.splice(i,1);const k=cars.indexOf(c.b);if(k>=0)cars.splice(k,1);scene.remove(c.b.obj)}
function copStep(c,dt){const b=c.b,dP=Math.hypot(pos.x-b.x,pos.z-b.z),chase=heat>=1;
 if((c.replan-=dt)<0){c.replan=.6;c.path=network.path(world.nearest(b.x,b.z),world.nearest(pos.x,pos.z));c.pi=1}
 let tx=pos.x,tz=pos.z;const direct=dP<30&&world.raycast(b.x,b.z,pos.x,pos.z)>=1;
 if(!direct&&c.path.length>1){while(c.pi<c.path.length-1&&Math.hypot(c.path[c.pi].x-b.x,c.path[c.pi].z-b.z)<7)c.pi++;const n=c.path[Math.min(c.pi,c.path.length-1)];tx=n.x;tz=n.z}
 const fx=Math.sin(b.a),fz=Math.cos(b.a),diff=wrap(Math.atan2(tx-b.x,tz-b.z)-b.a);
 let desired=(chase?(direct?clamp(dP*1.3,5,31):25):7)*(1-Math.min(.72,Math.abs(diff)*.8))*(1-atmos.wet*.1);if(dP<b.hl+3.6)desired=0;
 for(const o of cars){if(o===b||(o===car&&!foot))continue;const rx=o.x-b.x,rz=o.z-b.z;if(Math.abs(rx)>40||Math.abs(rz)>40)continue;const fwd=rx*fx+rz*fz,lat=Math.abs(rx*fz-rz*fx);if(fwd>0&&fwd<6+c.speed*.8&&lat<1.9)desired=Math.min(desired,Math.max(0,(fwd-b.hl-o.hl-1.2)*1.1))}
 c.speed=Math.max(0,c.speed+clamp(desired-c.speed,-15*dt,7.5*dt));b.brake=desired<c.speed-.3;b.a+=clamp(diff*4,-2.5,2.5)*dt*Math.min(1,c.speed/2+.25);
 const nx=b.x+fx*c.speed*dt,nz=b.z+fz*c.speed*dt;if(world.blocked(nx+fx*b.hl,nz+fz*b.hl)){c.speed=0;b.a+=Math.sign(diff||1)*dt*1.2}else{b.x=nx;b.z=nz}b.vx=fx*c.speed;b.vz=fz*c.speed;b.w=0;
 const flash=Math.floor(simTime*7)%2;c.bar[0].visible=chase?!!flash:true;c.bar[1].visible=chase?!flash:true;return dP}
function policeStep(dt){heatCool=Math.max(0,heatCool-dt);const stars=Math.floor(heat);if(playing&&stars>cops.length&&cops.length<3)spawnCop();
 let nearest=1e9;for(const c of cops.slice()){const d=copStep(c,dt);nearest=Math.min(nearest,d);for(const o of cars)if(o!==c.b&&!(o===car&&!foot))separate(c.b,o,o.ctrl==='cop'?.5:1);sync(c.b);if(heat<1&&d>130)removeCop(c)}
 copNear=nearest;if(!playing||heat<=0)return;
 /* running a red light */
 if(!foot&&Math.abs(speed)>7){const sig=world.signalAt(pos.x,pos.z);if(sig&&Math.hypot(sig.x-pos.x,sig.z-pos.z)<sig.r-1&&world.signalColor(sig,Math.sin(pos.a),Math.cos(pos.a))==='r'&&sig!==lastRed){lastRed=sig;if(nearest<90)offence(.5,'Ran a red light')}}
 if(heat>=1){if(nearest<9&&Math.abs(speed)<1.6){if((bustT+=dt)>2.4)busted()}else bustT=Math.max(0,bustT-dt);
  if(nearest>75){evade+=dt;if(evade>9+stars*5){heat=0;evade=0;toast('You lost them.',2600);audio.ping([392,494,587])}}else evade=Math.max(0,evade-dt*2)}
 else heat=Math.max(0,heat-dt/45)}
let copNear=1e9,lastRed=null;
function busted(){const stars=Math.floor(heat),fine=Math.min(saved.cash||0,120*stars);saved.cash=(saved.cash||0)-fine;save();heat=0;bustT=0;evade=0;if(!foot){car.vx=car.vz=car.w=0}const wasJob=active;if(active){active=null;target=null;route=[];beacon.visible=false;fare.visible=false}audio.ping([330,262,196]);
 panel('busted','Pulled over','<p>Olathe PD wrote you up for reckless driving.</p><h2>−$'+fine+'</h2><p>'+(wasJob?'Your job was cancelled. ':'')+'Signs, parked cars and red lights all draw attention. Lose a patrol by getting out of sight for a while.</p><div class="actions"><button class="primary" id="backroad">Back to the street</button><button id="more">Dispatch board</button></div>');$('more').onclick=jobs;$('backroad').onclick=close;tickHUD=99}
/* red lights count even before anyone is chasing */
function redLightWatch(){if(foot||heat>0||Math.abs(speed)<=7)return;const sig=world.signalAt(pos.x,pos.z);if(!sig){lastRed=null;return}if(sig!==lastRed&&Math.hypot(sig.x-pos.x,sig.z-pos.z)<sig.r-1&&world.signalColor(sig,Math.sin(pos.a),Math.cos(pos.a))==='r'){lastRed=sig;offence(1,'Ran a red light')}}

/* ---------- taxi fares ---------- */
const fare=person(0x9c3f4f,0xd0a382);fare.visible=false;
function kerb(q,side=1){const s=q.seg,a=Math.atan2(s.dx,s.dz),o=(s.w/2+1.2)*side;return {x:q.x+Math.cos(a)*o,z:q.z-Math.sin(a)*o}}
function randomStop(minD,maxD,from){for(let i=0;i<60;i++){const s=usedStreets[Math.floor(rand()*usedStreets.length)],t=.2+rand()*.6,x=s.a[0]+s.dx*t,z=s.a[1]+s.dz*t,d=Math.hypot(x-from.x,z-from.z);if(d<minD||d>maxD||world.signalAt(x,z))continue;const q=world.project(x,z,s);if(network.path(world.nearest(from.x,from.z),q).length<2)continue;return {name:s.name,stop:q}}return null}
function nextFare(){const pick=randomStop(90,380,pos),drop=pick&&(rand()<.45?sceneTargets[Math.floor(rand()*sceneTargets.length)]:randomStop(260,1100,pick.stop));if(!pick||!drop||Math.hypot(drop.stop.x-pick.stop.x,drop.stop.z-pick.stop.z)<150){toast('No fares right now.');active=null;return}
 const dist=Math.hypot(drop.stop.x-pick.stop.x,drop.stop.z-pick.stop.z);fareNo++;fareHits=0;active={name:'Taxi shift',type:'Fare '+fareNo,taxi:true,reward:Math.round(30+dist*.16),stops:[pick,drop],verbs:['Pick up your fare','Drop off your passenger'],par:dist/9+25};leg=0;elapsed=0;damage=0;setTarget(pick);
 const k=kerb(pick.stop);fare.position.set(k.x,.12,k.z);fare.rotation.y=Math.atan2(pick.stop.x-k.x,pick.stop.z-k.z);fare.visible=!world.blocked(k.x,k.z)}
function fareDone(){const m=active,tip=Math.max(0,Math.round((m.par-elapsed)*1.2)),pay=Math.max(15,m.reward+Math.min(tip,m.reward)-fareHits*25);saved.cash+=pay;saved.jobs++;save();audio.ping([392,494,587,784]);audio.door(true);
 const k=kerb(m.stops[1].stop);if(!world.blocked(k.x,k.z)){fare.position.set(k.x,.12,k.z);fare.visible=true}toast('Fare paid • +$'+pay+(fareHits?' (rough ride)':tip>10?' with a tip':''),2600);const done=fare;setTimeout(()=>{if(active?.taxi&&leg===0)return;done.visible=false},2500);nextFare();if(active)setTimeout(()=>{if(active?.taxi&&leg===0)toast('Next fare • '+active.stops[0].name)},2700)}
function startTaxi(){begin();fareNo=0;nextFare();if(active){audio.ping();toast('Taxi shift • pick up on '+active.stops[0].name)}}

/* ---------- skid marks ---------- */
const SK=700,skPos=new Float32Array(SK*18),skGeo=new T.BufferGeometry();skGeo.setAttribute('position',new T.BufferAttribute(skPos,3));const skidFx=new T.Mesh(skGeo,new T.MeshBasicMaterial({color:0x15161a,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}));skidFx.frustumCulled=false;if(!flat)scene.add(skidFx);
let skNext=0,skLast=null;
function skidStep(){if(foot||skid<3.2||Math.abs(speed)<3){skLast=null;return}const b=car,fx=Math.sin(b.a),fz=Math.cos(b.a),pts=[-1,1].map(s=>[b.x-fx*(b.hl-.85)+fz*s*(b.hw-.18),b.z-fz*(b.hl-.85)-fx*s*(b.hw-.18)]);
 if(skLast&&Math.hypot(pts[0][0]-skLast[0][0],pts[0][1]-skLast[0][1])<4)for(let i=0;i<2;i++){const a=skLast[i],c=pts[i],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz);if(l<.03)continue;const nx=-dz/l*.11,nz=dx/l*.11,o=(skNext++%SK)*18,y=.075;skPos.set([a[0]-nx,y,a[1]-nz,c[0]-nx,y,c[1]-nz,c[0]+nx,y,c[1]+nz,a[0]-nx,y,a[1]-nz,c[0]+nx,y,c[1]+nz,a[0]+nx,y,a[1]+nz],o)}
 skLast=pts;skGeo.attributes.position.needsUpdate=true}

/* ---------- beacon ---------- */
const beacon=new T.Group(),ring=new T.Mesh(new T.RingGeometry(3.15,3.5,56),new T.MeshBasicMaterial({color:0xffc05f,side:T.DoubleSide,transparent:true,opacity:.96}));ring.rotation.x=-Math.PI/2;beacon.add(ring);const pin=new T.Mesh(new T.OctahedronGeometry(.9),new T.MeshBasicMaterial({color:0xffc15b}));pin.position.y=4.5;beacon.add(pin);scene.add(beacon);beacon.visible=false;

/* ---------- interface ---------- */
$('radio').onclick=()=>{if(!audio.enabled)$('sound').onclick();const r=audio.setRadio(!audio.radio);$('radio').textContent=r?'Night Drive FM':'FM off';$('radio').setAttribute('aria-pressed',r);toast(r?'Night Drive FM • original instrumental':'Radio off')};
$('sound').onclick=()=>{try{const s=audio.toggle();$('sound').textContent=s?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',s);$('sound').setAttribute('aria-label',s?'Mute sound':'Turn sound on');audio.ping([370,520])}catch{toast('Audio is unavailable in this browser.')}};
$('timeBtn').onclick=()=>skipTime();$('wxBtn').onclick=()=>nextWeather();
function skipTime(){atmos.skip(1);toast('Time passes…',1400)}
function nextWeather(){const l=atmos.cycleWeather();toast('Weather: '+(atmos.weather==='auto'?'Automatic ('+l+')':l),2000);tickHUD=99}
atmos.on('thunder',delay=>audio.thunder(delay,1-delay*.2));atmos.on('weather',l=>{if(playing&&!modal)toast('Weather: '+l,2200)});atmos.on('hour',h=>{if(playing)audio.chime(1)});
function toast(text,time=2500){$('toast').textContent=text;$('toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('on'),time)}
const html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function panel(id,title,body){modal=id;keys.clear();audio.horn(false);$('overlay').hidden=false;$('paneltitle').textContent=title;$('panelbody').innerHTML=body;$('close').focus({preventScroll:true})}
function close(){modal='';$('overlay').hidden=true;keys.clear()}
function placeCar(b,p){b.x=p.x;b.z=p.z;b.a=p.a;b.vx=b.vz=b.w=0;sync(b)}
function titleScreen(){close();heat=0;for(const c of cops.slice())removeCop(c);fare.visible=false;playing=false;active=null;target=null;route=[];beacon.visible=false;speed=0;foot=false;avatar.visible=false;takeCar(playerCar);car.dmg=0;deadToast=false;Object.assign(pos,defaultSpawn);placeCar(car,pos);for(const h of ['hud','touch','radio','pause','timeBtn','wxBtn'])$(h).hidden=true;$('home').hidden=false;document.body.classList.remove('play')}
function begin(){close();playing=true;document.body.classList.add('play');$('home').hidden=true;for(const h of ['hud','touch','radio','pause','timeBtn','wxBtn'])$(h).hidden=false;cameraSnap=true;tickHUD=99;tipTime=0}
function jobs(){let list=routes.map((m,i)=>'<button class="job" data-job="'+i+'"><strong>'+html(m.name)+'</strong><b>$'+m.reward+'</b><span>'+html(m.type)+' · '+html(m.desc)+'</span></button>').join('')+'<button class="job" data-job="taxi"><strong>Taxi shift</strong><b>$ per fare</b><span>Endless · Pick up passengers anywhere downtown and get them there quickly and smoothly.</span></button>';panel('jobs','Dispatch board',list+'<p>'+saved.jobs+' completed · $'+cash()+' earned'+(active?' · Choosing a job restarts your assignment.':'')+'</p><button id="roam">Free drive</button>');document.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>b.dataset.job==='taxi'?startTaxi():startJob(+b.dataset.job));$('roam').onclick=()=>{active=null;target=null;route=[];beacon.visible=false;fare.visible=false;begin();toast('Free drive • open the map to set a waypoint.')}}
function routeTo(end){const current=world.nearest(pos.x,pos.z);route=network.path(current,end);gpsDistance=0;for(let i=1;i<route.length;i++)gpsDistance+=Math.hypot(route[i].x-route[i-1].x,route[i].z-route[i-1].z);if(!route.length)gpsDistance=Math.hypot(end.x-pos.x,end.z-pos.z)}
function setTarget(t){target=t;routeTo(t.stop);beacon.visible=true;beacon.position.set(t.stop.x,.17,t.stop.z);hold=0;tickHUD=99;tickRoute=0}
function startJob(i){begin();fare.visible=false;active=routes[i];leg=0;elapsed=0;damage=0;tripTime=0;setTarget(active.stops[0]);if(active.timed){let total=gpsDistance;for(let j=1;j<active.stops.length;j++){const path=network.path(active.stops[j-1].stop,active.stops[j].stop);total+=path.reduce((v,n,k)=>k?v+Math.hypot(n.x-path[k-1].x,n.z-path[k-1].z):0,0)}tripTime=Math.max(85,Math.round(total/7+38))}audio.ping();toast(active.name+' • follow the amber route')}
function finish(failed=false){const m=active;const payout=failed?0:Math.max(75,m.reward-(m.fragile?damage*40:0));if(!failed){saved.cash+=payout;saved.jobs++;saved.best[m.name]=Math.min(saved.best[m.name]||Infinity,elapsed);save()}active=null;target=null;route=[];beacon.visible=false;audio.ping(failed?[330,220]:[392,494,587,784]);panel('result',failed?'Time expired':'Delivery complete','<p>'+html(m.name)+' · '+formatTime(elapsed)+'</p><h2>'+(failed?'$0':'+$'+payout)+'</h2><p>'+(failed?'The dispatch window closed. You can take another run.':('$'+cash()+' total earned · Personal best '+formatTime(saved.best[m.name])))+'</p><div class="actions"><button class="primary" id="more">Dispatch board</button><button id="backroad">Keep exploring</button></div>');$('more').onclick=jobs;$('backroad').onclick=close;tickHUD=99}
function formatTime(n){n=Math.max(0,Math.floor(n));return Math.floor(n/60)+':'+('0'+n%60).slice(-2)}
function standable(x,z){if(world.blocked(x,z))return false;const c=world.colliders(x,z);if(c)for(const s of c.segs){const ex=s.bx-s.ax,ez=s.bz-s.az,t=clamp(((x-s.ax)*ex+(z-s.az)*ez)/(ex*ex+ez*ez||1),0,1);if(Math.hypot(x-s.ax-ex*t,z-s.az-ez*t)<.4)return false}return !cars.some(b=>b!==car&&Math.hypot(b.x-x,b.z-z)<b.hw+.5)}
function toggleFoot(){if(!playing||modal)return;if(!foot){if(Math.abs(speed)>2.1){toast('Slow to a stop to step out.');return}const d=car.hw+.85,side=[1,-1].find(s=>standable(car.x+Math.cos(pos.a)*d*s,car.z-Math.sin(pos.a)*d*s));if(!side){toast('Pull away from the wall to step out.');return}
  car.vx=car.vz=car.w=0;car.brake=false;pos.x=car.x+Math.cos(pos.a)*d*side;pos.z=car.z-Math.sin(pos.a)*d*side;foot=true;avatar.visible=true;speed=0;audio.door(true);toast('On foot • approach a parked car to drive.')}
 else{let nearest=null,dist=4.4;for(const b of cars){if(b.ctrl==='npc'||b.ctrl==='cop')continue;const d=Math.hypot(pos.x-b.x,pos.z-b.z);if(d<dist){nearest=b;dist=d}}if(!nearest){toast('Move closer to a parked car.');return}takeCar(nearest);pos.x=car.x;pos.z=car.z;pos.a=car.a;speed=0;foot=false;avatar.visible=false;deadToast=car.dmg>=100;audio.door(false);if(car.dmg<100)audio.ignition();toast(({coupe:'Fastback coupe',van:'Prairie Parcel panel van',pickup:'Compact pickup'})[car.kind]+(car.dmg>=100?' • wrecked':''))}cameraSnap=true;tickHUD=99}
function recover(){let q=world.nearest(pos.x,pos.z),a=roadHeading(q.seg);if(!q.seg.road.oneway&&Math.cos(a-pos.a)<0)a+=Math.PI;const o=laneOff(q.seg);let x=q.x-Math.cos(a)*o,z=q.z+Math.sin(a)*o;for(let k=0;k<8&&cars.some(b=>b!==car&&Math.hypot(b.x-x,b.z-z)<6);k++){x+=Math.sin(a)*6;z+=Math.cos(a)*6}
 pos.x=x;pos.z=z;pos.a=a;speed=turn=0;cameraSnap=true;if(!foot){placeCar(car,pos);car.dmg=0;deadToast=false;lastGood={...pos}}else avatar.position.set(x,.12,z);cool=2;close();toast(foot?'Returned to the street.':'Towed back to the street and repaired.')}
function pause(){if(!playing)return;if(modal){close();return}panel('pause','Shift paused','<div class="actions"><button class="primary" id="resume">Resume</button><button id="pmap">District map</button><button id="pjob">Dispatch board</button><button id="pcam">Change camera</button><button id="pfoot">Enter / exit car</button><button id="ptime">Advance time</button><button id="pwx">Change weather</button><button id="reset">Tow to street</button><button id="end">Title screen</button></div><p>W or ↑ accelerates. S or ↓ brakes and reverses. Steer with A/D or ←/→. Hold Space for the handbrake, H for the horn. Crashes, knocked-over signs and red lights attract the police. T advances the clock an hour, Y changes the weather. On foot, W/S moves and A/D turns. Hold Shift to run.</p><p>It is '+atmos.clock()+' · '+html(atmos.label())+'. Wet and snowy streets have less grip.</p>');$('resume').onclick=close;$('pmap').onclick=openMap;$('pjob').onclick=jobs;$('pcam').onclick=()=>{close();cycleCam()};$('pfoot').onclick=()=>{close();toggleFoot()};$('ptime').onclick=()=>{close();skipTime()};$('pwx').onclick=()=>{close();nextWeather()};$('reset').onclick=recover;$('end').onclick=titleScreen}
function cycleCam(){camMode=(camMode+1)%3;cameraSnap=true;toast(['Chase camera','High chase camera','Street overhead camera'][camMode])}
$('pause').onclick=pause;$('close').onclick=()=>{close()};$('start').onclick=jobs;$('free').onclick=()=>{begin();toast('Free drive • WASD to drive, M for the map.')};
$('credits').onclick=()=>{const c=world.counts;panel('credits','The district','<p>'+data.roads.length.toLocaleString()+' street lines and '+c.buildings.toLocaleString()+' building outlines form the playable district. Every building is extruded from its surveyed outline; '+c.trees+' trees, '+c.signals+' signalised junctions and the mapped street lamps, stop signs, hydrants and benches stand where the survey places them. Heights without a survey, façades, traffic and missions are stylized for the game.</p><p>'+html(creditsText||'See the included geographic source notes.').replaceAll('\n','<br>')+'</p><p>Original game and vehicle art. Rendering by Three.js (MIT).</p><button id="getdata">Download the map data</button>');$('getdata').onclick=()=>{const a=document.createElement('a');const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.href=url;a.download='Olathe-OSM-district.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}};if(window.OLATHE_CREDITS)creditsText=window.OLATHE_CREDITS;else fetch('map-credits.txt').then(r=>r.ok?r.text():'').then(t=>creditsText=t).catch(()=>{});

/* ---------- camera ---------- */
let cameraSnap=true;const look=new T.Vector3(),desired=new T.Vector3(),desiredLook=new T.Vector3();
function cameraUpdate(dt){const sx=Math.sin(pos.a),sz=Math.cos(pos.a),rx=Math.cos(pos.a),rz=-Math.sin(pos.a);
 if(!playing){const oscillate=Math.sin(simTime*.09)*.35;desired.set(pos.x-sx*6.2+rx*(3.2+oscillate),2.65,pos.z-sz*6.2+rz*(3.2+oscillate));desiredLook.set(pos.x+sx*5.3+rx*3.1,1.75,pos.z+sz*5.3+rz*3.1)}
 else{const distance=camMode===2?9:camMode===1?13.5:foot?4.3:8.0+Math.min(2.2,Math.abs(speed)*.05);const h=camMode===2?34:camMode===1?8.9:foot?2.8:3.65;desired.set(pos.x-sx*distance,h,pos.z-sz*distance);desiredLook.set(pos.x+sx*(foot?1.5:3.3),camMode===2?0:1.04,pos.z+sz*(foot?1.5:3.3));
  if(camMode!==2){const t=world.raycast(pos.x,pos.z,desired.x,desired.z);if(t<1){const k=Math.max(.1,t-.55/distance);desired.x=lerp(pos.x,desired.x,k);desired.z=lerp(pos.z,desired.z,k);desired.y+=(1-k)*2.4}}}
 const blend=cameraSnap||!playing?1:1-Math.exp(-6.5*dt);camera.position.lerp(desired,blend);look.lerp(desiredLook,blend);
 if(playing&&!cameraSnap&&camMode!==2&&world.blocked(camera.position.x,camera.position.z)){camera.position.x=desired.x;camera.position.z=desired.z}
 if(shake>0){const s=shake*shake*.5;camera.position.x+=(rand()-.5)*s;camera.position.y+=(rand()-.5)*s*.6;camera.position.z+=(rand()-.5)*s}
 camera.lookAt(look);cameraSnap=false}

/* ---------- map ---------- */
const atlas=document.createElement('canvas');atlas.width=atlas.height=1600;const atl=atlas.getContext('2d');const mapSpan=Math.max(bounds.x1-bounds.x0,bounds.z1-bounds.z0)+35,cx=(bounds.x0+bounds.x1)/2,cz=(bounds.z0+bounds.z1)/2,ppm=1600/mapSpan,left=cx-mapSpan/2,top=cz-mapSpan/2;
atl.fillStyle='#203235';atl.fillRect(0,0,1600,1600);atl.setTransform(ppm,0,0,ppm,-left*ppm,-top*ppm);
for(const a of data.land||[]){if(!/park|grass|pitch|wood|scrub/.test(a.kind))continue;atl.fillStyle='#27403a';atl.beginPath();a.points.forEach(([x,z],i)=>i?atl.lineTo(x,z):atl.moveTo(x,z));atl.closePath();atl.fill()}
atl.fillStyle='#424e50';for(const b of data.buildings){atl.beginPath();b.points.forEach(([x,z],i)=>i?atl.lineTo(x,z):atl.moveTo(x,z));atl.closePath();atl.fill()}
atl.lineJoin=atl.lineCap='round';for(const r of data.roads){atl.lineWidth=world.roadWidth(r);atl.strokeStyle=/santa fe|kansas ave/i.test(r.name)?'#899397':'#627176';atl.beginPath();r.points.forEach(([x,z],i)=>i?atl.lineTo(x,z):atl.moveTo(x,z));atl.stroke()}
function paintMap(canvas,x,z,scale,full=false,streetView=false){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.setTransform(1,0,0,1,0,0);c.fillStyle='#17282c';c.fillRect(0,0,w,h);const px=v=>(v-x)*scale+w/2,py=v=>(v-z)*scale+h/2;c.drawImage(atlas,px(left),py(top),mapSpan*scale,mapSpan*scale);
 if(target){c.beginPath();c.strokeStyle='#ffc264';c.lineCap=c.lineJoin='round';c.lineWidth=full?4:3;route.forEach((n,i)=>{if(i)c.lineTo(px(n.x),py(n.z));else c.moveTo(px(n.x),py(n.z))});c.stroke();const u=px(target.stop.x),v=py(target.stop.z);c.fillStyle='#ffc264';c.beginPath();c.moveTo(u,v-8);c.lineTo(u+7,v);c.lineTo(u,v+8);c.lineTo(u-7,v);c.fill()}
 if(full){c.font='600 14px system-ui';let labels=[];for(const p of sceneTargets){const u=px(p.x),v=py(p.z);c.fillStyle='#b1d0c4';c.beginPath();c.arc(u,v,3.5,0,Math.PI*2);c.fill();let label=p.name.replace(/^Olathe /,'').replace(/^Johnson County /,'County ');const tw=c.measureText(label).width+6;let ly=v-7;for(let k=0;k<6&&labels.some(r=>u+4<r.x+r.w&&u+4+tw>r.x&&Math.abs(ly-r.y)<16);k++)ly+=16;labels.push({x:u+4,w:tw,y:ly});c.lineWidth=3;c.strokeStyle='#1a3032';c.strokeText(label,u+5,ly);c.fillStyle='#f2ead6';c.fillText(label,u+5,ly)}}
 if(streetView){for(const b of cars){const u=px(b.x),v=py(b.z);c.save();c.translate(u,v);c.rotate(-b.a);c.fillStyle=b.color;c.fillRect(-scale,-2.35*scale,2*scale,4.7*scale);c.fillStyle='#9ec1c3';c.fillRect(-scale*.8,-.45*scale,scale*1.6,scale);c.restore()}}
 for(const k of cops){c.fillStyle=Math.floor(simTime*4)%2?'#ff4b4b':'#4b83ff';c.beginPath();c.arc(px(k.b.x),py(k.b.z),4.5,0,Math.PI*2);c.fill()}const u=px(pos.x),v=py(pos.z);c.save();c.translate(u,v);c.rotate(-pos.a);c.beginPath();c.moveTo(0,10);c.lineTo(-6,-6);c.lineTo(0,-3);c.lineTo(6,-6);c.closePath();c.fillStyle='#f6faf0';c.strokeStyle='#102a32';c.lineWidth=2;c.stroke();c.fill();c.restore();if(!streetView){c.fillStyle='#e9e9da';c.font='bold 15px system-ui';c.fillText('N',10,20)}}
function openMap(){panel('map','District map','<canvas class="bigmap" id="bigmap" width="810" height="600" aria-label="Street map. Select a street to place a waypoint during free drive."></canvas><div class="legend"><span>▲ Your position</span><b>◆ '+html(target?target.name:'Waypoint')+'</b></div><p>'+(active?'Your dispatch route is highlighted.':'Select a street to set a waypoint.')+'</p>');const el=$('bigmap'),scale=el.height/mapSpan;paintMap(el,cx,cz,scale,true);el.onclick=e=>{if(active)return;const rect=el.getBoundingClientRect(),x=cx+((e.clientX-rect.left)/rect.width*el.width-el.width/2)/scale,z=cz+((e.clientY-rect.top)/rect.height*el.height-el.height/2)/scale;const s=world.nearest(x,z);setTarget({name:s.seg.name,stop:s});openMap()}}
$('mapBtn').onclick=openMap;
function hud(){const mph=Math.round(Math.abs(speed)*2.23694);$('speed').textContent=mph;$('gear').textContent=foot?'FOOT':speed<-.4?'R':Math.abs(speed)<.4?'N':Math.min(5,1+Math.floor(mph/17));$('street').textContent=lastStreet;
 const cond=Math.round(100-car.dmg);$('earnings').textContent='$'+cash()+' earned'+(foot?'':' · Car '+cond+'%');$('earnings').style.color=cond<35&&!foot?'#ff9d7a':'';
 const st=Math.floor(heat);$('heat').hidden=heat<=0;$('heat').textContent=st?'★'.repeat(st)+'☆'.repeat(3-st)+(copNear>75?'  out of sight':''):'Police watching';$('heat').classList.toggle('hot',st>0);$('timeBtn').textContent=atmos.clock();$('wxBtn').textContent=atmos.label();
 $('dispatchlabel').textContent=active?active.type.toUpperCase()+'  /  '+(leg+1)+' OF '+active.stops.length:'DOWNTOWN OLATHE';$('objective').textContent=active?active.verbs[leg]:target?'Custom waypoint':'Free drive';let d=gpsDistance>1609?(gpsDistance/1609).toFixed(1)+' mi':Math.round(gpsDistance*3.28/10)*10+' ft';$('subobjective').textContent=target?target.name+' · '+d+(active?.taxi?' · $'+active.reward+' fare':active?.timed?' · '+formatTime(tripTime-elapsed):active?.fragile?' · $'+Math.max(75,active.reward-40*damage):''):'Open the map or choose a dispatch job.';if(target&&Math.hypot(target.stop.x-pos.x,target.stop.z-pos.z)<13&&active&&!active.timed)$('subobjective').textContent='Stop inside the amber marker.';paintMap($('mini'),pos.x,pos.z,.96)}
function resize(){const w=innerWidth,h=innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();if(flat){$('view').width=w;$('view').height=h}else renderer.setSize(w,h,false)}
window.addEventListener('resize',resize);resize();
function key(e,down){const k=e.key.toLowerCase();if(k==='tab')return;if(k==='escape'&&down&&!e.repeat){if(modal)close();else pause();return}if(!playing)return;if(modal){if(down&&!e.repeat&&((k==='m'&&modal==='map')||(k==='j'&&modal==='jobs')))close();return}if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();
 if(k==='h'){audio.horn(down&&!foot);return}
 if(down){keys.add(k);if(e.repeat)return;if(k==='m')openMap();if(k==='j')jobs();if(k==='e')toggleFoot();if(k==='c')cycleCam();if(k==='r')recover();if(k==='t')skipTime();if(k==='y')nextWeather()}else keys.delete(k)}
window.addEventListener('keydown',e=>key(e,true));window.addEventListener('keyup',e=>key(e,false));window.addEventListener('blur',()=>{keys.clear();audio.horn(false);if(playing&&!modal)pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();if(playing&&!modal)pause()}});document.querySelectorAll('[data-key]').forEach(el=>{el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);keys.add(el.dataset.key)};el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>keys.delete(el.dataset.key)});

/* ---------- loop ---------- */
const audioState={};
function soundStep(dt){let near=0;for(const n of moving){const d=Math.hypot(n.b.x-pos.x,n.b.z-pos.z);if(d<45)near=Math.max(near,(1-d/45)*Math.min(1,n.speed/6))}let jet=0;for(const j of world.jets){const d=Math.hypot(j.x-pos.x,j.z-pos.z);if(d<40)jet=Math.max(jet,1-d/40)}
 Object.assign(audioState,{playing:playing&&!modal,modal:!!modal,inCar:!foot,speed,throttle:throttleIn,rev:0,skid:foot?0:skid,wet:atmos.wet,rain:atmos.p.rain,wind:atmos.p.wind,night:atmos.night,cold:atmos.p.snow>.3,jet,traffic:near,walking:foot&&Math.abs(footSpeed)>.1,running:keys.has('shift'),heavy:car.kind!=='coupe',dead:car.dmg>=100,siren:heat>=1&&cops.length?clamp(1.15-copNear/140,.12,1):0});audio.update(dt,audioState)}
let last=performance.now();
function step(dt){if(!modal){simTime+=dt;traffic(dt);if(playing){for(let todo=dt;todo>.000001&&!modal;todo-=1/120)physics(Math.min(todo,1/120));if((tickHUD+=dt)>.09){hud();tickHUD=0}tipTime+=dt;if(tipTime>14&&tipTime<14.1&&active&&leg===0){tipTime=15;toast('Use M to see the whole route.')}}
  if(playing){redLightWatch();skidStep()}if(fare.visible)walkAnim(fare,simTime*5,active?.taxi&&leg===0?.25:0);effects(dt);cameraUpdate(dt);world.update(dt,simTime,atmos.p.wind);atmos.update(dt,camera,pos.x,pos.z,simTime);lightsStep();pin.rotation.y=simTime*1.4;pin.position.y=4.3+Math.sin(simTime*2)*.3}
 soundStep(dt)}
function draw(now){const dt=Math.max(0,Math.min((now-last)/1000,.055));last=now;step(dt);if(flat)paintMap($('view'),pos.x,pos.z,playing?3.6:2.3,false,true);else renderer.render(scene,camera);requestAnimationFrame(draw)}
window.__game={world,atmos,audio,cars,moving,people,keys,get pos(){return pos},get car(){return car},get speed(){return speed},step,begin,titleScreen,cops,startTaxi,offence,get heat(){return heat},get active(){return active},get leg(){return leg},renderer,routes,network,toggleFoot,startJob,get foot(){return foot},tp(x,z,a){placeCar(car,{x,z,a});pos.x=x;pos.z=z;pos.a=a;lastGood={x,z,a};cameraSnap=true},render:()=>renderer.render(scene,camera),set cam(v){camMode=v;cameraSnap=true}};
$('start').textContent='Take a job';$('start').disabled=$('free').disabled=false;cameraUpdate(0);atmos.update(0,camera,pos.x,pos.z,0);requestAnimationFrame(draw);
})().catch(e=>{console.error(e);document.getElementById('start').textContent='Reload district';document.getElementById('start').disabled=false;document.getElementById('start').onclick=()=>location.reload();document.querySelector('.intro p').textContent='The district could not load. Reload to try again.'});
