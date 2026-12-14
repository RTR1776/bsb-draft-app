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
expect(places.length===47,'local listings');
expect(world.clockHands.length===8,'county clock');
expect(world.blocked(-36,190)&&world.blocked(6,166)&&!world.blocked(5,174),'avenue footprint');
expect(world.blocked(13.033,-182.24)&&world.blocked(44,-184)&&!world.blocked(15,-175.11),'square collision');
expect(people.length>=3&&avatar.userData.limbs.every(x=>x.knee&&x.elbow),'pedestrian rig');
expect(world.lamps.some(l=>l.h===4.35)&&fleetGeo.drawRange.count>0,'street and traffic lamps');
expect(tourOrder.length===places.length&&new Set(tourOrder).size===places.length,'invalid tour order');
titleScreen();$('explore').click();
expect(places[visiting].name==='Olathe Group AA'&&!playerCar.visible,'first tour location');
expect(places[2].building===451&&world.blocked(9,191)&&world.blocked(1.39,195.33),'house or sign collision');
expect(!world.blocked(-7.6,192.15),'sidewalk blocked');
for(let j=0;j<places.length;j++){
 expect(visiting===tourOrder[j],'tour traversal');
 if(j<23||visiting>=30){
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
 $('drive').click();if(i===2){console.log('JOCO route',gpsDistance);expect(route.some(p=>p.z< -50&&p.x< -10)&&target===places[27].target&&gpsDistance>360&&gpsDistance<390&&route.every(p=>p.x< -12)&&Math.cos(pos.a)<-.96,'Park Street connection')}
 if(places[i].walk)expect(foot&&avatar.visible&&Math.hypot(pos.x-places[i].x,pos.z-places[i].z)<35,'walking entry '+i);
 console.log('tour',i,playing,visiting);expect(playing&&playerCar.visible&&!hits(pos.x,pos.z,pos.a),'failed to drive from tour')
}
titleScreen();visit(2);$('drive').click();
for(let z=186;z> -182;z-=2){
 const p=nearFrom(-17,z,segments.filter(s=>s.name.endsWith('Kansas Avenue')));
 expect(!world.blocked(p.x+2,z),'obstructed approach '+z)
}
Object.assign(pos,{x:-12.2,z:-181.2,a:Math.PI});syncCar();step(45);hud();
expect(!target&&!$('gardenWalk').hidden,'JOCO arrival');
$('gardenWalk').click();expect(foot&&!hits(pos.x,pos.z,pos.a)&&pos.z< -170,'art garden footpath');
titleScreen();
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

titleScreen();
$('build').click();$('plateText').value='KC test35!';$('fitPlate').click();
expect(saved.plate==='KC TEST35','plate editor');
const originalCarBody=playerCar.userData.shell.geometry;
$('impactTest').click();skyUpdate(0);
expect(demo&&!hits(pos.x,pos.z,pos.a),'impact test entrance');
keys.add('w');step(183);keys.clear();
expect(lastStrike?.glass&&marks.length===1&&debris.length>10,'glass contact');
const damaged=world.breakables.filter(b=>b.broken);
expect(damaged.length===1&&!damaged[0].pane.visible,'only the struck pane should break');
const deformed=playerCar.userData.shell.geometry.attributes.position.array,pristine=originalCarBody.attributes.position.array;
expect(wear()>.1&&deformed.some((n,i)=>n!==pristine[i])&&deformed.every(Number.isFinite),'localized dent');
for(let i=0;i<8;i++)draw(last+33);
expect(modal==='inspect','automatic impact camera');
$('orbitDamage').value=-136;$('orbitDamage').oninput();expect(camera.position.toArray().every(Number.isFinite),'orbit');
$('restore').click();
expect(!modal&&!wear()&&playerCar.userData.shell.geometry===originalCarBody&&!marks.length&&!debris.length&&damaged[0].pane.visible,'impact reset');
const ordinaryPane=world.breakables.find(b=>b.obj&&b.pos.x< -250&&b.pos.y<2.5);
expect(ordinaryPane,'west breakable windows');
let facade={x:ordinaryPane.pos.x,z:ordinaryPane.pos.z,nx:Math.sin(ordinaryPane.angle),nz:Math.cos(ordinaryPane.angle),type:'wall'};
expect(damageFacade(facade,.77,false)&&ordinaryPane.broken,'district pane');
const matTest=new T.Matrix4();ordinaryPane.obj.getMatrixAt(ordinaryPane.i,matTest);
expect(matTest.elements[13]<-10,'district pane removal');
restoreCity();ordinaryPane.obj.getMatrixAt(ordinaryPane.i,matTest);
expect(Math.abs(matTest.elements[13]-ordinaryPane.pos.y)<1e-5,'district pane reset');
damageFacade(facade,.3,true);expect(!ordinaryPane.broken&&marks.length===1,'glancing scrape');
restoreCity();
const targetCar=addCar(-174,-227.5,-Math.PI/2,'#8899aa');
Object.assign(pos,{x:-168.6,z:-227.5,a:-Math.PI/2});speed=15;syncCar();step(9);updateWreckage(.04);
expect(lastStrike?.other===targetCar&&wear(targetCar)>0&&wear()>0&&targetCar.position.x< -174,'two-car contact');
restoreCity();expect(targetCar.position.x===-174,'vehicle reset');
cars.pop();scene.remove(targetCar);
startWest(false);expect(!chase&&target===finishLine&&gpsDistance>1150&&gpsDistance<1220,'cruise route');
startWest(true);expect(!hits(pos.x,pos.z,pos.a)&&patrols.every(p=>p.obj.visible),'pursuit setup');
step(400);expect(chase&&!chase.started&&!chase.time,'pursuit waits for driver');
keys.add('w');step(40);keys.clear();step(930);
expect(modal==='pursuit'&&!saved.parker&&!chase,'capture');
$('retry').click();skyUpdate(0);
let closeCalls=0;
for(let i=0;i<90*86&&chase;i++){
 const end=nearFrom(pos.x-15,pos.z,westbound),tx=end.x,tz=end.z-(end.x< -1013?1.9:4.7);
 const a=Math.atan2(tx-pos.x,tz-pos.z),delta=Math.atan2(Math.sin(a-pos.a),Math.cos(a-pos.a));
 keys.clear();if(Math.abs(delta-turn*.125)>.012)keys.add(delta>turn*.125?'a':'d');
 if(speed<27)keys.add('w');
 step(1);
 if(chase?.gap<12)closeCalls++;
 if(i%120===0){hud();cameraUpdate(.13);skyUpdate(.13)}
}
expect(modal==='pursuit'&&saved.parker>30&&saved.parker<70&&pos.x< -1227&&closeCalls>60,'west pursuit finish');
expect(patrols.every(p=>!p.obj.visible)&&crossingTraffic.every(o=>!o.visible),'pursuit cleanup');
startCircuit();titleScreen();expect(crossingTraffic.every(o=>!o.visible),'opposing traffic leaked');
console.log('PASS 47 stops, glass, collision, repair, capture & Parker run',saved.parker);

titleScreen();startWalk();expect(!hits(pos.x,pos.z,pos.a),'parked start');
interact();expect(foot&&avatar.visible&&avatar.userData.body.isSkinnedMesh&&avatar.userData.body.skeleton.bones.length===15,'walkable character');
expect(!walkSolid(-31.55,205.2)&&world.blocked(-31.77,205.2),'door restricted to pedestrians');
expect(walkSolid(-39,207)&&walkSolid(-39,204.5)&&walkSolid(-49,206),'interior fixtures');
interact();step(90*14);cameraUpdate(0);skyUpdate(.2);hud();
expect(atCabinet()&&!walkingTo.length,'entry and folding tables');
interact();expect(round&&modal==='comet','cabinet');
round.x=round.stars[0].x;round.y=round.stars[0].y;castLight();
expect(round.score===100&&round.hits===1,'arcade scoring');swapComet();expect(round.gun===1,'arcade mode');
round.time=.015;cometFrame(.03);expect(round.over&&saved.comet===100,'arcade high score');leaveComet();
$('turnBack').click();step(90*18);hud();
console.log('return',pos,walkingTo.length);
expect(!inShop()&&foot&&!walkingTo.length&&Math.hypot(pos.x-car.position.x,pos.z-car.position.z)<4.4,'walk out');interact();expect(!foot,'drive away');
startHedge();expect(gpsDistance>1850&&gpsDistance<1990&&!hits(pos.x,pos.z,pos.a),'beyond Parker');
const westPart=westbound.filter(s=>s.road.extension);
for(const s of westPart)for(let i=0;i<s.len-1;i+=1.5){
 const a=i/s.len;
 expect(!hits(s.a[0]+a*s.dx,s.a[1]+a*s.dz,Math.atan2(s.dx,s.dz)),'westbound clearance at '+Math.round(s.a[0]+a*s.dx));
}
startHedge(true);expect(gpsDistance>3000&&gpsDistance<3195,'full west drive');console.log('PASS After Hours, arcade, return to car and west route',gpsDistance);

// Walk the full block in both directions without teleporting the player or car.
titleScreen();startSalon();expect(!foot&&!hits(pos.x,pos.z,pos.a)&&bySalon(),'salon parking');
expect(world.blocked(-33,190.51)&&!walkSolid(-33,190.51),'pedestrian access only');
expect(walkSolid(-36.67,189.7)&&walkSolid(-34.1,192.4)&&walkSolid(-31.15,191.33),'salon furnishings and facade');
interact();hud();expect(salonDoor()&&foot&&canWalkBlock(),'sidewalk');
interact();step(45);interact();expect(!walkingTo.length,'cancel walk');interact();
step(90*10);hud();expect(atSeat()&&!walkingTo.length,'reach chair');
const before=JSON.stringify(readLook());
interact();expect(modal==='style'&&avatar.visible,'chair preview');
$('cutHair').click();$('cutBeard').click();$('cutCoat').click();$('cutShades').click();
expect(JSON.stringify(style)!==before&&JSON.stringify(readLook())===before,'preview cannot overwrite look');
$('cancelCut').click();expect(!modal&&JSON.stringify(readLook())===before&&atSeat(),'dismiss preview');
interact();style={hair:0,beard:0,shades:0,coat:0};
const variations=new Set();
for(let h=0;h<4;h++)for(let b=0;b<3;b++)for(let s=0;s<3;s++)for(let j=0;j<5;j++){
 const v={hair:h,beard:b,shades:s,coat:j},code=lookLink(v);
 expect(JSON.stringify(decodeLook(code))===JSON.stringify(v),'look roundtrip');variations.add(code);
}
expect(variations.size===180&&!decodeLook('#chair-4091')&&!decodeLook('#chair-1213x'),'validated look sharing');
for(let i=0;i<4;i++)$('cutHair').click();
expect(haircuts.size===4&&[...haircuts.values()].filter(o=>o.visible).length===1,'one cut visible');
$('cutBeard').click();$('cutCoat').click();$('cutShades').click();$('saveCut').click();
expect(lookLink(readLook())==='#chair-0111'&&!modal&&atSeat(),'keep customized character');
expect(lookLink(JSON.parse(localStorage.getItem('olathe-night-shift-v1')).look)==='#chair-0111','persisted look');
$('turnBack').click();step(90*10);hud();expect(!inShop()&&canWalkBlock()&&bySalon(),'exit salon');
$('turnBack').click();step(90*12);hud();expect(nearDoor()&&foot&&!walkingTo.length,'walk south to laundry');
interact();step(90*15);interact();expect(modal==='comet','arcade after barber');
expect(challengeScore('#comet-1850')===1850&&!challengeScore('#comet-19')&&!challengeScore('#comet-100x'),'challenge validation');
round.target=100;round.score=200;round.playing=true;round.time=.012;cometFrame(.032);
expect(round.over&&!$('challenge').hidden&&$('cometHint').textContent.includes('beat it'),'beat the challenger');
openComet();expect(round.target===100&&$('challenge').hidden,'challenge rematch');
leaveComet();$('turnBack').click();step(90*16);hud();$('turnBack').click();step(90*12);hud();
expect(salonDoor()&&canWalkBlock(),'return to barber');
$('nextShop').click();expect(!foot&&bySalon()&&readLook().coat===1,'return to same car');
titleScreen();startSalon(true);expect(modal==='style'&&atSeat(),'direct barber link');close();
expect(!modal&&!$('hud').hidden&&!camera.view?.enabled,'restore perspective');
console.log('PASS chair, 180 looks, score links and round trip on Kansas Avenue');

// Check both the routable street graph and the exact path followed by the tour.
titleScreen();$('northStart').click();expect(modal==='north','119th start menu');
$('ride-north').click();
expect(northRide.auto&&car===trailAssets.rig&&car.userData.wheels.length===4,'Trail 4x4');
expect(network.path(origin,world.nearest(914,-3464)).length>10,'downtown to overpass');
expect(loopRoad.len>7300&&loopRoad.len<7600,'Northgate and Iowa drive length');
for(let d=0;d<loopRoad.len;d+=1){
 const p=loopRoad.pose(d),q=world.nearest(p.x,p.z);
 expect(q.dist<=q.seg.w/2,'off road at '+d);
 expect(!hits(p.x,p.z,p.a),'route obstacle at '+d)
}
for(const [x,z] of north.circles)expect(north.blocked(x,z),'roundabout island');
startNorth('119th');step(90);moveTrain(1);hud();
expect(northRide.auto&&speed>0&&car.position.y>10&&!$('railbar').hidden,'elevated drive');
expect(trailAssets.consist.length===32&&trailAssets.consist[0].obj.position.y<.3,'freight cars');
const initialRailZ=trailAssets.consist[0].obj.position.z;
moveTrain(.5);expect(trailAssets.consist[0].obj.position.z>initialRailZ+5,'southbound motion');
trainS=haroldStation;expect(railCrossing(north.trackX(-1859),-1859),'occupied crossing');
trainS=bridgeStation;expect(!railCrossing(north.trackX(-1859),-1859),'open crossing');
$('railCam').click();expect(northRide.view===2,'rail view');
keys.add('w');step(8);keys.clear();expect(!northRide.auto&&!northRide.view,'takeover');
speed=0;toggleFoot();step(3);hud();
expect(foot&&avatar.position.y>10&&$('railbar').hidden,'walk on 119th');
toggleFoot();expect(!foot&&car===trailAssets.rig,'re-enter 4x4');
$('takeWheel').click();expect(northRide.auto,'resume');
startNorth('roundabout');
for(let j=0;j<40;j++){step(90);moveTrain(1)}
expect(northRide.s>overpassStation,'roundabout to bridge');
startNorth('nelson');
expect(northRide.road===twinRoad&&northRide.first>0,'Nelson entrance');
for(let d=0;d<overpassStation-nelsonStart;d+=1){
 const p=twinRoad.pose(d);
 expect(!hits(p.x,p.z,p.a),'Nelson obstacle at '+d)
}
for(let j=0;j<64;j++){step(90);moveTrain(1)}
expect(northRide.s>overpassStation,'both roundabouts to the bridge');
startNorth('train');expect(northRide.view===2,'direct train entry');
titleScreen();expect(!northRide&&!trailAssets.rig.visible&&$('railbar').hidden,'exit north');
console.log('PASS 119th bridge, train, guided route, takeover and walking');

// Downtown Library. The curb, path and exterior must work outside the tour.
const districtLibrary=scene.getObjectByName('Downtown Library • Santa Fe');
const sprayMesh=scene.getObjectByName('Santa Fe / fountain spray');
expect(districtLibrary&&sprayMesh&&sprayMesh.geometry.attributes.position.count<2000,'fountain budget');
const libTris=districtLibrary.children.filter(o=>o.isMesh).reduce((n,o)=>n+(o.geometry.index||o.geometry.attributes.position).count/3,0);
expect(libTris>11000&&libTris<33000,'library geometry budget '+libTris);
expect(world.blocked(224.26,-253.35)&&world.blocked(245.18,-253.28)&&world.blocked(246,-282),'pool and building collision');
expect(!world.blocked(238.1,-254)&&!world.blocked(249.5,-263.15),'path and lobby visibility');
for(const i of [4,5]){
 titleScreen();visit(i);cameraUpdate(0);skyUpdate(0);
 expect(districtLibrary.visible&&sprayMesh.visible,'missing library near street camera');
 if(i===4&&camera.aspect>.94)expect(camera.position.distanceTo(new THREE.Vector3(232,3.7,-229))<.01,'Santa Fe camera');
 $('drive').click();hud();cameraUpdate(0);
 expect(atLibrary()&&!$('gardenWalk').hidden&&Math.sin(pos.a)<-.98&&!hits(pos.x,pos.z,pos.a),'library curb '+i);
 expect(camera.position.distanceTo(new THREE.Vector3(pos.x,2,pos.z))<16,'library car camera');
 if(i===4){
  const firstX=pos.x;
  keys.add('w');step(135);keys.clear();
  expect(!curbView&&pos.x<firstX-2&&speed>0,'drive away from the library');
 }else{
  $('gardenWalk').click();step(3);hud();
  expect(foot&&avatar.visible&&!hits(pos.x,pos.z,pos.a),'on foot in plaza');
  keys.add('w');step(90*9);keys.clear();
  expect(pos.z< -260&&pos.x>235&&pos.x<238,'walk through both fountains '+JSON.stringify(pos));
 }
}
titleScreen();startNorth('119th');cameraUpdate(0);skyUpdate(0);
expect(!districtLibrary.visible,'distant library must be culled');
titleScreen();
console.log('PASS Downtown Library curb, walking, pool collision, distance culling and',libTris,'triangles');

const courthouse=scene.getObjectByName('Johnson County Courthouse • Santa Fe');
const courtMesh=name=>courthouse.getObjectByName('Courthouse / '+name);
const courtTris=courthouse.children.filter(o=>o.isMesh).reduce((n,o)=>n+(o.geometry.index||o.geometry.attributes.position).count/3,0);
expect(courtTris>12000&&courtTris<28500,'courthouse geometry budget '+courtTris);
courtMesh('pier').geometry.computeBoundingBox();
expect(Math.abs(courtMesh('pier').geometry.boundingBox.max.y-42.672)<.003,'140 foot pier');
expect(courtMesh('recess').geometry.attributes.position.count===34*6,'limestone openings');
expect(courtMesh('glass').material.transparent&&!courtMesh('glass').material.depthWrite,'courthouse glass pass');
expect(world.blocked(40,-260)&&world.blocked(26.7,-248.9)&&!world.blocked(41.83,-245),'plaza and building collision');
for(let i=0;i<4;i++){
 expect(Math.abs(world.courtBlock.grade(41,-249.12-i*.46)-.126*(i+1))<.001,'stair height '+i)
}
for(const walk of [false,true]){
 titleScreen();visit(3);cameraUpdate(0);skyUpdate(0);
 expect(courthouse.visible&&courtMesh('stone').visible,'missing courthouse at Santa Fe');
 if(camera.aspect>=.93)expect(camera.position.distanceTo(new THREE.Vector3(84,4,-196))<.01,'courthouse comparison camera');
 $('drive').click();hud();cameraUpdate(0);
 skyUpdate(0);expect(courtMesh('detail').visible&&atCourt()&&!$('gardenWalk').hidden&&$('gardenWalk').textContent==='Walk to entrance'&&!hits(pos.x,pos.z,pos.a),'courthouse curb '+JSON.stringify(pos));
 expect(hits(41,-250,pos.a),'vehicle blocked on steps');
 if(!walk){
  const firstX=pos.x;
  keys.add('w');step(135);keys.clear();
  expect(!curbView&&pos.x<firstX-2&&speed>0,'drive west on Santa Fe');
 }else{
  $('gardenWalk').click();step(3);hud();cameraUpdate(0);
  expect(foot&&avatar.visible&&!hits(pos.x,pos.z,pos.a),'start walk on courthouse plaza');
  keys.add('w');step(525);cameraUpdate(.25);
  expect(pos.z< -251&&avatar.position.y>.59&&avatar.visible&&camera.position.y>1.54,'walk up four steps');
  step(445);keys.clear();cameraUpdate(.25);
  expect(pos.z> -258&&pos.z< -256&&avatar.visible,'vestibule collision '+JSON.stringify(pos));
  keys.add('s');step(665);keys.clear();
  expect(avatar.position.y<.12&&pos.z> -246,'return to level plaza');
 }
}
titleScreen();startNorth('119th');cameraUpdate(0);skyUpdate(0);
expect(!courthouse.visible,'distant courthouse must be culled');
titleScreen();
console.log('PASS Courthouse, drive, foot, steps, doors, distance culling and',courtTris,'triangles');

const marketModel=scene.getObjectByName('Ridgeview • Hy-Vee');
expect(marketModel&&!marketModel.visible,'Ridgeview is culled downtown');
expect(north.market.buildings.length===47&&north.market.roads.length===17,'Ridgeview map coverage');
expect(world.ridgeBlock.parked.length>200,'parking lots');
startNorth('ridgeview');cameraUpdate(0);skyUpdate(0);
expect(marketRoad.len>1650&&marketRoad.len<1660&&northRide.auto&&!marketModel.visible,'Mill Creek start');
// Measure against 119th itself. At crossings the nearest line can be a side road.
const deckDivider=distancePath(north.by.east),exitDivider=distancePath(north.by.eastOut);
for(let s=0;s<marketRoad.len;s+=.75){
 const p=marketRoad.pose(s),q=world.nearest(p.x,p.z);
 if(p.x<1000||p.x>1350&&p.x<1820){
  const divider=p.x<1000?deckDivider:exitDivider;
  const d=divider.at(divider.near(p.x,p.z));
  const offset=Math.hypot(p.x-d.x,p.z-d.z);
  expect(p.z>d.z&&offset>1.9&&offset<2.55,'wrong lane at '+s);
 }
 expect(q.dist<=q.seg.w/2+.3&&!hits(p.x,p.z,p.a),'obstruction or missing pavement at '+s);
}
const southArc=marketRoad.pose(marketRoad.near(1093,-3399));
expect(southArc.z> -3400&&southArc.z< -3398,'outer lane around Northgate');
$('railCam').click();cameraUpdate(0);expect(northRide.view===1,'market aerial');
$('railCam').click();expect(northRide.view===0,'market chase camera');
step(90);keys.add('w');step(6);keys.clear();expect(!northRide.auto,'market takeover');
$('takeWheel').click();expect(northRide.auto,'market resume');
step(90*142);hud();cameraUpdate(0);skyUpdate(0);
expect(!northRide&&atMarket()&&marketModel.visible&&marketModel.getObjectByName('Hy-Vee / stock').visible,'Hy-Vee arrival');
expect(!$('gardenWalk').hidden&&$('gardenWalk').textContent==='Walk to doors','frontage button');
$('gardenWalk').click();step(2);hud();cameraUpdate(0);
expect(foot&&marketReturn()&&!$('nextShop').hidden,'walk and return actions');
keys.add('w');step(390);keys.clear();
expect(pos.z< -3323&&pos.z> -3324.2&&avatar.visible,'entrance collision');
$('nextShop').click();step(90*14);hud();expect(atMarket()&&!foot&&!walkingTo.length,'return to parked vehicle');
keys.add('w');step(120);keys.clear();expect(pos.x<2192&&!curbView&&speed>0,'drive away from store');
titleScreen();startNorth('shops');hud();expect(northRide.auto&&Math.abs(pos.x-1726)<2,'shops start');
$('rideAgain').click();$('ride-hyvee').click();hud();expect(atMarket()&&!foot&&!northRide,'store start');
titleScreen();cameraUpdate(0);skyUpdate(0);
expect(!marketModel.visible,'cull grocery on return to downtown');
console.log('PASS Ridgeview, 47 footprints, 17 road sections,',world.ridgeBlock.parked.length,'parked cars, guided drive, takeover, return and walking');

// Check both sides of the hand-off on 117th Terrace, the main travel lanes,
// the accessible court and the end of the campus drive.
{
 let inspected=0, samples=0;
 scene.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const vertices=mesh.geometry.getAttribute('position');
  expect(vertices&&vertices.count>0,'empty geometry '+mesh.name);
  for(const n of vertices.array)expect(Number.isFinite(n),'bad vertex in '+mesh.name);
  if(mesh.isInstancedMesh){
   for(const n of mesh.instanceMatrix.array)expect(Number.isFinite(n),'non-finite transform')
  }
  inspected++
 });
 expect(north.fox.roads.length===57&&north.fox.homes.length===128,'northwest map');
 expect(north.fox.parcels.length>200,'missing buildings');
 for(const [x,z] of [[-986,-5250],[-1270,-4788],[-1392,-4897],[-1078,-3714],[-1049,-3710],[-1063,-3695]]){
  expect(world.blocked(x,z),'missing wall at '+[x,z])
 }
 for(const [mode,lo,hi] of [['foxfield',4130,4150],['northwest',2225,2250]]){
  if(mode==='foxfield'){chooseNorth();$('ride-foxfield').click()}
  else $('gardenWalk').click();
  const r=northRide;
  expect(r?.mode===mode&&r.auto&&r.road.len>lo&&r.road.len<hi,'route '+mode);
  $('railCam').click();cameraUpdate(0);expect(r.view===1,'overview');
  $('railCam').click();expect(r.view===0,'chase');
  for(let s=0;s<r.road.len;s+=.25){
   const {x,z,a}=r.road.pose(s),q=world.nearest(x,z);
   expect(q.dist<=q.seg.w/2&&!hits(x,z,a),'blocked or off road '+mode+' '+[s,x,z]);
   samples++
  }
  step(50);keys.add('d');step(4);keys.clear();expect(!r.auto,'take over');
  $('takeWheel').click();expect(r.auto,'resume');
  for(let i=0;i<3500&&northRide;i++){
   traffic(.1);step(9);
   if(i%10===0){cameraUpdate(.1);hud()}
   if(i%3===0)expect(!hits(pos.x,pos.z,pos.a),'traffic obstruction '+mode+' '+r.s)
  }
  hud();cameraUpdate(0);
  expect(!northRide&&speed===0&&!$('gardenWalk').hidden,'stopped '+mode);
  expect(curbView===(mode==='foxfield'?'fox':'onw'),'arrival camera');
  $('stopView').click();cameraUpdate(0);expect(camera.position.y>45,'aerial view');
  $('stopView').click();cameraUpdate(0);
  if(mode==='foxfield'){
   for(let z=-3732;z<=-3705;z+=.5)expect(!hits(-1062,z,0),'shared court blocked '+z);
   expect($('gardenWalk').textContent==='Continue to ONW','next drive')
  }
  toggleFoot();step(70);expect(foot&&avatar.visible,'exit at '+mode);
  toggleFoot();step(70);hud();expect(!foot,'back in at '+mode);
 }
 for(const [id] of foxStops){
  startNorth(id);cameraUpdate(0);hud();expect(northRide.mode===id&&!hits(pos.x,pos.z,pos.a),'shortcut '+id)
 }
 titleScreen();console.log('PASS',inspected,'meshes,',samples,'Foxfield and Northwest samples, shared driveway, both stops, walking and shortcuts')
}
