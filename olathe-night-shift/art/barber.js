  // 219 S Kansas Ave. Street coordinates are shared with the walking controller.
  // The salon is an original interior. The OSM footprint still stops vehicles.
  {
   const center=190.505, F=front(-31.272,center,east);
   const navy=0x183439,porcelain=0xf0e4ce,black=0x171c1f,gold=0xc8904e,
    brass=0xb78045,mulberry=0x782d21,mahogany=0x543021;
   const chrome=new T.MeshPhongMaterial({specular:0xffe4c0,shininess:68,emissive:0x171414});
   const steel=(x,y,z,w,h,d,c=0xc8b69f)=>box(x,y,z,w,h,d,c,0,chrome);
   const disk=(x,y,z,w,h,c,m=solid)=>instance(tube,x,y,z,w,h,w,c,0,0,0,m);
   const ball=(x,y,z,w,h,d,c,m=solid)=>instance(bun,x,y,z,w,h,d,c,0,0,0,m);
   const framed=(x,y,z,w,h,t,ry=0)=>{
    const f=front(x,z,ry);
    f.block(0,y,0,w+.124,h+.124,.063,black);
    f.block(0,y,.036,w+.05,h+.045,.022,brass);
    const pt=(u,v)=>f.pt(u,y+v,.05);
    quad(t,pt(-w/2,-h/2),pt(w/2,-h/2),pt(w/2,h/2),pt(-w/2,h/2),0xffffff)
   };
   const oakgrain=surface(512,512,(c,w,h)=>{
    c.fillStyle='#844528';c.fillRect(0,0,w,h);
    for(let i=0;i<1300;i++){
     const y=rand()*h;
     c.strokeStyle=i%2?'#35211620':'#e4905833';c.lineWidth=.45+rand()*1.77;
     c.beginPath();c.moveTo(0,y);c.bezierCurveTo(194,y-9,335,y+rand()*19,512,y);c.stroke()
    }
    speckle(c,w,h,14)
   });
   function poster(n){
    return surface(512,672,(g,w,h)=>{
     const cream='#f4d79f',spa='#143641',terra='#ce5731';
     g.fillStyle=[spa,cream,terra][n];g.fillRect(0,0,w,h);
     g.strokeStyle=n===1?spa:cream;g.lineWidth=3;g.strokeRect(21,21,w-42,h-42);
     g.fillStyle=g.strokeStyle;g.textAlign='center';g.font='bold 33px sans-serif';
     g.fillText(['JOHNSON COUNTY','THE SUNFLOWER STATE','GO WEST'][n],256,85);
     g.font='bold 94px DejaVu Serif, serif';g.fillText(['Olathe','Kansas','Santa Fe'][n],256,196,404);
     g.save();g.beginPath();g.arc(256,393,159,0,Math.PI*2);g.clip();
     for(let i=0;i<12;i++){
      g.fillStyle=['#ffc758','#ef984d','#f47b3e','#d54425','#ac3627','#752d31'][Math.floor(i/2)];
      g.fillRect(69,232+i*27,375,26)
     }
     g.fillStyle=spa;g.fillRect(66,461,400,141);
     if(n===0){
      for(let j=0;j<9;j++)g.fillRect(88+j*41,424-Math.cos(j*3)*17,40,75);
      g.fillRect(191,352,120,122);g.fillRect(232,292,38,67);
      g.beginPath();g.moveTo(224,302);g.lineTo(251,242);g.lineTo(278,302);g.fill();
      g.fillStyle=cream;for(let j=0;j<6;j++)g.fillRect(199+j*19,376,8,52)
     }else if(n===1){
      g.translate(256,393);
      for(let i=0;i<18;i++){g.rotate(Math.PI/9);g.fillStyle=i%2?'#ffda74':'#f8b431';g.beginPath();g.ellipse(0,-82,17,59,0,0,7);g.fill()}
      g.fillStyle=spa;g.beginPath();g.arc(0,0,56,0,7);g.fill()
     }else{
      g.fillStyle=cream;g.beginPath();g.moveTo(242,454);g.lineTo(41,531);g.lineTo(448,565);g.lineTo(267,454);g.fill();
      g.fillStyle=spa;g.beginPath();g.moveTo(248,454);g.lineTo(100,555);g.lineTo(390,555);g.lineTo(262,454);g.fill()
     }
     g.restore();g.fillStyle=g.strokeStyle;g.font='bold 27px sans-serif';g.fillText(['P A R K   S T R E E T','O L A T H E    /    K S','T H E   T R A I L'][n],256,615);
     speckle(g,w,h,35)
    })
   }
   // Checkerboard tile, painted tongue and groove, brick and walnut dado.
   const tile=surface(512,512,(g,w,h)=>{
    g.fillStyle='#735d45';g.fillRect(0,0,w,h);
    for(let j=0;j<6;j++)for(let i=0;i<6;i++){
     g.fillStyle=(i+j)%2?'#d9c8ab':'#334144';g.fillRect(i*w/6+1,j*h/6+1,w/6-2,h/6-2);
     g.fillStyle='#ffedd755';g.fillRect(i*w/6+1,j*h/6+1,w/6-2,1)
    }
    speckle(g,w,h,18)
   });
   F.block(0,.071,-5.3,5.25,.14,10.76,black);
   quad(tile,[-41.94,.148,193.12],[-31.12,.148,193.12],[-31.12,.148,187.89],[-41.94,.148,187.89],0xffffff,[0,0,5,0,5,2.41,0,2.41]);
   F.block(0,3.53,-5.226,5.19,.46,10.63,0xb7a37e);
   for(const f of [front(-36.62,188.015,0),front(-36.62,192.991,Math.PI),front(-41.911,center,east)]){
    const w=f.pt(1,1,0)[0]===-41.911?5.06:10.69;
    wall(f,0,1.684,0,w,3.368,clay);f.block(0,.64,.04,w,1.16,.074,navy);
    for(let i=-w/2;i<w/2;i+=.203)f.block(i,.659,.081,.016,1.071,.022,0x284748);
    for(const [y,h,c] of [[.223,.145,black],[1.179,.065,brass],[1.25,.082,mahogany],[3.18,.213,navy],[3.063,.034,brass]])
     f.block(0,y,.105,w,h,.091,c)
   }
   for(let x=-41.15;x< -31.3;x+=1.77)box(x,3.21,center,.175,.199,4.97,mahogany);
   // Street glazing, pivoting door and a striped cylindrical pole.
   const glass=new T.MeshPhongMaterial({color:0x80bac6,transparent:true,opacity:.154,depthWrite:false,shininess:70,side:T.DoubleSide});
   wall(F,0,3.63,.068,5.22,1.69,pale);
   for(const s of [-1,1]){
    F.block(s*1.52,.309,.117,1.8,.375,.22,navy);
    F.block(s*.688,1.422,.146,.081,2.829,.153,navy);
    box(-31.138,1.635,center+s*1.487,.022,2.229,1.506,0xffffff,0,glass);
    for(const u of [.728,2.237])F.block(s*u,1.624,.178,.039,2.227,.092,brass);
    F.block(s*1.482,.494,.183,1.538,.069,.222,brass)
   }
   F.block(0,2.428,.147,4.67,.088,.156,navy);
   box(-31.156,2.626,center,.024,.32,1.37,0xffffff,0,glass);
   const hinge=new T.Group();hinge.name='Salon door';hinge.position.set(-31.127,.146,center-.649);scene.add(hinge);
   const doorFrame=new T.MeshPhongMaterial({color:0x223b3e}),knob=new T.MeshPhongMaterial({color:gold});
   for(const [z,y,d,h,m,dx,w] of [[.643,1.116,1.252,2.096,glass,0,.023],[.64,.12,1.309,.235,doorFrame],[.64,2.151,1.309,.122,doorFrame],[.04,1.086,.085,2.108,doorFrame],[1.248,1.086,.088,2.108,doorFrame],[1.139,1.038,.041,.377,knob,0,.181]]){
    const o=new T.Mesh(new T.BoxGeometry(w||.071,h,d),m);o.position.set(dx||0,y,z);hinge.add(o)
   }
   const stripe=surface(256,512,(g,w,h)=>{
    g.fillStyle='#ffe7c8';g.fillRect(0,0,w,h);
    for(let i=-3;i<7;i++){g.fillStyle=i%2?'#163e66':'#bd2726';g.beginPath();g.moveTo(0,i*92);g.lineTo(w,i*92-184);g.lineTo(w,i*92-140);g.lineTo(0,i*92+44);g.fill()}
   },true);
   const pole=new T.Mesh(new T.CylinderGeometry(.108,.108,.975,28),stripe);
   pole.position.set(-30.726,2.023,189.444);pole.name='Shop spiral';scene.add(pole);
   for(const y of [1.51,2.542]){
    disk(-30.726,y,189.444,.264,.096,0xddd3bb,chrome);
    steel(-30.918,y,189.444,.48,.048,.063)
   }
   ball(-30.726,2.699,189.444,.272,.273,.272,0xffe4b3,unlit);
   // Hand-upholstered chairs. The middle chair aligns with the seated rig.
   const cushion=new T.SphereGeometry(.5,28,20);
   const v=cushion.attributes.position;
   for(let i=0;i<v.count;i++)for(let j=0;j<3;j++){
    const k=i*3+j,a=v.array[k];v.array[k]=.5*Math.sign(a)*Math.pow(Math.abs(a*2),.417)
   }
   cushion.computeVertexNormals();
   const pad=(x,y,z,w,h,d,c,rx=0)=>instance(cushion,x,y,z,w,h,d,c,0,rx,0);
   const reflective=new T.MeshBasicMaterial({color:0x506265});reflective.name='Salon silver';
   const mirrors=new T.Group();mirrors.name='Barber mirrors';scene.add(mirrors);
   for(const X of [-33.82,-36.67,-39.52]){
    const Z=189.669;
    disk(X,.165,Z,1.52,.025,black);disk(X,.209,Z,.736,.064,0x9d9c91,chrome);
    for(const [h,w,r,c] of [[.253,.545,.063,0x353536],[.35,.249,.232,0xbfb9ae],[.435,.35,.068,0x474747],[.505,.452,.109,0xd9d0c1]])
     disk(X,h,Z,w,r,c,chrome);
    pad(X,.618,Z,.678,.178,.603,mulberry);
    pad(X,.96,Z+.25,.635,.684,.152,mulberry,.091);
    pad(X,1.285,Z+.272,.397,.156,.159,mulberry);
    for(let i=-3;i<=3;i++)pad(X+i*.077,.998,Z+.178,.074,.47,.059,0x8a3724,.09);
    for(const s of [-1,1]){
     const A=X+s*.359;
     for(const d of [-.17,.156])steel(A,.731,Z+d,.041,.37,.077);
     pad(A,.92,Z-.02,.108,.089,.559,0x3c221a);
     steel(A,.859,Z-.02,.095,.038,.554);
     line([X+s*.251,.575,Z-.22],[X+s*.251,.264,Z-.623],.042,0xc3b8a3)
    }
    steel(X,.3,Z-.565,.6,.058,.218);box(X,.335,Z-.565,.56,.021,.184,black);
    // Mirrored stations, framed in brass, with sconces and counter clutter.
    box(X,1.948,188.139,1.984,1.785,.134,black);steel(X,1.948,188.215,1.902,1.724,.062,brass);
    const mirror=new T.Mesh(new T.PlaneGeometry(1.799,1.612),reflective);mirror.position.set(X,1.948,188.255);mirrors.add(mirror);
    for(const s of [-1,1]){
     steel(X+s*1.1,2.056,188.176,.131,.699,.125,brass);
     box(X+s*1.1,2.057,188.264,.089,.604,.114,0xffe6af,0,unlit)
    }
    box(X,.584,188.325,2.636,.866,.581,mahogany);
    box(X,1.031,188.393,2.779,.075,.672,black);
    steel(X,1.009,188.737,2.764,.044,.016,brass);
    const desk=front(X,188.614,0);
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
     const y=.361+.239*j;
     wall(desk,i*.852,y,.01,.823,.217,oakgrain);steel(X+i*.852,y,188.663,.191,.027,.064,brass)
    }
    for(let i=0;i<10;i++){
     const x=X+(i<5?-.997:.47)+(i%5)*.122,z=188.427+rand()*.125,h=.11+rand()*.129;
     disk(x,1.068+h/2,z,.091,h,[0x194847,0xae5320,0xe9ce9e,black,0x735a4c][i%5]);
     disk(x,1.084+h,z,.05,.05,i%3?brass:black);
     disk(x,1.052+.54*h,z,.093,.057,porcelain)
    }
    for(let i=0;i<3;i++)pad(X,1.107+i*.067,188.436,.339,.077,.272,i===1?0xd9cdb2:porcelain)
   }
   for(let i=0;i<3;i++)framed(-33.91-2.585*i,2.111,192.94,1.071,1.42,poster(i),Math.PI);
   // Chesterfield waiting bench and side table with magazines.
   for(const X of [-34.15,-38.762]){
    box(X,.345,192.448,3.496,.364,.777,mahogany);
    for(let i=-2;i<=2;i++){
     pad(X+i*.658,.55,192.427,.635,.212,.705,0x814329);
     pad(X+i*.658,.94,192.732,.636,.748,.236,0x773818,.107);
     for(const dx of [-.179,0,.179])ball(X+i*.658+dx,.99,192.601,.021,.021,.025,brass)
    }
    for(const s of [-1,1])pad(X+1.72*s,.702,192.426,.215,.548,.822,0x492a1c)
   }
   disk(-36.457,.417,192.323,.139,.548,brass);disk(-36.457,.68,192.323,.748,.079,mahogany);
   for(let n=0;n<5;n++)box(-36.411,.735+n*.017,192.302,.234,.016,.333,[0xb7a56e,navy,0xce6931][n%3],n*.337);
   // Custom gold-leaf wall graphic.
   const brand=surface(1024,768,(g,w,h)=>{
    g.fillStyle='#142f30';g.fillRect(0,0,w,h);g.strokeStyle='#c79b61';g.lineWidth=7;
    g.strokeRect(28,28,w-56,h-56);g.lineWidth=2;g.strokeRect(43,43,w-86,h-86);
    g.fillStyle='#e5bd7a';g.textAlign='center';g.font='bold 41px sans-serif';g.fillText('O L A T H E     •     K A N S A S',512,155);
    g.fillStyle='#ffe2af';g.font='italic bold 241px DejaVu Serif, serif';g.fillText('Mike’s',492,411,887);
    g.fillStyle='#e5bd7a';g.font='bold 72px sans-serif';g.fillText('B A R B E R   S H O P',512,533);
    g.fillRect(172,585,680,5);g.font='38px serif';g.fillText('219   SOUTH   KANSAS   AVENUE',512,663);
    speckle(g,w,h,28)
   });
   framed(-41.802,2.014,center,2.21,1.659,brand,east);
   for(const z of [188.805,192.143]){
    disk(-41.259,.458,z,.533,.61,navy);disk(-41.259,.762,z,.557,.069,brass);
    for(let j=0;j<21;j++){
     const a=rand()*6.28,h=.46+rand()*.63;
     instance(bun,-41.259+Math.sin(a)*.18,.72+h*.38,z+Math.cos(a)*.18,.164,h,.073,[0x2b5e37,0x598340,0x577632][j%3],a,.24+rand()*.67)
    }
   }
   const pool=new T.Group();pool.name='Salon lighting';scene.add(pool);
   for(const X of [-33.82,-36.67,-39.52]){
    disk(X,2.991,190.665,.033,.56,black);
    disk(X,2.765,190.665,.318,.107,brass);disk(X,2.697,190.665,.521,.075,navy);
    ball(X,2.664,190.665,.392,.112,.392,0xffdda0,unlit);
    const lamp=new T.PointLight(0xffc988,1.038,5.38,1.3);lamp.position.set(X,2.515,190.693);pool.add(lamp)
   }
   const key=new T.PointLight(0xffe4c1,.917,4.13,1.39);key.position.set(-36.04,2.253,188.703);pool.add(key)
  }
