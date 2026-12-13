console.log('city',world.lamps.length,network.nodes.length,world.polys.length,scene.children.length,THREE.REVISION);
console.log('spawn',pos,origin.seg.name,origin.seg.dx,hits(pos.x,pos.z,pos.a));
for(let i=0;i<routes.length;i++){
 let ref=origin;
 for(const t of routes[i].stops){console.log(i,t.name,network.path(ref,t.stop).length);ref=t.stop}
}
startCircuit();console.log('circuit',pos,route.length,maneuver());
for(let i=1;i<course.length;i++){
 const a=course[i-1],b=course[i],count=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z));
 let blocked=0;
 for(let j=0;j<count;j++){const x=lerp(a.x,b.x,j/count),z=lerp(a.z,b.z,j/count),angle=Math.atan2(b.x-a.x,b.z-a.z);if(hits(x,z,angle)){if(!blocked)console.log('blocked',x,z);blocked++}}
 console.log('segment',i,count,blocked);
}
function expect(test,msg){if(!test)throw Error(msg)}
function step(n){for(let i=0;i<n;++i){simTime+=1/90;physics(1/90)}}
const laps=[];
function runLap(){
 startCircuit();step(272);let i=1,last=0;
 for(let k=0;k<90*121&&active;k++){
  const q=course[i],dx=q.x-pos.x,dz=q.z-pos.z,dist=Math.hypot(dx,dz);
  if(dist<7&&i<5)i++;
  const next=course[i],a=Math.atan2(next.x-pos.x,next.z-pos.z),diff=Math.atan2(Math.sin(a-pos.a),Math.cos(a-pos.a));
  keys.clear();
  if(Math.abs(diff-turn*.12)>.016)keys.add(diff>turn*.12?'a':'d');
  const desired=dist<26||Math.abs(diff)>.17?6.75:14.5;
  if(speed<desired)keys.add('w');else if(speed>desired+.5)keys.add('s');
  step(1);
  if(k%30===0){hud();cameraUpdate(1/3);skyUpdate(1/3)}
  if(leg!==last){last=leg;console.log('gate',leg,Math.round(pos.x),Math.round(pos.z),elapsed.toFixed(2),active&&maneuver())}
  if(k%450===0&&speed<1&&k>450){console.log('stuck',pos,leg,world.nearPosts(pos.x,pos.z).filter(p=>Math.hypot(p.x-pos.x,p.z-pos.z)<5));break}
 }
 console.log('finish',modal,elapsed.toFixed(2),saved.cash,saved.circuit?.samples.length);
 expect(modal==='result'&&leg===6&&elapsed<120,'circuit did not finish');laps.push(elapsed);
}
runLap();
startCircuit();step(300);console.log('ghost',ghost.visible,ghost.position);step(60);expect(ghost.visible,'missing ghost');const best=saved.best[circuit.name];step(90*121);expect(modal==='result'&&saved.cash===500&&saved.best[circuit.name]===best,'timeout failed');
weather='Rain';skyUpdate(0);runLap();expect(saved.cash===1000&&saved.best[circuit.name]===Math.min(...laps),'bad best');
titleScreen();$('free').click();toggleFoot();expect(foot,'exit');toggleFoot();expect(!foot,'enter');
expect(places.length===17,'local listings');
expect(people.length>=3&&avatar.userData.limbs.every(x=>x.knee&&x.elbow),'pedestrian rig');
expect(world.lamps.some(l=>l.h===4.35)&&fleetGeo.drawRange.count>0,'street and traffic lamps');
expect(tourOrder.length===places.length&&new Set(tourOrder).size===places.length,'invalid tour order');
titleScreen();$('explore').click();
expect(places[visiting].name==='County Square Commons'&&!playerCar.visible,'first tour location');
for(let j=0;j<places.length;j++){
 expect(visiting===tourOrder[j],'tour traversal');
 if(j<8){
  let first,lastPoint;
  for(let degrees=-100;degrees<=100;degrees+=10){
   $('angle').value=degrees;$('angle').oninput();cameraUpdate(0);
   expect(!world.blocked(camera.position.x,camera.position.z),'blocked street view at '+j+' / '+degrees);
   expect(camera.position.toArray().every(Number.isFinite),'bad street camera');
   if(!first)first=camera.position.clone();
   if(lastPoint)expect(lastPoint.distanceTo(camera.position)<3.5,'jump in viewpoint '+j);
   lastPoint=camera.position.clone();
  }
  expect(first.distanceTo(lastPoint)>1,'locked camera at stop '+j);
 }
 $('next').click();expect(orbit===0,'camera did not reset');
}
expect(visiting===tourOrder[0],'tour wrap');$('prev').click();
expect(visiting===tourOrder.at(-1),'reverse wrap');$('exitTour').click();
expect(playerCar.visible&&visiting===-1,'player restoration');
expect(world.districtFixtures.length>0&&world.interiorLights.length>0,'corner lighting');
minutes=720;weather='Clear';skyUpdate(0);const light=world.interiorLights[0].emissive.r;
minutes=1335;skyUpdate(0);expect(world.interiorLights[0].emissive.r>light,'night storefront failure');
expect(routes[0].stops.length===routes[0].verbs.length,'job count');
for(let i=0;i<places.length;i++){
 titleScreen();$('credits').click();
 expect(modal==='credits'&&references[places[i].name]&&$('panelbody').innerHTML.includes('https://'+references[places[i].name]),'missing source');
 $('jump'+i).click();cameraUpdate(0);skyUpdate(0);
 expect(visiting===i&&!modal&&camera.position.toArray().every(Number.isFinite)&&Number.isFinite(camera.fov),'tour camera');
 expect(!world.blocked(camera.position.x,camera.position.z),'camera inside a building at '+i);
 expect(places[i].target.stop.seg.name===places[i].road,'wrong street');
 $('drive').click();console.log('tour',i,playing,visiting);expect(playing&&playerCar.visible&&!hits(pos.x,pos.z,pos.a),'failed to drive from tour')
}
const trees=name=>scene.children.filter(o=>o.name===name);
const instances=name=>trees(name).reduce((n,o)=>n+o.count,0);
expect(world.treeSpots.length>500&&trees('Leaves').length===3,'tree inventory');
camera.position.set(119,2,-59);world.updateGrove(camera,'high');
const nearCount=instances('Leaves');
expect(nearCount>0&&instances('Branches')===nearCount&&instances('Distant trees')>0,'tree detail');
expect(trees('Leaves').every(o=>o.geometry.attributes.position.count===o.geometry.attributes.uv.count&&o.material.alphaTest>0),'leaf cutouts');
world.updateGrove(camera,'balanced');expect(instances('Leaves')<=nearCount,'balanced tree detail');
console.log('street trees',world.treeSpots.length,nearCount,instances('Leaves'));
for(const state of climateNames)for(const [,m] of presets){weather=state;minutes=m;skyUpdate(.01);expect(Number.isFinite(world.sun.position.x),'weather')}
conditions();close();openMap();close();jobs();close();pause();close();titleScreen();
for(let i=0;i<4;i++){
 startJob(i);
 for(const t of routes[i].stops){pos.x=t.stop.x;pos.z=t.stop.z;speed=0;step(43)}
 expect(!active&&modal==='result','job '+i+' failed');titleScreen()
}
console.log('jobs',saved.jobs,saved.cash);
garage();expect(paintCar(5),'paint unlock');save();close();
expect(playerCar.userData.color==='#e3dfcf','finish not applied');
const oldCash=saved.cash;saved.cash=0;expect(!paintCar(4),'paint lock');saved.cash=oldCash;
for(const w of ['Clear','Rain','Fog']){
 weather=w;titleScreen();$('free').click();for(let i=0;i<6;i++)draw(last+16);
 startCircuit();draw(last+40);expect(timingGate.visible,'no markers');
 for(let i=0;i<30;i++)traffic(1/60);
 expect(world.lamps.length>100,'no lamps');
}
titleScreen();$('free').click();
for(const el of document.querySelectorAll('[data-key]')){
 el.onpointerdown({preventDefault(){},pointerId:1});expect(keys.has(el.dataset.key),'touch down');el.onpointerup();expect(!keys.has(el.dataset.key),'touch release');
}
for(const k of ['w','a','d','s',' ']){key({key:k,preventDefault(){}},true);expect(keys.has(k),'keyboard press');key({key:k,preventDefault(){}},false);expect(!keys.has(k),'keyboard release')}
console.log('OK',innerWidth,innerHeight,touch);
const renders=[];renderer={shadowMap:{autoUpdate:true},setRenderTarget(t){},render(scene,mc){renders.push(mc);expect(mc.projectionMatrix.elements.every(Number.isFinite),'mirror matrix')}};
titleScreen();startCircuit();weather='Rain';quality='high';cameraUpdate(0);skyUpdate(0);
renderDistrict();expect(roadMirror.strength.value>0&&renders.length>=2,'wet reflection pass');expect(world.pavement.visible&&renderer.shadowMap.autoUpdate,'renderer state');
camera.position.set(117,2,-220);camera.lookAt(117,1,-211);skyUpdate(0);renderDistrict();expect(windowMirror.strength.value>0,'storefront reflection');
const mark=renders.length;quality='balanced';renderDistrict();expect(renders.length===mark+1,'mobile extra passes');
expect(playerCar.userData.wheels.length===4,'wheel count');step(280);keys.add('w');keys.add('a');step(10);
expect(playerCar.userData.wheels.some(w=>w.rotation.y!==0&&w.rotation.x!==0),'steering');
console.log('PASS graphics and rendering state')
