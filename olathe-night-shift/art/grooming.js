// All styles follow the head joint. Rounded ribbons track the curvature of the
// skull. A fixed seed prevents a cut from changing as the player walks or turns.
function sweptHair(cut){
 const p=[],c=[],f=[],color=new T.Color();
 let state=31;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 function comb(at,width,base,fine){
  const steps=fine?13:24;
  for(let j=0;j<=steps;j++){
   const t=j/steps,k=base*(.73+.32*Math.sin(t*Math.PI)+.052*Math.sin(t*17+at));
   for(let a=0;a<=4;a++){
    const v=a*.5-1;
    const u=clamp(at+v*width,-1,1),r=Math.sqrt(1-u*u);
    const crest=Math.sin(Math.PI*t),sweep=Math.sin(Math.PI*Math.min(1,t*1.67));
    const A=1.462-t*3.57;
    const fade=Math.pow(r,.89),wave=Math.sin(23*u+14*t);
    let height=.0025,shift=0,lift=0;
    if(cut===0){height+=.011*r;shift=.008*sweep}
    if(cut===1){
     const part=Math.tanh(4*(.5-u)),volume=1-.58*Math.exp(-((u-.49)**2)*330);
     height+=volume*(.006+.012*(1-t))*(.84+.16*part);
     shift=-.014*sweep*r*part;lift=.003*sweep*r*part
    }
    if(cut===2){height+=.019+.005*wave;shift=.007*crest*Math.cos(t*13+u*5);lift=.005*crest*Math.sin(14*t+4*u+1)}
    const start=Math.min(1,t*11),end=Math.min(1,(1-t)*8);
    const ripple=(1-v*v)*(fine?.00166:.00081);
    const relief=(height+ripple)*start*end;
    const x=(.0763+.002*crest)*u+shift*r;
    const y=.172+(.093+relief)*fade*Math.cos(A)+lift*fade+.008*r*(1-t)+.012*r*(1-start);
    const z=.007+(.102+relief)*r*Math.sin(A)-.012*(1-start);
    const i=p.length/3;
    p.push(x,cut===3?y-(.004+crest*.005)*r:y,z);
    color.setHex(cut===2?0x452e21:0x342821).multiplyScalar(k*(.92+.12*(1-v*v)));
    c.push(color.r,color.g,color.b);
    if(a&&j)f.push(i-6,i-5,i,i-6,i,i-1)
   }
  }
 }
 const count=cut===3?52:58;
 for(let n=0;n<count;n++)comb((n+.5)*2/count-1,1.31/count,.885+random()*.23,false);
 for(let n=0;n<203;n++)comb(random()*1.97-.985,.0019+random()*.003,.68+random()*.85,true);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 g.setIndex(f);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:19,specular:0x0e0b0a}));
 m.castShadow=m.receiveShadow=true;m.name='Salon cut';return m
}
const haircuts=new Map();
function dressAvatar(look){
 const {body,neck}=avatar.userData,g=body.geometry;
 if(!haircuts.has(look.hair)){
  const part=sweptHair(look.hair);
  neck.add(part);haircuts.set(look.hair,part)
 }
 for(const [i,piece] of haircuts)piece.visible=i===look.hair;
 const {coating,facial,noShades,firstLens,baseColor,basePosition}=g.userData;
 const {color,position}=g.attributes;
 color.array.set(baseColor);position.array.set(basePosition);
 const shade=new T.Color(),coat=new T.Color([0x244c58,0x7f2821,0xbb8853,0x2e503b,0x22262b][look.coat]);
 for(const [i,k] of coating)color.setXYZ(i,coat.r*k,coat.g*k,coat.b*k);
 if(look.beard){
  const full=look.beard===2,beard=new T.Color(0x34271e);
  for(const [i,w,x,y,z] of facial){
   const grain=Math.sin(i*371.11);
   const amount=clamp((full?.912:.23)*w+grain*.035,0,1);
   shade.fromBufferAttribute(color,i).lerp(beard,amount);
   color.setXYZ(i,shade.r,shade.g,shade.b);
   if(full&&y<.11){
    const grow=clamp((.111-y)*19,0,1);
    position.setXYZ(i,position.getX(i)+x*.071*grow,position.getY(i)-.012*grow,position.getZ(i)+.008*grow)
   }
  }
 }
 g.setDrawRange(0,look.shades?g.index.count:noShades);
 if(look.shades===2)for(let i=firstLens;i<color.count;i++){
  const q=color.getZ(i);
  if(q>color.getX(i))color.setXYZ(i,q*1.68,q*.98,q*.42)
 }
 position.needsUpdate=color.needsUpdate=true;g.computeVertexNormals()
}
function blinkPortrait(t){
 const g=avatar.userData.body.geometry,{eyelids,basePosition}=g.userData,{position}=g.attributes;
 const phase=t%4.63,amount=Math.max(0,1-Math.abs(phase-3.63)/.103);
 const gaze=.0015*Math.sin(t*.915)+.00043*Math.sin(t*2.32);
 for(const [i,d,k,iris] of eyelids){
  position.setY(i,basePosition[3*i+1]-d*k*amount);
  if(iris){
   position.setX(i,basePosition[3*i]+gaze);
   position.setZ(i,basePosition[3*i+2]-.008*amount)
  }
 }
 position.needsUpdate=true
}
