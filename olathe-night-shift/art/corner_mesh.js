titleScreen();minutes=1010;cameraUpdate(0);skyUpdate(0);scene.updateMatrixWorld(true);
const groups={},tex={},mat={};
let total=0;
function zone(x,y,z){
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
 if(!o.isMesh||o===world.sky||o===lightPools||['Branches','Leaves','Distant trees'].includes(o.name))return;
 let g=o.geometry,m=o.material;
 let top=o;while(top.parent&&top.parent!==scene)top=top.parent;
 const isCar=top===playerCar;
 if(!g.attributes.position||m.opacity<.08||m.isShaderMaterial||(!isCar&&o.parent!==scene)||(isCar&&m.transparent&&m.map))return;
 const a=g.attributes,tri=g.index,lit=m.isMeshBasicMaterial;
 const street=m===world.pavement;
 function copy(transform,tint){
  const point=new T.Vector3(),worldPts=[];
  if(o.isInstancedMesh){point.setFromMatrixPosition(transform);if(point.x>161||point.x<80||point.z> -26||point.z< -161)return}
  let count=tri?tri.count:a.position.count;
  for(let j=0;j<count;j+=3){
   const idx=k=>tri?tri.getX(k):k;
   for(let k=0;k<3;k++)(worldPts[k]??=new T.Vector3()).fromBufferAttribute(a.position,idx(j+k)).applyMatrix4(transform);
   point.copy(worldPts[0]).add(worldPts[1]).add(worldPts[2]).multiplyScalar(1/3);
   const {x,y,z}=point;
   if(x>158||x<79||z> -25||z< -161||worldPts.every(p=>p.y<.059)||y>16||street||worldPts.some(p=>p.x>185||p.x<72||p.z> -6||p.z< -190))continue;
   const rgb=m.vertexColors&&a.color?new T.Color().fromBufferAttribute(a.color,idx(j)):tint;
   const k=m.map?.uuid,hex=rgb.getHexString();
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
    data.p.push([p.x-119.35,-p.z-47.94,(y<.105&&y>.07&&worldPts.every(w=>Math.abs(w.y-y)<.0002))?.061:p.y].map(q=>+q.toFixed(5)));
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
const grove=world.treeSpots.filter(s=>s.x>87&&s.x<164&&s.z> -161&&s.z< -46);
write('build/corner/street.json',JSON.stringify({mat,groups,grove}));
console.log('Trees, triangles, materials',grove.length,total,Object.keys(mat).length)
