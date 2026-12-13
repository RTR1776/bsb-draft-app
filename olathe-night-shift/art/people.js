// Original clothing, rig, shading and motion. The face and hands are adapted
// from MakeHuman's CC0 base and adult target (see LOCATIONS.md).
const humanParts=__PORTRAIT__.map(([v,f])=>{
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
 return [new Int16Array(bytes(v)),new Uint16Array(bytes(f))]
});
const wardrobe=new Map(),humanShade=lightMap();
function person(shirt,skin,hero=false){
 const obj=new T.Group(),limbs=[],bones=[],offsets=[];
 function joint(parent,x,y,z=0){
  const b=new T.Bone();b.position.set(x,y,z);b.slot=bones.length;
  bones.push(b);offsets.push(b.position.clone().add(offsets[parent.slot]||new T.Vector3()));parent.add(b);return b
 }
 const root=joint(obj,0,.929),chest=joint(root,0,.119),neck=joint(chest,0,.432,.011);
 const waist=offsets[root.slot].y;
 for(const s of [-1,1]){
  const hip=joint(root,s*.093,0),knee=joint(hip,0,-.433,.006),shoe=joint(knee,0,-.406,-.006);
  const arm=joint(chest,s*.201,.341),elbow=joint(arm,0,-.312),hand=joint(elbow,0,-.266);
  limbs.push({side:s,hip,knee,shoe,arm,elbow,hand})
 }
 const code=shirt+'-'+skin+'-'+hero;
 if(!wardrobe.has(code)){
  const P=[],I=[],C=[],J=[],W=[],tint=new T.Color(),q=new T.Vector3();
  const jacket=new T.Color(shirt),flesh=new T.Color(skin),denim=new T.Color(hero?0x283343:0x374050);
  const rib=hero?0x151f2a:0x34383f,leather=0x3d3025,white=0xe6e2d6;
  function vertex(b,x,y,z,c,k=1,mix=0){
   const a=offsets[b.slot];
   P.push(x+a.x,y+a.y,z+a.z);tint.set(c).multiplyScalar(k);C.push(tint.r,tint.g,tint.b);
   J.push(b.slot,b.parent.slot||0,0,0);W.push(1-mix,mix,0,0);
   return P.length/3-1
  }
  function link(a,b,c,d){I.push(a,b,c,a,c,d)}
  const pi=Math.PI,TAU=pi*2;
  // Sew successive elliptical cross-sections together. The last column blends
  // the line of vertices with the parent bone as it passes through a joint.
  function loft(b,rows,color,n=hero?28:15,wrinkle=0){
   let last;
   for(const [h,w,d,z=0,x=0,k=1,mix=0] of rows){
    const j=P.length/3;
    for(let i=0;i<n;i++){
     const t=i*TAU/n,u=Math.sin(t),v=Math.cos(t);
     const fold=wrinkle*(.53*Math.cos(t*5+h*32)+.47*Math.sin(9*t-h*19));
     vertex(b,x+u*(w+fold),h+wrinkle*.68*Math.cos(t*3-h*16),z+v*(d+fold),color,k*(1+fold*7),mix);
     if(last!==undefined)link(last+i,last+(i+1)%n,j+(i+1)%n,j+i);
    }
    last=j
   }
  }
  function ell(b,x,y,z,w,h,d,c,n=12,m=8){
   const rows=[];
   for(let i=0;i<=m;i++){
    const a=(i/m-.5)*pi,r=Math.max(.0001,Math.cos(a));
    rows.push([y+h*Math.sin(a),w*r,d*r,z,x,.95+.05*Math.sin(a)])
   }
   loft(b,rows,c,n)
  }
  function seam(b,pts,r,c){
   const w=new T.Vector3(),v=new T.Vector3(),j=P.length/3;
   for(let i=0;i<pts.length;i++){
    w.fromArray(pts[Math.min(i+1,pts.length-1)]).sub(q.fromArray(pts[Math.max(0,i-1)])).normalize();
    v.set(0,Math.abs(w.y)>.94?0:1,Math.abs(w.y)>.94?1:0).cross(w).normalize();
    const [x,y,z]=pts[i];
    for(let a=0;a<5;a++){
     q.copy(v).applyAxisAngle(w,a*TAU/5).multiplyScalar(r);
     vertex(b,x+q.x,y+q.y,z+q.z,c);
     if(i){const k=j+i*5,l=(a+1)%5;link(k+a-5,k+l-5,k+l,k+a)}
    }
   }
  }
  function skinPart(b,id,s){
   const [pts,faces]=humanParts[id],ids=[],buckets=new Map();
   for(let k=0;k<pts.length;k+=3){
    let x=pts[k]*s/1e5,y=pts[k+1]/1e5,z=pts[k+2]/1e5;
    let c=flesh,light=1;
    if(id===0){
     const u=Math.abs(x),v=1000*y;
     // Stubble under the cheek line, warm ear rims, shaded eye sockets and lips.
     if(z>.05&&v<99&&v>78&&u<.031)c=new T.Color(skin).lerp(new T.Color(0x974536),.52);
     if(v<81+u*423&&v>18&&z>.038)light*=hero?.72:.82;
     if(v>125&&v<177&&u<.055&&u>.011&&z>.063)light*=.81;
     if(v<47)light*=.79;
     if(u>.077)light*=.9;
     if(y>.212-.021*Math.min(1,u*12)+.28*(z-.065)||z<.018&&y>.103+z*.6)c=0x2b231e;
     if(v<74+u*780&&v>25&&z>.003&&u<.078)light*=hero?.85:1;
    }else{
     x*=.83;z*=.88;y*=.9;
     x+=s*.012;z-=.007;
    }
    if(!hero){
     const grid=id?74:100,key=[x,y,z].map(k=>Math.round(k*grid)).join(',');
     if(buckets.has(key)){ids.push(buckets.get(key));continue}
     buckets.set(key,P.length/3)
    }
    ids.push(vertex(b,x,y,z,c,light))
   }
   for(let i=0;i<faces.length;i+=4){
    const polygon=[...new Set(Array.from(faces.subarray(i,i+4),n=>ids[n]))];
    if(polygon.length<3)continue;
    if(s<0)polygon.reverse();
    if(polygon.length===4)link(...polygon);else I.push(...polygon)
   }
  }
  skinPart(neck,0,1);
  loft(chest,[[.338,.076,.071],[.425,.061,.064],[.477,.059,.062,.012]],flesh);
  // Close-cropped sides and individually swept locks above the hairline.
  const hair=shirt===0xa87742?0x533524:0x231d1a;
  ell(neck,0,.211,-.004,.091,.076,.108,hair,20,12);
  for(let h=0;h<(hero?54:22);h++){
   const x=Math.sin(h*1.348)*.076,r=Math.sqrt(1-(x/.089)**2);
   ell(neck,x,.226+.031*r+.004*Math.sin(h*6.9),.021+.033*Math.cos(h*4),.016,.031*r,.061*r,
    [hair,0x31261e,0x2f221e][h%3],8,6)
  }
  for(const s of [-1,1]){
   const x=.0304*s;
   ell(neck,x,.157,.083,.0155,.0091,.0165,0xd8d5ca);
   ell(neck,x,.157,.098,.0065,.0067,.0026,0x443228);
   ell(neck,x,.157,.1,.0038,.004,.0013,0x121317);
   ell(neck,x-.0016,.159,.101,.0012,.001,.0006,white,6,4);
   seam(neck,[[s*.012,.176,.111],[x,.18,.109],[s*.044,.18,.104],[s*.054,.176,.097]],.0036,hair);
   seam(neck,[[s*.075,.154,.063],[s*.084,.191,.047],[s*.078,.212,.015]],.009,hair);
   if(hero){
    // Wrapped smoke lenses, temples and a fine frame over the bridge.
    ell(neck,.035*s,.155,.113,.031,.021,.004,0x172531,24,12);
    ell(neck,.035*s,.155,.115,.029,.019,.003,0x223645,24,12);
    seam(neck,[[0,.164,.12],[s*.025,.175,.117],[s*.052,.173,.115],[s*.067,.167,.108],[s*.081,.152,.033]],.0023,0x433d37);
    seam(neck,[[s*.01,.159,.118],[s*.023,.165,.119],[s*.051,.166,.117]],.0012,0x687883);
   }
  }
  loft(root,[[-.124,.086,.071],[-.09,.159,.093,-.014],[-.041,.189,.129,-.015],[.015,.198,.136,-.011],[.083,.181,.115],[.124,.142,.092]],denim);
  // Lined bomber jacket, fitted waistband and raised collar.
  loft(chest,[[-.096,.164,.118,0,0,.72,.89],[-.071,.203,.142,-.008,0,.82,.76],[-.044,.202,.145,-.007,0,.97,.62],[-.022,.187,.14,0,0,.86,.47],[.003,.191,.138,.002,0,1,.28],[.077,.199,.138],[.174,.215,.145,.002],[.236,.225,.156,.005],[.288,.232,.146],[.336,.23,.118],[.362,.198,.107],[.39,.15,.094],[.404,.073,.061]],jacket,hero?38:18,.006);
  loft(root,[[.002,.19,.138,-.011],[.008,.195,.141,-.011],[.041,.196,.14,-.011],[.053,.193,.132,-.011]],rib);
  loft(chest,[[.367,.14,.101],[.399,.124,.099],[.432,.109,.087,-.006],[.434,.096,.078,-.006],[.385,.091,.074]],rib,24);
  seam(chest,[[0,-.057,.144],[0,.05,.143],[0,.18,.154],[0,.239,.166],[0,.302,.147],[0,.367,.107],[0,.394,.093]],.004,0xab9d83);
  for(const {side:s,hip,knee,shoe,arm,elbow,hand} of limbs){
   loft(hip,[[-.475,.059,.061],[-.437,.077,.076],[-.396,.081,.082,.006],[-.357,.083,.084],[-.317,.079,.087],[-.19,.094,.108],[-.093,.102,.121,-.004,0,1,.08],[-.028,.103,.122,-.006,0,1,.48],[.014,.091,.114,0,0,.9,.83]],denim,20,.0045);
   loft(knee,[[-.389,.064,.072],[-.351,.077,.077],[-.322,.065,.066],[-.297,.07,.075,-.009],[-.269,.063,.072,-.011],[-.178,.074,.088,-.017],[-.104,.079,.087,-.01],[-.06,.074,.074,0,0,.81,.08],[-.031,.081,.084,0,0,1,.27],[.004,.077,.085,.003,0,1,.51],[.041,.076,.076,0,0,.89,.98]],denim,18,.004);
   loft(shoe,[[-.088,.045,.119,.054],[-.085,.063,.151,.061],[-.063,.065,.152,.062],[-.054,.064,.15,.063]],0xd5cec3,20);
   loft(shoe,[[-.055,.065,.151,.061],[-.031,.063,.146,.058],[-.006,.061,.126,.038],[.027,.06,.086,.007],[.078,.059,.069,-.009]],leather,22);
   for(let i=0;i<4;i++)seam(shoe,[[-.035,.039-i*.014,.066+i*.028],[0,.046-i*.014,.076+i*.028],[.035,.039-i*.014,.066+i*.028]],.0034,0xb39977);
   loft(arm,[[-.349,.042,.05],[-.304,.073,.079],[-.269,.078,.086],[-.231,.077,.073],[-.183,.077,.083],[-.065,.084,.098],[.007,.079,.094,0,0,1,.12],[.043,.061,.074,0,-s*.013,1,.53],[.066,.034,.039,0,-s*.029,1,.77],[.072,.001,.001]],jacket,18,.0043);
   loft(elbow,[[-.242,.049,.053],[-.222,.067,.067],[-.187,.066,.069],[-.16,.063,.065],[-.08,.081,.081],[-.043,.075,.077,0,0,.94,.22],[-.014,.077,.081,0,0,1,.36],[.023,.071,.077,0,0,.88,.83],[.051,.064,.069,0,0,.9,1]],jacket,18,.005);
   loft(elbow,[[-.276,.042,.045],[-.268,.052,.054],[-.222,.056,.059]],rib);
   skinPart(hand,1,s);
   seam(chest,[[s*.085,.02,.132],[s*.153,.089,.1]],.006,rib);
   if(hero){
    for(const y of [-.172,-.151])loft(arm,[[y,.085,.092],[y+.011,.085,.091]],y<-.16?0xf6d797:0xf58b45,22);
    seam(hip,[[s*.089,-.017,.037],[s*.093,-.131,.025],[s*.082,-.336,.014],[s*.08,-.42,.013]],.0027,0x746958);
    seam(knee,[[s*.08,0,.014],[s*.077,-.146,.017],[s*.066,-.334,.015]],.0027,0x746958);
    seam(chest,[[0,.306,-.153],[s*.094,.319,-.128],[s*.165,.316,-.105],[s*.206,.329,-.066]],.004,0xe4c692);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setAttribute('color',new T.Float32BufferAttribute(C,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(J,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(W,4));
  g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:14,specular:0x0b0c0e,skinning:true});
  wardrobe.set(code,[g,mat])
 }
 const body=new T.SkinnedMesh(...wardrobe.get(code));
 obj.add(body);obj.updateMatrixWorld(true);body.bind(new T.Skeleton(bones));body.castShadow=body.receiveShadow=true;
 body.name='Pedestrian';body.frustumCulled=true;
 if(hero){
  const cv=document.createElement('canvas');cv.width=512;cv.height=512;
  const c=cv.getContext('2d');c.translate(256,258);
  c.fillStyle='#10212b';c.strokeStyle='#e8ccb0';c.lineWidth=11;c.beginPath();c.arc(0,0,231,0,Math.PI*2);c.fill();c.stroke();
  c.textAlign='center';c.font='bold 66px DejaVu Sans, sans-serif';c.fillStyle='#f2dfb4';c.fillText('OLATHE',0,-102,284);
  for(let i=0;i<7;i++){c.fillStyle=['#ffe29c','#ffcc7d','#ffb566','#f28a47','#ef7139','#db5239','#ad433b'][i];const w=2*Math.sqrt(130*130-(112-i*23)**2);c.fillRect(-w/2,-83+i*23,w,17)}
  c.fillStyle='#ffdfa6';c.font='italic bold 52px DejaVu Sans, sans-serif';c.fillText('NIGHT SHIFT',0,137,329);
  c.fillRect(-56,162,112,5);
  const patch=new T.Mesh(new T.PlaneGeometry(.194,.19),new T.MeshLambertMaterial({map:new T.CanvasTexture(cv),alphaTest:.32}));
  patch.rotation.y=Math.PI;patch.position.set(0,.194,-.156);patch.name='Embroidered patch';chest.add(patch)
 }
 const grounding=new T.Mesh(new T.PlaneGeometry(.948,.716),new T.MeshBasicMaterial({
  map:humanShade,color:0x14141a,transparent:true,opacity:.74,depthWrite:false
 }));
 grounding.rotation.x=-Math.PI*.5;grounding.position.y=.007;obj.add(grounding);
 obj.userData={limbs,root,chest,neck,waist,body};scene.add(obj);walkAnim(obj,0,0);return obj
}
function walkAnim(obj,t,amp){
 const {root,chest,limbs,neck,waist}=obj.userData;
 const swing=Math.sin(t)*amp,breath=Math.sin(t*.48)*.003;
 root.position.y=waist-.012-.077*amp*Math.sin(t)**2+breath;
 root.position.x=.033*amp*Math.cos(t);
 root.rotation.y=.15*swing;
 chest.rotation.set(.045+.22*amp+breath,-.34*swing,-.062*amp*Math.cos(t));
 neck.rotation.set(-.013-.16*amp,.127*swing+.063*Math.sin(t*.31),.018*Math.sin(t*.37));
 for(const {side,hip,knee,shoe,arm,elbow,hand} of limbs){
  const stride=side*swing,lift=Math.max(0,side*Math.cos(t))*amp;
  hip.rotation.set(-stride-.48*lift-.124,0,side*.019);
  knee.rotation.x=.237+1.42*lift;
  shoe.rotation.x=-hip.rotation.x-knee.rotation.x+.68*lift;
  arm.rotation.x=.75*stride+.105;arm.rotation.z=side*(.111+.07*amp);
  elbow.rotation.x=-.246-amp*.77-.21*stride;hand.rotation.x=-.014
 }
}
