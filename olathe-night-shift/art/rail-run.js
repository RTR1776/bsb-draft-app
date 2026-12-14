// Northgate expedition. Each vehicle is baked into a static vertex-colour
// buffer. Wheels and freight cars move independently along the two splines.
const north=data.north;
const trailAssets=(()=>{
 const PI=Math.PI,cube=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(.5,.5,1,24),
  round=new T.SphereGeometry(.5,16,10),tyre=new T.TorusGeometry(.319,.108,12,32),
  lit=new T.MeshPhongMaterial({vertexColors:true,shininess:19,specular:0x303133}),
  lens=new T.MeshBasicMaterial({vertexColors:true}),node=new T.Object3D(),p=new T.Vector3(),m=new T.Matrix3();
 const black=0x141a20,rubber=0x1b1c20,chrome=0xbcc4c6,alloy=0x646b6e,windowBlue=0x233741,orange=0xfa9e26,red=0xe23724;
 function kit(){
  const v=[],n=[],c=[],indices=[];
  function piece(geo,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
   node.scale.set(w,h,d);node.position.set(x,y,z);node.rotation.set(rx,ry,rz,'YXZ');node.updateMatrix();
   m.getNormalMatrix(node.matrix);
   const color3=new T.Color(color),off=v.length/3,{position,normal}=geo.attributes;
   for(let i=0;i<position.count;i++){
    p.fromBufferAttribute(position,i).applyMatrix4(node.matrix);v.push(p.x,p.y,p.z);
    p.fromBufferAttribute(normal,i).applyMatrix3(m).normalize();n.push(p.x,p.y,p.z);
    c.push(color3.r,color3.g,color3.b)
   }
   for(let i=0;i<geo.index.count;i++)indices.push(off+geo.index.array[i])
  }
  function mesh(mat=lit){
   const g=new T.BufferGeometry();
   for(const [attr,arr] of [['position',v],['normal',n],['color',c]])g.setAttribute(attr,new T.Float32BufferAttribute(arr,3));
   g.setIndex(indices);g.computeBoundingSphere();
   const obj=new T.Mesh(g,mat);obj.receiveShadow=obj.castShadow=mat===lit;return obj
  }
  return {piece,mesh,b:(...a)=>piece(cube,...a),o:(...a)=>piece(cyl,...a)}
 }
 function lettering(obj,text,color,bg,x,y,z,w,h,a,size=80){
  const cv=document.createElement('canvas');cv.width=512;cv.height=112;
  const g=cv.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,112);g.font='italic 900 '+size+'px Arial, sans-serif';
  g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(text,256,57,492);
  const t=new T.CanvasTexture(cv);t.anisotropy=4;
  const decal=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshLambertMaterial({map:t}));
  decal.position.set(x,y,z);decal.rotation.y=a;obj.add(decal)
 }
 const rig=new T.Group(),body=kit(),glass=kit(),wheels=[];
 const wheel=kit();
 wheel.piece(tyre,0,0,0,1,1,1,rubber,0,PI/2);
 wheel.o(0,0,0,.804,.276,.804,rubber,0,0,PI/2);
 wheel.o(0,0,0,.511,.285,.511,chrome,0,0,PI/2);
 wheel.o(0,0,0,.464,.292,.464,black,0,0,PI/2);
 wheel.o(0,0,0,.189,.344,.189,alloy,0,0,PI/2);
 for(let i=0;i<36;i++){
  const a=i*PI/18;
  wheel.b(0,.416*Math.cos(a),.416*Math.sin(a),.306,.052,.053,0x25272b,a,i%2?.26:-.26);
  if(i%6===0)wheel.b(0,.156*Math.cos(a),.156*Math.sin(a),.311,.125,.056,0x959899,a)
 }
 const wheelPart=wheel.mesh();
 for(const side of [-1,1])for(const axle of [-1,1]){
  const w=wheelPart.clone();w.rotation.order='YXZ';w.position.set(side*.908,.423,axle*1.385);
  wheels.push(w);rig.add(w);
  // Hexagonal, chamfered wheel arches over a live tire.
  for(let i=-3;i<=3;i++){
   const a=i*.434;
   body.b(side*.898,.426+.53*Math.cos(a),axle*1.385+.53*Math.sin(a),.391,.095,.25,0x262b2d,a);
   body.b(side*.901,.43+.571*Math.cos(a),axle*1.385+.571*Math.sin(a),.347,.034,.24,orange,a)
  }
 }
 const spare=wheelPart.clone();spare.position.set(.03,1.125,-2.282);spare.rotation.y=PI/2;rig.add(spare);
 const {b,o}=body;
 b(0,.471,0,1.4,.261,4.07,black);b(0,.7,.02,1.65,.41,4.071,orange);
 b(0,.996,-.5,1.79,.36,3.08,orange);
 b(0,1.454,-.593,1.763,.621,2.98,black);
 b(0,1.81,-.63,1.875,.131,2.98,0x232629);
 b(0,1.494,.895,1.63,.581,.063,windowBlue,-.183);
 b(0,1.47,-2.103,1.66,.486,.037,0x304754);
 b(0,1.54,-2.128,1.56,.036,.017,0x49565e);b(0,1.47,-2.157,.617,.027,.038,black,0,0,-.15);
 b(0,1.174,1.488,1.5,.143,1.244,orange,.03);
 b(0,1.244,1.573,.713,.035,.936,0x31373a,.03);
 b(0,.943,2.065,1.717,.463,.138,orange);
 for(let i=-3;i<=3;i++)b(i*.122,.951,2.14,.073,.329,.032,black);
 for(const k of [-1,1]){
  b(k*.867,1.484,.893,.082,.735,.166,orange,-.183);
  for(const [z,d] of [[.381,.89],[-.587,.855],[-1.549,.791]]){
   b(k*.886,1.475,z,.032,.489,d,windowBlue);
   b(k*.906,1.698,z,.018,.042,d,0x49616a);
   if(z>-1){
    b(k*.903,.883,z,.034,.591,d,0x38312a);
    b(k*.922,.879,z,.026,.562,d-.037,orange);
    b(k*.938,1.078,z-.287,.041,.052,.219,black);
    for(const y of [.72,1.019])b(k*.946,y,z+d*.47,.052,.067,.094,0xabaeb1)
   }
  }
  b(k*.948,.502,-.038,.228,.108,1.752,black);
  b(k*.849,1.77,-.592,.092,.092,2.92,black);
  b(k*.703,1.969,-.612,.069,.064,2.799,black);
  for(const zz of [-1.84,-.68,.65])b(k*.701,1.921,zz,.08,.11,.114,alloy);
  b(k*1.023,1.35,.791,.291,.182,.137,black);
  b(k*1.042,1.36,.716,.215,.135,.015,chrome);
  b(k*.744,.978,-2.061,.245,.327,.097,black);
  glass.b(k*.744,.991,-2.117,.173,.233,.037,red);
  glass.b(k*.744,.954,-2.141,.152,.041,.017,0xffc7a1);
  o(k*.635,.968,2.132,.331,.089,.331,black,PI/2);
  glass.o(k*.635,.968,2.193,.247,.053,.247,0xfff0c4,PI/2);
  for(const z of [-2.129,2.201]){
   b(0,.566,z,1.96,.225,.243,0x2a3032);b(k*.578,.494,z*1.043,.082,.106,.137,red)
  }
 }
 for(const z of [-1.676,-.969,-.259,.476])b(0,1.97,z,1.59,.061,.06,alloy);
 glass.b(0,1.671,-2.164,.4,.047,.031,red);
 const shell=body.mesh();shell.add(glass.mesh(lens));rig.add(shell);
 lettering(shell,'KS  119','#193951','#fff2d0',-.518,.585,-2.258,.446,.159,PI);
 for(const k of [-1,1])lettering(shell,'TRAIL   /   4×4','#242e2c','#fa9e26',k*.837,1.081,1.504,.68,.147,k*PI/2);
 rig.userData={kind:'trail',color:'#fa9e26',shell,wheels};shadowFor(rig,3.86,6.16);rig.visible=false;scene.add(rig);cars.push(rig);
 function freight(kind,color){
  const obj=new T.Group(),K=kit(),{b,o}=K,lights=kit(),loco=kind==='diesel',l=loco?20.7:18.8;
  b(0,1.16,0,3.04,.379,l,0x373d40);b(0,.787,0,.35,.35,l+.76,black);
  for(const side of [-1,1]){
   b(0,.79,side*l*.349,2.41,.46,4.43,black);
   for(const q of loco?[-1.55,0,1.55]:[-1.39,1.39]){
    const z=side*l*.349+q;
    for(const k of [-1,1]){
     o(k*.734,.475,z,.945,.205,.945,alloy,0,0,PI/2);
     o(k*.889,.475,z,.754,.18,.754,black,0,0,PI/2);
     b(k*1.095,.634,z,.266,.538,.63,0x444443);
     o(k*1.235,.526,z,.308,.158,.308,0x67655e,0,0,PI/2)
    }
   }
   b(side*1.113,.79,0,.236,.207,l*.862,0x322f2e);
   for(let i=0;i<6;i++)b(side*1.534,1.205,-l*.42+i*l*.168,.035,.079,.628,0xffdb79)
  }
  if(loco){
   const sunny=0xf9b92f,fire=0xeb681e,deck=0x252c30;
   b(0,.735,.12,2.85,.95,8.21,deck);
   b(0,1.45,0,3.22,.23,l,sunny);
   b(0,2.864,-2.293,2.29,2.66,15.42,fire);
   b(0,4.111,-2.28,2.42,.52,15.5,deck);
   b(0,4.251,-7.323,3.091,.603,5.436,deck);
   b(0,3.017,6.053,3.092,2.923,3.313,fire);
   b(0,4.511,6.045,3.28,.224,3.646,deck);
   b(0,3.68,7.704,2.858,1.253,.129,deck,-.109);
   b(0,2.351,8.836,2.964,1.68,2.26,fire);
   b(0,3.191,8.831,2.87,.128,2.276,deck);
   b(0,.867,10.213,3.156,1.199,.344,deck,-.17);
   b(0,1.71,10.111,3.106,.214,.158,sunny);
   for(const k of [-1,1]){
    b(k*.681,3.694,7.794,1.214,.788,.077,0x375362,-.125);
    b(k*.681,3.863,7.827,1.18,.273,.041,0x526573,-.125);
    b(k*1.556,3.722,6.616,.049,.803,1.807,windowBlue);
    b(k*1.574,3.722,6.535,.06,.842,.056,deck);
    b(k*1.17,1.95,-2.254,.056,.186,15.278,sunny);
    b(k*1.175,2.125,-2.254,.055,.071,15.278,black);
    b(k*1.553,1.939,6.03,.04,.18,3.3,sunny);
    b(k*1.502,1.94,8.89,.06,.18,2.24,sunny);
    b(k*1.535,2.53,-2.817,.043,.051,14.64,chrome);
    for(let i=0;i<15;i++){
     b(k*1.536,2.054,-9.964+i*1.02,.039,1.02,.039,chrome);
     b(k*1.167,2.988,-9.678+i*.97,.034,1.327,.031,0xbf4912)
    }
    for(let i=0;i<11;i++){
     b(k*1.556,4.302,-9.74+i*.482,.042,.42,.098,0x495154);
     b(k*1.168,3.662,.123+i*.33,.049,.424,.19,deck)
    }
    for(const x of [.847,1.414])b(x*k,1.955,10.253,.042,1.731,.042,0xf4e9d5);
    b(1.13*k,2.778,10.253,.64,.056,.056,0xf4e9d5);
    lights.o(k*.924,1.728,10.235,.209,.124,.209,0xffe2a4,PI/2);
    lights.o(k*.13,3.691,7.964,.185,.124,.185,0xfff5d6,PI/2);
    lettering(obj,'1190','#f1eee6','#27292c',k*.979,4.27,7.761,.84,.296,0);
    lettering(obj,'1190','#231e1c','#eb681e',k*1.562,2.773,6.144,2.57,.82,k*PI/2);
    lettering(obj,'P R A I R I E   R A I L','#191d1f','#eb681e',k*1.196,2.926,-3.464,10.62,1.371,k*PI/2);
   }
   lettering(obj,'PRAIRIE RAIL','#191d1f','#eb681e',0,2.633,9.992,2.65,.603,0);
   for(const z of [-7.957,-5.866,-2.112])o(0,4.6,z,1.86,.179,1.86,alloy);
   obj.add(lights.mesh(lens))
  }else if(kind==='tank'){
   o(0,2.697,0,2.955,14.75,2.955,color,PI/2);
   for(const k of [-1,1]){
    K.piece(round,0,2.697,k*7.363,2.955,2.955,2.03,color);
    b(k*1.475,2.403,0,.076,.066,13.72,chrome);
    for(let j=0;j<10;j++)b(k*1.539,1.419+j*.31,0,.077,.042,.643,chrome);
    for(const u of [-.348,.348])b(k*1.54,2.813,u,.063,3.141,.044,chrome)
   }
   o(0,4.29,0,1.02,.46,1.02,alloy);b(0,4.25,0,3.04,.107,2.91,black);
   for(const z of [-6.2,-5.98,5.98,6.2])o(0,2.7,z,2.968,.114,2.968,0xe99c37,PI/2)
  }else{
   for(const k of [-1,1]){
    b(0,2.723,4.58*k,2.632,2.711,9.059,color);
    for(let j=0;j<58;j++)b(k*1.329,2.734,-9+j*.316,.087,2.514,.126,color);
    for(let j=0;j<4;j++)b((j-1.5)*.594,2.737,k*9.124,.056,2.52,.068,alloy);
    for(const y of [1.467,4.021])b(k*1.349,y,0,.078,.092,18.32,color);
    b(k*1.368,3.742,7.441,.067,.366,1.524,0xe2decc)
   }
  }
  obj.add(K.mesh());return obj
 }
 const models=[freight('diesel'),freight('tank',0x262a2d),freight('tank',0xa9ac9f),
  ...[0xa04930,0x265c75,0x47614f,0xd2ad6f,0x862f20].map(color=>freight('container',color))];
 const consist=[0,0,3,4,6,1,1,2,1,7,6,5,7,4,2,1,1,3,5,4,3,6,4,1,2,1,6,3,7,5,4,3].map((key,i)=>{
  const obj=models[key].clone();scene.add(obj);
  return {obj,offset:i===0?0:i===1?21.47:41.96+(i-2)*19.58}
 });
 return {rig,consist}
})();
// Arc length, rather than distance in Z, keeps the trucks of each car on
// the track and holds a constant coupler spacing through the bends.
function distancePath(coords){
 const cumulative=[0],points=[coords[0]];
 for(const a of coords.slice(1)){
  const p=points.at(-1),d=Math.hypot(a[0]-p[0],a[1]-p[1]);
  if(d<.02)continue;
  cumulative.push(cumulative.at(-1)+d);points.push(a)
 }
 const len=cumulative.at(-1);
 function at(s){
  let l=0,h=cumulative.length-1;
  while(h-l>1){const m=(l+h)>>1;if(cumulative[m]<s)l=m;else h=m}
  const t=(s-cumulative[l])/(cumulative[h]-cumulative[l]);
  return {x:lerp(points[l][0],points[h][0],t),z:lerp(points[l][1],points[h][1],t)}
 }
 function pose(s,half=1.55){
  const p=at(s),a=at(s-half),b=at(s+half);
  return {...p,a:Math.atan2(b.x-a.x,b.z-a.z)}
 }
 function near(x,z){
  let closest=Infinity,result=0;
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],dx=points[i][0]-a,dz=points[i][1]-b,d=cumulative[i]-cumulative[i-1];
   const t=clamp(((x-a)*dx+(z-b)*dz)/(d*d),0,1),q=Math.hypot(x-a-dx*t,z-b-dz*t);
   if(q<closest){closest=q;result=cumulative[i-1]+t*d}
  }
  return result
 }
 return {len,at,pose,near,points}
}
const freightPath=distancePath(north.track[1].slice().reverse());
const bridgeStation=freightPath.near(909,-3458),haroldStation=freightPath.near(-35,-1859);
function scenicRoad(viaNelson=false){
 const m=north.by;
 const approach=viaNelson?
  [...m.fork21,...m.nelson.slice(9,18),...m.fork40,...m.nelsonW.slice(1,-1).reverse(),...m.up.slice(34)]:
  [[-8.4,-421],[-8.6,-711],[-9.1,-878.5],...m.up];
 let path=[...approach,...m.circle.slice(14,32),...m.west,...m.iowaEnd.slice(3,-1).reverse(),...m.iowa.slice(0,34).reverse()];
 return smoothRoute(path)
}
function smoothRoute(path){
 for(let n=0;n<3;n++){
  const result=[path[0]];
  for(let i=1;i<path.length-1;i++){
   const [x,z]=path[i];
   for(const [u,v] of [path[i-1],path[i+1]]){
    const f=Math.min(.24,(n?2:5)/(Math.hypot(u-x,v-z)||1));
    result.push([lerp(x,u,f),lerp(z,v,f)])
   }
  }
  path=[...result,path.at(-1)]
 }
 return distancePath(path)
}
// Follow the eastbound deck, traverse the south half of Northgate, then
// peel into the curb lane and trace the actual Hy-Vee entrance drive.
const marketRoad=(()=>{
 const m=north.by;
 // Offset the sampled road centre along its local right-hand normal.
 // A constant Z shift would cut across the lane on the roundabout.
 const center=[[778,-3469.26],...m.east.slice(-4),...m.circle.slice(4,17),...m.eastOut];
 const lane=center.map(([x,z],i)=>{
  const [ax,az]=center[Math.max(0,i-1)],[bx,bz]=center[Math.min(center.length-1,i+1)];
  const dx=bx-ax,dz=bz-az,k=2.21/Math.hypot(dx,dz);
  return x>=1306?[x,z+2.21]:[x-k*dz,z+k*dx]
 });
 return smoothRoute([...lane,
   ...m.marketE.slice(1,4).map(([x,z])=>[x,z+2.21]),[2106,-3464.2],[2143,-3464.4],
   ...m.inlet.slice(1),...m.store.slice(1,14),[2194.4,-3331.94]])
})();
const marketRing=marketRoad.near(1094,-3401),marketTurn=marketRoad.near(2221,-3449);
const mallTraffic=distancePath([...north.by.marketW,...north.by.eastIn.slice(1,-6)].map(([x,z])=>[x,z-2.12]));
const loopRoad=scenicRoad(),twinRoad=scenicRoad(true);
// Use the same stationing on the shared mainline after the two approaches join.
const nelsonStart=loopRoad.len-twinRoad.len;
const islandStation=loopRoad.near(1100,-3402),overpassStation=loopRoad.near(910,-3464),
 returnStation=loopRoad.near(-414,-3466),trainSpeed=13.7;
