titleScreen();minutes=1010;cameraUpdate(0);skyUpdate(0);scene.updateMatrixWorld(true);
const groups={},tex={},mat={};
let total=0;
const house=typeof exportHouse!=='undefined'&&exportHouse;
const west=typeof exportWest!=='undefined'&&exportWest;
const impact=typeof exportImpact!=='undefined'&&exportImpact;
if(impact){
 impactDemo();keys.add('w');
 for(let k=0;k<270&&!lastStrike;k++)physics(1/90);
 if(!lastStrike?.glass)throw Error('Missing glass collision');
 keys.clear();cameraUpdate(0);skyUpdate(0);for(let k=0;k<10;k++){physics(1/90);updateWreckage(1/90)}
 scene.updateMatrixWorld(true)
}else if(west){
 playerCar.position.set(-455,.065,-232.6);playerCar.rotation.y=-1.585;
 for(let i=0;i<2;i++){
  const unit=buildPatrol(i);unit.obj.position.set(-447+i*8,.065,-231.42-i*3.88);unit.obj.rotation.y=-1.73+.25*i;
 }
 scene.updateMatrixWorld(true)
}
const avenue=west||typeof exportAvenue!=='undefined'&&exportAvenue;
const outside=(x,z)=>impact?!(x> -68&&x<3&&z>176&&z<242):west?!((x>=-1380&&x< -80&&z>=-390&&z< -114)||(x> -69&&x<19&&z>152&&z<252)):avenue?(x< -70||x>156||z< -330||z>218):house?(x< -8.4||x>18.4||z<178||z>201.59):(x>161||x<79||z> -25||z< -161);
function zone(x,y,z){
 if(west){
  if(z>100)return '01  •  Xtreme Suds and Spin';
  if(y<.32)return '05  •  Pavement and trails';
  if(x< -1015)return '02  •  Parker and plaza';
  if(x< -700)return z> -233?'03  •  Calamity Line':'04  •  Retail';
  if(z>-230)return '07  •  South frontage';
  return x> -328?'10  •  Railroad and Walnut':'08  •  North frontage';
 }
 if(avenue){
  if(y<.32)return '05  •  Paving and crossings';
  if(z< -220)return '15  •  Courthouse';
  if(x>85&&z< -54)return '16  •  Cherry Street';
  if(z< -54&&x> -8){
   if(z< -171&&x>6&&x<24)return '11  •  JOCO';
   if(z< -171&&x>28&&x<61)return '12  •  Stage';
   return z> -83?'13  •  History Plaza':'14  •  Lawn and promenade'
  }
  if(x>5&&z<45)return '01  •  County administration';
  if(x> -9)return z>150?'02  •  East side of Kansas Avenue':'03  •  Loula Street';
  if(x> -27)return '06  •  Bikeway and lanterns';
  return z>112?'04  •  Shops opposite the house':z>54?'07  •  Restaurant':'10  •  Park Street approach'
 }
 if(house){
  if(y<.69||x< -1||z<186)return '05  •  Sloped lawn, walk and paving';
  if(z>197.1)return '06  •  Privacy fence';
  if(x<2&&z>193.5)return '03  •  Group sign and flower bed';
  if(x<3.82&&y<3.8)return '02  •  Porch, furniture and steps';
  if(y>3.78)return '01  •  Shingles, siding and eaves';
  return '04  •  Exterior walls and glazing'
 }
 if(z< -106)return y>5.29?'12  •  Roof terraces':'13  •  County Square Commons';
 if(y<.175)return '05  •  Sidewalk and crossings';
 if(z< -60){
  if(x<101.08&&z< -70.96&&x>100)return '06  •  North Cherry';
  if(x<106&&z> -72.8&&x>100.25&&z< -66.4)return y>9.39?'01  •  Slate roof and finial':'02  •  Corner tower';
  if(z> -65.18||x<100)return '07  •  Street furniture';
  if(y>4.18||z< -68.25)return '03  •  Masonry and sash windows';
  if(x>105&&x<115.46)return '04  •  Lucky Rooster Yarns';
  if(x>120.55&&x<130.99)return '04  •  The Olathe Art Gallery';
  return '04  •  Entrances and retail'
 }
 if(x>114.22&&x<124.4&&z>-55)return '11  •  Park Street Pastry';
 if(x>124.4&&x<132&&z>-55)return '11  •  Garretson and Toth';
 return '10  •  South side of Park'
}
let seq=0;
scene.traverse(o=>{
 if(impact&&world.breakables.some(k=>k.pane===o&&k.broken))return;
 if(!o.isMesh||o===world.sky||o===lightPools||['Branches','Leaves','Distant trees'].includes(o.name))return;
 let g=o.geometry,m=o.material;
 let top=o;while(top.parent&&top.parent!==scene)top=top.parent;
 const isCar=top===playerCar||west&&top.userData.patrol||avenue&&(cars.includes(top)&&!top.userData.npc||world.clockHands.some(c=>c.hand===o));
 if(west&&isCar&&top!==playerCar&&!top.userData.patrol)return;
 if(!g.attributes.position||m.opacity<.08||m.isShaderMaterial||(!isCar&&o.parent!==scene)||(isCar&&m.transparent&&m.map))return;
 const a=g.attributes,tri=g.index,lit=m.isMeshBasicMaterial;
 const street=m===world.pavement;
 function copy(transform,tint){
  const point=new T.Vector3(),worldPts=[];
  if(o.isInstancedMesh){point.setFromMatrixPosition(transform);if(outside(point.x,point.z))return}
  let count=tri?tri.count:a.position.count;
  for(let j=0;j<count;j+=3){
   const idx=k=>tri?tri.getX(k):k;
   for(let k=0;k<3;k++)(worldPts[k]??=new T.Vector3()).fromBufferAttribute(a.position,idx(j+k)).applyMatrix4(transform);
   point.copy(worldPts[0]).add(worldPts[1]).add(worldPts[2]).multiplyScalar(1/3);
   const {x,y,z}=point;
   if(west?(outside(x,z)||worldPts.every(v=>v.y<.001)||y>37||worldPts.some(v=>v.x< -1410||v.x>28||v.z< -440||v.z>297)):avenue?(outside(x,z)||y>53||worldPts.every(p=>p.y<.001)||street||worldPts.some(p=>p.x< -90||p.x>185||p.z< -370||p.z>258)):outside(x,z)||worldPts.every(p=>p.y<(house?.001:.059))||y>16||street||worldPts.some(p=>house?(p.x>24||p.x< -11||p.z>202||p.z<177):(p.x>185||p.x<72||p.z> -6||p.z< -190)))continue;
   const rgb=m.vertexColors&&a.color?new T.Color().fromBufferAttribute(a.color,idx(j)):tint;
   const k=west&&(street||m===world.sidewalk)?null:m.map?.uuid,hex=west&&street?"36383b":rgb.getHexString();
   const id=[k||'',hex,lit,m.opacity].join('-');
   if(k&&!(k in tex)){
    const c=m.map.image;
    if(c){const path='texture'+(++seq)+'.png';write('build/corner/'+path,c.toBuffer('image/png'));tex[k]=path}
    else tex[k]='sprig.png'
   }
   mat[id]={color:hex,lit,opacity:m.opacity,tex:tex[k]};
   const group=isCar?'09  •  Prairie fastback':zone(x,y,z),data=groups[group]??={p:[],uv:[],m:[]};
   for(let l=0;l<3;l++){
    const p=worldPts[l];
    data.p.push([p.x-(west?-619:avenue?-17.6:house?4.09:119.35),-p.z+(west?-226:avenue?77:house?192.25:-47.94),(!avenue&&!house&&y<.105&&y>.07&&worldPts.every(w=>Math.abs(w.y-y)<.0002))?.061:p.y].map(q=>+q.toFixed(5)));
    data.uv.push(a.uv?[a.uv.getX(idx(j+l)),a.uv.getY(idx(j+l))]:[0,0]);
   }
   data.m.push(id);total++;
  }
 }
 if(o.isInstancedMesh){
  for(let i=0;i<o.count;i++){
   const matrix=new T.Matrix4(),col=m.color.clone();o.getMatrixAt(i,matrix);
   if(o.instanceColor)o.getColorAt(i,col);
   copy(matrix,col)
  }
 }else copy(o.matrixWorld,m.color||new T.Color())
});
const grove=world.treeSpots.filter(s=>avenue?!outside(s.x,s.z):house?(s.x>18&&s.x<28&&s.z>179&&s.z<201):s.x>87&&s.x<164&&s.z> -161&&s.z< -46);
write('build/corner/street.json',JSON.stringify({mat,groups,grove,house,avenue,west,impact}));
console.log('Trees, triangles, materials',grove.length,total,Object.keys(mat).length)
