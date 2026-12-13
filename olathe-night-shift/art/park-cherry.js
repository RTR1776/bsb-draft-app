 // Park and Cherry. The clipped corner of the OSM polygon defines the entrance.
 // Coordinates are in metres. A local frontage's v axis points toward the sidewalk.
 const districtLight=new T.MeshBasicMaterial({color:0xffffff});
 const districtWindows=new T.MeshPhongMaterial({color:0xffffff,shininess:68,specular:0x879398});
 const inlay=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 function parkCherry(){
  const frame=0x202e2e, stone=0xe1ceb0, patina=0x354b45, trim=0xb59b77;
  const amber=0xffcd85, green=0x195247, wine=0x742935;
  const south=front(105.1,-67.15,0),west=front(101.18,-95.86,-Math.PI/2);
  const entry=front(102.43,-68.35,-Math.PI/4);
  const top=8.48;
  data.buildings[433].shopHeight=top;
  // Regular paving and alternating brick courses on the approach to the entrance.
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d');ctx.fillStyle='#73655b';ctx.fillRect(0,0,512,512);
  let state=515;
  const dice=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
   const x=i*64+(j%2)*32,y=j*32,v=(dice()-.5)*31;
   ctx.fillStyle='rgb('+(159+v)+','+(99+v)+','+(75+v)+')';ctx.fillRect(x+1,y+1,62,30);
   ctx.fillStyle='#fce5bd55';ctx.fillRect(x+1,y+1,62,1.5);
   ctx.fillStyle='#402b2380';ctx.fillRect(x+1,y+29,62,2);
  }
  const px=ctx.getImageData(0,0,512,512);
  for(let j=0;j<px.data.length;j+=4){
   const n=(dice()+dice()-1)*24;for(let k=0;k<3;k++)px.data[j+k]+=n
  }
  ctx.putImageData(px,0,0);inlay.map=new T.CanvasTexture(c);inlay.map.wrapS=inlay.map.wrapT=T.RepeatWrapping;
  inlay.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  function pavers(x,z,w,d){
   quad(inlay,[x,.129,z],[x,.129,z+d],[x+w,.129,z+d],[x+w,.129,z],0xf9ece3,[0,0,0,d/1.83,w/1.83,d/1.83,w/1.83,0])
  }
  box(122.65,.058,-64.95,58.24,.122,4.84,0xcabda6);
  box(97.48,.058,-86.68,7.9,.122,38.62,0xcabda6);
  pavers(94.16,-67.24,57.54,3.94);pavers(95.12,-105.95,6.32,38.71);
  for(const x of [94.18,94.32])box(x,.13,-83.85,.082,.012,41.57,0xdecbae);
  for(const z of [-63.34,-63.49])box(123,.13,z,57.58,.012,.07,0xdfc9a7);
  for(let i=0;i<6;i++){
   box(95.48,.062,-61.41+i*1.468,2.55,.006,.53,0xe8deca);
   box(85.21+i*1.42,.062,-65.37,.49,.006,2.45,0xe8deca)
  }
  box(95.61,.138,-63.05,2.35,.02,.54,0xd5a049);
  box(93.85,.138,-65.62,.52,.02,2.43,0xd5a049);
  // Upper windows have recessed metal sashes and segmental limestone arches.
  const fan=(f,u,y,v,r,i)=>f.pt(u+r*Math.cos(i*Math.PI/12),y+r*.57*Math.sin(i*Math.PI/12),v);
  function arched(f,u,y,w,h,offset,lit){
   const b=f.block,r=w/2,v=offset;
   b(u,y+h/2,v,w+.15,h,.097,frame);
   pane(f,u,y+h/2,v+.073,w-.085,h-.086,lit?0x8c7154:0x41535a);
   if(lit){
    const xyz=f.pt(u,y+h*.59,v+.102),to=f.pt(u,y+h*.59,v+1);
    box(...xyz,w-.15,h*.69,.012,0xc3976b,Math.atan2(to[0]-xyz[0],to[2]-xyz[2]),districtWindows)
   }
   for(const s of [-1,1]){
    b(u+s*(r+.094),y+h/2,v+.047,.117,h+.04,.21,0xb98865);
    b(u+s*(r+.091),y+h-.006,v+.09,.26,.147,.29,stone)
   }
   b(u,y+h*.66,v+.153,w,.066,.07,frame);b(u,y+h*.49,v+.141,.052,h,.075,frame);
   for(let i=0;i<12;i++){
    const yy=y+h;
    tri(architecture,f.pt(u,yy,v+.058),fan(f,u,yy,v+.058,r,i),fan(f,u,yy,v+.058,r,i+1),0x43545a);
    const ring=(rad,t)=>fan(f,u,yy,v+.149,rad,t);
    quad(architecture,ring(r+.023,i),ring(r+.25,i),ring(r+.25,i+1),ring(r+.023,i+1),i%2?stone:0xd6be9e)
   }
   b(u,y+h+.57*r+.073,v+.184,.21,.252,.188,0xead6b3);
   b(u,y-.096,v+.09,w+.51,.166,.385,stone);
   b(u,y-.215,v+.04,w+.26,.082,.255,trim)
  }
  function cornice(f,u,w,y,v){
   const b=f.block;
   b(u,y-.38,v+.076,w,.11,.28,trim);
   b(u,y-.153,v+.088,w,.157,.35,stone);
   b(u,y+.01,v+.167,w+.025,.125,.54,patina);
   b(u,y+.117,v+.19,w+.044,.084,.61,0x56645a);
   const n=Math.floor(w/.44);
   for(let j=0;j<n;j++)b(u-w/2+(j+.5)*w/n,y-.275,v+.127,.156,.259,.271,0xceb794)
  }
  function awning(f,u,w,col,h=3.89){
   const b=f.block,p=f.pt;
   quad(architecture,p(u-w/2,h,.26),p(u+w/2,h,.26),p(u+w/2,h-.65,1.46),p(u-w/2,h-.65,1.46),col);
   for(const side of [-1,1]){
    const a=u+side*w/2;tri(architecture,p(a,h,.26),p(a,h-.65,.26),p(a,h-.65,1.46),col);
    b(a,h-.67,.83,.052,.058,1.28,frame)
   }
   b(u,h-.817,1.44,w,.35,.072,col);
   b(u,h-.963,1.49,w,.032,.028,0xceaf72);
  }
  function door(f,u,w){
   const b=f.block;
   b(u,1.557,.179,w,2.92,.258,frame);
   pane(f,u,1.58,.335,w-.158,2.76,0x385052);
   b(u,.353,.389,w,.425,.08,patina);
   // Brass rails, kick plates and recessed glass on the paired doors.
   b(u,.567,.429,w-.115,.045,.034,0xb69262);
   for(const side of [-1,1]){
    const mid=u+side*w*.233;
    b(mid,.333,.439,w*.401,.174,.023,0x927a55);
    b(mid,1.002,.412,w*.424,.073,.08,frame);
    b(mid,2.111,.399,w*.424,.049,.07,frame);
    for(const offset of [-.124,.124]){
     b(mid+w*offset,2.318,.401,.027,.379,.057,0xb79b6b);
     b(mid+w*offset,.771,.4,.025,.356,.059,0x716448)
    }
    b(mid,1.589,.367,w*.4,.984,.018,0x4b6063);
    b(mid,2.317,.364,w*.395,.339,.025,0x936b47)
   }
   b(u,.163,.431,w+.119,.068,.348,0x8c7763);
   b(u,2.54,.407,w,.081,.112,frame);
   for(const side of [-1,1]){
    b(u+side*w*.462,1.51,.38,.061,2.758,.078,0x6e6650);
    b(u+side*w*.09,1.28,.441,.044,.59,.092,0xe3ba7a)
   }
   b(u,1.34,.378,.068,2.42,.076,frame);
   b(u,2.763,.394,w-.18,.347,.027,0xe2b679,true);
   for(const offset of [-.31,.31])b(u+w*offset,2.763,.419,.038,.35,.045,frame)
  }
  function bay(f,u,w,shop,k){
   const b=f.block;
   b(u,1.785,.124,w,2.93,.193,frame);
   pane(f,u,1.785,.24,w-.106,2.74,0x526368);
   b(u,.356,.231,w,.51,.345,0x3c4540);
   b(u,.614,.27,w+.08,.095,.437,trim);
   b(u,2.783,.32,w-.057,.477,.056,k%3?0xa68a69:0x607375);
   for(let j=1;j<6;j++)b(u+w*(j/6-.5),2.787,.371,.038,.472,.09,frame);
   b(u,2.52,.369,w,.069,.127,frame);
   if(shop){
    const xyz=f.pt(u,1.565,.275);
    box(...xyz,w-.135,1.75,.04,0x9c775a,0,districtWindows);
    if(shop==='fiber')yarns(f,u,w);
    if(shop==='art')gallery(f,u,w,k);
    box(...f.pt(u,1.577,.664),w-.1,1.832,.017,0xf5faff,0,glassDisplay)
   }
   for(const side of [-1,1]){
    b(u+side*w*.48,1.617,.435,.079,2.86,.45,frame);
    b(u+side*w*.48,.348,.499,.128,.456,.28,patina)
   }
   b(u,1.571,shop ? .704 : .34,.057,1.827,.079,frame)
  }
  function yarns(f,u,w){
   const b=f.block;
   const colors=[0xe2bd76,0xb5533e,0x8c2838,0x523447,0x476477,0x248477,0x7c8842,0xecddbc];
   for(let j=0;j<4;j++){
    b(u,.756+j*.382,.438,w-.18,.048,.33,0x64462f);
    for(let i=0;i<10;i++){
     const x=u+(i-4.5)*(w-.425)/10;
     instance(bun,...f.pt(x,.928+j*.38,.463),(w-.37)/10,.306,.273,colors[(Math.floor(i/2)+j*2)%colors.length],0,.19,.19*(i%3-1));
     b(x,.928+j*.38,.58,.069,.208,.041,0xf2e2c0)
    }
   }
   for(const side of [-1,1])b(u+side*w*.235,1.492,.438,.051,1.49,.326,0x825e3e)
  }
  function gallery(f,u,w,k){
   const b=f.block;
   for(const side of [-1,1]){
    const x=u+side*w*.229;
    b(x,1.591,.36,1.235,1.283,.076,0x3c2f27);b(x,1.591,.414,1.156,1.198,.045,0xe9daba);
    const palette=[[0x607d92,0x3b6261,0x173a37,0xffcf73],[0xe6a26a,0x9a5154,0x403052,0xffe3a5],[0x658c9e,0xb7a57a,0x914736,0xedce75]][(k+(side===1?1:0))%3];
    b(x,1.585,.451,.963,.985,.023,palette[0]);
    instance(bun,...f.pt(x+.15*side,1.789,.482),.237,.237,.019,palette[3]);
    for(let i=0;i<18;i++){
     const height=.357+.083*Math.sin(.32*i+k)+.062*Math.sin(.67*i+side*2);
     b(x+(i-8.5)*.0526,1.103+height/2,.501,.054,height,.013,palette[1]);
     const h=.219+.085*Math.cos(.25*i+k*3);
     b(x+(i-8.5)*.0526,1.103+h/2,.523,.054,h,.014,palette[2])
    }
   }
  }
  // The suite numbers are sourced. The storefront positions and displays are reconstructed.
  function row(f,n,width,park){
   const step=width/n,b=f.block;
   b(width/2,4.168,.08,width,.204,.336,stone);
   b(width/2,4.382,.063,width,.07,.34,trim);
   b(width/2,7.611,.024,width,.119,.223,stone);
   cornice(f,width/2,width,top,.06);
   for(let i=0;i<n;i++){
    const u=step*(i+.5);
    for(const d of [-1,1])arched(f,u+step*.226*d,4.898,1.24,1.975,.072,(i+(d>0?1:0))%4===1);
    const shop=park&&i<2?'fiber':park&&i>=3&&i<5?'art':'';
    if(park&&i===2){
     door(f,u-1.04,1.97);b(u+1.12,1.67,.22,1.992,1.312,.201,frame);f.label('100 E PARK ST',u+1.12,2.062,.335,1.876,.363,'#203a42','#ffdda3');f.label('Riebli Law',u+1.12,1.67,.335,1.876,.363,'#eee2c7','#242f38');f.label('Suite 210',u+1.12,1.283,.335,1.876,.363,'#eee2c7','#242f38');
    }else if(park&&(i===1||i===4)){
     door(f,u-1.578,1.468);bay(f,u+.8,step-2.1,shop,i)
    }else if(!park&&(i===1||i===3)){
     door(f,u,1.793);for(const side of [-1,1])bay(f,u+side*1.72,1.43,'',i)
    }else bay(f,u,step-.48,shop,i);
    const portal=park&&i===2||!park&&i===1;
    awning(f,u,step-.28,portal?wine:green);
    if(park&&i===2)f.label('PARK CHERRY BUILDING',u,3.085,1.487,4.454,.332,'#742935','#fff0c7');
    if(park&&(i===0||i===3)){
     const name=i===0?'LUCKY ROOSTER YARNS':'THE OLATHE ART GALLERY';
     f.label(name,u,3.086,1.487,4.48,.343,'#195247','#fff1d2')
    }
    for(let j=0;j<10;j++)instance(bun,...f.pt(u-step*.45+j*step/10,8.268,.423),.078,.079,.079,amber,0,0,0,districtLight);
   }
   for(let i=0;i<=n;i++){
    const u=i*step;
    b(u,4.106,.142,.426,8.172,.295,0x934b35);brick(f,u,4.14,.302,.428,8.14);
    for(const [y,h,w] of [[.381,.531,.583],[.72,.123,.624],[3.889,.239,.489],[4.174,.218,.576],[7.624,.112,.547],[8.014,.215,.558]])b(u,y,.195,w,h,.414,stone);
   }
  }
  row(south,9,46.48,true);row(west,5,24.63,false);
  // The chamfer is the entrance. Crown and roof are independent of the two walls.
  const e=entry.block;
  e(0,2.08,.108,3.384,4.16,.224,0x76402f);brick(entry,0,2.09,.249,3.39,4.15);
  door(entry,0,2.275);awning(entry,0,3.57,wine);
  entry.label('PARK  CHERRY',0,3.085,1.493,3.23,.345,'#742935','#fff3cc');
  entry.label('100',0,2.752,.434,.675,.288,'#1e3634','#ffedba');
  for(const s of [-1,1]){
   e(1.423*s,2.04,.334,.421,4.06,.372,0xcab193);
   for(let j=0;j<9;j++)e(1.423*s,.427+j*.401,.396,.457,.382,.302,stone);
   e(1.423*s,.34,.389,.626,.468,.507,trim);
   e(1.423*s,3.89,.389,.663,.27,.511,stone);
   const wing= s===1?front(104.35,-67.153,0):front(101.18,-70.46,-Math.PI/2);
   brick(wing,0,2.05,.078,1.552,4.1);
   wing.block(0,.37,.126,1.522,.51,.193,trim);
   wing.block(0,2.251,.21,.241,.141,.351,frame);
   instance(bun,...wing.pt(0,2.036,.389),.256,.331,.254,amber,0,0,0,districtLight)
  }
  barrier(102.5,-68.53,2.381,2.42);
  barrier(128.4,-66.88,46.55,.765);
  barrier(101.04,-83.42,.61,25.05);
  const tx=103.81,tz=-69.805,A=2.772,rad=A/Math.cos(Math.PI/8),faceWidth=2*A*Math.tan(Math.PI/8);
  const crown=new T.CylinderGeometry(1,1,1,8,1,false,Math.PI/8);
  function band(y,r,h,col){instance(crown,tx,y,tz,r,h,r,col)}
  band(4.063,rad+.011,.341,trim);band(4.255,rad+.104,.19,stone);
  band(6.85,rad-.022,5.095,0x763322);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,s=Math.sin(a),c=Math.cos(a);
   const f=front(tx+s*A,tz+c*A,a);
   brick(f,0,6.835,.018,faceWidth+.027,5.057,0xeedbcf);
   if(i===0||i===6||i===7){
    arched(f,0,5.044,1.417,2.047,.1,i===7);
    for(const side of [-1,1]){
     f.block(side*1.056,6.853,.109,.153,4.916,.178,0xaa7254);
     for(let j=0;j<12;j++)f.block(side*1.056,4.59+j*.397,.138,.186,.2,.183,stone)
    }
    f.block(0,8.137,.095,1.601,.479,.221,0x652e20);
    for(let j=-3;j<=3;j++)f.block(.217*j,8.139,.195,.168,.396,.201,0xb56849)
   }
   cornice(f,0,faceWidth,9.229,.093)
  }
  band(8.59,rad+.058,.148,trim);band(9.354,rad+.337,.123,0x283631);
  const ringPoint=(a,r,y)=>[tx+r*Math.sin(a),y,tz+r*Math.cos(a)];
  const shade=[0x354141,0x40494b,0x303942,0x414443,0x393e40];
  // Overlapping courses, flared eave, raised seams and a turned cap.
  for(let j=0;j<19;j++){
   const q=j/19,r=3.41*(1-q)**1.421+.142,R=3.41*(1-(j+1)/19)**1.421+.142;
   const y=9.401+q*4.036,Y=y+4.036/19;
   for(let i=0;i<8;i++){
    const a=Math.PI/8+i*Math.PI/4,na=a+Math.PI/4;
    const lo=ringPoint(a,r+.055,y),hi=ringPoint(a,R+.055,Y);
    quad(architecture,lo,ringPoint(na,r+.055,y),ringPoint(na,R,Y),ringPoint(a,R,Y),shade[(j*3+i)%shade.length]);
    quad(architecture,lo,ringPoint(na,r+.055,y),ringPoint(na,r,y),ringPoint(a,r,y),0x232a2c);
    quad(architecture,lo,ringPoint(a+.025,r+.058,y),ringPoint(a+.025,R+.058,Y),hi,0x916846)
   }
  }
  band(13.485,.19,.172,0xb88855);
  instance(tube,tx,13.961,tz,.064,1.087,.064,0x644d3c);
  instance(bun,tx,13.802,tz,.329,.363,.329,0xbc854b);
  // Two views of the same tenant directory, including the approach from Cherry.
  const plaque=front(101.05,-70.32,-Math.PI/2);
  plaque.block(0,1.412,.109,1.271,1.592,.109,0x936d45);
  for(const [j,text] of ['100 E PARK','Lucky Rooster Yarns','Olathe Art Gallery','Riebli Law'].entries())
   plaque.label(text,0,1.967-j*.365,.181,1.208,.342,'#1a3434','#fff0cb');
  // The small adjacent law office is across Park, just east of the bakery.
  const law=front(128,-48.01,Math.PI);
  law.label('GARRETSON & TOTH',0,2.986,1.029,4.746,.381,'#274445','#e6d9b9');
  law.label('105',2.36,2.475,.331,.701,.296,'#29363b','#ffebbb');
  // Cast iron ornamental standards.
  function lantern(x,z){
   const metal=0x1f3432;
   const pole=(y,r,h,col)=>instance(tube,x,y,z,r,h,r,col);
   pole(2.051,.109,3.914,metal);pole(.556,.238,.866,metal);
   for(const [y,w,h] of [[.225,.457,.21],[.375,.337,.11],[.931,.27,.15],[1.05,.213,.079],[3.759,.216,.095],[3.932,.32,.209],[4.046,.482,.083],[4.653,.576,.074]])pole(y,w,h,metal);
   instance(pot,x,4.35,z,.488,.574,.488,0xffe5a8,0,0,0,districtLight);
   for(let k=0;k<6;k++){
    const a=k*Math.PI/3;
    instance(tube,x+.218*Math.sin(a),4.343,z+.218*Math.cos(a),.03,.606,.03,metal,a,.087)
   }
   instance(pot,x,4.751,z,.63,.169,.63,metal,0,Math.PI);
   instance(bun,x,4.872,z,.132,.239,.132,metal);post(x,z,.182);lamps.push({x,z,h:4.35})
  }
  for(const [x,z] of [[99.07,-76.854],[98.82,-93.18],[115.475,-63.889],[135.925,-63.89],[145.3,-63.87]])lantern(x,z);
  for(const x of [105.64,115.14,120.845,130.584,138.775])planter(x,-65.877);
  for(const z of [-73.68,-82.98,-90.481])planter(99.77,z);
  for(const x of [129,141.542])seat(x,-63.817);
  for(const [x,z,h] of [[97.438,-80.04,8.94],[97.7,-91.335,9.1],[112.374,-63.983,7.4]])tree(x,z,h);
  // County Square Commons. Four contiguous map footprints, interpreted from the leasing concept.
  for(const [k,lo,hi] of [[14,-149.8,-140.3],[15,-140.3,-132.9],[16,-132.9,-123.6],[17,-123.6,-110.9]]){
   const z=(lo+hi)/2,w=hi-lo,f=front(101.27,z,-Math.PI/2),b=f.block;
   const ink=0x23292c,deck=5.04,wide=w-.72;
   data.buildings[k].shopHeight=deck;
   brick(f,0,2.665,.033,w,5.33,k%2?0xf1be9e:0xe9b7a2);
   b(0,5.32,.095,w,.183,.57,stone);
   b(0,5.08,.146,w,.104,.463,ink);
   b(0,4.934,.119,w,.082,.372,stone);
   const n=k===17?5:3;
   for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*wide/n;
    if(i===Math.floor(n/2))door(f,u,wide/n-.064);
    else bay(f,u,wide/n-.037,null,i);
    awning(f,u,wide/n-.085,ink,3.95);
   }
   for(const s of [-1,1]){
    const u=s*(w/2-.19);
    b(u,2.43,.21,.362,4.79,.36,0x804436);
    for(const y of [.36,3.43,4.71])b(u,y,.25,.392,.245,.45,stone);
    b(u,2.6,.497,.199,.56,.253,ink);
    box(...f.pt(u,2.578,.655),.08,.371,.14,amber,0,districtLight);
   }
   if(k===16)f.label('COUNTY SQUARE COMMONS',0,4.414,.34,7.968,.746,'#242c2c','#ffebc6');
   else for(let j=-2;j<=2;j++)b(j*wide/6,4.438,.092,.285,.285,.119,trim);
   // Guardrail, steel pergola and strings of bulbs above the outdoor tables.
   for(const y of [deck+.29,deck+.77,deck+1.24])b(0,y,-.48,w,.063,.07,ink);
   for(let j=0;j<Math.ceil(w/.33);j++)b(j*w/Math.ceil(w/.33)-w/2,deck+.65,-.48,.032,1.24,.032,ink);
   for(const u of [-wide/2,wide/2])for(const v of [-1,-5.7])b(u,deck+1.49,v,.129,2.98,.129,ink);
   for(const v of [-1,-5.7])b(0,deck+2.93,v,wide+.25,.16,.22,ink);
   for(let j=0;j<=12;j++){
    const u=wide*(j/12-.5);
    b(u,deck+3.08,-3.31,.114,.14,5.24,0x9f673e);
    const drop=.155+.428*Math.sin(j*Math.PI/12);
    b(u,deck+2.88-drop/2,-1,.024,drop,.024,ink);
    instance(bun,...f.pt(u,deck+2.88-drop,-1),.139,.19,.139,0xffdc91,0,0,0,districtLight);
   }
   for(const u of [-wide*.29,0,wide*.29]){
    instance(tube,...f.pt(u,deck+.845,-1.93),.95,.062,.95,trim);
    b(u,deck+.414,-1.93,.1,.823,.1,frame);
    for(const side of [-1,1]){
     b(u+side*.69,deck+.47,-1.93,.45,.09,.5,patina);
     b(u+side*.92,deck+.57,-1.93,.066,.94,.5,patina);
    }
   }
  }
  const office=front(101.155,-101,-Math.PI/2);
  data.buildings[434].shopHeight=7.79;
  officeWindows(office,0,5.54,5,1.725,1.49,2.36,.17);
  office.block(0,7.74,.101,9.79,.247,.482,stone);
  for(const u of [-3.69,-2.02])bay(office,u,1.611,null,0);
  door(office,0,2.04);awning(office,0,2.53,green,3.965);
  directory(office,2.975,.31,'110 N CHERRY',['Brunkhorst Law','Suite 110']);
  office.label('CHERRY  PLACE',0,3.533,1.536,2.42,.337,'#1b413b','#ffeacd');
  for(const z of [-113.6,-131.7,-146.8])lantern(98.2,z);
  for(const z of [-111.39,-123.6,-132.9,-140.3,-149.32])planter(99.63,z);
  for(const z of [-119.43,-142.52])tree(96.25,z,8.94);
  // Crossing blades are aligned with their respective streets, visible in both directions.
  const sx=95.292,sz=-65.743;
  instance(tube,sx,1.933,sz,.09,3.771,.09,0x343f3b);post(sx,sz,.12);
  for(const a of [0,Math.PI/2]){
   const y=a===0?3.498:3.966;
   box(sx,y,sz,2.695,.42,.063,0x213831,a);
   for(const angle of [a,a+Math.PI])front(sx,sz,angle).label(a===0?'E  PARK  ST':'N  CHERRY  ST',0,y,.038,2.66,.408,'#1a523f','#fffde8')
  }
 }
