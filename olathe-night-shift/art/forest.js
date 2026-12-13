 // Blender source and texture bakes in art/. Pack them into the offline build.
 const forest=__GROVE__;
 const treeSpots=[],sprig=texture(forest.sprig);
 function texture(url){
  if(typeof Image==='undefined')return new T.Texture();
  const map=new T.TextureLoader().load(url,()=>{window.canopyReady=true});
  map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return map;
 }
 const hedgeGeo=new T.PlaneGeometry(1,1);
 const hedge=new T.MeshLambertMaterial({map:sprig,side:T.DoubleSide,alphaTest:.29});
 function bush(x,y,z,w,h,d,col,angle=0){
  const tone=new T.Color(col).multiplyScalar(2.65);
  for(let j=0;j<5;j++){
   const a=angle+j*2.4;
   instance(hedgeGeo,x+w*.26*Math.sin(a),y+.07,z+d*.26*Math.cos(a),w*2.1,h*2.6,1,tone,a,-.31,Math.sin(a)*.5,hedge)
  }
 }
 function tree(x,z,h){
  post(x,z,.22);
  const seed=rand(),angle=rand()*Math.PI*2;
  if(!(x>-370&&x<520&&z>-490&&z<460))rand();
  const tint=new T.Color([0xb9cfb1,0xf9e9b5,0xc3dba8,0xffca88,0xf7ffde,0xd1e5b4][Math.floor(seed*6)]);
  treeSpots.push({x,z,h,angle,tint,kind:Math.floor(angle*13)%3})
 }
 function unpack([vertices,indices],leaves){
  const bytes=str=>Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer;
  const v=Float32Array.from(new Int16Array(bytes(vertices)),x=>x/1000);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(v,3));
  geo.setIndex(new T.BufferAttribute(new Uint16Array(bytes(indices)),1));
  geo.computeVertexNormals();
  if(leaves){
   const uv=[],color=[],normals=geo.attributes.normal;
   for(let i=0;i<v.length;i+=3){
    const x=v[i],y=v[i+1],z=v[i+2],j=i/3;
    if(j%6===0)uv.push(0,0,1,0,1,.5,0,.5,0,1,1,1);
    const k=Math.min(1.22,.50+.048*y+.092*Math.hypot(x,z)+.095*Math.sin(Math.floor(j/6)*2.708));
    color.push(k,k,k*.93);
    // Shade according to the shape of the canopy, not each little triangle.
    const n=new T.Vector3(x*.32,.86+.13*(y-5),z*.32).normalize();
    normals.setXYZ(j,n.x,n.y,n.z);
   }
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
  }
  return geo
 }
 function plantGrove(){
  const bark=new T.MeshLambertMaterial({color:0x604636,side:T.DoubleSide});
  const crown=new T.MeshLambertMaterial({map:sprig,side:T.DoubleSide,alphaTest:.26,vertexColors:true});
  const card=new T.PlaneGeometry(10,10).translate(0,4.7,0);
  function batch(geometry,material,n,cast,tint,name){
   const mesh=new T.InstancedMesh(geometry,material,n);
   mesh.name=name;
   if(tint)mesh.setColorAt(0,new T.Color());
   mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=cast;mesh.receiveShadow=true;
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);return mesh
  }
  const trees=forest.models.map((model,k)=>{
   const n=treeSpots.filter(t=>t.kind===k).length;
   const distant=new T.MeshLambertMaterial({map:texture(forest.cards[k]),alphaTest:.29,side:T.DoubleSide});
   return [batch(unpack(model.wood,false),bark,n,true,false,'Branches'),
           batch(unpack(model.leaves,true),crown,n,true,true,'Leaves'),
           batch(card,distant,n,false,true,'Distant trees')]
  });
  const all=trees.flat(),temp=new T.Object3D();
  let cx=Infinity,cz=Infinity,detail='';
  function add(mesh,t){
   mesh.setMatrixAt(mesh.count,temp.matrix);
   if(mesh.instanceColor)mesh.setColorAt(mesh.count,t.tint);
   mesh.count++
  }
  return (camera,quality)=>{
   const {x,z}=camera.position;
   if(Math.hypot(x-cx,z-cz)<2.5&&quality===detail)return;
   cx=x;cz=z;detail=quality;
   for(const m of all)m.count=0;
   for(const t of treeSpots){
    const d=Math.hypot(x-t.x,z-t.z),[wood,leaves,far]=trees[t.kind],high=quality==='high';
    if(d>(high?670:410))continue;
    const close=d<(t.nearRadius??((high?76:46)+t.kind*3));
    temp.position.set(t.x,t.base??.025,t.z);
    temp.scale.setScalar(t.h/9);
    temp.rotation.y=close?t.angle:Math.atan2(x-t.x,z-t.z);temp.updateMatrix();
    if(close){add(wood,t);add(leaves,t)}else add(far,t)
   }
   for(const m of all){
    m.visible=m.count>0;
    if(!m.visible)continue;
    m.instanceMatrix.needsUpdate=true;
    if(m.instanceColor)m.instanceColor.needsUpdate=true
   }
  }
 }