let northRide=null,trainS=bridgeStation-235,trainGain=null,clackGain=null;
// The opposing stream runs east over the other span and exits to Northgate.
// Reuse the existing damage-capable vehicles and keep the roundabout clear
// for the guide. Do not spawn an approaching car in a driver's sightline.
const eastboundPath=distancePath([...north.by.east,...north.by.down]);
const eastboundFlow=['#aa4142','#e7e4d7','#285773','#384149','#d7d7be','#d99e57','#374c58','#a53b2e'].map((color,i)=>{
 const obj=addCar(0,0,0,color);
 obj.userData.npc=true;obj.visible=false;
 return {obj,west:i>4,pass:(i-5)*246+68,s:[848,795,451,328,1267,1544,2071,2378][i],v:14+i%3}
});
function eastboundTraffic(dt){
 for(const e of eastboundFlow){
  if(pushed.has(e.obj))continue;
  if(!playing||northRide?.fox&&northRide.auto&&e.west||pos.z> -920||onTrack||chase){e.obj.visible=false;continue}
  const shopping=e.west&&pos.x>1380&&pos.z< -3120;
  const p=shopping?mallTraffic.pose(e.pass):eastboundPath.pose(e.s),sn=Math.sin(p.a),cs=Math.cos(p.a);
  const dx=pos.x-p.x,dz=pos.z-p.z,f=dx*sn+dz*cs,dist=Math.hypot(dx,dz);
  const waiting=f>0&&f<10&&Math.abs(dx*cs-dz*sn)<2.62;
  e.obj.visible=dist<500&&e.s>3;
  if(e.obj.visible){
   const H=north.grade;
   e.obj.position.set(p.x+.04*cs,.065+H(p.x,p.z),p.z-.04*sn);
   e.obj.rotation.set(-Math.atan2(H(p.x+sn,p.z+cs)-H(p.x-sn,p.z-cs),2),p.a,0,'YXZ');
   e.obj.userData.passingSpeed=waiting?0:e.v;
   if(e.obj.userData.wheels&&!waiting)for(const wheel of e.obj.userData.wheels)wheel.rotation.x+=e.v*dt/.344
  }
  if(shopping){
   if(!waiting)e.pass=(e.pass+dt*e.v)%mallTraffic.len;
   continue
  }
  if(!waiting)e.s+=dt*(Math.abs(e.s-1084)<55?8:e.v);
  if(e.s>eastboundPath.len)e.s=0
 }
}
function moveTrain(dt){
 eastboundTraffic(dt);
 north.waterTime.value+=dt;
 const occupied=Math.abs(pos.z+1859.6)<8.2&&Math.abs(pos.x-north.trackX(pos.z))<5.1;
 if(!occupied||trainS>haroldStation||trainS<haroldStation-28)trainS+=dt*trainSpeed;
 if(trainS>freightPath.len+650)trainS=-15;
 for(const {obj,offset} of trailAssets.consist){
  const s=trainS-offset;
  obj.visible=s>=0&&s<freightPath.len;
  if(!obj.visible)continue;
  const p=freightPath.pose(s,6.94);obj.position.set(p.x,.152,p.z);obj.rotation.y=p.a
 }
}
moveTrain(0);
function railCrossing(x,z){
 return Math.abs(z+1859.6)<8.2&&Math.abs(x-north.trackX(z))<5.1&&!(Math.abs(pos.z+1859.6)<8.2&&Math.abs(pos.x-north.trackX(pos.z))<5.1)&&
  trainS>haroldStation-54&&trainS<haroldStation+640
}
function railAudio(){
 if(!audioCtx||!noiseBuffer)return;
 let d=Infinity;
 if(sound&&playing&&!modal)for(const {obj} of trailAssets.consist)if(obj.visible)d=Math.min(d,obj.position.distanceTo(camera.position));
 if(d>=250&&!trainGain)return;
 trainGain??=noiseTrack('lowpass',158,true);clackGain??=noiseTrack('bandpass',984,true);
 const vol=Math.max(0,1-d/250)/(1+d*.017),t=audioCtx.currentTime;
 trainGain.setTargetAtTime(vol*.42,t,.11);
 clackGain.setTargetAtTime(vol*(.036+.148*Math.pow(.5+.5*Math.sin(trainS*1.94),9)),t,.032)
}
function stopNorth(hide=false){
 northRide=null;$('railbar').hidden=true;
 if(hide||car!==trailAssets.rig)trailAssets.rig.visible=false;
 for(const e of eastboundFlow)e.obj.visible=false
}
function startNorth(mode='119th'){
 endCircuit();endPursuit();restoreCity();leaveTour();active=null;target=null;route=[];beacon.visible=false;
 car=trailAssets.rig;car.visible=true;avatar.visible=foot=false;viewTurn=viewTilt=camMode=0;
 walkingTo=[];minutes=1059;weather='Clear';speed=slip=spinRate=turn=sideSpeed=0;
 if(mode==='sunnybrook'||foxStops.some(([id])=>id===mode))return startFox(mode);
 const market=['ridgeview','shops','hyvee'].includes(mode);
 if(market)minutes=mode==='ridgeview'?1101:mode==='shops'?1113:1124;
 const road=market?marketRoad:mode==='nelson'?twinRoad:loopRoad,first=mode==='nelson'?nelsonStart:0;
 const s=market?(mode==='hyvee'?road.len:mode==='shops'?road.near(1726,-3465):0):mode==='north'?0:mode==='nelson'?first:mode==='roundabout'?islandStation-47:overpassStation-55;
 Object.assign(pos,road.pose(s-first));lastSafe={...pos};begin();
 northRide={s,road,first,market,auto:true,view:market?0:mode==='train'?2:mode==='north'?0:1,mode,elapsed:0,aligned:mode==='119th'||mode==='train'};
 trainS=mode==='north'?freightPath.near(370,-2460):mode==='nelson'?bridgeStation-620:mode==='roundabout'?bridgeStation-310:bridgeStation+23;
 if(market){
  trainS=bridgeStation-123;
  eastboundFlow[0].s=627;eastboundFlow[1].s=536;
  if(mode==='hyvee')arriveMarket()
 }else{eastboundFlow[0].s=858;eastboundFlow[1].s=799}
 moveTrain(0);lastStreet=world.nearest(pos.x,pos.z).seg.name;cameraSnap=true;hud()
}
function arriveMarket(){
 stopNorth();speed=turn=slip=sideSpeed=0;syncCar();curbView='hyvee';
 camMode=0;cameraSnap=true;tickHUD=99
}
function takeWheel(){
 if(!northRide)return;
 northRide.auto=false;northRide.view=0;camMode=0;cameraSnap=true;tickHUD=99
}
function northMotion(dt,steer,throttle,brake){
 const r=northRide;
 if(!r)return false;
 if(car!==trailAssets.rig||active||chase){stopNorth();return false}
 if(foot||steer||throttle||brake||keys.has(' ')||target){
  if(r.auto||r.view)takeWheel();
  return false
 }
 if(!r.auto)return false;
 const s=r.s,d=overpassStation-s;
 if(!r.market&&!r.aligned&&s>islandStation-85){
  // Time a meeting at the bridge while the locomotive is still out of view.
  if(r.view!==2)trainS=bridgeStation-341;
  r.aligned=true
 }
 const circleSpeed=clamp((Math.abs(s-islandStation-37)-41)/67,0,1);
 const turnSpeed=clamp(Math.abs(s-returnStation)/46,0,1);
 const end=r.road.len+r.first;
 const targetSpeed=r.fox?foxSpeed(r,s):r.market?Math.min(
    19.8,8.3+Math.max(0,Math.abs(s-marketRing)-42)*.155,
    5.18+Math.max(0,marketTurn-74-s)*.161,
    3.58+Math.abs(s-marketTurn-128)*.079,Math.max(1,(end-s)*.7)
  ):Math.min(r.first&&s<islandStation-88?9.68:24,8.72+circleSpeed*14.9,4.4+turnSpeed*19.2,
  Math.abs(d)<78&&r.mode!=='north'?8.63:23.4,Math.max(2,(loopRoad.len-s)*.58));
 speed=lerp(speed,targetSpeed,1-Math.exp(-dt*2.17));
 r.s=Math.min(end,s+dt*speed);r.elapsed+=dt;
 const p=r.road.pose(r.s-r.first),steering=Math.atan2(Math.sin(p.a-pos.a),Math.cos(p.a-pos.a));
 Object.assign(pos,p);lastSafe={...pos};syncCar();
 for(const wheel of car.userData.wheels){
  wheel.rotation.x+=speed*dt/.434;
  if(wheel.position.z>0)wheel.rotation.y=clamp(2.7*steering/(dt*speed||1),-.51,.51)
 }
 if(r.s>=end&&r.fox){
  stopNorth();speed=turn=slip=sideSpeed=0;syncCar();curbView=r.school?'onw':'fox';
  camMode=0;cameraSnap=true;tickHUD=99;hud();ping([523,659,784]);return true
 }
 if(r.s>=end&&r.market){arriveMarket();hud();ping([523,659,784]);return true}
 if(r.s>=end){
  speed=0;takeWheel();toast('Back on Iowa Street · Free drive',3500)
 }
 return true
}
function northCamera(){
 const H=north.grade(pos.x,pos.z);desired.y+=H;desiredLook.y+=H;
 const r=northRide;
 if(!r||foot||modal==='inspect'||flat)return;
 if(r.fox&&r.auto&&!r.view&&!noMotion&&!camMode)return foxCamera(r,H);
 if(!r.view){
  if(r.market&&r.auto&&!noMotion){
   const a=r.road.at(r.s-8),b=r.road.at(Math.min(r.road.len,r.s+11));
   // The follow camera looks past the hood towards each frontage on
   // guided runs. Touching any driving control restores normal chase.
   const pass=(x,w,t=pos.x)=>.5+.5*Math.cos(Math.min(1,Math.abs(t-x)/w)*Math.PI);
   const glance=pos.z< -3455?.58*pass(1871,142)-.62*pass(2114,103):
     .526*pass(-3369,33,pos.z)-.463*pass(2220,24)*pass(-3332,9,pos.z);
   const dx=pos.x-a.x,dz=pos.z-a.z,s=Math.sin(glance),c=Math.cos(glance);
   desired.set(pos.x-dx*c+dz*s,H+3.18,pos.z-dz*c-dx*s);
   desiredLook.set(pos.x+(b.x-pos.x)*.58-dz*s,H+1.56,pos.z+(b.z-pos.z)*.58+dx*s)
  }
  return
 }
 if(!r.auto&&r.view===1){
  desired.set(pos.x-Math.sin(pos.a)*20,H+23,pos.z-Math.cos(pos.a)*20);
  desiredLook.set(pos.x,H,pos.z);return
 }
 const lead=trailAssets.consist[0].obj,p=lead.position,s=Math.sin(lead.rotation.y),c=Math.cos(lead.rotation.y);
 const portrait=camera.aspect<.87;
 if((r.market||r.fox)&&r.view===1){
  const a=r.road.at(Math.min(r.s+22,r.road.len)),size=portrait?1.27:1;
  desired.set(pos.x-26*size,H+29*size,pos.z-29*size);
  desiredLook.set(lerp(pos.x,a.x,.37),H+2,lerp(pos.z,a.z,.37));return
 }
 if(r.view===2){
  if(!lead.visible){r.view=0;cameraSnap=true;return}
  const forward=portrait?29:21.8,off=portrait?10:13.5;
  desired.set(p.x+s*forward+c*off,portrait?8.46:5.68,p.z+c*forward-s*off);
  desiredLook.set(p.x+s*5,2.39,p.z+c*5);
  if(p.z> -3340){desired.y=13.5;desired.x=p.x+s*forward+c*6;desired.z=p.z+c*forward-s*6}
  if(p.z< -3474&&desired.z> -3479){desired.x=p.x+5;desired.y=5.78;desired.z=p.z+17}
 }else if(r.first&&r.s<islandStation-107){
  const f=clamp((r.s-r.first-121)/74,0,1),size=portrait?1.39:1;
  desired.set(1167+size*(71-12*f),size*82,-3269+size*75);
  desiredLook.set(lerp(1167,pos.x,.44+.5*f),6,lerp(-3269,pos.z,.42+.44*f))
 }else if(r.s>islandStation-108&&r.s<islandStation+126){
  const a=(r.s-islandStation)*.006;
  desired.set(1094+Math.sin(a+.9)*(portrait?112:69),portrait?127:71,-3425+Math.cos(a+.9)*94);
  desiredLook.set(lerp(1094,pos.x,portrait?.39:.23),9.11,lerp(-3425,pos.z,portrait?.39:.23))
 }else if(Math.abs(r.s-overpassStation)<100){
  const t=clamp((r.s-overpassStation+55)/113,0,1);
  if(portrait){
   desired.set(861-58*t,57-6*t,-3352);
   desiredLook.set(939-58*t,5,-3443)
  }else{
   desired.set(961-108*t,32+7*t,-3382+8*Math.sin(Math.PI*t));
   desiredLook.set(lerp(914,pos.x,.34),6.17,-3441+4*t)
  }
 }else{
  const u=Math.sin(pos.a),v=Math.cos(pos.a);
  desired.set(pos.x-27*u+17*v,22+H,pos.z-27*v-17*u);desiredLook.set(pos.x+u*13,H+1,pos.z+v*13)
 }
}
function northHUD(){
 if(!active&&!target&&!foot&&pos.z< -900)$('dispatchlabel').textContent='NORTH OLATHE';
 const r=northRide,can=!!r&&!foot&&!active&&playing&&car===trailAssets.rig&&!modal;
 $('railbar').hidden=!can;
 if(!can)return foxArrival();
 $('takeWheel').textContent=r.auto?'Take wheel':'Resume tour';
 $('railCam').textContent=r.market||r.fox?(r.view?'Chase cam':'Aerial'):r.view===2?'Chase cam':r.view===1?'Train cam':'Aerial';
 if(!r.auto&&!target){
  $('objective').textContent='Trail 4×4';
  $('subobjective').textContent='Stop to get out or choose a route.'
 }
 if(r.fox&&r.auto)return foxHUD(r);
 if(r.market&&r.auto){
  $('dispatchlabel').textContent='119TH STREET  /  HY-VEE';
  $('objective').textContent=r.s<marketRing-52?'Mill Creek bridge':r.s<marketRing+78?'Northgate circle':
    pos.x<1700?'Sunset Drive':pos.x<1994?'Millcreek Center':r.s<marketTurn-78?'Ridgeview Road':'Hy-Vee Center';
  $('subobjective').textContent=distanceLabel(Math.max(0,r.road.len-r.s))+' to store · Steer to take over';
  return
 }
 if(r.auto){
  $('dispatchlabel').textContent='119TH STREET  /  GUIDED DRIVE';
  $('objective').textContent=r.view===2?'Prairie Rail • 1190':r.first&&r.s<islandStation-108?'Nelson Road':r.s<islandStation-94?'Northgate Street':r.s<islandStation+97?'119th & Northgate':r.s<overpassStation+107?'Mill Creek overpass':r.s<returnStation?'West 119th Street':'Iowa Street';
  $('subobjective').textContent=distanceLabel(loopRoad.len-r.s)+' left · Steer to take over'
 }
}
function paintNorth(c,px,py,scale,full){
 function stroke(points,color,width){
  c.beginPath();points.forEach(([x,z],i)=>i?c.lineTo(px(x),py(z)):c.moveTo(px(x),py(z)));c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 if(full||pos.z< -700||northRide){
  stroke(north.stream,'#639bac',Math.max(1.8,scale*6));
  for(const track of north.track)stroke(track,'#a19e89',Math.max(1.1,scale));
  if(northRide?.auto)stroke(northRide.road.points,'#fac067',full?3:Math.max(2.8,scale*.61));
  const train=trailAssets.consist.filter(m=>m.obj.visible).map(({obj})=>[obj.position.x,obj.position.z]);
  stroke(train,'#f47f32',Math.max(3,scale*2.8));
  if(full||pos.x< -800&&pos.z< -3200){
   c.fillStyle='#fff3c9';c.font=full?'bold 14px system-ui':'bold 11px system-ui';
   for(const [x,z,t] of [[-1062,-3705,'Foxfield'],...(full?[[-1350,-4880,'Sunnybrook']]:[[-1273,-4793,'Buddy’s'],[-1388,-4901,'Austin’s']]),[-986,-5250,'ONW']]){
    c.beginPath();c.arc(px(x),py(z),3,0,Math.PI*2);c.fill();c.fillText(t,px(x)+6,py(z)+4)
   }
  }
  if(full||pos.x>1660&&pos.z< -3000){
   c.fillStyle='#f25e51';c.beginPath();c.arc(px(2194),py(-3323),full?4:5,0,Math.PI*2);c.fill();
   c.fillStyle='#fff3c9';c.font=full?'bold 14px system-ui':'bold 11px system-ui';
   c.fillText('Hy-Vee',px(2194)+6,py(-3323)+4)
  }
  if(full){
   c.font='bold 14px system-ui';c.fillStyle='#ffd593';
   for(const [x,z,t] of [[858,-3512,'119th St  •  Mill Creek'],[1158,-3321,'Northgate'],[54,-1906,'Harold St']])c.fillText(t,px(x),py(z))
  }
 }
}
function chooseNorth(){
 $('railbar').hidden=true;
 panel('north','119th Street','<p>Ride along in the Trail 4×4. Steer, brake or accelerate to take over at any point.</p>'+
  [...foxStops,['ridgeview','119th to Hy-Vee','Cross the bridge and turn into the grocery lot'],['shops','Ridgeview shops','Start near Sonic and CVS'],['hyvee','Hy-Vee entrance','Start at the store or walk to the doors'],['119th','Mill Creek bridge','Cross above the freight train'],['roundabout','Northgate circle','The sculpture and the twin spans'],['nelson','Both roundabouts','Nelson Road through Northgate'],['train','Prairie Rail','Follow the locomotive'],['north','The full drive','Kansas Avenue to 119th, then back on Iowa']].map(([id,title,hint])=>'<button id="ride-'+id+'" class="job"><strong>'+title+'</strong><span>'+hint+'</span></button>').join(''));
 for(const mode of [...foxStops.map(r=>r[0]),'ridgeview','shops','hyvee','119th','roundabout','nelson','train','north'])$('ride-'+mode).onclick=()=>startNorth(mode)
}
$('northStart').disabled=false;$('northStart').onclick=chooseNorth;
$('rideAgain').onclick=chooseNorth;
$('takeWheel').onclick=()=>{
 if(!northRide)return;
 if(northRide.auto)takeWheel();
 else{
  const k=northRide.road.near(pos.x,pos.z),s=k+northRide.first,p=northRide.road.at(k);
  if(Math.hypot(p.x-pos.x,p.z-pos.z)>7||k>northRide.road.len-10)return chooseNorth();
  northRide.s=s;northRide.auto=true;cameraSnap=true;turn=sideSpeed=slip=spinRate=0
 }
 northHUD()
};
$('railCam').onclick=()=>{
 if(!northRide)return;
 northRide.view=(northRide.view+1)%(northRide.market||northRide.fox?2:3);camMode=0;cameraSnap=true;northHUD()
};
